// Combination moves. members | all pairs inside a group qualify; the first match wins, so named duos come first.
const T = `
fox,tiger|狐假虎威|fire|#ff6a1f|{pw:1.5,decoy:2,stun:1}|「大王請！」「……你在後面笑什麼？」|老虎的重砲藏在狐火幻影裡
rabbit,turtle|龜兔和解|star|#7fe0a0|{hi:1.2,float:.5,pw:1.35}|「這次一起跑吧。」「慢慢來，比較快。」|先快後慢再快，完全抓不到節奏
wolf,sheep|披著羊皮|ice|#b9d4ff|{fade:1,pw:1.4,stun:1}|「咩～（低沉）」|看起來軟綿綿，過網才露出獠牙
monkey,shiba,rooster|桃太郎出擊|fire|#ff8fb0|{pw:1.5,speed:1.2,decoy:1}|「出發！去打鬼！」|湊齊猴、犬、雞，士氣直接爆表
monkey,horse|弼馬溫|bolt|#ffd23c|{speed:1.45,pw:1.3}|「俺老孫養過馬！」|馬的速度加上猴子的鬼點子
monkey,boar|西天取經|star|#ffb347|{pw:1.4,curve:2.4,steal:.3}|「師兄等等我！」|一路打怪，順手摸走對手氣勢
croc,toucan|牙籤鳥契約|water|#8fe05a|{curve:3,pw:1.35}|「嘴巴張好，不准咬。」|從鱷魚嘴裡飛出來的彎刀球
croc,magpie|牙籤鳥契約|water|#8fe05a|{curve:3,pw:1.35}|「嘴巴張好，不准咬。」|從鱷魚嘴裡飛出來的彎刀球
panda,redpanda|貓熊本家之爭|leaf|#7fd35a|{decoy:2,pw:1.35}|「我才是正牌的！」「我先來的！」|兩隻都說自己是真的貓熊
parrot,rooster|魔音雙重奏|wind|#ffd23c|{stun:1,pw:1.25,curve:2}|「啊啊啊啊啊──！」|吵到對手只想摀耳朵
cat,otter|貓獺一線|water|#5fc4e8|{curve:2.6,pw:1.3}|「幫我抓魚。」「成交！」|滑溜溜的一球，抓不住
capy,monkey|泡湯同好會|water|#ff9a4a|{slow:1.2,bless:1,pw:1.2}|「水溫剛好。」|熱氣蒸騰，全場動作變慢
hamster,cat|天敵停戰日|star|#ff8fb0|{speed:1.3,pw:1.35}|「今天不吃你。」「嗚嗚！（感動）」|倉鼠踩著貓頭起跳
eagle,rabbit|鷹兔齊飛|wind|#ffe05a|{hi:1.4,steep:1,pw:1.25}|「抓緊了。」「飛起來啦──！」|從天花板上往下釘
giraffe,hamster|最萌身高差|star|#ffd98a|{hi:1.5,steep:1,pw:1.2}|「上面風景好嗎？」|站在長頸鹿頭上扣球
sloth,cheetah|快慢自如|bolt|#c8f03a|{float:.6,speed:1.4,pw:1.3}|「等……等……我……」「衝！」|慢到停格，然後瞬間消失
ele,hamster|大象怕老鼠|rock|#b79aff|{pierce:1,pw:1.55}|「牠、牠在哪？啊啊啊！」|大象嚇到全力一擊
shark,penguin|極地快艇|water|#7fd8ff|{speed:1.35,pw:1.35}|「坐好，不要掉下去。」|企鵝騎著鯊魚破浪
bear,polar,panda,koala|熊抱山崩|ice|#9fd0ff|{pierce:1,pw:1.5}|「熊熊們，抱緊！」|整座山一起壓過去
tiger,lion,cheetah,cloud,lcat,cat,siam|百獸貓拳|fire|#ffb02e|{pw:1.4,speed:1.2,decoy:1}|「貓科，集合！」|無數貓掌殘影同時落下
magpie,owl,eagle,parrot,rooster,toucan,penguin|十字空襲|wind|#8fd4ff|{hi:.9,decoy:2,pw:1.25}|「編隊完成，俯衝！」|三道航線，一顆真球
wolf,shiba,fox,raccoon|月夜群狩|shadow|#a08cff|{decoy:2,pw:1.35}|「圍起來。」|從四面八方撲上來的影子
ele,rhino,hippo,buffalo,gorilla|大地粉碎|rock|#e0a050|{pierce:1,stun:1,pw:1.5}|「一、二──落地！」|地板裂開，攔網消失
deer,serow,buffalo,rhino|萬角齊發|rock|#d9b070|{pierce:1,pw:1.4}|「低頭，衝！」|角尖連成一線
otter,hippo,shark,croc,frog,turtle,capy|滔天水柱|water|#4ac0ff|{fade:1,pw:1.4}|「開水閘！」|球被大浪吞沒，浪頭上才現身
horse,zebra,giraffe,kanga|草原大遷徙|wind|#e8c060|{speed:1.4,pw:1.3}|「全員，出發！」|千軍萬馬的速度
hamster,squirrel,rabbit,hedge,redpanda|毛球亂射|star|#ff9ac0|{decoy:2,curve:1.8,pw:1.2}|「全部丟出去──！」|到底哪一顆才是球
sloth,koala,capy,turtle,alpaca|慢活同盟|leaf|#9fd36a|{slow:1.4,bless:1,pw:1.2}|「急什麼呢……」|時間被調成零點五倍速
bear,lcat,magpie,deer,pango,monkey,cloud,serow,frog|福爾摩沙之風|leaf|#4fd39a|{curve:2.6,pw:1.4,stun:1}|「這裡是我們的山！」|台灣特有種限定，帶著山風的一擊
`;
import { byId } from './roster.js'; // resting animals drop out of their combos; a combo with nobody left to pair is hidden
export const BONDS = T.trim().split('\n').map(l => { const [m, name, el, col, fx, say, desc] = l.split('|'); return { m:m.split(','), name, el, col, say, desc, fx:Object.fromEntries(fx.slice(1, -1).split(',').map(k => { const [a, b] = k.split(':'); return [a, +b]; })) }; }).map(b => ({ ...b, m:b.m.filter(id => byId[id]) })).filter(b => b.m.length > 1);
export const bondOf = (a, b) => a === b ? -1 : BONDS.findIndex(g => g.m.includes(a) && g.m.includes(b));
export const bondsIn = ids => { const s = new Set(); ids.forEach((a, i) => ids.slice(i + 1).forEach(b => { const k = bondOf(a, b); if (k >= 0) s.add(k); })); return [...s].map(k => BONDS[k]); };
