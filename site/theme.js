// 画面がちらつかないよう、保存された見た目の設定を先に反映（決められた値だけ使う）
(function(){
  // 他のサイトに埋め込まれて操作される「クリックジャッキング」を防ぐ
  if (window.top !== window.self) { document.documentElement.style.display = 'none'; try { window.top.location = window.self.location.href; } catch (e) {} return; }
  try{
    var s = JSON.parse(localStorage.getItem('mynews.settings') || '{}') || {}, r = document.documentElement;
    if (s.theme === 'light' || s.theme === 'dark') r.dataset.theme = s.theme;
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) r.style.setProperty('--accent', s.accent);
    if (Number.isInteger(s.size) && s.size >= 13 && s.size <= 24) r.style.setProperty('--fs', s.size + 'px');
    if (['sans','ud','round','serif'].indexOf(s.font) >= 0) r.dataset.font = s.font;
  }catch(e){}
})();
