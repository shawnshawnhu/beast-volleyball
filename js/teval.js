// The moment a team is complete: roll call, the team's pentagon, a style name stamped on, and a word from the commentator. No grade and no number, on purpose: how good they are is for the match to say.
import { ROSTER, byId, STAT_NAMES } from './roster.js'; import { bondsIn } from './bonds.js'; import { setSay, inTune } from './style.js'; import { S as snd } from './audio.js';
const $ = s => document.querySelector(s), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
// STYLE[strongest][second]; stats run 扣 舉 接 發 攔
const STYLE = [['', '雷霆快砲隊', '野火反攻隊', '狂轟猛炸隊', '重裝突擊隊'], ['變幻砲台隊', '', '行雲流水隊', '奇襲詭計隊', '高塔棋局隊'], ['絕地反擊隊', '打不倒的不倒翁隊', '', '纏鬥到底隊', '滴水不漏隊'], ['開局風暴隊', '冷箭連發隊', '游擊騷擾隊', '', '先砲後牆隊'], ['空中霸權隊', '雲端指揮隊', '鋼鐵要塞隊', '高牆壓境隊', '']];
const UP = ['球一舉高，對面就開始找掩護。', '你永遠猜不到球會飛去哪一邊。', '球在他們的場上，好像永遠不會落地。', '還沒開始來回，對手就先慌了。', '網子上面那片天空，是他們的地盤。'];
const LOW = ['只是終結的那一擊，得等誰站出來。', '只是球要怎麼送到主攻手上，還是個謎。', '只要第一球接得住，後面就是他們的了。', '發球不搶眼，勝負都在來回裡。', '網前矮了點，後排的腿要多跑幾步。'];
const ALL = '沒有明顯的破綻，也沒有人知道他們的極限在哪裡。', MEAN = [0, 1, 2, 3, 4].map(k => ROSTER.reduce((a, r) => a + r.stats[k], 0) / ROSTER.length), GM = MEAN.reduce((a, b) => a + b) / 5;
const best = (T, k) => T.reduce((a, r) => r.stats[k] > a.stats[k] ? r : a);
export function assess(ids) {
  const T = ids.map(i => byId[i]), n = T.length, A = [0, 1, 2, 3, 4].map(k => T.reduce((a, r) => a + r.stats[k], 0) / n), V = A.map((v, k) => v - (MEAN[k] - GM) * .6), o = [0, 1, 2, 3, 4].sort((a, b) => V[b] - V[a]), flat = V[o[0]] - V[o[4]] < 1.15, good = [], bad = [];
  const sp = best(T, 0), st = best(T, 1), sv = best(T, 3), bl = best(T, 4);
  if (sp.stats[0] >= 9) good.push(`主砲 ${sp.name}`); else if (sp.stats[0] < 8) bad.push('缺一門主砲'); if (st.stats[1] >= 9) good.push(`司令塔 ${st.name}`); else if (st.stats[1] < 7) bad.push('沒有專職舉球'); if (A[2] >= 6.8) good.push('後排接得穩'); else if (A[2] < 5.4) bad.push('怕被發球針對'); if (bl.stats[4] >= 9) good.push(`網前大將 ${bl.name}`); else if (bl.stats[4] < 6) bad.push('網前偏矮'); if (sv.stats[3] >= 9) good.push(`發球手 ${sv.name}`);
  const H = ids.filter(h => inTune(st.id, h, n)).map(h => byId[h].name);
  return { A, flat, top:o[0], style:flat ? '攻守全能隊' : STYLE[o[0]][o[1]], say:flat ? [ALL] : [UP[o[0]], LOW[o[4]]], good:good.slice(0, 3), bad:bad.slice(0, 2), bd:bondsIn(ids), tac:[`${st.name}${setSay(st.id)}`, H.length ? `合拍 ${H.slice(0, 3).join('、')}` : '還沒有合拍的主攻'] };
}
let clk = [], live = false; const stop = () => { clk.forEach(clearTimeout); clk = []; };
export const evalOpen = () => live;
export function hideEval() { stop(); live = false; $('#teval').hidden = true; }
// o: { ids, t, name, go:label, radar, quick, onGo }
export function showEval(o) {
  stop(); live = true; const E = $('#teval'), R = assess(o.ids), n = o.ids.length, box = el('div', 'tvb'), W = el('div', 'tvr'), men = el('div', 'tvp'), at = (ms, f) => clk.push(setTimeout(f, ms)), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), T0 = 420 + n * 90;
  svg.setAttribute('viewBox', '8 -6 224 236'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', R.flat ? '全隊能力五邊形，各項平均' : `全隊能力五邊形，最突出的是${STAT_NAMES[R.top]}`); o.radar(svg, R.A, o.t ? '#3d6bff' : '#ff2f3c'); if (!R.flat) svg.querySelectorAll('.rl')[R.top].classList.add('hi');
  o.ids.forEach((id, i) => { const k = byId[id].k, b = el('div', 'tvc'); b.style.setProperty('--x', `${(k % 10) * 100 / 9}%`); b.style.setProperty('--y', `${(k / 10 | 0) * 25}%`); b.style.animationDelay = `${.12 + i * .09}s`; b.append(el('i'), el('span', '', byId[id].name)); men.append(b); });
  const say = el('p', 'tvw'); R.say.forEach(x => say.append(el('span', '', x))); const li = el('div', 'tvq'), line = (h, c, a) => { if (!a.length) return; const d = el('div', 'tvi ' + c), s = el('div'); a.forEach(x => s.append(el('span', '', x))); d.append(el('b', '', h), s); li.append(d); };
  line('看點', 'ok', R.good); line('隱憂', 'no', R.bad); line('組合技', '', R.bd.slice(0, 3).map(b => b.name)); line('節奏', '', R.tac);
  const B = el('div', 'tva'), back = el('button', 'btn', '再調整'), go = el('button', 'btn pri', o.go); back.id = 'tvback'; go.id = 'tvgo'; back.onclick = () => { snd.back(); hideEval(); }; go.onclick = () => { hideEval(); o.onGo(); }; B.append(back, go);
  W.append(men, el('div', 'tvk', R.style), say, li, B); box.append(svg, W); E.replaceChildren(el('div', 'tvz'), box); E.dataset.t = o.t; E.style.setProperty('--td', `${T0 / 1000}s`); E.classList.remove('done'); E.hidden = false; void E.offsetWidth;
  const end = () => { stop(); E.classList.add('done'); }; E.onclick = e => { if (!e.target.closest('button') && !E.classList.contains('done')) end(); }; if (o.quick || matchMedia('(prefers-reduced-motion:reduce)').matches) return end();
  o.ids.forEach((_, i) => at(120 + i * 90, () => snd.set())); at(T0, () => snd.skill()); at(T0 + 760, () => { snd.boom(); snd.cheer(.7); }); at(T0 + 1900, end);
}
