// Fifty athletes are written here; BENCH (below the table) says who is resting. stats = [spike, set, receive, serve, block]; skill.fx keys are combined by the match engine.
// row: id | name | animal | role | number | colour | stats | run speed | jump | fur length | brow | iris | eyelid | element | skill name | phase | fx | text
const T = `
tiger|阿虎|孟加拉虎|重砲主攻|10|#ff7a1a|10,4,5,8,7|5.7|1.02|.022|.42|#f2b21b|.5|fire|虎嘯轟雷|spike|{pw:1.45,pierce:1,stun:1}|扣球化為火球，打穿攔網，接球的人會被震得站不穩。
rabbit|小躍|白兔|跳高主攻|7|#ff5d86|8,5,7,5,6|6.9|1.34|.02|.2|#e23a5b|.3|star|月面彈跳|spike|{hi:1.1,steep:1,pw:1.15}|跳到攔網搆不到的高度，近乎垂直往下釘。
bear|黑潮|台灣黑熊|冰牆攔網|3|#3f7bff|8,3,4,6,10|5.0|.92|.03|.3|#7b4a24|.5|ice|玉山冰壁|block|{wall:1}|在網上立起冰牆，擋回對手下一次進攻。
lcat|苗苗|石虎|敏捷防守|4|#e0a82e|5,6,10,6,3|7.3|1.0|.02|.26|#b7c94a|.35|shadow|夜行貓步|receive|{slow:1,perfect:1}|時間變慢，下一球再重都能完美接起。
fox|九焰|赤狐|心機主攻|9|#ff4b2b|8,7,6,7,4|6.4|1.06|.024|.44|#f5c33b|.55|fire|狐火幻球|spike|{decoy:2,pw:1.1}|扣出三顆球，只有一顆是真的。
magpie|長空|台灣藍鵲|轉彎發球|12|#2f7dff|7,6,5,10,4|6.3|1.16|.01|.4|#ffd23c|.45|wind|長尾旋風|serve|{curve:3.4,pw:1.15}|發出在空中大幅轉彎的旋風球。
deer|鳴野|梅花鹿|精準二傳|1|#3fae63|5,10,7,6,5|6.5|1.12|.014|.14|#5a3a20|.3|leaf|鹿鳴神托|set|{bless:1,pw:1.2}|托出完美的一球，隊友這次扣球必定滿力道。
pango|甲丸|穿山甲|鐵甲防守|5|#35b8a4|4,6,9,5,8|5.8|.92|0|.2|#3b2418|.4|rock|鱗甲反彈|receive|{reflect:1.1,perfect:1}|捲成球把來球直接彈回對面。
monkey|悟仔|台灣獼猴|搗蛋二傳|8|#f0483e|7,7,7,7,5|6.7|1.1|.024|.3|#c77a22|.45|star|偷桃妙手|any|{steal:.6,stun:1}|偷走對手的必殺條，還讓他們腳步變慢。
ele|大鈞|亞洲象|重砲發球|6|#7a5cd6|9,4,5,9,7|4.8|.84|0|.2|#6b4526|.5|rock|萬鈞震地|serve|{stun:1,pw:1.3}|發球前猛踏地板，震得對手腳步變慢。
lion|雷歐|非洲獅|王牌發球|11|#e9a02b|9,5,6,8,6|5.8|1.02|.026|.4|#e8a11c|.5|bolt|獅王號令|any|{haste:1,charge:20,stun:1}|一聲怒吼，全隊加速，對手氣勢被壓住。
panda|圓仔|大貓熊|熊掌攔網|2|#4fae5a|7,5,6,4,9|5.0|.9|.026|.1|#3a2a22|.4|leaf|竹林屏障|block|{wide:1,spring:1.1}|竹林張開大片攔網，碰到就反彈。
redpanda|栗子|小貓熊|靈巧二傳|13|#c9502a|5,9,7,5,4|6.7|1.08|.024|.12|#4a2a1a|.3|leaf|落葉快傳|set|{quick:1,bless:1}|一瞬間把球送到位，攔網根本來不及跳。
wolf|朔夜|灰狼|變化球主攻|14|#8fb4e0|9,5,6,7,5|6.6|1.12|.026|.46|#f0c94a|.55|ice|月下獠牙|spike|{pw:1.35,curve:2.2}|帶著寒氣的弧線重扣，飛到一半突然轉向。
shiba|豆助|柴犬|熱血防守|15|#f08c3a|6,5,9,6,5|6.9|1.04|.02|.3|#4a2c18|.35|star|忠犬飛撲|receive|{haste:1,perfect:1}|全隊加速，不管多遠都撲得到。
cat|橘座|橘貓|隱形二傳|16|#f29a3c|6,8,7,6,3|6.3|1.08|.02|.18|#7fc05a|.6|shadow|貓的隨便|set|{bless:1,fade:1}|看似隨手一托，扣出去的球會在半空消失。
siam|梅兒|暹羅貓|魔術發球|17|#58b7e6|6,7,6,9,3|6.8|1.14|.014|.34|#4db4f0|.4|wind|無聲飄球|serve|{fade:1,curve:1.6}|安靜得聽不見的發球，中途看不到球。
cheetah|閃電|獵豹|極速主攻|18|#ffb02e|8,4,7,6,4|8.2|1.12|.016|.4|#e09a2a|.45|bolt|零秒啟動|spike|{speed:1.5,pw:1.1}|球速快到只剩殘影，反應時間少一半。
cloud|霧嵐|台灣雲豹|隱形主攻|19|#b9a27c|8,6,7,5,6|7.0|1.22|.02|.38|#b8c86a|.5|shadow|雲霧隱身|spike|{fade:1,pw:1.2}|球鑽進雲霧，過網後才現身。
raccoon|阿洗|浣熊|小偷二傳|20|#8a8fa6|5,8,7,7,4|6.6|1.02|.024|.24|#5a3a22|.4|shadow|順手牽球|receive|{steal:.45,perfect:1}|接起這球的同時，摸走對手一半氣勢。
otter|水太|水獺|滑行防守|21|#25b0c8|4,7,9,7,4|6.9|1.0|.014|.16|#3a2418|.25|water|急流滑接|receive|{slow:1,haste:1}|滑水般的步伐，對手的球看起來都變慢。
squirrel|松果|松鼠|彈跳攔網|22|#c9682e|6,7,7,5,7|7.4|1.36|.02|.16|#2e1c12|.25|leaf|樹海飛躍|block|{spring:1.25,hi:.8}|一躍到最高點，把扣球蓋回去。
hamster|麻糬|倉鼠|活力防守|23|#ff8fb0|4,8,9,6,3|6.8|1.02|.022|.08|#2a1a16|.2|star|頰囊補給|any|{charge:35,haste:1}|掏出藏好的瓜子，全隊加速又回氣。
koala|抱抱|無尾熊|黏人攔網|24|#8fa5c9|6,6,6,3,9|4.7|.94|.028|.06|#4a3020|.6|leaf|尤加利催眠|block|{stun:1,wide:1}|散發睡意，對手變慢，攔網範圍變大。
kanga|阿拳|袋鼠|彈簧主攻|25|#d9683a|9,4,5,6,8|6.4|1.38|.014|.32|#4a2c18|.4|rock|重力拳扣|spike|{hi:.8,pw:1.35}|用拳頭砸球，高度和重量一次滿足。
boar|獠哥|台灣山豬|蠻力主攻|26|#b5533c|10,3,6,7,6|6.2|.94|.028|.42|#8a3a22|.5|rock|豬突猛進|spike|{pw:1.6,pierce:1}|不轉彎的直線重砲，攔網手會被撞開。
buffalo|鐵牛|水牛|蠻牛攔網|27|#5f7f9a|8,4,6,5,10|4.6|.86|.01|.28|#5a3622|.5|water|水田泥沼|any|{stun:1.6}|把對手半場變成水田，寸步難行。
serow|嶺風|台灣長鬃山羊|山壁攔網|28|#4a9d5e|7,6,7,5,8|6.6|1.3|.026|.3|#c98a2a|.4|rock|斷崖絕壁|block|{wall:1,charge:10}|升起岩壁，擋下一次進攻，還能回一點氣。
sheep|咩咩|綿羊|催眠二傳|29|#7ac7ea|3,9,8,6,5|5.9|1.0|.034|.04|#3a2a22|.35|star|數羊入夢|set|{quick:1,stun:1}|對手數著羊睡著了，攔網跟不上。
horse|赤兔|駿馬|快馬發球|30|#d9a441|8,5,6,8,5|7.6|1.16|.01|.34|#3a2010|.45|fire|千里一擊|spike|{speed:1.3,pw:1.3}|助跑後的一擊，又快又沉。
zebra|紋太|斑馬|障眼法二傳|31|#e8e8f0|6,9,5,7,5|7.0|1.12|.01|.2|#2a1c16|.35|shadow|黑白錯視|set|{decoy:2,bless:1}|讓下一次扣球分裂成三道影子。
giraffe|高尚|長頸鹿|高空攔網|32|#e8a63a|7,6,3,7,10|5.6|1.1|.01|.06|#4a2c18|.35|leaf|雲端瞭望|block|{hi:1.2,wide:1}|站得比誰都高，手伸出去就是一道牆。
rhino|鋼角|犀牛|破牆主攻|33|#7d95b8|10,2,6,8,7|5.2|.86|0|.4|#3f2c22|.5|rock|破甲衝角|spike|{pierce:1,pw:1.5}|角尖凝聚力量，任何攔網都擋不住。
hippo|波波|河馬|大塊頭攔網|34|#c98aa8|8,4,7,6,8|4.7|.84|0|.1|#4a2c22|.45|water|巨口吞浪|receive|{perfect:1,charge:30}|一口吞掉來球的力道，轉成全隊氣勢。
gorilla|金剛|大猩猩|壯漢攔網|35|#d8453a|10,5,4,7,8|5.3|.96|.016|.4|#5a2e18|.5|rock|搥胸咆哮|any|{haste:1,stun:1.2}|搥胸怒吼，隊友熱血，對手腳軟。
sloth|慢慢|樹懶|慢動作防守|36|#7fae62|4,9,8,7,4|4.6|.96|.034|.02|#3a2618|.55|leaf|全場慢動作|receive|{slow:1.8,perfect:1}|全世界都跟他一樣慢，除了隊友。
polar|極晝|北極熊|寒冰攔網|37|#8fd4ff|9,3,5,7,9|5.0|.92|.03|.28|#23201f|.45|ice|極地冰封|block|{wall:1,stun:1}|冰牆擋球，寒氣還凍住對手腳步。
penguin|冰棒|企鵝|滑壘防守|38|#4aa3e8|5,7,9,7,4|6.0|.9|.008|.14|#4a2c18|.25|ice|冰面滑壘|receive|{perfect:1,haste:1.3}|肚子貼地滑過去，沒有救不到的球。
owl|夜華|領角鴞|快速二傳|39|#c79a52|5,10,7,5,4|6.2|1.14|.012|.36|#ff9a1f|.45|shadow|全知夜瞳|set|{bless:1,quick:1}|看穿攔網空檔，把球送到最好的位置。
eagle|凌霄|黑鳶|俯衝發球|40|#f5b51e|9,5,5,8,6|6.5|1.3|.012|.5|#ffd23c|.6|wind|俯衝狩獵|spike|{hi:.9,speed:1.25,steep:1}|從最高點俯衝而下，角度刁鑽。
parrot|話話|金剛鸚鵡|吵鬧發球|41|#e23a2e|7,6,5,9,4|6.4|1.18|.01|.22|#f2e06a|.3|wind|魔音穿腦|serve|{stun:1,curve:2.4}|邊發球邊碎念，對手又暈又慢。
rooster|啼曉|公雞|暴力發球|42|#e8412f|8,4,6,9,5|6.6|1.14|.01|.44|#e8842a|.45|fire|破曉啼鳴|serve|{pw:1.5,speed:1.2}|天亮的那一刻，發球威力最大。
toucan|彩嘴|巨嘴鳥|巧手二傳|43|#ff9a1f|7,8,5,7,5|6.2|1.16|.01|.12|#2f6fb5|.3|leaf|熱帶彎刀|spike|{curve:3.2,pw:1.15}|扣球沿著彎刀軌跡，繞過所有人。
frog|阿樹|台北樹蛙|彈跳防守|44|#58c848|7,6,8,5,6|6.6|1.44|0|.08|#e8a02a|.35|water|荷葉連跳|spike|{hi:1.3,pw:1.1,charge:15}|踩著荷葉跳上天，落地還能回氣。
croc|阿鱷|鱷魚|時間差主攻|45|#6fae4a|9,3,6,7,8|5.4|.9|0|.4|#e8d23a|.55|water|死亡翻滾|spike|{pw:1.4,float:.45}|球在空中停一拍才爆衝，讓人撲空。
turtle|石伯|海龜|銅牆防守|46|#5f9d58|3,7,10,5,8|4.7|.84|0|.04|#2e2418|.5|water|龜殼金鐘|receive|{reflect:1.25,perfect:1}|縮進殼裡，再重的球都原路奉還。
shark|刃牙|大白鯊|隱形發球|47|#54b0e8|9,4,5,9,6|6.0|1.0|0|.44|#16202b|.45|water|血盆巨浪|serve|{pw:1.4,fade:1}|球潛入浪裡，浮上來時已經到眼前。
alpaca|草莓|羊駝|口水二傳|48|#f08bb0|5,9,7,7,4|6.1|1.06|.03|.02|#3a2418|.4|water|口水攻擊|any|{stun:1.3,charge:15}|對手被噴得睜不開眼，腳步大亂。
hedge|刺刺|刺蝟|帶刺發球|49|#9a7ae0|6,6,8,8,5|6.8|1.06|.01|.2|#2a1a14|.3|bolt|千針反射|receive|{reflect:1.0,speed:1.2,perfect:1}|豎起尖刺，把球快速彈回去。
capy|佛系|水豚|佛系防守|50|#c98f5a|6,8,8,6,6|5.2|.94|.014|-.04|#2a1a12|.6|water|溫泉時光|any|{charge:45,slow:.8}|泡一下溫泉，氣力回滿，世界都慢了下來。
`;
// ---- To rest an animal, put its id here: it disappears from the game and from its combos, and nothing is deleted.
// ---- (the twenty picked for a smaller first season: siam raccoon otter squirrel kanga boar buffalo serow sheep horse zebra rhino hippo polar parrot rooster toucan frog alpaca hedge)
export const BENCH = [];
export const EVERYONE = T.trim().split('\n').map((l, k) => {
  const [id, name, animal, role, num, col, st, spd, jump, fl, brow, iris, lid, el, sn, ph, fx, desc] = l.split('|');
  return { k, id, name, animal, role, num:+num, col, stats:st.split(',').map(Number), spd:+spd, jump:+jump, furLen:+fl, brow:+brow, iris, lid:+lid, el,
    skill:{ name:sn, phase:ph, fx:Object.fromEntries(fx.slice(1, -1).split(',').map(k => { const [a, b] = k.split(':'); return [a, +b]; })), desc } };
});
export const ROSTER = EVERYONE.filter(r => !BENCH.includes(r.id));
export const byId = Object.fromEntries(ROSTER.map(r => [r.id, r]));
export const STAT_NAMES = ['扣球', '舉球', '接球', '發球', '攔網'];
export const PHASE_NAMES = { spike:'扣球時', set:'舉球時', receive:'接球時', serve:'發球時', block:'攔網時', any:'隨時' };
