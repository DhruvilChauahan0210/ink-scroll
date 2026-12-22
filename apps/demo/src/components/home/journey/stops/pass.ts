import { readout, weighbridge } from '../built';
import { at, type Ctx, type Scene } from '../film';
import { garage } from '../garage';
import { drawFields, drawTrail, LANE, makeRoad } from '../land';
import { across, ADVICE, BENDS, CHEVRON_LEFT, CHEVRON_RIGHT, mountain, type Hill, type Post } from '../mountain';
import { country, paint, plants, stand, type Stand, surfaceOf, thing, trail, vehicle } from '../props';
import type { Model } from '../solid';
import { face, lerp, part, plane, soft, trace } from '../stage';
import { RIGID, truck } from '../truck';
import { WALL } from './village';

/* ── 4. The mountain, and the lorry, to the weighbridge ────────────────── */

export const WALL_2: Stand = { ...WALL, s: 10 };
export const SCALE: Stand = { what: weighbridge, s: 468, z: -15, turn: 34 };
/** Where the rock starts and where it is behind you, and the walls that hold its foot. */
const HILL: Hill = { from: 63, until: 414, seed: 4, held: [[99, 144], [198, 297]] };
/** Out from behind him, past him, and back in once he is well behind. */
const over = (s: number) => lerp(LANE, -LANE, soft(part(s, 150, 186)) - soft(part(s, 326, 358)));
/** How far ahead of you the lorry is: he is climbing in second. For a hundred metres of it you are side by side. */
const GAP: Scene['run'] = [[40, 74], [120, 38], [180, 10.4], [208, -2.6], [255, -4.4], [304, -5.8], [328, -13], [350, -23], [400, -54], [456, -100]];
const gap = (s: number) => (s < 40 ? 74 : at(GAP, s));

/** Where the level ground stops and the valley starts. */
const RIM = [[63, 5.3], [63, 9], [62.4, 15], [63, 24], [62, 38], [63, 60], [62.5, 134]];

/**
 * What the car weighs, in its own line: the red behind it breaks off for the
 * number, which comes out from under its tail a letter at a time, follows it for
 * as long as the lorry is alongside, and is left behind on the road.
 */
const SAID = {
  /** Where it starts to come and is all there; where it stops following, and over how far. */
  from: 198, until: 217, stays: 301, over: 14,
  /** Between the tail and the last letter, and between a letter and the line. */
  gap: 0.75, clear: 0.6,
  /** Metres to a letter's size along the road and across it: it is read from the side, low down. */
  long: 1.95, deep: 3.1, small: [0.46, 0.8],
};
/** How wide each letter is, of its size. */
const WIDE: Record<string, number> = { 1: 0.43, '.': 0.27, ' ': 0.24, K: 0.655, B: 0.65 };
const written = (c: Ctx) => {
  const { pen, v, road, s } = c;
  const { tail } = garage.ride;
  const text = `${c.facts.kb} KB`;
  const wide = [...text].map((l) => (WIDE[l] ?? 0.59) * SAID.long);
  const all = wide.reduce((a, b) => a + b, 0);
  const late = Math.max(0, s - SAID.stays);
  // Its end, from the tail of the car.
  const end = lerp(all, -SAID.gap, soft(part(s, SAID.from, SAID.until))) - (late < SAID.over ? late ** 2 / (2 * SAID.over) : late - SAID.over / 2);
  const start = s - tail + end - all;
  const line = (a: number, b: number) => drawTrail(pen, v, road, a, b, PASS.lane);
  if (s < SAID.from) { trail(c, 110); return; }
  line(s - 110, start - SAID.clear);
  line(start + all + SAID.clear * 0.7, s - tail);
  const say = (what: string, d: number, z: number, [long, deep]: number[], letter: 'word-red' | 'mono', there: number) => {
    if (there <= 0.02) return;
    const [o, a, b] = [road.side(d, z, 0.02), road.side(d - 0.5, z, 0.02), road.side(d + 0.5, z, 0.02)];
    const over = road.side(d, z - deep / long, 0.02);
    const m = plane(v, o, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], [over[0] - o[0], over[1] - o[1], over[2] - o[2]], long);
    if (m && m[0] > 0) pen.word(what, m, letter, there);
  };
  let d = start;
  [...text].forEach((l, i) => { const at = d + wide[i] / 2; d += wide[i]; if (l !== ' ') say(l, at, 2.52, [SAID.long, SAID.deep], 'word-red', part(s - tail - at, -0.5, 0.1)); });
  say('SVG-SCROLL-DRAW', start + all / 2, 3.45, SAID.small, 'mono', part(-end, 0, SAID.gap));
};

export const PASS: Scene = {
  id: 'pass', lane: over, run: [[0, -6], [0.1, 14], [0.88, 430], [1, 456]],
  road: makeRoad(480, (s) => (s < 60 ? 0 : -0.4 * Math.sin((s - 60) / 36)) * (s > 380 ? Math.max(0, 1 - (s - 380) / 40) : 1), (s) => 11 * soft(part(s, 50, 260)) + 3 * Math.sin(Math.min(420, Math.max(0, s)) / 67)),
  stops: [[1, 'The weighbridge', 452]],
  keys: [
    { q: 0.13, at: [4, 1.6, 0], yaw: 80, pitch: 12, dist: 24, size: 46, cx: 0.5, cy: 0.68 },
    { q: 0.26, yaw: 90, pitch: 12, dist: 13, size: 76, cx: 0.5, cy: 0.7 },
    { q: 0.37, at: [3, 1.2, 0], yaw: 60, pitch: 13, dist: 20, size: 52, cx: 0.5, cy: 0.7 },
    // Side by side: over the drop and well above, so that his number stands up and yours lies on the road under it.
    { q: 0.47, at: [-3.7, 2.2, -1.2], yaw: 9, pitch: 23, dist: 25, size: 51, cx: 0.5, cy: 0.56 },
    { q: 0.645, at: [-3.9, 2.2, -1.2], yaw: -3, pitch: 23, dist: 25, size: 51, cx: 0.5, cy: 0.56 },
    { q: 0.72, at: [-3, 1.6, 0], yaw: -26, pitch: 12, dist: 24, size: 48, cx: 0.54, cy: 0.66 },
    { q: 0.83, at: [9, 3, -3], yaw: 58, pitch: 8, dist: 28, size: 37, cx: 0.44, cy: 0.58 },
    { q: 0.89, at: [16, 5, -7], yaw: 56, pitch: 6, dist: 42, size: 26, cx: 0.44, cy: 0.52 },
  ],
  from: (r) => surfaceOf(PASS.road, WALL_2, r.shape),
  to: (r) => surfaceOf(PASS.road, SCALE, r.shape),
  draw: (c) => {
    const { pen, v, w, h, road, s, facts } = c;
    country(c, { seed: 4, ridges: 1.3, woods: 0.7, fields: false, birds: true });
    across(pen, v);
    readout.text = c.q < 0.8 ? '00 000 kg' : `${facts.kb} KB`;
    const level = (a: number, b: number, z: number) => pen.path(face(v, [road.side(a, z), road.side(b, z), road.side(b, z + 130), road.side(a, z + 130)]), 'earth');
    const him = s + gap(s);
    const lorry = vehicle(c, truck(`${facts.gsapKb} KB`, 'GSAP + SCROLLTRIGGER + DRAWSVG'), him, LANE, false, (c.car.rolled ?? 0) * 0.86);
    const mark = (m: Model, d: number, z: number): Post => ({ s: d, z, draw: thing(c, m, d, z).draw });
    const [behind, before] = [s < 250, s > 230];
    mountain({ pen, v, w, h, road, s }, HILL, {
      rides: [
        { from: him - 7.4, until: him + 5.7, z: LANE, draw: lorry.draw },
        { from: s - 2, until: s + 2, z: over(s), draw: () => { written(c); paint(c, []); } },
      ],
      posts: [
        mark(BENDS, 90, -4.75),
        ...[120, 135, 150, 165, 180].map((d) => mark(CHEVRON_LEFT, d, 4.35)), ...[222, 237, 252, 267, 282].map((d) => mark(CHEVRON_RIGHT, d, -4.9)),
      ],
      flat: [
        { ground: () => { if (!behind) return; level(s - 70, HILL.from, 4.6); pen.path(trace(v, RIM.map(([d, z]) => road.side(d, z))), 'detail', 0.5); drawFields(pen, v, road, s, { seed: 4, ahead: 34 - s, alpha: 1 - part(s, 60, 110) }); }, items: !behind ? [] : [
          stand(c, WALL_2, 'from'), thing(c, ADVICE, 60, -6.8),
          ...plants(c, [
            { kinds: ['grass', 'bush'], every: 3.4, z: -6.4, wide: 1.4, tall: [0.35, 0.8], seed: 41 }, { kinds: ['grass', 'bush'], every: 4.2, z: 7, wide: 1.4, tall: [0.4, 0.8], seed: 42 },
            { kinds: ['round', 'pine', 'banyan'], every: 12, z: -38, wide: 14, tall: [7, 12], seed: 47 }, { kinds: ['round', 'pine', 'pine'], every: 13, z: 17, wide: 7, tall: [6, 11], seed: 46, clear: [[-200, 40]] },
          ], { behind: 60, until: 61 }),
        ] },
        { ground: () => { if (!before) return; level(HILL.until, s + 200, 4.6); drawFields(pen, v, road, Math.max(s, 478), { seed: 4 }); }, items: !before ? [] : [
          stand(c, SCALE, 'to'), thing(c, RIGID, 486, -27, -90), thing(c, RIGID, 500, -27, -90),
          ...plants(c, [
            { kinds: ['grass', 'rock', 'grass', 'bush'], every: 3.4, z: -6.4, wide: 1.4, tall: [0.35, 0.8], seed: 41 }, { kinds: ['grass', 'bush'], every: 4.2, z: 6.8, wide: 1.2, tall: [0.4, 0.8], seed: 42 },
            { kinds: ['round', 'pine', 'pine'], every: 13, z: 17, wide: 7, tall: [6, 11], seed: 46, clear: [[430, 520]] }, { kinds: ['round', 'pine', 'banyan'], every: 12, z: -38, wide: 14, tall: [7, 12], seed: 47 },
          ], { from: 418 }),
        ] },
      ],
    });
  },
};
