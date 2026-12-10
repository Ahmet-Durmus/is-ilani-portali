const jwt = require('jsonwebtoken');

// Gelen istekteki JWT biletini doğrular
function kimlikDogrula(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN" yapısından token'ı alır

  if (!token) {
    return res.status(401).json({ hata: 'Erişim reddedildi. Oturum bileti (token) bulunamadı.' });
  }

  try {
    const cozulmus = jwt.verify(token, process.env.JWT_SECRET);
    req.kullanici = cozulmus;
    next();
  } catch (err) {
    return res.status(403).json({ hata: 'Geçersiz veya süresi dolmuş oturum bileti.' });
  }
}

// Sadece belirli rolün (isveren veya aday) girebileceği işlemler için yetki kontrolü
function rolKontrol(izinliRol) {
  return (req, res, next) => {
    if (!req.kullanici || req.kullanici.rol !== izinliRol) {
      return res.status(403).json({ hata: 'Bu işlem için yetkiniz bulunmamaktadır.' });
    }
    next();
  };
}

module.exports = { kimlikDogrula, rolKontrol };