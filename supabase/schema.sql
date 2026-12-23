-- MizacPlatform veritabanı. Supabase > SQL Editor'da bir kez çalıştırılır.
-- Site (anon anahtar) sadece EKLEYEBİLİR; okuma, değiştirme ve silme yalnızca uzmanlar tablosundaki hesaplara açıktır.

create table if not exists public.basvurular (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  ad_soyad text not null check (char_length(ad_soyad) between 3 and 80),
  eposta text not null check (char_length(eposta) <= 120 and eposta ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  telefon text check (telefon is null or telefon ~ '^[0-9 +()-]{10,20}$'),
  sehir text not null check (char_length(sehir) between 2 and 40),
  yas int not null check (yas between 10 and 110),
  kvkk_onay boolean not null check (kvkk_onay),
  veli_onay boolean not null default false,
  cevaplar jsonb not null check (jsonb_typeof(cevaplar) = 'array' and jsonb_array_length(cevaplar) between 10 and 40),
  hastalik jsonb check (hastalik is null or (jsonb_typeof(hastalik) = 'object' and char_length(hastalik::text) <= 600)), -- { k: [...], diger }; null: soru eklenmeden önceki başvuru
  oturum uuid,
  durum text not null default 'yeni' check (durum in ('yeni', 'incelendi', 'cikti')),
  pdf_alindi_at timestamptz
);
create index if not exists basvurular_created_at on public.basvurular (created_at desc);

-- Kişisel veri içermeyen sayaç: başlayan, gönderen ve çıktısı alınan testler. Başvurular silinse de istatistik kalır.
create table if not exists public.etkinlikler (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  oturum uuid not null,
  tur text not null check (tur in ('basladi', 'gonderildi', 'cikti'))
);
create index if not exists etkinlikler_created_at on public.etkinlikler (created_at desc);

-- Uzman hesapları. Kullanıcıyı Authentication > Users'tan ekledikten sonra:
-- insert into public.uzmanlar (user_id) select id from auth.users where email = 'uzman@ornek.com';
create table if not exists public.uzmanlar (
  user_id uuid primary key references auth.users on delete cascade
);

create or replace function public.uzman_mi() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.uzmanlar where user_id = (select auth.uid())) $$;

alter table public.basvurular enable row level security;
alter table public.etkinlikler enable row level security;
alter table public.uzmanlar enable row level security;

revoke all on public.basvurular, public.etkinlikler, public.uzmanlar from anon, authenticated;
grant insert on public.basvurular, public.etkinlikler to anon, authenticated;
grant select, update, delete on public.basvurular to authenticated;
grant select, delete on public.etkinlikler to authenticated;
grant select on public.uzmanlar to authenticated;
revoke execute on function public.uzman_mi() from public, anon;
grant execute on function public.uzman_mi() to authenticated;

drop policy if exists "site ekler" on public.basvurular;
create policy "site ekler" on public.basvurular for insert to anon, authenticated
  with check (durum = 'yeni' and pdf_alindi_at is null and kvkk_onay);
drop policy if exists "uzman okur" on public.basvurular;
create policy "uzman okur" on public.basvurular for select to authenticated using ((select public.uzman_mi()));
drop policy if exists "uzman gunceller" on public.basvurular;
create policy "uzman gunceller" on public.basvurular for update to authenticated
  using ((select public.uzman_mi())) with check ((select public.uzman_mi()));
drop policy if exists "uzman siler" on public.basvurular;
create policy "uzman siler" on public.basvurular for delete to authenticated using ((select public.uzman_mi()));

drop policy if exists "site sayar" on public.etkinlikler;
create policy "site sayar" on public.etkinlikler for insert to anon with check (tur in ('basladi', 'gonderildi'));
drop policy if exists "uzman sayar" on public.etkinlikler;
create policy "uzman sayar" on public.etkinlikler for insert to authenticated with check ((select public.uzman_mi()));
drop policy if exists "uzman sayaci okur" on public.etkinlikler;
create policy "uzman sayaci okur" on public.etkinlikler for select to authenticated using ((select public.uzman_mi()));
drop policy if exists "uzman sayaci siler" on public.etkinlikler;
create policy "uzman sayaci siler" on public.etkinlikler for delete to authenticated using ((select public.uzman_mi()));

drop policy if exists "uzman kendini gorur" on public.uzmanlar;
create policy "uzman kendini gorur" on public.uzmanlar for select to authenticated using (user_id = (select auth.uid()));

-- Hız sınırı: aynı internet adresinden saatte en çok 10 başvuru ve 40 sayaç kaydı. Uzman hesabı muaftır.
-- Adresin kendisi değil, gizli anahtarla karılmış özeti tutulur ve yaklaşık bir saat sonra silinir.
-- shortcut: sınır adres başınadır, çok sayıda farklı adresten gelen botu durdurmaz; öyle bir saldırı olursa Turnstile eklenmeli.
create extension if not exists pg_cron;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.gonderim_anahtari (
  tek boolean primary key default true check (tek),
  anahtar text not null default gen_random_uuid()::text || gen_random_uuid()::text
);
insert into private.gonderim_anahtari default values on conflict do nothing;

create table if not exists private.gonderim_izleri (
  iz text not null,
  tablo text not null,
  created_at timestamptz not null default now()
);
create index if not exists gonderim_izleri_ara on private.gonderim_izleri (iz, tablo, created_at);
alter table private.gonderim_anahtari enable row level security;
alter table private.gonderim_izleri enable row level security;
revoke all on private.gonderim_anahtari, private.gonderim_izleri from public, anon, authenticated;

create or replace function private.hiz_siniri() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  basliklar json := nullif(current_setting('request.headers', true), '')::json;
  adres text := trim(coalesce(basliklar->>'cf-connecting-ip', split_part(basliklar->>'x-forwarded-for', ',', 1), ''));
  ozet text;
begin
  if public.uzman_mi() then return new; end if;
  -- Bir IPv6 bağlantısı /64'lük bir blok kullanır; blok tek adres sayılır.
  if adres like '%:%' then adres := host(network(set_masklen(adres::inet, 64))); end if;
  select encode(sha256(convert_to(anahtar || adres, 'UTF8')), 'hex') into ozet from private.gonderim_anahtari;
  -- Aynı anda gelen istekler sırayla sayılsın.
  perform pg_advisory_xact_lock(hashtextextended(ozet || tg_table_name, 0));
  if (select count(*) from private.gonderim_izleri
      where iz = ozet and tablo = tg_table_name and created_at > now() - interval '1 hour') >= tg_argv[0]::int then
    raise sqlstate 'PGRST' using
      message = json_build_object('code', 'hiz_siniri', 'message', 'Çok fazla gönderim')::text,
      detail = json_build_object('status', 429, 'headers', json_build_object('Retry-After', '3600'))::text;
  end if;
  insert into private.gonderim_izleri (iz, tablo) values (ozet, tg_table_name);
  return new;
end $$;
revoke execute on function private.hiz_siniri() from public, anon, authenticated;

create or replace trigger hiz_siniri before insert on public.basvurular
  for each row when (current_user in ('anon', 'authenticated')) execute function private.hiz_siniri('10');
create or replace trigger hiz_siniri before insert on public.etkinlikler
  for each row when (current_user in ('anon', 'authenticated')) execute function private.hiz_siniri('40');

select cron.schedule('gonderim-izlerini-sil', '*/5 * * * *',
  $$delete from private.gonderim_izleri where created_at < now() - interval '1 hour'$$);
