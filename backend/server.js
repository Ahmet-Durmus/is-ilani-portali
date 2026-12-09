const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const db = require('./db');

const app = express();

// Güvenlik ve temel ara yazılımlar (middleware)
app.use(helmet());
app.use(cors());
app.use(express.json());

// Sunucu ve veritabanı bağlantısını test etme uç noktası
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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} adresinde calisiyor...`);
});