# Kariyer Portalı — İş İlanı ve Başvuru Sistemi

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-5.x-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![JWT](https://img.shields.io/badge/Auth-JWT_%2B_bcrypt-FB015B?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Security](https://img.shields.io/badge/Security-Helmet_%2B_RateLimit-2563EB?style=for-the-badge)
![Jest](https://img.shields.io/badge/Tests-16_Passed-C21325?style=for-the-badge&logo=jest&logoColor=white)

> **BMB315 Web Programlama — Dönem Ödevi**  
> **Öğrenci:** Ahmet Durmuş (`1240606012`)  
> **Bölüm:** Tekirdağ Namık Kemal Üniversitesi — Çorlu Mühendislik Fakültesi, Bilgisayar Mühendisliği  
> **Atanan Ek Özellik:** `Helmet` ve `express-rate-limit` ile güvenlik sertleştirme ve giriş denemesi sınırı

---

## İçindekiler
1. [Proje Hakkında](#proje-hakkında)
2. [Özellikler](#özellikler)
3. [Atanan Ek Özellik: Güvenlik Sertleştirme ve Giriş Sınırı](#atanan-ek-özellik-güvenlik-sertleştirme-ve-giriş-sınırı)
4. [Kullanılan Teknolojiler](#kullanılan-teknolojiler)
5. [Veritabanı Mimarisi ve İlişkiler](#veritabanı-mimarisi-ve-ilişkiler)
6. [Proje Dizin Yapısı](#proje-dizin-yapısı)
7. [Kurulum ve Çalıştırma](#kurulum-ve-çalıştırma)
8. [Hazır Demo Kullanıcıları](#hazır-demo-kullanıcıları)
9. [REST API Dokümantasyonu](#rest-api-dokümantasyonu)
10. [Otomatik Testler](#otomatik-testler)
11. [Ekran Görüntüleri](#ekran-görüntüleri)
12. [Yapay Zekâ Araçları Kullanım Beyanı](#yapay-zekâ-araçları-kullanım-beyanı)

---

## Proje Hakkında

**Kariyer Portalı**, iş arayan adaylar ile personel arayan şirketleri tek bir platformda buluşturan, sıfırdan geliştirilmiş tam yığın (full-stack) bir iş ilanı ve başvuru yönetimi uygulamasıdır.

Ön yüzde hiçbir dış kütüphane kullanılmadan saf **HTML5, CSS3 ve Vanilla JavaScript (`Fetch API`)** ile duyarlı (responsive) bir arayüz tasarlanmış; arka yüzde ise **Node.js, Express.js ve MySQL** kullanılarak katmanlı, güvenli ve test edilebilir bir REST API mimarisi kurulmuştur.

---

## Özellikler

### Genel ve Kullanıcı Deneyimi
* **Çoklu Ekran Mimarisi (8 Sayfa):** Ana sayfa, ilan detayı, giriş, kayıt, aday paneli, işveren paneli, profil düzenleme ve özel `404` sayfası.
* **Canlı Portal İstatistikleri:** Ana sayfada aktif ilan, kayıtlı şirket, kayıtlı aday ve toplam başvuru sayıları veritabanından anlık olarak çekilir.
* **Gelişmiş Arama, Filtreleme, Sıralama ve Sayfalama:** Anahtar kelime, şehir ve çalışma tipine (`Tam Zamanlı`, `Yarı Zamanlı`, `Uzaktan`, `Hibrit`, `Staj`) göre filtreleme; tarih ve başlığa (A-Z / Z-A) göre sıralama ve sunucu taraflı sayfalama (`LIMIT` / `OFFSET`).
* **Merkezi Hata Yönetimi:** Tanımsız `/api/*` istekleri için standart JSON `404` yanıtı, tanımsız web adresleri için özel `404.html` ekranı ve hatalı JSON gövdelerini yakalayan genel hata ara yazılımı.

### Aday Rolü (`aday`)
* Aktif ilanları inceleme, detay sayfasında şirket bilgilerini görme ve ön yazı ekleyerek başvurma.
* Aynı ilana mükerrer başvurunun hem veritabanı hem API seviyesinde engellenmesi.
* **Başvurularım Paneli:** Yapılan başvuruları ve güncel değerlendirme durumlarını (`Beklemede`, `İnceleniyor`, `Kabul`, `Red`) takip etme ve bekleyen başvuruyu geri çekebilme.
* **Profil Yönetimi:** Ad soyad, telefon numarası ve özgeçmiş özetini güncelleme.

### İşveren Rolü (`isveren`)
* **İşveren Paneli:** Yeni iş ilanı yayınlama, mevcut ilanları düzenleme, ilanı aktif/pasif durumuna alma veya kalıcı olarak silme.
* **Başvuru Yönetimi:** Kendi ilanlarına başvuran adayların bilgilerini, özgeçmiş özetlerini ve ön yazılarını görüntüleyip başvuru durumunu anında güncelleme.
* **Şirket Profili:** Şirket adı, şehir ve kurumsal açıklamayı güncelleme.

---

## Atanan Ek Özellik: Güvenlik Sertleştirme ve Giriş Sınırı

Projede atanan ek özellik kapsamında uygulama katmanı güvenlik önlemleri aşağıdaki şekilde yapılandırılmıştır:

1. **HTTP Güvenlik Başlıkları (`helmet`):**
   * `backend/server.js` içerisinde tüm isteklere uygulanan `helmet()` ara yazılımı ile HTTP yanıt başlıkları sertleştirilmiştir.
   * `X-Powered-By` başlığı gizlenerek sunucu teknolojisi bilgisi saklanır; Clickjacking (`X-Frame-Options`), MIME-type sniffing (`X-Content-Type-Options`) ve temel XSS/içerik enjeksiyonu risklerine karşı koruyucu başlıklar otomatik eklenir.
2. **Giriş ve Kayıt Denemesi Sınırı (`express-rate-limit`):**
   * Kaba kuvvet (brute-force) parola denemelerini ve otomatik hesap oluşturma saldırılarını engellemek amacıyla `/api/auth` altındaki tüm kayıt ve giriş uç noktalarına hız sınırlayıcı (`authLimiter`) uygulanmıştır.
   * **Kural:** Aynı IP adresinden **15 dakikalık pencere içinde en fazla 30 istek** kabul edilir. Sınır aşıldığında sunucu **`429 Too Many Requests`** durum kodu ve açıklayıcı JSON hata mesajı döndürür.
3. **Diğer Temel Güvenlik Katmanları:**
   * **SQL Injection Koruması:** Tüm MySQL sorgularında `mysql2/promise` parametreli sorguları (`?`) ve sabit sıralama beyaz listesi (`switch`) kullanılmıştır.
   * **Parola Güvenliği ve Yetkilendirme:** Parolalar `bcryptjs` ile hash'lenerek saklanır; oturumlar JWT (`jsonwebtoken`) ile doğrulanır ve `rolKontrol` ara yazılımı ile yetkisiz rol erişimleri (`401` / `403`) engellenir.
   * **Girdi Doğrulama & XSS Koruması:** Sunucu tarafında `express-validator` kuralları, ön yüzde ise DOM tabanlı çıktı temizleme (`textContent` / `metinTemizle`) uygulanmıştır.

---

## Kullanılan Teknolojiler

| Katman | Teknoloji / Kütüphane | Kullanım Amacı |
| :--- | :--- | :--- |
| **Ön Yüz (Frontend)** | HTML5, CSS3, Vanilla JS (`Fetch API`) | Semantik sayfalar, duyarlı tasarım, asenkron API iletişimi |
| **Arka Yüz (Backend)** | Node.js, Express.js | RESTful API sunucusu ve statik dosya yayını |
| **Veritabanı** | MySQL (`mysql2/promise`) | İlişkisel veri depolama ve bağlantı havuzu (pool) |
| **Kimlik & Güvenlik** | `jsonwebtoken`, `bcryptjs`, `helmet`, `express-rate-limit`, `express-validator`, `cors`, `dotenv` | JWT oturum, şifreleme, güvenlik başlıkları, brute-force koruması ve girdi doğrulama |
| **Test** | Jest, Supertest | Uçtan uca otomatik API ve güvenlik doğrulama testleri |

---

## Veritabanı Mimarisi ve İlişkiler

Veritabanı 4 ana varlık tablosu ve aralarındaki yabancı anahtar (Foreign Key) ilişkileri üzerine kurulmuştur:

```text
+---------------+          +------------------+          +---------------+
|  isverenler   | 1      N |     ilanlar      | 1      N |  basvurular   |
+---------------+--------->+------------------+--------->+---------------+
| PK id         |          | PK id            |          | PK id         |
|    sirket_adi |          | FK isveren_id    |          | FK ilan_id    |
|    email (UQ) |          |    baslik        |          | FK aday_id    |
|    sifre_hash |          |    aciklama      |          |    on_yazi    |
|    sehir      |          |    sehir         |          |    durum      |
|    aciklama   |          |    calisma_tipi  |          |    tarih      |
+---------------+          |    maas_araligi  |          +---------------+
                           |    aktif_mi      |                  ^
                           +------------------+                  | N
                                                                 |
                                                         +---------------+
                                                         |    adaylar    |
                                                         +---------------+
                                                         | PK id         | 1
                                                         |    ad_soyad   |
                                                         |    email (UQ) |
                                                         |    sifre_hash |
                                                         |    telefon    |
                                                         |    ozgecmis   |
                                                         +---------------+
```

* **`ilanlar.isveren_id` → `isverenler.id`:** Bir işveren birden fazla ilan yayınlayabilir (`ON DELETE CASCADE`).
* **`basvurular.ilan_id` → `ilanlar.id`:** Bir ilana birden fazla aday başvurabilir (`ON DELETE CASCADE`).
* **`basvurular.aday_id` → `adaylar.id`:** Bir aday birden fazla ilana başvurabilir; `(ilan_id, aday_id)` kısıtı ile aynı ilana mükerrer başvuru engellenir.

---

## Proje Dizin Yapısı

```text
is-ilani-portali/
├── backend/
│   ├── middleware/
│   │   ├── auth.js               # JWT kimlik doğrulama ve rol kontrolü
│   │   └── errorHandler.js       # API 404 ve merkezi hata yakalayıcı
│   ├── routes/
│   │   ├── auth.js               # Aday & işveren kayıt/giriş uç noktaları
│   │   ├── ilanlar.js            # İlan CRUD, filtreleme, sıralama ve sayfalama
│   │   ├── basvurular.js         # Başvuru oluşturma, listeleme, durum güncelleme
│   │   └── profil.js             # Oturum açan kullanıcı profil yönetimi
│   ├── tests/
│   │   └── api.test.js           # 16 senaryoluk Jest + Supertest otomatik test paketi
│   ├── db.js                     # MySQL bağlantı havuzu
│   ├── seed.js                   # Örnek verileri veritabanına yükleyen betik
│   ├── server.js                 # Ana Express uygulaması (Helmet & Rate Limit dahil)
│   └── package.json              # Bağımlılıklar ve npm betikleri (start, seed, test)
├── database/                     # MySQL veritabanı şema ve tablo kurulum betiği (.sql)
├── frontend/
│   ├── index.html                # Ana sayfa, istatistik bandı, arama/filtre/sayfalama
│   ├── ilan-detay.html           # İlan detayı ve başvuru formu
│   ├── giris.html                # Aday / İşveren giriş ekranı
│   ├── kayit.html                # Aday / İşveren kayıt ekranı
│   ├── aday-panel.html           # Aday başvuru takip paneli
│   ├── isveren-panel.html        # İşveren ilan ve başvuru yönetim paneli
│   ├── profil.html               # Profil güncelleme sayfası
│   ├── 404.html                  # Özel 404 hata sayfası
│   ├── style.css                 # Responsive uygulama stilleri
│   └── *.js                      # Sayfa bazlı Vanilla JS betikleri
├── screenshots/                  # Uygulama ekran görüntüleri
├── .gitignore                    # node_modules, .env ve geçici dosya hariç tutma kuralları
└── README.md                     # Proje dokümantasyonu
```

---

## Kurulum ve Çalıştırma

### Ön Gereksinimler
* **Node.js** (v18 veya üzeri)
* **MySQL** (veya XAMPP üzerinden MySQL servisi)

### 1. Bağımlılıkları Yükleyin
Proje ana klasöründen `backend` dizinine geçip gerekli paketleri kurun:
```bash
cd backend
npm install
```

### 2. Ortam Değişkenlerini (`.env`) Oluşturun
`backend/` klasörü içine `.env` adında bir dosya oluşturup kendi yerel MySQL bilgilerinizi girin:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=is_ilani_portali
JWT_SECRET=buraya_guclu_bir_gizli_anahtar_yazin
```

### 3. Veritabanı Şemasını İçe Aktarın ve Örnek Verileri Yükleyin
1. MySQL servisini başlatın.
2. `database/` klasöründeki `.sql` şema dosyasını phpMyAdmin veya MySQL istemcisi üzerinden çalıştırarak `is_ilani_portali` veritabanını ve tablolarını oluşturun.
3. Hazır şirket, aday, ilan ve başvuru kayıtlarını tek komutla yükleyin:
```bash
npm run seed
```

### 4. Uygulamayı Başlatın
```bash
npm start
```
Sunucu başlatıldığında tarayıcınızdan **`http://localhost:3000`** adresine giderek uygulamayı kullanabilirsiniz.

---

## Hazır Demo Kullanıcıları

`npm run seed` komutu çalıştırıldığında aşağıdaki örnek hesaplar otomatik oluşturulur (tüm hesapların parolası **`123456`**):

| Hesap Türü (Rol) | E-posta | Parola |
| :--- | :--- | :--- |
| **Aday** | `ali@ornek.com` | `123456` |
| **Aday** | `zeynep@ornek.com` | `123456` |
| **İşveren** | `ik@tekno.com` | `123456` |
| **İşveren** | `kariyer@anadolusistem.com` | `123456` |
| **İşveren** | `hr@marmaradijital.com` | `123456` |

---

## REST API Dokümantasyonu

### Sistem ve İstatistik
| Metod | Uç Nokta | Yetki | Durum Kodları | Açıklama |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/saglik` | Herkes | `200`, `500` | Sunucu ve MySQL bağlantı kontrolü |
| `GET` | `/api/istatistikler` | Herkes | `200`, `500` | Canlı aktif ilan, şirket, aday ve başvuru sayıları |

### Kimlik Doğrulama (`express-rate-limit` ile korumalı)
| Metod | Uç Nokta | Yetki | Durum Kodları | Açıklama |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/aday/kayit` | Herkes | `201`, `400`, `409`, `429` | Yeni aday hesabı oluşturur |
| `POST` | `/api/auth/aday/giris` | Herkes | `200`, `400`, `401`, `429` | Aday girişi yapar ve JWT döndürür |
| `POST` | `/api/auth/isveren/kayit` | Herkes | `201`, `400`, `409`, `429` | Yeni işveren hesabı oluşturur |
| `POST` | `/api/auth/isveren/giris` | Herkes | `200`, `400`, `401`, `429` | İşveren girişi yapar ve JWT döndürür |

### İş İlanları
| Metod | Uç Nokta | Yetki | Durum Kodları | Açıklama |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/ilanlar` | Herkes | `200` | Filtreleme (`arama`, `sehir`, `calisma_tipi`), sıralama (`siralama`) ve sayfalama (`sayfa`, `limit`) |
| `GET` | `/api/ilanlar/:id` | Herkes | `200`, `404` | Seçili ilanın detay ve şirket bilgilerini getirir |
| `GET` | `/api/ilanlar/isveren/benim` | `isveren` | `200`, `401`, `403` | İşverenin kendi ilanlarını ve başvuru sayılarını listeler |
| `POST` | `/api/ilanlar` | `isveren` | `201`, `400`, `401`, `403` | Yeni iş ilanı oluşturur |
| `PUT` | `/api/ilanlar/:id` | `isveren` | `200`, `400`, `401`, `403`, `404` | Yalnızca kendi ilanını günceller |
| `DELETE` | `/api/ilanlar/:id` | `isveren` | `200`, `401`, `403`, `404` | Yalnızca kendi ilanını siler |

### Başvurular ve Profil
| Metod | Uç Nokta | Yetki | Durum Kodları | Açıklama |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/basvurular` | `aday` | `201`, `400`, `401`, `403`, `409` | İlana başvuru yapar (mükerrer başvuru engelli) |
| `GET` | `/api/basvurular/aday/benim` | `aday` | `200`, `401`, `403` | Adayın yaptığı tüm başvuruları listeler |
| `DELETE` | `/api/basvurular/:id` | `aday` | `200`, `401`, `403`, `404` | Adayın kendi başvurusunu geri çekmesini sağlar |
| `GET` | `/api/basvurular/ilan/:ilanId` | `isveren` | `200`, `401`, `403`, `404` | İşverenin seçili ilanına gelen başvuruları listeler |
| `PATCH` | `/api/basvurular/:id/durum` | `isveren` | `200`, `400`, `401`, `403`, `404` | Başvuru durumunu (`Beklemede`, `İnceleniyor`, `Kabul`, `Red`) günceller |
| `GET` | `/api/profil` | Giriş Yapan | `200`, `401`, `404` | Giriş yapan aday veya işverenin profilini getirir |
| `PUT` | `/api/profil` | Giriş Yapan | `200`, `400`, `401` | Giriş yapan kullanıcının profil bilgilerini günceller |

---

## Otomatik Testler

Projede **Jest** ve **Supertest** kullanılarak yazılmış **16 adet otomatik entegrasyon ve güvenlik testi** (`backend/tests/api.test.js`) yer almaktadır. Testler her çalıştırmada zaman damgalı geçici hesaplar oluşturur, tüm akışı doğrular ve bitişte (`afterAll`) kendi test verilerini veritabanından otomatik temizler.

Test edilen başlıca senaryolar:
* Sunucu sağlık kontrolü, canlı istatistikler ve tanımsız API `404` doğrulaması.
* İlan listeleme, alfabetik sıralama, sayfalama limiti ve olmayan ilan `404` kontrolü.
* JWT token olmadan korumalı uç noktalara erişim engeli (`401`) ve aday rolüyle ilan açma engeli (`403`).
* Uçtan uca işveren kaydı → girişi → ilan oluşturma → güncelleme → aday başvurusu → mükerrer başvuru engeli → profil okuma → ilan silme akışı.

MySQL servisi çalışırken `backend/` dizininde aşağıdaki komutla çalıştırılır:
```bash
npm test
```

---

## Ekran Görüntüleri

### 1. Ana Sayfa, Canlı İstatistikler, Arama ve Sayfalama
![Ana Sayfa](screenshots/01-anasayfa.png)

### 2. İlan Detay ve Başvuru Ekranı
![İlan Detay](screenshots/02-ilan-detay.png)

### 3. İşveren Yönetim Paneli (İlan & Başvuru Yönetimi)
![İşveren Paneli](screenshots/03-isveren-paneli.png)

### 4. Aday Paneli / Profil Yönetimi
![Aday Paneli](screenshots/04-aday-paneli.png)

### 5. Otomatik API Test Sonuçları (`npm test` — 16/16 Başarılı)
![Test Sonuçları](screenshots/05-test-sonuclari.png)

---

## Yapay Zekâ Araçları Kullanım Beyanı

Bu projenin geliştirme sürecinde **Google Gemini** yapay zekâ asistanından aşağıdaki konularda rehberlik ve destek alınmıştır:
* Proje mimarisinin katmanlı şekilde planlanması ve Git commit akışının düzenli parçalara bölünmesi.
* Express.js güvenlik ara yazılımlarının (`helmet`, `express-rate-limit`, `express-validator`) ve JWT yetkilendirme yapısının kurgulanması.
* Vanilla JS arayüz bileşenlerinin (sayfalama, sıralama, profil ve panel ekranları) geliştirilmesi ve hata ayıklama süreçleri.
* `Jest` + `Supertest` otomatik API test senaryolarının ve bu `README.md` dokümantasyonunun yapılandırılması.

Üretilen tüm kodlar yerel ortamda çalıştırılarak test edilmiş, tarayıcı ve otomatik test paketi üzerinden doğrulandıktan sonra projeye dahil edilmiştir.