const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const { kimlikDogrula } = require('../middleware/auth');

const router = express.Router();

// Form verilerinde eksik veya hatalı alan var mı kontrol eder
function dogrulamaHatasiVarMi(req, res) {
  const hatalar = validationResult(req);
  if (!hatalar.isEmpty()) {
    res.status(400).json({ hata: hatalar.array()[0].msg, detaylar: hatalar.array() });
    return true;
  }
  return false;
}

// 1. İŞVEREN KAYIT (POST /api/auth/isveren/kayit)
router.post(
  '/isveren/kayit',
  [
    body('sirket_adi').trim().notEmpty().withMessage('Şirket adı zorunludur.'),
    body('email').isEmail().withMessage('Geçerli bir e-posta adresi giriniz.'),
    body('sifre').isLength({ min: 6 }).withMessage('Şifre en az 6 karakter olmalıdır.')
  ],
  async (req, res) => {
    if (dogrulamaHatasiVarMi(req, res)) return;

    const { sirket_adi, email, sifre, sehir, aciklama } = req.body;

    try {
      const [mevcut] = await db.query('SELECT id FROM isverenler WHERE email = ?', [email]);
      if (mevcut.length > 0) {
        return res.status(409).json({ hata: 'Bu e-posta adresi zaten kayıtlı.' });
      }

      const sifreHash = await bcrypt.hash(sifre, 10);
      const [sonuc] = await db.query(
        'INSERT INTO isverenler (sirket_adi, email, sifre_hash, sehir, aciklama) VALUES (?, ?, ?, ?, ?)',
        [sirket_adi, email, sifreHash, sehir || null, aciklama || null]
      );

      res.status(201).json({
        mesaj: 'İşveren kaydı başarıyla oluşturuldu.',
        isveren_id: sonuc.insertId
      });
    } catch (hata) {
      res.status(500).json({ hata: 'Kayıt sırasında sunucu hatası oluştu.', detay: hata.message });
    }
  }
);

// 2. İŞVEREN GİRİŞ (POST /api/auth/isveren/giris)
router.post(
  '/isveren/giris',
  [
    body('email').isEmail().withMessage('Geçerli bir e-posta adresi giriniz.'),
    body('sifre').notEmpty().withMessage('Şifre zorunludur.')
  ],
  async (req, res) => {
    if (dogrulamaHatasiVarMi(req, res)) return;

    const { email, sifre } = req.body;

    try {
      const [satirlar] = await db.query('SELECT * FROM isverenler WHERE email = ?', [email]);
      if (satirlar.length === 0) {
        return res.status(401).json({ hata: 'E-posta veya şifre hatalı.' });
      }

      const isveren = satirlar[0];
      const sifreDogruMu = await bcrypt.compare(sifre, isveren.sifre_hash);
      if (!sifreDogruMu) {
        return res.status(401).json({ hata: 'E-posta veya şifre hatalı.' });
      }

      const token = jwt.sign(
        { id: isveren.id, email: isveren.email, rol: 'isveren', ad: isveren.sirket_adi },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.status(200).json({
        mesaj: 'Giriş başarılı.',
        token,
        kullanici: {
          id: isveren.id,
          sirket_adi: isveren.sirket_adi,
          email: isveren.email,
          rol: 'isveren'
        }
      });
    } catch (hata) {
      res.status(500).json({ hata: 'Giriş sırasında sunucu hatası oluştu.', detay: hata.message });
    }
  }
);

// 3. ADAY KAYIT (POST /api/auth/aday/kayit)
router.post(
  '/aday/kayit',
  [
    body('ad_soyad').trim().notEmpty().withMessage('Ad soyad zorunludur.'),
    body('email').isEmail().withMessage('Geçerli bir e-posta adresi giriniz.'),
    body('sifre').isLength({ min: 6 }).withMessage('Şifre en az 6 karakter olmalıdır.')
  ],
  async (req, res) => {
    if (dogrulamaHatasiVarMi(req, res)) return;

    const { ad_soyad, email, sifre, telefon, ozgecmis_ozeti } = req.body;

    try {
      const [mevcut] = await db.query('SELECT id FROM adaylar WHERE email = ?', [email]);
      if (mevcut.length > 0) {
        return res.status(409).json({ hata: 'Bu e-posta adresi zaten kayıtlı.' });
      }

      const sifreHash = await bcrypt.hash(sifre, 10);
      const [sonuc] = await db.query(
        'INSERT INTO adaylar (ad_soyad, email, sifre_hash, telefon, ozgecmis_ozeti) VALUES (?, ?, ?, ?, ?)',
        [ad_soyad, email, sifreHash, telefon || null, ozgecmis_ozeti || null]
      );

      res.status(201).json({
        mesaj: 'Aday kaydı başarıyla oluşturuldu.',
        aday_id: sonuc.insertId
      });
    } catch (hata) {
      res.status(500).json({ hata: 'Kayıt sırasında sunucu hatası oluştu.', detay: hata.message });
    }
  }
);

// 4. ADAY GİRİŞ (POST /api/auth/aday/giris)
router.post(
  '/aday/giris',
  [
    body('email').isEmail().withMessage('Geçerli bir e-posta adresi giriniz.'),
    body('sifre').notEmpty().withMessage('Şifre zorunludur.')
  ],
  async (req, res) => {
    if (dogrulamaHatasiVarMi(req, res)) return;

    const { email, sifre } = req.body;

    try {
      const [satirlar] = await db.query('SELECT * FROM adaylar WHERE email = ?', [email]);
      if (satirlar.length === 0) {
        return res.status(401).json({ hata: 'E-posta veya şifre hatalı.' });
      }

      const aday = satirlar[0];
      const sifreDogruMu = await bcrypt.compare(sifre, aday.sifre_hash);
      if (!sifreDogruMu) {
        return res.status(401).json({ hata: 'E-posta veya şifre hatalı.' });
      }

      const token = jwt.sign(
        { id: aday.id, email: aday.email, rol: 'aday', ad: aday.ad_soyad },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.status(200).json({
        mesaj: 'Giriş başarılı.',
        token,
        kullanici: {
          id: aday.id,
          ad_soyad: aday.ad_soyad,
          email: aday.email,
          rol: 'aday'
        }
      });
    } catch (hata) {
      res.status(500).json({ hata: 'Giriş sırasında sunucu hatası oluştu.', detay: hata.message });
    }
  }
);

// 5. OTURUM BİLGİSİNİ GETİR (GET /api/auth/ben)
router.get('/ben', kimlikDogrula, (req, res) => {
  res.status(200).json({ kullanici: req.kullanici });
});

module.exports = router;