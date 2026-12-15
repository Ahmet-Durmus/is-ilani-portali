const params = new URLSearchParams(window.location.search);
const ilanId = params.get('id');

const detayMesajEl = document.getElementById('detay-mesaj');
const detayIcerikEl = document.getElementById('detay-icerik');
const basvuruAlaniEl = document.getElementById('basvuru-alani');
const basvuruSonucEl = document.getElementById('basvuru-sonuc');

async function ilanDetayGetir() {
  if (!ilanId) {
    detayMesajEl.textContent = 'Geçersiz ilan bağlantısı.';
    detayMesajEl.classList.remove('gizli');
    return;
  }

  try {
    const yanit = await fetch(`/api/ilanlar/${ilanId}`);
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'İlan bulunamadı.');
    }

    const ilan = veri.ilan;
    document.title = `${ilan.baslik} - İş İlanı Portalı`;
    document.getElementById('ilan-baslik').textContent = ilan.baslik;
    document.getElementById('ilan-sirket').textContent = ilan.sirket_adi;
    document.getElementById('ilan-tip').textContent = ilan.calisma_tipi;
    document.getElementById('ilan-aciklama').textContent = ilan.aciklama;
    document.getElementById('sirket-aciklama').textContent =
      ilan.sirket_aciklamasi || 'Şirket hakkında ek açıklama girilmemiş.';
    document.getElementById('sirket-iletisim').textContent = `İletişim: ${ilan.sirket_email}`;

    const tarih = new Date(ilan.olusturma_tarihi).toLocaleDateString('tr-TR');
    document.getElementById('ilan-etiketler').innerHTML = `
      <span class="etiket">📍 ${guvenliMetin(ilan.sehir)}</span>
      ${ilan.maas_araligi ? `<span class="etiket">💰 ${guvenliMetin(ilan.maas_araligi)}</span>` : ''}
      <span class="etiket">📅 Yayın: ${tarih}</span>
    `;

    detayIcerikEl.classList.remove('gizli');
    basvuruFormunuHazirla(ilan.aktif_mi);
  } catch (hata) {
    detayMesajEl.textContent = hata.message;
    detayMesajEl.classList.remove('gizli');
  }
}

function basvuruFormunuHazirla(aktifMi) {
  if (!aktifMi) {
    basvuruAlaniEl.innerHTML = '<div class="bilgi-kutusu">Bu ilan başvuruya kapatılmıştır.</div>';
    return;
  }

  const kullanici = kullaniciGetir();

  if (!kullanici) {
    basvuruAlaniEl.innerHTML = `
      <div class="bilgi-kutusu">
        Bu ilana başvurabilmek için aday hesabınızla giriş yapmalısınız.
      </div>
      <a href="giris.html" class="btn btn-birincil btn-tam" style="margin-top: 12px;">Giriş Yap</a>
    `;
    return;
  }

  if (kullanici.rol !== 'aday') {
    basvuruAlaniEl.innerHTML = `
      <div class="bilgi-kutusu">
        İşveren hesapları ilanlara başvuru yapamaz. Aday olarak başvurmak için aday hesabıyla giriş yapın.
      </div>
    `;
    return;
  }

  basvuruAlaniEl.innerHTML = `
    <form id="basvuru-form">
      <div class="form-grup">
        <label for="on-yazi">Ön Yazı (Opsiyonel)</label>
        <textarea id="on-yazi" rows="5" placeholder="Kendinizi ve bu pozisyona neden uygun olduğunuzu kısaca anlatın..."></textarea>
      </div>
      <button type="submit" class="btn btn-birincil btn-tam">Başvuruyu Gönder</button>
    </form>
  `;

  document.getElementById('basvuru-form').addEventListener('submit', basvuruGonder);
}

async function basvuruGonder(e) {
  e.preventDefault();
  basvuruSonucEl.classList.add('gizli');
  basvuruSonucEl.classList.remove('mesaj-basari');

  const onYazi = document.getElementById('on-yazi').value.trim();

  try {
    const yanit = await fetch('/api/basvurular', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenGetir()}`
      },
      body: JSON.stringify({
        ilan_id: Number(ilanId),
        on_yazi: onYazi
      })
    });

    const veri = await yanit.json();
    if (!yanit.ok) {
      throw new Error(veri.hata || 'Başvuru gönderilemedi.');
    }

    basvuruSonucEl.textContent = `${veri.mesaj} Başvurularım sayfasından durumunuzu takip edebilirsiniz.`;
    basvuruSonucEl.classList.add('mesaj-basari');
    basvuruSonucEl.classList.remove('gizli');
    document.getElementById('basvuru-form').reset();
  } catch (hata) {
    basvuruSonucEl.textContent = hata.message;
    basvuruSonucEl.classList.remove('gizli');
  }
}

ilanDetayGetir();