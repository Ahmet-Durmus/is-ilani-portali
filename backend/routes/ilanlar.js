const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const { kimlikDogrula, rolKontrol } = require('../middleware/auth');

const router = express.Router();

const GECERLI_CALISMA_TIPLERI = ['Tam Zamanlı', 'Yarı Zamanlı', 'Uzaktan', 'Hibrit', 'Staj'];

function dogrulamaHatasiVarMi(req, res) {
  const hatalar = validationResult(req);
  if (!hatalar.isEmpty()) {
    res.status(400).json({ hata: hatalar.array()[0].msg, detaylar: hatalar.array() });
    return true;
  }
  return false;
}

// 1. TÜM AKTİF İLANLARI LİSTELE VE FİLTRELE (GET /api/ilanlar)
// Örnek: /api/ilanlar?sehir=Istanbul&calisma_tipi=Uzaktan&arama=Node
router.get('/', async (req, res) => {
  const { arama, sehir, calisma_tipi } = req.query;

  try {
    let sql = `
      SELECT i.*, isv.sirket_adi, isv.sehir AS sirket_sehri
      FROM ilanlar i
      JOIN isverenler isv ON i.isveren_id = isv.id
      WHERE i.aktif_mi = TRUE
    `;
    const parametreler = [];

    if (arama) {
      sql += ' AND (i.baslik LIKE ? OR i.aciklama LIKE ? OR isv.sirket_adi LIKE ?)';
      const aranan = `%${arama}%`;
      parametreler.push(aranan, aranan, aranan);
    }

    if (sehir) {
      sql += ' AND i.sehir LIKE ?';
      parametreler.push(`%${sehir}%`);
    }

    if (calisma_tipi) {
      sql += ' AND i.calisma_tipi = ?';
      parametreler.push(calisma_tipi);
    }

    sql += ' ORDER BY i.olusturma_tarihi DESC';

    const [ilanlar] = await db.query(sql, parametreler);
    res.status(200).json({ adet: ilanlar.length, ilanlar });
  } catch (hata) {
    res.status(500).json({ hata: 'İlanlar listelenirken hata oluştu.', detay: hata.message });
  }
});

// 2. GİRİŞ YAPAN İŞVERENİN KENDİ İLANLARI (GET /api/ilanlar/isveren/benim)
// Not: "/:id" rotasından önce yazılması zorunludur
router.get('/isveren/benim', kimlikDogrula, rolKontrol('isveren'), async (req, res) => {
  try {
    const [ilanlar] = await db.query(
      `
      SELECT i.*, COUNT(b.id) AS basvuru_sayisi
      FROM ilanlar i
      LEFT JOIN basvurular b ON i.id = b.ilan_id
      WHERE i.isveren_id = ?
      GROUP BY i.id
      ORDER BY i.olusturma_tarihi DESC
      `,
      [req.kullanici.id]
    );

    res.status(200).json({ adet: ilanlar.length, ilanlar });
  } catch (hata) {
    res.status(500).json({ hata: 'İlanlarınız getirilirken hata oluştu.', detay: hata.message });
  }
});

// 3. TEK İLAN DETAYI (GET /api/ilanlar/:id)
router.get('/:id', async (req, res) => {
  try {
    const [satirlar] = await db.query(
      `
      SELECT i.*, isv.sirket_adi, isv.aciklama AS sirket_aciklamasi, isv.email AS sirket_email
      FROM ilanlar i
      JOIN isverenler isv ON i.isveren_id = isv.id
      WHERE i.id = ?
      `,
      [req.params.id]
    );

    if (satirlar.length === 0) {
      return res.status(404).json({ hata: 'İlan bulunamadı.' });
    }

    res.status(200).json({ ilan: satirlar[0] });
  } catch (hata) {
    res.status(500).json({ hata: 'İlan detayı alınırken hata oluştu.', detay: hata.message });
  }
});

// 4. YENİ İLAN OLUŞTUR (POST /api/ilanlar) - Sadece İşveren
router.post(
  '/',
  kimlikDogrula,
  rolKontrol('isveren'),
  [
    body('baslik').trim().notEmpty().withMessage('İlan başlığı zorunludur.'),
    body('aciklama').trim().notEmpty().withMessage('İlan açıklaması zorunludur.'),
    body('sehir').trim().notEmpty().withMessage('Şehir bilgisi zorunludur.'),
    body('calisma_tipi')
      .optional()
      .isIn(GECERLI_CALISMA_TIPLERI)
      .withMessage('Geçersiz çalışma tipi seçildi.')
  ],
  async (req, res) => {
    if (dogrulamaHatasiVarMi(req, res)) return;

    const { baslik, aciklama, sehir, calisma_tipi, maas_araligi } = req.body;

    try {
      const [sonuc] = await db.query(
        `INSERT INTO ilanlar (isveren_id, baslik, aciklama, sehir, calisma_tipi, maas_araligi)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          req.kullanici.id,
          baslik,
          aciklama,
          sehir,
          calisma_tipi || 'Tam Zamanlı',
          maas_araligi || null
        ]
      );

      res.status(201).json({
        mesaj: 'İlan başarıyla yayınlandı.',
        ilan_id: sonuc.insertId
      });
    } catch (hata) {
      res.status(500).json({ hata: 'İlan oluşturulurken hata oluştu.', detay: hata.message });
    }
  }
);

// 5. İLAN GÜNCELLE (PUT /api/ilanlar/:id) - Sadece İlanın Sahibi İşveren
router.put(
  '/:id',
  kimlikDogrula,
  rolKontrol('isveren'),
  [
    body('baslik').trim().notEmpty().withMessage('İlan başlığı boş bırakılamaz.'),
    body('aciklama').trim().notEmpty().withMessage('İlan açıklaması boş bırakılamaz.'),
    body('sehir').trim().notEmpty().withMessage('Şehir bilgisi boş bırakılamaz.'),
    body('calisma_tipi')
      .optional()
      .isIn(GECERLI_CALISMA_TIPLERI)
      .withMessage('Geçersiz çalışma tipi seçildi.')
  ],
  async (req, res) => {
    if (dogrulamaHatasiVarMi(req, res)) return;

    const { baslik, aciklama, sehir, calisma_tipi, maas_araligi, aktif_mi } = req.body;

    try {
      const [sonuc] = await db.query(
        `UPDATE ilanlar
         SET baslik = ?, aciklama = ?, sehir = ?, calisma_tipi = ?, maas_araligi = ?, aktif_mi = ?
         WHERE id = ? AND isveren_id = ?`,
        [
          baslik,
          aciklama,
          sehir,
          calisma_tipi || 'Tam Zamanlı',
          maas_araligi || null,
          aktif_mi !== undefined ? aktif_mi : true,
          req.params.id,
          req.kullanici.id
        ]
      );

      if (sonuc.affectedRows === 0) {
        return res.status(404).json({ hata: 'İlan bulunamadı veya bu ilanı düzenleme yetkiniz yok.' });
      }

      res.status(200).json({ mesaj: 'İlan başarıyla güncellendi.' });
    } catch (hata) {
      res.status(500).json({ hata: 'İlan güncellenirken hata oluştu.', detay: hata.message });
    }
  }
);

// 6. İLAN SİL (DELETE /api/ilanlar/:id) - Sadece İlanın Sahibi İşveren
router.delete('/:id', kimlikDogrula, rolKontrol('isveren'), async (req, res) => {
  try {
    const [sonuc] = await db.query(
      'DELETE FROM ilanlar WHERE id = ? AND isveren_id = ?',
      [req.params.id, req.kullanici.id]
    );

    if (sonuc.affectedRows === 0) {
      return res.status(404).json({ hata: 'İlan bulunamadı veya bu ilanı silme yetkiniz yok.' });
    }

    res.status(200).json({ mesaj: 'İlan başarıyla silindi.' });
  } catch (hata) {
    res.status(500).json({ hata: 'İlan silinirken hata oluştu.', detay: hata.message });
  }
});

module.exports = router;