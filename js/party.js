// Team rooms: one person, one athlete, up to six devices. The host's device runs the match; the others send what they pressed.
// Same transport as net.js (presence as absolute state, short tail of numbered events), but one host and many guests.
import { byId } from './roster.js';
const S6 = () => Math.random().toString(36).slice(2, 8), txt = (v, n) => String(v ?? '').slice(0, n), num = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
export class Party {
  constructor(net) { this.net = net; this.h = {}; this.cid = S6(); this.reset(); net.px = ps => this.peers(ps); setInterval(() => this.pulse(), 250); }
  on(k, f) { this.h[k] = f; }
  reset() { this.role = null; this.lob = null; this.ev = []; this.n = 0; this.G = new Map(); this.queue = []; this.seen = 0; this.hostId = null; this.hb = 0; this.hbt = {}; this.rx = 0; this.goSeen = 0; this.playing = false; this.rtts = {}; this.ldd = new Set(); this.tx = 0; }
  get me() { return this.find(this.cid); }
  find(k) { if (this.lob) for (const t of [0, 1]) { const i = this.lob.S[t].findIndex(s => s.k === k); if (i >= 0) return { t, i }; } return null; }
  people() { return this.lob ? this.lob.S.flat().filter(s => s.k).length : 0; }
  room() { const L = this.lob; return L.co ? L.n : L.n * 2; }
  // ---- host
  async host(code, name, lob) { const d = this.net.direct; if (d) await d.openMany(code, 5); this.reset(); this.role = 'host'; this.code = code; this.lob = lob; Object.assign(lob.S[0][0], { k:this.cid, nm:name, rd:1 }); this.net.send({ app:'jv2', s:'host', c:code, nm:name, w:null, pk:null, sn:null, ev:[], go:0, x:null }); this.share(); }
  share() { if (this.role !== 'host') return; const L = this.lob; this.net.send({ lob:{ hk:this.cid, n:L.n, goal:L.goal, lv:L.lv, co:L.co, uw:L.uw, gg:L.gg, pl:this.playing ? 1 : 0, S:L.S.map(T => T.map(s => [s.k ?? 0, s.nm ?? '', s.id, s.f ?? '', s.rd ? 1 : 0, s.aw ? 1 : 0])) }, rt:this.rtts }); this.h.lobby?.(); }
  // a new arrival takes the emptier side; an athlete changes hands, never the team's line-up
  place(k, nm) { const L = this.lob, free = t => L.S[t].findIndex(s => !s.k), cnt = t => L.S[t].filter(s => s.k).length, T = L.co ? [0] : cnt(0) <= cnt(1) ? [0, 1] : [1, 0]; for (const t of T) { const i = free(t); if (i >= 0) { Object.assign(L.S[t][i], { k, nm, rd:0, aw:0 }); return true; } } return false; }
  move(k, t, i) { const a = this.find(k), L = this.lob, B = L.S[t]?.[i]; if (!a || !B || B.k || L.co && t) return; const A = L.S[a.t][a.i], x = { id:A.id, f:A.f }; if (L.S[t].some((s, j) => j !== i && s.id === x.id && a.t !== t)) { Object.assign(B, { k, nm:A.nm, rd:0, aw:0 }); } else { Object.assign(A, { id:B.id, f:B.f }); Object.assign(B, { k, nm:A.nm, rd:0, aw:0, ...x }); } if (k === this.cid) B.rd = 1; Object.assign(A, { k:null, nm:'', rd:0, aw:0 }); this.share(); }
  choose(k, id, f) { const a = this.find(k); if (!a || !byId[id] || byId[id].coach) return; const T = this.lob.S[a.t], j = T.findIndex((s, q) => q !== a.i && s.id === id); if (j >= 0) { if (T[j].k) return this.h.taken?.(k); Object.assign(T[j], { id:T[a.i].id, f:T[a.i].f }); } Object.assign(T[a.i], { id, f:txt(f, 120) }); this.share(); }
  drop(k) { const a = this.find(k); if (!a || k === this.cid) return; Object.assign(this.lob.S[a.t][a.i], { k:null, nm:'', rd:0, aw:0 }); this.G.get(k) && (this.G.get(k).out = 1); this.share(); }
  start() { if (this.role !== 'host') return; this.playing = true; this.ldd = new Set([this.cid]); this.ev = []; this.goN = (this.goN | 0) + 1; this.net.send({ go:this.goN, ev:[], sn:null }); this.share(); this.h.go?.(); }
  back() { this.playing = false; this.queue = []; this.ldd = new Set(); if (this.role === 'host') { for (const s of this.lob.S.flat()) s.rd = s.k === this.cid ? 1 : 0; this.net.send({ sn:null, x:null, ev:[] }); this.ev = []; for (const [k, g] of this.G) if (g.gone) this.drop(k); this.share(); } else this.net.send({ ld:0, in:null }); }
  event(k, d) { this.ev.push([++this.n, k, d]); while (this.ev.length > 10 || JSON.stringify(this.ev).length > 2300) this.ev.shift(); this.net.send({ ev:this.ev.slice() }); this.net.direct?.flush?.(); }
  lag(k) { return (this.rtts[k] ?? 120) / 1000; }
  state(m) { const now = Date.now(); if (now - this.tx < 48) return; this.tx = now; this.beat(); this.net.send({ hb:this.hb, sn:[m.snap(0), m.snap(1)], x:{ g:m.gauge.map(Math.round), a:m.armed.map(v => v ? 1 : 0), v:[m.sv?.type ?? 1, +(m.sv?.az ?? 0).toFixed(2), +(m.sv?.ad ?? 0).toFixed(2)], s:m.P.map(T => T.map(p => p.sta | 0)) }, rt:this.rtts }); }
  beat() { this.hb++; this.hbt[this.hb] = Date.now(); delete this.hbt[this.hb - 200]; }
  // ---- guest
  join(peer, name) { this.reset(); this.role = 'guest'; this.hostId = peer; this.rx = Date.now(); this.net.send({ app:'jv2', s:'in', w:peer, k:this.cid, nm:name, pk:null, ev:[], in:null, ld:0, eh:0, c:null, lob:null }); }
  ask(k, d = {}) { if (this.role === 'host') return this.hear(this.cid, k, d); this.event(k, d); }
  input(m) { const now = Date.now(); if (now - this.tx < 48) return; this.tx = now; const I = m.seat[m.me.t][m.me.i]; this.net.send({ in:[+I.x.toFixed(2), +I.z.toFixed(2), I.dig ? 1 : 0, I.aj ? 1 : 0, I.sj ? 1 : 0], v:[m.sv?.type ?? 1, +(m.sv?.az ?? 0).toFixed(2), +(m.sv?.ad ?? 0).toFixed(2), m.score[0] + m.score[1]], eh:this.hb }); }
  // ---- both
  leave() { const was = this.role; this.reset(); if (was) { this.net.send({ app:'jv1', s:'idle', w:null, c:null, lob:null, ev:[], sn:null, x:null, in:null, k:null }); if (this.net.direct) setTimeout(() => this.net.direct.shut(), 150); } }
  quiet() { return this.rx ? Date.now() - this.rx : 0; }
  pulse() { if (!this.role) return; if (this.role === 'host') { if (!this.playing || Date.now() - this.tx > 400) { this.beat(); this.net.send({ hb:this.hb, rt:this.rtts }); } const now = Date.now(); for (const [k, g] of this.G) { const a = this.find(k); if (!a) continue; const s = this.lob.S[a.t][a.i], q = now - g.rx; if (!g.gone && q > 6000) { g.gone = 1; s.aw = 1; if (this.playing) this.h.away?.(a.t, a.i, s, true); this.share(); } if (g.gone && !this.playing && q > 20000) this.drop(k); } }
    else { if (Date.now() - this.tx > 400) this.net.send({ eh:this.hb }); this.h.host?.(this.quiet()); } }
  hear(k, kind, d) { const L = this.lob, a = this.find(k); if (!a || !d || typeof d !== 'object') return; if (kind === 'seat') { if (!this.playing) this.move(k, d.t === 1 ? 1 : 0, d.i | 0); } else if (kind === 'ani') { if (!this.playing) this.choose(k, String(d.id), d.f); } else if (kind === 'rd') { L.S[a.t][a.i].rd = d.v ? 1 : 0; this.share(); } else if (kind === 'k' && this.playing) { const q = { ...d }; for (const [f, r] of [['off', .9], ['l', 3.3]]) if (q[f] != null) q[f] = num(q[f], -r, r); if (q.g !== undefined) q.g = num(q.g, 0, 3) | 0; if (q.aim) q.aim = { x:num(q.aim.x, -1, 1), z:num(q.aim.z, -1, 1) }; q.s = q.s && typeof q.s === 'object' ? { d:num(q.s.d, 1.5, 8.5), z:num(q.s.z, -4.2, 4.2) } : null; this.h.key?.(a.t, a.i, String(q.k), q); } else if (kind === 'pk' && this.playing) this.h.pickh?.(a.t, a.i, d.i | 0); }
  peers(ps) {
    if (!this.role) return; const now = Date.now();
    if (this.role === 'host') { const me = this.net.myId(); for (const p of ps) { const d = p.presence; if (p.sameTab || d?.app !== 'jv2' || d.s !== 'in' || !(d.w === me || this.net.direct) || !d.k) continue; const k = txt(d.k, 8); let g = this.G.get(k);
        if (!g) { if (this.playing || !this.place(k, txt(d.nm, 8) || '玩家')) { continue; } this.G.set(k, g = { rx:now, seen:0, eh:-1 }); this.h.joined?.(txt(d.nm, 8)); this.share(); }
        if (g.out) continue; if (d.eh !== g.eh) { g.eh = d.eh; g.rx = now; const s = this.hbt[d.eh]; if (s) { const r = now - s; g.rtt = g.rtt ? g.rtt * .85 + r * .15 : r; this.rtts[k] = Math.round(g.rtt); } if (g.gone) { g.gone = 0; const a = this.find(k); if (a) { const s2 = this.lob.S[a.t][a.i]; s2.aw = 0; if (this.playing) this.h.away?.(a.t, a.i, s2, false); this.share(); } } }
        if (d.ld && this.playing) this.ldd.add(k); if (Array.isArray(d.ev)) for (const e of d.ev) if (Array.isArray(e) && e[0] > g.seen) { g.seen = e[0]; this.hear(k, String(e[1]), e[2] ?? {}); }
        if (this.playing && Array.isArray(d.in)) { const a = this.find(k); if (a) this.h.input?.(a.t, a.i, d.in, d.v); } } return; }
    const o = ps.find(p => p.peer === this.hostId), d = o?.presence; if (!d) return; if (d.app !== 'jv2' || d.s !== 'host') { if (this.lob) this.h.closed?.(); return; } if (d.hb !== this.hb) { this.hb = d.hb | 0; this.rx = now; } if (d.rt) this.rtts = d.rt;
    const j = JSON.stringify(d.lob ?? null); if (d.lob && j !== this.lobJ) { this.lobJ = j; const L = d.lob; if (Array.isArray(L.S)) { this.lob = { hk:txt(L.hk, 8), n:num(L.n, 2, 3) | 0, goal:num(L.goal, 5, 25) | 0, lv:num(L.lv, 0, 3) | 0, co:!!L.co, uw:!!L.uw, gg:!!L.gg, pl:!!L.pl, S:L.S.slice(0, 2).map(T => T.slice(0, 3).map(s => ({ k:s[0] ? txt(s[0], 8) : null, nm:txt(s[1], 8), id:byId[s[2]] ? s[2] : 'tiger', f:txt(s[3], 120), rd:!!s[4], aw:!!s[5] }))) }; const in_ = !!this.me; if (this.was && !in_) return this.h.closed?.('你已離開這間房'); this.was = in_; this.h.lobby?.(); if (this.playing && !this.lob.pl) { this.h.over?.(); } } }
    if (Array.isArray(d.ev)) for (const e of d.ev) if (Array.isArray(e) && e[0] > this.seen) { this.seen = e[0]; if (this.playing || this.lob?.pl) this.queue.push([String(e[1]), e[2] ?? {}, now]); }
    if ((d.go | 0) > this.goSeen) { const first = this.goSeen === 0 && !this.me; this.goSeen = d.go | 0; if (this.me && this.lob.pl && !first) { this.playing = true; this.h.go?.(); } }
    if (this.playing && d.sn) this.h.snap?.(d.sn, d.x);
  }
}
