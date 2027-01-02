// The game as an app on the phone: installing it, updating it, playing without a network, and the phone's own back key.
const nav = navigator, mm = q => matchMedia(q).matches;
export const installed = nav.standalone === true || mm('(display-mode:standalone)') || mm('(display-mode:fullscreen)') && !document.fullscreenElement || document.referrer.startsWith('android-app://');
export const iOS = /iP(hone|ad|od)/.test(nav.userAgent) || nav.platform === 'MacIntel' && nav.maxTouchPoints > 1;
const S = { ask:null, reg:null, mine:false, ready:false };
// o: { title:() is the title page quiet, lo, can(how), say(text) }   how: 'ask' the browser can install it, 'ios' by hand, '' not here
export function app(o) {
  if (!window.JV_STANDALONE) return o.can('');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.ask = e; if (!installed) o.can('ask'); }); addEventListener('appinstalled', () => { S.ask = null; o.can(''); o.say('裝好了，以後從桌面點獅子就能玩'); });
  o.can(!installed && iOS ? 'ios' : '');
  if (!('serviceWorker' in nav)) return; const sw = nav.serviceWorker, had = !!sw.controller;
  // A new version is taken only on the title page, never in the middle of a match or while a room is open.
  const take = () => { if (!S.ready || S.mine || !o.title() || !S.reg?.waiting) return; S.mine = true; S.reg.waiting.postMessage({ go:1 }); };
  sw.addEventListener('controllerchange', () => { if (S.mine && !S.done) { S.done = true; location.reload(); } });
  const look = r => { if (r.waiting && sw.controller) { S.ready = true; take(); } r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && sw.controller) { S.ready = true; take(); } }); }); };
  const go = () => sw.register('sw.js', { updateViaCache:'none' }).then(r => { S.reg = r; look(r); let last = Date.now(); setInterval(() => { take(); if (!document.hidden && Date.now() - last > 18e5) { last = Date.now(); r.update().catch(() => {}); } }, 1500); if (installed && nav.connection?.type !== 'cellular' && !nav.connection?.saveData) setTimeout(() => fill(o.lo), 2e4); }).catch(() => {});
  had ? go() : setTimeout(go, 6000); // the first visit: let the game itself load first
}
export async function install() { const a = S.ask; if (!a) return false; S.ask = null; a.prompt(); const r = await a.userChoice.catch(() => 0); return r?.outcome === 'accepted'; }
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
