# Davranış analizi ve bulunabilir çerez tercihleri

Kullanıcı görünmeyen çerez alanını ve ziyaretçilerin sitede ne yaptığını ölçen
kullanışlı bir analiz istedi; uygulama tercihlerini ajanına bıraktı.

## İnceleme ve yaklaşım

Canlı www alan adında kayıtlı ret tercihi bulundu; bant tekrar açılmıyor, küçük sabit
düğme var. Daha önce kullanılmamış Vercel alan adında ilk ziyaret bandı görünüyor.
Dolayısıyla bandı her girişte zorlamak yerine kayıtlı durumu görünür kılacağız.
Mevcut rapor sadece 24 saatlik raw olayları okuyor; 3 gün sonra geçmiş kayboluyor.

Seçilen yaklaşım: mevcut Supabase üzerinde 30 gün tutulan günlük toplamlar;
24 saatlik ham kayıtlar korunur. Üçüncü taraf analiz/replay yerine, sabit kodlarla
link/SSS/disiplin/fotoğraf tıklamaları, %25/50/75/100 kaydırma ve görünür sekmede
etkin okuma eşikleri (15/30/60/120 sn). Form, hesap, ödeme, QR, URL parametreleri,
IP ve iletişim verileri analitik kayıtlara alınmaz. Etkileşimler açılış başına
bir kez sayılır; tekil insan/başvuru tamamlanma sayısı iddia edilmez.

Yeni kapsam için v2 rıza gerekir. v1 kabul yeni kapsamı otomatik açmaz; eski ret
korunur. Yeni banner ve çerez metni kapsam ve süreleri açıklar.

## Uygulama

- [x] Rıza yükseltme, sabit olay şeması, görünürlük/idle ve günlük toplam testleri.
- [x] v2 rıza + API doğrulama; minimal ve durdurulabilir toplayıcı.
- [x] RLS korumalı günlük özet migration'ı; idempotent kayıt ve 30 günlük rapor.
- [x] Sabit eylem işaretleri; panelde belirgin Analiz sekmesi ve bugün/7/30 gün grafikleri.
- [x] Tercih düğmesinde durum; footer'dan yeniden açma; açıklamaları güncelle.
- [x] Testler, tsc/lint/build, yerel tarayıcı ve HTTP -> PostgreSQL smoke kontrolü.
- [ ] Canlı migration, repo yönergesine uygun push, yayın ve canlı kontrol.

Veri sorumlusu/yurt dışı aktarımına ilişkin önceki kontrol maddeleri bu arayüz
iyileştirmesiyle giderilmiş sayılmaz; genel bilgilendirme tercihi korunur.

## Doğrulama

214 test geçti; yeni testler önce kırmızı görüldü. Tsc ve değişen dosyalarda lint
temiz. Normal build ve sahte Supabase konfigürasyonuyla dinamik panel build'i geçti.
IAB'de örnek verili panel, 7/30 gün filtreleri, grafik ve 390px taşma kontrolü yapıldı.
HTTP smoke testi yeni rıza -> Next API -> Supabase SDK -> gerçek PostgreSQL migration
akışında tüm yedi ölçüm grubunu ve tekrar gönderim/ret korumasını doğruladı.

Canlı SQL Editor'de 202612010001 migration'ı uygulandı. daily_table var,
anon_access=false, cleanup_active=true görüldü. v1 kayıtlar yeni 30 günlük toplamlara
aktarılmıyor; yeni kapsam yalnızca v2 rızalı olaylardan oluşur. Kamuya açıklanmamış
geçmiş ziyaretler geriye dönük üretilmedi. Canlı yayın sonrasında istek/kayıt ayrıca
kontrol edilecek.
