// One question before the match and at time-outs: how do we play this? Who sets and who hits decides the kind of ball (style.js); this decides the attitude.
export const TEMPO = { bal:1, wide:1, mid:1, fast:1 }; // tempo names the engine accepts when a lesson fixes one
export const ATK = {
  hard:{ n:'猛攻', p:'扣球、發球都更用力', m:'失誤變多' },
  fast:{ n:'搶快', p:'球托得更快，對手攔網跟不上', m:'第一球沒接好就容易亂' },
  safe:{ n:'穩穩打', p:'不容易失誤，時機更好按', m:'扣球比較沒殺傷力' } };
export const DEF = {
  mark:{ n:'盯死牠', p:'全隊盯住一隻，讓牠很難打', m:'其他人會比較空' },
  net:{ n:'網前擋', p:'不管誰扣都跳起來擋', m:'後面空，怕輕吊和打穿' },
  floor:{ n:'後面接', p:'往後站，重扣也接得起來', m:'幾乎不攔網，對手很好扣' } };
// coach -> the card he teaches, and what that card stops costing
export const CARD = { chimp:['a', 'hard'], dolphin:['a', 'fast'], pig:['a', 'safe'], collie:['d', 'mark'], octo:['d', 'net'], crow:['d', 'floor'] };
export const CM = { chimp:{ er:{ hard:1.12 }, net:{ hard:1.2 } }, dolphin:{ rush:{ fast:.2 }, beat:{ fast:.32 } }, pig:{ pow:{ safe:1.01 } }, collie:{ rec:{ off:0 }, bon:{ off:-.03 }, wide:{ off:0 }, jump:{ off:-.02 } }, octo:{ rec:{ net:-.02 } }, crow:{ bon:{ floor:-.1 }, jump:{ floor:-.14 }, wide:{ floor:-.03 } } };
export const TAC0 = () => ({ o:'bal', a:'even', d:'even', k:0 }); // 'even' = nobody asked (lessons, practice)
export const TIMEOUTS = 2, TO_SEC = 30; // FIVB 2025-2028: two time-outs a set, 30 seconds each
export const MT = { pow:{ hard:1.09, safe:.97 }, er:{ hard:1.4, safe:.5 }, net:{ hard:1.7, safe:.3 }, win:{ hard:.98, fast:.92, safe:1.12 }, tempo:.88, beat:.2,
  rec:{ dbl:.13, off:-.05, read:.03, net:-.09, floor:.11 }, bon:{ dbl:.45, off:-.12, read:.02, net:.15, floor:-.2 }, wide:{ dbl:.6, off:-.06, read:.26, net:.22, floor:-.1 }, jump:{ dbl:.16, read:.16, net:.14, off:-.1, floor:-.3 } };
