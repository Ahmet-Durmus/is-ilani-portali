const ilanListesiEl = document.getElementById('ilan-listesi');
const ilanSayisiEl = document.getElementById('ilan-sayisi');
const mesajAlaniEl = document.getElementById('mesaj-alani');
const filtreForm = document.getElementById('filtre-form');
const aramaInput = document.getElementById('arama-input');
const sehirInput = document.getElementById('sehir-input');
const calismaTipiSelect = document.getElementById('calisma-tipi-select');
const siralamaSelect = document.getElementById('siralama-select');
const temizleBtn = document.getElementById('temizle-btn');
const sayfalamaEl = document.getElementById('sayfalama');

const SAYFA_LIMITI = 6;
let mevcutSayfa = 1;
let toplamSayfa = 1;

// XSS güvenliği için metinleri temizler
function metinTemizle(metin) {
  const gecici = document.createElement('div');
  gecici.textContent = metin || '';
  return gecici.innerHTML;
}

// Canlı portal istatistiklerini çeker
async function istatistikleriGetir() {
  try {
    const yanit = await fetch('/api/istatistikler');
    if (!yanit.ok) return;
    const veri = await yanit.json();

    document.getElementById('stat-ilan').textContent = veri.aktif_ilan;
    document.getElementById('stat-isveren').textContent = veri.isveren;
    document.getElementById('stat-aday').textContent = veri.aday;
    document.getElementById('stat-basvuru').textContent = veri.basvuru;
  } catch {
    // İstatistik yüklenemezse tire (-) olarak kalır
  }
}

// İlanları backend API'den filtre, sıralama ve sayfa bilgisiyle çeker
async function ilanlariGetir(sayfa = 1) {
  mevcutSayfa = sayfa;
  mesajAlaniEl.classList.add('gizli');
  ilanSayisiEl.textContent = 'Yükleniyor...';

  const parametreler = new URLSearchParams();
  if (aramaInput.value.trim()) parametreler.append('arama', aramaInput.value.trim());
  if (sehirInput.value.trim()) parametreler.append('sehir', sehirInput.value.trim());
  if (calismaTipiSelect.value) parametreler.append('calisma_tipi', calismaTipiSelect.value);
  if (siralamaSelect.value) parametreler.append('siralama', siralamaSelect.value);
  parametreler.append('sayfa', mevcutSayfa);
  parametreler.append('limit', SAYFA_LIMITI);

  try {
    const yanit = await fetch(`/api/ilanlar?${parametreler.toString()}`);
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'İlanlar alınamadı.');
    }

    toplamSayfa = veri.toplam_sayfa || 1;
    ilanSayisiEl.textContent = `${veri.adet} ilan bulundu`;
    ilanlariCiz(veri.ilanlar);
    sayfalamaCiz(veri.sayfa || 1, toplamSayfa, veri.adet);
  } catch (hata) {
    ilanSayisiEl.textContent = '0 ilan';
    ilanListesiEl.innerHTML = '';
    sayfalamaEl.classList.add('gizli');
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

function sayfalamaCiz(sayfa, toplam, toplamIlan) {
  if (toplamIlan === 0 || toplam <= 1) {
    sayfalamaEl.classList.add('gizli');
    sayfalamaEl.innerHTML = '';
    return;
  }

  sayfalamaEl.classList.remove('gizli');
  sayfalamaEl.innerHTML = `
    <button type="button" id="onceki-sayfa-btn" class="btn btn-ikincil" ${sayfa <= 1 ? 'disabled' : ''}>
      &larr; Önceki
    </button>
    <span class="sayfa-bilgi">Sayfa ${sayfa} / ${toplam}</span>
    <button type="button" id="sonraki-sayfa-btn" class="btn btn-ikincil" ${sayfa >= toplam ? 'disabled' : ''}>
      Sonraki &rarr;
    </button>
  `;
}

// Sayfalama butonlarını tek yerden dinle
sayfalamaEl.addEventListener('click', (e) => {
  if (e.target.id === 'onceki-sayfa-btn' && mevcutSayfa > 1) {
    ilanlariGetir(mevcutSayfa - 1);
    window.scrollTo({ top: 240, behavior: 'smooth' });
  } else if (e.target.id === 'sonraki-sayfa-btn' && mevcutSayfa < toplamSayfa) {
    ilanlariGetir(mevcutSayfa + 1);
    window.scrollTo({ top: 240, behavior: 'smooth' });
  }
});

filtreForm.addEventListener('submit', (e) => {
  e.preventDefault();
  ilanlariGetir(1);
});

siralamaSelect.addEventListener('change', () => {
  ilanlariGetir(1);
});

temizleBtn.addEventListener('click', () => {
  aramaInput.value = '';
  sehirInput.value = '';
  calismaTipiSelect.value = '';
  siralamaSelect.value = 'yeni';
  ilanlariGetir(1);
});

// Sayfa açıldığında istatistikleri ve 1. sayfa ilanlarını yükle
istatistikleriGetir();
ilanlariGetir(1);