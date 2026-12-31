// How readable each athlete is when they attack: the share of looks that are honest. Straight shooters stare where they hit; tricksters look one way and hit the other.
const L = {
  .92:'tiger boar rhino buffalo gorilla shiba hamster rooster',
  .82:'bear ele lion kanga horse polar eagle penguin squirrel rabbit hedge pango hippo',
  .7:'deer redpanda koala sheep giraffe frog cheetah serow panda sloth turtle toucan wolf',
  .55:'zebra otter alpaca parrot siam owl capy shark',
  .4:'fox monkey raccoon cat lcat cloud magpie croc' };
export const HONEST = Object.fromEntries(Object.entries(L).flatMap(([v, s]) => s.split(' ').map(id => [id, +v])));
export const honestWord = id => { const v = HONEST[id] ?? .7; return v > .85 ? '超老實：看哪裡就打哪裡' : v > .75 ? '老實：大多看哪打哪' : v > .6 ? '普通：偶爾會騙' : v > .5 ? '會騙人：眼神只能信一半' : '老千：常常看東打西'; };
