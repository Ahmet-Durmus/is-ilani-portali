# Kariyer Portalı — İş İlanı ve Başvuru Sistemi

Node.js, Express, MySQL ve Vanilla JavaScript ile geliştirilmiş tam yığın (full-stack) iş ilanı yayınlama ve başvuru takip portalı. Adaylar güncel ilanları filtreleyip başvuru yapabilir ve süreçlerini takip edebilir; işverenler ise şirket profillerini yönetip ilan yayınlayabilir ve gelen başvuruları değerlendirebilir.

## Özellikler

### Genel ve Güvenlik
* **JWT Tabanlı Kimlik Doğrulama:** Aday ve işveren rolleri için ayrı kayıt/giriş akışı ve rol bazlı yetkilendirme (`middleware/auth.js`).
* **Şifre Güvenliği ve API Koruması:** `bcryptjs` ile parola özetleme, `helmet` güvenlik başlıkları, `express-validator` ile girdi doğrulama ve kimlik doğrulama uç noktalarında `express-rate-limit` koruması.
* **Merkezi Hata Yönetimi:** Tanımsız API adresleri için standart JSON `404` yanıtı, web sayfaları için özel `404.html` yönlendirmesi ve bozuk JSON koruması.
* **Canlı İstatistikler, Arama, Sıralama ve Sayfalama:** Ana sayfada veritabanından anlık çekilen portal istatistikleri; anahtar kelime, şehir, çalışma tipi filtresi, A-Z / tarih sıralaması ve sayfalama.

### Aday Özellikleri
* Aktif iş ilanlarını inceleme, filtreleme ve detay sayfasından ön yazı ile başvurma.
* Aynı ilana mükerrer başvurunun veritabanı ve API seviyesinde engellenmesi.
* **Başvurularım Paneli:** Yapılan başvuruların güncel durumunu (`Beklemede`, `İnceleniyor`, `Kabul`, `Red`) takip etme.
* **Profil Yönetimi:** Ad soyad, telefon ve özgeçmiş özetini güncelleme.

### İşveren Özellikleri
* **İşveren Paneli:** Yeni ilan oluşturma, mevcut ilanları düzenleme, aktif/pasif yapma veya silme.
* **Başvuru Değerlendirme:** Her ilana gelen aday başvurularını, özgeçmiş özetlerini ve ön yazılarını görüntüleyip başvuru durumunu anında güncelleme.
* **Şirket Profili:** Şirket adı, şehir ve şirket açıklamasını güncelleme.

---

## Kullanılan Teknolojiler

| Katman | Teknolojiler |
| :--- | :--- |
| **Backend** | Node.js, Express.js, MySQL (`mysql2/promise`) |
| **Güvenlik & Doğrulama** | JSON Web Token (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-validator`, `express-rate-limit` |
| **Frontend** | HTML5, CSS3 (Responsive Grid/Flexbox), Vanilla JavaScript (`Fetch API`) |
| **Test** | Jest, Supertest |

---

## Proje Dizin Yapısı

```text
is-ilani-portali/
├── backend/
│   ├── middleware/
│   │   ├── auth.js             # JWT doğrulama ve rol kontrolü
│   │   └── errorHandler.js     # API 404 ve merkezi hata yakalama
│   ├── routes/
│   │   ├── auth.js             # Aday & işveren kayıt/giriş rotaları
│   │   ├── ilanlar.js          # İlan CRUD, filtreleme, sıralama, sayfalama
│   │   ├── basvurular.js       # Başvuru oluşturma ve durum güncelleme
│   │   └── profil.js           # Kullanıcı profil görüntüleme/güncelleme
│   ├── tests/
│   │   └── api.test.js         # Jest & Supertest otomatik API testleri
│   ├── db.js                   # MySQL bağlantı havuzu
│   ├── seed.js                 # Örnek veri yükleyici
│   ├── server.js               # Ana Express sunucusu
│   └── package.json
├── frontend/
│   ├── index.html              # Ana sayfa, istatistikler, filtreleme ve sayfalama
│   ├── ilan-detay.html         # İlan detayı ve başvuru formu
│   ├── giris.html              # Giriş sayfası
│   ├── kayit.html              # Kayıt sayfası
│   ├── aday-panel.html         # Aday başvuru takip ekranı
│   ├── isveren-panel.html      # İşveren ilan ve başvuru yönetim paneli
│   ├── profil.html             # Profil düzenleme sayfası
│   ├── 404.html                # Özel sayfa bulunamadı ekranı
│   ├── style.css               # Tüm uygulama stilleri
│   └── *.js                    # Sayfa bazlı frontend betikleri
└── README.md
```

---

## Kurulum ve Çalıştırma

### Gereksinimler
* [Node.js](https://nodejs.org/) (v18 veya üzeri önerilir)
* [MySQL](https://www.mysql.com/) (veya XAMPP üzerinden MySQL servisi)

### 1. Projeyi İndirin ve Bağımlılıkları Yükleyin
```bash
git clone [https://github.com/Ahmet-Durmus/is-ilani-portali.git](https://github.com/Ahmet-Durmus/is-ilani-portali.git)
cd is-ilani-portali/backend
npm install
```

### 2. Ortam Değişkenlerini (`.env`) Ayarlayın
`backend/` klasörü içine `.env` adında bir dosya oluşturup kendi MySQL ayarlarınıza göre doldurun:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=is_ilani_portali
JWT_SECRET=guclu_gizli_bir_anahtar_belirleyin
```

### 3. Veritabanını Hazırlayın ve Örnek Verileri Yükleyin
1. MySQL servisini başlatın ve `.env` dosyasında belirttiğiniz veritabanını (`is_ilani_portali`) tablolarıyla (`isverenler`, `adaylar`, `ilanlar`, `basvurular`) oluşturun.
2. Örnek şirket, aday, ilan ve başvuru verilerini tek komutla yükleyin:
```bash
npm run seed
```

### 4. Uygulamayı Başlatın
```bash
npm start
```
Sunucu başlatıldıktan sonra tarayıcınızdan **`http://localhost:3000`** adresine giderek uygulamayı kullanabilirsiniz.

---

## Hazır Demo Hesapları

`npm run seed` komutu çalıştırıldığında aşağıdaki örnek hesaplar otomatik oluşturulur (tümünün şifresi **`123456`**):

| Rol | E-posta | Şifre |
| :--- | :--- | :--- |
| **Aday** | `ali@ornek.com` | `123456` |
| **Aday** | `zeynep@ornek.com` | `123456` |
| **İşveren** | `ik@tekno.com` | `123456` |
| **İşveren** | `kariyer@anadolusistem.com` | `123456` |
| **İşveren** | `hr@marmaradijital.com` | `123456` |

---

## Temel API Uç Noktaları

| Metod | Uç Nokta | Yetki | Açıklama |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/saglik` | Herkes | Sunucu ve MySQL bağlantı kontrolü |
| `GET` | `/api/istatistikler` | Herkes | Aktif ilan, şirket, aday ve başvuru sayıları |
| `POST` | `/api/auth/aday/kayit` | Herkes | Yeni aday kaydı |
| `POST` | `/api/auth/aday/giris` | Herkes | Aday girişi (JWT döner) |
| `POST` | `/api/auth/isveren/kayit` | Herkes | Yeni işveren kaydı |
| `POST` | `/api/auth/isveren/giris` | Herkes | İşveren girişi (JWT döner) |
| `GET` | `/api/ilanlar` | Herkes | İlan listeleme (`arama`, `sehir`, `calisma_tipi`, `siralama`, `sayfa`, `limit`) |
| `GET` | `/api/ilanlar/:id` | Herkes | Tek ilanın detaylı bilgisi |
| `GET` | `/api/ilanlar/isveren/benim` | İşveren | İşverenin kendi ilanları ve başvuru sayıları |
| `POST` | `/api/ilanlar` | İşveren | Yeni iş ilanı yayınlama |
| `PUT` | `/api/ilanlar/:id` | İşveren | İlan düzenleme / aktif-pasif yapma |
| `DELETE` | `/api/ilanlar/:id` | İşveren | İlan silme |
| `POST` | `/api/basvurular` | Aday | İlana başvuru yapma |
| `GET` | `/api/basvurular/ilan/:ilanId` | İşveren | Seçili ilana gelen başvuruları listeleme |
| `PATCH` | `/api/basvurular/:id/durum` | İşveren | Başvuru durumunu güncelleme |
| `GET` | `/api/profil` | Giriş Yapan | Kendi profil bilgilerini getirme |
| `PUT` | `/api/profil` | Giriş Yapan | Kendi profil bilgilerini güncelleme |

---

## Otomatik Testler

Projedeki kritik API akışları (sağlık kontrolü, istatistikler, filtreleme/sayfalama, yetkisiz erişim engeli, uçtan uca işveren-aday ilan ve başvuru senaryosu) **Jest** ve **Supertest** ile otomatik test edilir. Testler geçici kullanıcılarla çalışır ve tamamlandığında kendi kayıtlarını veritabanından temizler.

MySQL servisi çalışırken `backend/` klasöründe aşağıdaki komutu çalıştırın:

```bash
npm test
```