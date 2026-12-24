const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const db = require('./db');
const authRoutes = require('./routes/auth');
const ilanRoutes = require('./routes/ilanlar');
const basvuruRoutes = require('./routes/basvurular');
const profilRoutes = require('./routes/profil');
const { apiBulunamadi, genelHataYakalayici } = require('./middleware/errorHandler');

const app = express();

// Güvenlik ve temel ara yazılımlar
app.use(helmet());
app.use(cors());
app.use(express.json());

// Frontend dosyalarını doğrudan sunucudan yayınla
app.use(express.static(path.join(__dirname, '../frontend')));

// Giriş/kayıt denemelerini sınırlayan güvenlik kuralı
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { hata: 'Çok fazla deneme yaptınız. Lütfen 15 dakika sonra tekrar deneyin.' }
});

// API Rotaları
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/ilanlar', ilanRoutes);
app.use('/api/basvurular', basvuruRoutes);
app.use('/api/profil', profilRoutes);

// Portal geneli canlı istatistikler
app.get('/api/istatistikler', async (req, res) => {
  try {
    const [
      [aktifIlanSatirlar],
      [isverenSatirlar],
      [adaySatirlar],
      [basvuruSatirlar]
    ] = await Promise.all([
      db.query('SELECT COUNT(*) AS sayi FROM ilanlar WHERE aktif_mi = TRUE'),
      db.query('SELECT COUNT(*) AS sayi FROM isverenler'),
      db.query('SELECT COUNT(*) AS sayi FROM adaylar'),
      db.query('SELECT COUNT(*) AS sayi FROM basvurular')
    ]);

    res.status(200).json({
      aktif_ilan: aktifIlanSatirlar[0].sayi,
      isveren: isverenSatirlar[0].sayi,
      aday: adaySatirlar[0].sayi,
      basvuru: basvuruSatirlar[0].sayi
    });
  } catch (hata) {
    res.status(500).json({
      hata: 'İstatistikler alınırken hata oluştu.',
      detay: hata.message
    });
  }
});

// Sunucu ve veritabanı sağlık testi
app.get('/api/saglik', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS sonuc');
    res.status(200).json({
      durum: 'Basarili',
      mesaj: 'Sunucu ve MySQL veritabani sorunsuz calisiyor!',
      test: rows[0].sonuc
    });
  } catch (hata) {
    res.status(500).json({
      durum: 'Hata',
      mesaj: 'Veritabanina baglanilamadi',
      detay: hata.message
    });
  }
});

// Tanımsız API adresleri için JSON 404
app.use('/api', apiBulunamadi);

// Tanımsız web sayfaları için özel 404.html sayfası
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '../frontend/404.html'));
});

// Genel hata yakalama (her zaman en sonda olmalı)
app.use(genelHataYakalayici);

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Sunucu http://localhost:${PORT} adresinde calisiyor...`);
  });
}

module.exports = app;