# KVKK metinleri ve site bağlantıları

Kullanıcı KVKK metinlerinin hazırlanmasını ve mevcut siteye eklenmesini istedi.
Mevcut Next.js/Tailwind tasarımı korunacak; metinler `lib/content.ts` içinde tutulacak.
`/kvkk` ve `/cerez-politikasi` herkese açık, okunabilir sunucu sayfaları olacak.
Footer, iletişim, operasyon ekranları ve dekont yükleme formu metinlere bağlanacak.
Rıza gerektiren yeni bir işleme amacı eklenmiyor; zorunlu kabul kutusu eklenmeyecek.

## Yaklaşım

Seçilen uygulama: ayrı sayfalar ve veri toplama noktalarında kısa bağlantılar.
Tek footer cümlesi mevcut veri kapsamını açıklamıyor. Modal uzun metinleri okumayı
ve doğrudan bağlantı paylaşımını zorlaştırıyor; kullanılmayacak.
Yeni izleme aracı, çerez, bağımlılık veya animasyon eklenmeyecek.

## Kullanıcının verdiği bilgiler

- Veri sorumlusu bilgisi yazılmayacak (kullanıcının açık talebi).
- KVKK iletişimi: aerosirkulasyoncalistayi@gmail.com.
- Başvuru/dekont/katılım kayıtları için hedef: etkinlikten sonra 1 gün.
- 18 yaş altı, fotoğraf/video paylaşımı ve sağlık/alerji toplama sorularına “hayır”.
- Başvuru form üzerinden. 28 Kasım: e-posta, ad, soyad ve numara (telefon olarak
  yorumlandı) ile genel başvuru yanıtlarını kapsayan ifade istendi.
- 28 Kasım: sponsorlarla/organizasyon dışıyla veri paylaşılmadığı teyit edildi;
  teknik hizmet sağlayıcıların işlemesi ayrıca açıklanacak.

## Eksik bilgi ve yayın sınırı

Veri sorumlusu kimliği KVKK m.10 kapsamında zorunlu olduğundan bu bilgi olmadan
metin tamamlanmış gibi sunulmayacak. Kullanıcı talebi gereği kimlik bölümü
eklenmeyecek; sayfalar taslak uyarısı ve noindex ile yerel olarak hazırlanacak.
Kamuya yayın/otomatik push, eksik hukuki bilgileri kesinleşmiş gibi yayımlayacağı
için bu aşamada yapılmayacak. Supabase/Brevo/hosting aktarım mekanizmaları
doğrulanmadı; geçerli standart sözleşme varmış gibi yazılmayacak.
Bir günlük toplu silme işi mevcut değil; metin eklemek otomatik imha kurmaz.
Google Form'a aydınlatma eklenmesi ayrıca form sahibinin düzenleme erişimini gerektirir.

## Doğrulama

TypeScript/ESLint, üretim derlemesi ve mevcut katılımcı arayüz testleri çalıştırılacak.
Üretilen sayfalarda taslak uyarısı, bağlantılar ve çerez envanteri kontrol edilecek.
