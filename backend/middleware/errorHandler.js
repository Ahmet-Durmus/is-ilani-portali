// Tanımlı olmayan API uç noktaları için 404 JSON yanıtı döndürür
function apiBulunamadi(req, res) {
  res.status(404).json({
    hata: 'İstenen API uç noktası bulunamadı.',
    adres: req.originalUrl
  });
}

// Merkezi hata yakalayıcı (bozuk JSON veya beklenmeyen sunucu hataları)
function genelHataYakalayici(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      hata: 'Geçersiz JSON formatı gönderildi.'
    });
  }

  console.error('Sunucu Hatası:', err.stack || err.message);

  const durumKodu = err.status || 500;
  res.status(durumKodu).json({
    hata: err.message || 'Beklenmeyen bir sunucu hatası oluştu.'
  });
}

module.exports = { apiBulunamadi, genelHataYakalayici };