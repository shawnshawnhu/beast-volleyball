// The game as an app on the phone: installing it, updating it, playing without a network, and the phone's own back key.
const nav = navigator, mm = q => matchMedia(q).matches;
export const installed = nav.standalone === true || mm('(display-mode:standalone)') || mm('(display-mode:fullscreen)') && !document.fullscreenElement || document.referrer.startsWith('android-app://');
export const iOS = /iP(hone|ad|od)/.test(nav.userAgent) || nav.platform === 'MacIntel' && nav.maxTouchPoints > 1;
const S = { reg:null, mine:false, ready:false };
// how to install by hand, where the browser does not offer it (the browser's own offer comes while the game is still loading: index.html keeps it in JV_ASK)
const by = iOS ? (/Line\/|FBAN|FBAV|Instagram/.test(nav.userAgent) ? 'app' : 'ios') : /Line\/|FBAN|FBAV|Instagram|; wv\)/.test(nav.userAgent) ? 'app' : /Android/.test(nav.userAgent) ? 'and' : 'pc';
export const HOW = { ios:[['share', '用 Safari 開這一頁，按', '分享', '找不到的話，先按「⋯」'], ['plus', '往下滑，按', '加入主畫面'], ['ok', '按右上角的', '加入']], and:[['dots', '按瀏覽器右上角的', '⋮', '三星瀏覽器在右下角'], ['plus', '按', '加到主畫面', '有的手機寫「安裝應用程式」'], ['ok', '按', '安裝']], app:[['dots', '這裡不能裝，先按右上或右下角的', '選單'], ['share', '按', '用瀏覽器開啟'], ['plus', '打開後，再按一次', '裝成 App']], pc:[['plus', '用 Chrome 或 Edge 開這一頁，看', '網址列右邊'], ['ok', '按那個', '安裝圖示']] };
export const steps = () => ({ L:HOW[by], ios:by === 'ios' });
// o: { title:() is the title page quiet, lo, can(yes), say(text) }
export function app(o) {
  if (!window.JV_STANDALONE) return o.can(false);
  addEventListener('appinstalled', () => { window.JV_ASK = null; o.can(false); o.say('裝好了，以後從桌面點獅子就能玩'); });
  o.can(!installed);
  if (!('serviceWorker' in nav)) return; const sw = nav.serviceWorker, had = !!sw.controller;
  // A new version is taken only on the title page, never in the middle of a match or while a room is open.
  const take = () => { if (!S.ready || S.mine || !o.title() || !S.reg?.waiting) return; S.mine = true; S.reg.waiting.postMessage({ go:1 }); };
  sw.addEventListener('controllerchange', () => { if (S.mine && !S.done) { S.done = true; location.reload(); } });
  const look = r => { if (r.waiting && sw.controller) { S.ready = true; take(); } r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && sw.controller) { S.ready = true; take(); } }); }); };
  const go = () => sw.register('sw.js', { updateViaCache:'none' }).then(r => { S.reg = r; look(r); let last = Date.now(); setInterval(() => { take(); if (!document.hidden && Date.now() - last > 18e5) { last = Date.now(); r.update().catch(() => {}); } }, 1500); if (installed && nav.connection?.type !== 'cellular' && !nav.connection?.saveData) setTimeout(() => fill(o.lo), 2e4); }).catch(() => {});
  had ? go() : setTimeout(go, 6000); // the first visit: let the game itself load first
}
export async function install() { const a = window.JV_ASK; if (!a) return 'hand'; window.JV_ASK = null; a.prompt(); const r = await a.userChoice.catch(() => 0); return r?.outcome === 'accepted' ? 'yes' : 'no'; }
const ask = async (m, on) => { const w = (await nav.serviceWorker?.ready)?.active; if (!w) return; const c = new MessageChannel(); c.port1.onmessage = e => on(e.data); w.postMessage(m, [c.port2]); };
export const canStore = () => !!window.JV_STANDALONE && 'serviceWorker' in nav;
export const have = lo => new Promise(r => { if (!canStore()) return r(null); setTimeout(() => r(null), 4000); ask({ have:1, lo }, r); });
let busy = null; export const fill = (lo, on) => { if (on) busy = on; if (fill.run) return; fill.run = true; ask({ fill:1, lo }, d => { if (d.ok || d.bad) fill.run = false; busy?.(d); }); };
// Back key / back swipe. back() does one step back inside the game and returns false on the title page, where a second press leaves.
export function backKey(back, say) {
  let armed = false, out = 0; const arm = () => { if (armed || out) return; armed = true; history.pushState({ jv:1 }, ''); };
  addEventListener('pointerup', arm, true);
  addEventListener('popstate', () => { armed = false; if (back() !== false) return arm(); say('再按一次返回，離開遊戲'); clearTimeout(out); out = setTimeout(() => { out = 0; arm(); }, 2500); });
}
