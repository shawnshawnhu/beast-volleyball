// Six coaches. Each one repairs the weak side of one card, so choosing a coach is choosing a way to play.
import { byId } from './roster.js'; import { PERSONA } from './persona.js'; import { LID } from './chars.js'; import { ATK, DEF } from './tactics.js';
export { CARD } from './tactics.js'; import { CARD } from './tactics.js';
const T = `
dolphin|小波|瓶鼻海豚|快攻教練|第一球歪了，照樣快得起來|頭腦轉得比球快|#4fa8d8|1.12|0|.12|#24344a|.3|hyper|快！球不等人！|「快一點，再快一點！」|漂亮，就是這個速度！|沒關係，下一球更快！|別想太多，球一到手就出去！
chimp|博士|黑猩猩|強攻教練|用力打，失誤也變少|看過一萬場比賽|#c4553a|1.02|.02|.34|#7a4a22|.45|proud|放膽打，我算過角度了。|「力氣要用對地方。」|角度剛剛好！|手腕再多轉一點！|放心用力，角度我算好了！
pig|福哥|家豬|穩健教練|打得穩，扣球一樣有力|從來不急|#e58c86|1.0|0|.1|#5a3a34|.4|zen|慢慢來，比較快。|「先把會的做好。」|很好，照這樣打。|沒事沒事，下一球。|不急，一球一球來。
collie|阿牧|邊境牧羊犬|盯人教練|盯住一隻，其他人也顧得到|眼睛不會離開目標|#3fa66a|1.02|.026|.4|#8fc4e8|.4|focus|我盯著牠，一步都跑不掉。|「看牠的肩膀，不要看球。」|看吧，我就說牠會打那裡！|牠換方向了，跟上！|我來看住牠，你們照位置站！
octo|八爪|章魚|攔網教練|大家都跳，後面也接得到|八隻手一起比手勢|#d2503a|1.04|0|.16|#f0c24a|.5|goofy|手舉高！我示範八次！|「手，手，手，還有手！」|擋得好！八隻手給你拍！|手再高一點！|全部舉手！後面我也看著！
crow|墨爺|巨嘴鴉|防守教練|退後接，網前還是有人擋|站得高，看得遠|#5a6ab8|1.0|.012|.3|#c8b48a|.5|cool|球會落在哪，我早就看到了。|「往後半步，等它。」|位置對了，就接得到。|落點看清楚，別急。|往後站，網前留一隻就好。
`;
export const COACHES = T.trim().split('\n').map(l => { const [id, name, animal, role, fix, trait, col, scale, fl, brow, iris, lid, stance, pick, motto, win, lose, to] = l.split('|');
  const [k, card] = CARD[id], r = { id, name, animal, role, fix, trait, col, pick, motto, win, lose, to, k, card, cardName:(k === 'a' ? ATK : DEF)[card].n, coach:true, num:0, furLen:+fl, brow:+brow, iris, lid:+lid };
  byId[id] ??= r; PERSONA[id] ??= { scale:+scale, stance:stance === 'focus' ? 'cool' : stance, props:[], title:trait, sel:motto, sk:motto, win }; LID[id] ??= { dolphin:'#5d86a3', chimp:'#cf9c7c', pig:'#e9a59c', collie:'#1b1b20', octo:'#b53a2a', crow:'#15161b' }[id]; return r; });
export const coachOf = id => COACHES.find(c => c.id === id) ?? null;
// who suits this line-up, and why, in one line
export function suits(P) { const n = P.length, av = i => P.reduce((a, p) => a + p.stats[i], 0) / n, top = i => P.slice().sort((a, b) => b.stats[i] - a.stats[i])[0], S = top(1), B = top(4), H = top(0), R = top(2);
  const L = [[S.stats[1] - 8 + (av(2) - 6) * .6, 'dolphin', `${S.name}舉球 ${S.stats[1]}，適合打快`], [H.stats[0] - 8.6 + (av(0) - 6.8) * .8, 'chimp', `${H.name}扣球 ${H.stats[0]}，火力夠`], [B.stats[4] - 8.8 + (av(4) - 5.6) * .8, 'octo', `${B.name}攔網 ${B.stats[4]}，擋得住`], [R.stats[2] - 8.8 + (av(2) - 6.4) * .9, 'crow', `${R.name}接球 ${R.stats[2]}，守得住`], [.35, 'pig', '能力平均，靠少失誤贏']]; L.sort((a, b) => b[0] - a[0]); return { id:L[0][1], why:L[0][2] }; }
