const kullanici = kullaniciGetir();
if (!kullanici || !tokenGetir()) {
  window.location.href = 'giris.html';
}

const rolRozetEl = document.getElementById('profil-rol-rozet');
const tarihEl = document.getElementById('profil-tarih');
const mesajEl = document.getElementById('profil-mesaj');
const profilForm = document.getElementById('profil-form');
const emailInput = document.getElementById('profil-email');

const adayAlanlari = document.getElementById('aday-profil-alanlari');
const isverenAlanlari = document.getElementById('isveren-profil-alanlari');

const adInput = document.getElementById('profil-ad');
const telefonInput = document.getElementById('profil-telefon');
const ozgecmisInput = document.getElementById('profil-ozgecmis');

const sirketInput = document.getElementById('profil-sirket');
const sehirInput = document.getElementById('profil-sehir');
const aciklamaInput = document.getElementById('profil-aciklama');

let aktifRol = kullanici ? kullanici.rol : null;

function mesajGoster(metin, basariliMi = false) {
  mesajEl.textContent = metin;
  mesajEl.classList.remove('gizli', 'mesaj-basari');
  if (basariliMi) mesajEl.classList.add('mesaj-basari');
}

async function profiliYukle() {
  try {
    const yanit = await fetch('/api/profil', {
      headers: { Authorization: `Bearer ${tokenGetir()}` }
    });
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'Profil bilgileri alınamadı.');
    }

    aktifRol = veri.rol;
    const p = veri.profil;

    emailInput.value = p.email || '';
    const kayitTarihi = new Date(p.olusturma_tarihi).toLocaleDateString('tr-TR');
    tarihEl.textContent = `Kayıt Tarihi: ${kayitTarihi}`;

    if (aktifRol === 'isveren') {
      rolRozetEl.textContent = 'İşveren Hesabı';
      isverenAlanlari.classList.remove('gizli');
      adayAlanlari.classList.add('gizli');
      sirketInput.required = true;
      adInput.required = false;

      sirketInput.value = p.sirket_adi || '';
      sehirInput.value = p.sehir || '';
      aciklamaInput.value = p.aciklama || '';
    } else {
      rolRozetEl.textContent = 'Aday Hesabı';
      adayAlanlari.classList.remove('gizli');
      isverenAlanlari.classList.add('gizli');
      adInput.required = true;
      sirketInput.required = false;

      adInput.value = p.ad_soyad || '';
      telefonInput.value = p.telefon || '';
      ozgecmisInput.value = p.ozgecmis_ozeti || '';
    }

    profilForm.classList.remove('gizli');
  } catch (hata) {
    rolRozetEl.textContent = 'Hata';
    mesajGoster(hata.message, false);
  }
}

profilForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  mesajEl.classList.add('gizli');

  let govde;
  if (aktifRol === 'isveren') {
    govde = {
      sirket_adi: sirketInput.value.trim(),
      sehir: sehirInput.value.trim(),
      aciklama: aciklamaInput.value.trim()
    };
  } else {
    govde = {
      ad_soyad: adInput.value.trim(),
      telefon: telefonInput.value.trim(),
      ozgecmis_ozeti: ozgecmisInput.value.trim()
    };
  }

  try {
    const yanit = await fetch('/api/profil', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenGetir()}`
      },
      body: JSON.stringify(govde)
    });
    const veri = await yanit.json();

    if (!yanit.ok) {
      throw new Error(veri.hata || 'Profil güncellenemedi.');
    }

    // Yeni isim/şirket adını localStorage ve üst menüde anında güncelle
    if (veri.kullanici) {
      oturumKaydet(tokenGetir(), veri.kullanici);
      navbarGuncelle();
    }

    mesajGoster(veri.mesaj, true);
  } catch (hata) {
    mesajGoster(hata.message, false);
  }
});

profiliYukle();