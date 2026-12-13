# FDRVerse Mizaç (masaüstü)

Mizaç testi ve Uzman paneli. Windows için kurulum dosyası GitHub Actions'ta derlenir, kurulu uygulamalar kendini otomatik günceller.

## Yeni sürüm yayınlamak

1. Değişiklikleri yap, `package.json` içindeki `version` değerini artır (ör. `1.1.0` → `1.2.0`).
2. Commit'le, sonra aynı numarayla etiket gönder:
   ```
   git tag v1.2.0
   git push origin main --tags
   ```
3. Actions sekmesinde "Masaustu surumu" bitince (~5 dk) Releases'ta `FDRVerse-Mizac-Kurulum-1.2.0.exe` ve `latest.yml` görünür.
4. Kurulu uygulamalar internete bağlıyken en geç 2 saat içinde yeni sürümü indirir, "Yeniden başlat" diye sorar; sorulmazsa program kapanırken kurulur.

## Geliştirme

```
npm install
npm start      # uygulamayı aç
npm test       # puanlama testleri
```

Kurulum dosyası imzasızdır: ilk kurulumda Windows SmartScreen uyarı verir (Ek bilgi > Yine de çalıştır). Güncellemeler uygulamanın içinden indiği için tekrar sormaz.
