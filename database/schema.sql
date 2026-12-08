-- Veritabanını oluştur ve seç
CREATE DATABASE IF NOT EXISTS is_ilani_portali
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE is_ilani_portali;

-- 1. İşverenler Tablosu
CREATE TABLE IF NOT EXISTS isverenler (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sirket_adi VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  sifre_hash VARCHAR(255) NOT NULL,
  sehir VARCHAR(100),
  aciklama TEXT,
  olusturma_tarihi TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Adaylar Tablosu
CREATE TABLE IF NOT EXISTS adaylar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ad_soyad VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  sifre_hash VARCHAR(255) NOT NULL,
  telefon VARCHAR(20),
  ozgecmis_ozeti TEXT,
  olusturma_tarihi TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. İlanlar Tablosu (İşveren ile ilişkili)
CREATE TABLE IF NOT EXISTS ilanlar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  isveren_id INT NOT NULL,
  baslik VARCHAR(200) NOT NULL,
  aciklama TEXT NOT NULL,
  sehir VARCHAR(100) NOT NULL,
  calisma_tipi ENUM('Tam Zamanlı', 'Yarı Zamanlı', 'Uzaktan', 'Hibrit', 'Staj') DEFAULT 'Tam Zamanlı',
  maas_araligi VARCHAR(100),
  aktif_mi BOOLEAN DEFAULT TRUE,
  olusturma_tarihi TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (isveren_id) REFERENCES isverenler(id) ON DELETE CASCADE
);

-- 4. Başvurular Tablosu (İlan ve Aday ile ilişkili)
CREATE TABLE IF NOT EXISTS basvurular (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ilan_id INT NOT NULL,
  aday_id INT NOT NULL,
  on_yazi TEXT,
  durum ENUM('Beklemede', 'İnceleniyor', 'Kabul', 'Red') DEFAULT 'Beklemede',
  basvuru_tarihi TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ilan_id) REFERENCES ilanlar(id) ON DELETE CASCADE,
  FOREIGN KEY (aday_id) REFERENCES adaylar(id) ON DELETE CASCADE,
  UNIQUE KEY tekil_basvuru (ilan_id, aday_id)
);