# AERO güvenlik incelemesi

Tarih: 11 Ekim 2026. İncelenen yerel sürüm: `main`, `9c21c4c3664557af9cece0907e8a7429f76e00e0`.

**Sonuç:** Yerel kod ve migration setinde dört güvenlik kusuru doğrulandı: iki yüksek, iki orta öncelik. Ayrıca üretim bağımlılıklarında üç paket için güvenlik uyarısı bulundu; bunların bu uygulamada dışarıdan sömürülebilir olduğu doğrulanmadı. Güvenlik düzeltmesi yapılmadı.

## Kapsam ve kanıt sınırı

Next.js giriş ve katılımcı API'leri, yönetici/personel yetkilendirmesi, panel API'leri, Supabase RLS ve RPC izinleri, dekont yükleme, QR/öğün geçişi, e-posta işleyicisi ve webhook'lar incelendi. Depodaki 17 migration geçici PGlite veritabanına uygulandı; yalnızca yapay hesap ve kayıtlar kullanıldı. npm bağımlılık uyarıları güncel duyurularla karşılaştırıldı.

Canlı siteye saldırı isteği gönderilmedi. Canlı Supabase şeması, Auth/CAPTCHA/kota ayarları, Vercel kuralları ve gerçek kullanıcı verileri okunmadı veya değiştirilmedi. Bu rapor yerel sürümü kapsar; canlı dağıtımın aynı commit ve kuralları kullandığı ileri sürülmez. Harici güvenlik duyurularını okumak ve npm audit çalıştırmak dışında ağ üzerinden güvenlik testi yapılmadı.

Yeniden üretim: proje kökünde `node docs/reviews/2026-10-11-security-evidence.mjs`. [Yerel kanıt betiği](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/docs/reviews/2026-10-11-security-evidence.mjs). Betik dış servise bağlanmaz ve geçici veritabanını sonunda kapatır.

## Doğrulanan bulgular

| Kod | Öncelik | Bulgu | Önkoşul | Kanıt |
| --- | --- | --- | --- | --- |
| B1 | Yüksek | Yönetici giriş sınırı cihaz çerezi değişince sıfırlanıyor | Giriş uç noktasına erişim | Aynı IP'de eski cihaz engelliyken yeni cihaz kabul edildi |
| B2 | Yüksek | Yönetici okuma yetkisi etkinlikler arasında taşabiliyor | Bir etkinlikte aktif yönetici; ikinci etkinlikte veri | A yöneticisi B başvurusunu doğrudan SQL/RLS üzerinden okuyabildi |
| B3 | Orta | Katılımcı giriş sınırı denemeyi atomik olarak ayırmıyor | Sonuçları henüz kaydedilmemiş giriş denemeleri | Başarısızlık sonuçları yazılmadan 25 kontrolün tamamı geçti |
| B4 | Orta | Dekont başlatma ve imzalı yükleme üretiminde kullanıcı kotası yok | Ödeme bekleyen kabul edilmiş katılımcı | 25 başlangıç 25 kayıt üretti; 24 eski sürüm kaldı |

### B1 — Yönetici giriş engeli istemcinin kontrol ettiği cihaz kimliğine bağlı

**Konum:** [Giriş API'si, satır 22](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/app/api/auth/shared-login/route.ts:22), [sınır sorgusu, satır 30](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/supabase/migrations/202610010001_admin_login_rate_limit.sql:30), [sınır anahtarı, satır 15](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/supabase/migrations/202610010001_admin_login_rate_limit.sql:15).

**Kök neden:** Sayaç tek bir `(IP, device_id)` çiftine bağlı. İstemcinin gönderdiği geçerli UUID çerezi kabul ediliyor; çerez yoksa yeni UUID üretiliyor. Aynı IP için bağımsız bir toplam sınır bulunmuyor. `HttpOnly` tarayıcı JavaScript'ini sınırlar; özel HTTP istemcisinin çerezi değiştirmesini engellemez.

**Etki:** Saldırgan her deneme grubunda cihaz çerezini değiştirerek uygulamanın beş başarısız denemeden sonraki 15 dakikalık engelini aşabilir. Bu bir şifre doğrulama atlaması değildir; parola tahmini hızını sınırlayan uygulama kontrolünün atlanmasıdır. Supabase'in kendi sınırları ayrıca geçerlidir; canlı ayarları bu incelemede doğrulanmadı.

**Yerel kanıt:** Aynı `192.0.2.10` IP'si ve aynı cihaz için beş başarısızlık sonrası `allowed=false`, `wait_seconds=900`; yalnızca cihaz UUID'si değiştirilince `allowed=true`.

Ek gözlem: İlk dört başarısızlıkta döndürülen bekleme süresi sonraki kontrol tarafından zorunlu tutulmuyor; `blocked_until` ancak beşinci başarısızlıkta oluşuyor. `Retry-After` istemciye bilgi verir, sunucuda zorunlu bekleme sağlamaz.

**Öneri:** IP ve hedef hesap için cihazdan bağımsız toplam sayaçlar ve atomik deneme ayırma kullanılması; Supabase Auth seviyesinde doğrulama/CAPTCHA ve gerçek kota ayarlarının ayrıca denetlenmesi. Uygulanmadı.

### B2 — Etkinlik ayrımı bazı RLS kurallarında ve etkinlik günlüğü API'sinde yok

**Konum:** [Genel rol yardımcısı, satır 156](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/supabase/migrations/202609260001_aero_operations.sql:156), [başvuru okuma kuralı, satır 197](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/supabase/migrations/202609260001_aero_operations.sql:197), [etkinlik günlüğü API'si, satır 8](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/app/api/panel/activity/route.ts:8).

**Kök neden:** `private.has_staff_role('admin')` yöneticinin hangi etkinliğe bağlı olduğunu sınamıyor. Eski okuma politikaları yalnızca bu sonucu kullanıyor. `applications`, `events`, `committees`, `mail_batches`, `mail_jobs`, `check_ins` ve `audit_logs` okuma kurallarında satırın etkinliğiyle eşleşme bulunmuyor. Birçok Next.js API'sindeki `event_id` filtresi, doğrudan Supabase erişiminde bu politikaları değiştirmiyor. `/api/panel/activity` ayrıca service-role istemcisiyle sorgu yapıyor ve etkinlik filtresi eklemiyor.

**Etki:** Bir etkinliğin yöneticisi başka etkinliklerin başvuru adlarını/e-postalarını, gönderim ve giriş kayıtlarını okuyabilir. Etkinlik günlüğü yolu IP, cihaz ve oturum bilgilerini de kapsam dışına taşıyabilir. İkinci etkinlik/veri yoksa mevcut tek etkinlikli kullanımda başka etkinliğin verisi sızmaz; kusur ikinci etkinlikle etkinleşir.

**Yerel kanıt:** Yalnızca A etkinliğinde yönetici üyeliği bulunan kullanıcı, `authenticated` rolü ve kendi `auth.uid()` değeriyle B etkinliğinin başvurusunu seçebildi. Yönetici olmayan kullanıcı ve sıradan katılımcı aynı kaydı okuyamadı.

**Öneri:** Okuma politikalarının satırın etkinliğine göre yetkilendirilmesi; service-role sorgularında kullanıcının etkinlik kapsamının uygulanması. Uygulanmadı.

### B3 — Katılımcı giriş kontrolü ile başarısızlık kaydı ayrı işlemler

**Konum:** [Kontrol RPC'si, satır 17](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/supabase/migrations/202610030004_participant_auth_jobs.sql:17), [başarıda sayaç silme, satır 31](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/supabase/migrations/202610030004_participant_auth_jobs.sql:31), [giriş sıralaması, satır 13](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/app/api/participant/login/route.ts:13), [aynı kontrolü kullanan aktivasyon, satır 16](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/app/api/participant/auth-link/complete/route.ts:16).

**Kök neden:** `reserveAuthAttempt` isimli yardımcı yalnızca mevcut sayacı okuyor; deneme ayırmıyor veya devam eden istek sayısını artırmıyor. Auth isteği tamamlandıktan sonra başka RPC başarısızlığı kaydediyor. Sayaç e-posta/hedef hesap yerine `(IP hash, amaç)` kullanıyor. Aynı IP'deki herhangi bir başarılı giriş bu amaç için bütün sayacı siliyor.

**Etki:** Sonuçları henüz dönmeyen bir istek grubu 10 başarısızlık sınırından fazla deneme başlatabilir. Aynı IP'de saldırganın kendi geçerli hesabıyla yaptığı başarılı giriş diğer hedefe ilişkin başarısızlık sayacını da temizleyebilir; bunun için başarı isteğinin engelden önce kontrolü geçmiş olması veya pencerenin açılması gerekir. Paylaşılan ağlarda başarısız denemeler diğer katılımcıları da etkiler. Supabase'in bağımsız Auth sınırları bu kusurun etkisini azaltabilir.

**Yerel kanıt:** Önce 25 kontrol, ardından bunların 25 başarısızlık sonucu çalıştırıldı. Kontrollerin tamamı izin verdi; sonuçlar yazıldıktan sonra engel oluştu. Aynı IP/amaç için başarı kaydı sayacı tamamen kaldırdı. Bu, yarışa yol açan işlem sırasının deterministik yerel gösterimidir; gerçek ağda 25 eşzamanlı isteğin geçtiği iddia edilmez.

**Öneri:** Denemenin doğrulamadan önce atomik ayrılması, hedef hesap ve IP için ayrı sınırlar, başarının yalnızca uygun hedef sayacını temizlemesi. Uygulanmadı.

### B4 — Dekont yükleme başlangıçları sınırsız kayıt ve nesne üretimine açık

**Konum:** [Başlangıç RPC'si, satır 116](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/supabase/migrations/202610030003_participant_payment_functions.sql:116), [yeni sürüm oluşturma, satır 127](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/supabase/migrations/202610030003_participant_payment_functions.sql:127), [imzalı yükleme üretimi, satır 24](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/app/api/participant/receipts/route.ts:24).

**Kök neden:** Dosya başına 5 MiB sınırı var; ancak kullanıcı başına başlangıç sayısı, toplam bayt, zaman aralığı veya eski nesne temizliği bulunmuyor. Her başlangıç farklı `storage_object_id` üretiyor. Eski gönderi yalnızca `superseded` oluyor. API her yeni sürüme imzalı yükleme yetkisi veriyor. İstemcideki `uploadLock` özel HTTP istemcisini sınırlamaz.

**Etki:** Ödeme bekleyen bir katılımcı incelemeye göndermeden sürekli yeni yükleme başlatabilir; veritabanı kayıtlarını, depolama kullanımını ve sunucu işini artırabilir. Eski sürümün finalize edilememesi, daha önce verilen yükleme yetkisiyle nesne oluşturma maliyetini ortadan kaldırmaz. Bu, başka katılımcının dekontuna erişim bulgusu değildir.

**Yerel kanıt:** Aynı katılımcının art arda 25 `begin_payment_submission` çağrısı kabul edildi; 25 kayıt oluştu ve 24'ü `superseded` kaldı. Gerçek Storage'a dosya yüklenmedi; depolama maliyeti etkisi API'nin her sürüm için yetki üretmesinden çıkarımdır.

**Öneri:** Kullanıcı/başvuru başına sunucu ve RPC seviyesinde kota, sınırlı bekleyen yükleme ve terk edilmiş sürümler/nesneler için temizlik. Uygulanmadı.

## Bağımlılık uyarıları ve uygulamadaki erişilebilirlik

`npm.cmd audit --omit=dev --json`: **3 paket: 2 high, 1 moderate; critical yok.** `npm.cmd ls next sharp source-map-js --omit=dev` kilit dosyasıyla aynı sürümleri gösterdi. Paket seviyesindeki uyarı sayısı, doğrulanmış dış saldırı yolu sayısı değildir.

| Paket | Sürüm / konum | Duyuru | Bu projeye ilişkin değerlendirme |
| --- | --- | --- | --- |
| `sharp` | `0.35.4`, [kilit satır 5942](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/package-lock.json:5942) | High, [bakımcı duyurusu](https://github.com/lovell/sharp/security/advisories/GHSA-wq5f-xc86-pv6w); düzeltme `0.35.5` | `librsvg` üzerinden belirli glibc/Linux çalışma koşullarında RCE riski. Bu projede saldırgan SVG'sinin Sharp'a ulaştığı yol gösterilmedi; katılımcı QR resmi `unoptimized`, yüklemeler PDF/JPEG/PNG. Canlı runtime koşulları doğrulanmadı. |
| `source-map-js` | `1.2.1`, [kilit satır 6091](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/package-lock.json:6091) | High, [duyuru](https://github.com/advisories/GHSA-68fv-2mgg-jv7q), [bakımcı düzeltmesi](https://github.com/7rulnik/source-map-js/releases/tag/v1.2.2); düzeltme `1.2.2` | Kötü hazırlanmış indexed source map işleminde event loop kilitlenmesi. Next.js → PostCSS bağımlılığı; kullanıcıdan source map kabul eden uygulama yolu bulunmadı. Uygulamaya karşı DoS doğrulanmadı. |
| `next` | `15.5.26`, [kilit satır 5182](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/package-lock.json:5182) | Moderate, [duyuru 1](https://github.com/vercel/next.js/security/advisories/GHSA-4jqv-mc3x-m676), [duyuru 2](https://github.com/vercel/next.js/security/advisories/GHSA-mcj8-r9mp-w47p); düzeltme `15.5.27` | İlk duyuru self-hosted Pages Router SSG/ISR içindir ve Vercel kapsam dışıdır; depo App Router kullanıyor. İkinci duyurunun kök catch-all sayfa koşulu depoda bulunmadı. Bu iki uyarı mevcut kodda sömürülebilir cache poisoning olarak sayılmadı. |

Güncelleme önerileri raporda bırakıldı; `npm audit fix`, paket yükseltme veya kilit dosyası değişikliği yapılmadı.

## Diğer gözlemler ve geçerli kontroller

- Doğrudan Supabase Auth istekleri uygulamadaki özel sayaçlardan geçmez. Tarayıcı Supabase istemcisi açıktır; rol kontrolü geçerli Supabase kullanıcı oturumunu kabul eder. Bunun sınırsız parola denemesi sağladığı ileri sürülmez: Supabase kendi token uç noktası sınırlarını uygular. Canlı CAPTCHA, parola doğrulama hook'u ve kota ayarları ayrıca incelenmelidir. [Supabase resmi sınır dokümanı](https://supabase.com/docs/guides/auth/rate-limits).
- Dekont doğrulayıcı dosyanın başlangıç imzasını kontrol ediyor; `%PDF-this is not a PDF` de kabul ediliyor. Geçerli belge ayrıştırması ve zararlı içerik analizi sağlanmıyor. Bu test yönetici tarayıcısında XSS veya kod çalıştırma kanıtı değildir; ayrı doğrulanmış açık olarak sayılmadı. [Doğrulayıcı, satır 3](C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/lib/participant/receipt.ts:3).
- Anonim/normal katılımcı için başka başvuruya erişim doğrulanmadı; yerel olumsuz kontroller erişimi engelledi. Katılımcı service-role finalize RPC'sini doğrudan çalıştıramadı.
- Dekont bucket'ı özel; MIME ve boyut kontrolü var. Finalize yolu üyelik, sürüm, dosya boyutu, imza ve hash kontrol ediyor. QR, kesin kabul ve aktif kimlik bilgisine bağlı; öğün kullanımı başvuru/öğün için tekil.
- Durum değiştiren Next.js isteklerinde Origin ve JSON içerik türü kontrolü var. Açık yönlendirme ve CSV formül kontrolü mevcut. E-posta işleyicisi bearer secret kontrol ediyor; katılımcı Auth e-postaları AES-GCM ile iş/başvuru/alıcıya bağlı saklanıyor.
- Depoda gerçek `.env` dosyası Git tarafından izlenmiyor; yalnızca `.env.example` izleniyor. Bu kontrol geçmiş commit'lerde hiç sır bulunmadığını kanıtlamaz.
- Canlı güvenlik başlıkları, WAF, Auth kotaları ve migration eşitliği doğrulanmadı; bunlar rapordaki yerel bulguların canlı ortam değerlendirmesi için kalan kapsamdır.

## Bu çalışmada yapılan değişiklikler

Güvenlik mantığı, RLS, RPC, şema, bağımlılık sürümleri ve yetki kontrolleri değiştirilmedi. Ayrı kullanıcı isteği kapsamında katılımcı giriş/aktivasyon/hesap ekranı, düğmeler, yükleme uyarıları ve API hata metinleri “yapınız / ediniz / seçiniz” biçimine getirildi. Durum cümleleri anlamlarına uygun bırakıldı. Yönetici tarafından girilen adlar ve düzeltme gerekçeleri otomatik olarak değiştirilmedi.

Katılımcı geri bildirimindeki ortak kapatma düğmesine özelleştirilebilir etiket verildi; diğer ekranlarda varsayılan etiket korunuyor. Paylaşılan katılımcı/personel giriş bileşenindeki aynı metinler personel ekranında da resmî üslupta görünür. Mevcut testlerin eski düğme metni beklentileri güncellendi. Veritabanında önceden kaydedilmiş gönderim metinleri bu yerel değişikliklerle yeniden yazılmadı.

Commit, push, dağıtım, migration veya gerçek e-posta gönderimi yapılmadı.

## Doğrulama ve çalışma ağacı

Yerel güvenlik kanıt betiği başarıyla tamamlandı. Önceden bulunan dosya değişiklikleri korundu.

| Kontrol | Sonuç |
| --- | --- |
| `node docs/reviews/2026-10-11-security-evidence.mjs` | Başarılı; 17 migration, dört kusur ve üç olumsuz erişim kontrolü |
| `npm.cmd test` | 197/197 başarılı; son tam çalıştırma yaklaşık 42 saniye |
| `npx.cmd tsc --noEmit` | Başarılı; eski `.next/types` dosyaları üretim derlemesiyle yenilendikten sonra |
| `npm.cmd run build` | Başarılı; mevcut HEIC/libheif Webpack uyarıları devam ediyor |
| Değişen kaynak dosyalarında ESLint | Başarılı |
| `npx.cmd eslint . --ignore-pattern '.claude/**'` | Ana proje ve rapor betiğinde başarılı |
| `npm.cmd run lint` | Üç mevcut iç worktree dosyasında `@typescript-eslint/triple-slash-reference` hatası; aşağıdaki kapsam dışı dosyalar değiştirilmedi |
| Bu çalışmanın kaynak dosyalarında `git diff --check` | Başarılı; önceden değiştirilmiş planın üç satırındaki mevcut son boşluk uyarıları korunuyor |
| TypeScript AST karşılaştırması | Değişen dokuz API/yardımcı dosyasında yalnızca string literal değerleri değişti; diğer `operations` içerikleri aynı |
| Güvenlik dosyaları/bağımlılıklar için Git diff | `supabase/`, `package.json`, `package-lock.json`, `lib/security.ts`, `lib/http.ts`, `lib/auth/`, `lib/supabase/` değişmedi |

Tam lint komutunun takıldığı önceden mevcut dosyalar: `.claude/worktrees/agent-a05123784978b44ab/next-env.d.ts:3`, `.claude/worktrees/agent-a22c49cc8aef4cf60/next-env.d.ts:3`, `.claude/worktrees/agent-a9a02901fb7fa12cd/next-env.d.ts:3`. Bunlar bu çalışmada düzenlenen dosyalar değildir.

İlk test turunda dört test eski Türkçe düğme adlarını aradığı için başarısız oldu; yalnızca metin beklentileri eşleştirildi ve son tam turda 197 testin tamamı geçti. Güvenlik bulgularına yönelik düzeltme yapılmadığından testlerin geçmesi bu bulguların giderildiği anlamına gelmez.

Başlangıç `git status --short`:

```text
 M .gitignore
 M docs/superpowers/plans/2026-09-26-basvuru-onay-qr-plani.md
?? docs/superpowers/plans/2026-10-01-delege-hesabi-dekont-yemek-qr-plani.md
?? docs/superpowers/plans/2026-10-03-katilimci-hesabi-odeme-qr-canliya-gecis.md
?? docs/superpowers/plans/2026-10-04-katilimci-canli-yayin-devir-plani.md
```

Son `git status --short`:

```text
 M .gitignore
 M app/api/participant/activate/route.ts
 M app/api/participant/auth-link/complete/route.ts
 M app/api/participant/auth-link/route.ts
 M app/api/participant/login/route.ts
 M app/api/participant/receipts/route.ts
 M components/operations/ActionFeedback.tsx
 M components/participant/AuthClient.tsx
 M components/participant/ParticipantClient.tsx
 M docs/superpowers/plans/2026-09-26-basvuru-onay-qr-plani.md
 M lib/content.ts
 M lib/participant/auth.ts
 M lib/participant/gates.ts
 M lib/participant/prepare-receipt.ts
 M lib/participant/server.ts
 M tests/unit/participant-client.test.mjs
 M tests/unit/prepare-receipt.test.mjs
?? docs/reviews/2026-10-11-guvenlik-raporu.md
?? docs/reviews/2026-10-11-security-evidence.mjs
?? docs/superpowers/plans/2026-10-01-delege-hesabi-dekont-yemek-qr-plani.md
?? docs/superpowers/plans/2026-10-03-katilimci-hesabi-odeme-qr-canliya-gecis.md
?? docs/superpowers/plans/2026-10-04-katilimci-canli-yayin-devir-plani.md
```
