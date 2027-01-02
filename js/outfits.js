// Wardrobe: every athlete has a signature outfit; players may also pick any cut print and palette.
import * as THREE from 'three';
import { PERSONA } from './persona.js';
import { byId } from './roster.js';
// id | print | palette (base, second, accent, number) | shorts | sock print
const T = `
tiger|claw|#ff7a1a,#1b1512,#ffd23c,#ffffff|#1b1512
rabbit|star|#ffd3df,#ff5d86,#ffffff,#d9305f|#ffffff
bear|mountain|#1f3a8a,#dfeaf7,#ffd23c,#ffffff|#12214f
lcat|leaf|#2e4a2f,#5f7f3c,#e0a82e,#fff3d0|#2a2118
fox|flame|#7a1420,#ff5a1f,#ffc23c,#fff1d6|#1d1013
magpie|wind|#1746b8,#7fb4ff,#ffffff,#ffffff|#0f1c3f
deer|forest|#e9dfc6,#3b7a4a,#c4793d,#2b4a30|#3b5a3c
pango|scale|#35b8a4,#1c6b66,#f5e2b8,#ffffff|#274a55
monkey|banana|#ffd23c,#f0483e,#5a3a1a,#c22a22|#f0483e
ele|paisley|#6a46c9,#ffc83a,#e84a8a,#ffe9a8|#3c2680
lion|royal|#8f1420,#ffc83a,#fff1c9,#ffe08a|#2a0b10
panda|bamboo|#f3f7ea,#5aa83e,#1b1b1f,#1b1b1f|#1b1b1f
redpanda|check|#4fae5a,#fff6ea,#c9502a,#ffffff|#5a2614
wolf|moon|#1b2233,#8fb4e0,#dfeaff,#dfeaff|#10141f
shiba|rising|#ffffff,#e23b3b,#1f3a8a,#e23b3b|#1f3a8a
cat|fish|#7a5cc0,#ffb35c,#fff0d8,#fff0d8|#4c3a80
siam|tux|#12151f,#58b7e6,#ffffff,#58b7e6|#12151f
cheetah|bolt|#16181d,#ffb02e,#ffffff,#ffb02e|#16181d
cloud|cloud|#4a5668,#aebccb,#e8ddc4,#ffffff|#2b323f
raccoon|bandit|#2a2d38,#e8e8ee,#ffd23c,#ffd23c|#2a2d38
otter|wave|#18a0c4,#ffffff,#ffd23c,#ffffff|#0f5f86
squirrel|acorn|#ffb347,#8a4a1c,#4fae5a,#6b3412|#6b3412
hamster|dots|#ffe3ec,#ff8fb0,#ffffff,#e0557f|#ff8fb0
koala|sleep|#8fa5c9,#e8eefb,#ffe28a,#ffffff|#5a6f98
kanga|champ|#c92a2a,#ffffff,#ffc83a,#ffffff|#ffffff
boar|smash|#5a2f22,#ff6a2a,#e8d3b0,#ffd9a0|#2a1610
buffalo|paddy|#3f6f4a,#c9d98a,#7fc4d9,#fff6d0|#2b4a5a
serow|cliff|#7a8a92,#3f4f58,#4a9d5e,#ffffff|#2e3a40
sheep|cloud|#bfe6fb,#ffffff,#ffd3e2,#2f7fb0|#ffffff
horse|royal|#17181f,#d9a441,#ffffff,#d9a441|#17181f
zebra|op|#ffffff,#101014,#ff3b6b,#ff3b6b|#101014
giraffe|argyle|#f7e3b5,#a35c26,#3f7a5a,#7a3f16|#7a3f16
rhino|steel|#5d6f86,#aebccd,#ff9a2a,#ffffff|#2f3a4a
hippo|hawaii|#ff8fb3,#3fc4a4,#ffe05a,#ffffff|#2fa588
gorilla|tribal|#1a1a1f,#d8453a,#ffb02e,#ffffff|#7a1c18
sloth|leaf|#6f9a52,#a7c77a,#f0d98a,#fff6d8|#4a5a32
polar|snow|#1c5fa8,#ffffff,#8fd4ff,#ffffff|#12386a
penguin|tux|#15171e,#ffffff,#f08a24,#ffffff|#15171e
owl|galaxy|#2a1f52,#8a6ad6,#ffd98a,#ffe9b8|#1a1336
eagle|wind|#22262f,#f5b51e,#ffffff,#f5b51e|#22262f
parrot|disco|#ffd23c,#e23a2e,#2456d8,#2456d8|#2456d8
rooster|rising|#e8412f,#ffd23c,#fff6e0,#fff6e0|#8a1a14
toucan|hawaii|#16a085,#ff9a1f,#ffe05a,#ffffff|#0f5a4c
frog|rain|#3f8fd6,#c8ecff,#ffe05a,#ffffff|#2b6a3a
croc|scale|#1f3a22,#5fae3a,#d9f05a,#d9f05a|#141f16
turtle|wave|#2f6b5a,#a8d8a0,#e8d9a0,#fff6d0|#24483e
shark|teeth|#10202e,#54b0e8,#ffffff,#ffffff|#0b1520
alpaca|disco|#ff8fc0,#8a5cf0,#fff0a8,#ffffff|#8a5cf0
hedge|spike|#5a3fb0,#b9a2ff,#ff7ab0,#ffffff|#33256a
capy|onsen|#e8f3f5,#2f7f9a,#ff9422,#2f7f9a|#2f5f78
`;
export const SIGNATURE = Object.fromEntries(T.trim().split('\n').map(l => { const [id, print, pal, sh] = l.split('|'); return [id, { print, pal:pal.split(','), shorts:sh }]; }));
export const PRINTS = [['team','隊服'],['own','招牌'],['flame','烈焰'],['bolt','雷電'],['wave','海浪'],['claw','爪痕'],['galaxy','銀河'],['hawaii','夏威夷'],['royal','王者'],['check','格紋'],['op','錯視'],['rising','旭日'],['snow','雪花'],['camo','迷彩'],['disco','迪斯可'],['tux','禮服']];
export const PALS = [['own','原色',null,null],['red','赤',['#d42a2f','#7c0f16','#ffd34d','#ffffff'],'#1c1c22'],['navy','深藍',['#1b2f6b','#4f7fe0','#ffffff','#ffffff'],'#121d42'],['white','白',['#f6f7f9','#c9d2de','#1f3a8a','#1f3a8a'],'#1f3a8a'],['black','黑金',['#15161b','#ffc83a','#ffffff','#ffc83a'],'#15161b'],['mint','薄荷',['#a5ecd3','#1f9a7a','#ffffff','#0f5f4c'],'#1f7a62'],['violet','紫',['#5a34b0','#ff7ad0','#ffe26a','#ffffff'],'#2c1a5c'],['sky','天空',['#6cc4f5','#ffffff','#ffd23c','#134a7a'],'#ffffff'],['lime','萊姆',['#c8f03a','#1a1d16','#ff4a8a','#1a1d16'],'#1a1d16'],['sakura','櫻',['#ffd9e6','#f0588a','#ffffff','#c02a5e'],'#c02a5e'],['orange','橘',['#ff7a1f','#2a1a10','#ffffff','#ffffff'],'#2a1a10']];
// ---- volleyball gear: h headgear, s arm sleeves, k knee pads, w white tape, t kinesiology tape, g gear colour, x character props
export const GEAR = {
  h:['頭套', [['none','無'],['band','頭帶'],['wide','寬版頭套']]], s:['袖套', [['none','無'],['one','單手'],['both','雙手']]], k:['護膝', [['white','白'],['black','黑'],['gear','同裝備色'],['none','無']]],
  w:['白貼', [['none','無'],['finger','手指'],['wrist','手腕'],['both','手指加手腕']]], t:['肌貼', [['none','無'],['arm','手臂'],['leg','小腿'],['all','手臂加小腿']]], x:['招牌配件', [['min','簡單'],['full','全部'],['off','不戴']]] };
export const GCOL = [['team','隊色'],['black','#17191f'],['white','#f7f6f2'],['red','#e02f38'],['blue','#2b63e0'],['pink','#ff6fa5'],['lime','#b9ec2f'],['orange','#ff8a1f'],['violet','#7a4ee0'],['own','角色色']];
const BYST = { fierce:['band','none','black','finger','arm'], hyper:['band','none','white','finger','leg'], proud:['none','both','black','wrist','none'], sneak:['wide','one','black','none','none'], sly:['none','one','white','finger','none'], cool:['none','one','black','wrist','none'], elegant:['none','both','white','finger','none'], shy:['wide','both','white','finger','leg'], goofy:['band','none','white','none','all'], king:['none','one','white','wrist','none'], lazy:['none','none','black','none','leg'], zen:['none','none','white','finger','arm'] };
export function defFit(id) { const [h, s, k, w, t] = BYST[PERSONA[id].stance] ?? BYST.cool; return { p:'team', c:'own', h, s, k, w, t, g:'team', x:'min' }; }
// one kit for the whole team: kits[0] for whoever plays on this device, kits[1] for the second player of a shared one. Only the taping stays personal
const DKIT = { p:'team', c:'own', h:'band', s:'none', k:'black', g:'team' }, kits = [0, 1].map(n => { try { return JSON.parse(localStorage.getItem('jv_kit' + n) || '{}') ?? {}; } catch { return {}; } });
export const kitOf = n => ({ ...DKIT, ...(kits[n] ?? {}) }), fitOf = (id, n) => cleanFit(id, { ...defFit(id), ...kitOf(n) });
export const getFit = id => fitOf(id, -1);
export function setKit(n, p) { kits[n] = p ? { ...kits[n], ...p } : {}; try { localStorage.setItem('jv_kit' + n, JSON.stringify(kits[n])); } catch {} }
// two teams in nearly the same colour could not be told apart: the second one changes
const baseOf = (c, t) => (PALS.find(p => p[0] === c)?.[2] ?? TEAM[t].pal)[0], far = (a, b) => { const q = [a, b].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1], q[0][2] - q[1][2]) > 110; };
export const awayCol = (c0, c1) => far(baseOf(c0, 0), baseOf(c1, 1)) ? c1 : ['own', 'navy', 'red', 'black'].find(c => far(baseOf(c0, 0), baseOf(c, 1))) ?? 'navy';
const okv = (k, v, d) => GEAR[k][1].some(q => q[0] === v) ? v : d;
export function cleanFit(id, f = {}) { const d = defFit(id), o = {}; for (const k in GEAR) o[k] = okv(k, f?.[k], d[k]); o.g = GCOL.some(q => q[0] === f?.g) ? f.g : d.g; o.p = PRINTS.some(q => q[0] === f?.p) ? f.p : 'team'; o.c = PALS.some(q => q[0] === f?.c) ? f.c : 'own'; return o; }
export const gearCol = (id, g, team) => g === 'own' ? byId[id].col : g === 'team' || !g ? ['#e02f38', '#2b52c4'][team] : GCOL.find(q => q[0] === g)?.[1] ?? '#17191f';
const TEAM = [{ pal:['#d42a2f','#8d1219','#ffd34d','#ffffff'], shorts:'#1c1c22' }, { pal:['#f4f5f7','#cfd5de','#1f3a8a','#1f3a8a'], shorts:'#1f3a8a' }];
export function resolve(id, f, team) {
  const s = SIGNATURE[id], P = PALS.find(p => p[0] === f?.c), k = f?.p ?? 'team', print = k === 'own' ? s.print : PRINTS.some(p => p[0] === k) ? k : 'team';
  if (print === 'team') return P?.[2] ? { print:'team', pal:P[2], shorts:P[3] } : { print:'team', ...TEAM[team] };
  return { print, pal:P?.[2] ?? (k === 'own' ? s.pal : TEAM[team].pal), shorts:P?.[3] ?? (k === 'own' ? s.shorts : TEAM[team].shorts) };
}
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const poly = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
const PAINT = { // each paints one 512x512 panel (front or back)
  claw(x, [a, b, c]) { x.fillStyle = b; for (let i = 0; i < 4; i++) { x.beginPath(); const o = 60 + i * 105; x.moveTo(o + 90, -10); x.quadraticCurveTo(o + 40, 200, o - 50, 440); x.quadraticCurveTo(o + 75, 230, o + 128, -10); x.fill(); } x.fillStyle = c; for (let i = 0; i < 4; i++) { const o = 60 + i * 105; x.beginPath(); x.moveTo(o + 130, -10); x.quadraticCurveTo(o + 82, 210, o - 34, 420); x.quadraticCurveTo(o + 90, 220, o + 140, -10); x.fill(); } },
  star(x, [a, b, c], r) { for (let i = 0; i < 26; i++) { const X = r() * 512, Y = r() * 512, R = 12 + r() * 26; x.fillStyle = i % 3 ? b : c; x.beginPath(); for (let k = 0; k < 10; k++) { const t = k * .628 - 1.57 + i, q = k % 2 ? R * .45 : R; x.lineTo(X + Math.cos(t) * q, Y + Math.sin(t) * q); } x.fill(); } },
  mountain(x, [a, b, c]) { x.fillStyle = c; x.beginPath(); x.arc(370, 180, 46, 0, 7); x.fill(); [[.25, 250, .55], [.5, 330, .75], [1, 400, 1]].forEach(([al, y, s], k) => { x.globalAlpha = al; x.fillStyle = b; poly(x, [[0, 512], [0, y + 40], [80, y - 50 * s], [150, y + 10], [250, y - 120 * s], [350, y + 10], [420, y - 70 * s], [512, y + 30], [512, 512]]); }); x.globalAlpha = 1; x.fillStyle = a; poly(x, [[0, 512], [0, 470], [250, 380], [512, 470], [512, 512]]); },
  leaf(x, [a, b, c], r) { for (let i = 0; i < 54; i++) { x.save(); x.translate(r() * 512, r() * 512); x.rotate(r() * 6.3); const L = 34 + r() * 50; x.fillStyle = i % 5 ? b : c; x.globalAlpha = .85; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .4, -L * .32, L, 0); x.quadraticCurveTo(L * .4, L * .32, 0, 0); x.fill(); x.strokeStyle = a; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, 0); x.lineTo(L, 0); x.stroke(); x.restore(); } },
  forest(x, p, r) { const [a, b, c] = p; for (let i = 0; i < 9; i++) { const X = i * 64, h = 90 + r() * 90; x.fillStyle = i % 2 ? b : c; for (let k = 0; k < 3; k++) poly(x, [[X - 42 + k * 9, 500 - k * h * .3], [X + 42 - k * 9, 500 - k * h * .3], [X, 500 - k * h * .3 - h * .55]]); } x.strokeStyle = b; x.lineWidth = 10; x.beginPath(); x.moveTo(0, 150); x.quadraticCurveTo(256, 260, 512, 150); x.stroke(); },
  flame(x, [a, b, c]) { for (const [col, h, o] of [[b, 330, 0], [c, 215, 22]]) { x.fillStyle = col; x.beginPath(); x.moveTo(0, 512); for (let i = 0; i <= 8; i++) { const X = i * 64, y = 512 - h * (.55 + .45 * Math.abs(Math.sin(i * 2.1 + o))); x.quadraticCurveTo(X - 44, 512 - h * .3, X - 14, y); x.quadraticCurveTo(X - 6, 512 - h * .35, X + 20, 512 - h * .28); } x.lineTo(512, 512); x.fill(); } },
  bolt(x, [a, b, c]) { for (const [o, col, s] of [[-70, b, 1.25], [170, c, .55], [260, b, .9]]) { x.save(); x.translate(o, 0); x.scale(s, 1); x.fillStyle = col; poly(x, [[170, -10], [70, 250], [150, 240], [40, 520], [250, 190], [165, 200], [270, -10]]); x.restore(); } },
  wave(x, [a, b, c]) { for (let r = 0; r < 8; r++) for (let i = -1; i < 7; i++) { const X = i * 92 + (r % 2) * 46, Y = 130 + r * 54; for (let k = 4; k > 0; k--) { x.fillStyle = k % 2 ? a : b; x.beginPath(); x.arc(X, Y, k * 12.5, Math.PI, 0); x.fill(); } } x.fillStyle = c; x.beginPath(); x.arc(390, 84, 34, 0, 7); x.fill(); },
  scale(x, [a, b, c]) { for (let r = 0; r < 13; r++) for (let i = -1; i < 10; i++) { const X = i * 60 + (r % 2) * 30, Y = 512 - r * 40; x.fillStyle = (r + i) % 4 ? b : c; x.globalAlpha = .25 + .75 * (1 - r / 13); x.beginPath(); x.moveTo(X - 28, Y - 40); x.quadraticCurveTo(X - 28, Y, X, Y + 6); x.quadraticCurveTo(X + 28, Y, X + 28, Y - 40); x.fill(); } x.globalAlpha = 1; },
  banana(x, [a, b, c], r) { for (let i = 0; i < 20; i++) { x.save(); x.translate((i % 5) * 112 + 30 + (i / 5 | 0) % 2 * 50, (i / 5 | 0) * 128 + 60); x.rotate(i * 1.1); x.lineCap = 'round'; x.strokeStyle = b; x.lineWidth = 19; x.beginPath(); x.arc(0, 0, 32, .3, 2.5); x.stroke(); x.fillStyle = c; x.beginPath(); x.arc(32 * Math.cos(.3), 32 * Math.sin(.3), 6, 0, 7); x.fill(); x.restore(); } },
  paisley(x, [a, b, c], r) { for (let i = 0; i < 16; i++) { x.save(); x.translate((i % 4) * 132 + 40 + (i / 4 | 0) % 2 * 60, (i / 4 | 0) * 134 + 60); x.rotate((i % 2) * 3.1); for (const [s, q] of [[1, b], [.68, c], [.36, b]]) { x.fillStyle = q; x.beginPath(); x.arc(0, 12, 34 * s, 0, Math.PI); x.quadraticCurveTo(-34 * s, -48 * s, 26 * s, -56 * s); x.quadraticCurveTo(0, -28 * s, 34 * s, 12); x.fill(); } x.restore(); } },
  royal(x, [a, b, c]) { x.strokeStyle = b; x.lineWidth = 13; for (const s of [70, 98]) { x.beginPath(); x.moveTo(s, 0); x.quadraticCurveTo(s + 30, 260, s - 10, 512); x.moveTo(512 - s, 0); x.quadraticCurveTo(482 - s, 260, 522 - s, 512); x.lineWidth = s > 80 ? 5 : 13; x.stroke(); } x.fillStyle = b; for (let i = 0; i < 6; i++) for (const X of [30, 482]) { const Y = 60 + i * 80; poly(x, [[X, Y - 24], [X + 16, Y], [X, Y + 24], [X - 16, Y]]); } x.fillStyle = c; for (let i = 0; i < 16; i++) poly(x, [[i * 34, 512], [i * 34 + 17, 474], [i * 34 + 34, 512]]); },
  bamboo(x, [a, b, c], r) { for (let i = 0; i < 6; i++) { const X = 24 + i * 92, W = 18 + r() * 14; for (let k = 0; k < 6; k++) { x.fillStyle = b; x.globalAlpha = .55 + .45 * (i % 2); x.fillRect(X, k * 92 + (i % 2) * 40 - 40, W, 86); } x.globalAlpha = 1; } PAINT.leaf(x, [a, b, b], () => r() ); },
  check(x, [a, b, c]) { x.globalAlpha = .55; for (let i = 0; i < 8; i++) { x.fillStyle = b; x.fillRect(i * 64 + 6, 0, 26, 512); x.fillRect(0, i * 64 + 6, 512, 26); } x.globalAlpha = 1; x.fillStyle = c; for (let i = 0; i < 8; i++) { x.fillRect(i * 64 + 47, 0, 4, 512); x.fillRect(0, i * 64 + 47, 512, 4); } },
  moon(x, [a, b, c], r) { x.fillStyle = c; x.beginPath(); x.arc(256, 170, 118, 0, 7); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(318, 140, 104, 0, 7); x.fill(); for (let i = 0; i < 60; i++) { x.fillStyle = c; x.globalAlpha = r(); x.fillRect(r() * 512, r() * 512, 4, 4); } x.globalAlpha = 1; PAINT.mountain(x, [a, b, 'rgba(0,0,0,0)']); },
  rising(x, [a, b, c]) { x.fillStyle = b; for (let i = 0; i < 16; i += 2) { const t = i / 16 * 6.283, u = t + .3; x.beginPath(); x.moveTo(256, 300); x.lineTo(256 + 800 * Math.cos(t), 300 + 800 * Math.sin(t)); x.lineTo(256 + 800 * Math.cos(u), 300 + 800 * Math.sin(u)); x.fill(); } x.fillStyle = c; x.fillRect(0, 470, 512, 16); },
  fish(x, [a, b, c], r) { for (let i = 0; i < 24; i++) { x.save(); x.translate((i % 4) * 134 + 50 + (i / 4 | 0) % 2 * 60, (i / 4 | 0) * 88 + 44); if (i % 2) x.scale(-1, 1); x.fillStyle = i % 3 ? b : c; x.beginPath(); x.ellipse(0, 0, 32, 15, 0, 0, 7); x.fill(); poly(x, [[24, 0], [50, -16], [50, 16]]); x.fillStyle = a; x.beginPath(); x.arc(-16, -3, 4, 0, 7); x.fill(); x.restore(); } },
  tux(x, [a, b, c], r, back) { if (back) { x.strokeStyle = c; x.lineWidth = 6; x.beginPath(); x.moveTo(256, 240); x.lineTo(256, 512); x.stroke(); return; } x.fillStyle = '#fdfdfb'; poly(x, [[165, 0], [347, 0], [300, 400], [256, 440], [212, 400]]); x.fillStyle = a; poly(x, [[150, 0], [205, 0], [240, 330], [120, 120], [165, 105], [118, 80]]); poly(x, [[362, 0], [307, 0], [272, 330], [392, 120], [347, 105], [394, 80]]); x.strokeStyle = c; x.lineWidth = 4; x.beginPath(); x.moveTo(205, 0); x.lineTo(252, 420); x.moveTo(307, 0); x.lineTo(260, 420); x.stroke(); x.fillStyle = b === '#ffffff' ? c : b; for (const y of [150, 210, 270]) { x.beginPath(); x.arc(256, y, 9, 0, 7); x.fill(); } },
  cloud(x, [a, b, c], r) { for (let i = 0; i < 15; i++) { const X = (i * 137) % 540 - 10, Y = 60 + (i * 89) % 440; x.fillStyle = i % 4 ? b : c; x.globalAlpha = .8; for (const [u, v, q] of [[0, 0, 26], [30, -14, 32], [64, -4, 26], [92, 6, 17], [-24, 8, 16]]) { x.beginPath(); x.arc(X + u, Y + v, q, 0, 7); x.fill(); } x.fillRect(X - 30, Y + 2, 126, 22); } x.globalAlpha = 1; },
  bandit(x, [a, b, c]) { x.fillStyle = b; for (let i = 0; i < 7; i++) x.fillRect(0, 60 + i * 72, 512, 36); },
  acorn(x, [a, b, c]) { for (let i = 0; i < 20; i++) { x.save(); x.translate((i % 5) * 108 + 34 + (i / 5 | 0) % 2 * 50, (i / 5 | 0) * 126 + 60); x.rotate(Math.sin(i * 3) * .6); x.fillStyle = c; x.beginPath(); x.ellipse(0, 10, 19, 26, 0, 0, 7); x.fill(); x.fillStyle = b; x.beginPath(); x.arc(0, -2, 24, Math.PI, 0); x.fill(); x.fillRect(-4, -36, 8, 14); x.restore(); } },
  dots(x, [a, b, c]) { for (let r = 0; r < 9; r++) for (let i = 0; i < 9; i++) { x.fillStyle = (r + i) % 3 ? b : c; x.beginPath(); x.arc(i * 64 + (r % 2) * 32, r * 60 + 20, 16, 0, 7); x.fill(); } },
  sleep(x, [a, b, c], r) { x.textAlign = 'center'; for (let i = 0; i < 18; i++) { const X = (i % 4) * 134 + 40 + (i / 4 | 0) % 2 * 62, Y = (i / 4 | 0) * 104 + 60; if (i % 2) { x.fillStyle = c; x.beginPath(); x.arc(X, Y, 25, 0, 7); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(X + 14, Y - 6, 22, 0, 7); x.fill(); } else { x.fillStyle = b; x.font = '900 54px sans-serif'; x.save(); x.translate(X, Y); x.rotate(-.2); x.fillText('Z', 0, 18); x.font = '900 32px sans-serif'; x.fillText('z', 30, -8); x.restore(); } } },
  champ(x, [a, b, c]) { x.fillStyle = b; x.fillRect(0, 0, 74, 512); x.fillRect(438, 0, 74, 512); x.fillStyle = c; x.fillRect(74, 0, 13, 512); x.fillRect(425, 0, 13, 512); PAINT.star(x, ['', c, b], rng(77)); x.fillStyle = a; x.fillRect(110, 170, 292, 260); },
  smash(x, [a, b, c]) { x.fillStyle = b; x.beginPath(); for (let i = 0; i < 28; i++) { const t = i / 28 * 6.283, q = i % 2 ? 120 : 250 + (i * 37 % 60); x.lineTo(256 + Math.cos(t) * q, 300 + Math.sin(t) * q); } x.fill(); x.fillStyle = c; x.beginPath(); for (let i = 0; i < 22; i++) { const t = i / 22 * 6.283, q = i % 2 ? 92 : 165; x.lineTo(256 + Math.cos(t) * q, 300 + Math.sin(t) * q); } x.fill(); x.fillStyle = a; x.beginPath(); x.arc(256, 300, 90, 0, 7); x.fill(); },
  paddy(x, [a, b, c]) { for (let i = 0; i < 9; i++) { x.strokeStyle = i % 2 ? b : c; x.lineWidth = 17; x.beginPath(); for (let X = 0; X <= 512; X += 16) x.lineTo(X, 90 + i * 52 + Math.sin(X * .016 + i * .7) * 24); x.stroke(); } },
  cliff(x, [a, b, c]) { x.fillStyle = b; for (let i = 0; i < 6; i++) poly(x, [[i * 95 - 30, 512], [i * 95 + 10, 240 + (i * 71 % 90)], [i * 95 + 48, 290], [i * 95 + 92, 512]]); x.fillStyle = c; for (let i = 0; i < 6; i++) poly(x, [[i * 95 - 2, 300 + (i * 71 % 90)], [i * 95 + 10, 240 + (i * 71 % 90)], [i * 95 + 34, 276 + (i * 31 % 40)]]); },
  op(x, [a, b, c]) { x.strokeStyle = b; x.lineWidth = 16; for (let i = 0; i < 17; i++) { x.beginPath(); for (let Y = 0; Y <= 512; Y += 8) { const bulge = Math.exp(-(((Y - 300) / 130) ** 2)) * Math.sin((i - 8) / 8 * 1.57) * 74; x.lineTo(i * 32 + bulge, Y); } x.stroke(); } },
  argyle(x, [a, b, c]) { for (let r = -1; r < 6; r++) for (let i = -1; i < 6; i++) { const X = i * 116 + (r % 2) * 58, Y = r * 100 + 50; x.fillStyle = (i + r) % 2 ? b : c; x.globalAlpha = .8; poly(x, [[X, Y - 66], [X + 44, Y], [X, Y + 66], [X - 44, Y]]); } x.globalAlpha = 1; x.strokeStyle = '#fff'; x.setLineDash([12, 9]); x.lineWidth = 3; for (let i = -6; i < 12; i++) { x.beginPath(); x.moveTo(i * 58, 0); x.lineTo(i * 58 + 340, 512); x.moveTo(i * 58 + 340, 0); x.lineTo(i * 58, 512); x.stroke(); } x.setLineDash([]); },
  steel(x, [a, b, c]) { const g = x.createLinearGradient(0, 0, 512, 512); [0, .25, .5, .75, 1].forEach((k, i) => g.addColorStop(k, i % 2 ? b : a)); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.strokeStyle = 'rgba(15,20,30,.55)'; x.lineWidth = 6; for (const y of [150, 420]) { x.beginPath(); x.moveTo(0, y); x.lineTo(180, y + 30); x.lineTo(332, y + 30); x.lineTo(512, y); x.stroke(); } x.fillStyle = c; for (const X of [26, 486]) for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(X, 60 + i * 66, 9, 0, 7); x.fill(); } },
  hawaii(x, [a, b, c], r) { PAINT.leaf(x, [a, b, b], r); for (let i = 0; i < 12; i++) { const X = (i % 3) * 180 + 50 + (i / 3 | 0) % 2 * 80, Y = (i / 3 | 0) * 132 + 60; for (let k = 0; k < 5; k++) { const t = k * 1.257 + i; x.fillStyle = i % 2 ? '#ffffff' : c; x.beginPath(); x.ellipse(X + Math.cos(t) * 22, Y + Math.sin(t) * 22, 23, 14, t, 0, 7); x.fill(); } x.fillStyle = i % 2 ? c : '#ff5a5a'; x.beginPath(); x.arc(X, Y, 10, 0, 7); x.fill(); } },
  tribal(x, [a, b, c]) { for (let r = 0; r < 3; r++) { const Y = 90 + r * 170; x.fillStyle = b; for (let i = 0; i < 10; i++) poly(x, [[i * 56, Y], [i * 56 + 28, Y + 48], [i * 56 + 56, Y]]); x.fillStyle = c; x.fillRect(0, Y - 16, 512, 9); for (let i = 0; i < 10; i++) poly(x, [[i * 56 + 28, Y + 60], [i * 56 + 44, Y + 76], [i * 56 + 28, Y + 92], [i * 56 + 12, Y + 76]]); } },
  snow(x, [a, b, c], r) { x.lineCap = 'round'; for (let i = 0; i < 17; i++) { const X = r() * 512, Y = r() * 512, R = 14 + r() * 34; x.strokeStyle = i % 3 ? b : c; x.lineWidth = 4; for (let k = 0; k < 6; k++) { const t = k * 1.047; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(t) * R, Y + Math.sin(t) * R); for (const s of [.5, -.5]) { x.moveTo(X + Math.cos(t) * R * .6, Y + Math.sin(t) * R * .6); x.lineTo(X + Math.cos(t) * R * .6 + Math.cos(t + s) * R * .3, Y + Math.sin(t) * R * .6 + Math.sin(t + s) * R * .3); } x.stroke(); } } },
  galaxy(x, [a, b, c], r) { for (let i = 0; i < 22; i++) { const X = r() * 512, Y = r() * 512, R = 50 + r() * 130, g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, i % 3 ? b : '#e0559a'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = .4; x.fillStyle = g; x.fillRect(0, 0, 512, 512); } x.globalAlpha = 1; for (let i = 0; i < 170; i++) { x.fillStyle = i % 6 ? '#fff' : c; const s = r() * 4.4; x.beginPath(); x.arc(r() * 512, r() * 512, s * .8, 0, 7); x.fill(); } },
  wind(x, [a, b, c]) { x.lineCap = 'round'; for (let i = 0; i < 7; i++) { x.strokeStyle = i % 3 ? b : c; x.lineWidth = 24 - i * 2.4; x.beginPath(); x.moveTo(-20, 130 + i * 58); x.bezierCurveTo(170, 40 + i * 62, 300, 250 + i * 42, 540, 90 + i * 60); x.stroke(); } },
  disco(x, [a, b, c], r) { for (let i = 0; i < 9; i++) for (let k = 0; k < 9; k++) { x.fillStyle = [a, b, c, '#ffffff'][(i * 7 + k * 5 + (i * k) % 3) % 4]; x.globalAlpha = .9; poly(x, k % 2 ? [[i * 60, k * 60], [i * 60 + 60, k * 60], [i * 60, k * 60 + 60]] : [[i * 60 + 60, k * 60], [i * 60 + 60, k * 60 + 60], [i * 60, k * 60 + 60]]); } x.globalAlpha = 1; },
  rain(x, [a, b, c]) { x.fillStyle = b; for (let i = 0; i < 36; i++) { const X = (i % 6) * 92 + (i / 6 | 0) % 2 * 46, Y = (i / 6 | 0) * 88 + 30; x.beginPath(); x.moveTo(X, Y - 26); x.quadraticCurveTo(X + 20, Y + 6, X, Y + 18); x.quadraticCurveTo(X - 20, Y + 6, X, Y - 26); x.fill(); } x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.moveTo(0, 480); x.lineTo(512, 480); x.stroke(); },
  teeth(x, [a, b, c]) { x.fillStyle = b; x.fillRect(0, 0, 512, 170); x.fillStyle = c; for (let i = 0; i < 9; i++) { poly(x, [[i * 58, 168], [i * 58 + 58, 168], [i * 58 + 29, 250]]); poly(x, [[i * 58 - 29, 512], [i * 58 + 29, 512], [i * 58, 430]]); } },
  spike(x, [a, b, c]) { for (let r = 0; r < 7; r++) { x.fillStyle = r % 2 ? b : c; x.globalAlpha = .85; for (let i = 0; i < 12; i++) poly(x, [[i * 46 + (r % 2) * 23, 110 + r * 62], [i * 46 + 12 + (r % 2) * 23, 110 + r * 62], [i * 46 + 30 + (r % 2) * 23, 60 + r * 62]]); } x.globalAlpha = 1; },
  onsen(x, [a, b, c]) { x.lineCap = 'round'; x.strokeStyle = b; for (let i = 0; i < 12; i++) { const X = (i % 3) * 176 + 40 + (i / 3 | 0) % 2 * 88, Y = (i / 3 | 0) * 136 + 70; x.lineWidth = 9; x.beginPath(); x.ellipse(X, Y + 20, 44, 21, 0, -.4, 3.55); x.stroke(); x.lineWidth = 7; for (const s of [-20, 0, 20]) { x.beginPath(); x.moveTo(X + s, Y + 14); x.quadraticCurveTo(X + s + 11, Y - 8, X + s, Y - 22); x.quadraticCurveTo(X + s - 9, Y - 34, X + s, Y - 46); x.stroke(); } } x.fillStyle = c; x.fillRect(0, 486, 512, 26); },
  camo(x, [a, b, c], r) { for (let i = 0; i < 46; i++) { const X = r() * 512, Y = r() * 512; x.fillStyle = [b, c, a][i % 3]; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(X + r() * 60, Y + r() * 34, 16 + r() * 26, 10 + r() * 16, r() * 3, 0, 7); x.fill(); } } },
  team(x, [a, b, c]) { x.fillStyle = b; for (const s of [0, 1]) { x.save(); if (s) { x.translate(512, 0); x.scale(-1, 1); } x.beginPath(); x.moveTo(0, 120); x.quadraticCurveTo(120, 210, 118, 512); x.lineTo(0, 512); x.fill(); x.strokeStyle = c; x.lineWidth = 9; x.beginPath(); x.moveTo(0, 128); x.quadraticCurveTo(128, 214, 126, 512); x.stroke(); x.restore(); } },
};
const cache = new Map();
// a small picture of a print, for the buttons that choose it
export function swatch(c, o) { const x = c.getContext('2d'); x.save(); x.scale(c.width / 512, c.height / 512); x.fillStyle = o.pal[0]; x.fillRect(0, 0, 512, 512); (PAINT[o.print] ?? PAINT.team)(x, o.pal, rng(11), 0); x.restore(); }
export function outfitTexture(o, num, name) {
  const key = JSON.stringify([o, num, name]); if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  for (const back of [0, 1]) {
    x.save(); x.beginPath(); x.rect(back * 512, 0, 512, 512); x.clip(); x.translate(back * 512, 0); x.fillStyle = o.pal[0]; x.fillRect(0, 0, 512, 512);
    x.save(); (PAINT[o.print] ?? PAINT.team)(x, o.pal, rng(11 + num * 97 + back), back); x.restore();
    // soft folds, seams, hem and collar stitching
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.16)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 2; x.setLineDash([7, 5]); for (const y of [492, 502]) { x.beginPath(); x.moveTo(0, y); x.lineTo(512, y); x.stroke(); } for (const s of [138, 374]) { x.beginPath(); x.moveTo(s, 0); x.quadraticCurveTo(s < 256 ? s - 26 : s + 26, 100, s < 256 ? s - 20 : s + 20, 215); x.stroke(); } x.setLineDash([]);
    // number with a contrast plate stroke so it reads on any print
    const dark = new THREE.Color(o.pal[3]).getHSL({}).l > .55; x.fillStyle = o.pal[3]; x.strokeStyle = dark ? 'rgba(16,16,22,.95)' : 'rgba(255,255,255,.96)'; x.lineJoin = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle'; if (!(o.print === 'tux' && !back)) { const sz = back ? 240 : 145, y = back ? 330 : 292; x.font = `900 ${sz}px "Barlow Condensed","Arial Narrow",Impact,sans-serif`; x.lineWidth = back ? 24 : 18; x.strokeText(num, 256, y); x.fillText(num, 256, y); }
    if (back) { x.font = '900 60px "Noto Sans TC","Noto Sans CJK TC",sans-serif'; x.lineWidth = 13; x.strokeText(name, 256, 168); x.fillText(name, 256, 168); }
    x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); return t;
}
