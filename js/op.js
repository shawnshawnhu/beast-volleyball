// The opening film: a little over fourteen seconds, played by the game's own animals and cut to the title music (134 bpm, entering four bars before the drums).
import * as THREE from 'three';
import { Athlete } from './chars.js';
import { byId } from './roster.js';
import { PERSONA } from './persona.js';
import { KANJI, focusLines, art } from './manga.js';

const BT = 60 / 134, BAR = BT * 4; // a beat and a bar
export const OP_CAST = ['tiger', 'deer', 'lion', 'rabbit'], OP_ART = ['shark', 'eagle', 'gorilla', 'panda'], OP_END = BAR * 8, OP_BAR = 4;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const mix = (a, b, k) => a + (b - a) * k, cl = THREE.MathUtils.clamp, seg = (t, a, b) => cl((t - a) / (b - a), 0, 1);
const out3 = k => 1 - (1 - k) ** 3, in2 = k => k * k, ez = k => k * k * (3 - 2 * k);
const RED = '#d8232e', INK = '#0c1220', PAPER = '#fffdf6', GOLD = '#ffb52e';

export class Opening {
  // d: { stage, gym, fx, snd, root (the #op layer), shake(v), pool:Map }
  constructor(d) {
    Object.assign(this, d); this.t = 0; this.cam = { x:0, y:2, z:9, tx:0, ty:1.5, tz:0, f:34, blur:0, roll:0 }; this.fired = new Set(); this.done = false; this.a = {}; this.v = new THREE.Vector3(); this.key0 = this.stage.key.intensity; this.hem0 = this.stage.hemi.intensity; this.fil0 = this.stage.fill.intensity;
    for (const id of OP_CAST) { const a = this.pool.get(id) ?? new Athlete(id, id === 'lion' || id === 'rabbit' ? 1 : 0, { shells:this.stage.Q.shells }); this.pool.set(id, a); a.root.visible = false; a.snap('idle'); this.a[id] = a; this.stage.scene.add(a.root); }
    this.bg = this.backdrops(); this.card = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ fog:false, toneMapped:false, depthWrite:false })); this.card.visible = false; this.card.renderOrder = -5; this.card.frustumCulled = false; this.stage.scene.add(this.card);
    this.dom();
  }
  // ---- flat pages behind the close-ups: colour, ink lines, one huge character
  backdrops() {
    const W = 1280, H = 720, mk = f => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    const dots = (x, col, top) => { x.fillStyle = col; for (let j = 0; j < 30; j++) for (let i = 0; i < 90; i++) { const r = 7.2 * (top ? 1 - j / 30 : j / 30); x.beginPath(); x.arc(i * 15 + (j % 2) * 7.5, (top ? j : j + 18) * 15, r, 0, 7); x.fill(); } };
    const page = (base, line, ch, chCol, edge, cx, dot) => mk(x => { x.fillStyle = base; x.fillRect(0, 0, W, H); if (dot) dots(x, dot, false); focusLines(x, W, H, W * .5, H * .5, W * .36, 110, line, 1.5); if (ch) { x.font = '900 500px "WDXL Lubrifont TC","Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 34; x.strokeStyle = edge; x.fillStyle = chCol; x.save(); x.translate(W * cx, H * .54); x.rotate(-.07); x.strokeText(ch, 0, 0); x.fillText(ch, 0, 0); x.restore(); } });
    const streak = (base, L) => mk(x => { x.fillStyle = base; x.fillRect(0, 0, W, H); let r = 7; const rn = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 170; i++) { const y = rn() * H, h = 1 + rn() ** 3 * 16, a = rn() * W * 1.2 - W * .2, w = W * (.25 + rn() * .7); x.fillStyle = L[i % L.length]; x.beginPath(); x.moveTo(a, y); x.lineTo(a + w * .6, y - h / 2); x.lineTo(a + w, y); x.lineTo(a + w * .6, y + h / 2); x.fill(); } }); // sideways speed lines
    return { eyeR:streak(RED, [INK, '#a3121b', '#ff5560']), eyeK:streak(INK, ['#2a3654', RED, '#05070d']), lion:page(PAPER, INK, KANJI[byId.lion.el], GOLD, INK, .7, 'rgba(12,18,32,.5)'), rabbit:page(RED, INK, KANJI[byId.rabbit.el], PAPER, INK, .3, 'rgba(12,18,32,.55)'), deer:page(INK, '#2a3654', KANJI[byId.deer.el], RED, PAPER, .7) };
  }
  back(name, flip) { const on = !!name; this.card.visible = on; this.gym.g.visible = !on; if (on) { this.card.material.map = this.bg[name]; this.card.material.needsUpdate = true; } this.flip = flip ? -1 : 1; this.cardT = this.t; }
  dom() {
    const r = this.root; r.replaceChildren(); this.ui = { dk:el('i', 'dk'), sp:el('i', 'sp'), nm:el('div', 'nm'), pg:el('div', 'pg'), fin:el('div', 'fin'), fl:el('i', 'fl'), b1:el('i', 'lb'), b2:el('i', 'lb b'), sk:el('em', '', '點一下跳過') };
    OP_ART.forEach((id, i) => { const p = el('div', 'ocl o' + i); p.append(el('i'), el('b', '', KANJI[byId[id].el]), art(id, i % 2), el('span', '', byId[id].name)); this.ui.pg.append(p); });
    const logo = document.querySelector('#load h1').cloneNode(true); logo.className = 'logo'; this.ui.fin.append(el('i', 'ink'), el('i', 'rays'), logo);
    r.append(...Object.values(this.ui)); r.className = '';
  }
  // draw everybody once behind the start page, so no shader or texture has to be prepared in the middle of a shot
  async warm() { const S = this.stage, c = S.cam, go = () => new Promise(r => setTimeout(r, 16)); for (const t of Object.values(this.bg)) S.r.initTexture(t); c.position.set(0, 2, 9); c.lookAt(0, 1.2, 0); c.updateMatrixWorld(); for (const id of OP_CAST) { this.put(id, 0, 0, 0, 0, 'idle', 'grit'); this.only(id); this.a[id].update(.016, {}); this.back(null); S.render(this.gym); await go(); } this.back('lion'); S.render(null); this.back(null); this.only(); }
  bars(h) { this.ui.b1.style.height = this.ui.b2.style.height = h + '%'; }
  flash(c = 'w') { const f = this.ui.fl; f.className = 'fl'; void f.offsetWidth; f.className = 'fl ' + c; }
  name(id, side) { const n = this.ui.nm; n.replaceChildren(el('b', '', byId[id].name), el('span', '', PERSONA[id].title)); n.className = 'nm'; void n.offsetWidth; n.className = 'nm on ' + side; }
  at(k, t, f) { if (this.t >= t && !this.fired.has(k)) { this.fired.add(k); f(); } }
  only(...ids) { for (const id of OP_CAST) this.a[id].root.visible = ids.includes(id); }
  light(k) { this.stage.key.intensity = this.key0 * k; this.stage.hemi.intensity = this.hem0 * (k * .8 + .2); this.stage.fill.intensity = this.fil0 * (k * .8 + .2); }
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
    } else if (t < page) { // 7. who is here: three in the round…
      const L = [['lion', 'block', 'L', 1], ['rabbit', 'dive', 'R', 0], ['deer', 's_king', 'L', 0]], i = Math.min(2, Math.floor((t - mon) / (BT * 2))), [id, pose, sd] = L[i], t0 = mon + i * BT * 2, k = seg(t, t0, t0 + BT * 2), a = A[id];
      this.at('m' + i, t0, () => { this.only(id); ball.visible = false; this.root.classList.remove('lines'); this.back(id); this.bars(7); this.light(1.1); this.put(id, 0, id === 'rabbit' ? .5 : id === 'lion' ? .5 : 0, 0, [-.25, -1.05, .28][i], id === 'rabbit' ? 'recv' : id === 'lion' ? 'crouch' : 'setR', 'shout'); a.set(pose); this.name(id, sd); this.shake(.5); S.slap(); S.voice(id, .9); if (i) this.flash('w'); });
      rate = k < .28 ? 1.5 : .25; if (id === 'rabbit') a.root.position.y = .62; const h = a.M.j.head[1] * .9, sx = sd === 'L' ? .62 : -.62, p = out3(seg(k, 0, .22)), d = mix(7, id === 'rabbit' ? 4.3 : 4.5, p) - k * .35;
      const ty = id === 'rabbit' ? .95 : h * .9 + (id === 'lion' ? .92 : .16); Object.assign(c, { x:sx + mix(.5, 0, p), y:ty - .35, z:d, tx:sx, ty, tz:0, f:wide(30), blur:(1 - p) * .25, roll:(i % 2 ? -1 : 1) * mix(.16, .05, p) }); look = id === 'rabbit' ? null : this.v.set(0, ty, 9).clone();
    } else if (t < fin) { // …and four more on the page, a beat each
      const i = Math.min(3, Math.floor((t - page) / BT)); this.at('p0', page, () => { this.ui.nm.className = 'nm'; this.bars(0); this.ui.pg.className = 'pg on'; });
      for (let j = 0; j < 4; j++) this.at('q' + j, page + j * BT, () => { this.ui.pg.children[j].classList.add('on'); S.slap(); S.thud(.8); S.voice(OP_ART[j], .8); }); void i;
    } else { // 8. the name of the game
      this.at('f', fin, () => { this.only(); this.card.visible = false; this.gym.g.visible = true; this.light(1); this.ui.fin.className = 'fin on'; S.boom(); S.hit(1); S.voice('tiger', 1); this.at('f2', fin, () => {}); setTimeout(() => this.ui.pg.className = 'pg', 120); });
      Object.assign(c, { x:.2, y:2.3, z:11.6, tx:.2, ty:1.75, tz:0, f:34, blur:0 }); ball.visible = false; if (t >= OP_END) this.done = true;
    }
    if (bp) { fx.ballAt({ x:bp[0], y:bp[1], z:bp[2] }, dt, { trail, pow:trail }); } else ball.visible = false;
    if (this.card.visible) { const d = 14, w = 2 * d * Math.tan(c.f * Math.PI / 360), jig = Math.floor(t * 12) % 2, W = Math.max(w * aspect, w * 16 / 9) * 1.18, dir = this.v.set(c.tx - c.x, c.ty - c.y, c.tz - c.z).normalize(); this.card.position.set(c.x, c.y, c.z).addScaledVector(dir, d); this.card.lookAt(c.x, c.y, c.z); this.card.scale.set(W * this.flip * (1 + jig * .012), W * 9 / 16 * (1 + jig * .012), 1); this.card.rotateZ(c.roll * .4); }
    for (const id of OP_CAST) if (A[id].root.visible) A[id].update(dt * rate, { look:look ?? undefined, air:A[id].air, lookW:.7 });
  }
  end() { this.only(); this.light(1); this.card.removeFromParent(); this.card.geometry.dispose(); this.card.material.dispose(); Object.values(this.bg).forEach(t => t.dispose()); this.gym.g.visible = true; this.fx.ball.visible = false; this.root.hidden = true; this.root.className = ''; this.root.replaceChildren(); for (const a of this.pool.values()) { a.air = false; a.run = 0; a.mood = null; } }
}
