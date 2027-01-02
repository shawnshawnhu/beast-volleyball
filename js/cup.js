// The tournament: five matches against five ready-made teams, a few drawn panels before each, and a run that is kept between visits.
// Each round has a slot for a story film later on: see `story()` (who, where, what just happened); only the panels use it for now.
import { ROSTER, byId } from './roster.js'; import { PERSONA } from './persona.js'; import { TEAMS, posOf } from './squad.js'; import { assess } from './teval.js'; import { S as snd } from './audio.js';
const $ = s => document.querySelector(s), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
// ai: how sharp the other side is; ease: how kind the timing ring is to the player
export const ROUNDS = [
  { n:'預賽', goal:15, ai:.05, ease:2.7, sky:'sun', venue:'day', mood:'day' }, { n:'16 強', goal:15, ai:.16, ease:2.45, sky:'rain', venue:'day', mood:'big' }, { n:'8 強', goal:15, ai:.26, ease:2.2, sky:'sun', venue:'arch', mood:'big' }, { n:'4 強', goal:25, ai:.36, ease:1.95, sky:'night', venue:'day', mood:'big' }, { n:'決賽', goal:25, ai:.46, ease:1.7, sky:'night', venue:'arch', mood:'big' } ];
const FIRST = [6, 3, 4, 2, 1], N = '一二三四五六七八九十'; export const nth = k => k <= 10 ? N[k - 1] : String(k);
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
const TELL = { big:'上一場贏得太快，大家開始打聽你們是誰。', close:'上一場只差一點點。留下來的，是你們。', back:'落後還追得回來。看台上，有人記住你們了。', ok:'又過一關。對手，也更強了。' };
// ---------- the run ----------
const shuffle = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// a rival who is already in the player's team stays home; somebody who plays the same position steps in
function squad(k, n, mine) { const out = []; for (const id of TEAMS[k].m.slice(0, n)) { let q = id; if (mine.includes(id)) q = shuffle(ROSTER.map(r => r.id)).find(x => posOf(x) === posOf(id) && !mine.includes(x) && !TEAMS[k].m.includes(x) && !out.includes(x)); out.push(q ?? id); } return out.sort((a, b) => TEAMS[k].m.includes(b) - TEAMS[k].m.includes(a)); } // a stand-in never speaks for the team
export function newRun(o, old) { const no = (old?.won ?? 0) + 1, last = old?.draw?.[4]; let d = FIRST.slice(); if (no > 1) do d = shuffle(TEAMS.map((_, i) => i)).slice(0, 5); while (d[4] === last); return { v:1, no, won:old?.won ?? 0, size:o.size, lv:o.lv, team:o.team, coach:o.coach, draw:d, foes:d.map(k => squad(k, o.size, o.team)), rd:0, hist:[], lost:0, star:null }; }
// anything odd in storage is thrown away rather than guessed at
export function readRun(r) { const ok = L => Array.isArray(L) && L.length === r.size && L.every(i => byId[i]); return r && r.v === 1 && [2, 3, 4, 6].includes(r.size) && ok(r.team) && Array.isArray(r.draw) && r.draw.length === 5 && r.draw.every(k => TEAMS[k]) && Array.isArray(r.foes) && r.foes.length === 5 && r.foes.every(ok) && Number.isInteger(r.rd) && r.rd >= 0 && r.rd <= 5 && Array.isArray(r.hist) && r.hist.length >= r.rd ? r : null; }
export const names = r => [assess(r.team).style, TEAMS[r.draw[Math.min(4, r.rd)]].n];
const SHIFT = [[-.1, .35], [0, 0], [.12, -.3], [.22, -.5]];
export function level(r) { const R = ROUNDS[r.rd], [a, e] = SHIFT[r.lv] ?? SHIFT[1], k = Math.min(3, r.no - 1); return { ai:Math.max(0, Math.min(.84, R.ai + a + k * .05 + (r.size > 3 ? .1 : 0))), ease:Math.max(1.1, R.ease + e - k * .12) }; }
// what the last match was like: T is the match report's tally
export function kind(s, T, w) { const g = Math.abs(s[0] - s[1]), d = T.pts.length ? T.story(w).down : 0; return d >= 4 ? 'back' : g >= (Math.max(...s) > 20 ? 10 : 7) ? 'big' : g <= 2 ? 'close' : 'ok'; }
export function record(r, s, T, t, star) { r.star = star; if (t === 0) { r.hist[r.rd] = { s:[...s], k:kind(s, T, 0), tries:r.lost }; r.rd++; r.lost = 0; if (r.rd === 5) r.won++; } else r.lost++; return r; }
// the front page belongs to the story: the big line is the run, the small one is the match
export function paper(r, t, h) { const i = t === 0 ? r.rd - 1 : r.rd, back = t === 0 && r.hist[i]?.tries; if (t) return [i === 4 ? '獎盃就在眼前' : i ? `止步${ROUNDS[i].n}？` : '第一關就卡住', h[1]]; if (back && i < 4) return ['敗部復活', h[1]]; return [(r.no > 1 ? ['衛冕之路開跑', '王者的腳步', '沒人擋得住', '又回到決賽', `${nth(r.no)}連霸！`] : ['無名小隊爆冷', '黑馬又贏了', '闖進四強', '殺進決賽', '新王誕生'])[i], h[1]]; }
// everything a scene before the match needs to know
export function story(r) { const i = r.rd, foe = r.foes[i], boss = foe[0], L = LINE[boss], h = r.hist[i - 1], key = r.lost ? 'again' : i ? h?.k === 'ok' ? 'hi' : h?.k ?? 'hi' : r.no > 1 ? 'champ' : 'hi', me = r.star && r.team.includes(r.star) && i === 4 ? r.star : r.team[(i + r.lost) % r.size];
  return { i, round:ROUNDS[i], boss, me, foe:TEAMS[r.draw[i]], key, they:L?.[key] ?? PERSONA[boss].sel.replace(/[「」]/g, ''), we:PERSONA[me].sel.replace(/[「」]/g, ''), tell:r.lost ? '上一次，輸在這裡。這一次，不一樣。' : i === 4 ? '最後一場。贏了，獎盃就是你們的。' : i ? TELL[h?.k] ?? TELL.ok : r.no > 1 ? `第${nth(r.no)}屆夭獸盃。這次，每一隊都認得你們。` : '夭獸盃開打了。還沒有人認識你們。' }; }
// ---------- the road to the final ----------
const face = (id, t, c) => { const i = el('i', c); i.style.backgroundImage = `url(art/${id}${t ? '_b' : ''}.webp)`; return i; };
export const CUP = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M17 7h30v9c0 14-6 22-15 24-9-2-15-10-15-24z"/><path d="M17 12H7c0 11 4 17 13 18M47 12h10c0 11-4 17-13 18" class="h"/><path d="M28 39h8v9h-8zM19 48h26v9H19z"/><path d="M24 13v9c0 5 2 9 4 11" class="s"/></svg>';
export function drawCup(r) {
  const won = r.rd === 5; $('#cupt').textContent = `第${nth(r.no)}屆夭獸盃`; $('#cups').textContent = won ? '冠軍！獎盃是你們的了' : r.lost ? `${ROUNDS[r.rd].n}輸了，可以再挑戰一次` : r.rd ? `已經贏 ${r.rd} 場，再贏 ${5 - r.rd} 場就是冠軍` : r.no > 1 ? '衛冕冠軍回來了，再贏五場' : '贏五場，拿獎盃';
  $('#cupl').replaceChildren(...ROUNDS.map((R, i) => { const st = i < r.rd ? 'ok' : i === r.rd ? 'now' : 'yet', d = el('li', st + (i === 4 ? ' fin' : '')), g = el('div', 'cf'), h = r.hist[i]; r.foes[i].slice(0, 3).forEach(id => g.append(face(id, 1))); d.append(el('b', 'cr', R.n), g); if (i === 4) { const c = el('div', 'cc'); c.innerHTML = CUP; d.append(c); }
    d.append(el('span', 'cn', st === 'yet' ? '？？？' : TEAMS[r.draw[i]].n), el('small', '', st === 'ok' ? `${h.s[0]} 比 ${h.s[1]}` : `先得 ${R.goal} 分`)); if (st === 'ok') d.append(el('em', '', '勝')); if (st === 'now') d.setAttribute('aria-current', 'step'); return d; }));
  const m = $('#cupm'); m.replaceChildren(...r.team.map(id => face(id, 0)), el('b', '', names(r)[0])); $('#cupgo').textContent = won ? `挑戰第${nth(r.no + 1)}屆` : r.lost ? '再挑戰！' : r.rd ? '下一場' : '出發！'; $('#cupre').textContent = won ? '換一隊參加' : '重新報名';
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
