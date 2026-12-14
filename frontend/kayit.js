let seciliRol = 'aday';

const sekmeler = document.querySelectorAll('.rol-sekme');
const adayAlanlari = document.getElementById('aday-alanlari');
const isverenAlanlari = document.getElementById('isveren-alanlari');
const adayAdInput = document.getElementById('aday-ad');
const isverenSirketInput = document.getElementById('isveren-sirket');
const kayitForm = document.getElementById('kayit-form');
const mesajEl = document.getElementById('kayit-mesaj');

sekmeler.forEach((btn) => {
  btn.addEventListener('click', () => {
    sekmeler.forEach((s) => s.classList.remove('aktif'));
    btn.classList.add('aktif');
    seciliRol = btn.dataset.rol;
    mesajEl.classList.add('gizli');

    if (seciliRol === 'aday') {
      adayAlanlari.classList.remove('gizli');
      isverenAlanlari.classList.add('gizli');
      adayAdInput.required = true;
      isverenSirketInput.required = false;
    } else {
      adayAlanlari.classList.add('gizli');
      isverenAlanlari.classList.remove('gizli');
      adayAdInput.required = false;
      isverenSirketInput.required = true;
    }
  });
});

kayitForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  mesajEl.classList.add('gizli');
  mesajEl.classList.remove('mesaj-basari');

  const email = document.getElementById('kayit-email').value.trim();
  const sifre = document.getElementById('kayit-sifre').value;

  let govde;
  if (seciliRol === 'aday') {
    govde = {
      ad_soyad: adayAdInput.value.trim(),
      telefon: document.getElementById('aday-telefon').value.trim(),
      ozgecmis_ozeti: document.getElementById('aday-ozgecmis').value.trim(),
      email,
      sifre
    };
  } else {
    govde = {
      sirket_adi: isverenSirketInput.value.trim(),
      sehir: document.getElementById('isveren-sehir').value.trim(),
      aciklama: document.getElementById('isveren-aciklama').value.trim(),
      email,
      sifre
    };
  }

  try {
    const yanit = await fetch(`/api/auth/${seciliRol}/kayit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(govde)
    });

    const veri = await yanit.json();
    if (!yanit.ok) {
      throw new Error(veri.hata || 'Kayıt oluşturulamadı.');
    }

    mesajEl.textContent = `${veri.mesaj} Giriş sayfasına yönlendiriliyorsunuz...`;
    mesajEl.classList.add('mesaj-basari');
    mesajEl.classList.remove('gizli');
    kayitForm.reset();

    setTimeout(() => {
      window.location.href = 'giris.html';
    }, 1200);
  } catch (hata) {
    mesajEl.textContent = hata.message;
    mesajEl.classList.remove('gizli');
  }
});