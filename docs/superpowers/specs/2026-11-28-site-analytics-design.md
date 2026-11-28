# Rızaya bağlı dört site ölçümü

Kullanıcı dört ölçümü ve çerez kabul/ret arayüzünü açıkça istedi. Mevcut tasarım,
Next.js ve Supabase korunur. Yeni üçüncü taraf analiz sağlayıcısı yok.

Kök düzende eşit ağırlıklı kabul/ret ve her zaman erişilebilir tercih değiştirme
kontrolü bulunur. Birinci taraf HttpOnly tercih çerezi 180 gün saklanır; sürüm ve
zaman içerir. İzin verilmeden analitik kodu çalışmaz ve olay isteği gönderilmez.
Tercih hatasında analiz kapalı kalır. Ret ve geri alma bütün sekmelere bildirilir.

Yalnızca `/` ölçülür: sayfa açılışları (tekil kişi değil), başvuru bağlantısına
tıklanan sayfa açılışları (tamamlanmış başvuru değil), merkezde 1 saniye görünen
bölümler ve ilk açılış genişliğine göre mobil (<768px)/masaüstü dağılımı.
Her sayfa açılışına yalnızca bellekte rastgele UUID verilir. Aynı açılıştaki
olaylar idempotenttir. Kullanıcı kimliği, URL parametreleri, IP, tam User-Agent,
form içerikleri ve özel ekran hareketleri analitik tablosuna yazılmaz.

Dar olay şeması, boyut sınırı, origin/referer denetimi ve sunucu tarafı rıza
kontrolü uygulanır. Veritabanı tablosu RLS ile kapalıdır; sadece service_role RPC
yazar ve rapor okur. Ziyaretçi analitik verileri son 24 saatle sınırlı raporlanır;
5 dakikalık temizlik ve yeni kayıt sırasında temizlik eski kayıtları kaldırır.
Başvuru/dekontların toplu imhası bu görevde yoktur.

Yönetici panelinde `/panel/analiz` dört ölçümü gösterir. Kurulum eksikliği sessiz
bir sıfır sayacı olarak sunulmaz. Tercih arayüzü analitik altyapısı olmasa da
çalışır; eksik veritabanıyla başarılı kayıt iddia edilmez.

Nihai KVKK kimliği ve mevcut hosting/aktarım eksikleri devam eder. Taslak etiketleri
kaldırılmaz. Kullanıcının talebi ve repo otomatik yayın yönergesiyle özellik yayını,
bu eksiklerin tamamlandığı veya tam KVKK uyumu sağlandığı iddiasını taşımaz.
