// The chairman of the association. He is nobody's player: he comes out once, to hand over the cup.
import { byId } from './roster.js'; import { PERSONA } from './persona.js'; import { LID } from './chars.js';
export const CHAIR = byId.walrus ??= { id:'walrus', name:'海伯', animal:'海象', role:'理事長', coach:true, suit:true, num:0, furLen:0, brow:.06, iris:'#5a4632', lid:.46, browCol:'#f1eee6', browK:2.1 };
PERSONA.walrus ??= { scale:1.16, stance:'zen', props:[], title:'排球協會理事長', sel:'', sk:'', win:'' }; LID.walrus ??= '#7e5644';
