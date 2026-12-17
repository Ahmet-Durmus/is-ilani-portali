const bcrypt = require('bcryptjs');
const db = require('./db');

async function ornekVeriYukle() {
  try {
    const ortakSifreHash = await bcrypt.hash('123456', 10);

    // 1. Örnek İşverenler
    const isverenler = [
      {
        sirket_adi: 'Tekno Yazilim',
        email: 'ik@tekno.com',
        sehir: 'İstanbul',
        aciklama: 'Web ve bulut tabanlı kurumsal yazılım çözümleri geliştiren teknoloji şirketi.'
      },
      {
        sirket_adi: 'Anadolu Sistem Teknolojileri',
        email: 'kariyer@anadolusistem.com',
        sehir: 'Ankara',
        aciklama: 'Gömülü sistemler, otonom yazılımlar ve Ar-Ge projeleri üzerine çalışan mühendislik firması.'
      },
      {
        sirket_adi: 'Marmara Dijital',
        email: 'hr@marmaradijital.com',
        sehir: 'Tekirdağ',
        aciklama: 'Bölgesel KOBİ ve sanayi kuruluşları için modern web uygulamaları ve veri çözümleri üretir.'
      }
    ];

    const isverenIdleri = {};

    for (const isv of isverenler) {
      const [mevcut] = await db.query('SELECT id FROM isverenler WHERE email = ?', [isv.email]);
      if (mevcut.length > 0) {
        isverenIdleri[isv.email] = mevcut[0].id;
      } else {
        const [sonuc] = await db.query(
          'INSERT INTO isverenler (sirket_adi, email, sifre_hash, sehir, aciklama) VALUES (?, ?, ?, ?, ?)',
          [isv.sirket_adi, isv.email, ortakSifreHash, isv.sehir, isv.aciklama]
        );
        isverenIdleri[isv.email] = sonuc.insertId;
      }
    }

    // 2. Örnek Adaylar
    const adaylar = [
      {
        ad_soyad: 'Ali Yilmaz',
        email: 'ali@ornek.com',
        telefon: '05551112233',
        ozgecmis_ozeti: 'Node.js, Express ve MySQL ile web uygulamaları geliştiren yazılım geliştirici.'
      },
      {
        ad_soyad: 'Zeynep Kaya',
        email: 'zeynep@ornek.com',
        telefon: '05554445566',
        ozgecmis_ozeti: 'Bilgisayar Mühendisliği öğrencisi. JavaScript, HTML/CSS ve veritabanı tasarımı konusunda deneyimli.'
      }
    ];

    const adayIdleri = {};

    for (const aday of adaylar) {
      const [mevcut] = await db.query('SELECT id FROM adaylar WHERE email = ?', [aday.email]);
      if (mevcut.length > 0) {
        adayIdleri[aday.email] = mevcut[0].id;
      } else {
        const [sonuc] = await db.query(
          'INSERT INTO adaylar (ad_soyad, email, sifre_hash, telefon, ozgecmis_ozeti) VALUES (?, ?, ?, ?, ?)',
          [aday.ad_soyad, aday.email, ortakSifreHash, aday.telefon, aday.ozgecmis_ozeti]
        );
        adayIdleri[aday.email] = sonuc.insertId;
      }
    }

    // 3. Örnek İlanlar
    const ilanlar = [
      {
        email: 'ik@tekno.com',
        baslik: 'Frontend Geliştirici',
        aciklama: 'Modern HTML5, CSS3 ve Vanilla JavaScript ile kullanıcı dostu arayüzler geliştirecek takım arkadaşı arıyoruz.',
        sehir: 'İstanbul',
        calisma_tipi: 'Hibrit',
        maas_araligi: '40.000 - 55.000 TL'
      },
      {
        email: 'anadolusistem.com',
        gercekEmail: 'kariyer@anadolusistem.com',
        baslik: 'Gömülü Yazılım Mühendisi',
        aciklama: 'C/C++ ve Linux ortamında gerçek zamanlı sistemler ve haberleşme protokolleri geliştirmek üzere mühendis arıyoruz.',
        sehir: 'Ankara',
        calisma_tipi: 'Tam Zamanlı',
        maas_araligi: '60.000 - 85.000 TL'
      },
      {
        gercekEmail: 'kariyer@anadolusistem.com',
        baslik: 'Ar-Ge Yazılım Stajyeri',
        aciklama: 'Bilgisayar veya Elektrik-Elektronik Mühendisliği 3. ve 4. sınıf öğrencileri için uzun dönem staj programı.',
        sehir: 'Ankara',
        calisma_tipi: 'Staj',
        maas_araligi: 'Asgari Ücret Desteği'
      },
      {
        gercekEmail: 'hr@marmaradijital.com',
        baslik: 'Full-Stack Web Geliştirici',
        aciklama: 'Node.js, Express ve MySQL teknolojileriyle REST API ve yönetim paneli geliştirebilecek geliştirici arıyoruz.',
        sehir: 'Tekirdağ',
        calisma_tipi: 'Tam Zamanlı',
        maas_araligi: '45.000 - 60.000 TL'
      },
      {
        gercekEmail: 'hr@marmaradijital.com',
        baslik: 'UI/UX Tasarım Asistanı',
        aciklama: 'Haftada 3 gün uzaktan çalışarak web arayüz prototipleri ve tasarım sistemleri hazırlayacak yarı zamanlı ekip arkadaşı.',
        sehir: 'İzmir',
        calisma_tipi: 'Yarı Zamanlı',
        maas_araligi: '20.000 - 28.000 TL'
      },
      {
        gercekEmail: 'ik@tekno.com',
        baslik: 'Veritabanı Uzmanı (MySQL)',
        aciklama: 'İlişkisel veritabanı optimizasyonu, indeksleme ve yedekleme süreçlerini yönetecek uzman arıyoruz.',
        sehir: 'İstanbul',
        calisma_tipi: 'Uzaktan',
        maas_araligi: '55.000 - 75.000 TL'
      }
    ];

    const eklenenIlanIdleri = [];

    for (const ilan of ilanlar) {
      const isverenEmail = ilan.gercekEmail || ilan.email;
      const isverenId = isverenIdleri[isverenEmail];

      const [mevcut] = await db.query(
        'SELECT id FROM ilanlar WHERE isveren_id = ? AND baslik = ?',
        [isverenId, ilan.baslik]
      );

      if (mevcut.length > 0) {
        eklenenIlanIdleri.push(mevcut[0].id);
      } else {
        const [sonuc] = await db.query(
          `INSERT INTO ilanlar (isveren_id, baslik, aciklama, sehir, calisma_tipi, maas_araligi)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [isverenId, ilan.baslik, ilan.aciklama, ilan.sehir, ilan.calisma_tipi, ilan.maas_araligi]
        );
        eklenenIlanIdleri.push(sonuc.insertId);
      }
    }

    // 4. Örnek Başvuru
    if (eklenenIlanIdleri.length > 0 && adayIdleri['zeynep@ornek.com']) {
      await db.query(
        `INSERT IGNORE INTO basvurular (ilan_id, aday_id, on_yazi, durum)
         VALUES (?, ?, ?, ?)`,
        [
          eklenenIlanIdleri[0],
          adayIdleri['zeynep@ornek.com'],
          'Arayüz geliştirme konusunda portfolyom hazır, ekibinize katılmak isterim.',
          'Beklemede'
        ]
      );
    }

    console.log('Ornek veriler basariyla yuklendi! (Tum demo hesaplarin sifresi: 123456)');
  } catch (hata) {
    console.error('Ornek veri yuklenirken hata olustu:', hata.message);
  } finally {
    await db.end();
  }
}

ornekVeriYukle();