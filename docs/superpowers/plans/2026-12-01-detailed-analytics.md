# Ayrıntılı site analizi

**Goal:** Kullanıcının ayrıntı talebini, mevcut v2 izin kapsamındaki verileri anlamlı biçimde inceleyebileceği bir panele dönüştürmek.
**Architecture:** Yeni salt okunur service-role RPC; gün/cihaz filtreleri, önceki dönem, günlük ve bugünün saatlik dağılımı. Toplama, rıza ve saklama süreleri değişmez. UI dört sekme, altı gösterge, aranabilir tam etkileşim tablosu, CSV dışa aktarımı.
**Tech stack:** Next.js, TypeScript, PostgreSQL, mevcut teal tasarım.
**Approach:** Harici analiz aracı veya yeni izleme alanları yerine mevcut günlük toplamları ayrıntılandır. Kaynak, kişi, gerçek zamanlı ziyaretçi, gerçek ortalama süre ve sıralı kullanıcı yolu mevcut veriden çıkarılamaz; gösterilmez.

## Uygulama
- [x] Gerçek PostgreSQL migration testleri: cihaz ayrımı, sıfır günler, önceki dönem sınırı, İstanbul saatleri, yetki, eski ham verinin dışlanması.
- [x] Yeni `site_analytics_detailed_report(p_days,p_device)` fonksiyonu ve admin API filtre doğrulaması.
- [x] Rapor modeli: kümülatif eşiklerden ayrık süre dilimleri, önceki dönem büyümesi ve güvenli CSV; birim testleri.
- [x] Panel: genel bakış, içerik/tıklamalar, okuma, günlük tablo; cihaz ve dönem filtresi; grafik ölçüm seçimi; arama/kategori/sıfır filtreleri.
- [x] Yerel gerçek HTTP/DB ve mobil görsel kontrol; tam test/build.
- [ ] Canlı RPC migration, commit/push, Vercel Ready ve canlı yetki/rapor kontrolü.

## Anlam ve sınırlar
Bir ziyaret sayfa açılışıdır; tekil kişi değildir. Etkileşim toplamı farklı hedefleri toplar, tekil ziyaretçi gibi sunulmaz. Süre dilimleri eşiklerden türetilir; son dilim 120 saniye ve üstüdür. Önceki dönem aynı uzunlukta takvim günlerinden oluşur; bugün tamamlanmamıştır. Otuz günlük saklama nedeniyle 30 günlük önceki dönem yoktur. Önceki değer sıfırsa büyüme yüzdesi verilmez. Bugünün saatleri yalnız v2 ham page_view kayıtlarından hesaplanır; ham pencere tüm bugünü kapsar. Otomatik içgörüler yalnız doğrudan hesaplanabilen sıralama/oranlardır. CSV görünür filtreyle eşleşir ve formül başlangıçlarını etkisizleştirir.

## Doğrulama
219 test geçti. Son üretim derlemesi, TypeScript ve değişen dosyaların ESLint kontrolü geçti. Gerçek yerel HTTP → Next → Supabase SDK → PGlite zincirinde admin raporu, 14 gün/mobil filtresi, dönem/saat dizileri ve anonim erişim reddi doğrulandı. Yerel tarayıcıda CSV indirildi ve Türkçe içerik/arama filtresi kontrol edildi; 390px DOM genişliği ve scrollWidth eşit. Geçici yerel auth cookie ve viewport override temizlendi. Süre dağılımı bir tahmindir; eksik eşikler ters sırada alt sınırla uzlaştırılır ve metinde açıkça belirtilir. Canlı SQL sonucu 7 gün / 24 saat / anon_access=false; toplama veya saklama ayarları değiştirilmedi.
