/**
 * Single source of truth for all site copy & config.
 * Türkçe kopya + ayarlar burada. Bileşenlere dokunmadan güncelle.
 */

export const site = {
  school: "AERO", // resmi ad farklıysa güncelle
  event: "Sirkülasyon Çalıştayı",
  year: "'26",
  navMark: "Sirkülasyon '26",
  // Google Form (public /d/e/.../viewform linki). UYARI: form şu an ziyaretçiden
  // Google girişi istiyor. Herkese açık olması için Forms → Yayınla/Ayarlar'dan
  // yanıtlayıcıları "Bağlantısı olan herkes" yap ve giriş/e-posta zorunluluğunu kapat.
  applyUrl: "https://forms.gle/UP675FmduEVrZH5B9",
  applyDeadline: "2026-08-13T22:00:00", // Son başvuru: 13 Ağustos, 22:00
  socials: {
    instagram: "https://www.instagram.com/aero_cal/",
    instagramHandle: "@aero_cal",
    tiktok: "https://www.tiktok.com/@aerocalistay?lang=tr-TR",
    tiktokHandle: "@aerocalistay",
    email: "aerosirkulasyoncalistayi@gmail.com",
  },
} as const;

export const nav = {
  links: [
    { label: "Vizyon", href: "#vizyon" },
    { label: "Ekiplerimiz", href: "#ekipler" },
    { label: "Süreç", href: "#surec" },
    { label: "SSS", href: "#sss" },
    { label: "İletişim", href: "#iletisim" },
    { label: "Aero FRC", href: "#aero-frc" },
  ],
  cta: { label: "Akademi Ekibi Başvuruları Açık", href: "#basvuru" },
} as const;

export const hero = {
  status: "Akademi Ekibi Başvuruları Açık",
  cta: "Akademi Ekibi Başvuruları Açık",
  ctaNote: "Son başvuru: 13 Ağustos, 22:00 · Google Form üzerinden",
} as const;

/**
 * Ekip başvurusu anahtarı. `open: false` iken sitedeki tüm "Ekibe Katıl"
 * butonları pasif "kapandı" rozetine döner, hero'daki geri sayım gizlenir ve
 * davet metinleri kapanış metniyle değişir. Yeniden açmak için `open: true`.
 */
export const apply = {
  open: false,
  closedLabel: "Ekip başvuruları kapalı",
  closedStatus: "Ekip başvuruları kapalı",
  closedNote: "Yeni duyurular Instagram'da · @aero_cal",
  closedTitle: "Başvurular kapanmıştır.",
  closedLine:
    "Başvuru dönemi sona erdi. Başvuran herkese teşekkürler — sonuçları ve yeni duyuruları Instagram'dan paylaşacağız.",
} as const;

// name = çarkta görünen etiket · note = seçilince açılan kısa açıklama.
export const disciplines = [
  {
    name: "Sanat",
    note: "İnsanın kendini ifade etme biçimleri: görsel sanatlar, edebiyat, müzik ve estetik.",
  },
  {
    name: "Tarih",
    note: "Geçmiş olaylar, toplumlar ve fikirlerin bugünü nasıl şekillendirdiği.",
  },
  {
    name: "Felsefe",
    note: "Varlık, bilgi, ahlak ve anlam üzerine temel sorular ve düşünme yöntemleri.",
  },
  {
    name: "Psikoloji",
    note: "Zihin ve davranış: insanın nasıl düşündüğü, hissettiği ve karar verdiği.",
  },
  {
    name: "Sosyoloji",
    note: "Toplum, gruplar ve kurumlar; insanların bir arada yaşama biçimleri.",
  },
  {
    name: "Hukuk",
    note: "Kurallar, haklar ve adalet; toplumsal düzenin nasıl kurulduğu.",
  },
  {
    name: "Teoloji",
    note: "İnanç, din ve anlam arayışının insan ve toplum hayatındaki yeri.",
  },
] as const;

// "AERO FRC Nedir?" — çalıştayı düzenleyen AERO Robotics Team'i tanıtan,
// İletişim'in altındaki bağımsız bölüm (07). Tanıtım metni + takım foto slotu.
export const about = {
  eyebrow: "Biz kimiz?",
  title: "AERO FRC Nedir?",
  body: [
    "AERO Robotics Team; teknolojiye, mühendisliğe ve bilime tutkuyla bağlı öğrencilerden oluşan bir FIRST Robotics Competition takımıdır.",
    "Her sezon robotlarımızı tasarlıyor, üretiyor, programlıyor ve ulusal ile uluslararası arenada ülkemizi temsil etmek için çalışıyoruz.",
    "Amacımız yalnızca robot yapmak değil; geleceğin mühendislerini yetiştirmek, takım ruhunu geliştirmek ve bilimi daha fazla gence ulaştırmaktır.",
  ],
  // Fotoğraflar public/aero-frc/ içinde. Yenisi gelince aynı isimle değiştir.
  photos: {
    banner: {
      src: "/aero-frc/takim-banner.jpg",
      alt: "AERO Robotics Team, FRC 2026 tanıtım panosu önünde takımca",
    },
    robot: {
      src: "/aero-frc/robot-9026.jpg",
      alt: "AERO'nun 9026 numaralı robotu yarışma sahasında",
    },
    trophy: {
      src: "/aero-frc/takim-kupa.jpg",
      alt: "AERO Robotics Team, kazandığı kupayla birlikte",
    },
  },
  photoCaption: "AERO Robotics Team · 9026",
} as const;

export const vision = {
  label: "Vizyonumuz",
  body: "Gençleri fikir üretmeye teşvik eden, onları kalıpların dışına çıkmaya iten ve farklı bakış açılarını bir araya getirerek zengin bir düşünce ve tartışma ortamı sağlayan bir çalıştay düzenlemektir. Yenilikçi ve ilham verici bir etkinlik düzenleyerek katılımcıların sadece bugünlerine değil, geleceklerine de yön veren bir deneyim sunmayı hedefliyoruz. Amacımız; bu çalıştaydan geçen her öğrencinin kendine yeni şeyler katması; sorgulayan, bilinçli, cesur ve üretken bir birey olarak kendi yolunu çizebilmesi ve fark yaratabilmesidir.",
} as const;

export const mission = {
  label: "Misyonumuz",
  body: "Temamız olan sirkülasyonu farklı disiplinlerin ışığında ele alarak katılımcılara derinlikli bir düşünme ve tartışma ortamı sunmaktır. Sanat, Tarih, Felsefe, Psikoloji, Sosyoloji, Hukuk, Teoloji gibi alanların sağladığı perspektiflerle gençlerin; bireyin kendisiyle, toplumla ve dünya düzeniyle kurduğu ilişkiyi sorgulamalarını teşvik etmeyi amaçlıyoruz. Bu doğrultuda katılımcıların disiplinler arası düşünme becerilerini geliştirmelerine, farklı bakış açılarıyla karşılaşmalarına ve sirkülasyonu çok boyutlu biçimde değerlendirmelerine olanak sağlarken; muhakeme, müzakere ve eleştirel düşünme becerilerinin gelişimine katkı sağlamayı hedefliyoruz.",
} as const;

export const teams = {
  eyebrow: "Kadromuz",
  title: "Ekiplerimiz",
  intro:
    "Çalıştayı hazırlayan ekipler ve başkanları. Başvurduğunda, ilgilendiğin ekibe başkanıyla birlikte yardımcı üye olarak katılırsın.",
  groupPhotoCaption: "Çalıştay Ekibi · 2026",
  modalHint: "Ne yaptığını gör",
  // lead: birden fazla isim " · " ile ayrılır (kartta "Başkanlar" olarak görünür).
  committees: [
    {
      name: "Organizasyon",
      lead: "Öykü Kolçak · Mehmet İbrahim Güler",
      blurb: "Çalıştayın genel planını, zaman çizelgesini ve ekipler arası koordinasyonu yürüten çekirdek ekip.",
      tasks: ["Program & zaman planı", "Ekipler arası koordinasyon", "Gün içi operasyon"],
    },
    {
      name: "Halkla İlişkiler",
      lead: "Özgü Naz Karaca · Işık Sağlam",
      blurb: "Kurumlar ve katılımcılarla iletişimi, iş birliklerini ve dış ilişkileri yürüten ekip.",
      tasks: ["Kurum & katılımcı iletişimi", "İş birlikleri", "Davet ve takip"],
    },
    {
      name: "Akademi",
      lead: "Selim Ensar Baykal · Berken Bahadır Kışlakçı",
      blurb: "Çalıştayın akademik içeriğini hazırlayan ekip: disiplinler, oturumlar ve masa düzeni.",
      tasks: ["Oturum & içerik hazırlığı", "Disiplin masaları", "Konuşmacı koordinasyonu"],
    },
    {
      name: "Finans",
      lead: "Duru Kurt · Erdem Bilgiç",
      blurb: "Çalıştayın bütçesini yöneten ekip: gelir-gider, sponsorluk ve harcama takibi.",
      tasks: ["Bütçe planı", "Sponsorluk", "Harcama takibi"],
    },
    {
      name: "Medya",
      lead: "Ebrar Aygün",
      blurb: "Sosyal medya, içerik ve fotoğraf/video üreten ekip.",
      tasks: ["Sosyal medya içerikleri", "Fotoğraf & video", "İçerik takvimi"],
    },
    {
      name: "Saha",
      lead: "Deniz Sevan Elmalı · Egehan Fatih Baydili",
      blurb: "Etkinlik günü mekân, yerleşim, malzeme ve saha işleyişinden sorumlu ekip.",
      tasks: ["Mekân & yerleşim", "Malzeme & ikram", "Gün içi saha desteği"],
    },
    {
      name: "Teknik",
      lead: "Kağan Tiryaki",
      blurb: "Web sitesi, kayıt sistemleri ve etkinlik günü teknik desteği sağlayan ekip.",
      tasks: ["Web sitesi & dijital araçlar", "Kayıt & form sistemleri", "Teknik destek"],
    },
    {
      name: "Basın",
      lead: "Mila Günçiçek · Ayşe Melike Günindi",
      blurb: "Basın ilişkileri, duyuru metinleri ve etkinlik arşivinden sorumlu ekip.",
      tasks: ["Basın ilişkileri", "Duyuru & metin", "Etkinlik arşivi"],
    },
    {
      name: "Admin",
      lead: "R. Zilan Ekinci",
      blurb: "Çalıştayın genel yönetim ve idari işleyişini yürüten ekip.",
      tasks: ["İdari süreçler", "Belgeler & takip", "Genel koordinasyon"],
    },
  ],
  cta: "Akademi Ekibi Başvuruları Açık",
} as const;

// Mevcut koordinatörleri ve ekipleri metin olarak gösterir.
export const teamGallery = {
  eyebrow: "Koordinasyon",
  title: "Ekibimiz",
  intro:
    "Çalıştayı birlikte hazırlayan koordinatörlerimiz ve ekiplerimiz.",
  groupCaption: "Çalıştay Ekibi · 2026",
  coordinators: [
    { name: "Asya Yeşil", role: "Genel Koordinatör" },
    { name: "Öykü Ceren Güler", role: "Genel Koordinatör" },
  ],
  note: "Fotoğraflar yakında eklenecek.",
} as const;

export const process = {
  eyebrow: "Nasıl işliyor?",
  title: "Ekip Başvuru Süreci",
  intro:
    "Başvurudan ekibe katılıma kadar süreç kısa. Her adımda seni bilgilendiriyoruz; takıldığın yerde Instagram'dan yazman yeterli.",
  steps: [
    {
      step: "01",
      title: "Ekip Başvurusu",
      body: "“Ekibe Katıl” formunu doldur — birkaç dakika. İlgilendiğin ekibi seçer, kendinden kısaca bahsedersin.",
    },
    {
      step: "02",
      title: "Değerlendirme",
      body: "Başvurun, ilgili ekip başkanı ve koordinasyon ekibi tarafından incelenir.",
    },
    {
      step: "03",
      title: "Tanışma",
      body: "Kısa bir tanışma sohbeti yapar, sorularını yanıtlarız. Deneyim değil, merak arıyoruz.",
    },
    {
      step: "04",
      title: "Ekibe Katılım",
      body: "Sonuçları paylaşır, ekibindeki yerini veririz. Ardından ekibinle çalışmaya başlarsın.",
    },
  ],
} as const;

export const faqs = [
  {
    q: "Çalıştay nedir?",
    a: "Çalıştay; katılımcıların belirli bir tema ya da problem üzerine birlikte düşünmek, tartışmak ve çözüm üretmek için bir araya geldiği etkileşimli bir organizasyondur. Katılımcılar, ilgi alanlarına göre yer aldıkları komitelerde deneyimli moderatörler eşliğinde fikir alışverişinde bulunur; farklı bakış açılarını değerlendirir ve tartışmalara aktif olarak katılır. Amaç; eleştirel düşünme, ekip çalışması ve disiplinler arası bakış açısını geliştirmektir.",
  },
  {
    q: "Aero Sirkülasyon Çalıştayı'nın teması nedir?",
    a: "Sirkülasyon, en temel anlamıyla sürekli hareketi, dönüşümü ve etkileşimi ifade eder. Felsefi açıdan düşüncelerin, değerlerin ve bakış açılarının bireyler arasında dolaşarak gelişmesini; bilimsel açıdan ise doğadaki enerji, madde ve bilgi döngülerini simgeler. Çalıştay bu iki bakışı bir araya getirerek katılımcıları yedi farklı disiplinden gelen fikirlerle buluşturur; bilgi ve deneyim sürekli bir etkileşim hâlinde dolaşır.",
  },
  {
    q: "Çalıştaya kimler katılabilir?",
    a: "Aktif lise öğrencisi olan herkes katılabilir. Daha önce bir çalıştaya ya da benzeri bir organizasyona katılmış olman gerekmez; ilk kez deneyim yaşayacaklar da, daha önce yer almış olanlar da başvurabilir.",
  },
  {
    q: "Çalıştayda değerlendirme nasıl yapılıyor?",
    a: "Katılımcılar; oturumlara aktif katılımları, konuya hâkimiyetleri, fikirlerini ifade biçimleri ve genel performansları doğrultusunda deneyimli moderatörler tarafından değerlendirilir. Değerlendirme sonucunda öne çıkan katılımcılar çeşitli ödüllere layık görülür.",
  },
  {
    q: "Çalıştay ödülleri nelerdir?",
    a: "Üç tür ödül veriliyor. En İyi Delege Ödülü, komitesinde üstün performans göstererek tartışmalara en etkili katkıyı sağlayan katılımcıya; Üstün Delege Ödülü, aktif katılımı, konuya hâkimiyeti ve katkılarıyla öne çıkan katılımcılara; Mansiyon Ödülü ise çalıştay boyunca sergilediği performans ve potansiyeliyle dikkat çeken katılımcılara verilir.",
  },
  {
    q: "Bu başvuru ne için?",
    a: "Bu başvuru, çalıştayı hazırlayan ekiplerde görev almak içindir. Seçtiğin ekibe, başkanıyla birlikte yardımcı üye olarak katılırsın.",
  },
  {
    q: "Ekibe kimler başvurabilir?",
    a: "Öğrenmeye ve üretmeye istekli, meraklı herkes ekibe başvurabilir. Ön deneyim gerekmez.",
  },
  {
    q: "Ön deneyimim yok, yine de başvurabilir miyim?",
    a: "Evet. Aradığımız deneyim değil, merak ve öğrenme isteği. Gerisini birlikte öğreniriz.",
  },
  {
    q: "Ekipte yer almak bana ne kazandırır?",
    a: "Gerçek bir organizasyonun içinde deneyim: ekip çalışması, iletişim, planlama ve sorumluluk almanın yanı sıra ilgi alanına göre (tasarım, medya, teknik, finans…) pratik beceriler.",
  },
  {
    q: "Hangi ekiplere başvurabilirim?",
    a: "Organizasyon, Halkla İlişkiler, Akademi, Finans, Medya, Saha, Teknik ve Basın. Her ekibin ne yaptığını “Ekiplerimiz” bölümünde görebilir, ilgi alanını başvuru formunda seçebilirsin.",
  },
  {
    q: "Arkadaşımla ya da birden fazla ekibe başvurabilir miyim?",
    a: "Formda en çok ilgilendiğin ekibi seçersin. Arkadaşınla ayrı ayrı başvurmanızda bir sakınca yok.",
  },
  {
    q: "Başvuru ücretli mi?",
    a: "Hayır, ekibe başvuru ücretsiz.",
  },
  {
    q: "Nasıl başvururum?",
    a: "Ekip başvuruları kapandı; form artık yanıt almıyor. Yeni bir alım açıldığında Instagram'dan (@aero_cal) duyuracağız.",
  },
  {
    q: "Değerlendirme ve mülakat süreci nasıl işliyor?",
    a: "Başvuru formundan sonra kısa bir tanışma yapıyor, ardından sonucu paylaşıyoruz. Deneyim değil merak arıyoruz; süreç boyunca seni bilgilendiriyoruz.",
  },
  {
    q: "Sonuçlar nasıl açıklanıyor?",
    a: "Sonuçları e-posta ve Instagram üzerinden paylaşıyoruz.",
  },
  {
    q: "Ne kadar zaman ayırmam gerekiyor?",
    a: "Ekiplerin yoğunluğuna göre değişir; genelde haftada birkaç saatlik esnek bir tempoda ilerliyoruz. Etkinlik yaklaştıkça yoğunluk biraz artabilir.",
  },
  {
    q: "Çalıştay ne zaman ve nerede yapılacak?",
    a: "Tarih ve yer netleşince bu sayfadan ve sosyal medyadan duyuracağız.",
  },
  {
    q: "Başka sorum var, nereye yazabilirim?",
    a: "En hızlısı Instagram (@aero_cal); e-posta için aerosirkulasyoncalistayi@gmail.com adresine de yazabilirsin.",
  },
] as const;

export const contact = {
  label: "Bize Ulaşın",
  intro:
    "Soruların için bize yazabilirsin. En hızlı yol Instagram; e-posta da olur.",
  coordinators: [
    { role: "Genel Koordinatör", name: "Asya Yeşil", email: "asya.yesil10@gmail.com" },
    { role: "Genel Koordinatör", name: "Öykü Ceren Güler", email: "oykucerenguler@gmail.com" },
  ],
  kvkk: "Başvuru ve katılımcı işlemlerinde kullanılan veriler hakkında bilgi alabilirsin.",
} as const;

export const analytics = {
  consent: {
    eyebrow: "Tercih senin", title: "Sitemizi birlikte iyileştirelim",
    description: "İzin verirsen ana sayfada hangi bölümlerin okunduğunu, bağlantı ve düğme tıklamalarını, kaydırma seviyesini, aktif okuma süresini ve mobil/masaüstü dağılımını ölçeriz. Ad, iletişim bilgisi veya form içeriği toplamayız; ekran kaydı almayız. Reddetsen de siteyi kullanabilirsin.",
    necessary: "Oturum ve güvenlik için gerekli çerezler çalışmaya devam eder. Tercihini 180 gün hatırlarız; dilediğin zaman değiştirebilirsin.",
    accept: "Analizi kabul et", reject: "Reddet", settings: "Çerez tercihleri", details: "Çerezler ve ölçüm hakkında", customize: "Özelleştir",
    customTitle: "Çerez tercihlerini özelleştir", customDescription: "Zorunlu çerezler sitenin çalışması için gereklidir. Analizi açıp kapatabilir, ardından tercihini kaydedebilirsin.",
    categories: "Çerez kategorileri", requiredLabel: "Zorunlu çerezler", requiredHelp: "Oturum, güvenlik ve tercihini hatırlamak için kullanılır.", alwaysActive: "Her zaman etkin",
    analyticsLabel: "Analiz", analyticsHelp: "Ana sayfada bölüm görüntülemelerini, sabit bağlantı/düğme tıklamalarını, kaydırma seviyesini ve aktif okuma süresini ölçer. Ham olaylar 24 saat, kişiyle ilişkilendirilmeyen günlük toplamlar 30 gün tutulur.", save: "Tercihlerimi kaydet", back: "Geri",
    statusOn: "Analiz açık", statusOff: "Analiz kapalı", statusChoose: "Tercihini seç",
    accepted: "Mevcut tercih: analiz açık.", denied: "Mevcut tercih: analiz kapalı.", saving: "Kaydediliyor…",
    loadError: "Tercihin okunamadı. Analiz kapalı; aşağıdan yeniden seçim yapabilirsin.",
    saveError: "Tercihin kaydedilemedi. Reddettiysen bu sayfada analiz durduruldu; tercihini kalıcı kaydetmek için tekrar dene.",
  },
  report: {
    detail: {
      eyebrow: "Ziyaretin ötesinde", fortnight: "14 gün", allDevices: "Tüm cihazlar", deviceFilter: "Cihaz filtresi",
      tabs: { overview: "Genel bakış", content: "İçerik ve tıklamalar", reading: "Okuma davranışı", daily: "Günlük ayrıntı" },
      export: "CSV indir", exporting: "Rapor dışa aktarımı", dateRange: "Tarih aralığı", comparison: "Önceki dönem",
      comparisonHelp: "Aynı uzunluktaki önceki takvim dönemiyle karşılaştırılır. Bugün henüz tamamlanmadı; karşılaştırma eşit saat uzunluğunda değildir.",
      noComparison: "Önceki dönem verisi yok", noBaseline: "Önceki dönemde kayıtlı ziyaret yok", retentionComparison: "30 gün önceki karşılaştırma saklama süresi dışında.",
      previousValue: "Önceki adet", changes: "Adet değişimi", dailyAverage: "Günlük ortalama açılış", dailyAverageHelp: "Ziyaret olmayan günler de ortalamaya dâhildir.",
      totalActions: "Farklı hedef etkileşimleri", totalActionsHelp: "Her hedef ziyarette en fazla bir kez sayılır; hedefler arası toplamdır, kişi sayısı değildir.",
      chartMetric: "Grafik ölçümü", chartTitle: "Gün gün hareket", chartHelp: "Seçtiğin ölçümün günlük toplamı. Ayrıntılı sayılar Günlük ayrıntı sekmesinde; günler İstanbul takvimine göredir.",
      chartMetrics: { views: "Sayfa açılışı", applyClicks: "Başvuru tıklaması", engaged30: "30 saniye okuma", scroll75: "%75 kaydırma", interactions: "Hedef etkileşimi" },
      hourlyTitle: "Bugün hangi saatlerde gelindi?", hourlyHelp: "Yalnız bugünün izinli sayfa açılışları; İstanbul saati. Diğer dönem filtrelerinden bağımsızdır, cihaz filtresine uyar. Boş saatler sıfırdır.",
      highlights: "Verinin söylediği", topSection: "En çok görülen içerik", topAction: "En çok kullanılan hedef", bestDay: "En yoğun gün", noData: "Henüz veri yok",
      highlightsHelp: "Sıralamalar seçili dönem ve cihazdaki kayıtlara dayanır. Nedensellik veya tüm ziyaretçiler hakkında sonuç çıkarmaz.",
      actionTitle: "Tüm etkileşim hedefleri", actionHelp: "Arama ve kategori filtresiyle bütün hedefleri incele. Oran, bu hedefe en az bir kez tıklanan sayfa açılışlarının seçili tüm açılışlara oranıdır; satır oranları toplanmaz.",
      search: "Hedef ara", searchPlaceholder: "SSS, Instagram, bölüm…", category: "Kategori", allCategories: "Tüm kategoriler", showZero: "Tıklanmayanları da göster",
      categories: { nav: "Menü", faq: "SSS", discipline: "Disiplin", gallery: "Galeri", link: "Bağlantı" },
      sort: "Sıralama", sortCount: "En çok tıklanan", sortName: "Ada göre", target: "Hedef", targetsShown: "gösterilen hedef", noMatch: "Bu filtrelere uyan hedef bulunamadı.",
      sectionTableHelp: "Görüntülenme ve menü tıklaması farklı ölçümlerdir. Menü tıklaması, bölümün okunduğu anlamına gelmez; ziyaretçi kaydırarak da ulaşabilir.",
      navClicks: "Menüden tıklama", reach: "Erişim oranı", count: "Adet", readingDistribution: "Tahmini okuma süresi dağılımı",
      distributionHelp: "Kümülatif eşiklerin farklarından hesaplanan dilimlerdir; her açılış tek dilime ayrılır. Eksik olaylar tahmini etkileyebilir. Kesin oturum süresi veya hemen çıkma oranı değildir.",
      durationLabels: ["15 saniyeden az", "15–29 saniye", "30–59 saniye", "60–119 saniye", "120 saniye ve üzeri"],
      cumulative: "Bu eşiğe ulaşanlar", scrollDrop: "Önceki eşiğe göre azalma", scrollDropHelp: "Eşikler arasındaki farktır. Aynı kişiler başka bölümlere atlayabilir; terk edilen bölümü göstermez.",
      devicesTitle: "Cihazlara göre davranış", devicesHelp: "Her cihazın oranı kendi sayfa açılışına göre hesaplanır. Cihaz filtresi bu tabloya da uygulanır.",
      applyRate: "Başvuru tıklama oranı", readRate: "30 sn okuma oranı", deepRate: "%75 erişim oranı", date: "Tarih", day: "Gün",
      dailyHelp: "Bütün günler listelenir. Olaylar ziyaretin başladığı İstanbul gününe bağlanır; bugün veriler gelmeye devam eder.",
      totals: "Dönem toplamı", rateHelp: "Oranların paydası seçili sayfa açılışlarıdır. Kaydedilmemiş ziyaretler, trafik kaynağı ve kullanıcı yolları bu rapordan çıkarılamaz.",
      firstObserved: "Saklanan veride ilk ziyaret günü", csvHeaders: ["Grup", "Ölçüm", "Tarih", "Adet", "Açılışlara oran (%)"],
      csvGroups: { summary: "Özet", daily: "Günlük", section: "Bölüm", action: "Etkileşim", scroll: "Kaydırma", reading: "Okuma eşiği", band: "Okuma dilimi", device: "Cihaz", hourly: "Bugünün saatleri" },
      csvScope: "Seçili cihaz ve dönem; saatlik satırlar yalnız bugündür. Oranlar grup açıklamasına göre kendi açılış paydasını kullanır.",
    },
    title: "Site analizi", description: "Ziyaretçiler neyi okuyor, neye tıklıyor? Yalnızca analiz izni veren ana sayfa ziyaretleri.",
    toolDescription: "Ziyaretleri, başvuru tıklamalarını, bölüm görüntülemelerini ve cihaz dağılımını inceleyin.",
    visits: "Sayfa açılışları", clicks: "Başvuruya tıklanan ziyaretler", sections: "Görüntülenen bölümler", devices: "Mobil / masaüstü",
    mobile: "Mobil", desktop: "Masaüstü", section: "Bölüm", viewed: "Görüntülenme", ratio: "Ziyaretlere oranı",
    visitHelp: "Her ana sayfa açılışı bir ziyarettir; tekil kişi sayısı değildir.",
    clickHelp: "Aynı açılıştaki tekrar tıklamalar bir kez sayılır. Başvurunun tamamlandığını göstermez.",
    sectionHelp: "Bölüm, ekranın orta alanında en az 1 saniye göründüğünde o ziyaret için bir kez sayılır.",
    deviceHelp: "İlk ölçümde ekran genişliği 768 pikselden küçükse mobil sayılır. Cihaz parmak izi oluşturulmaz.",
    scopeHelp: "Kabul etmeyen ziyaretçiler ölçülmez. Katılımcı, ödeme, personel ve yönetim ekranları analize dâhil değildir. Çerez tercihlerini reddetmek site erişimini engellemez.",
    loading: "Ölçümler yükleniyor…", refresh: "Yenile", unavailable: "Analiz verileri alınamadı. Bağlantıyı kontrol edip yeniden deneyin.",
    forbidden: "Bu rapor için yönetici girişi gerekiyor.", empty: "Seçilen dönemde kayıtlı izinli ziyaret yok. Çerez tercihlerinden analiz açıldığında yeni ziyaretler bu rapora yansır.", updated: "Son güncelleme",
    period: "Rapor dönemi", today: "Bugün", week: "7 gün", month: "30 gün", trend: "Ziyaretlerin zaman içindeki değişimi", trendHelp: "Her çubuk bir günün sayfa açılışlarını gösterir. Takvim İstanbul saatine göredir; geçmişte kaydedilmemiş ziyaretler geriye dönük oluşturulmaz.",
    interactions: "Neye tıklanıyor?", interaction: "Etkileşim", noInteractions: "Bu dönemde henüz bağlantı veya düğme tıklaması kaydedilmedi.",
    scroll: "Ne kadar aşağı iniliyor?", scrollHelp: "Kaydırma seviyesine ulaşan ziyaretlerdir. Aynı ziyarette her eşik bir kez sayılır.", scroll75: "Sayfanın %75'ine ulaşanlar",
    engaged: "Aktif okuma", engaged30: "En az 30 saniye okuyanlar", engagedHelp: "Sekme görünürken ve son 60 saniyede etkileşim varken geçen süre ölçülür. Gizli sekme ve uzun hareketsizlik sayılmaz.",
    seconds: "saniye", privacyHelp: "Ham olaylar 24 saatte temizlenir. Ziyaretçi kodu içermeyen günlük toplamlar 30 gün tutulur. Bu sayılar tekil insan sayısı değildir.",
    faqPrefix: "SSS", disciplinePrefix: "Disiplin", navigationPrefix: "Menü", galleryLabels: ["Takım fotoğrafı", "Robot fotoğrafı", "Kupa fotoğrafı"],
    actionLabels: { instagram: "Instagram", tiktok: "TikTok", email: "E-posta bağlantısı", participant_login: "Katılımcı giriş bağlantısı" },
    sectionLabels: { anasayfa: "Ana sayfa", vizyon: "Vizyon ve misyon", ekipler: "Ekiplerimiz", ekibimiz: "Ekibimiz", surec: "Başvuru süreci", sss: "Sık sorulan sorular", iletisim: "İletişim", "aero-frc": "AERO hakkında" },
  },
} as const;

export const legal = {
  eyebrow: "Kişisel veriler",
  backLabel: "Ana sayfaya dön",
  contentsLabel: "Bu sayfada",
  dateLabel: "Son güncelleme: 1 Aralık 2026",
  kvkk: {
    title: "Kişisel veri bilgilendirmesi",
    description: "AERO başvuru ve katılımcı işlemlerinde kişisel verilerin kullanımı hakkında genel bilgilendirme.",
    intro: "Bu metin, AERO Sirkülasyon Çalıştayı başvuruları ile katılımcı hesabı, ödeme kontrolü, etkinliğe giriş ve yemek geçişi süreçlerindeki kişisel veri kullanımını açıklamak üzere hazırlanmıştır. Aydınlatma, açık rıza talebi değildir.",
    sections: [
      { id: "veriler", title: "01 / Hangi veriler işleniyor?", paragraphs: [
        "Başvuru formunda paylaştığınız ad, soyad, e-posta adresi ve telefon numarası gibi kimlik ve iletişim bilgileri ile başvuru değerlendirmesi için verdiğiniz yanıtlar işlenir. Başvuru sürecinde başvuru durumu ve komite bilgisi; katılımcı hesabında kullanıcı kimliği, kimlik doğrulama ve oturum bilgileri kullanılır. Yalnızca başvuru ve katılım süreçleri için gerekli bilgileri paylaşınız.",
        "Ödeme kontrolünde yüklediğiniz dekont ve dekont üzerindeki ödeyen kişi, banka/hesap, işlem tarihi, tutar ve referans bilgileri ile ödeme inceleme sonucu işlenebilir. Etkinlik ve yemek geçişlerinde katılımcı kodu/QR kodu, geçiş zamanı ve ilgili oturum bilgisi kullanılır.",
        "Hizmet güvenliği için IP bilgileri veya bunlardan üretilen güvenlik özetleri, cihaz/tarayıcı bilgileri ve giriş denemesi kayıtları işlenir. Yetkili personelin yönetim panelindeki işlemleri ayrıca işlem zamanı, oturum ve işlem sonucu ile kayıt altına alınır.",
        "Yalnızca analizi kabul ederseniz ana sayfa açılışı, görüntülenen bölüm, başvuru ve belirli bağlantı/düğme tıklamaları, kaydırma seviyesi, görünür sekmedeki aktif okuma süresi eşikleri ve mobil/masaüstü kategorisi ölçülür. Her açılış için bellekte rastgele bir ölçüm kodu üretilir. Ad, e-posta, telefon, hesap kimliği, IP adresi, form içeriği veya dekont analitiğe eklenmez; kayıtlar katılımcı hesabınızla eşleştirilmez. Ekran veya oturum videosu kaydedilmez.",
      ] },
      { id: "amaclar", title: "02 / Veriler hangi amaçlarla kullanılıyor?", paragraphs: [
        "Başvuruları değerlendirmek ve sonuçlarını bildirmek, komite yerleştirmesini yürütmek, katılımcı hesabına güvenli erişim sağlamak, davet ve hesap kurtarma e-postalarını göndermek için kullanılır.",
        "Dekontlar ödeme kontrolü ve kesin katılım işlemleri için; QR ve geçiş kayıtları etkinliğe girişin ve yemek hakkı kullanımının yönetimi için kullanılır. Teknik kayıtlar yetkisiz erişimi, kötüye kullanımı ve tekrarlanan işlemleri önlemek; yetkili işlemlerini incelemek ve ilgili kişi taleplerini ele almak için kullanılır.",
        "Bu bilgilendirme reklam/pazarlama, sağlık veya alerji bilgisi toplama ya da fotoğraf/video yayımlama için bir izin içermez. Bu tür faaliyetler ayrıca bilgilendirme ve ilgili hukuki şartların sağlanmasını gerektirir.",
      ] },
      { id: "toplama-hukuki-sebep", title: "03 / Toplama yöntemi ve hukuki sebepler", paragraphs: [
        "Veriler başvuru formu, organizasyonun başvuruları yönetim sistemine aktarması, katılımcı hesabı, e-posta iletişimi, dekont yükleme ekranı, QR okutma işlemleri ve hizmetin oluşturduğu teknik kayıtlar aracılığıyla elektronik ortamda elde edilir.",
        "Kişisel veri işleme faaliyetinin uygun bir hukuki dayanağı bulunmalıdır. Katılım ilişkisinin kurulması ve yürütülmesiyle doğrudan ilgili gerekli başvuru, hesap ve ödeme işlemleri KVKK m.5/2(c); temel hak ve özgürlüklerinize zarar vermemek kaydıyla gerekli güvenlik kayıtları m.5/2(f); bir hakkın tesisi, kullanılması veya korunması için gerekli talep/uyuşmazlık işlemleri m.5/2(e) kapsamındaki şartlar bakımından değerlendirilir.",
        "Açık rızaya dayanılması gereken ayrı bir faaliyet olursa rıza belirli bir amaç için, bilgilendirmeden ayrı ve özgür iradeyle alınır. Bu sayfayı okumak, siteyi kullanmak veya başvuru yapmak kendiliğinden açık rıza vermek anlamına gelmez.",
        "İsteğe bağlı ana sayfa analizi KVKK m.5/1 kapsamında açık rızanıza dayanır. Çerez tercihleri alanından analizi kabul edebilir, reddedebilir veya tercihinizi değiştirebilirsiniz. Reddetmek başvuru ve site erişimini etkilemez. Geri alma sonraki ölçümleri durdurur; geri alma öncesinde rızaya dayanarak yapılan işlemenin hukuka uygunluğunu geriye dönük olarak etkilemez.",
      ] },
      { id: "erisim-aktarim", title: "04 / Erişim ve hizmet sağlayıcılar", paragraphs: [
        "Görevi gereği yetkilendirilmiş organizasyon ekibi başvuru ve katılım işlemlerine; ödeme incelemesiyle görevli kişiler dekontlara; giriş/yemek kontrolüyle görevli kişiler ilgili geçiş bilgilerine erişebilir. Erişim, ilgili görevin gerektirdiği kapsamla sınırlı tutulmalıdır.",
        "Başvuru ve katılımcı verileriniz sponsorlarla paylaşılmaz; organizasyon dışındaki kişi veya kuruluşlara kendi amaçları için kullanmaları amacıyla verilmez. Hizmetin sunulması için kullanılan teknik sağlayıcılarla sınırlı veri işleme ve aktarım süreçleri aşağıda ayrıca açıklanır.",
        "Uygulama veritabanı, hesap ve dosya saklama için Supabase; e-posta gönderimi için Brevo; sitenin barındırılması için Vercel kullanır. Başvuru formu Google Forms bağlantısıyla açılır. Bu teknik hizmetlerin sunulması için gerekli veriler ilgili hizmet sağlayıcılar tarafından işlenir. Supabase proje veritabanı Frankfurt bölgesindedir.",
        "Hizmetlerin veriyi yurt dışında işlemesi veya yurt dışından erişime açması, KVKK m.9 kapsamındaki geçerli aktarım şartlarının sağlanmasını gerektirir. Bu sayfa tek başına yurt dışına aktarım için açık rıza veya aktarım güvencesi yerine geçmez.",
      ] },
      { id: "saklama", title: "05 / Saklama ve silme", paragraphs: [
        "Organizasyonun başvuru, dekont ve katılım kayıtları için belirlediği hedef saklama süresi, etkinliğin sona ermesinden itibaren 1 gündür. Bu sürenin sonunda saklama sebebi kalmayan kayıtların silinmesi veya anonimleştirilmesi planlanır. Bu bilgilendirme, otomatik silme işlemi yapıldığı anlamına gelmez.",
        "Saklama ve silme kapsamı; form yanıtları, bağlı tablolar, yönetim sistemi kayıtları, katılımcı hesapları, dekontlar, e-posta içerikleri ve dışa aktarılan kopyaları kapsar. Hizmet sağlayıcıların yedek ve teknik kayıt süreleri farklı olabilir; bütün yedeklerin 1 günde silindiği taahhüt edilmez.",
        "Saklamayı gerektiren somut bir kanuni yükümlülük veya uyuşmazlık bulunursa yalnızca gerekli kayıtlar, ilgili hukuki sebep ve süreyle sınırlı tutulmalıdır. Güvenlik çerezlerinin teknik ömürleri çerez bilgilendirmesinde ayrıca açıklanır.",
        "İsteğe bağlı analizin ham olayları 24 saat tutulur ve beş dakikalık periyodik temizlikle kaldırılır. Ziyaretçi kodu içermeyen, yalnızca gün, olay kategorisi, mobil/masaüstü ve toplam adet alanlarından oluşan günlük istatistikler 30 gün tutulur. Analitik için mevcut Supabase altyapısı kullanılır; ayrıca bir reklam veya analiz sağlayıcısına gönderim yapılmaz.",
      ] },
      { id: "haklar", title: "06 / Haklarınız ve başvuru", paragraphs: [
        "KVKK m.11 kapsamında verilerinizin işlenip işlenmediğini öğrenme; işlenmişse bilgi isteme; işleme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme; yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme; eksik veya yanlış verilerin düzeltilmesini isteme haklarınız vardır.",
        "Kanundaki şartlar çerçevesinde silme veya yok etme isteme; düzeltme, silme veya yok etmenin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme; münhasıran otomatik sistemlerle yapılan analiz sonucunda aleyhinize bir sonuca itiraz etme ve kanuna aykırı işleme nedeniyle zarara uğrarsanız giderilmesini talep etme haklarınız da bulunur.",
        "KVKK talepleri için iletişim adresi: aerosirkulasyoncalistayi@gmail.com. Başvuruda kimliğinizin doğrulanmasını sağlayacak bilgiler ile talebinizi belirtiniz; gereksiz kimlik belgesi veya banka bilgisi göndermeyiniz. Kanun ve ilgili tebliğdeki başvuru usullerine uygun talepler en kısa sürede ve en geç 30 gün içinde sonuçlandırılır.",
      ] },
    ],
  },
  cookies: {
    title: "Çerez bilgilendirmesi",
    description: "AERO sitesindeki oturum, hesap güvenliği, analiz ve tarayıcı depolaması hakkında genel bilgilendirme.",
    intro: "Çerezler tarayıcınızda saklanan küçük kayıtlardır. Bu metin, mevcut uygulamanın oturum ve güvenlik için kullandığı çerezleri ve benzer tarayıcı depolamasını açıklar.",
    sections: [
      { id: "kullanim", title: "01 / Kullanım amacı", paragraphs: [
        "Giriş yaptığınızda oturumunuzu sürdürebilmek, hesap aktivasyonunu güvenli biçimde tamamlamak ve yönetim paneline yönelik kötüye kullanımı önlemek için gerekli çerezler kullanılır. Yalnızca kabul ederseniz ana sayfa açılışları, belirli bağlantı ve düğme tıklamaları, görüntülenen bölümler, kaydırma seviyesi, aktif okuma süresi eşikleri ve mobil/masaüstü dağılımı birinci taraf analiz sistemiyle ölçülür. Reklam takibi ve oturum videosu kaydı yapılmaz.",
        "Kesinlikle gerekli çerezler için uygun hukuki şartlar altında ayrıca açık rıza aranmaz; bu durum bilgilendirme yükümlülüğünü kaldırmaz. Gelecekte açık rıza gerektiren çerezler eklenirse bu çerezler tercih verilmeden çalıştırılmamalı; kabul, ret ve tercihi değiştirme seçenekleri sağlanmalıdır.",
      ] },
      { id: "envanter", title: "02 / Mevcut çerezler ve süreleri", paragraphs: [
        "Supabase oturum çerezleri (sb-…-auth-token ve gerektiğinde numaralı parçaları): katılımcı/personel oturumunu sürdürür. Site alan adında saklanır. Teknik saklama ömrü Supabase istemcisinin ve oturum ayarlarının ürettiği Max-Age/Expires değerlerine bağlıdır. Tarayıcıda saklama süresi ile sunucudaki oturum geçerlilik süresi aynı şey değildir.",
        "aero_activation_proof: doğrulanmış aktivasyonun şifre belirleme adımını güvenle tamamlamak için kullanılır. /api/participant/activate yolu ile sınırlıdır; en fazla 10 dakika tutulur ve işlem tamamlandığında temizlenir. HttpOnly ve SameSite=Strict ayarlıdır; üretimde Secure kullanır.",
        "aero_device_id: ortak yönetici girişinde cihazı ayırt etmek, giriş denemelerini sınırlamak ve güvenlik kaydıyla ilişkilendirmek için kullanılır. Kodda tanımlı teknik ömrü 180 gündür. HttpOnly ve SameSite=Lax ayarlıdır; HTTPS bağlantısında Secure kullanır. Bu süre, başvuru/dekont/katılım kayıtları için planlanan 1 günlük saklama süresinden farklıdır.",
        "aero_cookie_preferences: analiz için kabul veya ret tercihinizi, bilgilendirme sürümünü ve seçim zamanını hatırlar. Site alan adında 180 gün tutulur; HttpOnly ve SameSite=Lax ayarlıdır, HTTPS bağlantısında Secure kullanır. Tercihinizi hatırlamak için kullanılan bu çerez, reddettiğinizde de saklanır; tek başına ziyaret takibi yapmaz.",
        "İsteğe bağlı analizde kalıcı ziyaretçi çerezi oluşturulmaz. Her açılışta yalnızca bellekte rastgele bir kod tutulur; hesabınızla eşleştirilmez. Olaylar kendi sitemizin sunucusuna, ardından mevcut Supabase altyapısına kaydedilir. Ham olaylar 24 saat, ziyaretçi kodu içermeyen günlük toplamlar 30 gün tutulur; periyodik temizlik eski kayıtları kaldırır. Yeni ölçüm kapsamı v2 tercihine bağlıdır: önceki kabul otomatik olarak yeni kapsamı açmaz; önceki ret korunur. Analiz KVKK m.5/1 kapsamında açık rızanıza dayanır.",
      ] },
      { id: "diger-depolama", title: "03 / Diğer tarayıcı depolaması", paragraphs: [
        "Yönetim ve görevli ekranlarında sessionStorage; başvuru onay seçimlerini, gönderim/ödeme işlemlerinin tekrar güvenliğini ve yarım kalan QR geçiş işlemlerini sekme oturumu boyunca tutmak için kullanılır. Bu kayıtlar çerez değildir; ilgili işlem tamamlandığında veya uygulama temizlediğinde kaldırılır. Sekme oturumu sona erdiğinde normalde temizlenir; tarayıcının oturum geri yükleme davranışı etkili olabilir.",
        "Sosyal medya bağlantıları ve başvuru formu ayrı hizmetleri açar. Bu hizmetlerdeki çerezler ve veri işleme uygulamaları, ilgili hizmetlerin bilgilendirmelerine tabidir. Bu site metni o hizmetler adına rıza toplamaz.",
      ] },
      { id: "yonetim", title: "04 / Çerezleri nasıl yönetebilirsiniz?", paragraphs: [
        "Sayfanın altındaki Çerez tercihleri düğmesinden analizi kabul edebilir, reddedebilir veya Özelleştir alanında analiz seçeneğini değiştirip kaydedebilirsiniz. Zorunlu çerezler her zaman etkindir. Kabul ve ret eşit şekilde sunulur. İlk seçimden önce ve ret sonrasında analitik olaylar gönderilmez. Rıza geri alındığında yeni ölçümler durdurulur; siteyi kullanmaya devam edebilirsiniz.",
        "Tarayıcınızın gizlilik ve site verileri ayarlarından çerezleri silebilir veya engelleyebilirsiniz. Zorunlu oturum/güvenlik çerezlerinin engellenmesi giriş, aktivasyon ve yönetim işlemlerinin çalışmasını etkileyebilir. Ortak cihazlarda işiniz bittiğinde hesabınızdan çıkış yapınız.",
        "Kişisel veri hakları ve iletişim için kişisel veri bilgilendirmesine başvurabilirsiniz. KVKK iletişim adresi: aerosirkulasyoncalistayi@gmail.com.",
      ] },
    ],
  },
} as const;

export const footer = {
  rights: `© 2026 ${site.school}. Tüm hakları saklıdır.`,
} as const;

export const operations = {
  privacy: {
    notice: "Hesap, iletişim, katılım ve güvenlik verilerinizin kullanımı hakkında bilgi için:",
    receiptNotice: "Dekontunuz ödeme kontrolü için incelenir. Bu ödemeyle ilgisiz hesap hareketlerini ve gereksiz kişisel bilgileri yüklemeden önce kapatınız. İşlemi doğrulayacak ad, tarih, tutar ve referans bilgilerini görünür bırakınız.",
    kvkkLabel: "Kişisel veri bilgilendirmesi",
    cookiesLabel: "Çerez bilgilendirmesi",
    navLabel: "Kişisel veriler ve çerezler",
    kvkkHref: "/kvkk",
    cookiesHref: "/cerez-politikasi",
  },
  title: "AERO Etkinlik Yönetimi",
  nav: [
    { href: "/panel/basvurular", label: "Başvurular" },
    { href: "/panel/onay", label: "Toplu kabul" },
    { href: "/panel/odemeler", label: "Dekontlar" },
    { href: "/panel/gonderimler", label: "E-postalar" },
    { href: "/panel/onaylananlar", label: "Kesin kabul" },
    { href: "/panel/analiz", label: "Site analizi" },
    { href: "/panel/diger-islemler", label: "Diğer işlemler" },
  ],
  login: { title: "Yönetici girişi", description: "Yetkili yöneticiler için ortak şifreyle erişim.", password: "Şifre", submit: "Giriş yap" },
  applications: { title: "Başvurular", description: "Başvuruları ekleyin, arayın ve durumlarını izleyin.", add: "Başvuru ekle", paste: "Tablodan yapıştır", save: "Kaydet", firstName: "Ad", lastName: "Soyad", email: "E-posta", search: "İsim veya e-posta ara", selectPage: "Bu sayfayı seç", selectAll: "Filtrelenenlerin tümünü seç", toApproval: "Toplu kabule git", empty: "Henüz başvuru yok. İlk kişiyi ekleyin." },
  approval: { title: "Toplu kabul", description: "Komiteyi seçin, adayları belirleyin ve e-postaları gönderin.", committee: "Komite", allCommittee: "Seçilen herkese ata", preview: "E-posta önizlemesi", send: "Kabul e-postalarını gönder", empty: "Komiteyi seçin ve adayları işaretleyin." },
  approved: { title: "Kesin kabul edilenler", description: "Ödemesi onaylanan kişilerin kartları burada görünür.", qr: "QR indir", card: "Kartları aç", cancel: "Onayı iptal et", rotate: "QR yenile", csv: "CSV indir", empty: "Henüz kesin kabul yok." },
  sending: { title: "Gönderimler", description: "Kuyruk, sağlayıcı ve teslimat durumları.", empty: "Henüz gönderim grubu yok." },
  applicationStatus: { pending: "Bekliyor", approval_queued: "Eski onay kuyruğu", approved: "Eski onay — ödeme doğrulanmadı", accepted_pending_payment: "İlk kabul — ödeme bekleniyor", confirmed: "Kesin kabul", cancelled: "İptal edildi" },
  mailStatus: { queued: "Sırada", sending: "Gönderiliyor", provider_accepted: "Brevo'da bekliyor", sent: "Gönderildi", quota_wait: "Kota bekliyor", uncertain: "Sonuç belirsiz", failed: "Hata", cancelled: "İptal edildi" },
  deliveryStatus: { unknown: "Henüz bilinmiyor", delivered: "Teslim edildi", deferred: "Ertelendi", soft_bounced: "Geçici teslimat hatası", hard_bounced: "Teslim edilemedi", blocked: "Engellendi", invalid: "Geçersiz adres", complained: "Spam bildirimi", error: "Teslimat hatası", unsubscribed: "Abonelikten çıktı" },
  cards: { title: "Yaka kartları", description: "Kartları yüzde 100 ölçekte A4'e basın.", print: "Yazdır / PDF kaydet", empty: "Basılacak onaylı kişi yok." },
  settings: { title: "Ayarlar", committees: "Komiteler", newCommittee: "Komite ekle", staff: "Personel", invite: "Davet gönder", checkInOpen: "Girişi aç", checkInClosed: "Girişi kapat" },
  scanner: { title: "Yemek geçişi", open: "Kamerayı aç", stop: "Kamerayı kapat", manual: "Manuel kart kodu", check: "Geçişi kaydet", recorded: "Geçiş kaydedildi", already: "Bu öğün için daha önce geçiş yaptı", invalid: "Geçersiz veya iptal edilmiş kart", inactive: "Geçersiz veya iptal edilmiş kart", closed: "Bu öğün için geçişler kapalı", offline: "Doğrulanamadı — bağlantıyı kontrol edin", cameraError: "Kamera açılamadı. İzin verin veya manuel kart kodunu girin.", noMeal: "Aktif öğün yok. Yetkili yöneticinin öğünü açması gerekiyor.", retry: "Tekrar dene", refresh: "Öğünü yenile", loginExpired: "Oturumunuz sona ermiş veya erişiminiz kapatılmış. Yeniden giriş yapın.", rateLimit: "Çok fazla deneme. Bir dakika bekleyin.", description: "Yaka kartını okutun. Sonuç 2 saniye sonra kapanır; aynı kartı kaldırıp sıradakini gösterin.", staffLogin: "Personel girişi", login: "Giriş yap" },
  participant: {
    title: "Katılımcı paneli", loginTitle: "Katılımcı girişi", activateTitle: "Hesabınızı etkinleştiriniz", staffTitle: "Personel girişi",
    email: "E-posta adresiniz", emailRequired: "E-posta adresinizi giriniz.", password: "Şifreniz", newPassword: "Şifrenizi belirleyiniz (en az 6 karakter)", login: "Giriş yapınız", activate: "E-postanızı doğrulayınız ve hesabınızı açınız",
    logout: "Çıkış yapınız", busy: "İşleniyor…", loading: "Yükleniyor…", error: "İşlem tamamlanamadı. Bağlantınızı kontrol ediniz ve tekrar deneyiniz.",
    logoutForActivation: "Açık oturumdan çıkış yapınız ve davete devam ediniz", activationReady: "Bu tarayıcıdaki oturum kapatıldı. Şimdi e-postanızı doğrulamak için düğmeye basınız.",
    saveActivationPassword: "Şifrenizi kaydediniz ve hesabınızı açınız", activationPasswordHelp: "E-postanız doğrulandı. Hesabınıza giriş yapabilmek için aşağıdan şifrenizi belirleyiniz.",
    invalidLink: "Bağlantı kullanılamadı veya süresi doldu. Giriş sayfasından yeni bağlantı isteyiniz.", newLink: "Yeni giriş bağlantısı isteyiniz", linkSent: "Hesabınız varsa giriş bağlantısı e-postanıza gönderildi.",
    committee: "Komiteniz", payment: "Ödeme", iban: "IBAN", amount: "Tutar", deadline: "Son ödeme tarihi", reference: "Havale açıklaması / başvuru referansı",
    receipt: "Dekontunuzu yükleyiniz", upload: "Dekontunuzu gönderiniz",
    waiting: "Ödeme bekleniyor", review: "Ödemeniz kontrol ediliyor", correction: "Dekontunuzu düzeltmeniz gerekiyor", confirmed: "Başvurunuz kesin kabul edildi",
    cancelled: "Başvurunuz iptal edildi", qrWaiting: "QR kodunuz ödemeniz onaylandığında açılacak.", qr: "Yemek geçiş QR’ınız", download: "QR kodunuzu indiriniz", refresh: "Durumunuzu yenileyiniz",
    chooseFile: "Geçerli bir dosya seçiniz.", uploaded: "Dekont alındı. Ödemeniz kontrol ediliyor.", activateHelp: "Bu bağlantı e-postanızı doğrular; ikinci bir doğrulama e-postası gönderilmez. Aşağıdaki düğmeye basınız ve ardından şifrenizi belirleyiniz.",
    close: "Kapatınız", loadFailed: "Liste yüklenemedi. Tekrar deneyiniz.", refreshFailedAfterUpload: "İşlem tamamlandı; liste yenilenemedi. Listeyi tekrar yenileyiniz.",
  },
  payments: {
    title: "Dekontlar ve ödemeler", settings: "Ödeme ayarları", settingsHelp: "Dekontu kabul etmek için ayrıca tutar girmeniz gerekmez. IBAN ve son ödeme tarihi yeni ilk kabullere uygulanır.",
    portal: "Katılımcı adresi (https://…/katilimci)", save: "Kaydet", saved: "Ayarlar kaydedildi.", list: "Dekontlar", empty: "İncelenecek dekont yok.",
    view: "İncele", approve: "Dekontu kabul et",
    success: "Dekont kabul edildi; başvuru kesin kabul edildi.", refresh: "Listeyi yenile", previous: "Önceki sayfa", next: "Sonraki sayfa", page: "Sayfa", warning: "Dekontu kabul ettiğinizde başvuru kesin kabul edilir ve QR kodu açılır.",
  },
  meals: { title: "Yemek öğünleri", name: "Öğün adı", opens: "Başlangıç", closes: "Bitiş", add: "Öğün ekle", open: "Geçişi aç", close: "Geçişi kapat", active: "Aktif", inactive: "Kapalı", help: "Aynı anda tek öğün açık olabilir. Yeni öğünü açmadan önce mevcut öğünü kapatın.", saved: "Öğün kaydedildi." },
  mail: {
    subject: "AERO Sirkülasyon Çalıştayı — Başvurunuz onaylandı",
    greeting: "Merhaba",
    acceptanceBefore: "AERO Sirkülasyon Çalıştayı başvurunuz",
    acceptanceAfter: "komitesine kabul edilmiştir.",
    welcome: "Kesin kabul için katılımcı hesabınızı açın, ödeme bilgilerini kontrol edin ve dekontunuzu yükleyin. QR kodunuz ödeme onayından sonra açılacaktır.",
    signature: "AERO Sirkülasyon Çalıştayı Ekibi",
  },
} as const;
