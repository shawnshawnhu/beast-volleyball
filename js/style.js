// Everyone's own way of playing. Hitters each love one kind of set; the setter decides which kind the team lives on. When the two agree they are in tune.
// keys match the engine's tempo names: fast, wide (high), mid (short, tight to the net), back (from behind the attack line); mix = gives each hitter what they like
export const BALL = {
  fast:{ n:'快球', d:'又快又平，對手來不及攔，但一傳要接好' }, wide:{ n:'高球', d:'飛得高、時間多，最好打準，但對手也來得及攔' }, mid:{ n:'短球', d:'貼著網的短球，攔網很難對準，但角度小' }, back:{ n:'後排球', d:'從後排跳起來打，4 對 4 以上才有；人少時改打高球' }, mix:{ n:'看人托', d:'每個人愛什麼就托什麼，但準度低一點' } };
const L = { fast:'rabbit cheetah kanga eagle horse magpie parrot hedge panda squirrel frog shiba lcat otter redpanda', wide:'tiger rhino boar ele rooster gorilla buffalo polar hippo capy sloth turtle sheep alpaca monkey', mid:'fox croc lion siam bear giraffe koala serow cat deer pango hamster penguin raccoon owl', back:'wolf cloud shark zebra toucan' };
const S = { fast:'owl redpanda hamster penguin squirrel otter', mid:'cat zebra siam pango', mix:'raccoon toucan monkey' };
const inv = o => Object.fromEntries(Object.entries(o).flatMap(([k, v]) => v.split(' ').map(id => [id, k]))), LIKE = inv(L), SETS = inv(S);
export const likes = id => LIKE[id] ?? 'wide';
export const sets = id => SETS[id] ?? 'wide'; // anyone without a hand for setting just puts it up high
// what this setter sends this hitter, and whether it is the ball they love
export const sends = (setter, hitter, n) => { const k = sets(setter), l = likes(hitter); return k !== 'mix' ? k : l === 'back' ? 'wide' : l; };
export const tuned = (ball, hitter, n, pipe) => { const l = likes(hitter); return pipe ? l === 'back' : ball === l || l === 'back' && ball === 'wide' && n < 4; };
export const inTune = (setter, hitter, n) => setter !== hitter && (sets(setter) === 'mix' || tuned(sends(setter, hitter, n), hitter, n, likes(hitter) === 'back' && n > 3));
export const setSay = id => sets(id) === 'mix' ? '會看人托' : `愛托${BALL[sets(id)].n}`;
