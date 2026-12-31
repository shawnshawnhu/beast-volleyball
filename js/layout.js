// The game lays itself out against `view`, not the window: on a phone held upright the whole page is turned 90° so it always fills the screen in landscape.
export const view = { w:innerWidth, h:innerHeight, rot:false };
let rules = null; const root = document.documentElement;
function collect() { rules = []; for (const s of document.styleSheets) { let r; try { r = s.cssRules; } catch { continue; } for (const q of r) if (q.type === 4 && /width|height|orientation/.test(q.media.mediaText)) rules.push([q, q.media.mediaText]); } }
const test = (t, w, h) => t.split(',').some(p => [...p.matchAll(/\(\s*([a-z-]+)\s*:\s*([^)]+)\)/g)].every(([, k, v]) => { const n = parseFloat(v); v = v.trim(); return k === 'max-width' ? w <= n : k === 'min-width' ? w >= n : k === 'max-height' ? h <= n : k === 'min-height' ? h >= n : k === 'orientation' ? v === (h >= w ? 'portrait' : 'landscape') : matchMedia(`(${k}:${v})`).matches; }));
export function layout(turn) {
  const W = innerWidth, H = innerHeight; if (rules && (W < 60 || H < 60)) return false; // a window being minimised or switched away
  const rot = !!turn && H > W, w = rot ? H : W, h = rot ? W : H; if (rules && w === view.w && h === view.h && rot === view.rot) return false;
  if (!rules) collect(); Object.assign(view, { w, h, rot }); for (const [q, t] of rules) { const m = test(t, w, h) ? 'all' : 'not all'; if (q.media.mediaText !== m) q.media.mediaText = m; }
  root.style.setProperty('--vw', w / 100 + 'px'); root.style.setProperty('--vh', h / 100 + 'px'); root.classList.toggle('rot', rot);
  const a = document.getElementById('app').style; a.width = rot ? w + 'px' : ''; a.height = rot ? h + 'px' : ''; a.transform = rot ? `translateX(${h}px) rotate(90deg)` : ''; return true;
}
export const pt = e => view.rot ? { x:e.clientY, y:view.h - e.clientX } : { x:e.clientX, y:e.clientY };
// ---- real full screen, where the browser allows it
const de = document, req = root.requestFullscreen || root.webkitRequestFullscreen;
export const canFull = () => !!req && !!(de.fullscreenEnabled ?? de.webkitFullscreenEnabled), isFull = () => !!(de.fullscreenElement || de.webkitFullscreenElement);
export async function goFull() { if (!canFull() || isFull()) return; try { await req.call(root, { navigationUI:'hide' }); await screen.orientation?.lock?.('landscape'); } catch {} }
export function toggleFull() { if (isFull()) (de.exitFullscreen || de.webkitExitFullscreen).call(de); else goFull(); }
