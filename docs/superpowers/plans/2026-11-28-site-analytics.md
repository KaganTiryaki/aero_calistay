# Site analizi uygulama planı

Tasarım: ../specs/2026-11-28-site-analytics-design.md

- [x] Rıza/olay doğrulama ve RPC için red testleri; sonra saf modüller ve API.
- [x] RLS, idempotent kayıt, 24 saat filtresi ve temizlik migration'ı; PGlite testleri.
- [x] Kabul/ret, yeniden tercih, sekmeler arası senkron ve ana sayfa toplayıcısı.
- [x] Yönetici raporu ve panel bağlantısı; içerik ve çerez metinlerini güncelle.
- [x] Testler, TypeScript, lint, build, tarayıcı uçtan uca doğrulama.
- [x] Canlı altyapıya erişim ve migration olanaklarını kontrol et; sonucu açıkla.

## Doğrulama

205/205 test başarılı; tsc ve değişen dosyalarda ESLint temiz. Üretim build'i geçti.
Mevcut HEIC webpack ve ApprovedClient img uyarıları var. Native IAB ile 390px ve
masaüstünde kabul/ret/değiştirme kontrol edildi. Yerel gerçek Next HTTP -> Supabase
SDK -> PostgreSQL migration akışı `analytics-smoke-check.mjs` ile geçti; dört ölçüm,
idempotent yeniden gönderim, özel ekran reddi ve rıza yokken 403 doğrulandı.
Canlı Supabase SQL Editor'de tablo kuruldu; cleanup_active=true görüldü.
Production env'leri sensitive tipinde olduğundan CLI ile yerel değerleri okunamadı;
mevcut değerler değiştirilmedi. Canlı uygulama doğrulaması yayından sonra yapılacak.
