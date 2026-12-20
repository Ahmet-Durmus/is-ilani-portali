function tokenGetir() {
  return localStorage.getItem('token');
}

function kullaniciGetir() {
  const veri = localStorage.getItem('kullanici');
  if (!veri) return null;
  try {
    return JSON.parse(veri);
  } catch {
    return null;
  }
}

function oturumKaydet(token, kullanici) {
  localStorage.setItem('token', token);
  localStorage.setItem('kullanici', JSON.stringify(kullanici));
}

function oturumKapat() {
  localStorage.removeItem('token');
  localStorage.removeItem('kullanici');
  window.location.href = 'index.html';
}

function guvenliMetin(metin) {
  const div = document.createElement('div');
  div.textContent = metin || '';
  return div.innerHTML;
}

function navbarGuncelle() {
  const navMenu = document.getElementById('nav-menu');
  if (!navMenu) return;

  const kullanici = kullaniciGetir();
  const mevcutSayfa = window.location.pathname.split('/').pop() || 'index.html';

  if (!kullanici) {
    navMenu.innerHTML = `
      <a href="index.html" class="${mevcutSayfa === 'index.html' ? 'aktif' : ''}">İlanlar</a>
      <a href="giris.html" class="${mevcutSayfa === 'giris.html' ? 'aktif' : ''}">Giriş Yap</a>
      <a href="kayit.html" class="btn btn-birincil">Kayıt Ol</a>
    `;
    return;
  }

  const gorunenAd = kullanici.ad_soyad || kullanici.sirket_adi || kullanici.email;
  const panelLink =
    kullanici.rol === 'isveren'
      ? `<a href="isveren-panel.html" class="${mevcutSayfa === 'isveren-panel.html' ? 'aktif' : ''}">İşveren Paneli</a>`
      : `<a href="aday-panel.html" class="${mevcutSayfa === 'aday-panel.html' ? 'aktif' : ''}">Başvurularım</a>`;

  navMenu.innerHTML = `
    <a href="index.html" class="${mevcutSayfa === 'index.html' ? 'aktif' : ''}">İlanlar</a>
    ${panelLink}
    <a href="profil.html" class="${mevcutSayfa === 'profil.html' ? 'aktif' : ''}">Profilim</a>
    <span class="kullanici-etiket">${guvenliMetin(gorunenAd)}</span>
    <button type="button" id="cikis-btn" class="btn btn-ikincil">Çıkış Yap</button>
  `;

  const cikisBtn = document.getElementById('cikis-btn');
  if (cikisBtn) {
    cikisBtn.addEventListener('click', oturumKapat);
  }
}

document.addEventListener('DOMContentLoaded', navbarGuncelle);