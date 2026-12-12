const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const { kimlikDogrula, rolKontrol } = require('../middleware/auth');

const router = express.Router();

const GECERLI_DURUMLAR = ['Beklemede', 'İnceleniyor', 'Kabul', 'Red'];

function dogrulamaHatasiVarMi(req, res) {
  const hatalar = validationResult(req);
  if (!hatalar.isEmpty()) {
    res.status(400).json({ hata: hatalar.array()[0].msg, detaylar: hatalar.array() });
    return true;
  }
  return false;
}

// 1. İLANA BAŞVUR (POST /api/basvurular) - Sadece Aday
router.post(
  '/',
  kimlikDogrula,
  rolKontrol('aday'),
  [
    body('ilan_id').isInt({ min: 1 }).withMessage('Geçerli bir ilan ID giriniz.'),
    body('on_yazi').optional().trim()
  ],
  async (req, res) => {
    if (dogrulamaHatasiVarMi(req, res)) return;

    const { ilan_id, on_yazi } = req.body;

    try {
      // İlan var mı ve aktif mi kontrol et
      const [ilanlar] = await db.query(
        'SELECT id, aktif_mi FROM ilanlar WHERE id = ?',
        [ilan_id]
      );

      if (ilanlar.length === 0) {
        return res.status(404).json({ hata: 'Başvurmak istediğiniz ilan bulunamadı.' });
      }
      if (!ilanlar[0].aktif_mi) {
        return res.status(400).json({ hata: 'Bu ilan artık başvuruya kapalıdır.' });
      }

      const [sonuc] = await db.query(
        'INSERT INTO basvurular (ilan_id, aday_id, on_yazi) VALUES (?, ?, ?)',
        [ilan_id, req.kullanici.id, on_yazi || null]
      );

      res.status(201).json({
        mesaj: 'Başvurunuz başarıyla alındı.',
        basvuru_id: sonuc.insertId
      });
    } catch (hata) {
      // schema.sql içindeki UNIQUE KEY tekil_basvuru kuralına takılırsa
      if (hata.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ hata: 'Bu ilana zaten başvurdunuz.' });
      }
      res.status(500).json({ hata: 'Başvuru sırasında hata oluştu.', detay: hata.message });
    }
  }
);

// 2. ADAYIN KENDİ BAŞVURULARINI LİSTELE (GET /api/basvurular/aday/benim) - Sadece Aday
router.get('/aday/benim', kimlikDogrula, rolKontrol('aday'), async (req, res) => {
  try {
    const [basvurular] = await db.query(
      `
      SELECT b.id, b.ilan_id, b.on_yazi, b.durum, b.basvuru_tarihi,
             i.baslik AS ilan_basligi, i.sehir, i.calisma_tipi, i.maas_araligi,
             isv.sirket_adi
      FROM basvurular b
      JOIN ilanlar i ON b.ilan_id = i.id
      JOIN isverenler isv ON i.isveren_id = isv.id
      WHERE b.aday_id = ?
      ORDER BY b.basvuru_tarihi DESC
      `,
      [req.kullanici.id]
    );

    res.status(200).json({ adet: basvurular.length, basvurular });
  } catch (hata) {
    res.status(500).json({ hata: 'Başvurularınız getirilirken hata oluştu.', detay: hata.message });
  }
});

// 3. BAŞVURUYU GERİ ÇEK / SİL (DELETE /api/basvurular/:id) - Sadece Aday
router.delete('/:id', kimlikDogrula, rolKontrol('aday'), async (req, res) => {
  try {
    const [sonuc] = await db.query(
      'DELETE FROM basvurular WHERE id = ? AND aday_id = ?',
      [req.params.id, req.kullanici.id]
    );

    if (sonuc.affectedRows === 0) {
      return res.status(404).json({ hata: 'Başvuru bulunamadı veya silme yetkiniz yok.' });
    }

    res.status(200).json({ mesaj: 'Başvurunuz başarıyla geri çekildi.' });
  } catch (hata) {
    res.status(500).json({ hata: 'Başvuru silinirken hata oluştu.', detay: hata.message });
  }
});

// 4. BELİRLİ BİR İLANA GELEN BAŞVURULAR (GET /api/basvurular/ilan/:ilan_id) - Sadece İlan Sahibi İşveren
router.get('/ilan/:ilan_id', kimlikDogrula, rolKontrol('isveren'), async (req, res) => {
  try {
    // Önce bu ilan gerçekten giriş yapan işverene mi ait kontrol et
    const [ilan] = await db.query(
      'SELECT id, baslik FROM ilanlar WHERE id = ? AND isveren_id = ?',
      [req.params.ilan_id, req.kullanici.id]
    );

    if (ilan.length === 0) {
      return res.status(404).json({ hata: 'İlan bulunamadı veya başvurularını görme yetkiniz yok.' });
    }

    const [basvurular] = await db.query(
      `
      SELECT b.id, b.on_yazi, b.durum, b.basvuru_tarihi,
             a.id AS aday_id, a.ad_soyad, a.email, a.telefon, a.ozgecmis_ozeti
      FROM basvurular b
      JOIN adaylar a ON b.aday_id = a.id
      WHERE b.ilan_id = ?
      ORDER BY b.basvuru_tarihi DESC
      `,
      [req.params.ilan_id]
    );

    res.status(200).json({
      ilan_basligi: ilan[0].baslik,
      adet: basvurular.length,
      basvurular
    });
  } catch (hata) {
    res.status(500).json({ hata: 'Başvurular listelenirken hata oluştu.', detay: hata.message });
  }
});

// 5. BAŞVURU DURUMUNU GÜNCELLE (PATCH /api/basvurular/:id/durum) - Sadece İlan Sahibi İşveren
router.patch(
  '/:id/durum',
  kimlikDogrula,
  rolKontrol('isveren'),
  [
    body('durum')
      .isIn(GECERLI_DURUMLAR)
      .withMessage('Durum sadece Beklemede, İnceleniyor, Kabul veya Red olabilir.')
  ],
  async (req, res) => {
    if (dogrulamaHatasiVarMi(req, res)) return;

    const { durum } = req.body;

    try {
      // Başvurunun bu işverenin ilanına ait olup olmadığını doğrula
      const [kayit] = await db.query(
        `
        SELECT b.id
        FROM basvurular b
        JOIN ilanlar i ON b.ilan_id = i.id
        WHERE b.id = ? AND i.isveren_id = ?
        `,
        [req.params.id, req.kullanici.id]
      );

      if (kayit.length === 0) {
        return res.status(404).json({ hata: 'Başvuru bulunamadı veya güncelleme yetkiniz yok.' });
      }

      await db.query('UPDATE basvurular SET durum = ? WHERE id = ?', [durum, req.params.id]);

      res.status(200).json({
        mesaj: `Başvuru durumu '${durum}' olarak güncellendi.`,
        yeni_durum: durum
      });
    } catch (hata) {
      res.status(500).json({ hata: 'Durum güncellenirken hata oluştu.', detay: hata.message });
    }
  }
);

module.exports = router;