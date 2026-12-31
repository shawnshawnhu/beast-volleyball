// What the coach says at a time-out: he has been counting. Keeps a tally per side and turns the worst number into one piece of advice.
const blank = () => ({ rec:[0, 0, 0, 0], spk:[0, 0, 0, 0], set:[0, 0, 0, 0], early:{ receive:0, spike:0, set:0 }, late:{ receive:0, spike:0, set:0 }, srvLost:0, spkLost:0, kills:0, aces:0, blocks:0, idle:0, auto:0, faced:0, jumps:0, zones:{ up:0, down:0, front:0 }, dug:{ up:0, down:0, front:0 }, to:{}, acedBy:0, perfect:0, n:0 });
const KEY = { receive:'rec', spike:'spk', set:'set' }, ZN = { up:'上半邊', down:'下半邊', front:'網前' };
const zone = b => { const T = b.T ?? 0, A = b.a ?? [0, 0], x = b.p0[0] + b.v[0] * T - .5 * A[0] * T * T, z = b.p0[2] + b.v[2] * T - .5 * A[1] * T * T; return Math.abs(x) < 3.6 ? 'front' : z < 0 ? 'up' : 'down'; };
const sum = a => a.reduce((x, y) => x + y, 0), nm = p => p.def.name;
export class Mentor {
  constructor() { this.all = [blank(), blank()]; this.now = [blank(), blank()]; this.sp = null; }
  add(t, f) { f(this.all[t]); f(this.now[t]); }
  see(m, e, d) {
    if (e === 'timing') { const k = KEY[m.act]; if (k && m.human[d.team]) this.add(d.team, S => { S[k][d.g]++; S.n++; if (d.g === 3) S.perfect++; if (d.g < 2) S[d.early ? 'early' : 'late'][m.act]++; }); }
    else if (e === 'dive') { if (d.auto) this.add(d.team, S => S.auto++); }
    else if (e === 'jump') { if (d && m.state === 'play' && m.ball.toTeam !== d.team) this.add(d.team, S => S.jumps++); }
    else if (e === 'hit') { const t = d.b.team, o = 1 - t;
      if (d.act === 'spike' || d.act === 'tip') { const s = this.sp = { t, z:zone(d.b) }; this.add(t, S => S.zones[s.z]++); this.add(o, S => S.faced++); }
      else if (d.act === 'set') { if (d.to) this.add(t, S => S.to[d.to.i] = (S.to[d.to.i] ?? 0) + 1); }
      else if (d.act === 'receive') { const s = this.sp; if (s && s.t !== t) this.add(s.t, S => S.dug[s.z]++); this.sp = null; }
      else if (d.act === 'block') this.add(t, S => S.blocks++); }
    else if (e === 'point') { const t = d.team, l = 1 - t, b = m.ball; this.sp = null;
      if (d.why === 'ace') { this.add(t, S => S.aces++); this.add(l, S => S.acedBy++); } if (d.why === 'spike' || d.why === 'tip') this.add(t, S => S.kills++);
      if (d.why === 'slow' || (d.why === 'outs' || d.why === 'net' || d.why === 'drop' && b.netted) && b.team === l) this.add(l, S => { if (d.why === 'slow' || b.kind === 'serve' || b.netted && m.rally <= 1) S.srvLost++; else if (b.kind === 'spike' || b.netted) S.spkLost++; });
      for (const q of [0, 1]) this.add(q, S => S.idle = m.gauge[q] >= 100 ? S.idle + 1 : 0); } }
  // one thing that went well, one or two things to change; the biggest problem first
  say(m, t, touch = true) {
    const S = this.now[t].n >= 5 ? this.now[t] : this.all[t], P = m.P[t], O = m.P[1 - t], lost = m.score[1 - t], bad = [], good = [], K = touch ? { hit:'「擊球」', jump:'「跳」', ult:'「必殺」' } : { hit:' J', jump:' K', ult:' L' };
    const tim = (k, w, early, late) => { const a = S[KEY[k]], n = sum(a), f = a[0] + a[1]; if (n >= 3 && f / n >= .45) { const e = S.early[k] > S.late[k]; bad.push([f / n * 2 + f * .22, `${w} ${n} 次有 ${f} 次沒抓準，大多按太${e ? '早' : '晚'}。${e ? early : late}`]); } else if (n >= 4 && (a[2] + a[3]) / n >= .7) good.push([1 + a[3] * .4, `${w}時機抓得準，${n} 次有 ${a[2] + a[3]} 次到位`]); };
    tim('receive', '接球', '等光圈縮到底、變金色再按', '球一過網就準備，別等到眼前'); tim('spike', '扣球', '球還在上面別急，等光圈疊起來', '光圈一疊上去就按'); tim('set', '舉球', '舉球不用趕，等光圈變金色', '光圈快縮完就要按了');
    if (S.srvLost >= 2) bad.push([1.3 + S.srvLost * .4, `發球失誤送了 ${S.srvLost} 分。先改上手發球，落點放中間，穩穩過網`]);
    if (S.spkLost >= 2) bad.push([1.2 + S.spkLost * .4, `扣球失誤丟了 ${S.spkLost} 分。落點別貼邊線，往場內收一點`]);
    { const Z = Object.entries(S.zones).sort((a, b) => b[1] - a[1])[0], tot = sum(Object.values(S.zones)); if (tot >= 4 && Z[1] / tot >= .65 && S.dug[Z[0]] >= 2) bad.push([1.5 + S.dug[Z[0]] * .25, `扣 ${tot} 次有 ${Z[1]} 次打${ZN[Z[0]]}，被接起 ${S.dug[Z[0]]} 次。換打${ZN[Z[0] === 'down' ? 'up' : 'down']}`]); }
    if (S.faced >= 4 && S.jumps === 0) bad.push([1.7, `對手扣了 ${S.faced} 次，我們都沒跳起來攔。看牠起跳就按${K.jump}`]);
    if (S.idle >= 2) bad.push([1.4 + S.idle * .3, `能量滿了還留著。按${K.ult}，下一顆扣球就會放`]);
    if (S.auto >= 4) bad.push([.8 + Math.min(S.auto, 10) * .1, `有 ${S.auto} 球是選手自己撲的。遠的球早點按${K.hit}，救得更好`]);
    if (S.acedBy >= 2) bad.push([1.2 + S.acedBy * .3, `被發球直接得分 ${S.acedBy} 次。防守換「後面接」，站後面一點`]);
    { const h = O.slice().sort((a, b) => b.pts - a.pts)[0]; if (h && h.pts >= 3 && lost >= 4 && h.pts / lost >= .4) bad.push([1.1 + h.pts * .2, `${nm(h)}自己就拿了 ${h.pts} 分。防守選「盯死」牠`]); }
    { const F = Object.entries(S.to).sort((a, b) => b[1] - a[1]), ft = sum(F.map(f => f[1])); if (m.n > 2 && ft >= 5 && F[0][1] / ft >= .75) { const x = P.filter(p => p.i !== +F[0][0] && p.s[0] >= 6).sort((a, b) => b.s[0] - a.s[0])[0]; if (x) bad.push([1 + (m.marks(1 - t, +F[0][0]) ? 1.2 : 0), `球幾乎都給${nm(P[F[0][0]])}，對手猜得到。分幾球給${nm(x)}`]); } }
    { const w = P.slice().sort((a, b) => a.sta - b.sta)[0]; if (w.sta < 45) bad.push([1, `${nm(w)}體力剩 ${w.sta | 0}%，先少給牠扣`]); }
    if (S.aces) good.push([2 + S.aces, `發球直接得 ${S.aces} 分，繼續這樣發`]); if (S.blocks) good.push([1.8 + S.blocks, `攔網攔下 ${S.blocks} 球，起跳時機很好`]); if (S.kills >= 3) good.push([1.5 + S.kills * .3, `扣球拿了 ${S.kills} 分，火力有出來`]); if (S.perfect >= 5) good.push([1.4 + S.perfect * .12, `打出 ${S.perfect} 次完美，手感正好`]);
    const by = (a, b) => b[0] - a[0]; bad.sort(by); good.sort(by); return { good:good[0]?.[1] ?? null, bad:bad.slice(0, 2).map(b => b[1]) }; }
  turn() { this.now = [blank(), blank()]; } // after a time-out he starts counting again
}
