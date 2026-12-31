// Plain-language readout of what a move does: when to press it, and what changes on court.
import { BONDS } from './bonds.js'; import { byId } from './roster.js';
const pc = v => Math.round((v - 1) * 100);
const D = {
  pw:v => pc(v) > 0 ? `威力 +${pc(v)}%` : null, speed:v => `球速 +${pc(v)}%`, pierce:() => '打穿攔網', steep:() => '近網直釘', decoy:v => `假球 ${v} 顆`, curve:v => v > 2.5 ? '超大轉彎' : '空中轉彎', fade:() => '球會隱形', float:() => '空中停頓',
  hi:(v, ph) => ph === 'block' ? '攔網更高' : '打點更高', wall:() => '網上立牆', wide:() => '攔網變寬', spring:() => '攔到彈更快', perfect:() => '必定接好', reflect:() => '直接彈回對面', bless:(v, ph) => ph === 'set' ? '舉球必到位' : '扣球必滿力', quick:() => '超快舉球',
  slow:() => '時間變慢', haste:() => '全隊加速', stun:() => '對手變慢', steal:v => `偷能量 ${Math.round(v * 100)}%`, charge:v => `能量 +${v}` };
export const effects = (fx, ph) => Object.entries(D).filter(([k]) => fx[k]).map(([k, f]) => f(fx[k], ph)).filter(Boolean);
export const WHEN = { spike:'球托給牠、準備扣球時', set:'輪到牠舉球時', receive:'對手的球飛向牠、準備接球時', serve:'輪到牠發球、拋球之前', block:'球在對手那邊、準備攔網時', any:'能量滿了隨時可以' };
export const SHORT = { spike:'扣球時', set:'舉球時', receive:'接球時', serve:'發球前', block:'攔網時', any:'隨時' };
export const bondsOf = id => BONDS.filter(b => b.m.includes(id)).map(b => ({ ...b, mates:b.m.filter(x => x !== id).map(x => byId[x].name) }));

// six families, by the moment the move goes off
export const TYPES = [
  { k:'spike', n:'強攻型', w:'扣球時', d:'扣得更重更快，或讓球轉彎、消失' }, { k:'set', n:'舉球型', w:'舉球時', d:'托出好球，隊友這次扣球更強' }, { k:'receive', n:'守護型', w:'接球時', d:'一定接得好，有的還直接彈回對面' },
  { k:'block', n:'鐵壁型', w:'攔網時', d:'手變高變寬，或在網上立一道牆' }, { k:'serve', n:'發球型', w:'發球前', d:'發出會轉彎、會消失的怪球' }, { k:'any', n:'支援型', w:'隨時', d:'全隊加速，或讓對手變慢' } ];
export const typeOf = k => TYPES.find(t => t.k === k);
