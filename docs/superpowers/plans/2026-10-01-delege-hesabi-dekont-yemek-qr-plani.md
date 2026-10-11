# AERO delege hesabı, dekont ve yemek QR sistemi — uygulama planı

**Tarih:** 1 Ekim 2026  
**Durum:** Tasarım ve uygulama planı; bu çalışmada ürün kodu, canlı veritabanı, hesap, mail veya yayın değiştirilmedi.  
**Amaç:** Yalnızca başvurusu uygun bulunan delegelere hesap erişimi vermek; dekont ve banka kontrolünden sonra kesin kabul ve QR oluşturmak; personelin telefonundan öğün bazında geçiş kaydetmek.

**Mimari:** Google Forms başvuruları mevcut entegrasyon üzerinden Supabase'e alınır. İlk kabul, davet ve katılımcı hesabı sürecini başlatır. Ödeme onayı, kesin kabul, aktif QR ve kesin kabul mail işi tek veritabanı işleminde kaydedilir. Mail teslimatı bu kararların ön koşulu değildir. Yemek geçişleri merkezi sunucudan doğrulanır.

**Teknolojiler:** Mevcut Next.js/React/TypeScript, Supabase Postgres/Auth/Storage, Brevo ve `qrcode`/`qr-scanner`. Yeni ödeme sağlayıcısı veya banka API entegrasyonu bu sürümde yoktur.

**Kapsam belgesi:** Bu dosyadaki kullanıcı akışı ve kararlar, görüşmede istenen tasarımı tanımlar. Yalnızca plan yazılması istendiği için uygulama kodu ve çalıştırılacak migration hazırlanmaz. Uygulama ayrıca istendiğinde görevler sırayla `superpowers:executing-plans` ile yürütülür.

## 1. Delegenin göreceği akış

1. Google Forms'a adını, soyadını ve iletişim e-postasını yazar. Bu aşamada hesap açılmaz.
2. Başvuru admin paneline düşer. Admin komiteyi belirleyip başvuruyu uygun bulur.
3. Forma yazılan iletişim e-postasına ilk kabul maili gider: “Başvurunuz uygun bulunmuştur. Kesin kabul için hesabınızı açıp ödeme ve dekont işlemini tamamlayın.” Buton: “Hesabımı aç”. QR hazırmış gibi bir ifade kullanılmaz.
4. Delege e-postasını doğrular, şifresini belirler ve katılımcı paneline girer. Komitesi, IBAN, tutar, ödeme referansı, ödeme son tarihi ve dekont yükleme alanını görür. QR bölümü “Ödemeniz onaylandığında açılacak” der.
5. Dekont yükler; “Ödemeniz kontrol ediliyor” durumunu görür.
6. Admin dekontu ve bankaya gelen parayı kontrol eder. Ödemeyi onaylarsa kesin kabul gerçekleşir, QR açılır ve bildirim maili kuyruğa girer.
7. Delege hesabından QR'ını/yaka kartını açar veya indirir. Personel `/tara` üzerinden aktif öğün için okutur.

İlk kabulden önce reddedilen veya hâlâ bekleyen başvurulara katılımcı hesabı/daveti oluşturulmaz. İlk kabulden sonra henüz aktive edilmeyen davet için teknik Auth kaydı oluşabilir; bu, bütün başvuranlara hesap açılması anlamına gelmez.

## 2. Mevcut kod ve çalışma alanı

Planın kaydedildiği açık checkout `main` üzerindeki `aero-landing` tanıtım sitesidir. Operasyon kodu inceleme sırasında şu çalışma kopyasında bulundu:

`C:/Users/kağan/.codex/worktrees/basvuru-onay-qr/Users__kağan__Desktop__aero_cal`

Doğrulanan mevcut parçalar:

- `app/api/integrations/google-forms/route.ts`: gizli başlıkla korunan Forms giriş endpoint'i; ad, soyad ve e-posta alıyor. Gerçek Google tetikleyicisinin bağlı olduğu doğrulanmadı.
- `supabase/migrations/202609260001_aero_operations.sql`: başvurular, personel, mail, QR ve tek etkinlik girişi.
- `supabase/migrations/202609260002_mail_queue_and_badges.sql`: iptal ve QR yenileme.
- `lib/auth/permissions.ts`: mevcut admin/personel yetkisi; katılımcı yetkisi bulunmuyor.
- `components/check-in/ScannerClient.tsx`: kamera, manuel kod ve istek kimliği var; sonuç sonrası kamera duruyor ve sıradaki kişi butonu kullanılıyor.
- Mevcut `record_mail_event` mail olayıyla kesin onay ve QR üretiyor. Yeni akışta bu iş kuralı kaldırılmalı.
- Mevcut geçiş benzersizliği etkinlik + katılımcı üzerinden. Yemek için etkinlik + öğün + katılımcı olmalı.

Uygulama başında checkout, branch ve değişiklikler yeniden doğrulanmalı. `supabase/.temp/` ve ilgisiz dosyalar korunmalı. Eski plan silinmez; bu dosya katılımcı hesabı, QR tetikleyicisi ve yemek geçişi kararları bakımından önceki planın yerini alır. Canlı sistemin hangi branch'i kullandığı ayrıca doğrulanır.

## 3. Durumlar ve değişmez kurallar

Başvuru kararı, ödeme, hesap aktivasyonu ve mail durumu ayrı tutulur:

| Alan | Durumlar | Anlam |
|---|---|---|
| Başvuru | `pending`, `accepted_pending_payment`, `confirmed`, `rejected`, `cancelled` | İlk kabul ve kesin kabul ayrıdır. |
| Ödeme | `not_submitted`, `under_review`, `correction_required`, `approved`, `revoked` | Dekont yüklemek ödeme onayı değildir. |
| Davet | `queued`, `sent`, `claimed`, `expired`, `revoked` | Mail sorunu başvuruyu geri çevirmez. |
| Mail | Mevcut kuyruk ve teslimat durumları | Gönderim/teslim bilgisi; başvuru veya ödeme kararı değil. |

- `confirmed` başvurunun onaylı ödemesi ve bir aktif QR kaydı olmalıdır; bunlar aynı transaction içinde oluşturulur.
- İlk kabul/ödemeyi onayla düğmelerinin tekrarı ikinci davet işi, QR veya mail işi üretmez.
- Komite, ücretin o başvuru için sabitlenen değeri ve ödeme süresi sunucuda tutulur; tarayıcıdan gelen tutara güvenilmez. Tutar kuruş cinsinden tam sayı ve para birimiyle saklanır.
- Aynı banka işlemi yalnızca bir başvurunun ödemesine bağlanabilir. İlk sürüm tek ödeme/tek delege kabul eder; toplu veya bölünmüş ödeme manuel istisna olarak kayıt altına alınır, otomatik eşleştirilmez.
- QR içinde ad, e-posta veya dekont bilgisi yoktur; tahmin edilemeyen rastgele kod vardır.
- QR yenilemek öğün geçmişini silmez. Öğün hakkı QR koduna değil katılımcı kaydına bağlıdır.

## 4. Hesap ve başvuru bağlama

Herkese açık katılımcı kaydı kapalıdır. İlk kabul sonrası sunucu yalnızca ilgili e-postayı davet eder. Aynı e-posta için Auth hesabı varsa yeni hesap oluşturmak yerine mevcut doğrulanmış hesap kullanılır. Personel ve katılımcı üyelikleri ayrı tablolarda tutulur; katılımcı olmak admin/personel yetkisi sağlamaz.

Maildeki “Hesabımı aç” bağlantısı süreli ve tek kullanımlık aktivasyon akışına götürür. Form gönderimindeki Google hesabı değil, formun iletişim e-postası esas alınır. Başvuru önce doğrulanmış aynı e-posta hesabına bağlanır. İlk sürümde farklı e-postalı hesaba otomatik aktarım yoktur; adres düzeltmesi admin incelemesi ve yeni adrese doğrulama ile yapılır.

Auth işlemiyle Postgres işlemi tek atomik işlem sayılamaz: ilk kabul ve kalıcı davet işi birlikte kaydedilir; worker Auth davetini işler. Auth başarılı ama yanıt kaybolduysa yeniden denemeden önce kullanıcı e-posta ile bulunur; ikinci hesap yaratılmaz. Davet linki mail önizlemesinde tüketilmemeli; aktivasyon ekranındaki açık kullanıcı işlemiyle doğrulama yapılır. Link süresi dolarsa ilk kabul hâlâ geçerliyken yeni doğrulama istenir. Linkler ve şifreler loglara yazılmaz.

Katılımcı giriş, şifre belirleme ve şifre sıfırlama ekranları personel girişinden ayrıdır. Bütün okumalar oturumun `user_id` üyeliği üzerinden kendi başvurusuna sınırlanır; yalnızca URL'deki başvuru kimliğiyle erişim verilmez. Genel giriş/yeniden davet ekranları hesabın veya kabulün varlığını açıklayan farklı yanıtlar vermez; istek sınırı uygulanır.

## 5. Dekont ve ödeme incelemesi

Önerilen ilk sürüm yükleme sınırı: PDF/JPEG/PNG, en fazla 5 MiB; SVG, HTML ve çalıştırılabilir dosyalar reddedilir. Uzantı, MIME ve dosya imzası kontrol edilir. PDF kodu çalıştıran gömülü önizleyici kullanılmaz. Dosya adı sunucuda rastgele üretilir.

Dekontlar private Storage bucket'ında saklanır. Delege yalnızca kendi başvurusuna yükleyebilir; inceleme yetkili adminlere açıktır. Personel dekont, IBAN veya katılımcının ödeme ayrıntılarını göremez. Görüntüleme için kısa süreli, örneğin 60 saniyelik erişim bağlantısı verilir; URL loglanmaz.

Yükleme önce sunucudan izinli bir nesne yolu alır; yükleme bitince finalize endpoint'i nesne varlığını, boyutunu ve sahipliğini doğrular. Yalnızca bundan sonra `under_review` olur. Yarım kalan yükleme “Dekont alındı” sayılmaz. Referansı olmayan nesneler 24 saatten sonra temizlenebilir. Düzeltme istendiğinde yeni dekont sürümü oluşturulur; incelenen eski sürüm sessizce değiştirilmez.

Admin ekranında isim, komite, beklenen tutar, referans kodu, dekont sürümü ve banka işlem bilgisi bulunur. Kararlar:

- **Ödemeyi onayla:** banka işlem referansı, gelen tutar ve işlem tarihi zorunlu. Onaylı tutar yeterli olmalı; eksik ödeme kesin kabul sağlamaz.
- **Düzeltme iste:** görünür bir gerekçe zorunlu; delege yeni dekont gönderebilir.
- **Ödemeyi geri al / katılımı iptal et:** yetkili admin, gerekçe ve denetim kaydı; QR aynı işlemde pasifleştirilir. Banka iadesi bu panelde otomatik yapılmaz.

Dekont özeti/hash'i olası tekrarları işaretleyebilir ama ödeme kanıtı veya kesin mükerrer kontrolü sayılamaz. Esas kontrol bankadaki işlem referansıdır. Eşzamanlı iki admin aynı sürümü incelerse ikinci işlem güncel kararı döndürür veya sürüm uyuşmazlığı gösterir; eski sürümle onay yapılamaz.

## 6. Yemek geçişi ve telefon ekranı

Her öğün ayrı kayıttır: etkinlik, tarih, öğün adı, açılış/kapanış zamanı ve aktif durumu. İlk sürüm etkinlik için aynı anda tek aktif öğün kullanır. Admin açar; tarama ekranında örneğin “1 Ekim · Öğle yemeği” belirgin görünür. Zamanlar `Europe/Istanbul` ile sunulur; sunucu açık öğünü doğrular.

Personel kendi hesabıyla HTTPS `/tara` adresini açar. Sunucu etkinlik/personel yetkisini, aktif öğünü, kesin kabulü ve aktif QR'ı kontrol eder. Öğün seçiminin değişmesiyle yanlış öğüne yazmamak için tarama isteği görünen öğün kimliğini içerir; kapanmış/değişmiş öğün isteği reddedilir.

| Sonuç | Ekran | Geri bildirim |
|---|---|---|
| İlk geçerli kullanım | Yeşil: “Geçiş kaydedildi”; isim, komite | Kısa onay sesi |
| Aynı öğünde tekrar | Kırmızı: “Bu öğün için daha önce geçiş yaptı”; ilk geçiş saati | Uyarı sesi, destek varsa titreşim |
| Geçersiz/iptal edilmiş QR | Sarı: “Geçersiz veya iptal edilmiş kart” | Başarı sesi verilmez |
| Bağlantı/oturum/kapalı öğün | Ayrı açıklayıcı hata | Başarı gösterilmez; çözüm sunulur |

Normal sonuç 2 saniye gösterilir ve otomatik kapanır. “Sıradaki kişi” butonu yoktur. Kamera açık kalır; sonuç görünürken yeni istek başlatılmaz. Aynı kart kamerada kaldığında sürekli tekrar alarmı vermemek için okuma kilidi uygulanır: aynı kod son görüldüğü andan itibaren en az 1 saniye kaybolmadan yeniden işlenmez; farklı kart sonuç süresinden sonra işlenebilir. Sensör/decoder callback davranışı gerçek cihazla doğrulanır.

Ses, kullanıcının “Kamerayı aç” veya manuel kontrol et tıklamasında hazırlanır. Titreşim tüm telefon/tarayıcılarda desteklenmez; özellikle iPhone web deneyiminde garantili kabul edilmez. Ses/titreşim engellenirse renk, metin ve erişilebilir durum bildirimi çalışır. Kamera izni reddedilirse manuel kart kodu kullanılır. Hatalar normal sonuç gibi iki saniyede kaybolmaz.

İstek yanıtı kaybolursa aynı işlem kimliğiyle tekrar denenir. İşlem kimliği sonucun bilinmesine kadar cihazda korunur; sayfa yenilenmesi ikinci öğün hakkı yaratmaz. İki telefon aynı anda okutursa veritabanındaki `unique(event_id, meal_session_id, application_id)` yalnızca bir geçişe izin verir. Tekrar yanıtı ilk geçiş saatini içerir.

İlk sürüm çevrimdışı otomatik kabul yapmaz. Kesintide yedek bağlantı kullanılır; sorumlu adminin kontrollü istisna kaydı ayrıca denetlenir. Genel etkinlik giriş kaydı korunur; yemek kullanımı ayrı tabloda tutulur.

## 7. Dosya ve arayüz haritası

Aşağıdaki yollar operasyon çalışma kopyasına göredir. Yeni migration adı uygulama günündeki sıraya göre çakışmadan seçilir; mevcut migration'lar yeniden yazılmaz.

| Dosya/alan | İş |
|---|---|
| Yeni `supabase/migrations/*_participant_payment_meals.sql` | Başvuru durum dönüşümü; `participant_memberships`, `participant_invites`, `payment_submissions`, `payment_reviews`, `meal_sessions`, `meal_redemptions`; RLS ve atomik RPC'ler |
| Mevcut Forms endpoint'i; yeni `scripts/google-forms-sync.gs` | Yanıt kimliği, sabit etkinlik, güvenli tekrar deneme ve kayıp yanıt uzlaştırması |
| Yeni `lib/auth/participant-permissions.ts` | Kendi başvurusuna erişim; personel rolünden bağımsız |
| Yeni `app/(operations)/katilimci/*`, `components/participant/*` | Giriş/aktivasyon, başvuru, komite, ödeme, dekont ve QR ekranları |
| Yeni `app/api/participant/{me,receipts,qr}/route.ts` | Oturuma bağlı okuma, yükleme başlatma/finalize ve QR erişimi |
| Yeni `app/api/panel/payments/route.ts`, `components/panel/PaymentsClient.tsx` | Ödeme inceleme ve sürüm kontrollü karar |
| Yeni `app/api/panel/meals/route.ts` | Öğün aç/kapat ve listeleme |
| Mevcut `lib/mail/*`, mail worker ve Brevo webhook | İlk kabul/aktivasyon ve kesin kabul için ayrı mail türleri; webhook artık QR üretmez |
| `components/check-in/ScannerClient.tsx`, `app/api/check-in/route.ts` | Aktif öğün, 2 saniyelik sonuç, tekrar okuma kilidi, idempotent istek |
| Yeni `lib/check-in/feedback.ts`, `app/(operations)/operations.css`, `lib/content.ts` | Ses/titreşim, renkler ve merkezi Türkçe metinler |
| `tests/integration/database.test.mjs`, yeni katılımcı/ödeme/öğün testleri | Yetki, transaction ve eşzamanlılık senaryoları |

Önerilen RPC sözleşmeleri: `accept_application(application_id, committee_id, expected_version)`, `finalize_payment_submission(application_id, storage_object_id, expected_version)`, `approve_payment(submission_id, bank_reference, amount_minor, expected_version, request_id)` ve `redeem_meal(code, meal_session_id, request_id)`. Kullanıcı/personel kimliği payload'dan alınmaz; oturumdan belirlenir. Banka referansı başvurular arasında benzersizdir. Kabul veya ödeme iptali aynı başvuru satırını kilitleyerek taramayla tutarlı sıralanır.

## 8. Sıralı uygulama görevleri

Her görevde önce aşağıdaki davranış testleri yazılır ve başarısızlığı görülür; sonra en küçük uygulama yapılır ve testler tekrar çalıştırılır. Kod/deploy bu plan yazımının parçası değildir.

### Görev 1 — Veri modeli ve eski kayıtlara geçiş

- [ ] Canlı dağıtılan branch, mevcut tablo/migration durumu ve eski onaylı kayıt sayısını salt okunur doğrula; yedekleme ve dönüşüm raporu hazırla.
- [ ] İlk kabulün QR oluşturmadığını; ödeme onayının QR ve kesin kabulü birlikte oluşturduğunu; transaction hatasında yarım kayıt kalmadığını test et.
- [ ] Yeni durumları, tabloları, kısıtları, RLS ve RPC'leri ekle. Mevcut mail webhook'unun QR/karar üretimini kaldır.
- [ ] Eski `approved` kayıtları otomatik olarak “ödendi” sayma. Ödeme kanıtı olmayanlara inceleme durumu ver; mevcut QR erişimini kontrollü geçiş kararıyla ele al. Daha önce doğrulanmış ödemeler yalnızca belgeli admin dönüşümünden geçsin.
- [ ] PGlite/veritabanı testlerini çalıştır; migration'ı yerelde eski örnek veri üzerinde prova et.

### Görev 2 — Forms aktarımı ve ilk kabul

- [ ] Aynı Forms yanıtının tekrarının yeni kayıt üretmediğini; farklı yanıt/aynı e-postanın sessizce kaybolmayıp incelemeye düştüğünü test et.
- [ ] Kaynak yanıt kimliği ve etkinlik eşlemesini ekle. “İlk etkinliği seç” yaklaşımını açık etkinlik ayarına çevir.
- [ ] Google Sheets/Forms tetikleyicisini hazırlayıp başarısız aktarımları sınırlı tekrar deneme ve senkronizasyon kaydıyla takip et. Eski başvurular için CSV önizleme/aktarımı sun.
- [ ] Admin ilk kabulünü komite, beklenen ödeme, referans ve davet işiyle kaydet. Redde hesap/davet yaratılmadığını test et.

### Görev 3 — Davet, hesap ve katılımcı paneli

- [ ] Kabul edilmemiş e-postanın aktivasyon alamadığını; delege A'nın delege B'yi/ödeme dosyasını göremediğini; katılımcının admin endpoint'ine erişemediğini test et.
- [ ] Davet worker'ı, e-posta doğrulama, şifre belirleme ve mevcut Auth hesabı eşlemesini ekle. Başarısı belirsiz davette kullanıcı aramasıyla uzlaştır.
- [ ] Katılımcı giriş/şifre sıfırlama ve paneli ekle; sadece ilk kabul sonrası açılan alanları göster.
- [ ] Süresi dolan/iptal edilen daveti, mail önizlemesini, yanlış adres düzeltmesini ve oturum süresi dolmasını doğrula.

### Görev 4 — Dekont yükleme ve admin incelemesi

- [ ] 5 MiB üstü, sahte MIME, yabancı başvuru yolu ve yarım yükleme testlerini ekle; bunların inceleme kaydı oluşturmadığını doğrula.
- [ ] Private bucket, yükleme başlatma/finalize ve dekont sürümlerini ekle.
- [ ] Admin ödeme ekranını ve onay/düzeltme/geri alma işlemlerini ekle.
- [ ] Aynı banka referansı, eksik tutar, iki adminin eşzamanlı kararı, eski dekont sürümü ve onayla/iptal et yarışını test et.
- [ ] Mail kuyruğu başarısız olsa bile kesin kabul ve QR'ın erişilebilir kaldığını doğrula.

### Görev 5 — Öğün geçişleri ve otomatik tarama

- [ ] Aynı öğünde iki cihazın yalnızca bir geçiş üretmesini; başka öğünde aynı QR'ın çalışmasını; yenilenen QR'ın geçmiş hakkı sıfırlamamasını test et.
- [ ] Öğün aç/kapat ve yetkili tarama RPC'sini ekle; öğün değiştirilirken gelen eski isteği reddet.
- [ ] İstenen yeşil/kırmızı/sarı sonuçları, ses ve destek varsa titreşimi ekle. Normal sonucu 2 saniyede temizle; sıradaki kişi butonunu kaldır.
- [ ] Aynı kartı kamera önünde 10 saniye tutarak tek sonuç/tek ses çıktığını; kart kaldırılıp tekrar gösterilince kırmızı uyarı çıktığını doğrula.
- [ ] İstek yanıtı kaybı, yenileme, ağ kesintisi, personel yetki iptali, kamera reddi ve ses/titreşim desteksizliğini dene.

### Görev 6 — Uçtan uca doğrulama ve kontrollü yayın

- [ ] `npm.cmd test`, `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build` ve `git diff --check` çalıştır; Edge Function/Deno kodu için ayrı kontrol yap.
- [ ] Tek test delegesiyle Forms → ilk kabul → mail → aktivasyon → dekont → banka kontrolünü temsil eden ödeme onayı → QR → ilk öğün → tekrar öğün → ikinci öğün akışını doğrula.
- [ ] Gerçek iPhone/Safari ve Android/Chrome üzerinde izin, ses, titreşim desteği, 2 saniye ve manuel kodu dene. Basılı yaka kartını gerçek ışık altında tara.
- [ ] IBAN, ücret, son tarih, öğünler, dosya saklama/silme süresi ve admin/personel listesi organizasyon tarafından sağlanan gerçek değerlerle ayarlansın. Plan bu değerleri uydurmaz; ayarlar tamamlanmadan kabul maili gönderilmez.
- [ ] Canlı schema/Auth/Storage izin değişikliklerini ve yayını ayrıca yetkilendirilmiş aşamada uygula. Gerçek alıcıya test maili gönderimini ayrıca onaylanmış tek adresle yap.
- [ ] Geri dönüş planını hazırla: özellikleri kapat, yemek taramasını durdur, kayıtları koru; ödeme/öğün geçmişini silen geri migration çalıştırma.

## 9. Kabul ölçütleri ve operasyon

- İlk kabulden önce hiçbir delege daveti yok; ilk kabulden sonra yalnızca ilgili adres davetli.
- Delege komitesini ve ödeme durumunu görür; ödeme onayından önce QR göremez.
- Dekont yüklemek otomatik ödeme onayı sağlamaz.
- Admin onayı tek aktif QR oluşturur; tekrar tıklama, webhook veya mail retry bunu çoğaltmaz.
- Bir öğün için bir katılımcının en fazla bir geçişi vardır; farklı öğünler birbirini engellemez.
- Normal sonuçlar 2 saniye sonra kapanır; aynı kart kamerada kalınca ses/titreşim döngüsü oluşmaz.
- Personel yalnızca geçiş için gerekli bilgiyi görür. Dekontlar herkese açık URL ile yayınlanmaz.
- Audit kaydı ilk kabul, adres değişimi, ödeme kararları, QR iptal/yenileme, öğün aç/kapat ve geçişleri aktör/zaman/gerekçeyle izler; ham QR/davet bağlantısı kaydetmez.
- Operasyon ekranında başarısız Forms aktarımı, başarısız davet/mail, bekleyen ödeme ve başarısız yükleme görünür. E-posta teslimi katılım veya ödeme kararını değiştirmez.

## 10. Kaynaklar ve sınırlar

- [Google Apps Script — Installable Triggers](https://developers.google.com/apps-script/guides/triggers/installable): Forms/Sheets gönderim tetikleyicileri.
- [Supabase — Storage Buckets](https://supabase.com/docs/guides/storage/buckets/fundamentals): private bucket erişimi ve süreli bağlantılar.
- [Supabase — User Management](https://supabase.com/docs/guides/auth/managing-user-data): Auth kullanıcıları ve uygulama verisi ayrımı.
- [Supabase — Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security): katılımcı ve personel erişim sınırları.
- [MDN — Vibration API](https://developer.mozilla.org/en-US/docs/Web/API/Vibration_API): titreşim desteği sınırlıdır; görsel/sesli yedek gerekir.
- [AWS — Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/): belirsiz yanıtlarda aynı işlem kimliğiyle güvenli tekrar.
- [DENSO WAVE — QR code area](https://www.qrcode.com/en/howto/code.html/index.html): baskıda dört modüllük boş kenar.

Kaynaklar 1 Ekim 2026 tarihinde araştırıldı. Canlı Supabase/Brevo/Forms ayarları, banka entegrasyonu, gerçek mail teslimatı ve fiziksel tarama bu plan çalışmasında doğrulanmadı. Teknik dosya yolları mevcut operasyon çalışma kopyasına dayanır; uygulama başlamadan yeniden kontrol edilir.
