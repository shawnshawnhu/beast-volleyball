// The tournament behind the pages: eight teams in two groups, a table for each, then semi-finals and a final. Every match that the player is not in
// is really played, by the same engine, with nobody watching; the tables of scorers and the awards are made from what happened in all of them.
import { ROSTER, byId } from './roster.js'; import { TEAMS, posOf } from './squad.js'; import { Match } from './match.js'; import { Tally } from './report.js';
// where team 0 is the player's. Group one is 0-3, group two 4-7
const PLAN = [[[0, 1], [2, 3], [4, 5], [6, 7]], [[0, 2], [1, 3], [4, 6], [5, 7]], [[0, 3], [1, 2], [4, 7], [5, 6]]], SEED = [6, 3, 4, 2, 1, 5, 0], SPARE = 7, AI = [.52, .68, .6, .5, .54, .6, .46, .54]; // by number in TEAMS: how well they play among themselves
export const KEYS = ['gp', 'k', 'n', 'a', 'b', 'bt', 'd', 's', 'e', 'sv', 'rn', 'rp', 'tn', 'tp', 'dv'];
const shuffle = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// eight teams without a single animal playing twice: whoever is taken is replaced by somebody of the same position
function field(k, n, mine) {
  const used = new Set(mine), out = [mine.slice()], rest = new Set(k.slice(1).flatMap(t => TEAMS[t].m.slice(0, n)));
  for (const t of k.slice(1)) { const own = [], sub = []; for (const id of TEAMS[t].m.slice(0, n)) { if (!used.has(id)) { used.add(id); own.push(id); continue; } const free = shuffle(ROSTER.map(r => r.id).filter(x => !used.has(x))), q = free.find(x => posOf(x) === posOf(id) && !rest.has(x)) ?? free.find(x => posOf(x) === posOf(id)) ?? free.find(x => !rest.has(x)) ?? free[0]; used.add(q); sub.push(q); } out.push([...own, ...sub]); }
  return out; // the ones who belong to the team come first: a stand-in never speaks for it
}
export function newRun(o, won = 0) {
  const k = SEED.slice(), hit = TEAMS.map(t => t.m.slice(0, o.size).filter(id => o.team.includes(id)).length), top = hit.indexOf(Math.max(...hit)); if (hit[top] && k.includes(top)) k[k.indexOf(top)] = SPARE; // the player has borrowed most of that team, so it does not enter
  k.unshift(-1); return { v:2, no:1, won, size:o.size, lv:o.lv, team:o.team, coach:o.coach, k, T:field(k, o.size, o.team), M:[], st:{}, rd:0, last:-1, hist:[], lost:0, star:null, semi:null, fin:null, pend:[], out:false, champ:null, aw:null };
}
// anything odd in storage is thrown away rather than guessed at
export function readRun(r) {
  const ok = L => Array.isArray(L) && L.length === r.size && L.every(i => byId[i]), pr = L => Array.isArray(L) && L.length >= 2 && L.slice(0, 2).every(i => Number.isInteger(i) && i >= 0 && i < 8);
  return r && r.v === 2 && [2, 3, 4, 6].includes(r.size) && ok(r.team) && Array.isArray(r.k) && r.k.length === 8 && r.k.every((t, i) => i ? TEAMS[t] : t === -1) && Array.isArray(r.T) && r.T.length === 8 && r.T.every(ok) && Number.isInteger(r.rd) && r.rd >= 0 && r.rd <= 5 && Array.isArray(r.M) && r.M.every(m => pr(m) && m.length === 5) && Array.isArray(r.pend) && r.pend.every(pr) && (r.rd < 3 || r.pend.length || r.semi?.every?.(pr)) && r.st && typeof r.st === 'object' ? r : null;
}
export const teamName = (r, i, mine) => i ? TEAMS[r.k[i]].n : mine;
export const rival = r => r.rd < 3 ? r.rd + 1 : r.rd === 3 && r.semi && !r.out ? (q => q && q[0] + q[1])(r.semi.find(q => q.includes(0))) || null : r.rd === 4 && r.fin && !r.out ? r.fin[0] + r.fin[1] : null; // team 0 is one of the two, so the sum is the other
const add = (r, a, b, T) => [a, b].forEach((t, side) => r.T[t].forEach((id, i) => { const S = T.P[side][i], q = r.st[id] ??= KEYS.map(() => 0); KEYS.forEach((k, j) => q[j] += k === 'gp' ? 1 : S?.[k] ?? 0); }));
export function table(r, g) { // points do not exist here: wins, then the difference, then what was scored
  const L = [0, 1, 2, 3].map(i => ({ i:i + g * 4, w:0, l:0, f:0, a:0 })), at = i => L[i - g * 4]; for (const [a, b, x, y, rd] of r.M) if (rd < 3 && a >> 2 === g) { const A = at(a), B = at(b); A.f += x; A.a += y; B.f += y; B.a += x; x > y ? (A.w++, B.l++) : (B.w++, A.l++); }
  const h = (p, q) => { const m = r.M.find(m => m[4] < 3 && m[0] === Math.min(p.i, q.i) && m[1] === Math.max(p.i, q.i)); return m ? (m[2] > m[3] ? 1 : -1) * (p.i < q.i ? -1 : 1) : 0; }; return L.sort((p, q) => q.w - p.w || (q.f - q.a) - (p.f - p.a) || q.f - p.f || h(p, q) || p.i - q.i);
}
const won = (r, [a, b], rd) => { const m = r.M.find(m => m[4] === rd && m[0] === a && m[1] === b); return m ? m[2] > m[3] ? a : b : null; };
// once nothing is waiting to be played, what follows from it
function settle(r) {
  if (r.pend.length) return r; if (r.rd === 3 && !r.semi) { const A = table(r, 0), B = table(r, 1); r.semi = [[A[0].i, B[1].i], [B[0].i, A[1].i]].map(q => q.sort((x, y) => x - y)); if (!r.semi.some(q => q.includes(0))) { r.out = true; r.pend = r.semi.map(q => [...q, 3]); } return r; }
  if (r.semi && !r.fin) { const w = r.semi.map(q => won(r, q, 3)); if (w.every(x => x !== null)) { r.fin = w.sort((x, y) => x - y); if (r.out) r.pend = [[...r.fin, 4]]; } return r; }
  if (r.fin && r.champ === null) { const w = won(r, r.fin, 4); if (w !== null) { r.champ = w; r.rd = 5; r.aw = awards(r); } } return r;
}
// the player's own match is over. A lost group match stays lost; a lost semi-final or final is not written down, it is played again
export function record(r, s, T, t, star, kind) {
  r.star = star; r.last = r.rd; if (r.rd > 2 && t) { r.lost++; return r; } const o = rival(r); r.M.push([0, o, s[0], s[1], r.rd]); add(r, 0, o, T); r.hist[r.rd] = { s:[...s], k:t ? 'lost' : kind, w:!t, tries:r.lost }; r.lost = 0;
  if (r.rd < 3) r.pend = PLAN[r.rd].filter(q => q[0]).map(q => [...q, r.rd]); else if (r.rd === 3) r.pend = r.semi.filter(q => !q.includes(0)).map(q => [...q, 3]); r.rd++; if (r.rd === 5) r.won++; return settle(r);
}
// one match without an audience: call run(ms) until it says true
export class Court {
  constructor(r) { const [a, b, rd] = this.q = r.pend[0], n = r.size, ai = i => i ? AI[r.k[i]] : .6; this.T = new Tally(n); this.goal = rd < 3 ? 15 : 25; const m = this.m = new Match({ teams:[r.T[a].slice(), r.T[b].slice()], local:[true, true], human:[false, false], ai:[ai(a), ai(b)], goal:this.goal, aiTo:false, on:(e, d) => this.T.see(m, e, d) }); m.start(Math.random() < .5 ? 0 : 1); m.aiTactic(0); m.aiTactic(1); this.f = 0; }
  get score() { return this.m.score; }
  run(ms) { const t = performance.now(), m = this.m; while (!m.over && this.f < 120000) { for (let i = 0; i < 20 && !m.over; i++) m.update(1 / 60); this.f += 20; if (performance.now() - t > ms) break; } return m.over || this.f >= 120000; }
  file(r) { const s = [...this.m.score]; if (s[0] === s[1]) s[0]++; r.pend.shift(); r.M.push([this.q[0], this.q[1], ...s, this.q[2]]); add(r, this.q[0], this.q[1], this.T); return settle(r); }
}
// ---------- who leads in what ----------
export const people = r => r.T.flatMap((L, t) => L.map(id => { const q = r.st[id], o = { id, t }; KEYS.forEach((k, j) => o[k] = q?.[j] ?? 0); o.pts = o.k + o.a + o.b; return o; })).filter(o => o.gp);
const per = (a, b) => b ? a / b : 0, f1 = v => v.toFixed(1), pc = v => Math.round(v * 100) + '%';
// key, name, heads of the columns, the value that ranks, the texts, and (for a rate) how many tries there were
export const BOARDS = [
  ['pts', '得分', ['總得分', '每場平均'], o => o.pts, o => [o.pts, f1(per(o.pts, o.gp))]], ['atk', '攻擊', ['扣球得分', '成功率'], o => o.k, o => [o.k, pc(per(o.k, o.n))]], ['blk', '攔網', ['攔網得分', '每場平均', '成功率'], o => o.b + o.bt / 1000, o => [o.b, f1(per(o.b, o.gp)), pc(per(o.b, o.bt))]],
  ['srv', '發球', ['直接得分', '每場平均'], o => o.a, o => [o.a, f1(per(o.a, o.gp))]], ['dig', '防守', ['救起重扣', '每場平均'], o => o.d, o => [o.d, f1(per(o.d, o.gp))]], ['set', '舉球', ['到位率', '舉球次數'], o => per(o.tp, o.tn), o => [pc(per(o.tp, o.tn)), o.tn], o => o.tn], ['rcv', '接發球', ['到位率', '接球次數'], o => per(o.rp, o.rn), o => [pc(per(o.rp, o.rn)), o.rn], o => o.rn] ].map(([k, n, cols, v, tx, tries]) => ({ k, n, cols, v, tx, tries }));
export function board(r, k) { const B = BOARDS.find(b => b.k === k), P = people(r), hi = B.tries ? Math.max(...P.map(B.tries), 0) : 0; return P.filter(o => B.v(o) > (B.tries ? 0 : .99) && (!B.tries || B.tries(o) >= Math.max(3, hi * .3))).sort((a, b) => B.v(b) - B.v(a) || (B.tries ? B.tries(b) - B.tries(a) : b.pts - a.pts) || a.gp - b.gp); }
// ---------- the awards: eight of them, eight different winners ----------
export const AWARDS = [['mvp', '最有價值選手', 1], ['atk', '最佳主攻', 2], ['blk', '最佳攔網', 2], ['set', '最佳舉球', 1], ['dig', '最佳防守', 1], ['srv', '最佳發球', 1]];
const WORTH = { mvp:(o, r) => (o.k + o.b * 1.25 + o.a * 1.2 + o.d * .5 + o.s * .2 - o.e * .4) * (r.champ === o.t ? 1.3 : r.champ === null || r.fin?.includes(o.t) ? 1.05 : .85), atk:o => o.k * (.45 + per(o.k, o.n)), blk:o => o.b + o.bt * .04, set:o => o.tp * (.3 + per(o.tp, o.tn)), dig:o => o.d + o.rp * .25 + o.dv * .1, srv:o => o.a + o.sv * .01 };
const WHY = { mvp:o => [[o.pts, `得 ${o.pts} 分`, 1], [o.s, `助攻 ${o.s} 次`, .45], [o.d, `救起 ${o.d} 球`, .8]].filter(q => q[0]).sort((a, b) => b[0] * b[2] - a[0] * a[2]).slice(0, 2).map(q => q[1]).join('，'), atk:o => `扣球 ${o.k} 分，成功率 ${pc(per(o.k, o.n))}`, blk:o => o.b > 1 ? `攔下 ${o.b} 分，碰到 ${o.bt} 球` : `攔網碰到 ${o.bt} 球`, set:o => `到位率 ${pc(per(o.tp, o.tn))}，助攻 ${o.s} 次`, dig:o => `救起 ${o.d} 記重扣`, srv:o => `發球直接得 ${o.a} 分` };
export function awards(r) { const P = people(r), used = new Set(), out = []; if (P.length < 8) return []; for (const [k, n, c] of AWARDS) P.filter(o => !used.has(o.id)).sort((a, b) => WORTH[k](b, r) - WORTH[k](a, r)).slice(0, c).forEach(o => { used.add(o.id); out.push({ k, n, id:o.id, t:o.t, why:WHY[k](o) }); }); return out; }
