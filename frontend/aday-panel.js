const listeEl = document.getElementById('basvuru-listesi');
const sayiEl = document.getElementById('basvuru-sayisi');
const mesajEl = document.getElementById('panel-mesaj');

const kullanici = kullaniciGetir();
if (!kullanici || kullanici.rol !== 'aday' || !tokenGetir()) {
  window.location.href = 'giris.html';
}

function durumSinifiGetir(durum) {
  switch (durum) {
    case 'Kabul':
      return 'durum-kabul';
    case 'Red':
      return 'durum-red';
    case 'İnceleniyor':
      return 'durum-inceleniyor';
    default:
      return 'durum-beklemede';
  }
}

async function basvurularimiGetir() {
  mesajEl.classList.add('gizli');
  mesajEl.classList.remove('mesaj-basari');

  try {
    const yanit = await fetch('/api/basvurular/aday/benim', {
      headers: { Authorization: `Bearer ${tokenGetir()}` }
    });
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'Başvurular alınamadı.');
    }

    sayiEl.textContent = `${veri.adet} başvuru`;
    basvurulariCiz(veri.basvurular);
  } catch (hata) {
    sayiEl.textContent = '0 başvuru';
    mesajEl.textContent = hata.message;
    mesajEl.classList.remove('gizli');
  }
}

function basvurulariCiz(basvurular) {
  if (!basvurular || basvurular.length === 0) {
    listeEl.innerHTML = `
      <div class="panel-kart">
        <p>Henüz hiçbir ilana başvuru yapmadınız.</p>
        <a href="index.html" class="btn btn-birincil" style="margin-top: 12px;">İlanları İncele</a>
      </div>
    `;
    return;
  }

  listeEl.innerHTML = basvurular
    .map((b) => {
      const tarih = new Date(b.basvuru_tarihi).toLocaleDateString('tr-TR');
      const sinif = durumSinifiGetir(b.durum);

      return `
        <article class="basvuru-kart">
          <div class="basvuru-bilgi">
            <h3><a href="ilan-detay.html?id=${b.ilan_id}">${guvenliMetin(b.ilan_basligi)}</a></h3>
            <div class="sirket-adi">${guvenliMetin(b.sirket_adi)}</div>
            <div class="etiketler">
              <span class="etiket">📍 ${guvenliMetin(b.sehir)}</span>
              <span class="etiket">💼 ${guvenliMetin(b.calisma_tipi)}</span>
              ${b.maas_araligi ? `<span class="etiket">💰 ${guvenliMetin(b.maas_araligi)}</span>` : ''}
              <span class="etiket">📅 ${tarih}</span>
            </div>
            ${b.on_yazi ? `<p class="ilan-aciklama"><strong>Ön Yazı:</strong> ${guvenliMetin(b.on_yazi)}</p>` : ''}
          </div>

          <div class="basvuru-sag">
            <span class="durum-rozet ${sinif}">${guvenliMetin(b.durum)}</span>
            <button type="button" class="btn btn-tehlike geri-cek-btn" data-id="${b.id}">Başvuruyu Geri Çek</button>
          </div>
        </article>
      `;
    })
    .join('');
}

// Helmet güvenlik politikasına uygun olay dinleyici (inline onclick yerine)
listeEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('.geri-cek-btn');
  if (!btn) return;

  const basvuruId = btn.dataset.id;
  if (!confirm('Bu başvuruyu geri çekmek istediğinize emin misiniz?')) return;

  try {
    const yanit = await fetch(`/api/basvurular/${basvuruId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenGetir()}` }
    });
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'Başvuru geri çekilemedi.');
    }

    mesajEl.textContent = veri.mesaj;
    mesajEl.classList.add('mesaj-basari');
    mesajEl.classList.remove('gizli');
    basvurularimiGetir();
  } catch (hata) {
    mesajEl.textContent = hata.message;
    mesajEl.classList.remove('mesaj-basari');
    mesajEl.classList.remove('gizli');
  }
});

basvurularimiGetir();