let seciliRol = 'aday';

const sekmeler = document.querySelectorAll('.rol-sekme');
const girisForm = document.getElementById('giris-form');
const mesajEl = document.getElementById('giris-mesaj');

sekmeler.forEach((btn) => {
  btn.addEventListener('click', () => {
    sekmeler.forEach((s) => s.classList.remove('aktif'));
    btn.classList.add('aktif');
    seciliRol = btn.dataset.rol;
    mesajEl.classList.add('gizli');
  });
});

girisForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  mesajEl.classList.add('gizli');
  mesajEl.classList.remove('mesaj-basari');

  const email = document.getElementById('giris-email').value.trim();
  const sifre = document.getElementById('giris-sifre').value;

  try {
    const yanit = await fetch(`/api/auth/${seciliRol}/giris`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, sifre })
    });

    const veri = await yanit.json();
    if (!yanit.ok) {
      throw new Error(veri.hata || 'Giriş yapılamadı.');
    }

    oturumKaydet(veri.token, veri.kullanici);
    mesajEl.textContent = 'Giriş başarılı! Yönlendiriliyorsunuz...';
    mesajEl.classList.add('mesaj-basari');
    mesajEl.classList.remove('gizli');

    setTimeout(() => {
      window.location.href = 'index.html';
    }, 700);
  } catch (hata) {
    mesajEl.textContent = hata.message;
    mesajEl.classList.remove('gizli');
  }
});