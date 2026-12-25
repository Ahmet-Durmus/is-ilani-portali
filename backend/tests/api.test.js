const request = require('supertest');
const app = require('../server');
const db = require('../db');

// Her çalıştırmada çakışma olmaması için benzersiz geçici test e-postaları
const zamanDamgasi = Date.now();
const testIsverenEmail = `test_isveren_${zamanDamgasi}@test.com`;
const testAdayEmail = `test_aday_${zamanDamgasi}@test.com`;

let isverenToken = '';
let adayToken = '';
let olusturulanIlanId = null;

describe('İş İlanı Portalı - Otomatik API Testleri', () => {
  // 1. GENEL SİSTEM VE HATA YÖNETİMİ TESTLERİ
  test('GET /api/saglik -> Sunucu ve MySQL bağlantısı başarılı dönmeli (200)', async () => {
    const res = await request(app).get('/api/saglik');
    expect(res.statusCode).toBe(200);
    expect(res.body.durum).toBe('Basarili');
  });

  test('GET /api/istatistikler -> Canlı sayılar eksiksiz dönmeli (200)', async () => {
    const res = await request(app).get('/api/istatistikler');
    expect(res.statusCode).toBe(200);
    expect(typeof res.body.aktif_ilan).toBe('number');
    expect(typeof res.body.isveren).toBe('number');
    expect(typeof res.body.aday).toBe('number');
    expect(typeof res.body.basvuru).toBe('number');
  });

  test('GET /api/olmayan-uc-nokta -> Tanımsız API adresi JSON 404 dönmeli', async () => {
    const res = await request(app).get('/api/olmayan-uc-nokta');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('hata');
  });

  // 2. İLAN LİSTELEME, SIRALAMA VE SAYFALAMA TESTLERİ
  test('GET /api/ilanlar -> Sayfalama ve sıralama parametreleriyle ilanlar dönmeli (200)', async () => {
    const res = await request(app).get('/api/ilanlar?sayfa=1&limit=3&siralama=baslik_az');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.ilanlar)).toBe(true);
    expect(res.body.sayfa).toBe(1);
    expect(res.body.limit).toBe(3);
    expect(res.body.ilanlar.length).toBeLessThanOrEqual(3);
  });

  test('GET /api/ilanlar/999999 -> Olmayan ilan için 404 dönmeli', async () => {
    const res = await request(app).get('/api/ilanlar/999999');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('hata');
  });

  // 3. GÜVENLİK VE YETKİLENDİRME TESTLERİ
  test('GET /api/profil -> Token olmadan erişim engellenmeli (401)', async () => {
    const res = await request(app).get('/api/profil');
    expect(res.statusCode).toBe(401);
  });

  test('POST /api/ilanlar -> Token olmadan ilan oluşturulamamalı (401)', async () => {
    const res = await request(app)
      .post('/api/ilanlar')
      .send({ baslik: 'Yetkisiz İlan', aciklama: 'Test', sehir: 'İstanbul' });
    expect(res.statusCode).toBe(401);
  });

  // 4. UÇTAN UCA İŞVEREN VE ADAY AKIŞI
  test('POST /api/auth/isveren/kayit -> Yeni işveren kaydı oluşturulmalı (201)', async () => {
    const res = await request(app).post('/api/auth/isveren/kayit').send({
      sirket_adi: 'Jest Test Yazılım',
      email: testIsverenEmail,
      sifre: '123456',
      sehir: 'Tekirdağ',
      aciklama: 'Otomatik test için geçici şirket.'
    });
    expect(res.statusCode).toBe(201);
  });

  test('POST /api/auth/isveren/giris -> İşveren giriş yapıp JWT token almalı (200)', async () => {
    const res = await request(app).post('/api/auth/isveren/giris').send({
      email: testIsverenEmail,
      sifre: '123456'
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    isverenToken = res.body.token;
  });

  test('POST /api/ilanlar -> Giriş yapmış işveren ilan yayınlayabilmeli (201)', async () => {
    const res = await request(app)
      .post('/api/ilanlar')
      .set('Authorization', `Bearer ${isverenToken}`)
      .send({
        baslik: 'Otomatik Test Pozisyonu',
        aciklama: 'Jest ve Supertest doğrulaması için açılmış geçici ilan.',
        sehir: 'İstanbul',
        calisma_tipi: 'Uzaktan',
        maas_araligi: '50.000 TL'
      });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('ilan_id');
    olusturulanIlanId = res.body.ilan_id;
  });

  test('PUT /api/ilanlar/:id -> İşveren kendi ilanını güncelleyebilmeli (200)', async () => {
    const res = await request(app)
      .put(`/api/ilanlar/${olusturulanIlanId}`)
      .set('Authorization', `Bearer ${isverenToken}`)
      .send({
        baslik: 'Güncellenmiş Test Pozisyonu',
        aciklama: 'Güncel açıklama metni.',
        sehir: 'Ankara',
        calisma_tipi: 'Hibrit',
        maas_araligi: '55.000 TL',
        aktif_mi: true
      });
    expect(res.statusCode).toBe(200);
  });

  test('POST /api/auth/aday/kayit ve giris -> Aday kayıt olup token almalı', async () => {
    const kayitRes = await request(app).post('/api/auth/aday/kayit').send({
      ad_soyad: 'Jest Test Adayı',
      email: testAdayEmail,
      sifre: '123456',
      telefon: '05000000000',
      ozgecmis_ozeti: 'Test özgeçmişi'
    });
    expect(kayitRes.statusCode).toBe(201);

    const girisRes = await request(app).post('/api/auth/aday/giris').send({
      email: testAdayEmail,
      sifre: '123456'
    });
    expect(girisRes.statusCode).toBe(200);
    expect(girisRes.body).toHaveProperty('token');
    adayToken = girisRes.body.token;
  });

  test('POST /api/ilanlar -> Aday rolüyle ilan açma engellenmeli (403)', async () => {
    const res = await request(app)
      .post('/api/ilanlar')
      .set('Authorization', `Bearer ${adayToken}`)
      .send({
        baslik: 'Aday İlanı',
        aciklama: 'Yetkisiz deneme',
        sehir: 'İzmir'
      });
    expect(res.statusCode).toBe(403);
  });

  test('POST /api/basvurular -> Aday ilana başvurabilmeli, ikinci kez başvuramamalı', async () => {
    const ilkBasvuru = await request(app)
      .post('/api/basvurular')
      .set('Authorization', `Bearer ${adayToken}`)
      .send({
        ilan_id: olusturulanIlanId,
        on_yazi: 'Otomatik test başvurusu.'
      });
    expect(ilkBasvuru.statusCode).toBe(201);

    const tekrarBasvuru = await request(app)
      .post('/api/basvurular')
      .set('Authorization', `Bearer ${adayToken}`)
      .send({
        ilan_id: olusturulanIlanId,
        on_yazi: 'Tekrar başvuru denemesi.'
      });
    expect([400, 409]).toContain(tekrarBasvuru.statusCode);
  });

  test('GET /api/profil -> Aday kendi profilini okuyabilmeli (200)', async () => {
    const res = await request(app)
      .get('/api/profil')
      .set('Authorization', `Bearer ${adayToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.rol).toBe('aday');
    expect(res.body.profil.email).toBe(testAdayEmail);
  });

  test('DELETE /api/ilanlar/:id -> İşveren kendi ilanını silebilmeli (200)', async () => {
    const res = await request(app)
      .delete(`/api/ilanlar/${olusturulanIlanId}`)
      .set('Authorization', `Bearer ${isverenToken}`);
    expect(res.statusCode).toBe(200);
  });
});

// Tüm testler bitince geçici test kullanıcılarını sil ve veritabanı bağlantısını kapat
afterAll(async () => {
  await db.query('DELETE FROM adaylar WHERE email = ?', [testAdayEmail]);
  await db.query('DELETE FROM isverenler WHERE email = ?', [testIsverenEmail]);
  await db.end();
});