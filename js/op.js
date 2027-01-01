// The opening film: a little over fourteen seconds, played by the game's own animals and cut to the title music (134 bpm, entering four bars before the drums).
import * as THREE from 'three';
import { Athlete } from './chars.js';
import { byId } from './roster.js';
import { PERSONA } from './persona.js';
import { RED, INK, PAPER, GOLD } from './drama.js';

const BT = 60 / 134, BAR = BT * 4; // a beat and a bar
export const OP_CAST = ['tiger', 'deer', 'lion', 'rabbit', 'shark', 'gorilla'], OP_END = BAR * 8, OP_BAR = 4;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const mix = (a, b, k) => a + (b - a) * k, cl = THREE.MathUtils.clamp, seg = (t, a, b) => cl((t - a) / (b - a), 0, 1);
const out3 = k => 1 - (1 - k) ** 3, in2 = k => k * k, ez = k => k * k * (3 - 2 * k);


export class Opening {
  // d: { stage, gym, fx, drama, snd, root (the #op layer), shake(v), pool:Map }
  constructor(d) {
    Object.assign(this, d); this.t = 0; this.cam = { x:0, y:2, z:9, tx:0, ty:1.5, tz:0, f:34, blur:0, roll:0 }; this.fired = new Set(); this.done = false; this.a = {}; this.v = new THREE.Vector3();
    for (const id of OP_CAST) { const a = this.pool.get(id) ?? new Athlete(id, ['lion', 'rabbit', 'gorilla'].includes(id) ? 1 : 0, { shells:this.stage.Q.shells }); this.pool.set(id, a); a.root.visible = false; a.snap('idle'); this.a[id] = a; this.stage.scene.add(a.root); }
    this.dom();
  }
  back(name, flip) { const D = this.drama; if (name) D.show(name, flip ? -1 : 1); else D.hide(); this.gym.g.visible = !name; }
  dom() {
    const r = this.root; r.replaceChildren(); this.ui = { dk:el('i', 'dk'), sp:el('i', 'sp'), nm:el('div', 'nm'), fin:el('div', 'fin'), fl:el('i', 'fl'), b1:el('i', 'lb'), b2:el('i', 'lb b'), sk:el('em', '', '點一下跳過') };
    const logo = document.querySelector('#load h1').cloneNode(true); logo.className = 'logo'; this.ui.fin.append(el('i', 'ink'), el('i', 'rays'), logo);
    r.append(...Object.values(this.ui)); r.className = '';
  }
  // draw everybody once behind the start page, so no shader or texture has to be prepared in the middle of a shot
  async warm() { const S = this.stage, c = S.cam, go = () => new Promise(r => setTimeout(r, 16)); this.drama.warm('eyeR', 'eyeK', 'hitA', 'hitB', 'hitC', 'sun'); this.drama.tagFx(this.fx); this.drama.tag(...OP_CAST.map(id => this.a[id].root)); c.position.set(0, 2, 9); c.lookAt(0, 1.2, 0); c.updateMatrixWorld(); for (const id of OP_CAST) { this.put(id, 0, 0, 0, 0, 'idle', 'grit'); this.only(id); this.a[id].update(.016, {}); this.back(null); S.render(this.gym); await go(); } this.back('hitA'); this.drama.shards(new THREE.Vector3(0, 1, 0), [RED, INK]); this.drama.splinter(0); S.render(null); this.back(null); this.only(); }
  bars(h) { this.ui.b1.style.height = this.ui.b2.style.height = h + '%'; }
  flash(c = 'w') { const f = this.ui.fl; f.className = 'fl'; void f.offsetWidth; f.className = 'fl ' + c; }
  name(id, side) { const n = this.ui.nm; n.replaceChildren(el('b', '', byId[id].name), el('span', '', PERSONA[id].title)); n.className = 'nm'; void n.offsetWidth; n.className = 'nm on ' + side; }
  at(k, t, f) { if (this.t >= t && !this.fired.has(k)) { this.fired.add(k); f(); } }
  only(...ids) { for (const id of OP_CAST) this.a[id].root.visible = ids.includes(id); }
  light(k) { this.drama.light(k); }
  head(a) { const M = a.M, b = a.bones.head; return this.v.set(M.hc[0] - M.j.head[0], M.hc[1] - M.j.head[1], M.hc[2] - M.j.head[2]).applyMatrix4(b.matrixWorld); }
  put(id, x, y, z, ry, pose, mood) { const a = this.a[id]; a.root.position.set(x, y, z); a.root.rotation.y = ry; if (pose) a.snap(pose); a.mood = mood ?? a.mood; a.run = 0; a.air = y > .05; a.root.visible = true; a.root.updateMatrixWorld(true); return a; }

  tick(dt) {
    this.t += dt; const t = this.t, S = this.snd, c = this.cam, A = this.a, fx = this.fx, ball = fx.ball, aspect = this.stage.w / this.stage.h, wide = f => aspect > 1.7 ? f : cl(2 * Math.atan(Math.tan(f * Math.PI / 360) * 1.7 / aspect) * 57.296, f, 70); let look = null, rate = 1, bp = null, trail = 0;
    const s1 = BAR, s2 = BAR * 2, s2b = s2 + BT * 2, s3 = BAR * 3, hitT = BAR * 4, mon = hitT + BT * 2, page = mon + BT * 6, fin = BAR * 7;
    c.roll = 0;
    if (t < s1) { // 1. an empty hall, one ball
      this.at('a', 0, () => { this.only(); this.back(null); this.light(.1); this.root.classList.add('dark'); this.bars(11); ball.scale.setScalar(1.15); });
      const b1 = BT, b2 = BT * 3, g = 9.8; let y = t < b1 ? .24 + .5 * g * (b1 * b1 - t * t) * 1.9 : t < b2 ? .24 + (b2 - b1) * .5 * g * (t - b1) - .5 * g * (t - b1) ** 2 : .24 + BT * .5 * g * (t - b2) - .5 * g * (t - b2) ** 2;
      const k = t / s1; bp = [-3.4 + k * .9, Math.max(.24, y), 1.2 + k * 3]; ball.rotation.z -= dt * 5; ball.rotation.x += dt * 4;
      this.at('b1', b1, () => { S.thud(.9); fx.dust(this.v.set(bp[0], .05, bp[2]), 8); }); this.at('b2', b2, () => { S.thud(.6); });
      Object.assign(c, { x:-3.5 + k * .5, y:.3, z:6.6 - k * .25, tx:-2.9 + k * .2, ty:mix(1.15, .75, ez(k)), tz:0, f:wide(36), blur:0 });
    } else if (t < s2) { // 2. eyes, one pair to a beat
      const i = Math.min(3, Math.floor((t - s1) / BT)), id = ['lion', 'deer', 'rabbit', 'tiger'][i], k = ((t - s1) - i * BT) / BT;
      this.at('e' + i, s1 + i * BT, () => { this.root.classList.remove('dark'); this.light(1.1); this.only(id); this.put(id, 0, 0, 0, 0, 'ready', 'grit'); this.back(i % 2 ? 'eyeR' : 'eyeK', i % 2); this.bars(i === 3 ? 27 : 30); i === 3 ? S.boom() : S.slap(); this.flash(i === 3 ? 'r' : 'w'); });
      const a = A[id]; a.update(0.0001, {}); const h = this.head(a), R = a.M.R, dir = i % 2 ? -1 : 1, px = h.x + dir * R * mix(-.34, .2, out3(k)); const z = i === 3 ? mix(6.2, 4.9, in2(k)) : 6.2;
      Object.assign(c, { x:px, y:h.y + R * .1, z:h.z + z, tx:px, ty:h.y + R * .1, tz:h.z, f:2 * Math.atan(R * 1.02 / 6.2) * 57.296, blur:0, roll:dir * .035 }); look = this.v.clone().set(c.x, c.y + .1, c.z);
    } else if (t < s2b) { // 3. lights on; the set goes up
      this.at('c', s2, () => { this.back(null); this.light(1); this.only('deer'); this.put('deer', -1.5, 0, -1.9, .55, 'setR', 'focus'); this.bars(9); this.flash('w'); S.boom(); });
      const k = seg(t, s2, s2b), touchT = s2 + BT * .8; this.at('set', touchT, () => { A.deer.set('setGo'); S.set?.(); });
      const q = seg(t, s2, touchT), w = t - touchT; bp = t < touchT ? [mix(-3.4, -1.42, q), mix(4.3, 2.35, q * q), mix(2.2, -1.72, q)] : [-1.42 + w * .5, 2.35 + w * 5.6 - 4.9 * w * w, -1.72 + w * 1.2]; trail = .5; ball.rotation.x += dt * 6;
      Object.assign(c, { x:mix(-.35, -.62, k), y:mix(1.5, 1.34, k), z:mix(.7, .5, k), tx:-1.5, ty:mix(1.62, 2.12, ez(k)), tz:-1.9, f:wide(46), blur:0, roll:mix(-.1, .03, k) }); look = this.v.set(-.6, 2.2, .6).clone();
    } else if (t < s3) { // 4. the run-up, from the floor
      this.at('d', s2b, () => { this.only('tiger'); const a = this.put('tiger', -7, 0, .9, 1.57, 'ready', 'grit'); a.run = 1; this.flash('w'); S.squeak(); });
      const k = seg(t, s2b, s3), a = A.tiger, pl = s3 - BT * .55; if (t < pl) { a.run = 1; a.runP += dt * 19; a.root.position.x = mix(-7, -3.85, seg(t, s2b, pl)); } else { this.at('pl', pl, () => { a.run = 0; a.set('crouch'); S.floor(); fx.dust(a.root.position.clone(), 10); }); a.root.position.x = mix(-3.85, -3.35, out3(seg(t, pl, s3))); }
      if (Math.floor((t - s2b) * 6.2) !== this.stp) { this.stp = Math.floor((t - s2b) * 6.2); if (t < pl) S.thud(.45); }
      Object.assign(c, { x:a.root.position.x + mix(3.1, 2.1, k), y:.34, z:.9 + mix(1.1, .8, k), tx:a.root.position.x, ty:mix(.75, .95, k), tz:.9, f:wide(46), blur:.035, roll:.07 }); look = this.v.set(3, 2.6, .9).clone(); bp = [-1, 9, .9];
    } else if (t < hitT) { // 5. hanging in the air
      const a = A.tiger, hold = hitT - .13, k = seg(t, s3, hold), y = out3(k) * 1.28; this.at('j', s3, () => { a.set('jump'); a.air = true; a.mood = 'shout'; S.jump(); this.root.classList.add('lines'); this.bars(13); }); this.at('w', s3 + BT * .8, () => a.set('windup')); this.at('hush', hold, () => { this.root.classList.add('gray'); });
      rate = t > hold ? 0 : mix(1, .32, k); a.root.position.set(mix(-3.35, -2.3, out3(k)), y, .9); const hk = in2(k);
      bp = [mix(-1.25, -1.77, k), mix(5.6, 3.42, out3(k)), mix(.2, .78, k)]; ball.rotation.z -= dt * 3 * rate;
      const ang = mix(.55, .98, ez(k)), r = mix(3.3, 2.25, k); Object.assign(c, { x:a.root.position.x + Math.cos(ang) * r, y:mix(.3, 1.75, k), z:.9 + Math.sin(ang) * r, tx:mix(-2.9, -2.1, k), ty:mix(1.3, 2.5, out3(k)), tz:.9, f:wide(mix(52, 44, hk)), blur:hk * .05, roll:mix(.1, -.08, k) }); look = this.v.set(c.x, 3.1, c.z).clone();
    } else if (t < mon) { // 6. the hit, straight down the lens
      const a = A.tiger, w = t - hitT, k = seg(t, hitT, mon); this.at('hit', hitT, () => { a.snap('swing'); this.root.classList.remove('gray', 'lines'); this.root.classList.add('neg'); this.bars(0); S.boom(); S.hit(1); S.voice('tiger', 1); this.shake(1.3); const q = new THREE.Vector3(-1.77, 3.42, .78); fx.shock(q, '#fff', 2.6, false, .5); fx.flare(q, '#fff', 2.4, .35); fx.sparks(q, 26, 7, '#ffd98a'); });
      this.at('pos', hitT + .1, () => { this.root.classList.remove('neg'); this.root.classList.add('lines'); }); rate = w < .1 ? .05 : .7; a.root.position.y = 1.28 - w * w * 1.1;
      const e = in2(cl((w - .1) / .62, 0, 1)); bp = [mix(-1.65, 3.02, e), mix(3.42, 2.72, e), mix(.78, .95, e)]; trail = 1; ball.rotation.z -= dt * 26;
      Object.assign(c, { x:3.6, y:2.72, z:1.0, tx:-2.2, ty:mix(2.95, 2.72, k), tz:.9, f:wide(mix(33, 40, k)), blur:.2 * e + .03, roll:-.06 }); look = this.v.set(5, 2, 1).clone(); this.at('wh', mon - .09, () => this.flash('w'));
    } else if (t < page) { // 7. the ball never lands: three more touches, each one stopped in mid-air while the camera goes round it
      const i = Math.min(2, Math.floor((t - mon) / (BT * 2))), id = ['lion', 'rabbit', 'shark'][i], t0 = mon + i * BT * 2, ct = t0 + BT * .72, et = t0 + BT * 2, go = et - .15, a = A[id], k0 = seg(t, t0, ct), k1 = seg(t, ct, go), k2 = seg(t, go, et), P = this.P ??= new THREE.Vector3(), from = this.F ??= new THREE.Vector3();
      this.at('m' + i, t0, () => { this.only(id); this.back(null); this.root.classList.remove('lines'); this.ui.nm.className = 'nm'; this.bars(9); this.light(1); fx.hist.length = 0; ball.scale.setScalar(1.15);
        if (i === 0) { this.put('lion', .62, 0, 0, -1.57, 'crouch', 'shout'); a.set('jump'); S.jump(); from.set(-3.1, 2.5, .5); }
        if (i === 1) { this.put('rabbit', -3.2, .5, -2.3, .62, 'jump', 'shout'); a.set('dive'); S.squeak(); from.set(-1.2, 4.6, .6); }
        if (i === 2) { this.put('shark', -2.6, .2, .3, 1.57, 'jump', 'grin'); a.set('windup'); S.jump(); from.set(-.2, .2, 2.6); } });
      const X = a.root.position; // where each of them is, up to the touch
      if (i === 0) { X.y = out3(k0) * .82; if (k0 > .35 && t < ct) a.set('block'); P.set(.3, 2.98, 0); }
      if (i === 1) { const q = out3(k0), d = mix(2.9, 0, q); X.set(-1.5 - Math.sin(.62) * d, mix(.75, .3, k0 * k0), -.2 - Math.cos(.62) * d); P.set(-1.5 + Math.sin(.62) * 1.18, .34, -.2 + Math.cos(.62) * 1.18); }
      if (i === 2) { X.y = mix(.2, 1.35, out3(k0)); X.x = mix(-2.6, -1.9, k0); P.set(-1.28, 3.36, .36); }
      this.at('k' + i, ct, () => { a.snap(['block', 'dive', 'windup'][i]); a.update(.0001, {}); a.root.updateMatrixWorld(true); { const l = a.handPos('L', new THREE.Vector3()), r = a.handPos('R', new THREE.Vector3()), m = l.clone().lerp(r, .5); this.C = i === 0 ? m.add(this.v.set(-.2, .33, 0)) : i === 1 ? m.add(this.v.set(.19, .03, .27)) : l.add(this.v.set(.34, .42, .06)); } P.copy(this.C); fx.hist.length = 0; this.back(['hitA', 'hitB', 'hitC'][i]); this.light(1.25); this.drama.shards(P, [[PAPER, GOLD, RED], [RED, INK, INK], [PAPER, INK, GOLD]][i]); this.name(id, ['L', 'R', 'L'][i]); this.flash('w'); this.shake(.9); fx.shock(P, i === 1 ? RED : '#fff', 2.4, false, .6); i === 1 ? S.floor() : S.slap(); S.boom(); S.voice(id, 1); });
      if (t >= ct && this.C) P.copy(this.C); if (i === 2) this.at('sw', go, () => a.snap('swing'));
      if (t < ct) { const e = i === 1 ? k0 * k0 : k0; bp = [mix(from.x, P.x, e), mix(from.y, P.y, e) + (i === 2 ? Math.sin(e * Math.PI) * .9 : 0), mix(from.z, P.z, e)]; ball.rotation.z -= dt * 22; trail = i === 2 ? 0 : .5; rate = 1.7;
        const C = [[-2.5 + k0 * .3, 2.35, 1.5, .5, mix(2.0, 2.45, out3(k0)), 0, 44, .09], [-.1, .16, 1.9 - k0 * .15, -1.6, mix(1.0, .5, k0), -.6, 48, -.1], [-.3, .5, 2.9, -1.9, mix(1.4, 2.7, out3(k0)), .2, 46, .1]][i]; Object.assign(c, { x:C[0], y:C[1], z:C[2], tx:C[3], ty:C[4], tz:C[5], f:wide(C[6]), blur:.05, roll:C[7] });
      } else { rate = .05; this.drama.splinter(seg(t, ct, et)); // round the frozen moment
        const Z = [[2.55, 4.05, 3.6, 2.9, .5, -.25, .4, 2.5, 0], [1.25, .05, 3.0, 2.5, .25, .55, -1.05, .7, .35], [.25, 1.75, 3.7, 2.8, -1.2, -.35, -1.7, 2.75, .3]][i], u = ez(k1), g = mix(Z[0], Z[1], u), r = mix(Z[2], Z[3], out3(k1)), cx = Z[6], cy = Z[7], cz = Z[8];
        Object.assign(c, { x:cx + Math.cos(g) * r, y:Math.max(.14, cy + mix(Z[4], Z[5], u)), z:cz + Math.sin(g) * r, tx:cx, ty:cy, tz:cz, f:wide(mix(44, 40, u)), blur:k2 * .12, roll:[mix(-.2, .1, u), mix(.14, -.1, u), mix(.18, -.12, u)][i] });
        const e = in2(k2), d = this.v.set(c.x - P.x, c.y - P.y, c.z - P.z); bp = [P.x + d.x * e * .93, P.y + d.y * e * .93, P.z + d.z * e * .93]; ball.rotation.x += dt * (k2 ? 24 : .8); trail = 0; }
      look = i === 1 ? null : this.v.set(c.x, c.y, c.z).clone();
    } else if (t < fin) { // 8. everybody, out of the light
      const w = t - page, lit = page + BT * 2, L = [['tiger', 0, 0, 'fist', .5], ['lion', -1.45, -.9, 'block', .5], ['shark', 1.45, -.9, 'jump', .78], ['gorilla', -3.0, -1.9, 'power', .55], ['deer', 3.0, -1.9, 'setGo', .8], ['rabbit', .78, -1.9, 's_hyper', 1.75]];
      this.at('p0', page, () => { this.back('sun'); this.ui.nm.className = 'nm'; this.bars(12); this.root.classList.remove('lines'); L.forEach(([id, x, z]) => { const a = this.put(id, x, 0, z - 2.2, -x * .06, 'idle', 'grit'); a.run = .5; a.runP = x; this.drama.ink(a, true); }); this.light(0); S.thud(1); });
      const walk = t < lit, k = seg(t, page, lit), k3 = seg(t, lit, fin); if (walk) { const st = Math.floor(w / (BT / 2)); if (st !== this.stp) { this.stp = st; S.thud(.9); this.shake(.25); } }
      L.forEach(([id, x, z, , h]) => { const a = A[id]; if (walk) { a.runP += dt * 8; a.root.position.z = z - 2.2 + 2.2 * k; } else { a.run = Math.max(0, a.run - dt * 12); a.air = true; a.root.position.y = h * out3(seg(t, lit, fin - .2)); a.root.position.z = z + .5 * out3(k3); } });
      this.at('lit', lit, () => { this.light(1.2); this.back('hitB'); this.drama.shards(new THREE.Vector3(0, 1.5, -1.6), [RED, INK, GOLD]); L.forEach(([id, , , q]) => { this.drama.ink(A[id], false); A[id].run = 0; A[id].snap(q); A[id].mood = id === 'shark' ? 'grin' : 'shout'; }); this.flash('w'); this.shake(1.1); this.bars(6); S.boom(); S.hit(1); S.voice('lion', 1); });
      this.at('r2', lit + BT, () => S.voice('gorilla', 1));
      if (!walk) { this.drama.splinter(.4 + k3 * .6, 1.9); rate = .25; }
      Object.assign(c, walk ? { x:mix(-.9, -.3, k), y:mix(.3, .42, k), z:mix(5.3, 3.9, k), tx:0, ty:mix(1.2, 1.32, k), tz:-1, f:wide(40), blur:0, roll:mix(-.05, 0, k) } : { x:mix(.25, 0, k3), y:mix(.45, .62, k3), z:mix(4.1, 3.0, out3(k3)), tx:0, ty:mix(1.5, 2.05, out3(k3)), tz:-1, f:wide(mix(48, 52, k3)), blur:0, roll:mix(.045, -.02, k3) }); look = this.v.set(c.x, c.y + .9, c.z).clone();
      if (t > fin - .24) { const e = in2(seg(t, fin - .24, fin - .03)); this.at('th', fin - .24, () => { fx.hist.length = 0; S.hit(.7); }); bp = [mix(.5, c.x, e * .94), mix(2.3, c.y, e * .94), mix(.1, c.z, e * .94)]; ball.rotation.x += dt * 26; trail = 0; }
    } else { // 9. the name of the game
      this.at('f', fin, () => { this.only(); this.back(null); this.light(1); this.ui.fin.className = 'fin on'; S.boom(); S.hit(1); S.voice('tiger', 1); this.root.classList.remove('lines'); });
      Object.assign(c, { x:.2, y:2.3, z:11.6, tx:.2, ty:1.75, tz:0, f:34, blur:0 }); ball.visible = false; if (t >= OP_END) this.done = true;
    }
    if (bp) { fx.ballAt({ x:bp[0], y:bp[1], z:bp[2] }, dt, { trail, pow:trail }); } else ball.visible = false;
    this.drama.place(c, t);
    for (const id of OP_CAST) if (A[id].root.visible) A[id].update(dt * rate, { look:look ?? undefined, air:A[id].air, lookW:.7 });
  }
  end() { this.only(); this.drama.off(); this.drama.free('eyeK', 'hitA', 'hitB'); this.gym.g.visible = true; this.fx.ball.visible = false; this.root.hidden = true; this.root.className = ''; this.root.replaceChildren(); for (const a of this.pool.values()) { a.air = false; a.run = 0; a.mood = null; this.drama.ink(a, false); } }
}
