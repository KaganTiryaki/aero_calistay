# KVKK: yayından önce tamamlanacaklar

1 Aralık güncellemesi: davranış analizi v2 kapsamına sabit etkileşim kodları,
kaydırma seviyeleri ve aktif okuma eşikleri eklendi. v1 kabulü yeni kapsama otomatik
taşınmaz; v1 ret korunur. Ham olaylar 24 saat, ziyaretçi kodu içermeyen günlük toplamlar
30 gün tutulur. 202612010001 migration'ı canlı SQL Editor'de uygulandı; service_role
erişimi ve mevcut temizlik takvimi korundu. Bunlar başvuru/dekont kayıtlarının
imhası veya önceki kimlik/aktarım eksiklerinin tamamlanması anlamına gelmez.

28 Kasım güncellemesi: Kullanıcı açıkça taslak uyarılarının kaldırılmasını ve
metinlerin genel bilgilendirme olarak kalmasını istedi. Kamuya açık sayfalardaki
taslak uyarısı/etiketleri kaldırıldı; `/kvkk` başlığı Kişisel veri bilgilendirmesi
olarak değişti. Bu, aşağıdaki hukuki eksiklerin giderildiği anlamına gelmez.
Bu belge iç kontrol içindir; kamuya açık UI'da gösterilmez. Çerez bandındaki
Kapat yerine Özelleştir eklendi; zorunlu kategori kilitli açık, analiz tercihi
değiştirilebilir ve ancak açık Kaydet işlemiyle uygulanır.

Yerel siteye `/kvkk` ve `/cerez-politikasi` taslakları eklendi. Metinlerin kaynağı
`lib/content.ts`. Footer, iletişim, operasyon ekranları, katılımcı girişi ve dekont
yükleme alanı bu sayfalara bağlandı. Yeni çerez/rıza kutusu veya izleme eklenmedi.

## Açık kalan bilgiler

1. Kullanıcı talebiyle veri sorumlusu kimliği yazılmadı. KVKK m.10'un zorunlu bir
   unsuru eksik olduğu için metin nihai aydınlatma olarak yayımlanamaz. Bunun yerine
   geçecek genel bir “AERO ekibi” kimliği uydurulmadı.
2. Kullanıcı 28 Kasım'da form alanlarını e-posta, isim, soyisim ve numara olarak
   açıkladı; numara telefon olarak yorumlandı. Kimlik/iletişim bilgileri ve başvuru
   yanıtlarını kapsayan genel ifade istendi. Sisteme aktarılan alanlar ad/soyad/e-posta;
   formdaki telefonun ayrıca uygulamada saklandığı iddia edilmedi. İleride farklı veri
   kategorileri eklenirse metin buna göre güncellenmeli.
3. Kullanıcı sponsorlarla ve organizasyon dışıyla paylaşım olmadığını teyit etti.
   Bu, bağımsız amaçları için üçüncü kişilere paylaşım yapılmadığı şeklinde metne
   eklendi. Google/Supabase/Brevo gibi teknik hizmetlerin veri işlemesi ayrıca açıklandı;
   “hiçbir üçüncü kişiyle asla paylaşılmaz” beyanı eklenmedi.
4. Supabase proje bölgesi, Brevo ve hosting veri konumları/alt işleyenleri, KVKK m.9
   aktarım şartları ve sözleşmeleri doğrulanmalı. GDPR sözleşmesi olduğu varsayılarak
   Türk KVKK standart sözleşmesinin de sağlandığı iddia edilmedi.
5. Kullanıcının “4. hayır” cevabı: 18 yaş altı katılımcı, fotoğraf/video yayımı ve
   sağlık/alerji verisi yok şeklinde yorumlandı. Bunlardan biri varsa ayrıca ele alınmalı.
6. Başvuru/hesap/ödeme ilişkisinin niteliği ve taslaktaki m.5 hukuki sebepleri gerçek
   veri sorumlusu tarafından doğrulanmalı. Resmî başvuru adresi ve yolları tamamlanmalı.

## Bir günlük saklama kararı

Kullanıcı başvuru, dekont ve katılım kayıtlarını etkinlikten 1 gün sonra silmeyi
istiyor. Bu değişiklik otomatik imha mekanizması kurmaz ve mevcut kayıtları silmez.
Kesin etkinlik bitişi, silme sorumlusu, kapsam ve işin çalışması ayrıca sağlanmalı.
Geri dönüşü zor toplu silme, salt metin ekleme görevinin parçası olarak çalıştırılmadı.

Silme envanteri: Google Form yanıtları ve bağlı Sheets; applications, katılımcı
hesapları, ödeme incelemeleri, Supabase Storage dekontları, giriş/yemek kayıtları,
e-posta kuyrukları/içerikleri ve Brevo kayıtları, yerel CSV/PDF kopyaları ve yedekler.
Somut bir yasal saklama yükümlülüğü varsa kapsam ve süre ayrıca değerlendirilir.
Geçici aktivasyon içeriklerinin mevcut temizliği bütün bu verileri silmez.
Supabase ve hosting yedeklerinin/teknik loglarının da 1 günde silindiği doğrulanmadı.

`aero_device_id` kodda 180 gün, `aero_activation_proof` 10 dakika; Supabase oturum
çerezinin gerçek Max-Age/Expires değeri canlı ortamda doğrulanmalı. Bu teknik ömürler
başvuru/dekont/katılım saklama kararıyla aynı kapsamda değildir. Güvenlik loglarının
sunucu tarafındaki saklama politikası ayrıca kesinleştirilmeli.

## Google Form için kopyalanabilir kısa bildirim taslağı

Nihai KVKK sayfası tamamlanınca form açıklamasına, ilk kişisel veri sorusundan
önce eklenebilir. `[SİTE ADRESİ]` gerçek alan adıyla değiştirilmeli:

> Başvurunuzda paylaştığınız bilgiler başvuru değerlendirmesi ve sizinle iletişim
> kurulması için işlenir. Kabul edilmeniz hâlinde katılımcı hesabı, ödeme kontrolü ve
> etkinlik katılımı işlemleri de yürütülür. İşlenen veriler, hukuki sebepler, hizmet
> sağlayıcılar, saklama süreleri ve haklarınız için KVKK Aydınlatma Metni:
> https://[SİTE ADRESİ]/kvkk
> KVKK iletişim: aerosirkulasyoncalistayi@gmail.com

Bu metin bir açık rıza sorusu değildir. Zorunlu “tüm işlemlere rıza veriyorum”
kutusu eklenmemeli. Aydınlatmanın hangi sürümünün ne zaman sunulduğu ispatlanabilir
olmalı. Form sahibi mevcut yanıt sahiplerinin daha önce nasıl aydınlatıldığını da
değerlendirmeli. Formun kendisi bu görevde değiştirilmedi; düzenleme erişimi yok.

## Nihai hâle geçiş

28 Kasım'da kullanıcının açık talebiyle dört ölçüm ve kabul/ret arayüzü eklendi.
Kapsam: ana sayfa açılışları, başvuru bağlantısına tıklanan açılışlar, bölüm görüntüleme
oranları ve mobil/masaüstü dağılımı. Başvuru tıklaması tamamlanmış başvuru sayısı değildir.
Yalnızca kabulden sonra çalışır; ret site erişimini engellemez ve tercih değiştirilebilir.
Hesap/ödeme/QR/personel ekranları, form içerikleri ve iletişim bilgileri analize girmez.
Olaylar mevcut Supabase üzerinde, 24 saatlik raporlama penceresiyle tutulur.
`aero_cookie_preferences` HttpOnly tercih çerezi 180 günlüktür. Kalıcı ziyaretçi kimliği yoktur.
Her açılışa verilen rastgele kod sadece bellekte tutulur. Veri sorumlusu kimliği ve
aktarım eksikleri, rıza bandı eklenmesiyle kendiliğinden tamamlanmış sayılmaz.

Canlı `aero-calistay` Supabase projesinde `202611280001_site_analytics.sql` içeriği
SQL Editor üzerinden uygulandı. Tablo ve beş dakikalık temizlik görevi etkin olarak
doğrulandı. Bu yalnızca yeni analitik tablosunun eski kayıtlarını temizler;
başvuru/dekont/katılımcı imhasını kurmaz. RPC'ler yalnızca service_role'a açıktır.
Son 24 saat raporu yönetici panelinde `/panel/analiz` yolundadır.

- Eksikleri ve somut hukuki sebepleri tamamla; taslak/planlanan ifadelerini düzelt.
- Gerçek silme sürecini ve yurt dışı aktarım dayanağını kur/doğrula.
- Metinleri resmî KVKK aydınlatması olarak sunmadan önce kimlik, aktarım ve diğer
  eksikleri tamamla. Genel bilgilendirme başlığı ve noindex tek başına hukuki yükümlülükleri kaldırmaz.
- Google Form'a bağlantıyı ekle; canlı ortam çerezlerini kontrol et.
- Özellikler kullanıcı talebi ve repo yönergesiyle yayımlanabilir; genel bilgilendirme
  yayını metinlerin resmî aydınlatma için eksiksiz olduğu iddiasını taşımaz.

## Dayanak kaynaklar

- [KVKK aydınlatma yükümlülüğü](https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-)
- [Aydınlatma Tebliği](https://www.kvkk.gov.tr/Icerik/4132/aydinlatma-yukumlulugunun-yerine-getirilmesinde-uyulacak-usul-ve-esaslar-hakkinda-teblig)
- [Yurt dışına aktarım](https://www.kvkk.gov.tr/Icerik/2053/Yurtdisina-Aktarim)
- [Çerez rehberi](https://www.kvkk.gov.tr/Icerik/7353/Cerez-Uygulamalari-Hakkinda-Rehber)
- [Başvuruların cevaplanması](https://www.kvkk.gov.tr/Icerik/2046/Ilgili-Kisiler-Tarafindan-Yapilan-Basvurularin-Cevaplanmasi-Yukumlulugu)
