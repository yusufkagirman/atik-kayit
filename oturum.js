// Yönetim sayfalarının oturumu: bitmesine bir dakika kala sessizce yenilenir, yönetici saat başı girişe atılmaz.
// Belirteçler sessionStorage'da kalır; sekme kapanınca oturum da kapanır.
window.Oturum = (() => {
  let suren = null;
  const yaz = j => {
    sessionStorage.setItem('tok', j.access_token);
    sessionStorage.setItem('yen', JSON.stringify({r: j.refresh_token, b: Date.now() + (j.expires_in || 3600) * 1000}));
    return j.access_token;
  };
  const sil = () => { sessionStorage.removeItem('tok'); sessionStorage.removeItem('yen'); };
  const istek = async r => {
    try {
      const y = await fetch(CFG.URL + '/auth/v1/token?grant_type=refresh_token', {method: 'POST', headers: {apikey: CFG.ANON, 'Content-Type': 'application/json'}, body: JSON.stringify({refresh_token: r})});
      if (y.ok && sessionStorage.getItem('tok')) yaz(await y.json());   // bu arada çıkış yapıldıysa geri açma
    } catch {}                                                          // bağlantı yoksa eski belirteçle devam; süresi dolduysa sunucu 401 verir
  };
  // Geçerli belirteci verir; gerekiyorsa önce yeniler (aynı anda tek yenileme).
  async function taze() {
    const y = JSON.parse(sessionStorage.getItem('yen') || 'null');
    if (y?.r && Date.now() > y.b - 60000) await (suren ||= istek(y.r).finally(() => { suren = null; }));
    return sessionStorage.getItem('tok');
  }
  return {yaz, sil, taze};
})();
