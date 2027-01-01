// Match officials for the big game: first referee on the stand, second referee on the floor, line judges with flags.
// Order of a call, as in a real match: whistle, side that serves next, then what the fault was.
import * as THREE from 'three';
import { Npc, part, box, cyl, limb } from './eggs.js';
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), OUT = 1.5;
class Official extends Npc { // arms that also swing sideways; `to` holds [forward, outward] for each arm
  constructor(o) { super(o); this.to = [[0, .2], [0, .2]]; this.q = []; this.up = o.up ?? 0; }
  // steps: [[seconds, left, right], ...] seen from the official's own side; null = hang down
  do(...S) { this.q = S; this.tq = 0; }
  tick(dt, t) { super.tick(dt, t); this.g.position.y = this.up; if (this.q.length) { const [d, a, b] = this.q[0]; this.to = [a ?? [0, .2], b ?? [0, .2]]; this.tq += dt; if (this.tq > d) { this.tq = 0; this.q.shift(); } } else this.to = [[0, .2], [0, .2]];
    this.arms.forEach((a, i) => { const s = i ? 1 : -1, [x, z] = this.to[i]; this.arm[i] = x; a.rotation.z = damp(a.rotation.z, s * z, 11, dt); }); }
}
const MOUTH = [-2.3, -.42], UP = [-2.95, .12], DOWN = [-.75, .25], SIDE = [0, OUT];
export class Refs {
  constructor(gym, stage) {
    const lite = stage.qn === 'low', g = this.g = new THREE.Group(); g.visible = false; gym.g.add(g); this.t = 0; const W = '#f6f4ee', N = '#1c2540';
    this.first = new Official({ fur:'#a9abb2', belly:'#f1efe9', ears:'round', top:W, pants:N, glasses:1, x:0, z:-5.95, up:1.02, s:1.16, brow:.2 }); this.second = new Official({ fur:'#b98552', belly:'#f3e6d2', ears:'flop', top:W, pants:N, x:1, z:6.35, ry:Math.PI, s:1.1, brow:.2 });
    const S = '#3a4150', P = '#1b3a8f', st = part(box(.78, .05, .62, S, 0, .98, 0), ...[-.34, .34].flatMap(x => [-.26, .26].map(z => limb([x, .98, z], [x * 1.25, .02, z * 1.35], .024, S))), ...[.28, .52, .76].map(y => box(.7, .03, .05, S, 0, y, -.3)), box(.74, .84, .07, P, 0, .52, .33), ...[-.36, .36].map(x => limb([x, .98, .28], [x, 1.62, .28], .017, S)), limb([-.36, 1.6, .28], [.36, 1.6, .28], .017, S)); st.position.set(0, 0, -5.95); g.add(st, this.first.g, this.second.g);
    const spots = [[-10.7, -5.7, .9], [10.7, -5.7, -.9], [-10.9, 5.9, 2.2], [10.9, 5.9, -2.2]], fur = [['#f1eee6', 'long'], ['#d9a866', 'cat'], ['#8f6a4c', 'round'], ['#e9dcc8', 'flop']];
    this.line = spots.slice(0, lite ? 2 : 4).map(([x, z, ry], i) => { const o = new Official({ fur:fur[i][0], ears:fur[i][1], top:'#c8d3e6', pants:N, x, z, ry, s:1.08 }), f = part(cyl(.011, .011, .5, '#ece7da', 0, -.5, .0), box(.01, .26, .3, '#d8232e', 0, -.62, .16)); o.arms[1].add(f); o.hx = x; g.add(o.g); return o; });
    this.all = [this.first, this.second, ...this.line]; g.traverse(o => { if (o.isMesh && lite) o.castShadow = false; });
  }
  show(on) { this.g.visible = on; for (const o of this.all) o.q = []; }
  // which arm of an official points at side t (the second referee faces the other way)
  arm(o, t) { return (o === this.second) === (t === 0) ? 1 : 0; }
  pair(o, t, a, b = null) { return this.arm(o, t) ? [b, a] : [a, b]; }
  serve(t) { const F = this.first; F.do([.42, ...this.pair(F, t, SIDE, MOUTH)], [.35, ...this.pair(F, t, [-1.5, -.5])]); }
  point(t, why, x = 0, z = 0) { const F = this.first, S = this.second, l = 1 - t, G = { outs:[UP, UP], slow:[[-2.9, .5], [-2.9, .5]], blockout:this.pair(F, l, UP, [-2.2, -.55]), net:this.pair(F, l, [-1.4, .5]), block:this.pair(F, l, DOWN) }[why] ?? this.pair(F, l, [-.5, .85]);
    F.do([.38, ...this.pair(F, t, null, MOUTH)], [.9, ...this.pair(F, t, SIDE)], [1.1, ...G]); S.do([.55, null, null], [1, ...this.pair(S, t, SIDE)]);
    const out = why === 'outs', touch = why === 'blockout'; for (const o of this.line) if (Math.sign(o.hx) === Math.sign(x || o.hx) && Math.abs(x) > 3) o.do([.12, null, null], [1.5, touch ? [-2.3, -.5] : null, out || touch ? UP : [-.55, .1]]); }
  timeout(t) { const S = this.second; S.do([.9, ...this.pair(S, t < 0 ? 0 : t, null, MOUTH)], [1.5, [-1.5, -1.15], [-1.9, -.1]], [1, ...this.pair(S, t < 0 ? 0 : t, SIDE)]); }
  timein() { this.second.do([1.1, null, MOUTH], [.8, SIDE, SIDE]); }
  over(t) { const F = this.first; F.do([1.6, null, MOUTH], [1.6, ...this.pair(F, t, SIDE)], [2, [-1.3, -.75], [-1.3, -.75]]); for (const o of this.line) o.do([2, null, UP]); }
  update(dt, look, side) { if (!this.g.visible) return; dt = Math.min(dt, .05); this.t += dt; const S = this.second, x = (side ? 1 : -1) * 1.05, d = x - S.g.position.x; S.g.position.x += Math.sign(d) * Math.min(Math.abs(d), dt * 1.5); S.legs?.forEach((l, i) => { l.rotation.x = Math.abs(d) > .05 ? Math.sin(this.t * 10 + i * Math.PI) * .45 : damp(l.rotation.x, 0, 9, dt); }); for (const o of this.all) { o.face(look, dt); o.tick(dt, this.t); } }
}
