// How fifty athletes are laid out for choosing: five positions of ten, the easy ones to play first, and a few ready-made teams.
import { byId, ROSTER } from './roster.js';
export const POS = [
  { n:'主攻', d:'負責扣球得分', m:['tiger', 'rabbit', 'rhino', 'fox', 'wolf', 'cheetah', 'cloud', 'kanga', 'boar', 'croc'] },
  { n:'舉球', d:'把球托給主攻', m:['deer', 'owl', 'redpanda', 'cat', 'raccoon', 'sheep', 'zebra', 'alpaca', 'toucan', 'monkey'] },
  { n:'防守', d:'把對手的球接起來', m:['lcat', 'turtle', 'penguin', 'shiba', 'pango', 'otter', 'hamster', 'sloth', 'frog', 'capy'] },
  { n:'攔網', d:'在網前擋下扣球', m:['bear', 'giraffe', 'panda', 'koala', 'buffalo', 'polar', 'serow', 'hippo', 'gorilla', 'squirrel'] },
  { n:'發球', d:'靠發球直接搶分', m:['magpie', 'ele', 'lion', 'shark', 'siam', 'parrot', 'rooster', 'eagle', 'horse', 'hedge'] } ].map(p => ({ ...p, m:p.m.filter(id => byId[id]) }));
export const STAR = 3; // the first few of each position are the ones to start with
export const NEED = [0, 1, 2, 3, 0, 2]; // what each seat of a team is for
export const posOf = id => POS.findIndex(p => p.m.includes(id));
export const shown = p => p < 0 ? ROSTER.map(r => r.id) : POS[p].m;
// the first 2, 3 or 4 of every list already make a sensible team
export const TEAMS = [
  ['台灣特有隊', '山海都打過，什麼都會一點', 'cloud deer lcat bear magpie pango'], ['貓科突擊隊', '又快又兇，攻擊第一', 'tiger cat lcat lion cheetah siam'], ['大地重砲隊', '力氣最大，一球一個洞', 'rhino toucan hippo buffalo ele gorilla'], ['水邊防守隊', '打不死，慢慢磨贏你', 'croc capy turtle hippo shark otter'],
  ['空軍俯衝隊', '發球和俯衝都很準', 'eagle owl penguin parrot magpie rooster'], ['月夜群狩隊', '花招多，專打沒人的地方', 'wolf raccoon shiba bear fox lcat'], ['毛球可愛隊', '看起來軟，跑起來超快', 'rabbit redpanda hamster squirrel hedge koala'], ['草原奔馳隊', '速度快，網前又高', 'kanga zebra horse giraffe lion cheetah'] ].map(([n, d, m]) => ({ n, d, m:m.split(' ') })).filter(t => t.m.every(id => byId[id]));
