// Animal athletes: loads the sculpted meshes, builds fur shells, jersey, eyes and the pose rig.
import * as THREE from 'three';

export const BONES = ['hips','chest','head','earL','earR','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR','t1','t2','t3','x1','x2'];
const PARENT = { chest:'hips', head:'chest', earL:'head', earR:'head', uaL:'chest', faL:'uaL', haL:'faL', uaR:'chest', faR:'uaR', haR:'faR',
  thL:'hips', shL:'thL', ftL:'shL', thR:'hips', shR:'thR', ftR:'shR', t1:'hips', t2:'t1', t3:'t2', x1:'head', x2:'x1' };

import { ROSTER, byId } from './roster.js';
import { dress, PERSONA } from './persona.js';
import { outfitTexture, resolve, getFit, cleanFit, gearCol } from './outfits.js';
// ---------- decoding ----------
async function raw(s) { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
const LUT = Array.from({ length:256 }, (_, i) => { const x = i / 255; return Math.round(65535 * (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)); });
export async function geom(d) {
  const g = new THREE.BufferGeometry(), P = new Int16Array((await raw(d.p)).buffer), pos = new Float32Array(P.length);
  for (let i = 0; i < P.length; i++) { if (i > 2) P[i] += P[i-3]; pos[i] = P[i] / 8000; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array((await raw(d.nr)).buffer), 3, true));
  const cc = await raw(d.c), lin = new Uint16Array(cc.length); for (let i = 0; i < cc.length; i++) lin[i] = i % 4 === 3 ? cc[i] * 257 : LUT[cc[i]]; // sRGB bytes to linear
  g.setAttribute('color', new THREE.BufferAttribute(lin, 4, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(await raw(d.b), 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(await raw(d.w), 4, true));
  const I = new Uint16Array((await raw(d.i)).buffer); for (let i = 1; i < I.length; i++) I[i] += I[i-1];
  g.setIndex(new THREE.BufferAttribute(I, 1));
  g.computeBoundingSphere();
  return g;
}
let LO = false; export const useLite = v => { LO = v; }; // phones get the light meshes: a third of the download, a quarter of the triangles
const DATA = {};
const pending = {};
export const hasModel = id => !!DATA[id];
// model files: fetched ahead of time for the neighbours of whoever is highlighted, dropped at once when a tap needs the line
const BLOB = new Map(); let ahead = null, aheadRun = 0;
async function bytes(id, now) { if (BLOB.has(id)) return BLOB.get(id); if (now) ahead?.abort(); const ac = new AbortController(); if (!now) ahead = ac; const res = await fetch(`models/${LO ? 'lo/' : ''}${id}.json`, { signal:ac.signal, priority:now ? 'high' : 'low' }); if (!res.ok) throw new Error('model ' + id); const b = await res.blob(); BLOB.set(id, b); return b; }
export async function prefetch(ids) { const run = ++aheadRun; if (navigator.connection?.saveData) return; for (const id of ids) { if (run !== aheadRun) return; if (DATA[id] || pending[id] || BLOB.has(id)) continue; try { await bytes(id, false); } catch { return; } } }
export function loadModel(id) { // fetched the first time an athlete is highlighted, then kept
  return pending[id] ??= (async () => {
    const r = byId[id]; const d = JSON.parse(await (await bytes(r.id, true)).text());
    const [fur, gloss, jersey, rest] = await Promise.all([geom(d.fur), geom(d.gloss), geom(d.jersey), geom(d.rest)]);
    const p = jersey.attributes.position, n = jersey.attributes.normal, uv = new Float32Array(p.count * 2);
    const [sx, hy, cy, ny, bulk] = d.meta.dim, W = .62 * Math.max(1, bulk * .92);
    for (let i = 0; i < p.count; i++) {
      const front = p.getZ(i) >= 0; let u = p.getX(i) / W; if (!front) u = -u;
      uv[2*i] = THREE.MathUtils.clamp(u + .5, .002, .998) * .5 + (front ? 0 : .5);
      uv[2*i+1] = (p.getY(i) - hy) / (ny - hy + .03);
    }
    jersey.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    fur.setAttribute('fw', new THREE.BufferAttribute(await raw(d.fw), 1, true));
    const img = new Image(); img.src = 'data:image/webp;base64,' + d.face; await img.decode(); const face = new THREE.Texture(img); face.colorSpace = THREE.SRGBColorSpace; face.anisotropy = 8; face.needsUpdate = true;
    let mouth = null; if (d.mouth) { const { nx, ny, p, n } = d.mouth, g = new THREE.BufferGeometry(), uv = [], ix = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { uv.push(i / (nx - 1) * 2 - 1, j / (ny - 1) * 2 - 1); if (i < nx - 1 && j < ny - 1) { const a = j * nx + i; ix.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); mouth = g; }
    BLOB.delete(id); DATA[id] = { fur, gloss, jersey, rest, meta: d.meta, face, mouth };
  })().catch(e => { delete pending[id]; throw e; });
}
export const loadModels = ids => Promise.all(ids.map(loadModel));

// ---------- materials ----------
const RIM = { value: new THREE.Color('#bcd8ff') };
function rimPatch(sh, strength = .5) {
  sh.uniforms.uRim = RIM; sh.uniforms.uRimS = { value: strength };
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim; uniform float uRimS;')
    .replace('#include <opaque_fragment>', `float rimF = pow(1. - saturate(dot(normalize(vViewPosition), normal)), 2.5);
      outgoingLight += uRim * rimF * uRimS * 1.5 * (.35 + .65 * saturate(normal.y * .5 + .6)) * (diffuseColor.rgb * .7 + .3);\n#include <opaque_fragment>`);
}
// Sleeves and tapes are painted on in bind space (arms lie along x there) and the fur under them is trimmed away.
const GEAR_F = `uniform vec4 uArm, uG1, uG2; uniform vec3 uGC, uGK; uniform vec4 uLg; uniform float uHs;
 float gearPaint(vec3 b, inout vec3 c){ float ax=abs(b.x), L=step(0.,b.x), dy=b.y-uArm.x, m=0.; float arm=step(uArm.y,ax)*step(abs(dy),uLg.z);
  float on=mix(uG1.y,uG1.x,L); float s0=mix(uArm.y,uArm.z,.66), s1=uArm.w-.012;
  if(arm*on>.5 && ax>s0 && ax<s1){ m=1.; float rib=.92+.08*sin(b.y*620.)*sin(ax*300.); c=uGC*rib; float e=min(ax-s0,s1-ax); if(e<.016) c=mix(vec3(.96),uGC,.12); }
  if(arm>.5 && m<.5 && uG2.x>.5){ float lo=mix(uArm.y,uArm.z,.62), hi=mix(uArm.z,uArm.w,.62), w=.0135*uLg.w; float d=min(abs(dy-.016*uLg.w),abs(dy+.022*uLg.w-(ax-lo)*.12)); if(b.z>0. && ax>lo && ax<hi && d<w){ m=1.; c=uGK*(.94+.06*sin(ax*900.)); } }
  if(arm>.5 && uG1.w>.5 && ax>uArm.w-.05 && ax<uArm.w-.004){ m=1.; c=vec3(.95,.94,.9)*(.86+.14*smoothstep(.0,.35,abs(fract((ax+b.y*.25)*88.)-.5)*2.)); }
  if(arm>.5 && uG1.z>.5){ float h=(ax-uArm.w)/uHs; if(b.z>-.024*uHs && b.z<.05*uHs && ((h>.088&&h<.103)||(h>.114&&h<.129))){ m=1.; c=vec3(.97,.965,.93); } }
  if(uG2.y>.5 && b.y<uLg.y-.075 && b.y>.17 && ax<.5){ float d=min(abs(ax-uLg.x),abs(ax-uLg.x-.03*uLg.w+(uLg.y-b.y)*.05)); if(b.z>0. && d<.0125*uLg.w){ m=1.; c=uGK*(.94+.06*sin(b.y*900.)); } }
  if(uG2.z>.5 && abs(b.y-uLg.y)<.066 && ax<.5 && b.y<uLg.y+.066) m=max(m,.6);
  return m; }`;
const FACE_V = 'attribute float fw; varying float vFw;', FACE_F = `${GEAR_F}\nuniform sampler2D tFace; uniform vec4 uFace; varying float vFw;
 vec3 faceMix(vec3 c, vec3 b){ vec2 u = vec2((b.x-uFace.x)/(uFace.w*3.3)+.5, (b.y-uFace.y)/(uFace.w*3.3)+.363636); return mix(c, texture2D(tFace,u).rgb, vFw); }`;
const FUR_V = `#include <begin_vertex>
  vFw = fw;
  vBind = position * 1.0; vFur = color.a;
  float fl = uLen * color.a * uH; transformed += objectNormal * fl; transformed.y -= uH * uH * uLen * color.a * .55; transformed.z -= uH * uH * uLen * color.a * .2;`;
function furMat(len, h, FU) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, envMapIntensity: .75 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, FU); sh.uniforms.uLen = { value: len }; sh.uniforms.uH = { value: h };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLen, uH; varying vec3 vBind; varying float vFur;' + FACE_V).replace('#include <begin_vertex>', FUR_V);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uH; varying vec3 vBind; varying float vFur; ${FACE_F}
      float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }`)
      .replace('#include <color_fragment>', `diffuseColor.rgb = faceMix(vColor.rgb, vBind); float gm = gearPaint(vBind, diffuseColor.rgb); if (gm > .5 && uH > 0.) discard;
      { vec3 q = mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6) * vBind * 235.; q += .35 * sin(q.yzx * .7); vec3 c = floor(q); float r = h31(c); vec3 f = fract(q) - .5 - .3 * (vec3(h31(c+7.), h31(c+13.), h31(c+29.)) - .5);
        float tuft = h31(floor(vBind * 60.));
        if (uH > 0.) { if (vFur < .06) discard; float top = .45 + .55 * r; if (uH > top) discard; if (length(f) > .62 * (1.05 - uH / top)) discard; }
        float gh = h31(floor(vBind * vec3(150., 40., 150.) + 3.*sin(vBind.yzx*40.))); if (gm < .9) diffuseColor.rgb *= mix(vFur > .06 ? .56 : 1., 1.14, uH > 0. ? .22 + .78 * uH : (vFur > .06 ? .1 : 1.)) * (.88 + .12 * r + .08 * tuft + .07 * gh); }`);
    rimPatch(sh, .55);
  };
  m.customProgramCacheKey = () => 'fur'; return m;
}
const skinTex = (() => { // fine leather bump for elephant / pangolin
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) { const g = 90 + Math.random() * 90 | 0; x.strokeStyle = `rgb(${g},${g},${g})`; x.beginPath(); const a = Math.random() * 256, b = Math.random() * 256; x.moveTo(a, b); x.lineTo(a + Math.random() * 16 - 8, b + Math.random() * 16 - 8); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();

function shade(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }
export const KITS = [
  { name:'赤隊', main:'#d42a2f', dark:'#8d1219', accent:'#ffffff', trim:'#ffd34d', num:'#ffffff', shorts:'#1c1c22', pad:'#f2f2f2', sock:'#f6f6f6' },
  { name:'白隊', main:'#f4f5f7', dark:'#cfd5de', accent:'#1f3a8a', trim:'#1f3a8a', num:'#1f3a8a', shorts:'#1f3a8a', pad:'#22252e', sock:'#f6f6f6' },
];
const SLIT = new Set(['fox','croc','cat','siam','lcat','cloud','shark']), BAR = new Set(['serow','sheep','deer','frog','alpaca','hippo']);
function eyeTex(iris, id) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), I = new THREE.Color(iris), hex = q => '#' + q.getHexString(), W = new THREE.Color('#fff'), C = 256;
  let g = x.createRadialGradient(C, C, 120, C, C, 262); g.addColorStop(0, '#fffefb'); g.addColorStop(.7, '#f6f1ec'); g.addColorStop(1, '#d9c3bd'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.strokeStyle = 'rgba(200,70,70,.16)'; x.lineWidth = 1.6; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + Math.random() * .2; x.beginPath(); x.moveTo(C + 250 * Math.cos(a), C + 250 * Math.sin(a)); x.quadraticCurveTo(C + 224 * Math.cos(a + .09), C + 224 * Math.sin(a + .09), C + 205 * Math.cos(a), C + 205 * Math.sin(a)); x.stroke(); }
  const R = 176; g = x.createRadialGradient(C, C, R * .9, C, C, R * 1.12); g.addColorStop(0, 'rgba(18,10,8,1)'); g.addColorStop(1, 'rgba(18,10,8,0)'); x.fillStyle = g; x.beginPath(); x.arc(C, C, R * 1.12, 0, 7); x.fill();
  g = x.createRadialGradient(C, C + 34, 20, C, C, R); g.addColorStop(0, hex(I.clone().lerp(W, .5))); g.addColorStop(.42, hex(I.clone().lerp(W, .12))); g.addColorStop(.78, iris); g.addColorStop(1, shade(iris, .28)); x.fillStyle = g; x.beginPath(); x.arc(C, C, R, 0, 7); x.fill();
  for (let i = 0; i < 230; i++) { const a = Math.random() * 6.283, r0 = 70 + Math.random() * 30, r1 = 118 + Math.random() * 52; x.strokeStyle = i % 3 ? 'rgba(255,250,225,.2)' : 'rgba(25,8,0,.26)'; x.lineWidth = .8 + Math.random() * 2; x.beginPath(); x.moveTo(C + r0 * Math.cos(a), C + r0 * Math.sin(a)); x.lineTo(C + r1 * Math.cos(a + .03), C + r1 * Math.sin(a + .03)); x.stroke(); }
  g = x.createLinearGradient(0, C - R, 0, C + 20); g.addColorStop(0, 'rgba(10,4,2,.72)'); g.addColorStop(1, 'rgba(10,4,2,0)'); x.fillStyle = g; x.beginPath(); x.arc(C, C, R, 0, 7); x.fill(); // lid shadow
  x.fillStyle = '#070405'; x.beginPath(); if (SLIT.has(id)) x.ellipse(C, C, 38, 132, 0, 0, 7); else if (BAR.has(id)) x.ellipse(C, C, 112, 56, 0, 0, 7); else x.arc(C, C, 92, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,255,255,.98)'; x.beginPath(); x.ellipse(192, 176, 46, 54, -.4, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(330, 336, 23, 0, 7); x.fill();
  g = x.createRadialGradient(C, C + 120, 6, C, C + 120, 92); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(C, C, R - 6, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// Mouth: a patch moulded to the muzzle whose shape is drawn by distance fields, so any expression is possible.
const TEETH = { tiger:1, lion:1, wolf:1, fox:1, lcat:1, cat:1, siam:1, cheetah:1, cloud:1, bear:1, polar:1, boar:0, gorilla:1, monkey:1, raccoon:1, rabbit:2, hamster:2, squirrel:2, capy:2, horse:2, shark:3, shiba:1, redpanda:1 };
function mouthMat(id) {
  const U = { uOpen:{ value:0 }, uSmile:{ value:.3 }, uWide:{ value:.8 }, uSkew:{ value:0 }, uGrit:{ value:0 }, uTeeth:{ value:TEETH[id] ?? 0 }, uLine:{ value:new THREE.Color(['sheep','gorilla','buffalo','zebra','siam'].includes(id) ? '#c9a49a' : '#2b1210') } };
  const m = new THREE.MeshStandardMaterial({ roughness:.42, transparent:true, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2, side:2 }); m.userData.U = U;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vM; uniform float uOpen,uSmile,uWide,uSkew,uGrit,uTeeth; uniform vec3 uLine;`).replace('#include <color_fragment>', `
      float X = vM.x / uWide, ax = abs(X), Y = vM.y - .42; float aa = fwidth(vM.y) * 1.3; float base = uSmile * (X*X*.5 - .08) + uSkew * X * .22;
      float cat = (1. - smoothstep(0., .45, uOpen)) * .10 * (abs(sin(min(ax,1.) * 3.1416)) - .55*0.) ; float up = base - cat; float k = max(0., 1. - ax*ax); float lo = up - uOpen * 1.15 * pow(k, .62) - .001;
      float inside = smoothstep(-aa, aa, up - Y) * smoothstep(-aa, aa, Y - lo) * step(ax, 1.) * step(.02, uOpen);
      vec3 col = mix(vec3(.30,.03,.05), vec3(.10,.0,.02), smoothstep(lo, up, Y)); float h = max(uOpen * 1.15, .001);
      float tg = length(vec2(X * 1.25, (Y - lo - h*.12) / (h * .42 + .02))); col = mix(vec3(.92,.36,.40) * (.8 + .25 * (1. - smoothstep(.0,.12,abs(X)))), col, smoothstep(.92, 1.05, tg));
      float band = .10 + .05 * uOpen; float edge = up - band * (1. - .35 * ax); 
      if (uTeeth > 2.5) { float s = abs(fract(X * 6.) - .5) * 2.; edge = up - (.24 * s + .02) * k; float e2 = lo + (.20 * (1. - s) + .02) * k; col = mix(col, vec3(1.,.99,.95), max(smoothstep(-aa,aa, Y-edge), smoothstep(-aa,aa, e2-Y))); }
      else { float t = smoothstep(-aa, aa, Y - edge) * smoothstep(1., .9, ax); if (uTeeth > 1.5) { float b2 = up - (.30 + .06*uOpen); t = max(t * .0, smoothstep(-aa,aa,Y-b2) * smoothstep(.27,.23, abs(X)) * smoothstep(.008,.02,abs(X))); }
        if (uTeeth > .5 && uTeeth < 1.5) { float f = up - (.36) * (1. - abs(ax - .56) / .13); t = max(t, smoothstep(-aa,aa,Y-f) * step(abs(ax-.56), .13)); float g2 = lo + .26 * (1. - abs(ax - .42) / .11); t = max(t, smoothstep(-aa,aa,g2-Y) * step(abs(ax-.42), .11) * step(.35,uOpen)); }
        t = max(t, uGrit * smoothstep(1.,.9,ax)); vec3 tc = vec3(1.,.985,.94); if (uGrit > .1) { tc *= mix(1., smoothstep(.0,.09,abs(fract(X*4.5)-.5)*2.*.5+.02) * smoothstep(.0,.05,abs(Y-(up+lo)*.5)), uGrit); } col = mix(col, tc, t); }
      float ln = .038 + .012 * uOpen; float d = min(abs(Y - up), mix(9., abs(Y - lo), step(.02, uOpen))); float line = (1. - smoothstep(ln - aa, ln + aa, d)) * smoothstep(1.03, .97, ax);
      float dim = (1. - smoothstep(.03, .07, length(vec2((ax - 1.) * uWide, Y - base)))) ; line = max(line, dim);
      if (uTeeth > 1.5 && uTeeth < 2.5 && uOpen < .08) { float b3 = smoothstep(.21,.18,abs(X)) * smoothstep(-aa,aa, up-.015-Y) * smoothstep(-aa,aa, Y-(up-.27)); col = mix(col, vec3(1.,.99,.95) * (1. - .5 * (1. - smoothstep(.006,.02,abs(X)))), b3); inside = max(inside, b3); }
      col = mix(col, uLine, line); float al = max(inside, line); if (al < .02) discard; diffuseColor = vec4(col * col, al);`); };
  m.customProgramCacheKey = () => 'mouth'; return m;
}
const eyeTexCache = {};

// ---------- poses: limb directions in chest / hips space, +z forward, +x the athlete's left ----------
// a: [upperArm, foreArm] left; b: right (mirrored automatically when omitted). l / r likewise for legs.
export const P = (o) => ({ y:0, pitch:0, roll:0, yaw:0, ch:[0,0,0], hd:[0,0,0], a:[[.35,-.92,.12],[.2,-.75,.62]], l:[[.12,-1,.08],[.03,-1,-.06]], k:12, ...o });
export const POSES = {
  // special-move films (show.js)
  t_prowl: P({ y:-.4, pitch:.62, ch:[.42,0,0], hd:[-1.0,0,0], a:[[.62,-.8,.4],[.12,-1,.22]], l:[[.6,-.42,.72],[.2,-.85,-.5]], k:12 }),
  t_leap: P({ y:.08, pitch:.3, ch:[-.3,0,0], hd:[-.3,0,0], a:[[.82,.7,.3],[.15,.6,.85]], l:[[.42,-.55,-.7],[.1,-.3,-.95]], k:22 }),
  t_swipe: P({ y:-.16, pitch:.26, ch:[.22,.75,0], hd:[-.8,-.5,0], a:[[.8,-.2,-.5],[.55,-.3,-.75]], b:[[.3,-.4,.9],[.75,-.55,.4]], l:[[.6,-.66,.5],[.2,-.9,-.3]], r:[[-.5,-.78,-.36],[-.15,-.9,-.42]], k:44 }),
  r_sit: P({ y:-.5, ch:[.72,0,0], hd:[-.6,0,0], a:[[.3,-.78,.5],[-.06,-.9,.36]], l:[[.46,.16,.9],[.14,-.8,-.72]], k:14 }),
  r_fly: P({ y:.06, pitch:-.12, ch:[-.28,0,0], hd:[-.5,0,0], a:[[.34,.92,.16],[.08,1,.1]], b:[[-.5,-.8,-.3],[-.2,-.9,-.35]], l:[[.14,-.98,.1],[.04,-.96,-.28]], r:[[-.1,-.4,.9],[-.02,-.85,-.5]], k:15 }),
  c_bath: P({ y:-.08, ch:[-.04,0,0], hd:[.04,0,0], a:[[.55,-.8,.25],[-.2,-.55,.8]], l:[[.3,-.3,.9],[.1,-.6,-.8]], k:5 }),
  c_flick: P({ y:-.08, ch:[.04,-.12,0], hd:[.02,.1,0], a:[[.55,-.8,.25],[-.2,-.55,.8]], b:[[-.62,.05,.8],[.1,.8,.62]], l:[[.3,-.3,.9],[.1,-.6,-.8]], k:9 }),
  c_push: P({ y:-.08, ch:[.12,.1,0], hd:[.02,0,0], a:[[.55,-.8,.25],[-.2,-.55,.8]], b:[[-.22,-.3,.95],[.04,-.06,1]], l:[[.3,-.3,.9],[.1,-.6,-.8]], k:46 }),
  // the cup: carried, held out, waited for, gathered in, lifted
  g_hold: P({ y:-.03, ch:[.02,0,0], hd:[.04,0,0], a:[[.34,-.82,.42],[-.34,.12,.95]], l:[[.18,-1,.08],[.05,-1,-.08]], k:16 }),
  g_give: P({ y:-.05, ch:[.16,0,0], hd:[-.06,0,0], a:[[.2,-.42,.9],[-.2,.12,.98]], l:[[.2,-.96,.26],[.06,-1,-.22]], k:12 }),
  g_reach: P({ y:-.05, ch:[.1,0,0], hd:[.02,0,0], a:[[.24,-.6,.75],[-.14,.06,1]], l:[[.2,-.98,.2],[.06,-1,-.18]], k:10 }),
  g_hug:  P({ y:-.02, pitch:.3, ch:[.1,0,0], hd:[-.35,0,0], a:[[.62,.25,.7],[-.45,.2,.85]], l:[[.18,-.98,-.1],[.06,-.9,-.45]], k:20 }),
  g_bow:  P({ y:-.05, pitch:.34, ch:[.5,0,0], hd:[.3,0,0], a:[[.2,-.97,.1],[.02,-.98,.16]], l:[[.14,-.98,-.16],[.04,-.96,-.28]], k:9 }),
  g_spray: P({ y:-.06, pitch:-.06, ch:[-.16,0,0], hd:[-.14,0,0], a:[[.34,-.36,.9],[-.24,.16,.95]], l:[[.3,-.95,.1],[.08,-1,-.14]], k:20 }),
  g_wet:  P({ y:-.06, pitch:-.1, ch:[-.16,.12,0], hd:[-.12,-.1,.1], a:[[.62,.1,.7],[-.2,.95,.35]], l:[[.3,-.95,.15],[.08,-1,-.16]], k:20 }),
  g_dive: P({ y:-.5, pitch:1.36, ch:[-.42,0,0], hd:[-1.28,0,0], a:[[.85,.42,.5],[-.02,.9,.5]], l:[[.2,-1,-.1],[.05,-1,-.5]], k:18 }),
  g_low:  P({ y:-.2, ch:[.3,0,0], hd:[.16,0,0], a:[[.36,-.8,.45],[-.38,.05,.9]], l:[[.34,-.82,.5],[.1,-.86,-.48]], k:14 }),
  g_lift: P({ y:.03, ch:[-.14,0,0], hd:[-.42,0,0], a:[[.34,.92,.22],[-.16,.98,.12]], l:[[.2,-1,.04],[.06,-1,-.08]], k:26 }),
  idle:   P({ y:-.02, a:[[.38,-.9,.1],[.12,-.7,.68]], l:[[.16,-1,.1],[.05,-1,-.1]], k:9 }),
  ready:  P({ y:-.17, ch:[.42,0,0], hd:[-.34,0,0], a:[[.38,-.62,.62],[-.05,-.42,.9]], l:[[.42,-.8,.6],[.12,-.85,-.55]], k:12 }),
  recv:   P({ y:-.24, ch:[.5,0,0], hd:[-.55,0,0], a:[[-.12,-.38,1],[-.36,-.2,1]], l:[[.42,-.7,.72],[.14,-.8,-.66]], k:26 }),
  recvUp: P({ y:-.06, ch:[.22,0,0], hd:[-.5,0,0], a:[[-.12,.02,1],[-.36,.12,1]], l:[[.28,-.95,.3],[.1,-1,-.25]], k:24 }),
  dive:   P({ y:-.42, pitch:1.32, ch:[-.18,0,0], hd:[-.95,0,0], a:[[-.1,.72,.6],[-.2,.8,.5]], l:[[.2,-1,-.12],[.05,-1,-.35]], b:[[-.3,.75,.5],[.05,.85,.45]], k:20 }),
  slide:  P({ y:-.56, pitch:1.5, ch:[-.2,0,0], hd:[-.9,0,0], a:[[.2,.85,.35],[-.1,.9,.35]], l:[[.2,-1,0],[.05,-1,-.4]], k:18 }),
  setR:   P({ y:-.08, ch:[-.02,0,0], hd:[-.55,0,0], a:[[.62,.52,.5],[-.35,.82,.12]], l:[[.2,-.92,.36],[.08,-1,-.34]], k:16 }),
  setGo:  P({ y:.05, ch:[-.08,0,0], hd:[-.6,0,0], a:[[.3,.92,.3],[.05,1,.12]], l:[[.12,-1,.04],[.04,-1,-.04]], k:34 }),
  crouch: P({ y:-.2, ch:[.45,0,0], hd:[-.3,0,0], a:[[.32,-.55,-.8],[.12,-.5,-.75]], l:[[.2,-.72,.72],[.06,-.78,-.62]], k:24 }),
  jump:   P({ y:.02, ch:[-.12,.2,0], hd:[-.3,0,0], a:[[.3,.85,.42],[.1,.95,.3]], b:[[-.75,.35,-.35],[.1,.85,-.45]], l:[[.14,-.95,-.2],[.05,-.55,-.85]], r:[[-.1,-1,.02],[-.02,-.7,-.7]], k:20 }),
  windup: P({ y:.03, pitch:-.2, ch:[-.42,-.5,.05], hd:[.1,.4,0], a:[[.42,.82,.45],[.12,.95,.28]], b:[[-.82,.36,-.45],[.35,.72,-.62]], l:[[.16,-.85,-.5],[.04,-.4,-.92]], r:[[-.12,-.9,-.4],[-.02,-.35,-.94]], k:22 }),
  swing:  P({ y:.02, pitch:.32, ch:[.5,.55,0], hd:[-.25,-.35,0], a:[[.45,-.6,.35],[-.1,-.35,.8]], b:[[-.18,.72,.72],[.02,.35,1]], l:[[.14,-.85,.45],[.05,-.9,-.05]], r:[[-.12,-.95,.25],[-.03,-.95,-.05]], k:46 }),
  follow: P({ y:0, pitch:.3, ch:[.62,.6,0], hd:[-.4,-.3,0], a:[[.5,-.55,-.2],[.1,-.6,.5]], b:[[.1,-.55,.85],[.35,-.85,.25]], l:[[.16,-.92,.36],[.05,-.95,-.2]], r:[[-.12,-.95,.2],[-.03,-.9,-.3]], k:22 }),
  block:  P({ y:.05, ch:[.05,0,0], hd:[-.15,0,0], a:[[.3,.94,.18],[.08,.98,.26]], l:[[.12,-1,-.05],[.04,-.92,-.32]], k:26 }),
  blockR: P({ y:-.12, ch:[.12,0,0], hd:[-.25,0,0], a:[[.5,-.35,.5],[.05,.85,.5]], l:[[.2,-.82,.5],[.07,-.88,-.44]], k:14 }),
  serveH: P({ y:-.03, ch:[0,-.2,0], hd:[-.05,.1,0], a:[[.22,-.35,.9],[-.3,.1,.9]], b:[[-.42,-.82,.1],[.25,-.45,.85]], l:[[.14,-1,.18],[.04,-1,-.08]], r:[[-.14,-1,-.12],[-.03,-1,-.14]], k:12 }),
  toss:   P({ y:.0, ch:[-.18,-.25,0], hd:[-.55,.1,0], a:[[.12,.75,.65],[0,.9,.4]], b:[[-.75,-.1,-.6],[.2,.7,-.5]], l:[[.14,-1,.2],[.04,-1,-.1]], r:[[-.16,-.95,-.26],[-.04,-.96,-.25]], k:16 }),
  cheer:  P({ y:.0, ch:[-.18,0,0], hd:[-.35,0,0], a:[[.55,.8,.1],[.1,.95,.25]], l:[[.2,-1,.05],[.05,-1,-.08]], k:16 }),
  five:   P({ y:-.03, ch:[-.12,0,0], hd:[-.22,0,0], a:[[.42,.7,-.1],[.1,.95,-.12]], l:[[.16,-1,.14],[.05,-1,-.1]], k:18 }),
  fiveHit: P({ y:.05, ch:[.12,0,0], hd:[-.3,0,0], a:[[.12,.62,.8],[.0,.66,.76]], l:[[.14,-1,.02],[.04,-1,-.1]], k:30 }),
  fist:   P({ y:-.12, ch:[.2,-.3,0], hd:[-.05,.25,0], a:[[.5,-.75,.1],[-.35,-.15,.9]], b:[[-.35,-.6,.6],[.25,.85,.45]], l:[[.34,-.9,.3],[.1,-.95,-.3]], k:18 }),
  sad:    P({ y:-.1, ch:[.5,0,0], hd:[.45,0,0], a:[[.22,-.95,.2],[.03,-.98,.2]], l:[[.12,-.95,.3],[.04,-.95,-.3]], k:7 }),
  power:  P({ y:-.14, ch:[-.1,0,0], hd:[-.12,0,0], a:[[.72,-.55,.25],[.22,-.25,.92]], l:[[.46,-.86,.2],[.14,-.96,-.22]], k:14 }),
  cramp:  P({ y:-.6, pitch:-.12, ch:[.55,.1,0], hd:[-.5,0,.2], a:[[.15,-.45,.9],[-.1,-.35,.95]], b:[[-.2,-.5,.85],[.25,-.4,.9]], l:[[.18,-.05,1],[.05,-.12,1]], r:[[-.35,.45,.85],[-.05,-.9,.3]], k:12 }),
  sleep:  P({ y:-.05, pitch:.06, ch:[.5,0,.12], hd:[.62,0,.3], a:[[.12,-1,.12],[.02,-1,.1]], l:[[.14,-1,.12],[.05,-1,-.12]], k:4 }),
  snack:  P({ y:-.34, ch:[.3,0,0], hd:[.15,.1,.1], a:[[.3,-.5,.75],[-.55,.55,.55]], b:[[-.3,-.5,.75],[.55,.5,.6]], l:[[.5,-.35,.85],[.1,-.95,-.2]], k:10 }),
  dizzy:  P({ y:-.12, pitch:-.12, ch:[-.1,.2,.22], hd:[-.15,0,-.35], a:[[.85,-.2,-.2],[.6,-.7,.2]], b:[[-.8,.15,-.1],[-.55,-.6,.4]], l:[[.4,-.9,.25],[.1,-1,-.1]], r:[[-.3,-.92,-.25],[-.05,-1,-.2]], k:14 }),
  stuck:  P({ y:-.05, pitch:.2, ch:[.3,0,0], hd:[-.1,0,.12], a:[[.3,.5,.9],[-.2,.75,.6]], l:[[.3,-.9,-.35],[.08,-.95,-.25]], k:12 }),
  curl:   P({ y:-.42, pitch:.9, ch:[1.0,0,0], hd:[.8,0,0], a:[[.2,-.4,.9],[-.5,-.3,.6]], l:[[.2,-.2,1],[.05,-.8,-.7]], k:26 }),
  s_fierce: P({ y:-.12, ch:[.22,-.35,0], hd:[-.12,.32,.06], a:[[.62,-.62,.45],[-.4,.05,.9]], b:[[-.75,-.35,-.1],[.15,.6,.75]], l:[[.42,-.88,.32],[.12,-.95,-.3]], r:[[-.36,-.92,-.22],[-.1,-.98,-.3]], k:10 }),
  s_hyper: P({ y:-.02, ch:[-.08,0,.06], hd:[-.12,0,-.12], a:[[.7,.62,.2],[.2,.95,.25]], b:[[-.6,-.6,.35],[.3,.3,.9]], l:[[.24,-.95,.1],[.05,-1,-.12]], r:[[-.1,-.7,.72],[-.02,-.8,-.65]], k:12 }),
  s_proud: P({ y:-.02, ch:[-.16,0,0], hd:[.02,0,0], a:[[.62,-.72,.22],[-.95,-.05,.5]], b:[[-.62,-.72,.22],[.95,.08,.42]], l:[[.3,-1,.06],[.07,-1,-.06]], k:8 }),
  s_sneak: P({ y:-.2, ch:[.55,.3,0], hd:[-.5,-.25,.1], a:[[.4,-.6,.65],[-.1,.35,.9]], b:[[-.55,-.7,-.35],[-.1,-.6,.6]], l:[[.42,-.72,.66],[.12,-.82,-.6]], r:[[-.4,-.85,.1],[-.1,-.85,-.55]], k:9 }),
  s_sly: P({ y:-.05, ch:[.08,-.35,.1], hd:[-.05,.38,.16], a:[[.55,-.75,-.25],[-.6,-.25,.35]], b:[[-.3,-.62,.62],[.12,.9,.35]], l:[[.26,-1,.18],[.07,-1,-.12]], r:[[-.12,-1,-.06],[-.05,-1,-.14]], k:8 }),
  s_cool: P({ y:-.02, ch:[-.06,-.4,0], hd:[.1,.45,-.05], a:[[.48,-.85,.25],[-.98,-.02,.42]], b:[[-.45,-.88,.22],[.98,-.18,.4]], l:[[.26,-1,.02],[.05,-1,-.05]], r:[[-.2,-1,.12],[-.02,-1,-.1]], k:8 }),
  s_elegant: P({ y:.0, ch:[-.1,-.3,-.05], hd:[-.1,.3,.08], a:[[.55,-.72,.35],[.1,.55,.75]], b:[[-.32,-.92,-.12],[-.3,-.8,.45]], l:[[.08,-1,.14],[-.05,-1,.02]], r:[[-.12,-1,-.08],[-.02,-1,-.12]], k:7 }),
  s_shy: P({ y:-.08, ch:[.2,.12,0], hd:[.12,-.2,.12], a:[[.22,-.85,.5],[-.52,.35,.75]], b:[[-.22,-.85,.5],[.52,.35,.75]], l:[[.02,-1,.16],[-.04,-1,-.18]], r:[[-.02,-1,.1],[.05,-1,-.14]], k:9 }),
  s_goofy: P({ y:-.06, ch:[.05,.2,-.16], hd:[-.1,-.1,.28], a:[[.95,.25,.1],[.2,.95,.1]], b:[[-.95,-.05,.1],[-.25,-.95,.1]], l:[[.42,-.9,.12],[.02,-1,-.05]], r:[[-.42,-.9,.12],[-.02,-1,-.05]], k:11 }),
  s_king: P({ y:.0, ch:[-.18,-.2,0], hd:[.06,.25,0], a:[[.68,-.7,.05],[-.92,-.1,.5]], b:[[-.75,.15,.6],[-.25,.1,1]], l:[[.28,-1,.1],[.05,-1,-.04]], k:8 }),
  s_lazy: P({ y:-.08, ch:[.3,0,.1], hd:[.22,.1,-.2], a:[[.18,-1,.12],[.03,-1,.15]], b:[[-.25,-.85,-.4],[.35,.85,-.2]], l:[[.2,-1,.2],[.08,-1,-.18]], r:[[-.14,-1,.08],[-.05,-1,-.12]], k:5 }),
  s_zen: P({ y:-.02, ch:[0,0,0], hd:[.12,0,0], a:[[.4,-.82,.42],[-.72,.32,.5]], b:[[-.4,-.82,.42],[.72,.32,.5]], l:[[.14,-1,.08],[.03,-1,-.06]], k:6 }),
  c_hud: P({ y:0, pitch:1.12, ch:[.12,0,0], hd:[.16,0,0], a:[[.95,.3,-.1],[.6,.75,.1]], l:[[.24,-.95,.1],[.06,-1,-.12]], k:14 }), // leaning in, arms round the neighbours
  c_in: P({ y:0, pitch:1.12, ch:[.12,0,0], hd:[.05,0,0], a:[[.1,.5,.8],[-.3,.8,.5]], l:[[.24,-.95,.1],[.06,-1,-.12]], k:20 }),
  c_tee: P({ y:-.06, ch:[.04,0,0], hd:[-.02,0,0], a:[[.3,-.2,.9],[-1,.06,.12]], b:[[-.16,-.78,.62],[.12,.98,.2]], l:[[.34,-.94,.1],[.1,-1,-.08]], k:22 }),
  c_wait: P({ y:-.02, ch:[-.05,0,0], hd:[.02,0,0], a:[[.42,-.8,.35],[-.55,.12,.75]], b:[[-.5,-.78,.2],[.75,.1,.55]], l:[[.2,-1,.06],[.05,-1,-.06]], k:7 }),
  c_point: P({ y:-.06, ch:[.18,.3,0], hd:[-.12,-.1,0], a:[[.4,-.8,.35],[-.4,.1,.8]], b:[[-.45,.25,.95],[-.12,.12,1]], l:[[.32,-.94,.25],[.08,-.98,-.2]], k:18 }),
  c_clap: P({ y:-.05, ch:[.12,0,0], hd:[-.15,0,0], a:[[.35,-.35,.8],[-.75,.35,.6]], l:[[.24,-.98,.12],[.06,-1,-.12]], k:20 }),
  c_yell: P({ y:-.1, ch:[.3,0,0], hd:[-.35,0,0], a:[[.45,-.35,.75],[-.6,.72,.35]], b:[[-.45,-.35,.75],[.6,.72,.35]], l:[[.36,-.92,.3],[.1,-.96,-.26]], k:18 }),
  select: P({ y:-.03, ch:[-.04,-.18,.03], hd:[-.02,.16,-.03], a:[[.55,-.8,-.12],[-.42,-.18,.62]], b:[[-.42,-.86,.1],[-.06,-.88,.4]], l:[[.2,-1,.12],[.06,-1,-.1]], r:[[-.16,-1,-.04],[-.05,-1,-.08]], k:8 }),
};
// face library: upper lid, lower lid, brow tilt, brow height, mouth
const EX = (lid, low, brow, by, open, smile, wide, o = {}) => ({ lid, low, brow, by, open, smile, wide, ...o });
export const EXPR = {
  roar: EX(.04,.34,.72,-.6, 1.0,.15,1.0,{ shake:.7 }), yawn: EX(.9,.3,-.4,1.2, 1.15,-.4,.7), shut: EX(1.02,.55,-.16,.7, 0,.7,.62),
  focus: EX(.26,.25,.36,-.4, 0,-.1,.62), shout: EX(.08,.2,.58,-.3, .78,.25,.86,{ shake:.5 }), grin: EX(.2,.5,.34,-.1, .34,.95,.98,{ grit:0 }), smirk: EX(.34,.35,.28,.1, .0,.5,.78,{ skew:1.1 }), grit: EX(.3,.55,.6,-.7, .3,-.35,.9,{ grit:1, shake:1 }),
  panic: EX(-.12,-.2,-.42,1.0, .72,-.5,.62,{ shake:1 }), sad: EX(.5,.2,-.5,.4, .16,-1.1,.66), happy: EX(.95,.98,-.12,.9, .7,1.0,.98), wow: EX(-.15,-.2,-.2,1.2, .55,.1,.42), sleepy: EX(.82,.1,-.12,.1, 0,.12,.5), calm: EX(.5,.25,.02,.1, 0,.55,.6), shy: EX(.2,.25,-.38,.6, 0,-.3,.42),
  st_fierce: EX(.24,.35,.6,-.6, .42,.3,.92,{ shake:.3 }), st_hyper: EX(-.05,.15,.05,.8, .62,1.0,.95,{ talk:1 }), st_proud: EX(.32,.25,.42,-.2, 0,.2,.72,{ skew:.5 }), st_sneak: EX(.3,.4,.42,-.4, 0,.1,.55), st_sly: EX(.42,.45,.34,.3, .14,.9,.92,{ skew:1.2 }), st_cool: EX(.44,.3,.42,-.3, 0,-.15,.66,{ skew:.7 }),
  st_elegant: EX(.46,.2,.02,.5, 0,.5,.6), st_shy: EX(.1,.2,-.4,.7, .06,-.4,.4,{ shake:.4 }), st_goofy: EX(-.02,.4,-.1,1.0, .66,1.0,1.0,{ talk:1 }), st_king: EX(.36,.3,.44,.2, .12,.75,.9,{ skew:.6 }), st_lazy: EX(.8,.15,-.12,.1, .0,.1,.5), st_zen: EX(.72,.3,-.05,.3, 0,.6,.62),
};
const AUTO = { swing:'shout', windup:'grit', jump:'grit', follow:'shout', recv:'grit', recvUp:'grit', dive:'panic', slide:'panic', setR:'focus', setGo:'calm', block:'shout', serveH:'focus', toss:'focus', cheer:'happy', five:'happy', fiveHit:'happy', fist:'shout', sad:'sad', power:'shout', curl:'grit', cramp:'panic', sleep:'sleepy', snack:'happy', dizzy:'wow', stuck:'panic', ready:'focus', blockR:'focus', crouch:'grit' };
const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler();
const BA = [new THREE.Vector3(1,0,0), new THREE.Vector3(-1,0,0)], BL = new THREE.Vector3(0,-1,0);
const mir = d => [-d[0], d[1], d[2]];

// ---------- coaches wear a tracksuit, a whistle and a clipboard
const TRACK = [{ pal:['#1d1e24','#e02f38','#f4f4f0','#ffffff'], shorts:'#1d1e24' }, { pal:['#1c2f66','#f4f4f0','#8fb4ff','#ffffff'], shorts:'#1c2f66' }], trackC = {};
function trackTex(t) { return trackC[t] ??= (() => { const [a, b, c2] = TRACK[t].pal, c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); for (const k of [0, 1]) { x.save(); x.translate(k * 512, 0); x.beginPath(); x.rect(0, 0, 512, 512); x.clip(); x.fillStyle = a; x.fillRect(0, 0, 512, 512); x.fillStyle = b; x.beginPath(); x.moveTo(0, 60); x.quadraticCurveTo(256, 170, 512, 60); x.lineTo(512, 88); x.quadraticCurveTo(256, 198, 0, 88); x.fill(); x.fillStyle = c2; x.beginPath(); x.moveTo(0, 96); x.quadraticCurveTo(256, 206, 512, 96); x.lineTo(512, 103); x.quadraticCurveTo(256, 213, 0, 103); x.fill();
  if (!k) { x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(250, 0, 12, 512); x.fillStyle = '#c9ced6'; for (let y = 0; y < 512; y += 9) x.fillRect(251 + (y / 9 % 2) * 5, y, 5, 5); x.fillStyle = '#e6e9ee'; x.fillRect(248, 150, 16, 26); x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 5; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(256 + s * 60, 380); x.lineTo(256 + s * 92, 460); x.stroke(); } } else { x.fillStyle = '#ffffff'; x.font = '900 120px "Noto Sans TC","Noto Sans CJK TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('教練', 256, 310); }
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.restore(); } const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; return T; })(); }
// ---------- the chairman: dark suit, white shirt, red tie, a rosette
let suitC = null; const SUIT = { pal:['#1a2136','#1a2136','#1a2136','#ffffff'], shorts:'#1a2136' };
function suitTex() { if (suitC) return suitC; const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), P = (L, f) => { x.fillStyle = f; x.beginPath(); L.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); x.fill(); }; x.fillStyle = '#1a2136'; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < 1024; i += 16) { x.fillStyle = 'rgba(150,170,220,.07)'; x.fillRect(i, 0, 2, 512); }
  P([[176, 0], [336, 0], [262, 330], [250, 330]], '#f7f5ef'); P([[236, 26], [276, 26], [268, 62], [244, 62]], '#b81723'); P([[244, 62], [268, 62], [284, 262], [256, 312], [228, 262]], '#d8232e'); for (let i = 0; i < 5; i++) P([[238 - i, 104 + i * 38], [275 + i, 84 + i * 38], [276 + i, 96 + i * 38], [237 - i, 116 + i * 38]], '#ffcf6a');
  for (const s of [-1, 1]) { const X = v => 256 + s * v; P([[X(80), 0], [X(150), 0], [X(152), 96], [X(118), 112], [X(140), 132], [X(5), 348], [X(0), 330]], '#242d49'); x.strokeStyle = '#0d1222'; x.lineWidth = 4; x.beginPath(); x.moveTo(X(150), 0); x.lineTo(X(152), 96); x.lineTo(X(118), 112); x.lineTo(X(140), 132); x.lineTo(X(4), 348); x.stroke(); } x.strokeStyle = '#0d1222'; x.lineWidth = 5; x.beginPath(); x.moveTo(252, 340); x.lineTo(252, 512); x.stroke(); for (const y of [366, 430]) { x.fillStyle = '#c99b3c'; x.beginPath(); x.arc(266, y, 9, 0, 7); x.fill(); } P([[330, 168], [392, 160], [388, 182], [332, 190]], '#0f1528'); P([[336, 168], [348, 138], [360, 158], [372, 134], [384, 164]], '#f7f5ef'); for (const s of [-1, 1]) P([[256 + s * 92, 380], [256 + s * 190, 366], [256 + s * 190, 388], [256 + s * 92, 402]], '#121931'); x.fillStyle = '#0d1222'; x.fillRect(766, 300, 4, 212);
  const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; return suitC = T; }
function suitKit(a, M) { const st = (c, r = .5, m = 0) => new THREE.MeshStandardMaterial({ color:c, roughness:r, metalness:m }), hd = a.bones.head, hj = M.j.head, [ex, ey, ez, , , , er] = M.eye, ch = a.bones.chest, cj = M.j.chest, [, , , ny, bv] = M.dim, add = (p, g, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; p.add(o); return o; }, gold = st('#d9a441', .25, .85);
  for (const s of [1, -1]) { add(hd, new THREE.TorusGeometry(er * 1.42, er * .085, 8, 34), gold, s * ex - hj[0], ey - hj[1] - er * .12, ez - hj[2] + er * 1.22, 0, s * .2); add(hd, new THREE.CylinderGeometry(er * .05, er * .05, er * 3.2, 6), gold, s * (ex + er * 1.62) - hj[0], ey - hj[1], ez - hj[2] - er * .3, Math.PI / 2, 0, s * -.12); } add(hd, new THREE.CylinderGeometry(er * .07, er * .07, Math.max(.01, 2 * (ex - er * 1.38)), 8), gold, 0, ey - hj[1], ez - hj[2] + er * 1.36, 0, 0, Math.PI / 2);
  const top = ny - cj[1], ro = new THREE.Group(); ro.position.set(.118, top - .135, .125 * bv + .03); ro.rotation.set(-.12, .42, 0); ro.scale.setScalar(1.15); ch.add(ro); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; add(ro, new THREE.SphereGeometry(.016, 10, 8), st('#d8232e', .7), Math.cos(q) * .034, Math.sin(q) * .034, 0).scale.z = .5; } add(ro, new THREE.CylinderGeometry(.028, .028, .012, 24), gold, 0, 0, .008, Math.PI / 2); for (const s of [-1, 1]) add(ro, new THREE.BoxGeometry(.022, .1, .004), st('#f7f5ef', .7), s * .014, -.075, -.002, 0, 0, s * .16); }
function coachKit(a, M) { if (a.def.suit) return suitKit(a, M); const R = M.R, st = (c, r = .5, m = 0) => new THREE.MeshStandardMaterial({ color:c, roughness:r, metalness:m }), cj = M.j.chest, [, hy, cy, ny, bv] = M.dim, ch = a.bones.chest, hl = a.bones.haL, z = .125 * bv + .06, add = (p, g, m, x, y, zz, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, zz); o.rotation.set(rx, ry, rz); o.castShadow = true; p.add(o); return o; };
  const top = ny - cj[1], w = new THREE.Group(), ox = a.id === 'octo'; ch.add(w); for (let i = 0; i < (ox ? 3 : 1); i++) { const e = (i - (ox ? 1 : 0)) * .07, pts = [[-.1, top - .02, .05], [-.075 + e, top - .1, z * .92], [e, top - .19 - Math.abs(e) * .3, z + .012], [.075 + e, top - .1, z * .92], [.1, top - .02, .05]].map(q => new THREE.Vector3(...q)); add(w, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, .006, 6), st(['#e02f38', '#ffb52e', '#f4f4f0'][i], .8), 0, 0, 0); const m = st(['#ffc83a', '#e9edf2', '#ffc83a'][i], .25, .7), y = top - .21 - Math.abs(e) * .3; add(w, new THREE.CylinderGeometry(.024, .024, .026, 18), m, e, y, z + .02, 0, 0, Math.PI / 2); add(w, new THREE.BoxGeometry(.02, .016, .05), m, e, y + .016, z + .045); }
  const b = a.board = new THREE.Group(); hl.add(b); add(b, new THREE.BoxGeometry(.24, .32, .014), st('#8a5a34', .7), 0, 0, 0); add(b, new THREE.BoxGeometry(.21, .27, .004), st('#fbfaf4', .8), 0, -.01, .0095); add(b, new THREE.BoxGeometry(.09, .03, .02), st('#b9c0c9', .3, .8), 0, .145, .012); for (let i = 0; i < 4; i++) add(b, new THREE.BoxGeometry(.13 - i % 2 * .04, .006, .002), st(i ? '#4a5568' : '#d8232e'), -.02, .07 - i * .045, .0125);
  const hd = a.bones.head, hj = M.j.head, hc = [M.hc[0] - hj[0], M.hc[1] - hj[1], M.hc[2] - hj[2]], [ex, ey, ez, , , , er] = M.eye;
  if (a.id === 'chimp' || a.id === 'crow') { const m = st(a.id === 'crow' ? '#d9a441' : '#2a2320', .3, a.id === 'crow' ? .8 : .1); for (const s of [1, -1]) add(hd, new THREE.TorusGeometry(er * 1.32, er * .1, 8, 30), m, s * ex - hj[0], ey - hj[1], ez - hj[2] + er * .75, 0, s * .22); add(hd, new THREE.CylinderGeometry(er * .08, er * .08, Math.max(.01, 2 * (ex - er * 1.3)), 8), m, 0, ey - hj[1] + er * .15, ez - hj[2] + er * .95, 0, 0, Math.PI / 2); }
  if (a.id === 'dolphin') { const m = st('#1d1e24', .4); add(hd, new THREE.TorusGeometry(R * .97, R * .055, 8, 30, Math.PI), m, hc[0], hc[1] + R * .05, hc[2] - R * .1, 0, 0, 0); for (const s of [1, -1]) add(hd, new THREE.CylinderGeometry(R * .2, R * .2, R * .14, 20), m, hc[0] + s * R * .96, hc[1], hc[2] - R * .1, 0, 0, Math.PI / 2); add(hd, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.95, -.05, -.05], [.95, -.4, .5], [.55, -.55, 1.05]].map(q => new THREE.Vector3(hc[0] + q[0] * R, hc[1] + q[1] * R, hc[2] + q[2] * R))), 16, R * .03, 6), m, 0, 0, 0); add(hd, new THREE.SphereGeometry(R * .08, 12, 10), st('#e02f38'), hc[0] + .55 * R, hc[1] - .55 * R, hc[2] + 1.05 * R); }
  if (a.id === 'pig') { const m = st('#f7f6f2', .95); add(ch, new THREE.TorusGeometry(.12 + .02 * bv, .035, 10, 30, Math.PI * 1.35), m, 0, top + .0, .01, Math.PI / 2, 0, -Math.PI * .175 - Math.PI / 2 * 0); for (const s of [1, -1]) add(ch, new THREE.BoxGeometry(.075, .2, .022), m, s * .11, top - .13, z * .9 + .01, -.18, 0, s * .06); }
}
export class Athlete {
  constructor(id, team = 0, opt = {}) {
    const r = this.def = byId[id], D = DATA[id], M = D.meta, kit = this.kit = KITS[team]; this.id = id; this.team = team;
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    this.bones = {}; const list = [];
    for (const n of BONES) { const b = new THREE.Bone(); b.name = n; this.bones[n] = b; list.push(b); const p = PARENT[n], j = M.j[n]; if (p) { const pj = M.j[p]; b.position.set(j[0]-pj[0], j[1]-pj[1], j[2]-pj[2]); this.bones[p].add(b); } else { b.position.set(...j); this.body.add(b); } }
    this.hip0 = M.j.hips[1]; this.legLen = M.j.thL[1] - M.j.ftL[1];
    this.body.updateMatrixWorld(true); const sk = this.skel = new THREE.Skeleton(list);
    const add = (g, m, cast = true) => { const s = new THREE.SkinnedMesh(g, m); s.bind(sk, new THREE.Matrix4()); s.castShadow = cast; s.receiveShadow = true; s.frustumCulled = false; this.body.add(s); return s; };
    this.meshes = [];
    const furry = r.furLen > 0;
    let base; const FU = { tFace:{ value:D.face }, uFace:{ value:new THREE.Vector4(M.hc[0], M.hc[1], M.hc[2], M.R) }, uArm:{ value:new THREE.Vector4(M.j.uaL[1], M.j.uaL[0], M.j.faL[0], M.j.haL[0]) }, uLg:{ value:new THREE.Vector4(M.j.shL[0], M.j.shL[1], .105 * M.lt + .01, M.lt) }, uG1:{ value:new THREE.Vector4() }, uG2:{ value:new THREE.Vector4() }, uGC:{ value:new THREE.Color() }, uGK:{ value:new THREE.Color() }, uHs:{ value:M.hs } }; this.FU = FU; this.M = M; this.furGeo = D.fur;
    if (furry) base = furMat(r.furLen, 0, FU);
    else { base = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.72, envMapIntensity:.7 }); base.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind;' + FACE_V).replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind=position; vFw=fw;'); Object.assign(sh.uniforms, FU); sh.uniforms.uSkin = { value: skinTex }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind; uniform sampler2D uSkin;' + FACE_F).replace('#include <color_fragment>', 'diffuseColor.rgb=faceMix(vColor.rgb,vBind); float gm=gearPaint(vBind,diffuseColor.rgb); if(gm<.9) { float s=(texture2D(uSkin,vBind.xy*3.2).r+texture2D(uSkin,vBind.zy*3.2).r)*.5; diffuseColor.rgb*=.72+.52*s; }'); rimPatch(sh, .4); }; base.customProgramCacheKey = () => 'skin'; }
    this.meshes.push(add(D.fur, base));
    this.shells = [];
    if (furry) { const N = opt.shells ?? 8; for (let i = 1; i <= N; i++) { const s = add(D.fur, furMat(r.furLen, i / N, FU), false); s.layers.set(1); this.shells.push(s); } }
    const gm = new THREE.MeshPhysicalMaterial({ vertexColors:true, roughness: id === 'pango' ? .5 : .34, clearcoat: id === 'pango' ? .15 : .5, clearcoatRoughness:.3 }); gm.onBeforeCompile = sh => rimPatch(sh, .4); gm.customProgramCacheKey = () => 'gl'; add(D.gloss, gm);
    if (r.coach) this.gear = { p:'team', c:'own', h:'none', s:'none', k:'none', w:'none', t:'none', g:'black', x:'off' }; else this.gear = cleanFit(id, opt.fit ?? getFit(id)); const fit = this.fit = r.suit ? SUIT : r.coach ? TRACK[team] : resolve(id, this.gear, team), jt = r.suit ? suitTex() : r.coach ? trackTex(team) : outfitTexture(fit, r.num, r.name);
    this.jerseyMat = new THREE.MeshPhysicalMaterial({ map: jt, roughness:.78, sheen:.5, sheenRoughness:.5, sheenColor:new THREE.Color(fit.pal[0]).lerp(new THREE.Color('#fff'), .5) }); this.jerseyMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind=position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind;').replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 k=vBind.xy*420.; float w=sin(k.x+step(0.,sin(k.y*.5))*3.14)*sin(k.y); diffuseColor.rgb*=.95+.07*w; }'); rimPatch(sh, .35); }; this.jerseyMat.customProgramCacheKey = () => 'je'; add(D.jersey, this.jerseyMat);
    // shorts / pads / socks: part masks live in vertex colour
    const rm = new THREE.MeshStandardMaterial({ roughness:.8 }); const U = { uA:{ value:new THREE.Color(fit.shorts) }, uB:{ value:new THREE.Color(new THREE.Color(fit.shorts).getHSL({}).l > .4 ? '#23262e' : '#f2f2f2') }, uC:{ value:new THREE.Color(r.suit ? '#12141c' : '#f7f6f2') }, uT:{ value:new THREE.Color(fit.pal[1]) }, uT2:{ value:new THREE.Color(fit.pal[2]) }, uPad:{ value:1 }, uLeg:{ value:new THREE.Vector2(M.j.thL[0], M.j.hips[1]) } }; this.restU = U;
    rm.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 color; varying vec3 vPart; varying vec3 vBind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPart=color.rgb; vBind=position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uA,uB,uC,uT,uT2; uniform vec2 uLeg; uniform float uPad; varying vec3 vPart; varying vec3 vBind;').replace('#include <color_fragment>', `if(vPart.y>.5 && uPad<.5) discard; vec3 pc = vPart.x>.5?uA:(vPart.y>.5?uB:uC); if(vPart.z>.5 && fract(vBind.y*38.)<.42 && vBind.y>.17) pc=uT; if(vPart.x>.5){ float sd=abs(vBind.x)-uLeg.x; float st=abs(vBind.z+.01); if(sd>0.03){ if(st<.03) pc=uT; else if(st<.042) pc=uT2; } if(vBind.y>uLeg.y+.035) pc=mix(uA*.7,uT,.25); } if(vPart.y>.5){ float r=fract(vBind.y*34.); pc*=.86+.2*smoothstep(.1,.5,abs(r-.5)); } diffuseColor.rgb=pc*(.94+.06*sin(vBind.y*900.));`); rimPatch(sh, .35); };
    rm.customProgramCacheKey = () => 'rest'; add(D.rest, rm);
    // eyes
    const hd = this.bones.head, hj = M.j.head, [ex, ey, ez, nx, ny, nz, er] = M.eye; this.lids = []; this.eyes = [];
    const tex = eyeTexCache[id] ??= eyeTex(r.iris, id);
    if (D.mouth) { this.mouthM = mouthMat(id); const mm = new THREE.Mesh(D.mouth, this.mouthM); mm.renderOrder = 1; mm.receiveShadow = true; hd.add(mm); this.mo = { open:0, smile:.3, wide:.8, skew:0, grit:0 }; }
    for (const s of [1, -1]) {
      const g = new THREE.Group(); g.position.set(s*ex - hj[0], ey - hj[1], ez - hj[2]); w.set(s*nx*.62, ny*.35 + .02, nz).normalize(); g.quaternion.setFromUnitVectors(v.set(0,0,1), w);
      const sg = new THREE.SphereGeometry(er, ...(LO ? [20, 14] : [28, 20])), uv = sg.attributes.uv, sp = sg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, sp.getX(i)/er*.5*.98+.5, sp.getY(i)/er*.5*.98+.5);
      const et = tex.clone(); et.needsUpdate = true; const eye = new THREE.Mesh(sg, new THREE.MeshPhysicalMaterial({ map:et, roughness:.12, clearcoat:1, clearcoatRoughness:.04, envMapIntensity:1.3 })); eye.scale.set(1, 1.08, .55); eye.position.z = er * .02; g.add(eye);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(er*1.0, er*.085, ...(LO ? [5, 22] : [10, 36])), new THREE.MeshStandardMaterial({ color:'#1b1210', roughness:.6 })); rim.scale.set(1, 1.08, 1); rim.position.z = er*.02; g.add(rim);
      // eyelid: half dome in fur colour, rotated down to blink or frown
      const furC = lidColor(id), lid = new THREE.Mesh(new THREE.SphereGeometry(er*1.1, ...(LO ? [16, 7] : [24, 12]), 0, Math.PI*2, 0, Math.PI*.5), new THREE.MeshStandardMaterial({ color:furC, roughness:.9 })); const lg = new THREE.Group(); lg.scale.set(1.02, 1.12, .64); lg.add(lid); g.add(lg); this.lids.push(lid); lid.userData.s = s;
      const lo = new THREE.Mesh(new THREE.SphereGeometry(er*1.09, ...(LO ? [16, 7] : [24, 12]), 0, Math.PI*2, Math.PI*.5, Math.PI*.5), lid.material); lg.add(lo); g.userData.low = lo; g.userData.tex = et;
      if (['rabbit','deer','siam','giraffe','alpaca','sheep','horse','koala'].includes(id)) for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(er*.06, er*.62, 6), new THREE.MeshStandardMaterial({ color:'#140d0c' })); const t = .5 + i * .22; l.position.set(s*er*1.02*Math.cos(t), er*1.12*Math.sin(t), er*.12); l.rotation.z = s*(t - 1.57); if (s < 0) l.rotation.z = (1.57 - t); l.rotation.z = s > 0 ? t - 1.57 : 1.57 - t; g.add(l); }
      const bw = new THREE.Mesh(new THREE.CapsuleGeometry(er*.17, er*1.25, ...(LO ? [3, 8] : [6, 12])), new THREE.MeshStandardMaterial({ color: r.browCol ?? browColor(id), roughness:.95 })); bw.rotation.z = Math.PI/2 + s*r.brow; bw.position.set(0, er*1.42, er*.22); bw.scale.set((r.browK ?? 1) * 1.3 ** (r.browK ? 1 : 0), r.browK ? 1.15 : 1, .7 * (r.browK ?? 1)); g.add(bw); g.userData.brow = bw;
      hd.add(g); this.eyes.push(g);
      g.traverse(o => { o.castShadow = false; });
    }
    this.height = M.h; this.cur = null; this.pose = 'idle'; this.t = Math.random() * 9; this.per = PERSONA[id]; this.applyGear(); this.root.scale.setScalar(this.per.scale); this.stance = 's_' + this.per.stance; this.blink = 2; this.run = 0; this.runP = 0; this.vel = new THREE.Vector2(); this.facing = 0; this.root.rotation.order = 'YXZ'; this.expr = 0;
    this.tail = [0, 0]; this.glow = 0; this.snap('idle'); this.tint = { value:new THREE.Vector4(0, 0, 0, 0) };
    this.root.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m.isMeshStandardMaterial && !m.userData.tint) { m.userData.tint = 1; const f = m.onBeforeCompile, key = m.customProgramCacheKey() + 'tint'; m.onBeforeCompile = (sh, r) => { f?.call(m, sh, r); sh.uniforms.uTint = this.tint; sh.fragmentShader = 'uniform vec4 uTint;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uTint.rgb * (.22 + 1.15 * dot(outgoingLight, vec3(.33))), uTint.a);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => key; } }); // scorched, frozen, covered in mud
  }
  setShells(n) { this.shells.forEach((s, i) => { s.visible = i < n; }); }
  static expand(p) { return { ...p, b: p.b ?? p.a.map(mir), r: p.r ?? p.l.map(mir) }; }
  snap(n) { this.pose = n; const p = Athlete.expand(POSES[n]); this.cur = JSON.parse(JSON.stringify(p)); }
  set(n) { if (this.pose !== n) this.pose = n; }
  handPos(side = 'R', out = new THREE.Vector3()) { return this.bones['ha' + side].getWorldPosition(out); }
  update(dt, env = {}) {
    this.t += dt; const T = this.target = Athlete.expand(POSES[this.pose]), c = this.cur, k = 1 - Math.exp(-dt * T.k);
    for (const f of ['y','pitch','roll','yaw']) c[f] += (T[f] - c[f]) * k;
    for (const f of ['ch','hd']) for (let i = 0; i < 3; i++) c[f][i] += (T[f][i] - c[f][i]) * k;
    for (const f of ['a','b','l','r']) for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) c[f][j][i] += (T[f][j][i] - c[f][j][i]) * k;
    const B = this.bones, br = Math.sin(this.t * 2.6) * .5, run = this.run, ph = this.runP;
    const bob = run * Math.abs(Math.sin(ph)) * .05, wantPose = this.pose, sway = wantPose === 'ready' || wantPose === 'blockR' ? Math.sin(this.t * 6) * .012 : 0;
    B.hips.position.y = this.hip0 + (c.y + bob + br * .006 + sway) * (this.hip0 / .78);
    e.set(c.pitch + run * .12, c.yaw, c.roll + run * Math.sin(ph) * .04); B.hips.quaternion.setFromEuler(e);
    e.set(c.ch[0] + br * .015 + run * .1, c.ch[1] + run * Math.sin(ph) * .22, c.ch[2]); B.chest.quaternion.setFromEuler(e);
    let lx = 0, ly = 0; if (env.look) { v.copy(env.look); this.root.worldToLocal(v); ly = THREE.MathUtils.clamp(Math.atan2(v.x, v.z), -1, 1) * .8 * (env.lookW ?? 1); lx = THREE.MathUtils.clamp(-Math.atan2(v.y - 1.4, Math.hypot(v.x, v.z)), -.8, .5) * .6 * (env.lookW ?? 1); }
    this.lx = (this.lx ?? 0) + (lx - (this.lx ?? 0)) * (1 - Math.exp(-dt * 9)); this.ly = (this.ly ?? 0) + (ly - (this.ly ?? 0)) * (1 - Math.exp(-dt * 9));
    e.set(c.hd[0] * (1 - .6 * (env.look ? 1 : 0)) + this.lx, c.hd[1] - run * Math.sin(ph) * .15 + this.ly, c.hd[2] + Math.sin(this.t * .9) * .02); B.head.quaternion.setFromEuler(e);
    const sw = Math.sin(ph), sw2 = Math.cos(ph);
    const limb = (A, F, up, lo, bind, s, arm) => {
      v.fromArray(up); w.fromArray(lo);
      if (run > .01) { const a = s * sw; if (arm) { const R = run * (this.armFree ? 1 : 0); v.lerp(tmp.set(s*.35, -.85, -a*.7), R); w.lerp(tmp.set(s*.05, -.25, .8 - a*.5), R); } else { v.lerp(tmp.set(s*.08, -.9 , a*.85 + .1), run); w.lerp(tmp.set(s*.02, -.85, Math.min(.1, a*.55 - .45 - .25*s*sw2)), run); } }
      v.normalize(); w.normalize(); q.setFromUnitVectors(bind, v); A.quaternion.copy(q); q2.setFromUnitVectors(bind, w); F.quaternion.copy(q.invert().multiply(q2));
    };
    this.armFree = ['idle','ready','blockR','select'].includes(this.pose) || this.pose.startsWith('s_');
    limb(B.uaL, B.faL, c.a[0], c.a[1], BA[0], 1, true); limb(B.uaR, B.faR, c.b[0], c.b[1], BA[1], -1, true);
    limb(B.thL, B.shL, c.l[0], c.l[1], BL, 1, false); limb(B.thR, B.shR, c.r[0], c.r[1], BL, -1, false);
    // feet stay roughly level
    for (const s of ['L','R']) { q.copy(B.hips.quaternion).multiply(B['th'+s].quaternion).multiply(B['sh'+s].quaternion).invert(); const air = env.air ? .55 : 0; e.set(air + c.pitch * .8, 0, 0); q2.setFromEuler(e); B['ft'+s].quaternion.copy(q.multiply(q2)); }
    // keep the soles on the floor when grounded
    if (!env.air && Math.abs(c.pitch) < .5) { this.root.updateMatrixWorld(true); const a = B.ftL.getWorldPosition(v).y, b = B.ftR.getWorldPosition(w).y, want = .1 * this.root.scale.y; const m = Math.min(a, b) - want - this.root.matrixWorld.elements[13]; B.hips.position.y -= m / this.root.scale.y; }
    // secondary motion
    const sp = env.vy ?? 0, tl = this.tail; tl[0] += (sp * .06 + run * .35 - tl[0]) * (1 - Math.exp(-dt * 7)); const wag = Math.sin(this.t * (this.pose === 'cheer' ? 13 : 2.4)) * (this.pose === 'cheer' ? .4 : .16);
    e.set(-tl[0] * .6 , wag * .6, 0); B.t1.quaternion.setFromEuler(e); e.set(-tl[0] * .5 + Math.sin(this.t * 2) * .06, wag, 0); B.t2.quaternion.setFromEuler(e); e.set(-tl[0] * .4 + Math.sin(this.t * 2 - .8) * .1, wag * 1.2, 0); B.t3.quaternion.setFromEuler(e);
    const ear = this.def.id === 'rabbit' ? 1 : .35, eb = Math.sin(this.t * 3.1) * .05 - tl[0] * ear * .9;
    e.set(eb - (this.expr > 0 ? .2 * ear : 0), 0, -Math.max(0, sp) * .03 * ear); B.earL.quaternion.setFromEuler(e); e.z *= -1; e.x += Math.sin(this.t * 2.3) * .03; B.earR.quaternion.setFromEuler(e);
    if (this.def.id === 'ele') { const f = Math.sin(this.t * 2.2) * .22; e.set(0, -f - .1, 0); B.earL.quaternion.setFromEuler(e); e.y *= -1; B.earR.quaternion.setFromEuler(e); const up = ['cheer','power','fist'].includes(this.pose) ? -1.0 : 0; this.tr = (this.tr ?? 0) + (up - (this.tr ?? 0)) * (1 - Math.exp(-dt * 6)); e.set(this.tr + Math.sin(this.t * 1.7) * .1, Math.sin(this.t * 1.1) * .16, 0); B.x1.quaternion.setFromEuler(e); e.set(this.tr * .9 + Math.sin(this.t * 1.7 - .7) * .16, Math.sin(this.t * 1.1 - .6) * .2, 0); B.x2.quaternion.setFromEuler(e); }
    // capes, ribbons and scarf tails trail behind the motion
    for (const [g, rx, s, amt = 1] of this.swing) { const sp2 = Math.min(1.2, run * .9 + Math.abs(sp) * .12) * amt; g.rotation.x = rx + sp2 * .8 + Math.sin(this.t * (3 + run * 9) + s) * (.05 + .09 * run); g.rotation.y = Math.sin(this.t * 2.3 + s * 2) * .08; }
    // stance rhythm: every temperament moves differently
    const st = this.per.stance, inSt = this.pose === this.stance || this.pose === 'idle';
    if (inSt) { const tt = this.t; if (st === 'hyper') { B.hips.position.y += Math.abs(Math.sin(tt * 7)) * .07; B.chest.rotation.z += Math.sin(tt * 7) * .06; } else if (st === 'goofy') { B.hips.rotation.y += Math.sin(tt * 5) * .3; B.chest.rotation.z += Math.sin(tt * 5) * .14; } else if (st === 'lazy') { B.head.rotation.x += Math.max(0, Math.sin(tt * 1.1)) * .3; } else if (st === 'fierce') { B.chest.rotation.x += Math.sin(tt * 4.2) * .05; B.hips.position.y += Math.sin(tt * 4.2) * .012; } else if (st === 'shy') { B.hips.rotation.y += Math.sin(tt * 2.2) * .16; B.head.rotation.z += Math.sin(tt * 2.2) * .08; } else if (st === 'zen') { B.hips.position.y += Math.sin(tt * 1.3) * .015; } }
    // blink + brows
    this.blink -= dt; if (this.blink < -.13) this.blink = 1.6 + Math.random() * 3.5;
    const E = EXPR[this.mood ?? AUTO[this.pose] ?? (this.pose.startsWith('s_') || this.pose === 'idle' ? 'st_' + this.per.stance : 'focus')] ?? EXPR.focus, kE = 1 - Math.exp(-dt * 16);
    const cl = this.blink < 0 && E.lid < .9 ? 1.4 : this.def.lid * .3 + E.lid * .92; this.ex ??= { lo:0, br:0, by:0 };
    for (const L of this.lids) { const want = -1.12 + cl * 1.25; L.userData.a = (L.userData.a ?? want) + (want - (L.userData.a ?? want)) * (1 - Math.exp(-dt * 38)); L.rotation.order = 'ZXY'; L.rotation.set(L.userData.a, 0, -L.userData.s * E.brow * .5); }
    this.ex.lo += (E.low - this.ex.lo) * kE; this.ex.br += (E.brow - this.ex.br) * kE; this.ex.by += (E.by - this.ex.by) * kE; const tw = Math.sin(this.t * 31) * (E.shake ?? 0);
    for (const [i, g] of this.eyes.entries()) { const s = i ? -1 : 1, b = g.userData.brow, er = b.userData.y0 ??= b.position.y; b.rotation.z = Math.PI/2 + s * (this.ex.br + tw * .1); b.position.y = er * (1 + this.ex.by * .2 + tw * .02); const lo = g.userData.low; lo.rotation.x = 1.2 - this.ex.lo * .95; const tx = g.userData.tex; tx.offset.x += (THREE.MathUtils.clamp(-this.ly * .22, -.13, .13) - tx.offset.x) * .3; tx.offset.y += (THREE.MathUtils.clamp(this.lx * .22, -.12, .12) - tx.offset.y) * .3; }
    if (this.mo) { const o = this.mo, U = this.mouthM.userData.U, talk = E.talk ? .5 + .5 * Math.sin(this.t * 17) * Math.sin(this.t * 7.3) : 1; o.open += (E.open * talk - o.open) * kE * 1.3; o.smile += (E.smile - o.smile) * kE; o.wide += (E.wide - o.wide) * kE; o.skew += ((E.skew ?? 0) - o.skew) * kE; o.grit += ((E.grit ?? 0) - o.grit) * kE; U.uOpen.value = Math.max(0, o.open); U.uSmile.value = o.smile; U.uWide.value = o.wide; U.uSkew.value = o.skew; U.uGrit.value = o.grit; }
    else if (this.def.id !== 'ele') { this.jaw = (this.jaw ?? 0) + (E.open * (E.talk ? .5 + .5 * Math.sin(this.t * 17) : 1) - (this.jaw ?? 0)) * kE; e.set(this.jaw * .75, 0, 0); B.x1.quaternion.setFromEuler(e); }
  }
  hold() { // settle into the waiting pose once, then fix the clipboard so its paper faces out
    this.snap('c_wait'); for (let i = 0; i < 20; i++) this.update(.03, {}); this.root.updateMatrixWorld(true); const h = this.bones.haL, Q = h.getWorldQuaternion(new THREE.Quaternion()).invert(), R = this.root.getWorldQuaternion(new THREE.Quaternion()), s = this.root.scale.x; this.board.quaternion.copy(Q).multiply(R).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.42, .12, .1))); const p = h.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(-.03, .07, .09 + .045 * this.M.hs).multiplyScalar(s).applyQuaternion(R)); this.board.position.copy(h.worldToLocal(p)); return this; }
  applyGear() { this.dress(); if (LO) this.root.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) o.castShadow = false; }); } // on phones only the body throws a shadow
  dress() { if (this.def.coach) { this.swing = []; this.gearObj = []; this.restU.uPad.value = 0; this.FU.uG1.value.set(0, 0, 0, 0); this.FU.uG2.value.set(0, 0, 0, this.M.lt); return coachKit(this, this.M); } const f = this.gear, U = this.FU, c = gearCol(this.id, f.g, this.team); dress(this, this.M, f, c); U.uG1.value.set(f.s === 'both' ? 1 : 0, f.s !== 'none' ? 1 : 0, f.w === 'finger' || f.w === 'both' ? 1 : 0, f.w === 'wrist' || f.w === 'both' ? 1 : 0); U.uG2.value.set(f.t === 'arm' || f.t === 'all' ? 1 : 0, f.t === 'leg' || f.t === 'all' ? 1 : 0, f.k !== 'none' ? 1 : 0, this.M.hs / this.M.lt * this.M.lt); U.uG2.value.w = this.M.lt; U.uGC.value.set(c); U.uGK.value.set(f.g === 'team' ? '#ff7fae' : c); this.restU.uPad.value = f.k === 'none' ? 0 : 1; this.restU.uB.value.set(f.k === 'black' ? '#1b1d24' : f.k === 'gear' ? c : '#f2f2f2'); }
  setFit(f) { this.gear = cleanFit(this.id, f); this.applyGear(); const o = this.fit = resolve(this.id, this.gear, this.team), U = this.restU; this.jerseyMat.map = outfitTexture(o, this.def.num, this.def.name); this.jerseyMat.sheenColor.set(o.pal[0]).lerp(new THREE.Color('#fff'), .5); U.uA.value.set(o.shorts); U.uT.value.set(o.pal[1]); U.uT2.value.set(o.pal[2]); }
  dispose() { this.root.removeFromParent(); this.root.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material ?? [])) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); } }); this.skel.dispose(); }
}
const tmp = new THREE.Vector3();
export const LID = { tiger:'#e07c1c', rabbit:'#eee6e3', bear:'#1c1817', lcat:'#b98c52', fox:'#d8581f', magpie:'#0e0e15', deer:'#b36a32', pango:'#c79a6c', monkey:'#e08f7a', ele:'#7d8998',
  lion:'#c98d3c', panda:'#1b1a1e', redpanda:'#9c3c18', wolf:'#69717c', shiba:'#c97a32', cat:'#dc8730', siam:'#33231d', cheetah:'#d69f48', cloud:'#a18b67', raccoon:'#1d1d24', otter:'#5a3a27', squirrel:'#944a22', hamster:'#d8a35c', koala:'#868c96', kanga:'#a36c42', boar:'#3d2f27', buffalo:'#3e3f47', serow:'#5a3e2c', sheep:'#312a26', horse:'#7c4221', zebra:'#e6e3dc', giraffe:'#dcb670', rhino:'#777b80', hippo:'#776375', gorilla:'#3c3a42', sloth:'#4a3626', polar:'#e6e2d8', penguin:'#1d2430', owl:'#a88c64', eagle:'#e4e0d6', parrot:'#d6c8bc', rooster:'#cf3a32', toucan:'#3a92cc', frog:'#4aa03c', croc:'#4c7a3a', turtle:'#7daa5c', shark:'#4d6e87', alpaca:'#dcc8a8', hedge:'#d8c09a', capy:'#8f6540' };
const lidColor = id => LID[id];
const browColor = id => { const c = new THREE.Color(LID[id]); const h = c.getHSL({}); return '#' + (h.l < .12 ? c.lerp(new THREE.Color('#fff'), .35) : c.multiplyScalar(.22)).getHexString(); };
