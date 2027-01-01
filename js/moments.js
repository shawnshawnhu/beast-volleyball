// Three big moments of a match, built on the same stage as the opening film: the face-off before it, the winning point, and the page after it.
// E hands over what lives in game.js: { stage, gym, fx, snd, drama, ath, match, rec, shotT, landAt, online, big, sm, wide(f), cam(o), shake(v), start(cine), clear(), names, mode, size, lines, persona }
import * as THREE from 'three';
import { RED, BLUE, INK, PAPER, GOLD } from './drama.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const mix = (a, b, k) => a + (b - a) * k, cl = THREE.MathUtils.clamp, seg = (t, a, b) => cl((t - a) / (b - a), 0, 1), out3 = k => 1 - (1 - k) ** 3, in2 = k => k * k, ez = k => k * k * (3 - 2 * k), V = (x, y, z) => new THREE.Vector3(x, y, z);
const once = () => { const s = new Set(); return (k, t, at, f) => { if (t >= at && !s.has(k)) { s.add(k); f(); } }; };
const bar = h => document.getElementById('cine').style.setProperty('--lb', h + '%');
const flash = c => { const f = document.getElementById('cinF'); f.className = ''; void f.offsetWidth; f.className = c; };
const neg = on => document.body.classList.toggle('neg1', on);
function headOf(a, v) { const M = a.M; return v.set(M.hc[0] - M.j.head[0], M.hc[1] - M.j.head[1], M.hc[2] - M.j.head[2]).applyMatrix4(a.bones.head.matrixWorld); }

const tall = a => a.height * a.per.scale; // from a hamster to a giraffe: every shot is framed on the one who is in it
// ---------------- before: two lines of shadows walk up to the net, look each other in the eye, and the lights come on
export function duel(E, done) {
  const { snd:S, drama:D, fx } = E, A = E.ath, at = once(), n = Math.max(A[0].length, A[1].length), v = V(0, 0, 0), T1 = 2.1, T2 = T1 + .62, T3 = T2 + .62, dur = T3 + 2.9, gap = n > 3 ? .86 : 1.02, lead = [A[0][0], A[1][0]], hi = Math.max(...A.flat().map(tall)), up = Math.max(0, hi - 1.9);
  D.warm('sun', 'eyeR', 'eyeB', 'vs'); D.tagFx(fx); D.tag(...A.flat().map(a => a.root)); A.forEach((L, t) => L.forEach((a, i) => { a.cs = { x:0, z:0, ry:t ? -1.57 : 1.57, snap:1, lookW:0 }; }));
  const side = (t, i) => (t ? 1 : -1) * (.82 + i * gap);
  E.start({ dur, cls:'duel', title:[el('small', '', '我方'), el('b', '', E.names[0])].slice(E.names[0] === '你的隊伍' ? 1 : 1), done() { D.off(); A.flat().forEach(a => D.ink(a, false)); bar(0); done(); },
    other:[el('b', '', E.names[1])], says:[{ t:T3 + .35, a:lead[0], s:E.lines[lead[0].id].taunt, f:() => S.voice(lead[0].id, .9) }, { t:T3 + 1.65, a:lead[1], s:E.lines[lead[1].id].taunt, f:() => S.voice(lead[1].id, .9) }],
    step(t, dt) {
      if (t < T1) { at('a', t, 0, () => { D.show('sun'); D.light(0); bar(11); A.flat().forEach(a => D.ink(a, true)); S.thud(1); });
        const k = t / T1, st = Math.floor(t / .29); if (st !== this.st) { this.st = st; S.thud(.75); E.shake(.16); }
        A.forEach((L, s) => L.forEach((a, i) => { const c = a.cs, sg = s ? 1 : -1; c.x = side(s, i) + sg * 2.3 * (1 - k); c.z = -(i % 2) * .5; c.run = .5; c.spd = 1.15; c.pose = 'idle'; c.mood = 'grit'; c.snap = 1; c.ry = s ? -1.57 : 1.57; c.look = null; }));
        const hw = .9 + n * gap, Aq = E.stage.w / E.stage.h, f = 30, far = Math.max(4.6 + up * 2.2, hw / (Math.tan(f * Math.PI / 360) * Aq) + .6), z = mix(far * 1.16, far * .92, ez(k)); E.cam({ x:mix(-.35, 0, k), y:.55, z, tx:0, ty:1.18 + up * .3, tz:0, f, blur:0, roll:mix(-.03, 0, k) });
      } else if (t < T3) { const s = t < T2 ? 0 : 1, a = lead[s], k = seg(t, s ? T2 : T1, s ? T3 : T2);
        at('e' + s, t, s ? T2 : T1, () => { D.show(s ? 'eyeB' : 'eyeR', s ? -1 : 1); D.light(1.1); bar(30); A.flat().forEach(q => { q.cs.hide = q !== a; D.ink(q, false); }); Object.assign(a.cs, { x:0, z:0, ry:0, run:0, spd:0, pose:'ready', mood:'grit', rate:.01, hide:false }); a.run = 0; a.snap('ready'); a.root.position.set(0, 0, 0); a.root.rotation.y = 0; a.mood = 'grit'; a.blink = 9; a.update(.05, {}); a.root.updateMatrixWorld(true); headOf(a, v); this.h = v.clone(); S.slap(); S.boom(); flash('w'); });
        const h = this.h, R = a.M.R, d = s ? -1 : 1, px = h.x + d * R * mix(-.34, .2, out3(k)), zz = mix(6.2, 5.5, in2(k)); a.cs.look = null; E.cam({ x:px, y:h.y - R * .1, z:h.z + zz, tx:px, ty:h.y - R * .1, tz:h.z, f:2 * Math.atan(R * 1.05 / 6.2) * 57.3, blur:0, roll:d * .035 });
      } else { const w = t - T3, k = seg(t, T3, dur);
        at('l', t, T3, () => { D.show('vs'); D.light(1.2); D.shards(V(0, 1.3, -1.4), [PAPER, INK, GOLD]); bar(7); flash('w'); S.boom(); S.hit(1); E.shake(.9); E.big ? S.cheer(1.2) : S.clap(); A.forEach((L, s) => L.forEach((a, i) => { const sg = s ? 1 : -1, c = a.cs; Object.assign(c, { x:sg * (i ? 1.0 + i * .74 : .66), y:0, z:i ? -.5 - (i % 2) * .55 : .1, ry:-sg * (i ? .95 : 1.2), snap:1, run:0, spd:0, rate:1, hide:false, pose:i ? ['power', 'fist', 'cheer'][i % 3] : 'power', mood:'shout', look:i ? null : V(-sg * .7, 1.75, .9), lookW:.8 }); a.run = 0; a.snap(c.pose); })); });
        const m = w < 1.65 ? 0 : 1; lead.forEach((a, s) => { a.cs.mood = w < .35 || s === m ? 'shout' : 'grit'; a.cs.x = (s ? 1 : -1) * (.66 - .1 * out3(seg(w, s * 1.65 + .25, s * 1.65 + .45)) * (s === m ? 1 : 0)); }); A.forEach((L, s) => L.forEach((a, i) => { if (i) a.cs.y = Math.abs(Math.sin(w * 7 + i * 1.3)) * .12 * (s === m ? 1 : .25); }));
        D.splinter(.3 + .7 * k, 1.7); const sw = ez(seg(w, 1.45, 1.85)); E.cam({ x:mix(-.34, .34, sw), y:.95, z:mix(4.5, 3.75, out3(k)) + up * 1.9, tx:mix(-.3, .3, sw), ty:1.3 + up * .42, tz:0, f:E.wide(40), blur:0, roll:mix(-.03, .03, sw) }); }
    } });
}

// ---------------- the last touch of the match, stopped in the air
const HOW = { spike:['扣球', 'windup'], tip:['輕吊', 'jump'], ace:['發球', 'windup'], block:['攔網', 'block'], blockout:['打手出界', 'windup'] };
export function final(E, d, done) {
  const { snd:S, drama:D, fx } = E, w = d.team, sg = w ? 1 : -1, A = E.ath, at = once(), by = d.by && A[w].find(a => a.p === d.by), h = by ?? A[w][0], how = by ? HOW[d.why] : null, R = E.rec, tH = d.why === 'ace' ? E.shotT.serve : E.shotT.spike, fr = how && R.length ? R.reduce((a, b) => Math.abs(b.t - tH) < Math.abs(a.t - tH) ? b : a) : null, all = A.flat(), hi = all.indexOf(h);
  const u = fr?.A[hi], X = cl(u ? u[0] : h.p.x, -9.6, 9.6), Z = cl(u ? u[2] : h.p.z, -4, 4), Y = how ? cl(u ? u[1] : .7, d.why === 'block' ? .55 : .7, 1.5) : .9, pose = how ? how[1] : 'fist', L = V(E.landAt?.x ?? -sg * 5, .15, E.landAt?.z ?? 0), P = V(0, 0, 0), C = V(0, 0, 0), T0 = .34, T1 = T0 + 1.55, T2 = T1 + .2, dur = how ? T2 + .62 : T1 + .1, ry = w ? -1.57 : 1.57, blue = w === 1;
  D.warm(blue ? 'hitD' : 'hitC'); D.tagFx(fx); D.tag(...all.map(a => a.root)); all.forEach((a, i) => { const q = fr?.A[i]; a.cs = { x:q ? q[0] : a.p.x, y:q ? q[1] : 0, z:q ? q[2] : a.p.z, ry:q ? q[3] : a.root.rotation.y, pose:q ? q[4] : 'ready', snap:1, rate:.05 }; }); Object.assign(h.cs, { x:X, y:Y, z:Z, ry, pose, mood:'shout' });
  h.snap(pose); h.root.position.set(X, Y, Z); h.root.rotation.y = ry; h.mood = 'shout'; h.update(.05, {}); h.root.updateMatrixWorld(true); { const l = h.handPos('L', V(0, 0, 0)), r = h.handPos('R', V(0, 0, 0)); d.why === 'block' ? P.copy(l).lerp(r, .5).add(V(-sg * .2, .3, 0)) : P.copy(l).add(V(-sg * .34, .4, -sg * .06)); } const hd = headOf(h, V(0, 0, 0)), R0 = h.M.R * h.per.scale, zm = cl(tall(h) / 1.75, .74, 1.32); if (how) P.y = Math.max(P.y, hd.y + R0 * (d.why === 'block' ? 1.25 : .9) + .12); C.set(X - sg * .15, hd.y - .32 * zm + (how ? .12 : -.12) * zm, Z); const zs = w ? 1 : -1; // a hitter's chest opens towards this side, so the face stays in the picture
  E.start({ dur, cls:'fin t' + w, title:[el('small', '', '致勝一分'), el('b', '', h.def.name), el('span', '', how ? how[0] + '拿下比賽！' : '對手失誤，比賽結束！')], done() { D.off(); neg(false); bar(0); fx.ball.visible = true; E.clear(); done(); },
    step(t, dt) { const c = h.cs; c.look = null;
      if (t < T0) { const k = seg(t, 0, T0); at('n', t, 0, () => { neg(true); bar(9); S.boom(); S.hit(1); E.shake(1); S.voice(h.id, 1); }); at('p', t, .13, () => neg(false)); c.look = V(C.x - sg * 3, C.y, C.z + zs * 4); E.cam({ x:C.x - sg * zm * mix(3.3, 2.2, out3(k)), y:C.y + mix(.75, .5, k), z:C.z + zs * zm * mix(3.6, 2.7, out3(k)), tx:C.x, ty:C.y, tz:C.z, f:E.wide(40), blur:.05 * k, roll:-sg * zs * .08 });
      } else if (t < T2) { at('h', t, T0, () => { D.show(blue ? 'hitD' : 'hitC'); D.light(1.25); D.shards(P, blue ? [PAPER, INK, '#9fc0ff'] : [PAPER, INK, GOLD]); all.forEach(a => { a.cs.hide = a !== h; }); flash('w'); fx.shock(P, '#fff', 2.4, false, .6); S.slap(); S.boom(); E.shake(.7); });
        const k = seg(t, T0, T1), e = ez(k), k2 = seg(t, T1, T2), a0 = mix(1.45, .38, e), r = zm * mix(3.5, 2.75, out3(k)); D.splinter(seg(t, T0, T2)); if (how) at('s', t, T1, () => { h.snap(d.why === 'block' ? 'block' : 'swing'); c.pose = d.why === 'block' ? 'block' : 'swing'; c.rate = 1; S.hit(1); });
        const cx = C.x - sg * Math.cos(a0) * r, cz = C.z + zs * Math.sin(a0) * r, cy = Math.max(.3, C.y + mix(-.85, .1, e)); c.look = V(cx, cy, cz); E.cam({ x:cx, y:cy, z:cz, tx:C.x, ty:C.y + .12, tz:C.z, f:E.wide(mix(42, 38, e)), blur:0, roll:mix(.13, -.09, e) * sg * zs }); this.k2 = k2;
      } else { at('g', t, T2, () => { D.off(); all.forEach(a => { a.cs.hide = false; }); bar(5); }); const k = seg(t, T2, T2 + .12); at('b', t, T2 + .12, () => { S.floor(); S.boom(); fx.shock(V(L.x, .05, L.z), '#ffe28a', 3.4); fx.dust(V(L.x, .05, L.z), 22, 3.4); E.shake(1); flash('w'); }); const b = seg(t, T2 + .12, dur); this.b = k < 1 ? V(L.x + sg * 2.2 * (1 - k), .15 + 1.9 * (1 - k), L.z) : V(L.x - sg * b * .8, .15 + Math.sin(b * 2.4) * .75, L.z + b * .3);
        E.cam({ x:L.x - sg * 1.7, y:.28, z:L.z + 2.5, tx:mix(L.x, X, .12), ty:.75, tz:mix(L.z, Z, .12), f:E.wide(50), blur:0, roll:.06 }); }
      if (!how) fx.ball.visible = false; else { const q = t < T1 ? P : t < T2 ? P.clone().lerp(V(P.x - sg * 3.4, P.y - 1.5, P.z), in2(this.k2)) : this.b; fx.ballAt({ x:q.x, y:q.y, z:q.z }, dt, { trail:t > T2 && t < T2 + .12 ? .6 : 0, pow:.6 }); fx.ball.rotation.z -= dt * (t > T1 ? 26 : 1); }
    } });
}

// ---------------- match point: the lights go down, and there is only the one with the ball
export function matchPoint(E, t, done) {
  const { snd:S, drama:D, fx } = E, m = E.match, all = E.ath.flat(), srv = E.ath[m.serving][m.server], sg = m.serving ? 1 : -1, p = srv.p, at = once(), T1 = .95, dur = 1.95, blue = m.serving === 1, tl = tall(srv);
  D.warm(blue ? 'eyeB' : 'eyeR'); D.tagFx(fx); D.tag(srv.root); all.forEach(a => { a.cs = { x:a.p.x, y:0, z:a.p.z, ry:a.p.team ? -1.57 : 1.57, snap:1, pose:a === srv ? 'serveH' : 'ready', mood:'grit', look:V(0, 1.6, 0), lookW:.5 }; });
  E.start({ dur, cls:'mpt t' + t, title:[el('small', '', `${m.score[0]}：${m.score[1]}`), el('b', '', '賽末點'), el('span', '', `${srv.def.name}發球`)], done() { D.off(); bar(0); fx.ball.visible = true; E.clear(); done(); },
    step(t0, dt) {
      if (t0 < T1) { const k = t0 / T1; at('a', t0, 0, () => { bar(10); E.dim(.55); S.clunk(); }); at('b', t0, .3, () => { E.dim(1); S.clunk(); S.beat(1); }); at('c', t0, .86, () => S.beat(.8));
        const h = srv.handPos('L', V(0, 0, 0)); fx.ballAt({ x:h.x - sg * .06, y:h.y + .17, z:h.z }, dt, { trail:0 }); const zm = cl(tl / 1.75, .75, 1.6); E.cam({ x:p.x + sg * zm * mix(2.5, 1.8, out3(k)), y:mix(.75, 1.0, k) * zm, z:p.z + zm * mix(1.9, 1.35, out3(k)), tx:p.x - sg * 3.2, ty:1.35, tz:p.z * .55, f:E.wide(44), blur:0, roll:mix(.05, .01, k) });
      } else { const k = seg(t0, T1, dur); at('e', t0, T1, () => { D.show(blue ? 'eyeB' : 'eyeR', blue ? -1 : 1); D.light(1.05); bar(30); all.forEach(a => { a.cs.hide = a !== srv; }); Object.assign(srv.cs, { x:0, z:0, ry:0, pose:'ready', rate:.01, look:null }); srv.snap('ready'); srv.root.position.set(0, 0, 0); srv.root.rotation.y = 0; srv.mood = 'grit'; srv.blink = 9; srv.update(.05, {}); srv.root.updateMatrixWorld(true); this.h = headOf(srv, V(0, 0, 0)); S.beat(1.1); flash('w'); }); at('f', t0, T1 + .56, () => S.beat(.8));
        fx.ball.visible = false; const h = this.h, R = srv.M.R, d = blue ? -1 : 1, px = h.x + d * R * mix(-.2, .14, k); E.cam({ x:px, y:h.y - R * .1, z:h.z + mix(6.2, 5.2, ez(k)), tx:px, ty:h.y - R * .1, tz:h.z, f:2 * Math.atan(R * 1.05 / 6.2) * 57.3, blur:0, roll:d * .03 }); }
    } });
}

// ---------------- half a second of stopped time for a great block or a great save. The match itself stands still, so nobody loses a beat
export class Clutch {
  constructor(E, { a, kind, v, team, ult }) {
    Object.assign(this, { E, a, kind, team, t:0, dur:.56, v:v.clone(), at:once() }); const D = E.drama, sg = team ? 1 : -1, blue = team === 1, blk = kind === 'block'; this.keep = { pos:a.root.position.clone(), ry:a.root.rotation.y, run:a.run }; D.tagFx(E.fx); D.tag(a.root); D.show(blk ? (blue ? 'hitD' : 'hitC') : blue ? 'hitD' : 'hitB'); D.light(1.25); for (const q of E.ath.flat()) if (q !== a) { q.was = q.root.visible; q.root.visible = false; }
    if (blk) { a.root.rotation.y = -sg * 1.57; a.snap('block'); } else { a.root.rotation.y = Math.atan2(v.x - a.root.position.x || -sg * .01, v.z - a.root.position.z); a.snap('dive'); } a.run = 0; a.mood = 'shout'; a.blink = 9; a.update(.05, { air:blk }); a.root.updateMatrixWorld(true);
    const l = a.handPos('L', V(0, 0, 0)), r = a.handPos('R', V(0, 0, 0)), m = l.lerp(r, .5), h = headOf(a, V(0, 0, 0)), ry = a.root.rotation.y, F = V(Math.sin(ry), 0, Math.cos(ry)), zm = cl(tall(a) / 1.75, .74, 1.32); this.zm = zm; this.F = F;
    if (blk) { this.P = m.add(V(-sg * .22, .08, 0)); this.P.y = Math.max(this.P.y, h.y + a.M.R * a.per.scale + .1); this.C = V(h.x - sg * .1, h.y - .1 * zm, h.z); } else { this.P = m.addScaledVector(F, .24); this.P.y = Math.max(.2, m.y + .06); this.C = h.clone().lerp(this.P, .5); this.C.y = Math.max(.4 * zm, this.C.y); }
    D.shards(this.P, blue ? [PAPER, INK, '#9fc0ff'] : blk ? [PAPER, INK, GOLD] : [RED, INK, GOLD]); E.fx.shock(this.P, '#fff', 2.2, false, .5); E.snd.boom(); E.snd.slap(); E.snd.voice(a.id, 1); E.shake(.8);
    const e = document.getElementById('clt'); e.replaceChildren(el('b', '', blk ? '蓋下去！' : '救起！'), el('span', '', a.def.name + (ult ? blk ? '　攔下必殺' : '　接住必殺' : ''))); e.className = ''; void e.offsetWidth; e.className = 'on t' + team; document.body.classList.add('clt');
  }
  tick(dt) { const { E, a, F, C, P, zm } = this, blk = this.kind === 'block', zs = this.team ? 1 : -1; this.t += dt; const k = cl(this.t / this.dur, 0, 1), e = out3(k); if (k >= 1) return false; E.drama.splinter(k); a.update(Math.min(dt, .05) * .05, { air:blk, look:E.stage.cam.position, lookW:blk ? .8 : 0 });
    // round from the side to the front of wherever the athlete is facing
    const an = Math.atan2(F.z, F.x) + (blk ? -zs * mix(1.15, .5, e) : -zs * mix(1.1, .42, e)), r = zm * (blk ? mix(3.1, 2.55, e) : mix(3.0, 2.5, e)), y = blk ? C.y - mix(.9, .55, e) * zm : mix(.2, .42, e); E.fx.ballAt({ x:P.x, y:P.y, z:P.z }, dt, { trail:0 }); E.fx.ball.rotation.z -= dt * 2;
    const o = (E.stage.w / E.stage.h < 1 ? 0 : .42) * zm * zs; E.cam({ x:C.x + Math.cos(an) * r - Math.sin(an) * o, y:Math.max(.14, y), z:C.z + Math.sin(an) * r + Math.cos(an) * o, tx:C.x - Math.sin(an) * o, ty:C.y, tz:C.z + Math.cos(an) * o, f:E.wide(40), blur:0, roll:zs * mix(.14, -.03, e) }); return true; }
  end() { const { E, a, keep } = this; E.drama.off(); for (const q of E.ath.flat()) if (q !== a) q.root.visible = q.was ?? true; a.root.position.copy(keep.pos); a.root.rotation.y = keep.ry; a.run = keep.run; a.mood = null; document.body.classList.remove('clt'); document.getElementById('clt').className = ''; E.fx.hist.length = 0; }
}

// ---------------- time-out: the coach calls it, and everybody bends over you. The huddle stays up beside the sheet and breaks with a shout
export class Huddle {
  constructor(E, { t, by, coach, caller, pre }) {
    Object.assign(this, { E, t, pre, coach, caller, time:0, mode:pre ? 'ring' : 'tee', m0:0, at:once() }); const D = E.drama; D.warm('hitC', 'hitD'); D.tagFx(E.fx); this.all = [...E.ath.flat(), ...E.coaches()]; D.tag(...this.all.map(a => a.root)); this.keep = this.all.map(a => [a, a.root.position.clone(), a.root.rotation.y, a.root.visible]); this.all.forEach(a => { a.root.visible = false; a.run = 0; }); E.fx.ball.visible = false; for (const q of [...E.fx.blob, ...E.fx.feet]) q.visible = false; D.light(1.15); this.key = E.stage.key.position.clone(); this.by = by; document.body.classList.add('hud2'); this.side(t); }
  // whose huddle we are in (two people on one device take turns)
  side(t) { this.t = t; this.all.forEach(a => { a.root.visible = false; }); const c = this.coach[t]; this.ring = [...(c ? [c] : []), ...this.E.ath[t]]; this.page = t ? 'hitD' : 'hitC'; const n = this.ring.length; this.Rh = Math.max(.46, n * .7 / 6.283);
    this.slot = this.ring.map((a, i) => { const th = -Math.PI / 2 + i / n * 6.283; /* the coach at the bottom of the picture: that is the one face the right way up */ a.root.visible = true; a.root.position.set(0, 0, 0); a.root.rotation.y = Math.atan2(-Math.cos(th), -Math.sin(th)); a.snap('c_hud'); a.lx = a.ly = 0; a.blink = 2 + i; a.update(.0001, {}); a.root.updateMatrixWorld(true); const h = headOf(a, V(0, 0, 0)); return { th, ry:a.root.rotation.y, dx:h.x, dy:h.y, dz:h.z }; }); if (this.mode !== 'tee') this.m0 = this.time; }
  word(w, sub, t) { const e = document.getElementById('clt'); e.replaceChildren(el('b', '', w), ...(sub ? [el('span', '', sub)] : [])); e.className = ''; void e.offsetWidth; e.className = `on tow t${t}`; }
  noword() { document.getElementById('clt').className = ''; }
  skip() { if (this.mode === 'tee' || this.mode === 'ring') { this.mode = 'sheet'; this.m0 = this.time - 1; this.noword(); } else if (this.mode === 'go') this.done = true; }
  go() { this.mode = 'go'; this.m0 = this.time; this.at = once(); this.done = false; }
  tick(dt) { const { E, ring } = this, D = E.drama, S = E.snd, A = E.stage.w / E.stage.h, port = A < 1; this.time += dt; let t = this.time - this.m0;
    if (this.mode === 'tee') { const a = this.caller, bt = this.by; this.at('t', t, 0, () => { ring.forEach(q => { q.root.visible = false; }); a.root.visible = true; D.show(bt ? 'hitD' : 'hitC'); D.shards(V(0, 1.1, 0), bt ? [PAPER, INK, '#9fc0ff'] : [PAPER, INK, GOLD]); a.root.position.set(0, 0, 0); a.root.rotation.y = bt ? .25 : -.25; a.snap('c_yell'); a.set('c_tee'); a.mood = 'shout'; a.blink = 9; this.word('暫停！', a.def.name + (a.def.coach ? '教練' : ''), bt); S.slap(); S.boom(); a.def.coach ? S.clap() : S.voice(a.id, 1); E.shake(.6); });
      const k = seg(t, 0, .95), zm = cl(tall(a) / 1.75, .7, 1.4), s = (bt ? 1 : -1) * (port ? 0 : .55) * zm, r = zm * mix(3.6, 2.9, out3(k)); D.splinter(k); a.update(dt, { look:E.stage.cam.position, lookW:.6 }); E.cam({ x:s, y:tall(a) * .5, z:r, tx:s, ty:tall(a) * .62, tz:0, f:E.wide(36), blur:0, roll:(bt ? -1 : 1) * mix(.12, .02, out3(k)) }); if (t >= .95) { this.mode = 'ring'; this.m0 = this.time; this.noword(); a.root.visible = false; } return; }
    const go = this.mode === 'go'; if (go && t > .46) { this.at('u', t, .46, () => { D.show(this.page); E.stage.key.position.copy(this.key); ring.forEach(a => { a.root.visible = true; }); D.shards(V(0, 1.3, -1), this.t ? [PAPER, INK, '#9fc0ff'] : [PAPER, INK, GOLD]); ring.forEach((a, i) => { a.snap(i % 2 ? 'cheer' : 'fist'); a.mood = 'shout'; }); this.word('上！', '', this.t); S.boom(); S.hit(1); E.big ? S.cheer(1.1) : S.clap(); S.voice(E.ath[this.t][0].id, 1); E.shake(.9); });
      const k = seg(t, .46, 1.3), n = ring.length, hi = Math.max(...ring.map(tall)), w = Math.max(1, (n - 1) * .46); D.splinter(k, 1.7); ring.forEach((a, i) => { const q = i - (n - 1) / 2; a.root.position.set(q * .98, Math.sin(Math.min(1, k * 1.15) * Math.PI) * (.55 + (i % 3) * .16), -Math.abs(q) * .28); a.root.rotation.y = -q * .1; a.update(Math.min(dt, .05) * .35, { air:true, look:E.stage.cam.position, lookW:.7 }); }); const f = E.wide(42), far = Math.max(3.5 + Math.max(0, hi - 1.9) * 1.6, (w + .7) / (Math.tan(f * Math.PI / 360) * A)); const off = port ? 0 : -far * .17; E.cam({ x:off, y:.5, z:mix(far * 1.12, far, out3(k)) * (port ? 1 : 1.1), tx:off, ty:1.3 + Math.max(0, hi - 1.9) * .3, tz:0, f, blur:0, roll:mix(-.05, .02, k) }); if (t > 1.3) this.done = true; return; }
    // seen from the floor: a ring of faces
    this.at('r' + this.t, 1, 0, () => { D.show(this.page); D.still = true; flash('w'); ring.forEach((a, i) => { a.root.visible = true; a.root.rotation.y = this.slot[i].ry; a.snap('c_hud'); }); E.stage.key.position.set(-3, -9, 4); }); const sh = this.mode === 'sheet' || go, k = sh && !this.pre ? (go ? 1 - out3(seg(t, 0, .2)) : out3(seg(t, 0, .35))) : this.mode === 'sheet' || this.pre && !go ? 1 : 0, f = 40, Rv = this.Rh + .52, hv = Math.tan(f * Math.PI / 360), need = (port ? Rv / A : Rv) * (port ? 1 : mix(1, Math.max(1, 1 / (A * .42)), k)), d = need / hv, hw = d * hv * A, hh = d * hv, sx = port ? 0 : hw * .58 * k, sz = port ? -hh * .6 * k : 0, Y = 1.4;
    ring.forEach((a, i) => { const q = this.slot[i], on = this.mode === 'ring' ? out3(seg(t, i * .11, i * .11 + .17)) : 1, rh = this.Rh + 1.7 * (1 - on), talk = i === 0, bob = Math.sin(this.time * (talk ? 5.2 : 2.1) + i * 1.9) * (talk ? .035 : .014) + (go ? -.1 * seg(t, 0, .3) : 0); if (this.mode === 'ring') this.at('p' + this.t + i, t, i * .11 + .05, () => { S.thud(.7); E.shake(.16); if (talk && !a.def.coach) S.voice(a.id, .8); });
      a.root.position.set(rh * Math.cos(q.th) - q.dx, Y + bob - q.dy, rh * Math.sin(q.th) - q.dz); a.set(go ? 'c_in' : 'c_hud'); a.mood = go ? 'shout' : talk ? (Math.sin(this.time * 7) > -.2 ? 'shout' : 'grit') : Math.sin(this.time * .7 + i * 2.4) > .3 ? 'grit' : 'focus'; a.update(dt, { look:null }); });
    E.cam({ x:sx, y:Y - d, z:sz, tx:sx, ty:Y + 1, tz:sz - .04, f, blur:0, roll:0 });
    if (this.mode === 'ring' && t > ring.length * .11 + (this.pre ? .25 : .55)) { this.mode = 'sheet'; this.m0 = this.time; } }
  end() { this.noword(); this.E.stage.key.position.copy(this.key); document.body.classList.remove('hud2'); this.E.drama.off(); for (const [a, p, ry, v] of this.keep) { a.root.position.copy(p); a.root.rotation.y = ry; a.root.visible = v; a.mood = null; a.set(a.def.coach ? 'c_wait' : 'ready'); } this.E.fx.ball.visible = true; this.E.fx.hist.length = 0; }
}

// ---------------- a move for two: the picture is cut in half, one on each side, and the halves close on the ball
export class Pair {
  constructor(E, { p, mate, team, dur }) {
    const D = E.drama, A = E.ath.flat(), a = A.find(q => q.p === mate), b = A.find(q => q.p === p); Object.assign(this, { E, a, b, team, t:0, k:dur / 2.7, at:once() }); D.warm('pair' + team, team ? 'hitD' : 'hitC'); D.tagFx(E.fx); D.tag(a.root, b.root); this.keep = [a, b].map(q => [q, q.root.position.clone(), q.root.rotation.y]); for (const q of A) if (q !== a && q !== b) q.root.visible = false; D.show('pair' + team); D.light(1.2); for (const q of [...E.fx.blob, ...E.fx.feet]) q.visible = false;
    this.set(a, a.stance, 'grin'); this.set(b, 'power', 'grit'); [a, b].forEach(q => { q.blink = 9; q.run = 0; });
  }
  set(q, pose, mood) { q.snap(pose); q.mood = mood; }
  tick(dt) { const { E, a, b, team } = this, D = E.drama, S = E.snd, fx = E.fx; this.t += dt; const t = this.t / this.k, T1 = .95, T2 = 1.5, ha = tall(a), hb = tall(b), z = Math.max(ha, hb); let ball = null, rate = 1;
    if (t < T1) { // each in a half of their own, heads level whatever their size
      this.at('a', t, 0, () => { S.slap(); S.voice(a.id, .9); E.shake(.4); }); this.at('b', t, .26, () => { S.slap(); S.boom(); S.voice(b.id, .9); E.shake(.6); }); const ka = out3(seg(t, 0, .2)), kb = out3(seg(t, .26, .46)), hx = E.stage.w / E.stage.h < 1 ? .46 : .98, top = 1.62;
      a.root.position.set(-hx - 2.6 * (1 - ka), top - ha * .9, 0); b.root.position.set(hx + 2.6 * (1 - kb), top - hb * .9, 0); a.root.rotation.y = .5; b.root.rotation.y = -.5; E.cam({ x:0, y:1.12, z:3.5 - t * .22, tx:0, ty:1.16, tz:0, f:E.wide(36), blur:0, roll:0 }); rate = .5;
    } else if (t < T2) { const k = seg(t, T1, T2); this.at('j', t, T1, () => { this.set(a, 'setGo', 'shout'); this.set(b, 'windup', 'shout'); S.jump(); S.set(); flash('w'); }); // up together
      a.root.position.set(mix(-1.25, -.72, k), .12 * out3(k), .1); b.root.position.set(mix(1.5, .74, k), out3(k) * .95, 0); a.root.rotation.y = .75; b.root.rotation.y = -.15; const y0 = ha + .15, yc = .95 + hb * .98 + .08; ball = [mix(-.6, .2, k), mix(y0, yc, out3(k)), .2]; E.cam({ x:0, y:mix(.5, .8, k), z:mix(4.6, 3.9, k) + Math.max(0, z - 1.9) * 1.6, tx:0, ty:mix(1.3, 1.95, k) + Math.max(0, z - 1.9) * .4, tz:0, f:E.wide(42), blur:0, roll:mix(.06, -.04, k) });
    } else { const k = seg(t, T2, 2.7), e = out3(k), yc = .95 + hb * .98 + .08; this.at('h', t, T2, () => { D.show(team ? 'hitD' : 'hitC'); D.shards(V(.2, yc, .2), team ? [PAPER, INK, '#9fc0ff'] : [PAPER, INK, GOLD]); this.set(b, 'swing', 'shout'); b.root.rotation.y = -.35; a.root.position.y = Math.max(.42, (hb - ha) * .55); flash('w'); fx.shock(V(.2, yc, .2), '#fff', 2.8, false, .7); S.boom(); S.hit(1); E.shake(1); }); D.splinter(k); rate = .05; ball = [.2, yc, .2]; const an = mix(-.62, .34, ez(k)), r = mix(5.0, 4.45, e) + Math.max(0, z - 1.9) * 1.6; E.cam({ x:Math.sin(an) * r, y:mix(.75, 1.25, k), z:Math.cos(an) * r, tx:0, ty:1.66 + Math.max(0, z - 1.9) * .4, tz:0, f:E.wide(44), blur:0, roll:mix(.1, -.05, k) }); }
    if (ball) { fx.ballAt({ x:ball[0], y:ball[1], z:ball[2] }, dt, { trail:0 }); fx.ball.rotation.z -= dt * 12 * rate; } else fx.ball.visible = false; for (const q of [a, b]) q.update(Math.min(dt, .05) * rate, { air:q.root.position.y > .3, look:q === b && t > T1 ? null : E.stage.cam.position, lookW:.7 }); }
  end() { this.E.drama.off(); for (const q of this.E.ath.flat()) q.root.visible = true; for (const [q, pos, ry] of this.keep) { q.root.position.copy(pos); q.root.rotation.y = ry; q.mood = null; } this.E.fx.ball.visible = true; this.E.fx.hist.length = 0; }
}

// ---------------- after: the best player comes out of the light; the beaten get an empty hall and one ball that stops rolling
export class After {
  constructor(E, t, lost, mv) {
    this.E = E; this.t = 0; this.lost = lost; this.team = t; this.at = once(); const D = E.drama; for (const a of E.ath.flat()) { a.cs = null; a.root.visible = false; } this.a = mv; for (const q of [...E.fx.blob, ...E.fx.feet]) q.visible = false;
    E.people(false); if (lost) { D.hide(); D.light(.12); E.gym.setCrowd(false); } else { D.warm('sun', t ? 'hitD' : 'hitC'); D.tagFx(E.fx); D.tag(mv.root); D.show('sun'); D.light(0); D.ink(mv, true); mv.root.visible = true; mv.root.position.set(0, 0, 0); mv.root.rotation.y = .18; mv.snap('idle'); mv.run = 0; mv.mood = 'grit'; }
  }
  tick(dt) {
    const { E, a, lost } = this, D = E.drama, S = E.snd, fx = E.fx, A = E.stage.w / E.stage.h, port = A < 1; this.t += dt; const t = this.t;
    if (lost) { // the same hall the film begins in
      const q = 1 - Math.exp(-t * .62), x = mix(-6.2, -2.2, q), b = Math.max(0, 1 - t / 1.5), y = .155 + Math.abs(Math.sin(t * 5.2)) * b * b * .8, was = this.x ?? x; for (const [i, k] of [[0, .01], [1, .604], [2, 1.208]]) this.at('b' + i, t, k, () => S.thud(.8 - i * .25)); fx.ball.visible = true; fx.ball.scale.setScalar(1.15); fx.ballAt({ x, y:y + .02, z:1.9 }, dt, { trail:0 }); fx.ball.rotation.z -= (x - was) / .17; this.x = x;
      const f = E.wide(36), sh = port ? 0 : Math.tan(f * Math.PI / 360) * A * 2.9 * .5; E.cam({ x:-2.3 + sh, y:.3, z:4.9 - Math.min(t, 8) * .03, tx:-2.3 + sh, ty:port ? -.55 : .72, tz:0, f, blur:0 }); return; }
    const lit = 1.05; fx.ball.visible = false; this.at('lit', t, lit, () => { D.show(this.team ? 'hitD' : 'hitC'); D.light(1.2); D.ink(a, false); D.shards(V(0, 1.5, -1.2), this.team ? [PAPER, INK, '#9fc0ff'] : [PAPER, INK, GOLD]); a.snap('fist'); a.mood = 'shout'; S.boom(); S.hit(1); S.voice(a.id, 1); E.shake(.9); E.big ? S.cheer(1.2) : S.clap(); });
    if (t > lit) { D.splinter(.35 + .65 * seg(t, lit, lit + 6), 1.7); this.at('p', t, lit + 2.4, () => { a.set(a.stance); a.mood = 'grin'; }); } const k = seg(t, 0, lit), y = t < lit ? 0 : Math.max(0, Math.sin(Math.min(1, (t - lit) / .5) * Math.PI)) * .35; a.root.position.y = y;
    const zm = cl(tall(a) / 1.75, .8, 1.45) * (port ? 1.5 : 1), r = zm * (t < lit ? mix(6.4, 5.5, ez(k)) : mix(4.6, 4.15, out3(seg(t, lit, lit + .5))) + Math.sin(t * .4) * .08), f = 34, hw = Math.tan(f * Math.PI / 360) * r * A, hh = Math.tan(f * Math.PI / 360) * r, sh = port ? 0 : hw * (E.sm ? .5 : .46), dn = port ? hh * .58 : 0, H = tall(a) * .58; a.update(dt, { look:V(sh * .3, 1.6, 6), lookW:.6, air:y > .05 });
    E.cam({ x:sh, y:(t < lit ? .55 : .8) - dn * .2, z:r, tx:sh, ty:H - dn, tz:0, f, blur:0, roll:0 });
  }
  end() { this.E.drama.off(); this.E.drama.ink(this.a, false); this.E.people(true); if (this.lost) this.E.gym.setCrowd(this.E.big); }
}
