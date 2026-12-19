const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const { kimlikDogrula } = require('../middleware/auth');

const router = express.Router();

// 1. GİRİŞ YAPAN KULLANICININ PROFİLİNİ GETİR (GET /api/profil)
router.get('/', kimlikDogrula, async (req, res) => {
  try {
    const { id, rol } = req.kullanici;

    if (rol === 'isveren') {
      const [satirlar] = await db.query(
        'SELECT id, sirket_adi, email, sehir, aciklama, olusturma_tarihi FROM isverenler WHERE id = ?',
        [id]
      );
      if (satirlar.length === 0) {
        return res.status(404).json({ hata: 'İşveren profili bulunamadı.' });
      }
      return res.status(200).json({ rol: 'isveren', profil: satirlar[0] });
    }

    const [satirlar] = await db.query(
      'SELECT id, ad_soyad, email, telefon, ozgecmis_ozeti, olusturma_tarihi FROM adaylar WHERE id = ?',
      [id]
    );
    if (satirlar.length === 0) {
      return res.status(404).json({ hata: 'Aday profili bulunamadı.' });
    }
    return res.status(200).json({ rol: 'aday', profil: satirlar[0] });
  } catch (hata) {
    res.status(500).json({ hata: 'Profil bilgileri alınırken hata oluştu.', detay: hata.message });
  }
});

// 2. PROFİL BİLGİLERİNİ GÜNCELLE (PUT /api/profil)
router.put(
  '/',
  kimlikDogrula,
  [
    body('ad_soyad').optional().trim().notEmpty().withMessage('Ad soyad boş bırakılamaz.'),
    body('sirket_adi').optional().trim().notEmpty().withMessage('Şirket adı boş bırakılamaz.')
  ],
  async (req, res) => {
    const hatalar = validationResult(req);
    if (!hatalar.isEmpty()) {
      return res.status(400).json({ hata: hatalar.array()[0].msg });
    }

    try {
      const { id, rol } = req.kullanici;

      if (rol === 'isveren') {
        const { sirket_adi, sehir, aciklama } = req.body;
        if (!sirket_adi || !sirket_adi.trim()) {
          return res.status(400).json({ hata: 'Şirket adı zorunludur.' });
        }

        await db.query(
          'UPDATE isverenler SET sirket_adi = ?, sehir = ?, aciklama = ? WHERE id = ?',
          [sirket_adi.trim(), sehir || null, aciklama || null, id]
        );

        return res.status(200).json({
          mesaj: 'Şirket profili başarıyla güncellendi.',
          kullanici: { id, sirket_adi: sirket_adi.trim(), email: req.kullanici.email, rol: 'isveren' }
        });
      }

      const { ad_soyad, telefon, ozgecmis_ozeti } = req.body;
      if (!ad_soyad || !ad_soyad.trim()) {
        return res.status(400).json({ hata: 'Ad soyad zorunludur.' });
      }

      await db.query(
        'UPDATE adaylar SET ad_soyad = ?, telefon = ?, ozgecmis_ozeti = ? WHERE id = ?',
        [ad_soyad.trim(), telefon || null, ozgecmis_ozeti || null, id]
      );

      return res.status(200).json({
        mesaj: 'Aday profili başarıyla güncellendi.',
        kullanici: { id, ad_soyad: ad_soyad.trim(), email: req.kullanici.email, rol: 'aday' }
      });
    } catch (hata) {
      res.status(500).json({ hata: 'Profil güncellenirken hata oluştu.', detay: hata.message });
    }
  }
);

module.exports = router;