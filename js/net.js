// Peer-to-peer matches over the artifact's live room. Everything travels in presence as absolute state:
// a short tail of numbered events is repeated in every update, so a dropped message is harmless.
import { byId } from './roster.js';
import { cleanFit } from './outfits.js';
export class Net {
  constructor() { this.room = null; this.me = null; this.st = { app:'jv1', s:'idle' }; this.ev = []; this.n = 0; this.seen = 0; this.op = null; this.h = {}; this.queue = []; this.ready = false; }
  async connect() { if (this.ready) return true; let r = null; if (window.JV_STANDALONE) { try { const m = await import('./peer.js'); r = await m.peerRoom(window.JV_PEER); } catch (e) { console.error(e); return false; } this.direct = r; this.room = r; this.ready = true; r.onPeers(c => { this.peers(c.peers); this.px?.(c.peers); }); return true; }
    if (!window.claude?.use) return false; try { r = await Promise.race([window.claude.use('room'), new Promise(q => setTimeout(() => q(null), 9000))]); } catch {} if (!r) return false; this.room = r; this.ready = true; r.onPeers(c => { this.peers(c.peers); this.px?.(c.peers); }, () => { this.ready = false; this.h.down?.(); }); return true; }
  on(k, f) { this.h[k] = f; }
  send(p) { Object.assign(this.st, p); try { this.room?.presence(p).catch(() => {}); } catch {} }
  myId() { return this.room?.peers().find(p => p.sameTab)?.peer ?? null; }
  list() { return (this.room?.peers() ?? []).filter(p => !p.sameTab && p.kind === 'viewer' && (p.presence?.app === 'jv1' && !p.presence.w || p.presence?.app === 'jv2' && !p.presence.lob?.pl) && p.presence.s === 'host').map(p => ({ peer:p.peer, team:p.presence.app === 'jv2', code:String(p.presence.c ?? '').slice(0, 6), name:String(p.presence.nm ?? '選手').slice(0, 10) })); }
  host(code, name, goal) { this.reset(); this.role = 'host'; this.team = 0; this.send({ app:'jv1', s:'host', c:code, nm:name, w:null, pk:null, rd:0, ev:[], n:0, sn:null, go:0, goal }); }
  join(peer, name) { this.reset(); this.role = 'guest'; this.team = 1; this.op = peer; this.send({ app:'jv1', s:'join', w:peer, nm:name, pk:null, rd:0, ev:[], n:0, sn:null, go:0 }); this.jt = Date.now(); }
  async hostDirect(code, name, goal) { await this.direct.open(code); this.host(code, name, goal); }
  async joinDirect(code, name) { await this.direct.dial(code); this.join('op', name); }
  joinCode(code, name) { const p = this.list().find(q => q.code === code); if (!p) return false; this.join(p.peer, name); return true; }
  // heart-beat: every update in a match carries a counter and echoes the other side's, which gives the round trip and shows when the opponent's page has gone to sleep
  beat() { const n = Date.now(); this.hb = (this.hb | 0) + 1; (this.hbt ??= {})[this.hb] = n; delete this.hbt[this.hb - 300]; return { hb:this.hb, eh:this.ohb | 0 }; }
  heard(d) { const n = Date.now(); if (Number.isInteger(d.hb) && d.hb !== this.ohb) { this.ohb = d.hb; this.rx = n; this.live = true; } const s = this.hbt?.[d.eh]; if (s) { const r = n - s; this.rtt = this.rtt ? this.rtt * .9 + r * .1 : r; for (const k in this.hbt) if (+k <= d.eh) delete this.hbt[k]; } }
  quiet() { return this.rx ? Date.now() - this.rx : 0; }
  reset() { this.hbt = {}; this.ohb = 0; this.rx = 0; this.rtt = 0; this.op = null; this.linked = false; this.ev = []; this.n = 0; this.seen = 0; this.queue = []; this.goSeen = 0; this.lost = 0; }
  leave() { this.reset(); this.role = null; this.send({ s:'idle', w:null, c:null, pk:null, rd:0, ev:[], sn:null }); if (this.direct) setTimeout(() => this.direct.shut(), 120); }
  peers(ps) {
    this.h.list?.(this.list()); if (!this.role) return; const me = this.myId(); if (!me) return; const mine = w => w === me || (this.direct && !!w);
    if (this.role === 'host' && !this.op) { const j = ps.find(p => p.presence?.app === 'jv1' && p.presence.s === 'join' && mine(p.presence.w)); if (j) { this.op = j.peer; this.send({ w:j.peer }); } }
    if (!this.op) return; const o = ps.find(p => p.peer === this.op); if (!o) { if (this.linked) { this.lost ||= Date.now(); } return; } this.lost = 0; const d = o.presence ?? {}; if (this.linked && (d.sz2 !== this.o1 || d.goal !== this.o2)) { this.o1 = d.sz2; this.o2 = d.goal; this.h.opts?.(d); }
    if (!this.linked) { if (mine(d.w)) { this.linked = true; this.opName = String(d.nm ?? '對手').slice(0, 10); this.h.link?.(this.opName); } else if (this.role === 'guest' && d.w) { this.h.full?.(); this.leave(); } return; }
    if (d.s === 'idle' || (d.w && !mine(d.w))) { this.h.left?.(); return; } this.opd = d; this.heard(d);
    if (d.pk !== this.pkS) { this.pkS = d.pk; this.h.pick?.(this.cleanPicks(d.pk), !!d.rd, d.co); } if (d.rd !== this.rdS) { this.rdS = d.rd; this.h.pick?.(this.cleanPicks(d.pk), !!d.rd, d.co); }
    if ((d.go | 0) > (this.goSeen | 0)) { this.goSeen = d.go | 0; this.h.go?.(d); }
    if (Array.isArray(d.ev)) for (const e of d.ev) if (Array.isArray(e) && e[0] > this.seen) { this.seen = e[0]; this.queue.push([String(e[1]), e[2] ?? {}]); }
    if (d.sn) this.h.snap?.(d.sn, d);
  }
  cleanPicks(p) { return Array.isArray(p) ? p.slice(0, 6).filter(q => q && byId[q.id] && !byId[q.id].coach).map(q => ({ id:q.id, fit:cleanFit(q.id, Object.fromEntries('pchskwtgx'.split('').map((k, i) => [k, String(q.f ?? '').split(',')[i]]))) })) : []; }
  event(k, d) { this.ev.push([++this.n, k, d]); while (this.ev.length > 7 || JSON.stringify(this.ev).length > 2900) this.ev.shift(); this.send({ ev:this.ev.slice() }); }
  newMatch() { this.queue = []; this.rx = Date.now(); this.live = false; this.ohb = this.opd?.hb ?? 0; this.pkS = undefined; }
  gone() { return this.lost && Date.now() - this.lost > 12000; }
}
