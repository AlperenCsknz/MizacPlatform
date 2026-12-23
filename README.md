# MizacPlatform

Danışanların iletişim bilgilerini girip mizaç testini çözdüğü site. Cevaplar sonuç gösterilmeden uzmana iletilir; uzman, FDRVerse Mizaç masaüstü uygulamasındaki **Uzman** panelinden başvuruyu açar, analizi düzenler ve PDF olarak danışana gönderir.

- Site: GitHub Pages (statik, derleme yok)
- Veri: Supabase (Postgres + satır düzeyi güvenlik). Site yalnızca kayıt **ekleyebilir**; okuma ve silme yalnızca uzman hesabına açıktır.

## Masaüstü uygulaması

Uzman paneli `masaustu/` klasöründedir. Sürüm yayınlama ve otomatik güncelleme için `masaustu/README.md`'ye bak.

## Kurulum

1. **Supabase projesi** aç (ücretsiz katman yeterli, bölge: Frankfurt).
2. **SQL Editor**'da `supabase/schema.sql` dosyasını çalıştır.
3. **Authentication > Users > Add user** ile uzman hesabını oluştur, sonra SQL Editor'da:
   ```sql
   insert into public.uzmanlar (user_id) select id from auth.users where email = 'uzman@ornek.com';
   ```
4. **Authentication > Sign In / Providers**'da *Allow new users to sign up* seçeneğini kapat.
5. **Project Settings > API**'den `Project URL` ve `anon public` anahtarını `assets/config.js`'e yaz. Aynı ikisini masaüstü uygulamasında Uzman > Bağlantı ayarlarına gir.
6. **GitHub > Settings > Pages**'de *Deploy from a branch*, `main` ve `/ (root)` seç. Site birkaç dakika içinde `https://alperencsknz.github.io/MizacPlatform/` adresinde yayına girer.
7. `assets/config.js`'teki `iletisimEposta` alanına KVKK başvuruları için bir e-posta yaz.

## Dosyalar

| Dosya | İş |
|---|---|
| `index.html` | Tek sayfa: giriş, bilgiler, sorular, teşekkür |
| `assets/site.js` | Akış, form doğrulama, gönderim, animasyonlar |
| `assets/data.js`, `assets/scoring.js` | Sorular ve mizaç algoritması (masaüstü uygulamasıyla aynı) |
| `assets/hastalik.js` | Hastalık sorusu (masaüstü uygulamasıyla aynı) |
| `assets/kvkk.js` | KVKK aydınlatma metni ve açık rıza metni |
| `assets/onay.mp3` | Gönderildi sesi (Kenney Interface Sounds, CC0) |
| `supabase/schema.sql` | Tablolar ve erişim kuralları |

## Veri saklama

Başvurular kendiliğinden silinmez. Danışan e-postayla silinmesini istediğinde uzman, başvuruyu panelden siler.
