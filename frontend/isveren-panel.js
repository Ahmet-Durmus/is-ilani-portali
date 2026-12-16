const kullanici = kullaniciGetir();
if (!kullanici || kullanici.rol !== 'isveren' || !tokenGetir()) {
  window.location.href = 'giris.html';
}

const panelMesajEl = document.getElementById('panel-mesaj');
const ilanSayisiEl = document.getElementById('ilan-sayisi');
const ilanListesiEl = document.getElementById('isveren-ilan-listesi');

const ilanForm = document.getElementById('ilan-form');
const formBaslikEl = document.getElementById('form-baslik');
const duzenlenenIdInput = document.getElementById('duzenlenen-ilan-id');
const baslikInput = document.getElementById('ilan-baslik');
const sehirInput = document.getElementById('ilan-sehir');
const tipSelect = document.getElementById('ilan-tip');
const maasInput = document.getElementById('ilan-maas');
const aciklamaInput = document.getElementById('ilan-aciklama');
const aktifGrupEl = document.getElementById('aktif-grup');
const aktifCheckbox = document.getElementById('ilan-aktif');
const formGonderBtn = document.getElementById('form-gonder-btn');
const duzenlemeIptalBtn = document.getElementById('duzenleme-iptal-btn');

const basvurularBolumuEl = document.getElementById('basvurular-bolumu');
const basvuruIlanBaslikEl = document.getElementById('basvuru-ilan-baslik');
const gelenBasvuruSayisiEl = document.getElementById('gelen-basvuru-sayisi');
const basvuruMesajEl = document.getElementById('basvuru-mesaj');
const gelenBasvuruListesiEl = document.getElementById('gelen-basvuru-listesi');
const basvuruKapatBtn = document.getElementById('basvuru-kapat-btn');

let mevcutIlanlar = [];
let seciliBasvuruIlanId = null;

function mesajGoster(hedefEl, metin, basariliMi = false) {
  hedefEl.textContent = metin;
  hedefEl.classList.remove('gizli', 'mesaj-basari');
  if (basariliMi) hedefEl.classList.add('mesaj-basari');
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

function formuSifirla() {
  ilanForm.reset();
  duzenlenenIdInput.value = '';
  formBaslikEl.textContent = 'Yeni İlan Yayınla';
  formGonderBtn.textContent = 'İlanı Yayınla';
  aktifGrupEl.classList.add('gizli');
  duzenlemeIptalBtn.classList.add('gizli');
  aktifCheckbox.checked = true;
}

async function ilanlarimiGetir() {
  try {
    const yanit = await fetch('/api/ilanlar/isveren/benim', {
      headers: { Authorization: `Bearer ${tokenGetir()}` }
    });
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'İlanlarınız alınamadı.');
    }

    mevcutIlanlar = veri.ilanlar || [];
    ilanSayisiEl.textContent = `${veri.adet} ilan`;
    ilanlariCiz(mevcutIlanlar);
  } catch (hata) {
    ilanSayisiEl.textContent = '0 ilan';
    mesajGoster(panelMesajEl, hata.message, false);
  }
}

function ilanlariCiz(ilanlar) {
  if (!ilanlar || ilanlar.length === 0) {
    ilanListesiEl.innerHTML = `
      <div class="panel-kart">
        <p>Henüz yayınladığınız bir ilan yok. Soldaki formdan ilk ilanınızı oluşturabilirsiniz.</p>
      </div>
    `;
    return;
  }

  ilanListesiEl.innerHTML = ilanlar
    .map((ilan) => {
      const tarih = new Date(ilan.olusturma_tarihi).toLocaleDateString('tr-TR');
      const aktifMi = Boolean(ilan.aktif_mi);

      return `
        <article class="basvuru-kart">
          <div class="basvuru-bilgi">
            <h3><a href="ilan-detay.html?id=${ilan.id}">${guvenliMetin(ilan.baslik)}</a></h3>
            <div class="etiketler">
              <span class="etiket">📍 ${guvenliMetin(ilan.sehir)}</span>
              <span class="etiket">💼 ${guvenliMetin(ilan.calisma_tipi)}</span>
              ${ilan.maas_araligi ? `<span class="etiket">💰 ${guvenliMetin(ilan.maas_araligi)}</span>` : ''}
              <span class="etiket">📅 ${tarih}</span>
            </div>
            <div class="isveren-ilan-aksiyonlar">
              <button type="button" class="btn btn-birincil btn-kucuk basvurulari-gor-btn" data-id="${ilan.id}">
                Başvuruları Gör (${ilan.basvuru_sayisi})
              </button>
              <button type="button" class="btn btn-ikincil btn-kucuk duzenle-btn" data-id="${ilan.id}">
                Düzenle
              </button>
              <button type="button" class="btn btn-tehlike btn-kucuk sil-btn" data-id="${ilan.id}">
                Sil
              </button>
            </div>
          </div>

          <div class="basvuru-sag">
            <span class="durum-rozet ${aktifMi ? 'durum-kabul' : 'durum-pasif'}">
              ${aktifMi ? 'Aktif' : 'Pasif'}
            </span>
          </div>
        </article>
      `;
    })
    .join('');
}

ilanForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  panelMesajEl.classList.add('gizli');

  const duzenlenenId = duzenlenenIdInput.value;
  const govde = {
    baslik: baslikInput.value.trim(),
    sehir: sehirInput.value.trim(),
    calisma_tipi: tipSelect.value,
    maas_araligi: maasInput.value.trim(),
    aciklama: aciklamaInput.value.trim()
  };

  if (duzenlenenId) {
    govde.aktif_mi = aktifCheckbox.checked;
  }

  const url = duzenlenenId ? `/api/ilanlar/${duzenlenenId}` : '/api/ilanlar';
  const metod = duzenlenenId ? 'PUT' : 'POST';

  try {
    const yanit = await fetch(url, {
      method: metod,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenGetir()}`
      },
      body: JSON.stringify(govde)
    });
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'İlan kaydedilemedi.');
    }

    mesajGoster(panelMesajEl, veri.mesaj, true);
    formuSifirla();
    ilanlarimiGetir();
  } catch (hata) {
    mesajGoster(panelMesajEl, hata.message, false);
  }
});

duzenlemeIptalBtn.addEventListener('click', formuSifirla);

ilanListesiEl.addEventListener('click', async (e) => {
  const gorBtn = e.target.closest('.basvurulari-gor-btn');
  if (gorBtn) {
    basvurulariGetir(gorBtn.dataset.id);
    return;
  }

  const duzenleBtn = e.target.closest('.duzenle-btn');
  if (duzenleBtn) {
    const ilan = mevcutIlanlar.find((i) => String(i.id) === duzenleBtn.dataset.id);
    if (!ilan) return;

    duzenlenenIdInput.value = ilan.id;
    baslikInput.value = ilan.baslik;
    sehirInput.value = ilan.sehir;
    tipSelect.value = ilan.calisma_tipi;
    maasInput.value = ilan.maas_araligi || '';
    aciklamaInput.value = ilan.aciklama;
    aktifCheckbox.checked = Boolean(ilan.aktif_mi);

    formBaslikEl.textContent = 'İlanı Düzenle';
    formGonderBtn.textContent = 'Değişiklikleri Kaydet';
    aktifGrupEl.classList.remove('gizli');
    duzenlemeIptalBtn.classList.remove('gizli');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const silBtn = e.target.closest('.sil-btn');
  if (silBtn) {
    const ilanId = silBtn.dataset.id;
    if (!confirm('Bu ilanı ve ilana ait tüm başvuruları silmek istediğinize emin misiniz?')) {
      return;
    }

    try {
      const yanit = await fetch(`/api/ilanlar/${ilanId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenGetir()}` }
      });
      const veri = await yanit.json();

      if (!yanit.ok) {
        throw new Error(veri.hata || 'İlan silinemedi.');
      }

      mesajGoster(panelMesajEl, veri.mesaj, true);
      if (duzenlenenIdInput.value === ilanId) formuSifirla();
      if (String(seciliBasvuruIlanId) === ilanId) {
        basvurularBolumuEl.classList.add('gizli');
        seciliBasvuruIlanId = null;
      }
      ilanlarimiGetir();
    } catch (hata) {
      mesajGoster(panelMesajEl, hata.message, false);
    }
  }
});

async function basvurulariGetir(ilanId) {
  seciliBasvuruIlanId = ilanId;
  basvuruMesajEl.classList.add('gizli');
  basvurularBolumuEl.classList.remove('gizli');
  gelenBasvuruListesiEl.innerHTML = '<p>Başvurular yükleniyor...</p>';

  try {
    const yanit = await fetch(`/api/basvurular/ilan/${ilanId}`, {
      headers: { Authorization: `Bearer ${tokenGetir()}` }
    });
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'Başvurular getirilemedi.');
    }

    basvuruIlanBaslikEl.textContent = `"${veri.ilan_basligi}" — Gelen Başvurular`;
    gelenBasvuruSayisiEl.textContent = `${veri.adet} başvuru`;
    gelenBasvurulariCiz(veri.basvurular);
    basvurularBolumuEl.scrollIntoView({ behavior: 'smooth' });
  } catch (hata) {
    gelenBasvuruListesiEl.innerHTML = '';
    mesajGoster(basvuruMesajEl, hata.message, false);
  }
}

function gelenBasvurulariCiz(basvurular) {
  if (!basvurular || basvurular.length === 0) {
    gelenBasvuruListesiEl.innerHTML = '<p>Bu ilana henüz başvuru yapılmamış.</p>';
    return;
  }

  const durumlar = ['Beklemede', 'İnceleniyor', 'Kabul', 'Red'];

  gelenBasvuruListesiEl.innerHTML = basvurular
    .map((b) => {
      const tarih = new Date(b.basvuru_tarihi).toLocaleDateString('tr-TR');
      const sinif = durumSinifiGetir(b.durum);
      const secenekler = durumlar
        .map(
          (d) =>
            `<option value="${d}" ${b.durum === d ? 'selected' : ''}>${d}</option>`
        )
        .join('');

      return `
        <article class="basvuru-kart">
          <div class="basvuru-bilgi">
            <h3>${guvenliMetin(b.ad_soyad)}</h3>
            <div class="etiketler">
              <span class="etiket">✉️ ${guvenliMetin(b.email)}</span>
              ${b.telefon ? `<span class="etiket">📞 ${guvenliMetin(b.telefon)}</span>` : ''}
              <span class="etiket">📅 ${tarih}</span>
            </div>
            ${b.ozgecmis_ozeti ? `<p class="aday-detay"><strong>Özgeçmiş Özeti:</strong> ${guvenliMetin(b.ozgecmis_ozeti)}</p>` : ''}
            ${b.on_yazi ? `<p class="aday-detay"><strong>Ön Yazı:</strong> ${guvenliMetin(b.on_yazi)}</p>` : ''}
          </div>

          <div class="basvuru-sag">
            <span class="durum-rozet ${sinif}">${guvenliMetin(b.durum)}</span>
            <select class="durum-sec" data-basvuru-id="${b.id}" aria-label="Başvuru durumu">
              ${secenekler}
            </select>
          </div>
        </article>
      `;
    })
    .join('');
}

gelenBasvuruListesiEl.addEventListener('change', async (e) => {
  const selectEl = e.target.closest('.durum-sec');
  if (!selectEl) return;

  const basvuruId = selectEl.dataset.basvuruId;
  const yeniDurum = selectEl.value;

  try {
    const yanit = await fetch(`/api/basvurular/${basvuruId}/durum`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenGetir()}`
      },
      body: JSON.stringify({ durum: yeniDurum })
    });
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'Durum güncellenemedi.');
    }

    mesajGoster(basvuruMesajEl, veri.mesaj, true);
    basvurulariGetir(seciliBasvuruIlanId);
  } catch (hata) {
    mesajGoster(basvuruMesajEl, hata.message, false);
  }
});

basvuruKapatBtn.addEventListener('click', () => {
  basvurularBolumuEl.classList.add('gizli');
  seciliBasvuruIlanId = null;
});

ilanlarimiGetir();