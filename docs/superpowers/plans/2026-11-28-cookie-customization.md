# Genel bilgilendirme ve çerez özelleştirme

Kullanıcı taslak uyarılarının kaldırılmasını, sayfaların genel bilgilendirme olarak
kalmasını ve Kapat yerine Özelleştir eklenmesini istedi. Önceki taslak etiketlerini
koruma kararı bu açık kullanıcı talebiyle değişti. Tam KVKK uyumu iddia edilmeyecek;
veri sorumlusu, aktarım ve başvuru/dekont silme eksikleri özel kontrol belgesinde kalır.

- Genel bilgilendirme başlıkları, açıklamalar ve bağlantılardan taslak etiketlerini kaldır.
- Çerez bandına ilk ziyarette de Özelleştir ekle. Ayrı görünümde zorunlu çerezler
  kilitli açık; analiz yeni kullanıcı için kapalı, kayıtlı kullanıcı için mevcut tercih.
- Düzenleme kaydedilmeden rıza değişmez. Kaydet mevcut rıza API'sini kullanır;
  Geri özet görünümüne döner. Kabul/ret eşit sunulur ve mevcut durdurma korunur.
- Önce bu davranışların testlerini yaz, sonra uygula. Tsc, lint, ilgili testler,
  build ve tarayıcıda kontrol et; repo yönergesine göre commit/push ve yayını doğrula.

Doğrulama: üç yeni test önce eksik Özelleştir davranışı nedeniyle başarısız oldu,
uygulamadan sonra geçti. İlgili toplam 28 test, tsc ve değişen dosyaların lint'i
başarılı. Üretim build'i geçti; mevcut HEIC/img uyarıları devam ediyor.
IAB'de 390px görünüm, zorunlu çerezlerin kilitli olması, analizin varsayılan kapalı
olması ve tercihi kaydetme/açıp kapama doğrulandı. Geçici viewport sıfırlandı.
