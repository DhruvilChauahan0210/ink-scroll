/**
 * Getting things ready while the page has nothing else to do. A model is cut up
 * the first time it is drawn, and a street full of them at once is a frame that
 * takes a quarter of a second. So the road is gone down before anybody is on
 * it, without drawing, and what stands along it is cut up a little at a time.
 */

import { madeOf, type Model } from './solid';

type Idle = { timeRemaining(): number };
/** Where a browser does not say when it is idle, it is asked for very little, now and then. */
const later = (f: (idle: Idle) => void) => {
  if (typeof requestIdleCallback !== 'undefined') { requestIdleCallback(f); return; }
  setTimeout(() => { const until = performance.now() + 9; f({ timeRemaining: () => Math.max(0, until - performance.now()) }); }, 50);
};

let asked = 0;
let last = '';
/**
 * `first` are the models wanted at once; `looks` draw a frame each, of what
 * comes next. Another `key` takes the place of the last one, and the same one
 * lets it get on with it.
 */
export function ahead(key: string, first: Model[], looks: (() => void)[]) {
  if (key === last) return;
  last = key;
  const mine = ++asked;
  const known = new Set(first);
  const queue = [...first];
  let at = 0;
  const go = (idle: Idle) => {
    if (mine !== asked) return;
    const left = () => idle.timeRemaining();
    for (;;) {
      if (queue.length) {
        if (!queue[0].ahead(left)) break;
        queue.shift();
      } else if (at === looks.length) return;
      else if (left() < 5) break;
      else for (const m of madeOf(looks[at++])) if (!known.has(m)) { known.add(m); queue.push(m); }
    }
    later(go);
  };
  later(go);
}
/** Nobody is going down it any more. */
export const enough = () => { asked++; last = ''; };
