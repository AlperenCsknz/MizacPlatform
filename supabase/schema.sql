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
