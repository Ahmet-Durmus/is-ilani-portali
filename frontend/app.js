const ilanListesiEl = document.getElementById('ilan-listesi');
const ilanSayisiEl = document.getElementById('ilan-sayisi');
const mesajAlaniEl = document.getElementById('mesaj-alani');
const filtreForm = document.getElementById('filtre-form');
const aramaInput = document.getElementById('arama-input');
const sehirInput = document.getElementById('sehir-input');
const calismaTipiSelect = document.getElementById('calisma-tipi-select');
const temizleBtn = document.getElementById('temizle-btn');

// XSS güvenliği için metinleri temizler
function metinTemizle(metin) {
  const gecici = document.createElement('div');
  gecici.textContent = metin || '';
  return gecici.innerHTML;
}

// İlanları backend API'den çeker ve kart olarak ekrana basar
async function ilanlariGetir() {
  mesajAlaniEl.classList.add('gizli');
  ilanSayisiEl.textContent = 'Yükleniyor...';

  const parametreler = new URLSearchParams();
  if (aramaInput.value.trim()) parametreler.append('arama', aramaInput.value.trim());
  if (sehirInput.value.trim()) parametreler.append('sehir', sehirInput.value.trim());
  if (calismaTipiSelect.value) parametreler.append('calisma_tipi', calismaTipiSelect.value);

  try {
    const yanit = await fetch(`/api/ilanlar?${parametreler.toString()}`);
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'İlanlar alınamadı.');
    }

    ilanSayisiEl.textContent = `${veri.adet} ilan bulundu`;
    ilanlariCiz(veri.ilanlar);
  } catch (hata) {
    ilanSayisiEl.textContent = '0 ilan';
    ilanListesiEl.innerHTML = '';
    mesajAlaniEl.textContent = hata.message;
    mesajAlaniEl.classList.remove('gizli');
  }
}

function ilanlariCiz(ilanlar) {
  if (!ilanlar || ilanlar.length === 0) {
    ilanListesiEl.innerHTML = '<p>Aradığınız kriterlere uygun aktif ilan bulunamadı.</p>';
    return;
  }

  ilanListesiEl.innerHTML = ilanlar
    .map((ilan) => {
      const tarih = new Date(ilan.olusturma_tarihi).toLocaleDateString('tr-TR');
      const kisaAciklama =
        ilan.aciklama.length > 130 ? ilan.aciklama.slice(0, 130) + '...' : ilan.aciklama;

      return `
        <article class="ilan-karti">
          <div class="ilan-ust">
            <div>
              <h3>${metinTemizle(ilan.baslik)}</h3>
              <div class="sirket-adi">${metinTemizle(ilan.sirket_adi)}</div>
            </div>
            <span class="rozet">${metinTemizle(ilan.calisma_tipi)}</span>
          </div>

          <div class="etiketler">
            <span class="etiket">📍 ${metinTemizle(ilan.sehir)}</span>
            ${ilan.maas_araligi ? `<span class="etiket">💰 ${metinTemizle(ilan.maas_araligi)}</span>` : ''}
          </div>

          <p class="ilan-aciklama">${metinTemizle(kisaAciklama)}</p>

          <div class="ilan-alt">
            <span>Yayın: ${tarih}</span>
            <a href="ilan-detay.html?id=${ilan.id}" class="btn btn-birincil">Detay & Başvur</a>
          </div>
        </article>
      `;
    })
    .join('');
}

filtreForm.addEventListener('submit', (e) => {
  e.preventDefault();
  ilanlariGetir();
});

temizleBtn.addEventListener('click', () => {
  aramaInput.value = '';
  sehirInput.value = '';
  calismaTipiSelect.value = '';
  ilanlariGetir();
});

// Sayfa açıldığında ilanları otomatik yükle
ilanlariGetir();