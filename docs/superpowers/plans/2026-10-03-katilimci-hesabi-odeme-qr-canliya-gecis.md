# AERO katılımcı hesabı, dekont ve ödeme sonrası QR — uygulama planı

> **Uygulayacak ajan için:** Görevleri sırayla `superpowers:executing-plans` ile uygula. Bu belge yalnızca plandır; kod, migration, servis ayarı, gerçek mail veya yayın değişikliği yapma yetkisi değildir. Alt ajan çalışması ayrıca istenmedikçe uygulamayı aynı oturumda yürüt.

**Tarih:** 3 Ekim 2026  
**Durum:** Plan hazır; uygulama başlamadı.  
**Goal:** Yalnızca kabul edilen başvuruları e-posta doğrulamalı katılımcı hesabına bağlamak; komite ve ödeme durumunu göstermek; dekontun banka kontrolünden sonra kesin kabul ve yemek QR'ını açmak.  
**Architecture:** Çalışan canlı mail sürümü temel alınır. Ayrı operasyon worktree'sindeki katılımcı/ödeme kodları seçilerek taşınır; eski worker çalışan mail düzeltmelerinin üzerine kopyalanmaz. İlk kabul, hesap daveti, ödeme kararı ve mail teslimatı ayrı durumlar olarak tutulur. Ödeme onayı, kesin kabul ve aktif QR tek Postgres transaction'ında kaydedilir.  
**Tech Stack:** Mevcut Next.js 15, React 19, TypeScript, Supabase Postgres/Auth/Storage/Edge Functions, Brevo, `qrcode`, `qr-scanner`, Node test runner ve PGlite. İlk sürümde banka API'si veya yeni ödeme sağlayıcısı yoktur.  
**Spec:** [Önceki kapsam belgesi](2026-10-01-delege-hesabi-dekont-yemek-qr-plani.md). Bu belgenin aşağıdaki kapsam kararları, önceki belgedeki zorunlu IBAN/son tarih ve eski dağıtım varsayımlarının yerini alır. Kullanıcının son isteği yalnızca plan hazırlamaktır.

## 1. Kabul edilen kullanıcı deneyimi

1. Google Forms başvurusu admin paneline gelir. Bu aşamada hesap/davet yoktur.
2. Admin komiteyi seçip başvuruyu kabul eder. Başvuru `accepted_pending_payment` olur; QR oluşmaz.
3. `basvuru@aerocalistay.org` adresinden ilk kabul maili gider. Görünen ad **AERO Sirkülasyon Çalıştayı**, Reply-To **aerosirkulasyoncalistayi@gmail.com** olarak korunur. Mail: “Başvurun kabul edildi. Kesin katılım için ödeme ve dekont işlemini tamamla.” Buton: **Katılımcı hesabımı aç**.
4. İlk kullanımda katılımcı iletişim e-postasını doğrulayan süreli bağlantıyla AERO şifresini oluşturur. Forma yazılan e-posta gösterilir; bu ekranda başka adresle başvuru sahiplenilemez. Gmail şifresi istenmez. Mevcut doğrulanmış hesabı olan kullanıcı normal giriş yapabilir; yeni kabul maili mevcut şifresini zorunlu değiştirmez.
5. `/katilimci` panelinde ad soyad, komite, ödeme durumu, ödeme açıklaması ve dekont yükleme alanı vardır. Formda verilen ödeme bilgilerine yönlendirme yapılabilir. Organizatör ayrıca tanımlamışsa IBAN, ücret ve son tarih gösterilir.
6. Dekont yükleyince **Ödemen inceleniyor** yazılır. QR hâlâ kapalıdır.
7. Admin banka hareketini kontrol edip ödemeyi onaylar. Başvuru `confirmed` olur; QR açılır. Kesin kabul bildirimi ayrı mail işidir; mail gecikmesi paneldeki QR'ı kapatmaz.
8. Sonraki girişlerde `/katilimci/giris`: formdaki e-posta + AERO şifresi. Şifremi unuttum ve süresi dolmuş davet için yeni bağlantı akışları bulunur.

### Kapsam kararları

- **IBAN ve ödeme son tarihi zorunlu mail ön koşulu değildir.** Kullanıcı bu bilgilerin Google Forms'ta verileceğini söyledi. Eksik IBAN veya son tarih, kabul mailini engellemez. Eksik tarihten “Invalid Date” veya otomatik süre aşımı üretilmez.
- Ücret biliniyorsa ilk kabulde başvuruya kuruş cinsinden sabitlenir. Ücret ayarı yoksa kabul/davet ve dekont yükleme çalışır; admin ödeme onayından önce başvuruya yetkili ve denetlenebilir biçimde beklenen tutarı tanımlar. Beklenen tutar tanımlı değilken ödeme onayı ve QR kesinlikle engellenir. Mevcut ücreti değiştirmek gerekçe ve sürüm kontrolü gerektirir; onaylanmış ödemeye geriye dönük uygulanmaz.
- İletişim e-postası esas alınır; Google Forms'u gönderen Google hesabıyla otomatik eşleme yapılmaz. Normalleştirme trim + küçük harf; Gmail nokta/`+` parçaları silinmez.
- İlk sürüm mevcut tek başvuru/hesap ilişkisinde kalır. Aynı etkinlikte aynı e-postalı çelişkili başvuru admin incelemesine düşer; sessizce başka başvuruya bağlanmaz.
- Reddedilen/bekleyen kişiye davet yaratılmaz. İlk kabul sonrası mail bağlantısı hazırlanırken henüz aktive edilmemiş teknik Auth kullanıcısı oluşabilir.
- Banka transferi manuel kontrol edilir. Dekont görüntüsü tek başına ödeme kanıtı değildir. Toplu/bölünmüş ödeme, otomatik banka eşleştirme ve otomatik iade bu sürümde yoktur.
- Önceki yemek tarama gereksinimleri korunur: aynı öğünde tek geçiş; yeşil/kırmızı/sarı sonuç; başarı sesi, desteklenen cihazda hata titreşimi; normal sonuç 2 saniyede kapanır, sıradaki kişi butonu bulunmaz. Ağ/oturum hatası başarı sayılmaz.

## 2. Mevcut durum ve çalışma alanı

Plan hazırlanırken yerel checkout'lar ve dosyalar yeniden incelendi:

| Alan | Doğrulanan durum | Uygulama kararı |
|---|---|---|
| Ana checkout | `main`, `d1875ea`; tanıtım sitesi; önceki planlar untracked | Burada yalnızca bu plan yazılır; operasyon ürünü buradan yayınlanmaz. |
| Çalışan mail kopyası | `codex/immediate-mail-review`, HEAD `064727d`; mail raporu dağıtılan ürün commit'ini `63eaa66` olarak kaydediyor | Entegrasyonun temel kodudur. Uygulama başında gerçek canlı dağıtım ve yeni commit'ler yeniden doğrulanır. |
| Katılımcı kopyası | `codex/basvuru-onay-qr`, HEAD `f866f37`; çok sayıda modified/untracked katılımcı, ödeme, öğün ve test dosyası | Çalışma kaybolmadan snapshot alınır; seçili kodlar temel sürüme aktarılır. Branch diff tek başına bu uncommitted dosyaları göstermez. |
| Katılımcı ekranları | `AuthClient.tsx`, `ParticipantClient.tsx`, giriş/aktivasyon/panel sayfaları mevcut | Hazır taslak olarak kullanılır; Auth hata yolları, yeniden davet ve isteğe bağlı ödeme alanları düzeltilir. |
| Ödeme altyapısı | `202610010002_participant_payment_meals.sql`, receipts/payments API, `PaymentsClient.tsx`, integration testleri mevcut | Migration'ın bütününe körlemesine canlı uygulama yapılmaz; mevcut şemayla fark çıkarılır. |
| Eski katılımcı worker | Davet linki üretiyor, fakat canlı mail sürümünün sağlık/kalıcı sonuç/hata kontrollerini içermiyor | Yalnızca davet davranışı yeni worker'a eklenir; çalışan kontroller ve hata sayaçları korunur. |
| Auth tekrar bağlantısı | `AuthClient.tsx` doğrudan `signInWithOtp` çağırıyor | Bu çağrı Brevo API worker'ını kullanmaz; ayrı Auth SMTP ayarı gerektirir. İlk sürümde yeniden davet ve recovery maili de mevcut Brevo API yolundan gönderilir. |
| Canlı şema geçmişi | Yerel mail inceleme raporu `supabase_migrations.schema_migrations` olmadığını kaydediyor | Bu tarihsel bilgi uygulama başında canlıda tekrar kontrol edilir; `supabase db push` bütün geçmişi yeniden çalıştırmak için kullanılmaz. |
| Gerçek teslimat | Kullanıcı yeni göndericiyle mailin geldiğini ve Reply-To'nun Gmail'e gittiğini doğruladı | Çalışan gönderici korunur. Yeni aktivasyon bağlantılı mail henüz uçtan uca doğrulanmış sayılmaz. |

Çalışma yolları:

- Temel: `C:/Users/kağan/.codex/worktrees/immediate-mail-live/Users__kağan__Desktop__aero_cal`
- Kaynak: `C:/Users/kağan/.codex/worktrees/basvuru-onay-qr/Users__kağan__Desktop__aero_cal`
- Plan: `C:/Users/kağan/Desktop/Projeler/Users__kağan__Desktop__aero_cal/docs/superpowers/plans/2026-10-03-katilimci-hesabi-odeme-qr-canliya-gecis.md`

## Global Constraints

- Çalışan admin girişi, doğrudan mail gönderimi, Brevo sağlık kontrolü, idempotency ve Reply-To korunur.
- Ürün kodu mevcut operasyon çalışma kopyalarında birleştirilir; tanıtım checkout'unda operasyon branch'i veya yayın oluşturulmaz.
- Kullanıcı değişiklikleri, untracked dosyalar ve `supabase/.temp/` korunur; reset/clean veya bütün klasörü üzerine kopyalama yapılmaz.
- Mevcut migration'lar değiştirilmez. Entegrasyon migration'ları yeni, artan numaralı dosyalardır; canlı şema için ayrıca incelenmiş delta gerekir.
- Hesap/başvuru/ödeme/QR kararı mail teslimatından bağımsızdır; webhook ödeme onaylamaz veya QR açmaz.
- Her API yetkiyi doğrulanmış oturumdan alır. Başvuru kimliği, e-posta, ücret veya `userId` payload'ı kendi başına yetki vermez.
- Katılımcı yalnızca kendi kaydını görür. Personel dekont ve ödeme ayrıntılarını göremez. Admin işlemleri etkinlikle sınırlanır.
- Dekontlar private `participant-receipts` bucket'ında PDF/JPEG/PNG, en fazla **5 MiB / 5.242.880 byte**. SVG/HTML reddedilir; dosya imzası ve gerçek boyut doğrulanır.
- Banka referansı normalize edilip benzersiz tutulur; aynı banka hareketi ikinci kişiyi kesinleştiremez.
- QR ad/e-posta/ödeme bilgisi taşımaz. Ödeme geri alınınca veya katılım iptal edilince aktif QR aynı transaction'da kapanır. Geçiş geçmişi silinmez.
- Şifre, Auth token'ı, signed URL, API anahtarı veya dekont içeriği log/rapora yazılmaz. Aktivasyon ekranında `no-referrer` ve üçüncü taraf izleme olmaması korunur.
- Canlı migration/Auth/Storage/Edge/deployment değişiklikleri uygulama için ayrıca yetkilendirilen aşamadır. Gerçek test alıcısı ve test amacı belirlenmeden mail gönderilmez. Bu plan yazımı bunları yapmaz.

## Review Focus

| En çok kaçabilecek durum | Beklenen davranış | Sahip görev |
|---|---|---|
| Brevo maili kabul etti ama cevap veya sonuç kaydı kayboldu | İkinci mail/link körlemesine üretilmez; belirsiz iş uzlaştırılır, ilk link sessizce bozulmaz | 3 |
| Mail güvenlik tarayıcısı linki açıyor; link süresi doluyor; başka hesap açık | GET token tüketmez; açık kullanıcı işlemi gerekir; yanlış hesabın şifresi/başvurusu değişmez | 4 |
| Yükleme tamamlandıktan sonra oturum/bağlantı koptu; eski sürüm finalize edildi | Eksik dosya incelemeye alınmaz; aynı finalize güvenli tekrar edilir; eski sürüm reddedilir | 5 |
| İki admin aynı dekontu onaylıyor veya biri iptal ediyor | Tek ödeme kararı ve aktif QR; bank reference unique, satır kilidi ve version kontrolü | 6 |
| IBAN/son tarih eksik; form e-postası ile gönderici hesabı farklı | Davet iletişim e-postasına gider; eksik opsiyonel alanlar maili engellemez; tutarsız hesap eşlemesi olmaz | 2, 4 |

## 3. Veri ve API sözleşmeleri

Başvuru: `pending → accepted_pending_payment → confirmed`; ayrıca `rejected`, `cancelled`. Ödeme: `not_submitted → under_review → approved` veya `correction_required`; eski yükleme `superseded`, iptal edilmiş ödeme `revoked`. Davet maili ve Auth aktivasyonu bunlardan ayrı tutulur.

Mevcut fonksiyon imzaları korunacak veya yeni delta ile açıkça uyarlanacak:

```text
accept_application(p_application_id uuid, p_committee_id uuid, p_expected_version integer) -> boolean
claim_participant_account(p_user_id uuid) -> uuid (application_id)
begin_payment_submission(p_application_id uuid, p_mime text, p_size integer) -> uuid
finalize_payment_submission(p_id uuid, p_user uuid, p_hash text) -> boolean
approve_payment(p_submission_id uuid, p_bank_reference text, p_amount_minor integer,
                p_transaction_at timestamptz, p_expected_version integer, p_request_id uuid) -> boolean
request_payment_correction(p_submission_id uuid, p_expected_version integer, p_reason text) -> boolean
redeem_meal(p_code text, p_meal_session_id uuid, p_request_id uuid) -> jsonb
```

Uygulama başlamadan imzalar kaynak migration'la tekrar eşleştirilir. `claim_participant_account` ve `finalize_payment_submission` yalnızca `service_role`; kullanıcı kimliği bu çağrılardan önce sunucuda doğrulanır. SQL kısıtları RLS'e ek güvence sağlar; service-role kullanan route'larda nesne sahipliği ayrıca denetlenir.

Yeni/uyarlanacak HTTP sözleşmeleri:

```text
POST /api/participant/login        { email, password } -> { ok: true }; SSR oturum cookie'si
POST /api/participant/auth-link    { email, purpose: "activate" | "recovery" } -> aynı genel 202 mesajı
POST /api/participant/activate     { tokenHash, type: "invite" | "magiclink" | "recovery", password? } -> { ok: true }
GET  /api/participant/me           -> kendi başvurusu, committee, payment, qrReady, manualCode
POST /api/participant/receipts     { action: "begin", mime, size } -> { id, path, token }
POST /api/participant/receipts     { action: "finalize", id } -> { ok: true }
GET  /api/participant/qr           -> yetki ve confirmed kontrolünden sonra private PNG
PATCH /api/panel/payments          { applicationId, applicationVersion, expectedAmountMinor, reason } -> { ok: true }
POST /api/panel/payments           mevcut approve/correct payload'ları; bankReference ve version zorunlu
```

Yeni aktivasyon route'u e-posta adresini payload'dan almaz; token'dan doğrulanan Auth kimliğini kullanır. Üye yoksa şifre değiştirmeden önce geçerli davet/başvuru kontrolü yapılır. Mevcut hesap magiclink doğrulaması mevcut şifreyi değiştirmez; recovery ve yeni davette ayrı şifre belirleme adımı vardır. Başarısız şifre kaydından sonra oturum korunarak tekrar yapılabilir; token tekrar tüketilmez.

## 4. Dosya haritası

Yollar, entegrasyonun yapılacağı operasyon checkout'una göredir. “Kaynak” dosyaları katılımcı kopyasında vardır; çalışan temel sürümde henüz bulunmaz.

| Dosya grubu | İş |
|---|---|
| `supabase/migrations/202610010002_participant_payment_meals.sql` (kaynak) | Yerel temiz kurulum için yeni migration sırasına taşınacak ve şema farkının kaynak girdisi olacak; canlıya doğrudan uygulanmayacak. |
| Yeni `supabase/migrations/202610030002_participant_payment_schema.sql`, `202610030003_participant_payment_functions.sql`, `202610030004_participant_auth_link_jobs.sql` | Önce tablolar/enumlar, commit sınırından sonra fonksiyonlar/RLS ve Auth mail türleri. Sayılar uygulama başında çakışma kontrolüne tabi. |
| `supabase/functions/process-mail-queue/{index,brevo-client,readiness,reconcile}.ts` | Çalışan gönderim kontrolleri korunur; acceptance/confirmation/recovery türleri eklenir. |
| Yeni `supabase/functions/process-mail-queue/participant-invite.ts` | Geçerli başvuru/davet ve mevcut Auth hesabını kontrol edip özel bağlantı üretir; HTTP gönderimini yapmaz. |
| `lib/mail/approval-template.ts`, yeni `lib/mail/participant-template.ts`, `lib/content.ts` | İlk kabul, kesin kabul ve şifre kurtarma için ayrı Türkçe içerik. |
| `app/api/panel/{batches,dispatch-mail,retry-failed,applications,approved,qr,export}/route.ts` | Yeni karar durumları ve mevcut idempotent doğrudan gönderim davranışı. |
| Kaynak `app/(operations)/katilimci/{page,giris/page,aktivasyon/page}.tsx`, `components/participant/{AuthClient,ParticipantClient}.tsx` | Katılımcı paneli; yeni hesabı açma ile mevcut giriş/recovery ayrımı. |
| Kaynak `app/api/participant/{claim,me,receipts,qr}/route.ts`, `lib/participant/{server,receipt}.ts` | Kendi kaydına erişim, private dekont, QR. |
| Yeni `app/api/participant/{login,activate,auth-link}/route.ts`, `lib/participant/auth-links.ts` | Sunucu Auth akışı, yeniden davet/recovery kuyruğu ve hesap varlığını açıklamayan yanıtlar. |
| Kaynak `app/(operations)/panel/odemeler/page.tsx`, `components/panel/PaymentsClient.tsx`, `app/api/panel/{payments,payment-settings}/route.ts` | Admin dekont/banka kontrolü; isteğe bağlı IBAN/tarih, yetkili ücret sabitleme. |
| Kaynak öğün/personel sayfaları, `app/api/panel/meals/route.ts`, `components/panel/MealsClient.tsx`, `lib/check-in/scan-gate.ts` | Var olan öğün taslağı; QR'ın yemek kullanımını bozmadan doğrulama. |
| `components/check-in/ScannerClient.tsx`, `app/api/check-in/route.ts`, `middleware.ts`, `app/(operations)/operations.css` | Oturum/rol yönlendirmesi, iki saniyelik sonuç ve mobil tarama. |
| `app/api/integrations/google-forms/route.ts`, kaynak `scripts/google-forms-sync.gs` | İletişim e-postası, sabit etkinlik ve tekrar aktarım güvencesi; gerçek tetikleyici salt okunur doğrulanır. |
| `tests/helpers/{mail-worker,panel-route}.mjs`, yeni `tests/helpers/participant-route.mjs` | Gerçek route/worker kodunu kontrollü dış bağımlılıklarla çalıştıran test yardımcıları. |
| Kaynak `tests/integration/participant-payment-meals.test.mjs`, `tests/unit/participant-input.test.mjs`; yeni `participant-auth.test.mjs`, `participant-routes.test.mjs`, `participant-invite.test.mjs` | Karar, yetki, Auth ve dosya hata yolları; mevcut mail testleri korunur. |

## 5. Sıralı uygulama görevleri

### Görev 1 — Kaynakları koru ve entegrasyon tabanını sabitle

**Dosyalar:** İki worktree'nin değişiklik envanteri; yeni `docs/reviews/2026-10-03-participant-rollout-review.md`.

- [ ] Temel ve kaynakta ayrı ayrı aşağıdaki salt okunur komutları çalıştır. Modified/untracked dosyaları tam listele; `git diff`'in untracked içeriği göstermediğini dikkate al.

```powershell
git status --short
git rev-parse HEAD
git log -5 --oneline
git diff --stat
git ls-files --others --exclude-standard
```

- [ ] İlgili tracked değişiklikler ve gerekli untracked kaynaklar için geri alınabilir snapshot oluştur; `.env.local`, sırlar ve `supabase/.temp/` snapshot commit'ine girmez. Kaynak dosyaları değiştirmeden envanteri kaydet.
- [ ] Gerçek production commit/deployment ve Supabase şema farkını salt okunur incele. Mail raporundaki canlı migration-geçmişi bilgisiyle mevcut durum uyuşmuyorsa raporu güncelle.
- [ ] Temel sürümde `npm.cmd test` çalıştırıp mevcut referans sonucu kaydet. Tarihsel 83 test sayısını hedef sayı olarak kullanma; bütün mevcut testlerin geçmesi şarttır.
- [ ] Entegrasyonu çalışan mail temeli üzerinde seçili dosyalarla yürüt. Kullanıcı değişiklikleriyle çatışan dosyalar ayrı diff olarak birleştirilir. Eski worker veya migration klasörü toptan kopyalanmaz.

**Çıkış ölçütü:** Kaynak iş korunmuş, yeni çalışma tabanı kesin ve başlangıç mail testleri geçer durumda.

### Görev 2 — İlk kabulü ödemeden ve mail teslimatından ayır

**Dosyalar:** Yeni schema/functions migration'ları; kaynak payment migration/testi; `app/api/panel/batches/route.ts`; `app/api/panel/payment-settings/route.ts`; `lib/content.ts`.

**Üretilen arayüz:** İlk kabul/davet tek transaction; `accepted_pending_payment`; opsiyonel IBAN/tarih; onay öncesi zorunlu ve denetlenen beklenen tutar.

- [ ] Kaynak integration testini temel sürüme taşı. `setup()` temiz şemaya bütün mevcut migration'ları sıra ile uygular. Aşağıdaki kabul testini ekle; yeni davranış eski zorunlu alan kontrolünde başarısız olmalıdır.

```javascript
test('ilk kabul IBAN ve son tarih olmadan davet açar, QR açmaz', async () => {
  const s = await setup();
  try {
    await s.pg.query('update events set payment_iban=null, payment_deadline=null where id=$1', [s.event]);
    await s.as(s.admin);
    await s.pg.query('select accept_application($1,$2,1)', [s.app,s.committee]);
    await s.pg.exec('reset role');
    assert.equal((await s.pg.query('select status from applications where id=$1',[s.app])).rows[0].status,'accepted_pending_payment');
    assert.equal((await s.pg.query('select count(*)::int n from qr_credentials where application_id=$1 and active',[s.app])).rows[0].n,0);
  } finally { await s.pg.close(); }
});
```

- [ ] `node --test tests/integration/participant-payment-meals.test.mjs` ile yeni testin gerçek davranış nedeniyle başarısız olduğunu doğrula; test altyapısı hatasını ürün hatası sayma.
- [ ] Enum/schema ve fonksiyonları ayrı migration'lara böl. Yeni enum değerini aynı transaction içinde kullanma uyumluluğunu gerçek Postgres'te doğrula; PGlite tek başına bu dağıtım davranışını kanıtlamaz.
- [ ] `accept_application` ve batch RPC'sinden zorunlu IBAN/son tarih koşulunu kaldır; sunucuya ait portal URL zorunluluğunu ve etkinlik/komite/yetki/version kontrolünü koru. Tarih varsa mevcut son tarih politikası uygulanır; null tarihte süre aşımı yoktur.
- [ ] Beklenen tutarı başvuruya sabitleme için admin PATCH sözleşmesini uygula: yalnızca `accepted_pending_payment`, pozitif integer kuruş, gerekçe, application version ve audit kaydı. `approve_payment` tutar null/0 iken engellenir.
- [ ] Tekrarlanan kabulün tek davet ve tek mail işi üretmesini; rejected/pending kayda üyelik oluşmamasını; mail delivered olayının QR açmamasını test et. Eski `approval_queued`/`approved` kayıtlar otomatik “ödendi” sayılmaz.
- [ ] Temiz kurulum ve eski şema fixture'ında bütün migration'ları çalıştır; yalnızca görev dosyalarını stage edip ayrı commit oluştur.

**Çıkış ölçütü:** Opsiyonel bilgi eksikliği ilk kabulü engellemez; ödemesiz aktif QR hiçbir üretici üzerinden açılamaz.

### Görev 3 — Aktivasyon mailini çalışan doğrudan gönderime bağla

**Dosyalar:** Worker `index.ts`, yeni `participant-invite.ts`; mail şablonları; `tests/unit/{mail-worker,participant-invite,panel-mail-routes}.test.mjs`; mail helper'ı.

**Üretilen arayüz:** `prepareParticipantMail(db, job)` kontrollü bir outgoing mail veya güvenli hata döndürür. Acceptance yalnızca aynı iletişim e-postası ve geçerli davet için Auth linki üretir; confirmation panelin normal URL'sini taşır.

- [ ] `loadWorker`, `fakeDb` ve `provider` test sınırlarını Auth lookup/generateLink çağrılarını sayacak şekilde genişlet. Bir acceptance işinde bir bağlantı; confirmation'da sıfır bağlantı; iptal/yanlış alıcıda sıfır provider çağrısı bekleyen testler ekle.
- [ ] Aynı SMTP isteğinin kaybında durumun `uncertain`, kalıcı mark hatasında `MAIL_RESULT_UNCONFIRMED` kalmasını test et. Bu testlerde ikinci generateLink/send sayacı **0** olmalı; idempotency anahtarı değiştirilmemeli.
- [ ] `generateLink({type:'invite',email})` yeni kabul edilmiş kullanıcı içindir; mevcut hesap için güvenli kimlik/başvuru kontrolünden sonra magiclink hazırlanır. Davet/recovery linki mevcut Brevo API şablonuyla gönderilir; Supabase'in varsayılan SMTP'sine güvenilmez.
- [ ] Gönderim denenmeden önce içeriği güvenli biçimde sabitle. Aynı iş için retry aynı içerik/anahtar kullanır; token taşıyan payload veritabanında tutulacaksa şifrelenir, yalnız worker rolü okuyabilir ve kısa ömür/silme politikası vardır. Sağlayıcı kabulü belirsiz iş için yeni token üretmek yerine olay uzlaştırması veya açık admin yeniden daveti gerekir.
- [ ] Şifreli payload için AES-256-GCM, her kayıt için rastgele nonce ve ek doğrulanan veri olarak mail job kimliği kullan. Anahtar yalnız Edge secret `AUTH_MAIL_PAYLOAD_KEY` alanında tutulur; tarayıcıya/repoya çıkmaz. DB kaydı ciphertext/nonce/tag, link son kullanma zamanı ve başvuruya bağlı token fingerprint taşır; anon/authenticated okuyamaz. Aktifleştirmede geçerli fingerprint/davet kontrolü yapılır. Terminal işlerde link son kullanma zamanından sonraki 24 saat içinde şifreli içerik temizlenir; belirsiz işin provider uzlaştırma/audit bilgisi silinmez. Anahtar yoksa davet gönderimi başlamaz; normal confirmation maili gereksiz yere engellenmez.
- [ ] Yeni link açıkça oluşturulursa eski linkin geçersizleşebileceğini kullanıcıya bildir; iki paralel yeniden daveti tek aktif istek olarak sınırla. Aktive olmuş mevcut hesabın şifresi acceptance maili yüzünden değişmez.
- [ ] Çalışan health/readiness, quota, rate, allowlist, üç kişilik panel gönderim sınırı, mark sonucu kontrolü, webhook ve güvenli hata kodlarını koru. Panel anında göndermeyi dener; kota/timeout gerçek sonucuyla gösterilir, sahte “gönderildi” yazılmaz.
- [ ] `node --test tests/unit/mail-worker.test.mjs tests/unit/participant-invite.test.mjs tests/unit/panel-mail-routes.test.mjs` ve ilgili template testleri geçince ayrı commit oluştur.

**Çıkış ölçütü:** Kabul maili hesap butonunu içerir; mevcut çalışan mail hata güvenceleri bozulmaz; belirsiz retry ilk linki sessizce bozmaz.

### Görev 4 — Hesap aktivasyonu, giriş ve şifre kurtarma

**Dosyalar:** Katılımcı Auth sayfaları; yeni login/activate/auth-link route'ları; `AuthClient.tsx`, `lib/participant/auth-links.ts`, `middleware.ts`; yeni Auth ve route testleri.

**Tüketilen arayüz:** Görev 3'ün acceptance/recovery maili ve Görev 2'nin geçerli davet/başvuru durumu.

- [ ] Yeni route helper'ı gerçek TypeScript route'larını yüklesin; `createServerSupabase`/`createAdminSupabase`/Auth sınırlarını kontrollü yanıtlarla değiştirsin. Çalışan panel helper'ının yaklaşımı kullanılır; fixture'lar kullanıcı A/B ve iptal edilen daveti ayırır.
- [ ] GET önizleme doğrulamasında Auth verify çağrısının sıfır olduğunu; POST aktivasyonda doğru token'ın doğrulandığını; oturumdaki kullanıcı B ile A linkinin B şifresini değiştirmediğini test et. Geçersiz/süresi dolmuş link ve doğrulanmamış e-postada claim/updateUser sıfır olmalı.
- [ ] İlk link explicit kullanıcı işlemiyle doğrulanır. Sonrasında doğrulanmış email + geçerli davet + başvuru eşlemesi yapılır, AERO şifresi kaydedilir, kendi üyeliği claim edilir. Her dış çağrının hata sonrası tekrar davranışı test edilir; kısmen başarılı üyelik mevcut şifre hatasında yeni QR hakkı vermez.
- [ ] Link token'ını sayfa yüklenince tüketme. Başarılı doğrulamadan sonra adres çubuğundan token temizlenir. `type` whitelist, sabit redirect ve `no-referrer` korunur; harici return URL kabul edilmez.
- [ ] Aktif hesapta e-posta+şifre login; recovery'de e-posta doğrulaması sonrası yeni şifre; mevcut magiclink'te zorunlu şifre sıfırlaması yok. Varsayılan ilk yeni şifre alt sınırı mevcut ekranla uyumlu 12 karakterdir; üst sınır 256.
- [ ] `auth-link` kabul/membership kontrolünü sunucuda yapar; olmayan/iptal edilmiş e-posta için aynı HTTP 202 ve genel mesaj döner, Auth hesabı veya mail işi üretmez. Yeni link oluşturma ve doğrulama rate limit'leri ortak DB üzerinden uygulanır; istemciden IP header'ı taklit edilerek aşılamaz. Supabase Auth'un doğrudan endpoint limitleri ayrıca gözden geçirilir; özel route limiti bunların yerine geçmez.
- [ ] Başlangıç limitleri: aynı e-posta/amaç için en az 60 saniye aralık ve saatte en çok 3 link; aynı güvenilir IP için saatte 20 link isteği. Sayaçlar HMAC'li normalize e-posta/amaç ve güvenilir sunucu IP anahtarlarıyla DB'de atomik tutulur; admin giriş sayacı paylaşılmaz. Limit yanıtı hesap varlığından bağımsız 429 + Retry-After; DB limit servisi kesilirse mail işi yaratılmadan 503. Aktivasyon/login tarafında Supabase limitlerine ek olarak 10 dakikada 10 hatalı deneme/IP başlangıç sınırı uygulanır; başarı ilgili giriş hata sayacını sıfırlar.
- [ ] Herkese açık signup üretimde kapalı tutulur; admin/personel davetlerinin çalıştığını doğrula. Gmail şifresi/OAuth bu sürümün giriş yöntemi değildir. Başvuru e-postası düzeltmesi admin denetimi ve yeni adrese doğrulama gerektirir.
- [ ] Yanlış şifre, eski link, iptal, farklı hesap, şifre kaydetme hatası ve timeout testleri geçsin. Tarayıcıda ilk giriş ve tekrar giriş prova edilip ayrı commit oluşturulsun.

**Çıkış ölçütü:** Yalnızca hak sahibi kabul edilmiş e-posta kendi paneline ulaşır; şifre kurtarma da AERO Brevo göndericisini kullanır.

### Görev 5 — Katılımcı paneli ve güvenli dekont

**Dosyalar:** `ParticipantClient.tsx`, participant me/receipts/qr route'ları, server/receipt yardımcıları; migration Storage/RLS; katılımcı route/input testleri.

- [ ] Kullanıcı A'nın B başvurusu/Storage nesnesi/QR'ına erişemediği; personelin dekont URL'si alamadığı; oturumsuz erişimin kapalı olduğu testleri önce ekle.
- [ ] `me` yanıtındaki nullable ödeme alanlarını UI tipleriyle eşleştir. IBAN/tarih yoksa alan gizlenir, formdaki ödeme açıklaması gösterilir. Beklenen ücret henüz belirlenmemişse yanlış 0 TL üretme. Sayfa hatası, boş komite ve oturum bitimi anlaşılır biçimde gösterilir.
- [ ] Upload zinciri: begin → sunucuya ait signed upload → gerçek upload → finalize. Dosya içeriği/imzası, byte sayısı, sahiplik ve güncel sürüm kontrolü finalize'da zorunludur. Dosya private bucket dışına yazılmaz.
- [ ] Aynı finalize isteği için iki kez audit/ödeme kaydı oluşmadığını, upload yapmadan finalize'ın reddini, eski/superseded sürümün reddini ve 5 MiB üzeri/sahte MIME dosyanın reddini doğrula.
- [ ] Bağlantı finalize öncesi koparsa “Dekont alındı” gösterme; mevcut id/path ile aynı finalize güvenli tekrar edilir. Yeniden dosya seçmek yeni sürüm üretir. Düzeltme gerekçesi ve yeniden yükleme görünür; eski inceleme dosyası değiştirilmez.
- [ ] QR endpoint'i yalnız `confirmed` + aktif credential + kendi üyeliğinde PNG döndürür. QR/katılımcı/receipt HTTP yanıtları private/no-store olur; CDN cache'inden başka kullanıcıya sızmaz.
- [ ] Node route/input testleri ve integration testleri geçince mobil ekranı dar viewport'ta kontrol et; ayrı commit oluştur.

**Çıkış ölçütü:** Dekont yüklemek erişilebilir ve güvenlidir; başarı mesajı yalnız finalize kalıcı olarak kabul edildiğinde gösterilir.

### Görev 6 — Admin ödeme incelemesi ve atomik kesin kabul

**Dosyalar:** PaymentsClient, payments/payment-settings API, ödeme RPC/trigger'ları, approval/approved/export/qr görünümü; payment integration testleri.

- [ ] Şu gerçek SQL davranış testlerini ekle: beklenen tutar eksikken onay reddi; eksik tutar reddi; aynı bank reference ikinci başvuruda reddi; aynı requestId tekrarında tek review/QR/mail işi; yanlış event veya staff rolü reddi.
- [ ] PATCH ücret sabitleme/gerekçe/version işleminden sonra approve yapılabilsin. Gelen tutar en az beklenen tutar olmalı; işlem zamanı ve banka referansı zorunlu. Panelin dekont görüntüsü otomatik bankaya para geldi anlamı taşımaz.
- [ ] Admin onayı aynı transaction'da review=approved, submission=approved, application=confirmed, aktif QR ve confirmation mail işini oluşturur. Her ara adımda hata enjekte edilince transaction tamamen geri dönmeli.
- [ ] Düzeltme gerekçesini katılımcıya görünür tut; liste 50 kayıt/sayfa ve stabil sıralama ile 500'den fazla dekonta erişebilsin. Admin dekont görüntüleme linki 60 saniyelik ve ilgili etkinlikle sınırlı kalır.
- [ ] Gerçek ayrı PostgreSQL bağlantılarıyla iki admin approve/approve ve approve/cancel yarışı çalıştır: tek geçerli sonuç, tutarlı QR, deadlock olursa güvenli retry. PGlite testi bu yarış için yeterli kanıt değildir.
- [ ] İptal/ödeme geri alma bütün aktif credential'ları ve devam eden daveti kapatır; geç teslimat webhook'u bunları geri açamaz. Eski öğün kullanımı korunur. Panelde bankadan otomatik iade yapıldığı iddia edilmez.
- [ ] Ücret alanı değişikliği, review, correction, revoke için aktör/zaman/hedef/reason audit kayıtları doğrulansın; dosya içeriği ve token audit'e yazılmasın. Ayrı commit oluştur.

**Çıkış ölçütü:** Bir ödeme tek katılımcıyı kesinleştirir; QR sadece banka doğrulaması sonrası açılır; yarış/iptal sonucunda tutarsız hak kalmaz.

### Görev 7 — Yemek QR uyumu ve uçtan uca yerel prova

**Dosyalar:** Mevcut kaynak meal/personel/ScannerClient/scan-gate kodu ve API; integration testleri; yeni review belgesi.

- [ ] Katılımcı kaynaklarındaki öğün yapısını gerekli bağımlılıklarıyla seçerek birleştir; yeni genel turnike sistemi geliştirme. Aynı öğünde bir hak, başka öğünde yeni hak, QR yenilemesinde geçmiş hak korunması testleri geçsin.
- [ ] Geçerli kart yeşil + isim/komite + onay sesi; tekrar kart kırmızı + ilk geçiş saati + hata sesi ve destek varsa titreşim; iptal/geçersiz sarı. Normal sonuç 2 saniyede otomatik kapanır. Aynı kart kamerada dururken ardışık alarm döngüsü oluşmaz.
- [ ] Ağ kopması/401/kapalı öğün normal başarılı sonuç olarak kaybolmaz. Aynı requestId ile kayıp yanıtı yeniden istemek ikinci hak yaratmaz. Çevrimdışı otomatik kabul yapılmaz.
- [ ] İki ayrı tarayıcı/telefonla aynı QR'ın aynı öğünde eşzamanlı taramasını gerçek DB'de doğrula; yalnız bir redemption oluşmalı.
- [ ] İki test katılımcısı ile sıra: Forms/başvuru → ilk kabul → activation → kendi komite/ödeme ekranı → geçerli dosya → correction → yeni dosya → banka onayı → QR → ilk öğün → tekrar → ikinci öğün → iptal. A/B erişim ayrımını her aşamada sınırla.
- [ ] Telefon kamera izni reddi, manuel kod, Android/Chrome ve iPhone/Safari ses başlatma koşulları doğrulansın. Titreşim desteği olmayan cihazda metin/renk/hata sesi çalışmalı; basılı QR gerçek ışıkta okunmalı. Bu fiziksel kontroller yapılmadan yapılmış sayılmaz.
- [ ] Aşağıdaki komutlar entegrasyon checkout'unda geçsin; Edge kodu uygulama TypeScript'inden dışlandığı için ayrı Deno kontrolü zorunlu:

```powershell
npm.cmd test
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd run build
deno check supabase/functions/process-mail-queue/index.ts
git diff --check
```

- [ ] Review belgesinde komut sonuçları, gerçek DB/telefon kontrol kanıtı ve yapılamayan kontroller ayrı yazılsın. Yeni değişiklik/failure yoksa aynı pahalı build tekrarları yapılmasın.

**Çıkış ölçütü:** Tam hesap/ödeme/QR zinciri doğrulanmış; mevcut mail/admin regresyonu yok; fiziksel testlerin sınırı açık.

### Görev 8 — Kontrollü canlı geçiş ve geri dönüş

**Dosyalar:** Review/runbook; salt okunur schema-diff raporu ve yedek manifesti; yetkilendirilmiş yayın aşamasında ilgili migration/Edge/Next artifact'ları.

- [ ] Yeni sürüm devre dışı hazırlanır. Kabul/ödeme/katılımcı özellik anahtarları server-side olmalıdır; katılımcının tarayıcı payload'ı bunları açamaz. Kapalı yeni akış eski webhook üzerinden ödemesiz QR üretimine geri dönmez.
- [ ] Canlı Auth kullanıcıları, eski applications/QR/mail jobs ve Storage bucket durumunu tekrar envanterle. Önceden silinmiş testlerin bugün hâlâ sıfır olduğu varsayılmaz. Eski mail işleri veya kabul edilmişler topluca yeniden gönderilmez.
- [ ] Veritabanı ve ilgili Storage dosyalarını geri alınabilir şekilde yedekle. Canlı schema baseline/delta prova edilir; migration history eksikse önce uzlaştırılır veya incelenmiş dar SQL delta uygulanır. Bütün migration geçmişini kör `db push` ile çalıştırma.
- [ ] Eski aktif QR'ı olup banka doğrulaması olmayan kayıtlar varsa canlı geçişi durdurup etki raporu hazırla. Sahipleri otomatik “ödedi” sayma veya haklarını sessizce kaldırma; kayıt başına organizatörün geçiş kararı gerekir.
- [ ] Ayrı yetkilendirilmiş yayın aşamasında schema → yeni Edge worker → yeni Next sürümü sırası uygulanır; özellikler hâlâ kapalıdır. Eski client/worker uyumluluğu ve health smoke testleri yapılır. Kararlı sürüm kimliği kaydedilir.
- [ ] Katılımcı portal URL'si gerçek production domain'e bağlanır; test/external domain redirect allowlist'e girmez. Public signup kapalı, davet akışı açık; private Storage ve RLS doğrulanır. `basvuru@aerocalistay.org` ve Reply-To korunur; token mailinde link tracking/prefetch etkisi kontrol edilir.
- [ ] Onaylı tek test alıcısında acceptance → ilk şifre → logout/login → recovery → dekont → banka kontrolünü temsil eden test onayı → QR → öğün zinciri doğrulanır. Test ödemesi gerçek transfer sanılmaz; sentetik banka referansı başka katılımcının kaydına bağlanmaz.
- [ ] Provider accepted, delivered/bounce, mailin gerçek görünürlüğü ve panel kaydı ayrı kontrol edilir. Kullanıcının önceki normal kabul mailini alması yeni Auth linkinin çalıştığı kanıtı değildir.
- [ ] Tek alıcılı prova geçince yeni akış açılır. Sınırlı ilk kabul grubu ve ödeme kararları izlenir; artan hata/belirsiz mail durumunda yeni kabul/davet tetiklemeleri durdurulur. Recovery/worker uzlaştırma takvimi secret korumalı ve rate limit'li kurulmalıdır; sağlık kontrolü bunun çalıştığını kanıtlamaz.
- [ ] Geri dönüş: yeni kabul/davet ve ödeme mutasyonlarını durdur; gerekli durumda taramayı kontrollü durdur; kayıtlara erişimi koru. Schema/RLS/ödeme kayıtları silinmez. Eski mail-driven QR producer yeniden açılmaz. DB delta ileri düzeltmeyle onarılır; yalnız eski Next deploy'una dönmek tam rollback kabul edilmez.

**Çıkış ölçütü:** Gerçek tek kullanıcı zinciri başarılı, production sürüm/şema/worker kaydı var, geri dönüş denenebilir ve çalışan mail korunmuş.

## 6. Bitti sayılma ölçütleri

- [ ] Bekleyen/reddedilen kişiye hesap daveti yok.
- [ ] İlk kabul mailinde çalışan, doğru e-postaya bağlı hesap butonu var.
- [ ] Yeni şifre, sonraki giriş, süre dolmuş link ve şifre kurtarma doğru çalışıyor.
- [ ] Komite ve ödeme/dekont durumları kullanıcıya anlaşılır görünüyor; opsiyonel IBAN/tarih eksikliği maili engellemiyor.
- [ ] Dekont tek başına kesin kabul veya QR açmıyor.
- [ ] Banka onayı ve QR aynı transaction; tek ödeme, tek kesin kabul; tekrar ve iptal güvenli.
- [ ] Başkasının başvurusu/dekontu/QR'ı erişilemiyor; personel ödeme dosyasını göremiyor.
- [ ] Mail kabulü/teslimatı hiçbir aşamada ödeme kararı olmuyor.
- [ ] Yemek kullanım tekrarı ve telefon geri bildirimleri çalışıyor; desteklenmeyen titreşimde ekran işlevli.
- [ ] Çalışan admin/mail testleriyle yeni testler birlikte geçiyor; canlı ve yerel başarı iddiaları ayrı.
- [ ] Canlı değişiklikler ve gerçek mail testi ancak uygulama/yayın aşamasının yetkisi kapsamında yapıldı.

## 7. Kaynaklar ve uygulama notları

- [Supabase generateLink](https://supabase.com/docs/reference/javascript/auth-admin-generatelink): invite/magiclink/recovery bağlantısı özel mail sağlayıcısıyla gönderilebilir. Bu plan mevcut Brevo API yolunu kullanır.
- [Supabase Auth e-posta şablonları](https://supabase.com/docs/guides/auth/auth-email-templates): link önizleme ve token tüketimi aktivasyon tasarımında dikkate alınır.
- [Supabase özel SMTP](https://supabase.com/docs/guides/auth/auth-smtp): varsayılan Auth mail yolunun ayrı servis ayarı olduğu için mevcut Brevo API gönderimiyle otomatik aynı davranmadığını doğrulamak için.
- Yerel çalışan mail incelemesi: temel worktree'deki `docs/reviews/2026-10-03-mail-review.md`.
- Kaynak katılımcı migration/test/UI dosyaları bu plan hazırlanırken okundu; canlı şema ve servis ayarları bu plan yazımı sırasında değiştirilmedi veya yeniden audit edilmedi.

**Uygulama sırası:** kaynak güvenliği → veri/karar modeli → mail/davet → Auth → panel/dekont → ödeme onayı → QR/öğün doğrulaması → yetkilendirilmiş canlı geçiş.
