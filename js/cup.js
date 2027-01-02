// The pages of the tournament: the road to the cup, the tables, the leaders, the awards, and a few drawn panels before each match. What happens in it is in league.js.
// Each round has a slot for a story film later on: see `story()` (who, where, what just happened); only the panels use it for now.
import { byId } from './roster.js'; import { PERSONA } from './persona.js'; import { TEAMS } from './squad.js'; import { rival, table, board, BOARDS, AWARDS, awards, people, teamName } from './league.js'; export { newRun, readRun, record, Court } from './league.js'; import { assess } from './teval.js'; import { S as snd } from './audio.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
// ai: how sharp the other side is; ease: how kind the timing ring is to the player
export const ROUNDS = [
  { n:'小組賽 1', goal:15, ai:.05, ease:2.7, sky:'sun', venue:'day', mood:'day' }, { n:'小組賽 2', goal:15, ai:.16, ease:2.45, sky:'rain', venue:'day', mood:'big' }, { n:'小組賽 3', goal:15, ai:.26, ease:2.2, sky:'sun', venue:'arch', mood:'big' }, { n:'四強', goal:25, ai:.36, ease:1.95, sky:'night', venue:'day', mood:'big' }, { n:'決賽', goal:25, ai:.46, ease:1.7, sky:'night', venue:'arch', mood:'big' } ];
const N = '一二三四五六七八九十'; export const nth = k => k <= 10 ? N[k - 1] : String(k);
// hi: first meeting | again: they beat you last time | champ: you hold the cup | big, close, back: what they think of your last win
const SAY = {
  rabbit:'終於換我們上場了！我要跳最高！|又見面了！這次我會跳得更高喔！|冠軍耶！我可以跳過你們的頭嗎！|你們上一場好強！我腳都癢起來了！|上一場好刺激！我在旁邊一直跳！|落後還彈回來！跟彈簧一樣耶！',
  croc:'我們沒有在等你們喔。真的。|又游回來了？這裡水很深喔。|冠軍耶……看起來很好吃。|你們贏得好快。我眨個眼就沒了。|上一場好險喔。腳還在抖嗎？|追分很累吧？我們可以慢慢等。',
  eagle:'地上的，抬頭。天空歸我們管。|飛起來，又掉下去。還要再試？|站在最高的地方？那是我的位子。|我在天上看完了。動作大，破綻也大。|上一場，差一點就墜落了吧。|跑得再遠的獵物，我都看得到。',
  rhino:'前面是牆，就撞過去。|還站得起來？那再撞一次。|冠軍，也只是比較大的牆。|上一場，太輕。這一場，很重。|有裂縫的牆，最好撞。|撞不倒的？我來試試。',
  tiger:'站好別跑！一球就把你們打飛！|又來？來得好！我還沒打夠！|冠軍？我專打冠軍！|上一場贏得很爽？換我讓你們哭！|上一場差點輸吧？這場你們真的會輸！|會追分是吧？我不會給你們機會追！',
  wolf:'……夜很長。你們撐得住嗎。|……還沒放棄？不討厭。|……冠軍的味道。很濃。|……贏得太大聲了。|……你們在發抖。我聞得到。|……會追的，不只有你們。',
  kanga:'三回合之內，讓你們躺下！|爬起來了？好！第二回合！|冠軍腰帶，今天換人戴！|上一場一拳就結束了？我可沒那麼好打！|上一場你們快倒了吧！我看到了！|挨打還會站起來？我喜歡！再來！',
  cloud:'你們看得到我？……那就糟了。|上一場是誰打贏你們的？猜猜看。|去年的冠軍。我一直在看台上，沒人發現。|贏得漂亮。可惜，要起霧了。|上一場我就坐在你旁邊。你很緊張。|從落後追回來……像霧散了一樣。' };
const KEY = ['hi', 'again', 'champ', 'big', 'close', 'back'], LINE = Object.fromEntries(Object.entries(SAY).map(([k, v]) => [k, Object.fromEntries(v.split('|').map((s, i) => [KEY[i], s]))]));
const TELL = { big:'上一場贏得太快，大家開始打聽你們是誰。', close:'上一場只差一點點。留下來的，是你們。', back:'落後還追得回來。看台上，有人記住你們了。', lost:'上一場輸了。小組賽還沒打完，這場不能再丟。', ok:'又過一關。對手，也更強了。' };
// ---------- the run ----------
export const names = (r, rd = r.rd) => { const o = rd === r.rd ? rival(r) : rd < 3 ? rd + 1 : (r.M.find(m => m[4] === rd && m[0] === 0) ?? [0, 1])[1]; return [assess(r.team).style, teamName(r, o || 1)]; };
const SHIFT = [[-.1, .35], [0, 0], [.12, -.3], [.22, -.5]];
export function level(r) { const R = ROUNDS[r.rd], [a, e] = SHIFT[r.lv] ?? SHIFT[1], k = 0; return { ai:Math.max(0, Math.min(.84, R.ai + a + k * .05 + (r.size > 3 ? .1 : 0))), ease:Math.max(1.1, R.ease + e - k * .12) }; }
// what the last match was like: T is the match report's tally
export function kind(s, T, w) { const g = Math.abs(s[0] - s[1]), d = T.pts.length ? T.story(w).down : 0; return d >= 4 ? 'back' : g >= (Math.max(...s) > 20 ? 10 : 7) ? 'big' : g <= 2 ? 'close' : 'ok'; }
// the front page belongs to the story: the big line is the run, the small one is the match
export function paper(r, t, h) {
  const i = r.last, H = r.hist, back = i > 2 && !t && H[i]?.tries; if (t) return [i === 4 ? '獎盃就在眼前' : i === 3 ? '止步四強？' : ['第一場就踢到鐵板', '小組賽吞敗', '最後一場沒守住'][i], h[1]]; if (back && i < 4) return ['敗部復活', h[1]];
  if (i < 3) return [i === 0 ? r.won ? '衛冕之路開跑' : '無名小隊爆冷' : H.slice(0, i).every(q => q?.w) ? ['', '二連勝！', '小組賽全勝！'][i] : H[i - 1]?.w === false ? '止敗！' : '再下一城', h[1]]; return [i === 3 ? r.won ? '又回到決賽' : '殺進決賽' : r.won > 1 ? '再度封王' : '新王誕生', h[1]];
}
// everything a scene before the match needs to know
export function story(r) {
  const i = r.rd, o = rival(r) || 1, boss = r.T[o][0], L = LINE[boss], h = r.hist[i - 1], key = r.lost ? 'again' : i ? LINE[boss]?.[h?.k] ? h.k : 'hi' : r.won ? 'champ' : 'hi', me = r.star && r.team.includes(r.star) && i === 4 ? r.star : r.team[(i + r.lost) % r.size];
  return { i, round:ROUNDS[i], boss, me, foe:{ n:teamName(r, o) }, key, they:L?.[key] ?? PERSONA[boss].sel.replace(/[「」]/g, ''), we:PERSONA[me].sel.replace(/[「」]/g, ''), tell:r.lost ? '上一次，輸在這裡。這一次，不一樣。' : i === 4 ? '最後一場。贏了，獎盃就是你們的。' : i === 3 ? '小組出線。再贏兩場，就是冠軍。' : i ? TELL[h?.k] ?? TELL.ok : r.won ? '你們拿過冠軍了。這次，每一隊都認得你們。' : '夭獸盃開打了。八支隊伍，一座獎盃。' };
}
// ---------- the road to the final ----------
const face = (id, t, c) => { const i = el('i', c); i.style.backgroundImage = `url(art/${id}${t ? '_b' : ''}.webp)`; return i; };
export const CUP = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M17 7h30v9c0 14-6 22-15 24-9-2-15-10-15-24z"/><path d="M17 12H7c0 11 4 17 13 18M47 12h10c0 11-4 17-13 18" class="h"/><path d="M28 39h8v9h-8zM19 48h26v9H19z"/><path d="M24 13v9c0 5 2 9 4 11" class="s"/></svg>';
let tab = 'road', bk = 'pts'; export const cupTab = t => { tab = t; };
const minis = (r, t, c) => { const g = el('span', c ?? 'qf'); r.T[t].slice(0, 3).forEach(id => g.append(face(id, t ? 1 : 0))); return g; };
const placed = (r, g) => table(r, g).findIndex(q => q.i === 0) + 1;
export function drawCup(r, live) {
  const mine = assess(r.team).style, over = r.rd === 5, busy = !!r.pend.length, champ = r.champ === 0, grp = r.M.some(m => m[4] < 3);
  $('#cupt').textContent = `第${nth(r.no)}屆夭獸盃`; $('#cups').textContent = champ ? '冠軍！獎盃是你們的了' : busy ? r.out ? '沒能出線，看看誰拿走獎盃' : '其他場地還在打…' : over ? `這一屆到此為止，冠軍是${teamName(r, r.champ)}` : r.lost ? `${ROUNDS[r.rd].n}輸了，可以再挑戰一次` : r.rd > 2 ? r.rd === 4 ? '只剩最後一場' : '四強開始，輸了可以重打' : grp ? `目前 A 組第${nth(placed(r, 0))}，前兩名進四強` : r.won ? '衛冕冠軍回來了' : '小組前兩名進四強';
  $$('#cupn button').forEach(b => { const on = b.dataset.p === tab; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $('#cupb').dataset.p = tab; ({ road:drawRoad, table:drawTable, lead:drawLead, prize:drawPrize })[tab](r, mine, live);
  const m = $('#cupm'); m.replaceChildren(...r.team.map(id => face(id, 0)), el('b', '', mine)); $('#cupx').hidden = !r.won; const g = $('#cupgo'); g.disabled = busy; g.textContent = busy ? '比賽中…' : over ? r.aw?.length && !r.seen ? '個人獎頒獎' : '再打一次' : r.lost ? '再挑戰！' : r.rd ? '下一場' : '出發！'; $('#cupre').textContent = over ? '換一隊參加' : '重新報名';
}
function drawRoad(r) {
  $('#cupl').replaceChildren(...ROUNDS.map((R, i) => {
    const h = r.hist[i], st = h ? 'ok' : i === r.rd && !r.pend.length ? 'now' : 'yet', o = i < 3 ? i + 1 : i === r.rd ? rival(r) : (r.M.find(m => m[4] === i && m[0] === 0) ?? [])[1], d = el('li', st + (h && !h.w ? ' bad' : '') + (i === 4 ? ' fin' : '')), g = el('div', 'cf'); if (o) r.T[o].slice(0, 3).forEach(id => g.append(face(id, 1))); else g.append(el('b', 'qm', '？')); d.append(el('b', 'cr', R.n), g); if (i === 4) { const c = el('div', 'cc'); c.innerHTML = CUP; d.append(c); }
    d.append(el('span', 'cn', o ? teamName(r, o) : r.out ? '沒有出線' : i === 3 ? '小組前兩名' : '四強勝隊'), el('small', '', h ? `${h.s[0]} 比 ${h.s[1]}` : `先得 ${R.goal} 分`)); if (h) d.append(el('em', '', h.w ? '勝' : '敗')); if (st === 'now') d.setAttribute('aria-current', 'step'); return d; }));
}
function drawTable(r, mine, live) {
  const box = $('#cuptb'), tb = g => { const t = el('table'), q = el('tr'); t.append(el('caption', '', `${'AB'[g]} 組`)); ['', '隊伍', '勝', '敗', '得失分'].forEach(x => q.append(el('th', '', x))); t.append(q); table(r, g).forEach((o, i) => { const e = el('tr', (o.i ? '' : 'me') + (i < 2 ? ' up' : '')), c = el('td', 'qn'), df = o.f - o.a; c.append(minis(r, o.i), el('b', '', teamName(r, o.i, mine))); e.append(el('td', 'rk', i + 1), c, el('td', '', o.w), el('td', '', o.l), el('td', '', (df > 0 ? '+' : '') + df)); t.append(e); }); return t; };
  const ko = !!r.semi, last = Math.max(0, ...r.M.map(m => m[4]), ...r.pend.map(q => q[2])), line = (a, b, s, c = '') => { const e = el('li', c), w = s && s[0] !== s[1] && c !== 'lv' ? s[0] > s[1] ? 0 : 1 : -1; [a, b].forEach((t, i) => { const q = el('div', w === i ? 'w' : w < 0 ? '' : 'l'); if (t === null) q.append(el('b', 'qu', '未定')); else q.append(minis(r, t), el('b', '', teamName(r, t, mine))); q.append(el('i', 'qs', s ? s[i] : '－')); e.append(q); }); return e; };
  const now = (a, b, rd) => { const m = r.M.find(m => m[4] === rd && m[0] === a && m[1] === b); if (m) return line(a, b, [m[2], m[3]]); const on = live && live.q[0] === a && live.q[1] === b; return line(a, b, on ? live.score : null, on ? 'lv' : ''); }, side = el('div', 'ko'), add = (t, L) => { const u = el('ul'); u.append(...L); side.append(el('h3', '', t), u); };
  if (ko) { add('四強', r.semi.map(q => now(...q, 3))); add('決賽', [r.fin ? now(...r.fin, 4) : line(null, null)]); } else { const P = [...r.M.filter(m => m[4] === last), ...r.pend.filter(q => q[2] === last)]; add(r.M.length ? `小組賽第${nth(last + 1)}輪` : '小組賽第一輪', r.M.length ? P.map(m => now(m[0], m[1], last)) : [[0, 1], [2, 3], [4, 5], [6, 7]].map(q => line(...q))); }
  box.replaceChildren(tb(0), tb(1), side);
}
function drawLead(r, mine) {
  const B = BOARDS.find(b => b.k === bk), L = board(r, bk).slice(0, 8), c = $('#cupch'); c.replaceChildren(...BOARDS.map(b => { const e = el('button', b.k === bk ? 'on' : '', b.n); e.setAttribute('aria-pressed', b.k === bk); e.onclick = () => { bk = b.k; snd.ui(); drawLead(r, mine); }; return e; }));
  const box = $('#cupbd'); if (!L.length) return box.replaceChildren(el('p', 'nil', '打完第一場，這裡就有排名')); const top = el('div', 'pdm'), t = el('table'), h = el('tr'); ['', '', ...B.cols].forEach(x => h.append(el('th', '', x))); t.append(h);
  L.forEach((o, i) => { const x = B.tx(o); if (i < 3) { const e = el('div', `t${i}${o.t ? '' : ' me'}`), f = face(o.id, o.t ? 1 : 0); f.append(el('u', '', i + 1)); const q = el('div'); q.append(el('strong', '', x[0]), el('b', '', byId[o.id].name), el('small', '', teamName(r, o.t, mine)), ...B.cols.slice(1).map((n, j) => el('span', '', `${n} ${x[j + 1]}`))); e.append(f, q); top.append(e); return; } const e = el('tr', o.t ? '' : 'me'), n = el('td', 'qn'); n.append(face(o.id, o.t ? 1 : 0), el('b', '', byId[o.id].name), el('small', '', teamName(r, o.t, mine))); e.append(el('td', 'rk', i + 1), n, ...x.map(v => el('td', '', v))); t.append(e); }); box.replaceChildren(top, t); t.hidden = L.length < 4;
}
function drawPrize(r, mine) {
  const fin = r.rd === 5, A = r.aw ?? awards(r), box = $('#cuppz'); $('#cuppn').textContent = fin ? '本屆個人獎' : A.length ? '照目前的成績，會是這八隻。打完決賽才頒獎' : '打完第一場，就看得到誰領先'; const L = A.length ? A : AWARDS.flatMap(([k, n, c]) => Array(c).fill({ k, n }));
  box.replaceChildren(...L.map(a => { const e = el('li', a.k + (a.id && !a.t ? ' me' : '')); if (a.id) e.append(face(a.id, a.t ? 1 : 0)); else e.append(el('i', 'no')); const q = el('div'); q.append(el('span', '', a.n), el('b', '', a.id ? byId[a.id].name : '？？？'), el('small', '', a.id ? a.why : '')); e.append(q); return e; }));
}
// ---------- the panels before a match: they come one at a time, nobody is hurried, one tap shows them all ----------
let clk = []; export const panelsOff = () => { clk.forEach(clearTimeout); clk = []; $('#cupp').hidden = true; };
export function panels(r, go) {
  const E = $('#cupp'), s = story(r), R = s.round, at = (ms, f) => clk.push(setTimeout(f, ms)); panelsOff();
  const a = el('div', 'p p0'), b = el('div', 'p p1'), c = el('div', 'p p2'), bub = (t, x) => { const q = el('p', 'pb', t); q.append(el('span', '', x)); return q; }; a.style.backgroundImage = `linear-gradient(rgba(12,18,32,.35),rgba(12,18,32,.75)),url(art/v_${R.venue}_${R.sky}.webp)`; a.append(el('b', '', R.n), el('p', '', s.tell));
  b.append(el('i', 'bu'), face(s.boss, 1, 'pf'), bub(s.they, `${s.foe.n}　${byId[s.boss].name}`)); c.append(el('i', 'bu'), face(s.me, 0, 'pf'), bub(s.we, `${names(r)[0]}　${byId[s.me].name}`)); const g = el('button', 'btn pri', '上場！'); g.id = 'cuppgo'; E.replaceChildren(a, b, c, g); E.className = ''; E.hidden = false;
  const all = () => { clk.forEach(clearTimeout); clk = []; E.className = 's0 s1 s2 s3'; g.focus?.({ preventScroll:true }); }; E.onclick = e => { if (e.target.closest('#cuppgo')) { snd.pick(); panelsOff(); return go(); } if (!E.classList.contains('s3')) all(); };
  const on = k => E.classList.add('s' + k); at(40, () => { on(0); snd.thud(.8); }); at(1500, () => { on(1); snd.slap(); snd.voice(s.boss, 1); }); at(3400, () => { on(2); snd.slap(); snd.voice(s.me, 1); }); at(4700, () => { on(3); snd.set(); });
}
