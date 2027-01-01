// Signature spikes. Every animal's special move sends the ball its own way (trick) and does its own thing to whoever it lands on (gag).
// The trick happens while the ball hangs just past the net; it starts and ends on the real path, so timing, landing point and judging are untouched.
import { Color } from 'three';
const T = `
tiger|big|burn|球燒成大火球，打中的人烤成焦炭
rabbit|hop|float|球踩著月亮跳三下，打中的人跟著飄起來
bear|stop|sink|球凍成冰塊停住，再整塊砸下，把人釘進地板
lcat|blink|small|球躲進影子換位置，嚇得對手縮成一小隻
fox|split|dizzy|一顆變五顆，只有一顆是真的，看得頭昏眼花
magpie|spiral|blow|球捲成龍捲風，把人整個吹飛
deer|orbit|love|球繞著森林轉一圈灑花，對手看到入迷
pango|loop|flat|球捲起來在空中滾兩圈，把人壓成一片
monkey|yoyo|dizzy|球變溜溜球，丟出去又拉回來，耍得人團團轉
ele|big|flat|球變得跟大象一樣大，一腳踩扁對手
lion|stop|scare|獅王一吼，球停下來聽令，對手全隊嚇到跳起來
panda|zig|spin|球在竹子之間撞來撞去，打中的人轉成陀螺
redpanda|leaf|spin|球像落葉左飄右飄，打中的人跟著打轉
wolf|boom|freeze|球繞一大圈回頭咬你，寒氣把人凍成冰塊
shiba|yoyo|love|球自己跑出去又跑回來，可愛到對手忘了接
cat|stop|sleep|球飛到一半睡著，對手也跟著睡著
siam|blink|love|球安靜地消失又出現，對手被優雅迷倒
cheetah|zig|blow|球走三道閃電折線，衝過去的風把人吹飛
cloud|blink|float|球鑽進雲裡換位置，對手也騰雲駕霧
raccoon|tiny|small|球被洗到縮水，打中的人一起縮水
otter|wave|blow|球順著急流衝浪，一個大浪把人沖走
squirrel|hop|scare|球在樹枝間跳來跳去，嚇得人跟著跳
hamster|split|small|吐出一大把瓜子，哪一顆才是球？對手看到傻眼變小
koala|leaf|sleep|球飄得太慢太催眠，對手看著看著就睡了
kanga|stop|blow|球停在空中，再補一記重拳，把人打飛
boar|dig|flat|球鑽進地底往前拱，衝出來把人輾平
buffalo|dig|mud|球陷進水田，衝出來噴得人一身泥
serow|hop|flat|球踩著岩壁一路往下跳，落石把人砸扁
sheep|hop|sleep|球跳過一道、兩道、三道柵欄，對手數著數著睡著
horse|boom|spin|球繞場跑一大圈，颳得人原地打轉
zebra|spiral|dizzy|黑白條紋轉啊轉，對手看到頭昏
giraffe|sky|stretch|球飛到天花板，對手抬頭看到脖子變長
rhino|spiral|sink|球變成鑽頭，把人鑽進地板
hippo|big|blow|球脹成一顆大水球，爆開把人沖飛
gorilla|yoyo|scare|球跟著捶胸的節奏咚咚咚，嚇得人一直跳
sloth|slow|sleep|球慢到像停住，等到睡著它才落下
polar|big|freeze|雪球越滾越大，把人封進冰塊
penguin|wave|slip|球貼著冰面滑過來，踩到就滑倒
owl|blink|dizzy|你看左邊，球就從右邊出來，轉頭轉到暈
eagle|sky|blow|球衝上天花板再俯衝，把人整個掃飛
parrot|wave|dizzy|球邊飛邊碎碎念，念到人頭昏
rooster|sky|burn|球升上去變成太陽，把人曬到焦黑
toucan|boom|slip|香蕉彎刀繞一大圈，打中的人踩到香蕉滑倒
frog|hop|slime|球踩三片荷葉跳過來，濺得人一身綠
croc|loop|spin|球在空中死亡翻滾，把人也捲著翻
turtle|slow|flat|球慢慢飛、慢慢飛，但是重得像一座山
shark|dig|scare|球潛進地板只剩背鰭，突然跳出來嚇死人
alpaca|wave|slime|球沾滿口水黏過來，打中的人黏答答
hedge|split|scare|球炸成一把刺，扎得人跳起來
capy|slow|melt|球泡在溫泉裡慢慢飄，對手也泡到軟掉`;
export const SIG = Object.fromEntries(T.trim().split('\n').map(l => { const [id, t, g, d] = l.split('|'); return [id, { t, g, d }]; }));
// The down-to-earth version (the default): the same animals, but the ball only does what a real spike can do, a little more of it.
const RT = `
tiger|heavy|助跑全力猛扣，全場最重的一球
rabbit|high|跳得比攔網高，直接從手上面往下打
bear|heavy|站穩了整個人壓下去，球又重又沉
lcat|fake|看著左邊打右邊，對手整隊跑反
fox|fake|假裝要重扣，手腕一轉換方向
magpie|curve|手腕抹過球邊，球在空中拐彎
deer|wide|從邊線外繞一個大弧，再彎回場內
pango|dip|上旋超強，過網就往下掉
monkey|late|起跳慢半拍，等攔網掉下去才打
ele|heavy|體重全部壓上去，接到手會麻
lion|heavy|大吼一聲猛扣，對手氣勢先輸一半
panda|tool|故意打在攔網手上，球彈出界外
redpanda|float|球不旋轉，左右飄著下來
wolf|wide|從大角度斜斜切過整個球場
shiba|late|再等一下、再等一下，才突然出手
cat|late|懶洋洋跳起來，慢半拍才拍下去
siam|fake|動作完全一樣，看不出要打哪裡
cheetah|fast|出手最快，對手還在移動球就到了
cloud|fake|身體擋住手，最後一刻才看得到球
raccoon|tool|找攔網的指尖打，賺一個打手出界
otter|curve|側旋滑過攔網旁邊
squirrel|high|跳到最高點才出手，打後面空檔
hamster|fast|矮小但出手快，咻一下就過去
koala|float|軟軟的一球，飄得讓人抓不準
kanga|high|彈跳加重拳，從高處往下捶
boar|tool|對準攔網硬打，直接撞開
buffalo|heavy|不花俏，就是重
serow|dip|像從懸崖掉下去，過網急墜
sheep|float|球慢慢飄，越看越想睡
horse|fast|長助跑衝起來，又快又直
zebra|curve|球轉得看不清花紋，忽然拐彎
giraffe|high|打點全場最高，攔網碰都碰不到
rhino|tool|正面打穿攔網，不繞路
hippo|heavy|整隻壓上去，球像砲彈
gorilla|heavy|手臂一揮，聲音比球先到
sloth|late|慢到大家都落地了，牠才出手
polar|high|手一伸就在網子上面，輕鬆往下壓
penguin|dip|球貼著網子滑過去，馬上掉下來
owl|fake|先看好空檔，再騙你往另一邊
eagle|dip|從最高處俯衝，落在三米線附近
parrot|float|邊念邊打，球也跟著晃
rooster|high|天還沒亮就跳起來，打點超早超高
toucan|wide|像彎刀一樣，大弧線切到對角
frog|high|蹲低一跳，人比網子高一截
croc|late|在空中停一拍，突然爆扣
turtle|tool|不急，瞄準攔網的手慢慢修理
shark|dip|過網後突然潛下去
alpaca|curve|手上有口水，球旋得特別怪
hedge|fast|又小又刺，一下就扎到地板
capy|float|不出力，球自己飄過去`;
for (const l of RT.trim().split('\n')) { const [id, k, d] = l.split('|'); Object.assign(SIG[id], { r:k, rd:d }); }
export const REAL = {
  heavy:{ n:'重砲', w:'重砲！', d:'力道最大，很難接到位' }, high:{ n:'高點強打', w:'高點強打！', d:'從攔網手上面打下去' }, fast:{ n:'閃電快扣', w:'快！', d:'球速最快' }, dip:{ n:'急墜球', w:'急墜！', d:'上旋很強，過網就掉' }, curve:{ n:'側旋轉彎', w:'轉彎了！', d:'在空中拐彎' },
  wide:{ n:'大斜線', w:'大斜線！', d:'大弧線切到對角' }, float:{ n:'飄球', w:'飄～', d:'左右晃，抓不準落點' }, late:{ n:'時間差', w:'時間差！', d:'慢半拍出手，攔網先落下' }, fake:{ n:'假動作', w:'騙到了！', d:'看左打右，對手跑反' }, tool:{ n:'打手出界', w:'打手！', d:'對著攔網的手打，彈開' } };
// n = short name on cards, w = what the court shouts when it starts, h = seconds the ball stays in the air for it
export const TRICK = {
  big:{ n:'球變巨大', w:'變大了！', h:.6 }, hop:{ n:'空中三連跳', w:'咚、咚、咚！', h:.85 }, stop:{ n:'空中定格', w:'停住了？！', h:.75 }, blink:{ n:'瞬間移動', w:'不見了？！', h:.8 }, split:{ n:'一變五', w:'哪一顆？！', h:.6 },
  spiral:{ n:'螺旋鑽', w:'捲起來了！', h:.75 }, orbit:{ n:'空中繞圈', w:'繞一圈～', h:.8 }, yoyo:{ n:'溜溜球', w:'又回來了？！', h:.9 }, zig:{ n:'閃電折線', w:'唰、唰、唰！', h:.65 }, leaf:{ n:'落葉飄', w:'飄～', h:1.0 },
  boom:{ n:'大迴旋', w:'繞回來了！', h:.85 }, dig:{ n:'鑽進地底', w:'鑽進去了？！', h:.95 }, tiny:{ n:'球縮水', w:'球呢？', h:.55 }, wave:{ n:'貼地衝浪', w:'衝浪！', h:.8 }, loop:{ n:'空中翻滾', w:'翻滾！', h:.85 },
  slow:{ n:'超慢速', w:'好……慢……', h:1.25 }, sky:{ n:'衝上天花板', w:'飛上去了！', h:1.05 } };
export const GAG = {
  burn:{ n:'烤焦', w:'烤焦了！' }, float:{ n:'飄走', w:'飄起來了～' }, flat:{ n:'壓扁', w:'被壓扁！' }, dizzy:{ n:'頭暈', w:'眼冒金星！' }, blow:{ n:'吹飛', w:'飛出去了！' }, love:{ n:'迷倒', w:'好可愛……' }, freeze:{ n:'結冰', w:'凍住了！' }, scare:{ n:'嚇跳', w:'嚇死我了！' },
  sleep:{ n:'睡著', w:'Zzz……' }, small:{ n:'縮小', w:'變小了？！' }, spin:{ n:'變陀螺', w:'停不下來！' }, sink:{ n:'釘進地板', w:'拔不出來！' }, stretch:{ n:'拉長', w:'脖子好長！' }, slip:{ n:'滑倒', w:'滑倒！' }, slime:{ n:'黏住', w:'黏答答……' }, melt:{ n:'泡軟', w:'好舒服……' }, mud:{ n:'一身泥', w:'全是泥！' }, stare:{ n:'傻眼', w:'蛤？！' } };
// everyday reactions: a flat landing, a wrong-footed stumble, a blank stare
export const FPK = new Set(['heavy', 'high', 'tool']); // the ones hit straight at the block: worth seeing through the hitter's own eyes
export const SOFT = { heavy:'slip', tool:'dizzy', high:'stare', fast:'stare', dip:'slip', curve:'stare', wide:'stare', float:'dizzy', late:'stare', fake:'slip' };
export const ALL = new Set(['lion', 'gorilla', 'sheep', 'parrot', 'capy', 'koala']); // these reach the whole side, not just whoever is close
const ez = v => Math.sin(Math.PI * v), sm = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); }, PI2 = Math.PI * 2, ZIG = [0, 2.3, -2.1, 1.9, 0];
// where the ball strays from its path, v = 0..1 through the hang; it is back at v = 1
export function stray(b, v, o) {
  const s = Math.sign(b.v[0]) || 1, g = b.seq & 1 ? 1 : -1, e = ez(v);
  switch (b.tk) {
    case 'hop': o.y += Math.abs(Math.sin(3 * Math.PI * v)) * 1.15; break;
    case 'stop': o.y += Math.sin(v * 80) * .045 * e; o.z += Math.sin(v * 97) * .045 * e; break;
    case 'blink': o.z += v < .26 || v > .84 ? 0 : v < .56 ? 2.5 * g : -2.3 * g; break;
    case 'spiral': { const r = .95 * e; o.y += r * Math.sin(v * 5 * PI2); o.z += r * Math.cos(v * 5 * PI2); break; }
    case 'orbit': o.x += s * 1.5 * Math.sin(v * PI2); o.z += g * 1.5 * (1 - Math.cos(v * PI2)); o.y += .5 * e; break;
    case 'yoyo': o.x += s * 2.5 * Math.sin(v * PI2) ** 2; break;
    case 'zig': { const q = v * 4, i = Math.min(3, q | 0), k = Math.min(1, (q - i) * 1.5); o.z += g * (ZIG[i] + (ZIG[i + 1] - ZIG[i]) * k); o.y += .25 * e; break; }
    case 'leaf': o.z += g * 1.7 * Math.sin(v * 2.5 * PI2) * Math.sqrt(e); o.y += .3 * Math.abs(Math.cos(v * 2.5 * PI2)) * e; break;
    case 'boom': o.z += g * 4.1 * e; o.x -= s * .9 * Math.sin(v * PI2); o.y += .5 * e; break;
    case 'dig': { const k = sm(0, .22, v) * (1 - sm(.78, 1, v)); o.y -= (o.y + .55) * k; o.z += g * 1.7 * Math.sin(v * PI2); break; }
    case 'wave': { const k = sm(0, .2, v) * (1 - sm(.8, 1, v)); o.y -= (o.y - .75) * k; o.y += .38 * Math.sin(v * 4 * PI2) * e; o.z += g * 1.0 * Math.sin(v * PI2); break; }
    case 'loop': o.x += s * .95 * Math.sin(v * 2 * PI2); o.y += .95 * (1 - Math.cos(v * 2 * PI2)); break;
    case 'slow': o.y += .12 * Math.sin(v * 2 * PI2) * e; break;
    case 'sky': o.y += 5.4 * e ** .7; break;
  }
}
// how far through its trick the ball is: under 0 not yet, over 1 done, null when it has none
export const phase = (b, t) => b.tk ? (t - b.t0 - b.T * b.ff) / b.float : null;
// load a special move onto a ball that has just been hit; u = seconds until it crosses the net
export function sign(b, id, u) {
  const S = SIG[id], r = u / b.T; if (!S || b.tip || !(r > 0) || r > .78) return; delete b.fade; delete b.curve; delete b.decoy; if (S.t === 'split') b.decoy = 4;
  b.tk = S.t; b.gg = S.g; b.sg = id; b.ff = +Math.min(.74, Math.max(.42, r + .1)).toFixed(3); b.float = TRICK[S.t].h;
}

// ---------- what it does to the victim (drawing only; the engine never sees it) ----------
const tc = new Color(), LEN = { sleep:2.6, float:2.5, freeze:2.4 }, TINT = { burn:['#2a1c15', .96], freeze:['#8fdcff', .6], slime:['#8fe04a', .62], mud:['#8a5f38', .85] };
export function hexOn(a, k, T = 2.3) {
  hexOff(a); const h = a.hex = { k, t:0, T:T >= 2 ? LEN[k] ?? T : T, dir:Math.random() < .5 ? 1 : -1 }, c = TINT[k];
  h.c = c ? tc.set(c[0]).clone() : null; h.k2 = c?.[1] ?? 0; return h;
}
export function hexOff(a) { const h = a.hex; if (!h) return; a.tint.value.w = 0; a.body.position.set(0, 0, 0); a.body.rotation.set(0, 0, 0); a.body.scale.set(1, 1, 1); if (h.ice) h.ice.visible = false; a.hex = null; }
export const hexRest = a => { a.body.position.set(0, 0, 0); a.body.rotation.set(0, 0, 0); a.body.scale.set(1, 1, 1); }; // back to neutral while the pose is worked out
export function hexTick(a, dt) { // returns the strength 0..1, or -1 once it is over
  const h = a.hex; h.t += dt; if (h.t >= h.T) { hexOff(a); return -1; } const t = h.t, i = Math.min(1, t / .14), o = sm(0, .35, h.T - t), w = i * o, B = a.body, P = B.position, R = B.rotation, S = B.scale, pop = i < 1 ? 1 : 1 + Math.exp(-(t - .14) * 7) * Math.sin((t - .14) * 26) * .25;
  switch (h.k) {
    case 'flat': S.set(1 + .6 * w * pop, 1 - .8 * w * pop, 1 + .6 * w * pop); break;
    case 'stretch': S.set(1 - .32 * w, 1 + .95 * w * pop, 1 - .32 * w); break;
    case 'small': S.setScalar(1 - .62 * w * pop); break;
    case 'melt': S.set(1 + .32 * w, 1 - .5 * w, 1 + .32 * w); R.z = Math.sin(t * 3) * .12 * w; break;
    case 'burn': R.z = Math.sin(t * 40) * .05 * w; break;
    case 'freeze': case 'stare': break;
    case 'slime': S.y = 1 - .12 * w * (1 + Math.sin(t * 6)); R.z = Math.sin(t * 4) * .1 * w; break;
    case 'mud': P.y = -.42 * w; R.z = Math.sin(t * 7) * .1 * w; break;
    case 'sink': P.y = -.82 * w * pop; R.z = Math.sin(t * 13) * .09 * w; break;
    case 'float': P.y = (1.25 + Math.sin(t * 3) * .15) * w; R.z = Math.sin(t * 1.9) * .45 * w; R.x = -.3 * w; break;
    case 'scare': { const q = Math.max(0, 1 - t / 1.7); P.y = Math.abs(Math.sin(t * 8)) * .95 * q; R.z = Math.sin(t * 50) * .07 * w; break; }
    case 'spin': R.y = h.dir * (t < h.T - .35 ? t * 17 : (h.T - .35) * 17) ; P.x = Math.sin(t * 5) * .15 * w; break;
    case 'dizzy': R.z = Math.sin(t * 5.2) * .3 * w; R.x = Math.cos(t * 5.2) * .2 * w; break;
    case 'love': R.z = Math.sin(t * 4) * .16 * w; P.y = Math.abs(Math.sin(t * 4)) * .06 * w; break;
    case 'sleep': R.x = -1.42 * sm(0, .5, t) * o; P.y = .2 * sm(0, .5, t) * o; S.y = 1 + Math.sin(t * 3) * .03; break;
    case 'slip': { const k = sm(0, .28, t); R.x = -1.45 * k * o; P.y = (Math.sin(Math.min(1, t / .32) * Math.PI) * .7 + .18 * k) * o; break; }
    case 'blow': { const k = Math.min(1, t / .75), q = 1 - (1 - k) ** 2; P.z = -2.1 * q * o; P.y = Math.sin(k * Math.PI) * 1.5 + .2 * k * o; R.x = -(PI2 * q + 1.42 * k * o); if (k >= 1) R.x = -1.42 * o; break; }
  }
  if (h.c) a.tint.value.set(h.c.r, h.c.g, h.c.b, h.k2 * w); return w;
}
