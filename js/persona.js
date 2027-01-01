// Personality layer: height, stance, wearable props and voice lines.
import * as THREE from 'three';
// id | scale | stance | props | title | select line | skill line | win line
const T = `
tiger|1.12|fierce|band:#d42a2f,scar|咆哮的紅色砲台|「擋我的，連手一起打飛！」|給我──炸開！|哼，還沒打夠！
rabbit|.92|hyper|bow:#ff5d86|停不下來的彈簧|「跳！再跳！還要更高！」|月亮，借我踩一下！|耶──！再來一局！
bear|1.22|proud|chain,wrist:#3f7bff|玉山守門神|「過得去，算你厲害。」|此山，不通！|山，不會動。
lcat|.86|sneak|bandaid,band:#2a2118|淺山裡的影子|「噓……球落地的聲音，我不喜歡。」|夜晚是我的主場。|這個結局，我早就看到了。
fox|1.02|sly|mask,scarf:#ff4b2b|笑裡藏球|「猜猜看，哪一顆是真的？」|三選一，祝你好運～|贏了喔，這次沒騙你～
magpie|1.0|cool|goggles:#2f7dff|高空的藍色風暴|「抬頭。風要來了。」|長空──捲起來！|風停了。
deer|1.08|elegant|flower|森林的指揮家|「請站好，球會自己找到你。」|聽見了嗎？森林的鼓聲。|多謝各位的合作。
pango|.92|shy|helmet:#35b8a4|滾動的銅牆|「我、我會接住的……！」|捲起來就不怕了！|我、我們贏了……真的嗎？
monkey|.94|goofy|cap:#f0483e|全場最吵的一個|「嘿嘿嘿，你的氣勢借我玩一下！」|摸到了摸到了！|吱哈哈！勝利歸我保管！
ele|1.34|proud|wrist:#7a5cd6,headdress|會走路的地震|「地板要是破了，記我帳上。」|大地，給我抖！|承讓。地板也辛苦了。
lion|1.16|king|crown,cape:#a81e26|球場上的王|「跪下，或是接球。」|聽我號令！|這是理所當然的結果。
panda|1.18|lazy|bamboo|吃飽就無敵|「等我吃完這根。」|竹子，長出來。|可以吃點心了嗎？
redpanda|.84|hyper|scarf:#4fae5a|舉手投降式威嚇|「我、我很兇喔！看我舉手！」|落葉比你眼睛還快！|贏了！有沒有很兇？有吧！
wolf|1.1|cool|chain,scar|月下獨行|「我一個人就夠了。」|把月亮咬碎。|……走了。
shiba|.92|hyper|band:#ffffff,scarf:#e23b3b|熱血到冒煙|「前輩！請全部交給我！汪！」|這球我一定撿得到！|前輩！我們贏了！
cat|.98|lazy|fish|球場上的午睡王|「好啦好啦，傳就傳。」|隨便啦，反正會得分。|可以回去睡了吧。
siam|1.0|elegant|bow:#58b7e6,monocle|高傲的藍寶石|「別用那種手碰我的球。」|安靜。|無聊的對手。
cheetah|1.06|cool|visor:#ffb02e|眨眼就結束|「你剛剛是不是眨眼了？」|零。|比賽結束了。你才剛起跑。
cloud|1.04|sneak|scarf:#6f7f96,scar|傳說中還活著|「他們說我不存在。」|起霧了。|贏的是我們。誰打的？秘密。
raccoon|.9|sly|cap:#3a3d49,mask|手腳不乾淨|「你的東西，掉了喔。」|這個，我洗一洗還你。|謝謝招待～
otter|.88|goofy|goggles:#25b0c8|水上派對咖|「來滑一下！衝啊～！」|呀呼──地板是水！|下次去海邊打！
squirrel|.8|hyper|goggles:#c9682e|過動小飛俠|「快快快快快快快！」|最高的樹枝是我的！|贏了贏了贏了！我的松果呢！
hamster|.74|hyper|band:#ff8fb0|臉頰裡有軍火庫|「嗚嗚嗚（嘴巴滿的）！」|（吐出三顆瓜子）衝！|嗚嗚嗚嗚！（開心）
koala|.94|lazy|leafmouth|掛在網上的睡神|「Zzz……嗯？換我了？」|大家一起睡吧……|贏了……可以睡了……Zzz……
kanga|1.18|fierce|gloves:#d42a2f,band:#ffffff|拳擊場走錯棚|「三回合，直接讓你躺下！」|右直拳──！|讀秒結束！我們贏！
boar|1.1|fierce|bandaid,chain|煞車是什麼|「前面有牆？那就撞過去！」|直走！直走！直走！|一路衝到終點！贏了！
buffalo|1.26|proud|ring,band:#5f7f9a|沉默的田中巨塔|「哞……」|下田了。|哞！（全隊舉起來）
serow|1.04|cool|scarf:#4a9d5e|懸崖上的瑜伽士|「站在這裡，風景不錯。」|路，到此為止。|太平地了，不習慣。
sheep|.96|shy|bow:#7ac7ea|軟綿綿的魔王|「數到三，你就會睡著喔。」|一隻羊……兩隻羊……|晚安～
horse|1.2|king|cape:#1d1d22,wrist:#d9a441|日行千里的自戀狂|「看到我的瀏海了嗎？」|千里之外，已得分。|今天也很帥。
zebra|1.06|goofy|visor:#e8e8f0|黑白講的藝術家|「我是白底黑紋，還是黑底白紋？」|看久了會暈喔。|答案是：贏。
giraffe|1.3|elegant|bow:#a35c26|雲上來信|「下面的各位，午安。」|這裡空氣很好。|獎盃放很高？我來拿。
rhino|1.26|fierce|scar,wrist:#7d95b8|活體破城槌|「盾牌？再多疊幾面。」|破！|牆，拆完了。
hippo|1.2|goofy|flower|張嘴就是黑洞|「啊──（把球吃掉）」|開動了！|贏了！開飯！
gorilla|1.24|proud|chain,band:#d8453a|捶胸領隊|「聽我的心跳！咚！咚！咚！」|全部人，吼起來！|咚！咚！我們！贏！
sloth|.96|lazy|leafmouth|慢到你先放棄|「我………在………跑………了………」|大……家……慢……慢……來……|贏……………了……
polar|1.32|cool|scarf:#2d8fd6|來自零下四十度|「這裡太熱了，我來降溫。」|凍住。|冷靜一點了嗎？
penguin|.86|proud|bow:#1b1b20|西裝筆挺的砲彈|「本紳士從不讓球落地。」|失禮了，滑一下。|承讓了，各位。
owl|.94|elegant|monocle,scarf:#5a4128|看穿一切的教授|「你三秒後會往左跳。」|答案我早就寫好了。|證明完畢。
eagle|1.1|fierce|goggles:#f5b51e,cape:#2c2018|天空的主人|「地上的，抬頭看清楚。」|鎖定。俯衝！|天空很小，容不下兩個。
parrot|.94|goofy|headphones:#2456d8|嘴巴比球快|「觸網！觸網！啊騙你的～」|啦啦啦啦啦啦啦！|贏了贏了贏了贏了！
rooster|1.04|king|scarf:#ffd23c|自帶日出特效|「我不叫，太陽不敢出來。」|咕──咕咕──！|天亮了，散場。
toucan|.94|goofy|lei|熱帶度假仔|「打完去喝椰子水啊！」|香蕉彎刀～！|贏啦！走，去海邊！
frog|.9|hyper|leafhat|雨天限定的火箭|「呱！地板太低了！」|呱呱呱──起飛！|呱！呱！我們贏了！
croc|1.16|sly|shades,chain|假裝是木頭|「我沒有在看你喔。真的。」|等──現在！|上鉤的，是你們整隊。
turtle|.98|zen|beard|活了三個時代|「年輕人，急什麼。」|回去吧。|老夫連汗都沒流。
shark|1.18|fierce|shades,scar|聞到得分的味道|「嗯……有人慌了。」|潛下去了。|這片海，是我們的了。
alpaca|1.08|goofy|bow:#f08bb0,shades|時尚圈的狠角色|「再看，我就吐你。」|呸──！|贏的這一刻，快拍！
hedge|.8|shy|bandaid,headphones:#7a5cd6|不要碰我|「離、離我一公尺遠！」|都說了不要靠近！|贏、贏了……抱歉，會痛嗎？
capy|1.02|zen|orange,towel|萬物之友|「都好，都好。」|一起泡吧。|贏了也好，輸了也好。
`;
export const PERSONA = Object.fromEntries(T.trim().split('\n').map(l => { const [id, sc, st, pr, title, sel, sk, win] = l.split('|'); return [id, { scale:+sc, stance:st, props:pr.split(','), title, sel, sk, win }]; }));

const M = (c, r = .6, m = 0, o = {}) => new THREE.MeshPhysicalMaterial({ color:c, roughness:r, metalness:m, ...o });
const mesh = (g, m, p, r, s) => { const x = new THREE.Mesh(g, m); if (p) x.position.set(...p); if (r) x.rotation.set(...r); if (s) x.scale.set(...s); x.castShadow = true; return x; };
const tube = (pts, r, m, closed) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), !!closed), 40, r, 10, !!closed), m);
const leaf = (l, w, c) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(w, l * .45, 0, l); s.quadraticCurveTo(-w, l * .45, 0, 0); return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth:.006, bevelEnabled:true, bevelSize:.004, bevelThickness:.003, bevelSegments:2 }), M(c, .5)); };
// A headband that follows the actual skull: radius per angle is read from the sculpted head (ears ignored).
const prof = {};
function skull(id, geo, meta, y0, w, tilt) {
  const key = id + y0 + w; if (prof[key]) return prof[key]; const NA = 64, NY = 5, R = meta.R, P = geo.attributes.position, S = geo.attributes.skinIndex, [cx, cy, cz] = meta.hc, rr = Array.from({ length:NY }, () => new Float32Array(NA));
  for (let i = 0; i < P.count; i++) { const b = S.getX(i); if (b !== 2) continue; const x = (P.getX(i) - cx) / R, y = (P.getY(i) - cy) / R, z = (P.getZ(i) - cz) / R, a = Math.atan2(x, z), d = Math.hypot(x, z), k = ((a / 6.2832 + 1) % 1) * NA, yy = y - y0 - tilt * Math.cos(a); for (let j = 0; j < NY; j++) { const h = (j / (NY - 1) - .5) * w; if (Math.abs(yy - h) > .07) continue; for (const q of [Math.floor(k), Math.ceil(k)]) { const m = q % NA; if (d < 1.15 && d > rr[j][m]) rr[j][m] = d; } } }
  for (const r of rr) { for (let n = 0; n < NA; n++) if (!r[n]) { let s = 0, c = 0; for (let o = 1; o < 14; o++) for (const q of [n - o, n + o]) { const v = r[(q + NA) % NA]; if (v) { s += v / o; c += 1 / o; } } r[n] = c ? s / c : .85; } for (let it = 0; it < 4; it++) { const c = r.slice(); for (let n = 0; n < NA; n++) r[n] = Math.max(c[n] * .6 + .4 * (c[(n + 1) % NA] + c[(n + NA - 1) % NA]) / 2, (c[(n + 1) % NA] + c[(n + NA - 1) % NA]) / 2 * .985); } }
  const v = [], ix = []; for (let j = 0; j < NY; j++) for (let n = 0; n <= NA; n++) { const a = n / NA * 6.2832, r = rr[j][n % NA] + .055; v.push(Math.sin(a) * r, y0 + tilt * Math.cos(a) + (j / (NY - 1) - .5) * w, Math.cos(a) * r); if (j < NY - 1 && n < NA) { const p = j * (NA + 1) + n; ix.push(p, p + 1, p + NA + 1, p + 1, p + NA + 2, p + NA + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const edge = j => Array.from({ length:NA }, (_, n) => { const o = (j * (NA + 1) + n) * 3; return new THREE.Vector3(v[o], v[o+1], v[o+2]); }); return prof[key] = { g, lo:edge(0), hi:edge(NY - 1), back:v[(2 * (NA + 1) + NA / 2) * 3 + 2] };
}
// Props sit in head space scaled by the skull radius, so one design fits every animal.
const SIMPLE = new Set(['scar','bandaid','beard','bamboo','leafmouth','fish','ring','orange','monocle','shades','flower','crown']), HEADWEAR = new Set(['band','crown','cap','helmet','goggles','visor','leafhat','headdress','headphones']);
export function dress(a, meta, gear = {}, gcol = '#e02f38') {
  a.gearObj?.forEach(o => { o.removeFromParent(); o.traverse(q => { q.geometry?.dispose(); q.material?.dispose(); }); }); a.gearObj = [];
  const p = PERSONA[a.id], hb = a.bones.head, cb = a.bones.chest, R = meta.R, hj = meta.j.head, cj = meta.j.chest, H = new THREE.Group(), C = new THREE.Group(); a.swing = [];
  H.position.set(meta.hc[0] - hj[0], meta.hc[1] - hj[1], meta.hc[2] - hj[2]); H.scale.setScalar(R); hb.add(H); cb.add(C); a.gearObj.push(H, C);
  const ny = meta.dim[3] - cj[1], sx = meta.dim[0], bulk = meta.dim[4], [ex, ey, ez] = meta.eye, E = [ex / R, (ey - meta.hc[1]) / R, (ez - meta.hc[2]) / R], er = meta.eye[6] / R;
  const wing = (w, h, c, x) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(x * w * .5, h, x * w, h, x * w, h * .1); s.bezierCurveTo(x * w, -h, x * w * .5, -h * .7, 0, 0); return mesh(new THREE.ExtrudeGeometry(s, { depth:.06, bevelEnabled:true, bevelSize:.04, bevelThickness:.04, bevelSegments:3 }), M(c, .7, 0, { sheen:.4 })); };
  const F = {
    wide(c) { F.band(c, .46); },
    band(c, w = .2) { const top = E[1] > .3; if (!top) { const y0 = w > .3 ? Math.max(.62, E[1] + er + .3) : Math.max(.5, E[1] + er + .17), sk = skull(a.id, a.furGeo, meta, y0, w, .1), m = M(c, .85, 0, { sheen:.4, side:2 }), b = mesh(sk.g.clone(), m); H.add(b); for (const e of [sk.lo, sk.hi]) H.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(e, true), 96, .016, 6, true), M('#ffffff', .7))); if (w < .3) for (const s of [1, -1]) { const g = new THREE.Group(); g.position.set(s * .05, y0 - .1, sk.back - .02); g.add(mesh(new THREE.BoxGeometry(.14, .74, .022), m, [0, -.37, 0])); g.rotation.set(.75, 0, s * .28); H.add(g); a.swing.push([g, .75, s]); } return; } const m = M(c, .85, 0, { sheen:.4 }), g0 = new THREE.CylinderGeometry(w > .3 ? .93 : 1.0, 1.045, w, 56, 4, true), b = mesh(g0, m); b.material.side = 2; b.position.set(0, w > .3 ? .6 : .52, -.02); b.scale.set(.95, 1, .92); b.rotation.x = top ? -.95 : -.16; if (top) b.position.set(0, .34, -.3); H.add(b); for (const y of [-w / 2 + .015, w / 2 - .015]) { const r = (w > .3 ? (y > 0 ? .935 : 1.04) : 1.03) + .004, h = mesh(new THREE.TorusGeometry(r, .014, 8, 56), M('#ffffff', .7), [0, y, 0], [1.57, 0, 0]); b.add(h); }
      b.add(mesh(new THREE.SphereGeometry(.13, 16, 12), m, [0, 0, -1.03])); for (const s of [1, -1]) { const g = new THREE.Group(); g.position.set(s * .05, 0, -1.05); const t = mesh(new THREE.BoxGeometry(.15, .8, .025, 1, 6, 1), m, [0, -.4, 0]); const q = t.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) - .1 * Math.sin((q.getY(i) + .4) * 4)); t.geometry.computeVertexNormals(); g.add(t); g.rotation.set(.75, 0, s * .28); b.add(g); a.swing.push([g, .75, s]); if (w > .3) g.visible = false; } },
    scar() { const m = M('#c9786f', .6), y = E[1]; H.add(tube([[-E[0] - .06, y + .52, E[2] - .06], [-E[0] + .0, y + .3, E[2] + .05]], .03, m), tube([[-E[0] + .03, y - er - .1, E[2] + .02], [-E[0] + .1, y - .52, E[2] + .0]], .03, m)); },
    bandaid() { const g = new THREE.Group(); g.add(mesh(new THREE.CapsuleGeometry(.075, .24, 6, 12), M('#f3c79a', .8), null, [0, 0, 1.2], [1, 1, .35]), mesh(new THREE.BoxGeometry(.11, .11, .06), M('#e2a872', .8), [0, 0, .012], [0, 0, 1.2])); g.position.set(-.66, -.2, .74); g.lookAt(-3, -.6, 3.4); H.add(g); },
    bow(c) { const g = new THREE.Group(); g.add(wing(.42, .32, c, 1), wing(.42, .32, c, -1), mesh(new THREE.SphereGeometry(.1, 16, 12), M(c, .6), [0, 0, .04])); g.position.set(0, -1.02, .62); if (['rabbit','siam','sheep','alpaca'].includes(a.id)) { g.position.set(.42, .86, .42); g.rotation.set(-.3, .3, -.3); g.scale.setScalar(1.1); } H.add(g); },
    chain() { const m = M('#ffc83a', .22, 1), g = new THREE.Group(), w = .115 * bulk + .05; for (let i = 0; i < 26; i++) { const t = (i / 25 - .5) * Math.PI * 1.25, x = Math.sin(t) * w, z = Math.cos(t) * w * .62 + .02, y = -.06 * Math.cos(t) ** 2 * 2.2; g.add(mesh(new THREE.TorusGeometry(.017, .006, 8, 14), m, [x, y, z + .05 * bulk], [i % 2 * 1.57, t, 0])); } g.add(mesh(new THREE.CylinderGeometry(.045, .045, .014, 32), m, [0, -.17, w * .62 + .085 * bulk], [1.45, 0, 0])); g.position.set(0, ny - .015, .015); C.add(g); },
    wrist(c) { for (const s of ['L','R']) { const b = a.bones['ha' + s]; const q = new THREE.Group(); b.add(q); a.gearObj.push(q); q.add(mesh(new THREE.CylinderGeometry(.058 * (a.limb ?? 1), .062 * (a.limb ?? 1), .085, 24), M(c, .85), [s === 'L' ? -.055 : .055, 0, 0], [0, 0, 1.57])); } },
    gloves(c) { for (const s of ['L','R']) { const k = s === 'L' ? 1 : -1, b = new THREE.Group(); a.bones['ha' + s].add(b); a.gearObj.push(b); b.add(mesh(new THREE.SphereGeometry(.185, 28, 20), M(c, .3, 0, { clearcoat:.8 }), [k * .15, 0, .01], null, [1.15, .82, .95]), mesh(new THREE.SphereGeometry(.075, 16, 12), M(c, .3, 0, { clearcoat:.8 }), [k * .1, .02, .16], null, [1.3, 1, 1]), mesh(new THREE.CylinderGeometry(.07, .075, .08, 24), M('#fff', .7), [-k * .02, 0, 0], [0, 0, 1.57])); } },
    mask() { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-.5, .1); s.lineTo(-.42, .72); s.lineTo(-.16, .42); s.lineTo(.16, .42); s.lineTo(.42, .72); s.lineTo(.5, .1); s.quadraticCurveTo(.36, -.36, 0, -.52); s.quadraticCurveTo(-.36, -.36, -.5, .1); g.add(mesh(new THREE.ExtrudeGeometry(s, { depth:.05, bevelEnabled:true, bevelSize:.03, bevelThickness:.03, bevelSegments:3 }), M('#fffaf0', .35, 0, { clearcoat:.6 }))); for (const k of [1, -1]) { g.add(mesh(new THREE.SphereGeometry(.1, 12, 8), M('#c9252b', .4), [k * .22, .08, .07], [0, 0, k * .5], [1.4, .35, .3]), mesh(new THREE.ConeGeometry(.07, .22, 3), M('#c9252b', .4), [k * .37, .5, .07], [0, 0, 0], [1, 1, .3])); } g.add(mesh(new THREE.SphereGeometry(.05, 10, 8), M('#c9252b', .4), [0, -.34, .08])); g.position.set(-.86, .42, .12); g.rotation.set(-.1, -1.15, .35); g.scale.setScalar(.82); H.add(g); },
    scarf(c) { const m = M(c, .9, 0, { sheen:.6 }), w = .1 * bulk + .062, t = mesh(new THREE.TorusGeometry(w, .042, 14, 36), m, [0, ny - .01, .005], [1.45, 0, 0], [1, .95, 1.25]); C.add(t); for (const s of [0, 1]) { const g = new THREE.Group(), L = .34 - .06 * s, b = mesh(new THREE.BoxGeometry(.085, L, .018, 1, 8, 1), m, [0, -L / 2, 0]); g.add(b); g.position.set(.05 - .1 * s, ny, -w - .01); g.rotation.set(.9, 0, .25 - .5 * s); C.add(g); a.swing.push([g, .9, s ? 1 : -1, 1.6]); } },
    goggles(c) { const g = new THREE.Group(), st = mesh(new THREE.CylinderGeometry(1.0, 1.02, .16, 48, 1, true), M('#23262e', .8, 0, { side:2 }), null, null, [.95, 1, .93]); g.add(st); for (const s of [1, -1]) g.add(mesh(new THREE.TorusGeometry(.24, .055, 12, 32), M('#2b2f38', .4), [s * .28, .03, .92], [0, s * .25, 0]), mesh(new THREE.SphereGeometry(.23, 24, 12), M(c, .08, .3, { clearcoat:1, emissive:c, emissiveIntensity:.15 }), [s * .28, .03, .91], [0, s * .25, 0], [1, 1, .35])); g.position.set(0, .56, 0); g.rotation.x = -.42; H.add(g); },
    flower() { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283; g.add(mesh(new THREE.SphereGeometry(.13, 16, 12), M('#ff8fb3', .6), [Math.cos(t) * .15, Math.sin(t) * .15, 0], [0, 0, t], [1.15, .72, .4])); } g.add(mesh(new THREE.SphereGeometry(.085, 16, 12), M('#ffd23c', .6), [0, 0, .05])); const l = leaf(.4, .16, '#4fae5a'); l.position.set(.12, -.08, -.05); l.rotation.z = -1.2; g.add(l); g.position.set(-.62, .66, .42); g.lookAt(-2.4, 2.6, 3); g.scale.setScalar(1.15); H.add(g); },
    helmet(c) { const h = mesh(new THREE.SphereGeometry(1.06, 40, 20, 0, 6.2832, 0, 1.25), M(c, .3, 0, { clearcoat:.8, side:2 }), [0, .06, -.06], [-.25, 0, 0], [.93, .98, .98]); H.add(h); h.add(mesh(new THREE.TorusGeometry(1.01, .05, 10, 48), M('#23262e', .7), [0, .33, 0], [1.57, 0, 0])); for (const k of [-.3, 0, .3]) h.add(mesh(new THREE.CapsuleGeometry(.05, .9, 4, 10), M('#ffffff', .4), [k, .98 - Math.abs(k) * .3, .02], [1.57, 0, 0], [1, 1, .6])); },
    cap(c) { const g = new THREE.Group(), m = M(c, .8); g.add(mesh(new THREE.SphereGeometry(.98, 36, 18, 0, 6.2832, 0, 1.5), m, null, null, [1, .72, 1]), mesh(new THREE.CylinderGeometry(.62, .62, .05, 32, 1, false, -1.35, 2.7), m, [0, .03, -.72], [-.12, Math.PI, 0], [1.05, 1, 1]), mesh(new THREE.SphereGeometry(.08, 12, 10), m, [0, .71, 0])); g.position.set(0, .4, -.06); g.rotation.set(-.12, .3, .1); H.add(g); },
    headdress() { const g = new THREE.Group(); for (let i = 0; i < 5; i++) g.add(mesh(new THREE.OctahedronGeometry(.13 + .06 * (i === 2)), M(i === 2 ? '#e0344a' : '#7a5cd6', .15, .2, { clearcoat:1 }), [(i - 2) * .3, .86 - .09 * (i - 2) ** 2, .62 - .06 * (i - 2) ** 2], null, [1, 1.3, .5])); g.add(tube([[-.8, .5, .36], [-.36, .8, .6], [0, .9, .62], [.36, .8, .6], [.8, .5, .36]], .045, M('#ffc83a', .25, 1))); H.add(g); },
    crown() { const g = new THREE.Group(), m = M('#ffc83a', .2, 1, { side:2 }), s = []; g.add(mesh(new THREE.CylinderGeometry(.46, .42, .2, 40, 1, true), m), mesh(new THREE.TorusGeometry(.43, .035, 10, 40), m, [0, -.1, 0], [1.57, 0, 0])); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283; g.add(mesh(new THREE.ConeGeometry(.14, .34, 4), m, [Math.cos(t) * .45, .24, Math.sin(t) * .45], [0, -t, 0], [.4, 1, 1]), mesh(new THREE.SphereGeometry(.055, 14, 10), M(i % 2 ? '#e0344a' : '#3f7bff', .1, 0, { clearcoat:1 }), [Math.cos(t) * .46, .43, Math.sin(t) * .46])); } g.position.set(.1, 1.12, .16); g.rotation.set(.08, 0, -.16); g.scale.setScalar(1.15); H.add(g); },
    cape(c) { const w = sx * 2.5, L = .82, g = new THREE.PlaneGeometry(w, L, 14, 14), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const v = .5 - q.getY(i) / L, x = q.getX(i); q.setX(i, x * (.72 + .55 * v)); q.setZ(i, -.03 * Math.cos(x * 26) * v - .5 * x * x); } g.computeVertexNormals(); const k = new THREE.Group(), me = mesh(g, M(c, .8, 0, { side:2, sheen:.7 }), [0, -L / 2, 0]); k.add(me); k.position.set(0, ny - .02, -.135 * bulk - .035); C.add(k, mesh(new THREE.TorusGeometry(.1 * bulk + .05, .032, 12, 36), M('#fff6e0', .95), [0, ny - .015, 0], [1.5, 0, 0], [1.15, 1.05, 1.2])); a.swing.push([k, .12, 0, 1.2]); },
    bamboo() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.05, .05, .9, 14), M('#7cc05a', .5))); for (const y of [-.22, .08, .36]) g.add(mesh(new THREE.TorusGeometry(.052, .014, 8, 18), M('#4a8a34', .5), [0, y, 0], [1.57, 0, 0])); for (const r of [.5, -.4]) { const l = leaf(.36, .12, '#5aa83e'); l.position.set(0, .4, 0); l.rotation.z = r; g.add(l); } g.position.set(.38, -.5, 1.05); g.rotation.set(0, .3, -1.25); H.add(g); },
    fish() { const g = new THREE.Group(), m = M('#8fb6d6', .25, .3, { clearcoat:.8 }); g.add(mesh(new THREE.SphereGeometry(.2, 20, 14), m, null, null, [1.5, .72, .45]), mesh(new THREE.ConeGeometry(.16, .24, 4), m, [-.38, 0, 0], [0, 0, -1.57], [1, 1, .3]), mesh(new THREE.SphereGeometry(.035, 8, 8), M('#111', .2), [.18, .05, .08])); g.position.set(.3, -.52, .98); g.rotation.set(0, .2, -.25); H.add(g); },
    leafmouth() { const l = leaf(.62, .2, '#5aa83e'); l.position.set(.18, -.55, .92); l.rotation.set(.35, .3, -1.35); H.add(l); },
    leafhat() { const s = new THREE.Shape(); s.absarc(0, 0, 1.05, .25, 6.03, false); s.lineTo(0, 0); const m = mesh(new THREE.ExtrudeGeometry(s, { depth:.03, bevelEnabled:true, bevelSize:.02, bevelThickness:.02 }), M('#3f9a48', .5, 0, { side:2 }), [0, 1.02, -.12], [-1.72, 0, 1.4]); H.add(m, mesh(new THREE.CylinderGeometry(.03, .045, .5, 10), M('#3f9a48', .5), [0, 1.26, -.12], [.2, 0, .15])); },
    monocle() { const m = M('#ffc83a', .2, 1), k = -1; const g = new THREE.Group(); g.add(mesh(new THREE.TorusGeometry(er * 1.28, .035, 12, 40), m), mesh(new THREE.CircleGeometry(er * 1.26, 32), new THREE.MeshPhysicalMaterial({ color:'#cfe8ff', transparent:true, opacity:.16, roughness:.02, clearcoat:1 }), [0, 0, .01])); g.position.set(k * E[0] * 1.03, E[1], E[2] + .17); g.lookAt(k * E[0] * 2.2, E[1], E[2] + 5); H.add(g, tube([[k * (E[0] + er * 1.2), E[1] - .05, E[2] + .1], [k * (E[0] + er * 1.7), E[1] - .5, E[2] - .1], [k * .95, -.95, .2]], .012, m)); },
    visor(c) { const s = mesh(new THREE.SphereGeometry(1.02, 40, 12, Math.PI * .1, Math.PI * .8, 1.25, .42), M(c, .06, .4, { transparent:true, opacity:.72, clearcoat:1, side:2, emissive:c, emissiveIntensity:.2 }), [0, .5, .06], [-.3, 0, 0], [1.0, 1, 1.05]); H.add(s, mesh(new THREE.TorusGeometry(.95, .04, 10, 48), M('#23262e', .6), [0, .62, 0], [1.3, 0, 0])); },
    shades() { const m = M('#101216', .08, .2, { clearcoat:1 }), z = E[2] + er * .5; for (const s of [1, -1]) { const sh = new THREE.Shape(), w = er * 1.35, h = er * .95; sh.moveTo(-w, h); sh.lineTo(w, h); sh.quadraticCurveTo(w, -h, 0, -h); sh.quadraticCurveTo(-w, -h * .9, -w, h); const q = mesh(new THREE.ExtrudeGeometry(sh, { depth:.05, bevelEnabled:true, bevelSize:.025, bevelThickness:.02, bevelSegments:2 }), m); q.position.set(s * E[0], E[1] - .02, z); q.rotation.y = s * .28; H.add(q, tube([[s * (E[0] + w), E[1] + .08, z - .02], [s * 1.0, E[1] + .06, .2]], .03, m)); } H.add(tube([[-E[0] + er, E[1] + .12, z + .06], [0, E[1] + .17, z + .1], [E[0] - er, E[1] + .12, z + .06]], .03, M('#ffc83a', .2, 1))); },
    headphones(c) { H.add(tube([[-1.02, .05, 0], [-.86, .8, -.02], [0, 1.16, -.04], [.86, .8, -.02], [1.02, .05, 0]], .07, M('#23262e', .5))); for (const s of [1, -1]) H.add(mesh(new THREE.CylinderGeometry(.3, .33, .2, 32), M(c, .35, 0, { clearcoat:.7 }), [s * 1.0, -.02, 0], [0, 0, 1.57]), mesh(new THREE.TorusGeometry(.24, .06, 10, 28), M('#23262e', .8), [s * .92, -.02, 0], [0, 1.57, 0])); },
    ring() { H.add(mesh(new THREE.TorusGeometry(.17, .035, 12, 32), M('#ffc83a', .2, 1), [0, -.56, 1.42], [.2, 0, 0])); },
    lei() { const g = new THREE.Group(), cs = ['#ff5d86', '#ffd23c', '#ffffff', '#ff8a3c'], w = .13 * bulk + .06; for (let i = 0; i < 18; i++) { const t = i / 18 * 6.283; g.add(mesh(new THREE.DodecahedronGeometry(.044), M(cs[i % 4], .7), [Math.sin(t) * w, -.05 * (Math.cos(t) + 1) * 1.1, Math.cos(t) * w * .95 + .02])); } g.position.set(0, ny + .01, 0); C.add(g); },
    beard() { for (let i = 0; i < 7; i++) { const x = (i - 3) * .11; H.add(mesh(new THREE.ConeGeometry(.12, .85 - .1 * Math.abs(i - 3), 10), M('#f6f3ea', .95), [x, -.82 + .03 * Math.abs(i - 3), .74 - .03 * Math.abs(i - 3)], [Math.PI - .12, 0, x * .5], [1, 1, .8])); } for (const s of [1, -1]) H.add(mesh(new THREE.ConeGeometry(.09, .5, 8), M('#f6f3ea', .95), [s * .56, E[1] + .3, .74], [0, 0, -s * 1.9], [1, 1, .7])); },
    orange() { H.add(mesh(new THREE.SphereGeometry(.3, 28, 20), M('#ff9422', .55, 0, { clearcoat:.3 }), [0, 1.08, .06], null, [1, .86, 1]), mesh(new THREE.CylinderGeometry(.02, .03, .08, 8), M('#5a7a30', .7), [0, 1.36, .06])); const l = leaf(.24, .1, '#4fae5a'); l.position.set(0, 1.36, .06); l.rotation.set(-1, .3, -.7); H.add(l); },
    towel() { const m = M('#ffffff', .98, 0, { sheen:1 }), w = .125 * bulk + .05; C.add(mesh(new THREE.TorusGeometry(w, .042, 12, 30, Math.PI), m, [0, ny - .01, 0], [-1.45, 0, 0], [1.1, 1.2, 1])); for (const s of [1, -1]) C.add(mesh(new THREE.BoxGeometry(.085, .3, .024), m, [s * w * 1.05, ny - .16, .115 * bulk + .03], [.05, 0, 0]), mesh(new THREE.BoxGeometry(.087, .03, .027), M('#58b7e6', .9), [s * w * 1.05, ny - .27, .11 * bulk + .03], [.05, 0, 0])); },
  };
  a.limb = Math.max(.9, bulk ** .5); const head = gear.h && gear.h !== 'none', x = gear.x ?? 'min'; if (x !== 'off') for (const s of p.props) { const [k, c] = s.split(':'); if (x === 'min' && !SIMPLE.has(k)) continue; if (head && HEADWEAR.has(k)) continue; F[k]?.(c); } if (head) F[gear.h]?.(gcol);
  return p;
}
