/**
 * The hero's bridge: one leaning mast on two legs, one deck, and nothing but
 * straight lines between them. It is a model, not a picture: metres, x along
 * the deck (the mast's foot at 0, the span behind it), y up from the road, z to
 * its right, the same as the rest of the journey, which begins on its far bank.
 *
 * Its proportions come from the screen, so the first cable always runs from one
 * corner of the stage to the other. `look()` is the camera: out over the river
 * for the elevation the page opens on (turn 0), round to the road behind the
 * car (turn 1), and down it through the mast's legs (drive 1).
 */

import { clamp, lerp, part, soft, type P3, type Shot } from '../journey/stage';
import { glide, LEAVE, LINES } from './acts';

export type Seg = [P3, P3];
export type Side = 1 | -1;

export type Stage = {
  w: number;
  h: number;
  /** Screen place of the mast's foot in the elevation, and of the near edge of the road. */
  foot: number;
  deck: number;
  /** Pixels to the metre there, and how many of them its last lens is long. */
  metre: number;
  lens: number;
  /** In metres: how far the last cable lands from the foot, and where the mast ends. */
  span: number;
  top: [x: number, y: number];
};

/** To each side of the mast. */
export const CABLES = LINES / 2;
/** The road between its kerbs, half of it: two lanes each way. And the deck. */
export const ROAD = 6.7;
export const DECK = 7.4;
/** The slow lane's middle. The fast one is the lane of the road beyond. */
export const SLOW = 5.05;
/** Where two lanes have become one, for the road past the mast. */
const [WIDE, NARROW] = [-17, 3];
/** Metres right of the middle for whoever keeps to the slow lane, at `x`. */
export const slowLane = (x: number, fast: number) => lerp(SLOW, fast, soft(part(x, WIDE, NARROW)));
/** Where the line at the road's edge is painted: straight in, and on. */
export const TAPER: [number, number] = [WIDE - 2, NARROW + 2];
export const edgeLine = (x: number) => lerp(ROAD - 0.25, 3.62, part(x, ...TAPER));

/** Where the car waits until the page moves, at the side of its own half of the road; and metres right of the middle on its way in there and out again, into its lane. */
const SIDE = -5.6;
export const waitsAt = (s: Stage) => -s.span * 0.8;
export const pulledOver = (s: Stage, x: number, lane: number) => {
  const p = waitsAt(s);
  return x < p ? lerp(lane, SIDE, soft(part(x, p - 16, p - 3))) : lerp(SIDE, lane, soft(part(x, p, p + 12)));
};

/** How far up the mast its two legs are tied, and where they become one. */
const TIE: [number, number] = [0.45, 0.52];
const HEAD = 0.925;
const END = 1.035;

/** The camera over the river: how far off, and how high over the road. */
const OFF = 66;
const EYE = 1.92;
/** Along the deck, the elevation looks at a point this share of the span back. */
const BACK = 0.3;
/** How much larger the near edge of the deck is than its middle. */
const NEAR = OFF / (OFF - DECK);

/** From the room there is: under the nav, over the page's own row, and between its gutters. */
export function stageOf(r: { w: number; h: number; gutter: number; roof: number; deck: number }): Stage {
  const { w, h, gutter, roof, deck } = r;
  const upright = w < 720 && h > w;
  const foot = upright ? w * 0.7 : Math.min(w * 0.715, w - gutter - (deck - roof) * 0.42);
  const span = upright ? 30 : 38;
  const metre = (foot - gutter) / span / ((1 - BACK) * NEAR + BACK);
  const tall = (deck - roof) / END;
  return { w, h, foot, deck, span, metre, lens: (foot - gutter) * 0.9 * Math.min(h / tall, 3), top: [((w - gutter - foot) * 0.86) / metre, tall / metre] };
}

export function mast(s: Stage, low: number) {
  const [mx, my] = s.top;
  /** Up the mast, 0 … 1; under the road it goes on as straight. The lowest cable clears the road. */
  const share = (i: number) => lerp(0.17, 1, i / (CABLES - 1));
  /**
   * Each leg is a tapering box beside the road that leans in until the two meet
   * at the top. From the side they are one mast.
   */
  const corner = (u: number, back: 0 | 1, side: Side, inner: 0 | 1): P3 => {
    const wide = lerp(1.15, 0.62, u);
    return [mx * u + back * lerp(2.3, 0.85, u), my * u, side * (lerp(8.15, 0.36, u) + (inner ? -wide / 2 : wide / 2))];
  };
  const ring = (u: number, side: Side): P3[] => [corner(u, 0, side, 0), corner(u, 1, side, 0), corner(u, 1, side, 1), corner(u, 0, side, 1)];
  const between = (u: number, inner: 0 | 1): P3[] => [corner(u, 0, 1, inner), corner(u, 1, 1, inner), corner(u, 1, -1, inner), corner(u, 0, -1, inner)];
  return {
    /** A leg from its footing up to `rise` of the way; the tie; and the head both legs end in. */
    leg: (side: Side, rise = 1): [P3[], P3[]] => [ring(low / my, side), ring(lerp(low / my, HEAD, rise), side)],
    tie: [between(TIE[0], 1), between(TIE[1], 1)] as [P3[], P3[]],
    head: [between(HEAD, 0), between(END, 0)] as [P3[], P3[]],
    /** Places across a leg's outer face and its front one, for its joints. */
    joints: (side: Side): Seg[] => Array.from({ length: 11 }, (_, i) => (i + 1) / 12).filter((u) => u < HEAD).flatMap((u): Seg[] => [[corner(u, 0, side, 0), corner(u, 1, side, 0)], [corner(u, 0, side, 0), corner(u, 0, side, 1)]]),
    /**
     * Parallel in the elevation: mast and deck are cut in the same proportion.
     * `inner` is how far across the leg's front a cable is fixed: to the edge it
     * leaves by, as seen from where you are, so that none is drawn over the leg.
     */
    cable: (i: number, side: Side, inner = 0): Seg => {
      const u = share(i);
      const [a, b] = [corner(u, 0, side, 0), corner(u, 0, side, 1)];
      return [[a[0], a[1], lerp(a[2], b[2], inner)], [-s.span * u, 0.3, side * (DECK - 0.25)]];
    },
    landings: Array.from({ length: CABLES }, (_, i) => -s.span * share(i)),
    /** Where its foot is, at a height under the road. */
    foot: (y: number, back: 0 | 1, side: Side, inner: 0 | 1) => corner(y / my, back, side, inner),
  };
}
export type Mast = ReturnType<typeof mast>;

/** Where the car is as the drive ends: the first of the film. */
export const HANDED = 28;
/** The last place the camera has, clear of the tie over its head. */
const past = (s: Stage) => Math.max(8.7, s.top[0] * TIE[1] + 2.4);
const behind = (s: Stage) => -(s.span + 7);
/** Moving from the first notch of the wheel, and gathering speed. */
const gather = (going: number) => going * (0.45 + 0.55 * going);
/** The car stands until the page moves; it is out in its lane by the time you are behind it, and goes on from there without a stop, at the end as fast as the film. */
export function carAt(s: Stage, scrolled: number) {
  const [from, out] = [waitsAt(s), waitsAt(s) + 13];
  const [start, pass, end] = [20, 43, 146];
  return scrolled < LEAVE ? glide(part(scrolled, 0.006, LEAVE), from, out, start * LEAVE, pass * LEAVE) : glide(part(scrolled, LEAVE, 1), out, HANDED, pass * (1 - LEAVE), end * (1 - LEAVE));
}

/** `lean`: degrees round it and metres up, as the cursor asks. */
export function look(s: Stage, turn: number, going = 0, lean: [number, number] = [0, 0]): Shot {
  // Halfway round it looks at the car, not at the mast: both have to be in the picture.
  const aside = Math.sin(Math.PI * turn) ** 1.5;
  const pivot = (lerp(-BACK, -0.1, turn) - (s.w < s.h ? 0.12 : 0.2) * aside) * s.span;
  const dist = 1 / lerp(1 / OFF, 1 / (-0.1 * s.span - behind(s)), turn);
  const scale = lerp(s.metre * OFF, s.lens, turn) / dist;
  // Up over the parapet as it comes round, and down again behind the car.
  const lift = 7.5 * aside;
  const eye = Math.max(1.1, EYE + lift + lean[1]);
  const level = lerp(s.deck - EYE * s.metre * NEAR, s.h * 0.74, turn);
  return {
    at: [pivot + (past(s) - behind(s)) * gather(clamp(going)), eye, 0],
    yaw: 90 * turn + lean[0], pitch: 0, roll: 0, dist, scale,
    cx: lerp(s.foot - BACK * s.span * s.metre, s.w / 2, turn),
    // The road keeps its place: it is the horizon that goes up and down.
    cy: level - (eye - EYE) * scale * 0.84,
  };
}
export const along = ([a, b]: Seg, t: number): Seg => [a, [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]];
