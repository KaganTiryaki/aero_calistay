# AERO katılımcı hesabı, ödeme ve QR — canlı yayın devir planı

> **Devralan ajan için:** Bu belgeyi ve aşağıda bağlantısı verilen özgün kapsamı okuyarak `superpowers:executing-plans` ile aynı oturumda devam et. Alt ajan kullanımı ayrıca istenmedi. Mevcut uygulamayı yeniden yazma. Önce açık ürün hatalarını kapat, sonra canlı şema/Edge/Next yayınını tamamla. Bu belgenin yazıldığı turda yalnız plan dosyası oluşturuldu.

**Tarih:** 4 Ekim 2026, Europe/Istanbul.
**Goal:** Kullanıcının canlı sitede katılımcı daveti, hesabı, dekont, banka onayı ve yemek QR akışını test edebileceği çalışan sürümü yayınlamak.
**Architecture:** Çalışan mail sürümünün worktree'sindeki mevcut uncommitted entegrasyon tamamlanır. İlk kabul, mail teslimatı ve ödeme kararı birbirinden bağımsızdır. Banka onayı, confirmed durumu, aktif QR ve confirmation mail işi tek transaction'dadır. Yayın sırası incelenmiş şema delta → Edge worker → Next.js.
**Tech Stack:** Next.js 15, React 19, TypeScript, Supabase Postgres/Auth/Storage/Edge, Brevo HTTP API, PGlite/Node test runner, Vercel CLI.
**Spec:** Ana checkout'taki `docs/superpowers/plans/2026-10-03-katilimci-hesabi-odeme-qr-canliya-gecis.md`. Bu devir belgesi onun uygulama/yayın devamıdır; opsiyonel IBAN/tarih ve banka onayı öncesi zorunlu beklenen tutar kararları korunur.

## 1. Kullanıcı yetkisi ve çalışma sınırları

- Kullanıcı önce “planı uygula”, ardından “canlıya al ben test edeyim”, “sen hallet her şeyi” dedi. Yerel düzeltme, gereken proje ayarları, canlı migration/Edge/Next yayını bu oturumda açıkça yetkilendirildi. Bunlar için tekrar genel izin isteme.
- Kullanıcı canlıda başvuru olmadığını, başvuruların yaklaşık iki ay sonra açılacağını söyledi; staging yerine canlıda test edilmesini kabul etti. Bunu kullanıcı beyanı olarak tut; sayıları canlıda salt okunur kontrol et. Gerçek kayıt bulunursa otomatik silme/dönüştürme yapma; etkiyi bildir.
- Kullanıcı gerçek akışı kendi test etmek istiyor. Test alıcısı henüz belirtilmedi. Mevcut kişilere/toplu gruplara mail gönderme. Kullanıcının panelde kendisinin oluşturup tetiklediği test akışını destekle; ajan gerçek test maili gönderecekse tek alıcı ve amacı önce netleştir.
- Gizli değerleri chat, tool çıktısı, rapor, commit, ekran görüntüsü veya shell argümanına dökme. Secret'ları güvenli giriş/ortam yoluyla kullan. Eski sırları bulmak için eski chat loglarını tarama.
- `supabase/.temp/`, unrelated kullanıcı değişiklikleri, kaynak worktree ve tanıtım checkout kodu korunur. `git reset/clean` ve klasörün tamamını üzerine kopyalama yapılmaz.
- Ücret/dekont/QR test kayıtları organizasyonun gerçek banka tahsilatı sayılmaz. Gerçek iade/ödeme yapılmaz.

## 2. Kesin çalışma yolları ve kayıtlar

| Alan | Yol / kimlik |
|---|---|
| Asıl uygulama worktree'si | `C:/Users/kağan/.codex/worktrees/immediate-mail-live/Users__kağan__Desktop__aero_cal` |
| Asıl uygulama branch / başlangıç HEAD | `codex/immediate-mail-review`, `064727d156d8ce85b7f11f91f37a7801c8b810f4` |
| Kaynak eski katılımcı worktree'si | `C:/Users/kağan/.codex/worktrees/basvuru-onay-qr/Users__kağan__Desktop__aero_cal` — değiştirme |
| Tanıtım ana checkout'u | `C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal` — bu plan burada |
| Git remote | `https://github.com/KaganTiryaki/aero_calistay.git` |
| Yerel uygulama raporu | Asıl worktree'de `docs/reviews/2026-10-03-participant-rollout-review.md` |
| Eski canlı mail raporu | Asıl worktree'de `docs/reviews/2026-10-03-mail-review.md` |
| Vercel proje | `aero-calistay`, `prj_e4TYmy4r3Dv4kOdzK4zQQIvwGcWp` |
| Vercel takım | `team_n6T6PsJGnBP1L2MJAwNu5WQ5`, CLI scope `kagantiryakis-projects` |
| Production domain | `https://www.aerocalistay.org` (apex alias da mevcut) |
| Son doğrulanan eski deployment | `dpl_A7dAFGExBmTkQyBVGN5TmYPTTiT1`, READY, eski mail ürün commit'i `63eaa66` |
| Kullanıcının yerleşik tarayıcı sekmesi | `https://supabase.com/dashboard/org/gtnpocvfvpeteqxrdyjj` |

Asıl worktree'de tracked ve untracked uygulama dosyaları var; çalışma **commit/push/deploy edilmedi**. `git diff` untracked dosya içeriğini göstermez. Kaynak iş taşındı; eski `202610010002_participant_payment_meals.sql` kopyası asıl worktree'den çıkarıldı. Şu an tek yeni migration `202610030002_participant_payment_meals.sql` (~600 satır); bu dosya henüz canlıya uygulanmadı.

## 3. Ne yapıldı, ne doğrulandı?

- Katılımcı paneli/giriş/aktivasyon, dekont API'leri, admin ödeme/öğün ekranları, scanner, participant mail payload altyapısı eklendi.
- İlk kabul `accepted_pending_payment`; teslimat webhook'u QR açmaz. `approve_payment` beklenen tutar ve banka incelemesinden sonra QR açar. Ödemesiz QR üretimini trigger kısıtlar.
- Son uygulama turunda `npm.cmd test` 100/100, lint, `npx.cmd tsc --noEmit`, Next production build ve `git diff --check` geçti. Bunlar önceki tur kanıtlarıdır; 4 Ekim'deki plan yazımında tekrar çalıştırılmadı.
- Testler bütün ürün akışını doğrulamıyor. Son dosya incelemesinde aşağıdaki açık hatalar görüldü. “Kod tamamlandı / canlıya hazır” şeklindeki önceki mesajları yeterli kanıt sayma.
- Deno CLI ve Supabase CLI PATH'te bulunmadı. Yeni Edge kodu Deno check ile doğrulanmadı.
- Canlı Supabase envanteri, gerçek Postgres bağlantı yarışları, telefon/kamera/ses, gerçek mailbox/link akışı doğrulanmadı.
- Bu katılımcı entegrasyonu için canlıya migration, Auth/Storage değişikliği, secret ekleme, Edge deploy, Vercel deploy veya gerçek mail yapılmadı.

## 4. Erişim sorununun gerçek durumu

- `vercel whoami` önceki denemede `kagantiryaki` döndürdü; proje/production inspect çalıştı. Önce CLI oturumunun hâlâ geçerli olduğunu kontrol et.
- `vercel env ls production` Supabase/Brevo değişken adlarını listeliyor. `vercel env pull` ile indirilen dosyada `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` **boş string** olarak görüldü. Bu yalnız çekilen dosyaya ilişkin gözlemdir; deploy runtime'ının kesin olarak boş olduğunu veya hesabın yetkisiz olduğunu bu sonuçtan türetme. CLI davranışı, gerçek env kaydı ve son deploy'un env snapshot'ını salt okunur doğrula. Doğrulamadan çalışan ayarların üzerine boş değer yazma.
- İndirilen kontrol env dosyaları silindi. Asıl worktree'de bu incelemede `.env.local` bulunmadı. Yerel `.supabase` dizininde kullanılabilir access token bulunmadı; supabase project-ref/DB erişimi doğrulanmadı.
- Kullanıcının **yerleşik tarayıcı kontrol izni açık**, site araçları açık. Kullanıcı Supabase kuruluş sekmesini zaten açmış durumda. Yeniden login talep etmeden mevcut sekmeyi seç.
- `mcp__cua_repl` birçok denemede `failed to write kernel assets: Sistem belirtilen yolu bulamıyor. (os error 3)` hatasıyla API çağrısından önce başlatılamadı. Bu izin kapalı hatası değildir. Yeni chatte araç yeniden çalışabilir.
- Doğru ilk çağrı: `await cua.getTab({url:'https://supabase.com/dashboard/org/gtnpocvfvpeteqxrdyjj'}, {browser:'iab'});` veya `await cua.getState();`. İlk çağrı/reset sonrası yalnız bir giriş API'si çalıştır, dönen dokümantasyonu oku.
- Chrome DevTools ve Playwright MCP ayrı browser context'leri açtı: biri Supabase sign-in, diğeri about:blank gördü. Bunları kullanıcının yerleşik sekmesiyle karıştırma. Codex `open_in_codex` browser çağrısı yalnız `queued` döndürdü; etkileşim yeteneğinin çalıştığını kanıtlamaz.
- CUA yeniden aynı hatayı verirse aynı çağrıyı defalarca tekrarlama. CLI/uygun proje connector erişimini kontrol et; session erişimi yoksa en küçük somut kullanıcı adımını belirt. Browser cookie/localStorage token'ını çıkarıp dış ortama taşıma, başka projelerin secret'larını araştırma.

## 5. Yayından önce açık ürün hatalarını kapat

### Görev 1 — Mevcut işin snapshot'ı ve envanteri

- [ ] Asıl worktree kökü, branch/HEAD ve `git status --short` doğrula; tüm untracked ürün dosyalarını envanterle. Özellikle `app/api/participant`, `components/participant`, yeni migration/worker/testleri dahil et.
- [ ] İlgili kaynakları sırlar ve `.temp/` hariç geri alınabilir Git snapshot/commit ile koru. Önce explicit dosya listesiyle stage et; `git add .` kullanma. Snapshot'ın sır içermediğini denetle.
- [ ] Özgün plan ve bu devir belgesiyle yerel raporu oku. Daha önce yapılmış taşıma/testleri tekrar başlatma.

### Görev 2 — Aktivasyonun iki adımlı akışını düzelt

**Dosyalar:** `components/participant/AuthClient.tsx`, `app/api/participant/auth-link/complete/route.ts`, `app/api/participant/claim/route.ts`, participant login/activation sunucu route'ları, anlamlı component/route testleri.

- [ ] `requiresNewPassword` false başlıyor. Handler `setRequiresNewPassword(...)` yaptıktan sonra aynı çağrıda eski false değerini okuyor; parola alanı ilk adımda yok, yeni parola kaydı atlanıp kullanıcı yönlendirilebilir. Bu gerçek kullanıcı hatasını testle üret.
- [ ] Açık kullanıcı işlemiyle token doğrula → doğrulanmış oturumu/kimliği sakla → token'ı URL'den temizle → invite/recovery için ayrı parola formu → başarılı kayıttan sonra claim/yönlendirme. Parola kayıt hatasında doğrulanmış oturum ve retry korunmalı; ikinci submit token'ı yeniden tüketmemeli.
- [ ] Magiclink mevcut şifreyi değiştirmemeli. Supabase'de hesabı olup participant membership'i henüz olmayan kabul edilmiş kişi şu an magiclink complete'de reddediliyor; geçerli application/invite eşlemesi üzerinden güvenli ilk claim tasarla.
- [ ] `staff-activate` aynı participant complete route'unu çağırıyor; participant membership kuralı personeli engelleyebilir. Personel ayrı rol/etkinlik doğrulamasıyla kendi akışını kullanmalı. Mevcut admin girişi bozulmamalı.
- [ ] Token verify sonrası sadece `type=invite` olduğu için üyeliği olmayan kullanıcının başarılı sayılması yeterli değildir; başvuru/email/aktif davet bağını parola değiştirilmeden önce doğrula. Başka oturum, iptal edilmiş davet, unconfirmed email ve null app yollarını test et.
- [ ] Sunucu login/activation sözleşmesi ve ayrı DB limitleri özgün planla tamamlanmalı. Browser'ın doğrudan Auth çağrısı için Supabase limitleri/signup kapalılığı ayrıca doğrulanır.
- [ ] GET token tüketmesin, no-referrer/üçüncü taraf izleme korunsun. Yeni parola 12–256 karakter. Başarısız auth hizmeti/429 kullanıcıya gerçek hata gösterilsin.

### Görev 3 — Auth mail/recovery güvenli retry ve tekrar daveti

**Dosyalar:** `app/api/participant/auth-link/route.ts`, `supabase/functions/process-mail-queue/participant-auth-mail.ts`, worker `index.ts`, yeni auth migration/RPC'leri ve worker/route testleri.

- [ ] Route yalnız recovery yapıyor ve membership olmayan yeni kabul sahibine yeniden davet vermiyor. `purpose=activate|recovery` sözleşmesini ve genel 202 yanıtını uygula; pending/rejected/cancelled kayda Auth/mail işi yaratma.
- [ ] Şifreleme anahtarı/portal/davet/pending iş kontrollerini `generateLink` öncesine taşı. Şu an başarısız queue veya eksik anahtar öncesi token üretilip önceki link bozulabilir.
- [ ] `mail_jobs(application_id,kind,approval_version)` unique index'i ikinci recovery işini aynı başvuru sürümünde engelleyebilir. Auth işlerinde request identity/iş kimliği kullan; acceptance/confirmation idempotency'sini koruyan partial index veya ayrı sözleşme tasarla.
- [ ] `read_participant_auth_mail` süresi dolmuş payload'ı filtreliyor; worker acceptance'da bunu hiç hazırlanmamış sanıp yeni token oluşturabilir. Süresi dolmuş işi terminal/reinvite gerekçesiyle durdur; aynı işte sessiz yeni token üretme.
- [ ] AAD şu an application ID; özgün plan mail job ID ve fingerprint istiyor. Job/application/alıcı/tür/expiry bağını hem şifrelemede hem aktivasyonda sabitle. Payload swap/tamper testleri ekle.
- [ ] Şifreli payload terminal job + expiry sonrası en geç 24 saat içinde temizlenecek cleanup RPC/görevini ekle. Belirsiz işin provider/audit kayıtlarını silme. Cron/uzlaştırma ayrı olarak gerçekten çalışmalı.
- [ ] Yeni kabul için invite, mevcut Auth kimliği için magiclink; mevcut şifreye dokunmama; generation/store hatasında sıfır provider çağrısı; retry'da aynı link/idempotency; uncertain/mark kaybında sıfır ikinci generate/send testleri yaz.
- [ ] Recovery limitinde Retry-After HTTP header, güvenilir IP kaynağı, atomik email/amaç 60 saniye/3 saatlik ve IP 20 saatlik limitleri doğrula. Provider/DB kesintisine sahte başarı verme; hesap varlığı açıklanmamalı.

### Görev 4 — Opsiyonel ödeme ayarları ve başvuru tutarı

**Dosyalar:** `app/api/panel/payment-settings/route.ts`, `app/api/panel/payments/route.ts`, `components/panel/PaymentsClient.tsx`, `components/participant/ParticipantClient.tsx`, ödeme RPC/testleri.

- [ ] Ayarlar PATCH ve PaymentsClient hâlâ IBAN, tutar, deadline'ı required tutuyor. Nullable IBAN/tarih/tutarı spec ile uyumlu kaydet; null tarihte Invalid Date/expiry veya boş IBAN reddi olmasın. HTTPS production portal URL zorunlu.
- [ ] `PATCH /api/panel/payments` henüz yok. accepted_pending_payment kaydına pozitif integer beklenen tutarı gerekçe + applicationVersion + admin/event doğrulaması + audit ile sabitle. Onaylı ödemeyi geriye dönük değiştirme.
- [ ] Panel nullable tutarı 0 TL gibi göstermesin; başvuru tutarı tanımlanmadan approve/QR açıkça engellensin. Dosya formu ve ödeme açıklaması opsiyonel alanlar eksikken çalışsın.
- [ ] Finalize cevap kaybında ParticipantClient mevcut id/path ile aynı finalize'ı tekrar deneyebilsin; yeni upload otomatik yaratmasın. Gerçek byte/MIME/size/sahiplik/güncel sürüm doğrulaması korunmalı.
- [ ] Admin onayında tek review, banka reference uniqueness, confirmation mail işi, QR ve audit tek transaction; onay/cancel yarışı, A/B receipt/QR ve staff erişim testleri uygula.

### Görev 5 — Migration ve yayın kapıları

**Dosyalar:** Henüz uygulanmamış `202610030002_participant_payment_meals.sql`, gerekiyorsa artan numaralı schema/functions/auth migration'ları, server feature gate, mail worker.

- [ ] Enum ADD VALUE ile yeni değer kullanımı tek dosyada. Gerçek PostgreSQL transaction commit sınırında güvenli olacak şekilde schema/enum ile fonksiyonları ayrı migration/transaction'lara ayır; mevcut uygulanmış migration'ları değiştirme.
- [ ] Tek temiz kurulum testinde tüm migration'ları sırayla çalıştır. Eski canlı şema fixture/delta da prova edilmeli. Eski mail-only testlerinin ayrı eski şemayı sınaması yeni entegrasyonun uçtan uca kanıtı değildir.
- [ ] Acceptance, payment mutasyonları ve participant rollout için server-side kapı tanımla; üretimde başlangıçta kapalı. Kapalıyken eski mail webhook'u ödemesiz QR açmasın. Worker jobs yeni şemayla uyumlu olmalı.
- [ ] Deno'yu mevcut/bundled runtime veya proje kapsamlı geçici CLI üzerinden kullan; gereksiz sistem geneli kurulum yapma. `deno check supabase/functions/process-mail-queue/index.ts` gerçek Supabase SDK tipleriyle geçsin.
- [ ] `npm.cmd test`, `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build`, `git diff --check` son değişikliklerden sonra geçsin. Aynı değişikliksiz pahalı turu gereksiz tekrar etme. Bütün kullanıcı akışını test eden kanıt ekle; sadece route setPassword flag testi UI state hatasını yakalamadı.

## 6. Canlı geçişi uygula

### Görev 6 — Canlı proje, veri ve yedek

- [ ] Yerleşik Supabase kuruluş sekmesinden gerçek AERO projesini seç; proje adı/ref/URL ile Vercel bağlı ayarları karşılaştır. Kuruluş kimliği proje ref'i değildir. Başka Supabase projesi veya yeni proje oluşturma.
- [ ] applications/status sayıları, Auth users/membership/invite, aktif QR, mail_jobs/batches, Storage bucket ve objeleri salt okunur envanterle. Kullanıcının “boş” beyanını sayı ile doğrula; admin/staff hesapları ve event seed'leri yine vardır.
- [ ] Live functions/trigger/policy/enum/index/bucket ve migration history çıkar. Önceki mail raporu history yok diyor; bu güncel doğrulama yerine geçmez.
- [ ] Şema ve veriyi, gerekiyorsa receipt Storage dosyalarını geri alınabilir şekilde yedekle; manifest sır içermesin. Supabase DB şifresi/token gerekiyorsa kullanıcının güvenli giriş yolunu kullan; chat'e isteme.
- [ ] Eski ödemesiz aktif QR veya gerçek kayıt çıkarsa sahiplerini sessizce confirmed sayma/haklarını kaldırma. Kayıt bazında organizatör kararı için somut etki raporu sun.
- [ ] İncelenen canlı baseline için dar delta hazırla; bütün geçmişe kör `supabase db push` çalıştırma. Boş canlı başvuru olması schema çakışmalarını çözmez.

### Görev 7 — Ayar, schema, Edge ve web artifact

- [ ] Yeni auth secret'larını kriptografik rastgele üret: `PARTICIPANT_AUTH_LINK_HMAC_KEY` yalnız Next server; 32-byte base64 `AUTH_MAIL_PAYLOAD_KEY` Next server + Edge aynı anahtar. Değerleri log/komut argümanında gösterme.
- [ ] Güncel proje URL/publishable/server key'i doğrula; çalışan Brevo settings ve private queue bearer'ı koru. Gönderici `AERO Sirkülasyon Çalıştayı <basvuru@aerocalistay.org>`, Reply-To `aerosirkulasyoncalistayi@gmail.com`.
- [ ] Dar schema delta'yı enum commit sınırıyla uygula; RLS/function grants/private receipts bucket doğrula. Public signup kapalı; portal `https://www.aerocalistay.org/katilimci`; production redirect listesi yalnız gereken gerçek domain/rotalar.
- [ ] Edge worker'ı doğru projeye deploy et; health, yanlış bearer/allowlist ve normal confirmation'ın auth key'e gereksiz bağlı olmaması denetlensin. Health gerçek gönderim/uzlaştırma kanıtı değildir.
- [ ] Artifact/source snapshot ve commit SHA kaydet. CLI doğrudan worktree'den Vercel production deploy yapabilir; Git push zorunlu teknik ön koşul değildir. Vercel Git bağlı production branch'i doğrulanmadan `main` veya kaynak branch'e merge/push yapma.
- [ ] Kapılar kapalıyken yeni Next artifact'i yayınla. Vercel READY/domain alias/secret varlığı, admin login, role/event sınırı, HTTP cache, participant giriş ekranı ve yeni route smoke kontrollerini yap.
- [ ] Worker + Next aynı schema/Auth sözleşmesiyle çalışıyor kanıtı sonrası kullanıcı testi için kapıları kontrollü aç. Genel başvurular henüz açılmayacak; başvuru alım ayarını sırf yayın için açma.

### Görev 8 — Kullanıcının canlı testi ve geri dönüş

- [ ] Kullanıcıya doğrudan test rotalarını ver: `/giris`, `/panel/basvurular`, `/panel/onay`, `/panel/odemeler`, `/panel/ogunler`, `/katilimci/giris`, `/tara`.
- [ ] Kullanıcının belirlediği tek test email'i için pending → acceptance mail → açık kullanıcı token doğrulaması → yeni parola → logout/login → recovery → komite/ödeme → dekont → correction → yeni dekont → sentetik banka onayı → QR → aynı öğün tekrar → ikinci öğün → iptal zinciri çalışsın. İkinci test hesabıyla A/B veri erişim ayrımı kontrol edilir.
- [ ] Provider accepted, delivered/bounce ve mailbox görünürlüğünü ayrı kaydet; gerçek mail gönderimini kullanıcı panelde yapabilir. Belirsiz iş kör tekrar edilmez.
- [ ] Onay/onay, onay/iptal ve eşzamanlı yemek taramasını gerçek PostgreSQL ayrı bağlantılarıyla doğrula; tek QR/karar/redemption. PGlite sonuçlarını concurrency kanıtı sayma.
- [ ] Android/Chrome, iPhone/Safari, kamera izni reddi, manuel kod, ses başlatma, titreşim desteği ve basılı QR gerçek cihazda kullanıcıyla doğrulanır. Yapılmadıysa rapora açıkça yazılır.
- [ ] Sorunda yeni acceptance/auth/payment mutasyonlarını durdur; veri/audit korunur. Eski mail-driven QR producer yeniden açılmaz. Sadece Next rollback bütün şema geri dönüşü değildir; ileri delta düzeltmesi ve uyumlu worker gerekebilir.
- [ ] Yeni rollout raporuna schema delta, Edge sürümü, web deployment ID/commit, feature gate durumu, health/test kanıtları, açık cihaz/uzlaştırma kontrolünü ekle. Sırlar veya token URL'si yazma.

## 7. Bitti sayılma koşulu

- [ ] Açık UI/Auth/ücret/recovery/migration hataları kapalı ve anlamlı testlerle doğrulanmış.
- [ ] Yeni web/Edge/schema canlıda uyumlu; kullanıcı test yapabilecek linkleri almış.
- [ ] İlk kabul/teslimat QR açmıyor; yalnız banka onayı confirmed + aktif QR yaratıyor.
- [ ] Aktif olmayan/başka katılımcı verisi ve staff dekont erişimi engelli.
- [ ] Eski çalışan admin/Brevo/idempotency/Reply-To davranışları korunmuş.
- [ ] Yapılmamış gerçek kullanıcı/telefon/eşzamanlılık testleri başarı diye sunulmamış.

## 8. Yeni chatte yapıştırılacak mesaj

```text
AERO canlı yayın işine kaldığı yerden devam et. Önce şu planın tamamını oku:
C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/docs/superpowers/plans/2026-10-04-katilimci-canli-yayin-devir-plani.md

Uygulama kodu ana checkout'ta değil; C:/Users/kağan/.codex/worktrees/immediate-mail-live/Users__kağan__Desktop__aero_cal içinde, codex/immediate-mail-review branch'inde uncommitted duruyor. Mevcut işi kaybetme veya baştan yazma. Planın açık Auth/UI/ödeme/migration hatalarını kapat; doğru Supabase projesini, canlı veri/şemayı ve Vercel env'lerini doğrula; sonra schema → Edge → Next sırasıyla canlıya al. Canlıya alma ve gerekli proje ayarları için yetki verdim; genel izin tekrar sorma. Başvurular henüz açık değil, mevcut başvuru olmadığını söyledim; canlı sayıları kontrol edip canlı test hazırlığı yapabilirsin. Gerçek maili mevcut kişilere toplu gönderme, kendi testimi panelden yapmak istiyorum.

Yerleşik tarayıcı izinleri açık ve Supabase kuruluş sekmesi mevcut. Doğru in-app sekmesini kullan; ayrı Chrome/Playwright context'ini benim oturumum sanma. Önceki chatte CUA başlatma hatası vardı; bunu ayarlarım kapalı diye yorumlama. Sırları chat/loglara dökme. Sonuçta bana çalışan canlı URL'leri ve kısa test sırasını ver.
```
