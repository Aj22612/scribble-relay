/* Optional seasonal artwork. A preference belongs to this player on this device. */
(() => {
  'use strict';
  const end = Date.parse('2027-01-01T00:00:00-05:00');
  const root = document.documentElement;
  const tint = document.querySelector('meta[name="theme-color"]');
  const originalTint = tint?.content;
  const game = document.currentScript?.hasAttribute('data-game');
  const flight = game && window.location.pathname.startsWith('/far-out');
  const stores = [], transient = new Map();
  for (const name of ['localStorage','sessionStorage']) {
    try { if (window[name]) stores.push(window[name]); } catch {}
  }
  let lastPlayer;
  try { lastPlayer = stores[0]?.getItem('sa-session') && JSON.parse(stores[0]?.getItem('sa-user') || 'null')?.id; } catch {}
  function key() {
    const id = window.SA?.user ? window.SA.user()?.id : lastPlayer;
    return 'sa-seasonal:' + (id || 'guest');
  }
  function enabled() {
    const k = key();
    if (transient.has(k)) return transient.get(k);
    for (const storage of [...stores].reverse()) {
      try {
        const value = storage.getItem(k);
        if (value !== null) return value !== 'off';
      } catch {}
    }
    return true;
  }
  function set(enable) {
    const k = key();
    let saved = false;
    for (const storage of stores) {
      try {
        storage.setItem(k, enable ? 'on' : 'off');
        if (storage.getItem(k) === (enable ? 'on' : 'off')) { saved = true; if (storage === stores[0] && stores[1]) {try { stores[1].removeItem(k); } catch {}} break; }
      } catch {}
    }
    if (saved) transient.delete(k);
    else transient.set(k,!!enable);
    refresh();
    return saved;
  }

  // Only swap art from the site catalog. Uploaded photos, costumes and user input
  // are left alone. Keep each original URL as the image's built-in fallback.
  const sources = new Map();
  const plain = key => '/arcade/yuletide-' + key + '.webp';
  const responsive = (key, small, large) =>
    plain(key + '-sm') + ' ' + small + 'w, ' + plain(key) + ' ' + large + 'w';
  for (const key of ['scribble','jokejam','scamhammer','farout','fire','oddone','dash']) {
    const wide = ['fire','oddone','dash'].includes(key) ? 1100 : 1120;
    sources.set('/arcade/' + key + '.webp', responsive(key,640,wide));
    sources.set('/arcade/' + key + '-sm.webp', plain(key + '-sm'));
  }
  if (game) for (const key of ['scribble','jokejam','scamhammer']) {
    sources.set('/arcade/' + key + '-hero.webp',plain(key+'-hero'));
  }
  sources.set('/arcade/pad.svg',plain('pad'));
  sources.set('/arcade/join.svg',plain('join'));
  sources.set('/arcade/club.webp',responsive('club',800,1350));
  sources.set('/arcade/desk.webp',plain('desk'));
  sources.set('/arcade/banner.webp',responsive('banner',1050,1983));

  const originals = new WeakMap();
  const selector = 'img[src^="/arcade/"]';
  function restore(img) {
    if (!originals.has(img)) return;
    const saved = originals.get(img);
    originals.delete(img);
    img.removeEventListener('error', fallback);
    if (saved === null) img.removeAttribute('srcset');
    else img.setAttribute('srcset', saved);
  }
  function fallback(e) { restore(e.currentTarget); }
  function dress(img) {
    if (originals.has(img)) return;
    const candidate = img.matches('.identity .frame .pin') ? plain('holly') : sources.get(img.getAttribute('src'));
    if (!candidate) return;
    originals.set(img, img.getAttribute('srcset'));
    img.addEventListener('error', fallback, { once:true });
    img.setAttribute('srcset', candidate);
  }
  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.matches(selector)) dress(node);
    else node.querySelectorAll(selector).forEach(dress);
  }
  // Profile rendering, room cards and help dialogs all insert art after startup.
  const observer = new MutationObserver(changes => {
    for (const change of changes) change.addedNodes.forEach(scan);
  });
  let timer, sheet, failed = false;
  function removeTheme() {
    clearTimeout(timer);
    if (!sheet) return;
    observer.disconnect();
    if (!flight) root.querySelectorAll(selector).forEach(restore);
    root.removeAttribute('data-holiday');
    if (tint) tint.content = originalTint;
    sheet.remove();
    sheet = null;
  }
  function applyTheme() {
    if (sheet || failed) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = game ? '/arcade/yuletide-games.css' : '/arcade/yuletide.css';
    link.setAttribute('blocking','render');
    link.addEventListener('error', () => {
      if (sheet === link) { failed = true; removeTheme(); }
    }, { once:true });
    sheet = link;
    root.setAttribute('data-holiday','christmas');
    if (tint) tint.content = '#07382f';
    // Flight artwork lives entirely in the menu CSS. Never observe the world renderer.
    if (!flight) {
      observer.observe(root, { childList:true, subtree:true });
      scan(root);
    }
    document.head.append(link);
  }
  function refresh() {
    clearTimeout(timer);
    const prefer = enabled(), remaining = end - Date.now();
    if (prefer && remaining > 0) {
      applyTheme();
      timer = setTimeout(refresh, Math.min(remaining,86400000));
    } else removeTheme();
    const toggle = document.getElementById('seasonal-themes');
    if (toggle) toggle.setAttribute('aria-checked',String(prefer));
  }
  window.ArcadeSeason = {enabled,set,refresh};
  window.addEventListener('pageshow', refresh);
  window.addEventListener('focus', refresh);
  window.addEventListener('storage', e => {
    if (!e.key || e.key === key()) { transient.delete(key()); refresh(); }
  });
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('DOMContentLoaded', () => {
    window.SA?.onChange?.(refresh);
    refresh();
  }, {once:true});
  refresh();
})();
