/**
 * The train's opening: the mouth of a great station hall, in metres. x is
 * forward, the way the express leaves, y up, z to its right; the track is the
 * film's own, whose first metre is a little past the hall. First you stand low
 * beside the line with the nose of the train coming out at you; then you come
 * round until the hall is square before you; and then it goes, close by you, and
 * you turn after it.
 */

import { through } from '../journey/film';
import { NOSE, RAIL } from '../journey/rail/seat';
import { DEG, lerp, part, soft, type P2, type P3, type Shot } from '../journey/stage';
import { glide, LEAVE } from './acts';

/** Where the middle of the first coach stands, and where the film has it. */
export const [STAND, OUT] = [-75, 40];
/** The mouth of the hall; how wide its vault is to one side, how high its walls and its crown are; how far it is from one rib to the next, and how many there are. */
export const [MOUTH, HALF, WALL, CROWN, BAY, BAYS] = [-82, 13, 4.6, 14.6, 10.4, 20];
/** The tip of the nose as it stands. */
const TIP = STAND + NOSE;

/** How far along it is: it stands until the hall is up, and is as fast as the film by the time that has it. */
export const trainAt = (scrolled: number) => glide(part(scrolled, LEAVE, 1), STAND, OUT, 0, 178 * (1 - LEAVE));

/* ── The camera ────────────────────────────────────────────────────────── */

export type Field = {
  w: number; h: number; upright: boolean;
  /** Beside the line: the focal length in pixels, where the nose is, and how far down the screen your eyes are. */
  first: { f: number; cx: number; cy: number };
  /** Square before the hall; and as the film takes over. */
  square: { f: number; cx: number; cy: number };
  last: { f: number; cx: number; cy: number };
};
/** Your eyes beside the line, and square before the hall. */
const [EYE, FRONT]: [P3, P3] = [[TIP + 9.4, 1.55, -10.4], [TIP + 27, 1.75, -4.4]];
/** Which way you look at first. */
const FIRST = 222;
/** The shot the film is left with, told from the train. */
export const LEFT = { at: [-2, 2.4, 0] as P3, yaw: 124, pitch: 10, dist: 44, size: 27, cx: 0.5, cy: 0.6 };

/** From the room there is: under the headline, and over the page's own row. */
export function fieldOf(r: { w: number; h: number; nav: number; type: { x: number; y: number; w: number; h: number }[]; row: number; upright: boolean }): Field {
  const { w, h, nav, type, row, upright } = r;
  const foot = Math.max(...type.map((l) => l.y + l.h));
  const u = (Math.min(w, h * 1.6) / 1000) * (h > w ? lerp(1, 1.5, part(h / w, 1, 1.9)) : 1);
  // The rail beside you has to stay over the row; and the crown of the hall under the bar, or under the headline.
  const top = upright ? foot + 10 : nav + 6;
  const eye = (f: number) => row - 14 - ((EYE[1] - RAIL) * f) / 8.2;
  let f = 1100;
  while (f > 200 && eye(f) - (CROWN + 1.6 - EYE[1]) * (f / 27.6) < top) f -= 6;
  // The tower on the far side has to be clear of the headline.
  const [dx, dz] = [MOUTH - EYE[0], HALF + 7 - EYE[2]];
  const [c, s] = [Math.cos(FIRST * DEG), Math.sin(FIRST * DEG)];
  const seen = (x: number, z: number) => (f * (x * c + z * s)) / (x * s - z * c);
  const tower = seen(dx, dz);
  // On an upright phone the near one is out of the picture.
  const cx = upright ? Math.min(w * 0.36, w + 6 - seen(dx, -HALF - EYE[2])) : Math.max(w * 0.3, Math.min(w * 0.36, 640), Math.max(...type.map((l) => l.x + l.w)) + 26 - tower);
  // Square before it: as large as the screen has room for.
  const cy = upright ? h * 0.66 : h * 0.77;
  const deep = FRONT[0] - MOUTH;
  const f2 = deep * Math.min((cy - nav - 10) / (CROWN + 3 - FRONT[1]), (w * (upright ? 1.02 : 0.9)) / (HALF * 2 + 5));
  return {
    w, h, upright, first: { f, cx, cy: eye(f) }, square: { f: f2, cx: w / 2, cy },
    last: { f: LEFT.size * u * LEFT.dist, cx: LEFT.cx * w, cy: LEFT.cy * h },
  };
}

/** Where you are and which way you look, by how far it has gone: aside as it comes, round with it as it passes, and up after it. */
const way = (eyeTo: P3) => {
  const x: P2[] = [[0, FRONT[0]], [0.2, FRONT[0] + 1.5], [0.5, FRONT[0] + 6], [1, eyeTo[0]]];
  const y: P2[] = [[0, FRONT[1]], [0.24, 1.9], [0.5, 2.7], [0.78, 6.2], [1, eyeTo[1]]];
  const z: P2[] = [[0, FRONT[2]], [0.2, -8.4], [0.42, -10.6], [0.7, -15], [1, eyeTo[2]]];
  return (g: number): P3 => [through(x, g), through(y, g), through(z, g)];
};
const YAWS: P2[] = [[0, 266], [0.1, 262], [0.3, 226], [0.46, 186], [0.66, 140], [1, LEFT.yaw]];
const PITCHES: P2[] = [[0, 0], [0.3, 0.6], [0.55, 2.6], [1, LEFT.pitch]];

/** `turn` is the way round before the hall, `going` the way after the train. `lean` is what the cursor asks. */
export function look(f: Field, turn: number, going: number, lean: P2 = [0, 0]): Shot {
  const [cy, sy] = [Math.cos(LEFT.yaw * DEG), Math.sin(LEFT.yaw * DEG)];
  const [cp, sp] = [Math.cos(LEFT.pitch * DEG), Math.sin(LEFT.pitch * DEG)];
  const end: P3 = [OUT + LEFT.at[0] - sy * cp * LEFT.dist, RAIL + LEFT.at[1] + sp * LEFT.dist, cy * cp * LEFT.dist];
  // Round before it in a bow, and then away from it.
  const eye = going > 0 ? way(end)(going) : ([0, 1, 2].map((i) => lerp(EYE[i], FRONT[i], turn)) as P3);
  if (going <= 0) { eye[0] += 5 * Math.sin(Math.PI * turn); eye[2] -= 3.4 * Math.sin(Math.PI * turn); }
  const yaw = (going > 0 ? through(YAWS, going) : lerp(FIRST, 266, turn)) + lean[0] * 0.5;
  const pitch = going > 0 ? through(PITCHES, going) : 0;
  const [a, b, c] = [f.first, f.square, f.last];
  const pick = (k: 'f' | 'cx' | 'cy') => { const g = (x: number) => (k === 'f' ? Math.log(x) : x); const v = going > 0 ? lerp(g(b[k]), g(c[k]), soft(part(going, 0.02, k === 'cy' ? 0.7 : 0.42))) : lerp(g(a[k]), g(b[k]), turn); return k === 'f' ? Math.exp(v) : v; };
  const dist = lerp(16, LEFT.dist, soft(part(going, 0.2, 1)));
  const [s, k] = [Math.sin(yaw * DEG), Math.cos(yaw * DEG)];
  const up = lean[1] * 0.35;
  return {
    at: [eye[0] + s * Math.cos(pitch * DEG) * dist, eye[1] + up - Math.sin(pitch * DEG) * dist, eye[2] - k * Math.cos(pitch * DEG) * dist],
    yaw, pitch, roll: 0, dist, scale: pick('f') / dist, cx: pick('cx'), cy: pick('cy'),
  };
}
