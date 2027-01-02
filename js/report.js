// The match report: who really did what, who was the best player, and a front page to keep or send to a friend.
import * as THREE from 'three';
const blank = () => ({ k:0, n:0, a:0, b:0, d:0, s:0, u:0, dv:0, e:0, sp:0, sv:0, bt:0, rn:0, rp:0, tn:0, tp:0 }); // kills, attacks, aces, blocks, digs, assists, points with a special, dives, mistakes, specials used; and for the tables of a tournament: serves, blocks touched, serves received / on target, sets / on target
export const GOOD = { r:.4, s:.9 };
export class Tally {
  constructor(n) { this.P = [0, 1].map(() => Array.from({ length:n }, blank)); this.pts = []; this.long = 0; this.atk = null; this.set = null; this.combo = []; }
  of(p) { return this.P[p.team]?.[p.i]; }
  see(m, e, d) {
    if (e === 'serve') { const S = d.player && this.of(d.player); if (S) S.sv++; this.set = null; this.atk = S ? { S, t:d.player.team, i:d.player.i, serve:1, pow:0 } : null; }
    else if (e === 'hit' && d.player) { const t = d.player.team, S = this.of(d.player), A = this.atk; if (!S) return;
      if (d.act === 'spike' || d.act === 'tip' || d.act === 'reflect' || d.act === 'free') { if (d.act !== 'free') S.n++; this.atk = { S, t, i:d.player.i, free:d.act === 'free', ult:!!d.b?.ult, pow:d.b?.pow ?? 0, help:this.set?.t === t && this.set.S !== S ? this.set.S : null }; this.set = null; }
      else if (d.act === 'block' || d.act === 'wall') { S.bt++; this.atk = { S, t, i:d.player.i, blk:1 }; this.set = null; }
      else if (d.act === 'touch' || d.act === 'out') S.bt++; else if (d.act === 'shank') { if (A?.serve && A.t !== t) S.rn++; }
      else if (d.act === 'receive') { if (A?.serve && A.t !== t) { S.rn++; if ((d.q ?? 0) >= GOOD.r) S.rp++; } if (A && A.t !== t && !A.serve && !A.blk && A.pow > .55 && (d.q ?? 0) > .3) S.d++; if (A && A.t !== t) this.atk = null; this.set = null; } // the ball is up again, so that attack did not score
      else if (d.act === 'set') { S.tn++; if ((d.q ?? 0) >= GOOD.s) S.tp++; this.set = { t, S }; } }
    else if (e === 'skill' && d.player) { const S = this.of(d.player); if (S && !m.practice) { S.sp++; if (d.combo) this.combo.push(d.combo.name); } }
    else if (e === 'dive' && d.player) { const S = this.of(d.player); if (S) S.dv++; }
    else if (e === 'point') { const t = d.team, b = m.ball, A = this.atk; let who = null, how = 'err'; this.long = Math.max(this.long, m.rally);
      if (A && A.t === t && d.why !== 'slow') { const S = A.S; who = A; if (A.serve) { S.a++; how = 'ace'; } else if (A.blk) { S.b++; how = 'block'; } else { S.k++; how = 'kill'; if (A.ult) S.u++; if (A.help) A.help.s++; } }
      else { const l = 1 - t, F = d.why === 'slow' ? m.P[l][m.server] : b.team === l ? m.P[l][b.by] : null; if (F && this.of(F)) this.of(F).e++; }
      this.pts.push({ t, how, i:who?.i ?? -1, s:[...m.score] }); this.atk = this.set = null; } }
  sum(t, k) { return this.P[t].reduce((a, s) => a + s[k], 0); }
  score(S) { return S.k + S.b * 1.25 + S.a * 1.2 + S.d * .55 + S.s * .38 + S.dv * .1 - S.e * .4; }
  best(t) { let w = 0; this.P[t].forEach((S, i) => { if (this.score(S) > this.score(this.P[t][w])) w = i; }); return w; }
  // what somebody was best at, in the words the game already uses
  title(t, i) { const S = this.P[t][i], L = [[S.k, '頭號砲手'], [S.b * 1.6, '網前高牆'], [S.a * 1.7, '發球機器'], [S.d * .9, '打不死的防守王'], [S.s * .62, '神級舉球']].sort((a, b) => b[0] - a[0]); return L[0][0] < 1.7 ? '全場都在跑' : L[1][0] && L[0][0] - L[1][0] < .5 && L[0][0] > 3 ? '什麼都會' : L[0][1]; }
  facts(t, i) { const S = this.P[t][i]; const F = [['扣球得分', S.k], ['攔網得分', S.b], ['發球得分', S.a], ['救起重扣', S.d], ['助攻', S.s]].filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]); for (const q of [['扣球次數', S.n], ['撲救', S.dv]]) if (F.length < 3 && q[1] > 0) F.push(q); return F; }
  // the story of the match, for the headline. w: who won
  story(w) { let down = 0, lead = 0, run = [0, 0], rn = 0, rt = -1; for (const p of this.pts) { const g = p.s[w] - p.s[1 - w]; down = Math.max(down, -g); lead = Math.max(lead, g); rn = p.t === rt ? rn + 1 : 1; rt = p.t; run[p.t] = Math.max(run[p.t], rn); } return { down, lead, run }; }
}
const pick = (L, n) => L[n % L.length];
// two lines: a big one and a small one. me: the side the reader plays (-1: two people, or nobody in particular)
export function headline(m, T, w, me, names) {
  const s = m.score, gap = Math.abs(s[0] - s[1]), q = T.story(w), i = T.best(w), p = m.P[w][i].def.name, S = T.P[w][i], n = s[0] * 3 + s[1], hi = Math.max(...s), last = T.pts[T.pts.length - 1];
  if (me >= 0 && w !== me) { const j = T.best(me), h = m.P[me][j].def.name, c = T.P[me][j].k + T.P[me][j].b + T.P[me][j].a;
    if (gap <= 2) return [`就差${gap === 1 ? '一' : '兩'}分！`, c >= 2 ? `${h}拿下 ${c} 分，下次一定贏` : '下次一定討回來']; if (q.lead >= 4 && T.story(me).lead >= 4) return ['到手的飛了', `一度領先 ${T.story(me).lead} 分，被追了回去`];
    if (c >= 4 && c >= s[me] * .5) return [`${h}扛了 ${c} 分`, pick(['可惜還是輸了，下次討回來', '輸了球，但沒有輸氣勢'], n)]; return [pick(['明天再來', '回家加練', '先吃飯再說'], n), `${s[me]} 比 ${s[w]}，教練的臉很臭`]; }
  if (q.down >= 4) return [pick(['超級大逆轉', '絕地反攻'], n), `落後 ${q.down} 分，一路追到贏`]; if (hi > m.goal) return ['延長賽笑到最後', `${hi} 比 ${Math.min(...s)}，打到最後一口氣`]; if (gap >= 8) return [pick(['一面倒', '完全壓制'], n), `只讓對手拿 ${Math.min(...s)} 分`];
  if (S.b >= 3 && S.b >= S.k) return ['此路不通', `${p}在網前擋下 ${S.b} 分`]; if (S.a >= 3) return ['發球轟炸', `${p}光發球就拿 ${S.a} 分`]; if (T.combo.length >= 3) return ['默契滿分', `組合技「${T.combo[T.combo.length - 1]}」打懵對手`];
  if (q.run[w] >= 5) return [`連得 ${q.run[w]} 分`, '這一波直接打垮對手']; if (S.k >= 5) return [`${p}轟下 ${S.k} 分`, pick(['對面攔網手都累了', '擋都擋不住'], n)]; if (gap <= 2) return ['險勝！', last?.how === 'err' ? '最後一分，對手自己送的' : '最後一分才分出勝負']; return [pick(['漂亮拿下', '今天吃大餐'], n), `${s[w]} 比 ${s[1 - w]}，贏得扎實`];
}
// ---------- the picture of the hero, taken with the game's own camera in their own kit ----------
export function photo(E, a, team, w, h, place, pose = 'fist') {
  const st = E.stage, r = st.r, D = E.drama, W0 = st.w, H0 = st.h, pr = r.getPixelRatio(), cam = st.cam, vis = E.ath.flat().map(x => x.root.visible), keep = { p:a.root.position.clone(), ry:a.root.rotation.y, tint:a.tint.value.clone(), live:D.live, ball:E.fx.ball.visible, fxv:E.fx.g.visible, sh:D.sh.visible, cp:cam.position.clone(), cq:cam.quaternion.clone(), fov:cam.fov, key:st.key.intensity, hemi:st.hemi.intensity, fill:st.fill.intensity, pose:a.pose ?? a.stance, mood:a.mood };
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  try {
    E.ath.flat().forEach(x => x.root.visible = x === a); E.fx.ball.visible = false; E.fx.g.visible = false; D.tag(a.root); D.show(team ? 'hitD' : 'hitC'); D.sh.visible = false; D.light(1.15); D.ink(a, false); a.root.position.set(0, 0, 0); a.root.rotation.y = .2; a.snap(pose); a.mood = pose === 'setGo' || pose === 'ready' ? 'grit' : 'shout'; a.blink = 2; for (let i = 0; i < 40; i++) a.update(1 / 60, { look:new THREE.Vector3(.4, 1.6, 6), lookW:.6 });
    r.setPixelRatio(1); st.size(w, h); place(cam, D, a); cam.updateMatrixWorld(true); st.render(null); c.getContext('2d').drawImage(r.domElement, 0, 0, w, h);
  } finally {
    E.ath.flat().forEach((x, i) => x.root.visible = vis[i]); a.snap(keep.pose); a.mood = keep.mood; a.root.position.copy(keep.p); a.root.rotation.y = keep.ry; a.tint.value.copy(keep.tint); E.fx.ball.visible = keep.ball; E.fx.g.visible = keep.fxv; if (keep.live) { D.show(keep.live); D.sh.visible = keep.sh; } else D.hide(); st.key.intensity = keep.key; st.hemi.intensity = keep.hemi; st.fill.intensity = keep.fill; cam.position.copy(keep.cp); cam.quaternion.copy(keep.cq); cam.fov = keep.fov; r.setPixelRatio(pr); st.size(W0, H0);
  }
  return c;
}
// ---------- the front page ----------
const INK = '#0c1220', PAPER = '#fbf6ea', RED = '#d8232e', BLUE = '#2450c8', AMB = '#ffb52e', DIM = '#6b6557', DF = '"WDXL Lubrifont TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', BF = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', NF = '"Barlow Condensed","Arial Narrow",sans-serif';
export async function readyFonts(txt) { try { await Promise.race([Promise.all([document.fonts.load(`400 60px ${DF}`, txt), document.fonts.load(`900 40px ${BF}`, txt), document.fonts.load(`700 30px ${BF}`, txt), document.fonts.load(`900 60px ${NF}`, '0123456789')]), new Promise(r => setTimeout(r, 2500))]); } catch {} }
// d: { shot, big, sub, name, title, quote, facts, tag, names, score, won, pts, goal, lists:[[name, points, me]], notes:[..], date, place, url }
export function page(d, tall) {
  const W = tall ? 1080 : 1600, H = tall ? 1440 : 900, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  const col = t => t ? BLUE : RED, font = (w, s, f = BF) => x.font = `${w} ${s}px ${f}`, fit = (t, w, s, wt, f, max) => { font(wt, s, f); while (s > 18 && x.measureText(t).width > max) font(wt, s -= 2, f); return s; };
  const tx = (t, X, Y, o = {}) => { const s = o.max ? fit(t, 0, o.s, o.w ?? 700, o.f ?? BF, o.max) : (font(o.w ?? 700, o.s, o.f ?? BF), o.s); x.textAlign = o.al ?? 'left'; if (o.ol) { x.lineWidth = o.ow ?? s * .2; x.strokeStyle = o.ol; x.strokeText(t, X, Y); } x.fillStyle = o.c ?? INK; x.fillText(t, X, Y); return x.measureText(t).width; };
  const box = (X, Y, w, h, f) => { x.fillStyle = f; x.fillRect(X, Y, w, h); }, line = (X, Y, w, t = 3) => box(X, Y, w, t, INK);
  box(0, 0, W, H, PAPER); x.globalAlpha = .05; x.fillStyle = INK; for (let j = 0, k = 0; j < H; j += 9, k++) for (let i = k % 2 * 4.5; i < W; i += 9) { x.beginPath(); x.arc(i, j, 1.5, 0, 7); x.fill(); } x.globalAlpha = 1;
  // the photograph, cut on a slant
  const P = tall ? [0, 132, 1080, 650] : [150, 0, 800, 900]; x.save(); x.beginPath(); if (tall) { x.moveTo(0, 132); x.lineTo(W, 132); x.lineTo(W, 710); x.lineTo(0, 782); } else { x.moveTo(150, 0); x.lineTo(950, 0); x.lineTo(850, 900); x.lineTo(150, 900); } x.closePath(); x.clip(); x.drawImage(d.shot, ...P); const g = tall ? x.createLinearGradient(0, 440, 0, 782) : x.createLinearGradient(0, 540, 0, 900); g.addColorStop(0, 'rgba(12,18,32,0)'); g.addColorStop(1, 'rgba(12,18,32,.72)'); x.fillStyle = g; x.fillRect(...P); x.restore(); x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); tall ? (x.moveTo(-9, 783), x.lineTo(W + 9, 709)) : (x.moveTo(951, -9), x.lineTo(849, 909)); x.stroke();
  // masthead
  if (tall) { box(0, 0, W, 132, INK); tx('夭獸日報', 34, 102, { s:96, f:DF, w:400, c:'#fff' }); tx(d.date, W - 34, 58, { s:32, c:'#fff', al:'right' }); tx(d.place, W - 34, 104, { s:32, c:AMB, al:'right' }); }
  else { box(0, 0, 150, H, INK); [...'夭獸日報'].forEach((q, i) => tx(q, 75, 136 + i * 126, { s:116, f:DF, w:400, c:'#fff', al:'center' })); const D = d.date.split(' '); D.forEach((q, i) => tx(q, 75, 640 + i * 42, { s:30, c:'#fff', al:'center', max:132 })); d.place.split('・').forEach((q, i) => tx(q, 75, 640 + D.length * 42 + 16 + i * 42, { s:30, c:AMB, al:'center', max:132 })); }
  // headline over the photograph
  { const X = tall ? 34 : 184, mx = tall ? 940 : 640, Y = tall ? 660 : 776; x.save(); x.translate(X, Y); x.rotate(-.035); { // the display face has no clear numerals, so numbers are set in the score's own
    const seg = d.big.split(/(\d+)/).filter(Boolean), num = q => /\d/.test(q), wide = z => seg.reduce((a, q) => (font(num(q) ? 900 : 400, num(q) ? z * .98 : z, num(q) ? NF : DF), a + x.measureText(q).width + (num(q) ? z * .12 : 0)), 0); let z = tall ? 148 : 132; while (z > 60 && wide(z) > mx) z -= 4; for (const pass of [1, 0]) { let px = 0; for (const q of seg) { const k = num(q), g = k ? z * .06 : 0; px += g; px += tx(q, px, 0, { s:k ? z * .98 : z, f:k ? NF : DF, w:k ? 900 : 400, c:pass ? INK : '#fff', ol:pass ? INK : null, ow:22 }) + g; } } } const s = fit(d.sub, 0, 40, 900, BF, mx - 40), w = x.measureText(d.sub).width; box(0, 24, w + 36, s + 22, AMB); tx(d.sub, 18, 24 + s + 5, { s, w:900 }); x.restore(); }
  // the best player's name tag
  { const X = tall ? 34 : 184, Y = tall ? 166 : 34; font(900, 32); const w = x.measureText(d.tag).width + 32; box(X, Y, w, 50, col(d.team)); tx(d.tag, X + 16, Y + 37, { s:32, w:900, c:'#fff' }); tx(d.name, X, Y + 148, { s:104, f:DF, w:400, c:'#fff', ol:INK, ow:18 }); box(X, Y + 168, (font(900, 34), x.measureText(d.title).width + 30), 50, INK); tx(d.title, X + 15, Y + 205, { s:34, w:900, c:AMB }); }
  // score
  const X = tall ? 34 : 985, R = W - 34, w = R - X; let y = tall ? 790 : 26; const mid = X + w / 2;
  { const nw = w / 2 - 14, a = tx(d.names[0], X, y + 30, { s:34, w:900, c:RED, max:nw - 44 }), b = tx(d.names[1], R, y + 30, { s:34, w:900, c:BLUE, al:'right', max:nw - 44 }), k = d.won ? R - b - 40 : X + a + 8; box(k, y + 1, 34, 36, AMB); tx('勝', k + 17, y + 30, { s:28, w:900, al:'center' });
    const Y = y + 132; tx(d.score[0], mid - 40, Y, { s:118, f:NF, w:900, c:RED, al:'right' }); tx(d.score[1], mid + 40, Y, { s:118, f:NF, w:900, c:BLUE }); tx(':', mid, Y - 11, { s:88, f:NF, w:900, al:'center' }); y += 150; }
  // how the match went: up = the left team ahead
  line(X, y, w, 4); if (d.pts.length) { const h = tall ? 84 : 110, n = d.pts.length, D = d.pts.map(p => p.s[0] - p.s[1]), up = Math.max(1, ...D), dn = Math.max(1, ...D.map(v => -v)), x0 = X + 142, ww = R - x0, k = (h - 10) / Math.max(4, up + dn), cy = y + 14 + up / (up + dn) * (h - 10), px = i => x0 + ww * i / n, area = (s, f) => { x.save(); x.beginPath(); x.rect(x0, s > 0 ? y : cy, ww, s > 0 ? cy - y : h); x.clip(); x.fillStyle = f; x.beginPath(); x.moveTo(x0, cy); D.forEach((v, i) => x.lineTo(px(i + 1), cy - v * k)); x.lineTo(px(n), cy); x.fill(); x.restore(); };
    area(1, RED); area(-1, BLUE); box(x0, cy - 1.5, ww, 3, INK); tx('誰領先', X, y + h / 2 + 2, { s:30, w:900 }); tx('一路到底', X, y + h / 2 + 38, { s:26, c:DIM }); y += h + 26; line(X, y, w, 4); }
  // the hero's numbers
  y += 6; { const F = d.facts.slice(0, 4), k = Math.max(1, F.length), cw = w / k; F.forEach(([n, v], i) => { const cx = X + cw * (i + .5); tx(v, cx, y + 92, { s:100, f:NF, w:900, al:'center', c:i ? INK : col(d.team) }); tx(n, cx, y + 130, { s:31, w:700, al:'center', c:DIM, max:cw - 8 }); }); if (!F.length) tx(d.quote, mid, y + 80, { s:34, w:900, al:'center', max:w }); y += 148; }
  // everybody's points
  line(X, y, w, 4); y += 8; { const n = Math.max(...d.lists.map(l => l.length)), top = y, two = tall ? n > 3 : n > 4, rows = two ? Math.ceil(n / 2) : n, lh = two ? 44 : tall ? 46 : n > 3 ? 42 : 48, half = w / 2 - 22; d.lists.forEach((l, t) => l.forEach(([nm, v, me], i) => { const cw = two ? half / 2 - 8 : half, cx = X + t * (half + 44) + (two ? i % 2 * (cw + 16) : 0), cy = top + (two ? i / 2 | 0 : i) * lh; if (me) box(cx - 6, cy + 4, cw + 12, lh - 4, AMB); tx(nm, cx + 4, cy + 36, { s:31, w:me ? 900 : 700, max:cw - 54 }); tx(v, cx + cw - 4, cy + 37, { s:36, f:NF, w:900, al:'right', c:col(t) }); })); box(mid - 1.5, top + 6, 3, rows * lh - 4, INK); y = top + rows * lh + 8; }
  line(X, y, w, 4); const foot = H - 30, room = foot - 44 - y, k = Math.max(0, Math.min(d.notes.length, Math.floor((room + 6) / 44))); d.notes.slice(0, k).forEach((q, i) => { box(X, y + 20 + i * 44, 14, 24, AMB); tx(q, X + 28, y + 43 + i * 44, { s:31, w:700, max:w - 30 }); });
  { const q = '一起來打：', s1 = 28, k = tx(q, X, foot, { s:s1, w:900 }); tx(d.url, X + k + 4, foot, { s:28, w:700, c:DIM, max:w - k - 8 }); } return c;
}
