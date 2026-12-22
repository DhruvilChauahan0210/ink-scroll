/**
 * The plane at the bridge. While nobody scrolls it flies laps: in from the
 * left, low over the river, under the deck between the last pier and the mast,
 * up on this side, once round a barrel, and away over your head. A lap has a
 * clock of its own: however fast anybody scrolls, it is as quick as a plane.
 * Which way it points comes out of the way it goes, so it never slides. As the
 * camera comes round behind it, it comes in over your head once more, down onto
 * the line over the road that goes through the mast's legs and off the bridge.
 */

import { DECK } from '../art/bridge';
import { afloat, UNDER, WATER, type Bridged, type Flyer } from './pier';
import { drawPlane, drawShade, NEAR } from './plane';
import { placed, type Pose } from './solid';
import { FLY } from './garage';
import { clamp, DEG, lerp, part, soft, trace, type P3, type Pen, type View } from './stage';

/** How it is flown, every quarter of a second: metres a second, the way it heads (0 along the road, 90 out from under it, towards you), how steeply up, and how far over to its right. */
const FLOWN: [fast: number, heading: number, up: number, bank: number][] = [
  [76, -4, 0, 20], [76, -1, 0, 31], [76, 2, -1, 40], [76, 6, -2, 48], [75, 13, -4, 56], [73, 23, -7, 61], [70, 35, -10, 63], [65, 49, -11, 61], [59, 63, -10, 54], [53, 76, -8, 42], [47, 86, -4, 24], [43, 90, 0, 7],
  [40, 90, 0, 0], [38, 90, 0, 0], [36, 90, 0, 0], [34, 90, 3, 0],
  [29, 90, 20, 0], [24, 90, 35, 0], [20, 90, 40, 0], [18.5, 90, 40, 0], [18, 90, 39, 0], [18.5, 90, 38, 0], [19.5, 90, 36, 0], [21, 90, 34, 0], [24, 90, 32, 0], [28, 90, 30, 0], [32, 90, 30, 0], [35, 90, 30, 0],
];
const STEP = 0.25;
/** When it is under the middle of the deck, and how long it is flown. */
export const [AMID, OVER] = [3.12, (FLOWN.length - 3) * STEP];
/** The roll: when, and how wide the nose swings round, in degrees. And when it turns towards you. */
const [ROLL, SWING, TURN] = [[3.55, 5.15], 10, [3.22, 4.35]] as const;
/** One metre of the plane in the bridge's, and how high its middle is over the road down there. */
const [SIZE, LOW] = [0.88, -3.23];

/** The table, with every corner taken off it. */
const flown = (t: number, k: number) => {
  const u = Math.min(FLOWN.length - 3, Math.max(0, t / STEP));
  const [i, f] = [Math.min(FLOWN.length - 4, Math.floor(u)), u - Math.min(FLOWN.length - 4, Math.floor(u))];
  const w = [(1 - f) ** 3, 3 * f ** 3 - 6 * f * f + 4, -3 * f ** 3 + 3 * f * f + 3 * f + 1, f ** 3];
  return w.reduce((s, q, j) => s + (q * FLOWN[i + j][k]) / 6, 0);
};
/** How far round it is in its roll, to its right. */
const round = (t: number) => 360 * soft(part(t, ...ROLL));
/** Which way it goes: across, and up. `aim` is how far it turns, once it is out, to come over your head wherever you are by then. */
const way = (t: number, aim: number): [heading: number, up: number] => {
  const a = round(t) * DEG;
  const up = flown(t, 2) + SWING * Math.sin(a);
  return [flown(t, 1) + aim * soft(part(t, ...TURN)) + (SWING * (1 - Math.cos(a))) / Math.cos(up * DEG), up];
};
/** Degrees from its way out to the camera, less what the roll takes it aside. */
export const aimed = (eye: P3, x: number) => clamp((Math.atan2(eye[2] - 14, eye[0] - x) / DEG - 96) * 1.25, -14, 75);
/** Where that takes it, a hundred times a second, from the middle of the gap under the deck. */
const FINE = 100;
let been: { aim: number; at: P3[] } | null = null;
const path = (aim: number): P3[] => {
  if (been?.aim === aim) return been.at;
  const at: P3[] = [[0, 0, 0]];
  for (let i = 0; i < OVER * FINE; i++) {
    const t = (i + 0.5) / FINE;
    const [[h, up], d] = [way(t, aim), flown(t, 0) / FINE];
    const [x, y, z] = at[i];
    at.push([x + d * Math.cos(up * DEG) * Math.cos(h * DEG), y + d * Math.sin(up * DEG), z + d * Math.cos(up * DEG) * Math.sin(h * DEG)]);
  }
  const [x, y, z] = at[Math.round(AMID * FINE)];
  been = { aim, at: at.map((p): P3 => [p[0] - x, p[1] - y, p[2] - z]) };
  return been.at;
};
/** The plane at a moment, `x` metres along the bridge from the mast where it goes under. */
export const flying = (t: number, x: number, aim: number): Pose => {
  const all = path(aim);
  const u = Math.min(all.length - 1.001, Math.max(0, t * FINE));
  const [p, q, f] = [all[Math.floor(u)], all[Math.floor(u) + 1], u % 1];
  // The nose goes first.
  const [heading, up] = way(Math.min(OVER, t + 0.08), aim);
  return { at: [x + lerp(p[0], q[0], f), LOW + lerp(p[1], q[1], f), lerp(p[2], q[2], f)], heading, pitch: up + 2, roll: flown(t, 3) + round(t) + aim * 0.5 * Math.sin(Math.PI * part(t, 3.45, 4.8)), size: SIZE };
};
/** Midway between the last pier and the mast's near corner. */
export const gap = (b: Pick<Bridged, 'piers'>) => (b.piers[b.piers.length - 1] - 0.45) / 2;

/** What of it could still be behind the deck when the rest is out: its fin, its tail, its wing, its propeller. */
const CORNERS: P3[] = [[-4.55, 1.35, 0], [-5.03, 1.1, 0], [-4.5, 0.1, 1.52], [-4.5, 0.1, -1.52], [-1.1, 0.7, 5.08], [-1.1, 0.7, -5.08], [1.93, 0.95, 0]];
/** Where the air comes off its wing; and how long that is to be seen, in seconds, and in how many lengths it goes. */
const TIPS: P3[] = [[-0.6, 0.67, 5.08], [-0.6, 0.67, -5.08]];
const [HANGS, LENGTHS] = [0.8, 4];

/** The line it writes: how long that hangs there, in seconds, and in how many lengths it goes; and where it comes out. */
const [INK, PIECES] = [2.3, 11];
const OUTLET: P3 = [-5.05, 0.24, 0];

/** All there is to see of it `t` seconds into its lap, for whoever draws the bridge. */
export function flyer(pen: Pen, v: View, b: Bridged, t: number, aim: number, opacity: number): Flyer {
  const x = gap(b);
  const pose = flying(t, x, aim);
  const w = placed(pose);
  /** How fast what the deck hides goes down, metre by metre behind its near edge. */
  const slope = (v.eye[1] - UNDER) / Math.max(0.1, v.eye[2] - DECK);
  const out = ([, y, z]: P3) => z > DECK || y < UNDER - (DECK - z) * slope;
  const place = (z: number, pts: P3[]) => (!afloat(v) || z < -DECK - 4 ? 'past' : pts.every(out) ? 'over' : 'under');
  const here = place(pose.at[2], CORNERS.map(w.pt));
  /** What hangs in the air behind it, the oldest first. */
  const behind = (hangs: number, n: number, i: number, from: P3[]) => {
    const [a, z] = [n - i, n - i - 1].map((k) => t - (k / n) * hangs);
    if (z <= 0 || a >= OVER) return [];
    const past = Array.from({ length: 8 }, (_, j) => placed(flying(clamp(lerp(a, z, j / 7), 0, OVER), x, aim)));
    return from.map((q) => past.map((p) => p.pt(q)));
  };
  const lines = [
    ...Array.from({ length: PIECES }, (_, i) => ({ ink: 'trail' as const, much: Math.min(1, ((i + 0.6) / PIECES) * 1.8), l: behind(INK, PIECES, i, [OUTLET]) })),
    ...Array.from({ length: LENGTHS }, (_, i) => ({ ink: 'thin' as const, much: ((i + 0.6) / LENGTHS) * 0.8, l: behind(HANGS, LENGTHS, i, TIPS) })),
  ].filter((q) => q.l.length).map((q) => ({ ...q, place: place(q.l[0][4][2], q.l.map((p) => p[0])) }));
  return {
    x: pose.at[0],
    draw: (where) => {
      // The lower it is, the darker the water under it.
      const low = 1 - part(pose.at[1] - WATER, 1.5, 11);
      if (where === 'past' && low > 0) drawShade(pen, v, pose, WATER, opacity * low * 0.6);
      for (const q of lines) if (q.place === where) pen.path(q.l.map((l) => trace(v, l)).join(''), q.ink, opacity * q.much);
      if (here === where && t < OVER) drawPlane(pen, v, pose, t, opacity);
    },
  };
}

/* ── And over the deck ─────────────────────────────────────────────────── */

/** How far short of its place there it is, `u` from 1 down to 0: from behind you, and higher than your head. */
const short = (u: number): P3 => [-80 * u ** 1.2, 30 * u ** 1.8, 40 * u ** 2.2];
const settling = (to: Pose, u: number): Pose => {
  if (u <= 0) return to;
  const [p, a, b] = [short(u), short(u + 0.01), short(Math.max(0, u - 0.01))];
  const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  return { ...to, at: [to.at[0] + p[0], to.at[1] + p[1], to.at[2] + p[2]], heading: (to.heading ?? 0) + Math.atan2(z, x) / DEG, pitch: (to.pitch ?? 0) + Math.atan2(y, Math.hypot(x, z)) / DEG, roll: (to.roll ?? 0) + 30 * soft(part(u, 0, 0.5)) };
};
/** Nearer than this it is between the cables, and not outside them. */
const IN = 0.42;

/** Where in the hero's scroll a lap is called, and where the headline has the sky it climbs into: there it waits until that is as good as gone. */
const [CALL, WAITS] = [0.03, 0.1];
/** From where to where in it the plane comes in over the deck: before the first of them there is time for one more lap. */
const JOIN = [0.2, 0.455] as const;
/** Seconds until the first lap, and from one to the next. */
const [SOON, REST] = [0.5, 2.6];
/** How far into a lap it is when the showroom has brought it. */
const BROUGHT = 1.1;
/** What the garage has it do: it stands in the showroom; it is on its way from there; the bridge is not up yet; it flies. */
export type Leave = 'shut' | 'lent' | 'soon' | 'free';
export function stunt() {
  /** Whether it is on a lap, how many seconds into it, how long until the next, and for how long it has been in the picture. */
  let [on, t, wait, since] = [false, 0, SOON, 0];
  /** Whether it has flown one for whoever scrolls, since they last were at the top. */
  let [due, lent] = [true, false];
  /** How far it has come in over the deck. */
  let near = 0;
  /** Where the page was, and how much of the hero goes by in a second. */
  let [last, pace] = [0, 0];
  let aim: number | null = null;
  const start = (at: number) => { [on, t, since, aim, wait] = [true, at, 0, null, REST]; };
  return {
    get up() { return on || (near > 0 && near < 1); },
    get on() { return on; },
    get near() { return near; },
    stop() { [on, near, wait, due, lent] = [false, 0, SOON, true, false]; },
    /** The bridge is looked at again, from this far down: the plane is where it belongs there. */
    back(at: number) { [near, last, pace] = [part(at, ...JOIN), at, 0]; },
    /** Another `dt` milliseconds, so far down the hero. `under` is whether the headline is right over the bridge. */
    go(dt: number, at: number, leave: Leave, under: boolean, v: View, b: Bridged) {
      const s = dt / 1000;
      pace = lerp(Math.abs(at - last) / Math.max(s, 0.004), pace, Math.exp(-s / 0.12));
      last = at;
      if (leave === 'shut') return;
      if (leave === 'lent' && !lent) { start(BROUGHT - FLY / 1000); since = 1; }
      lent = leave === 'lent';
      since += s;
      if (on) {
        // It makes up for whoever does not wait for it.
        t += s * (lent ? 1 : 1 + 2.5 * part(pace, 0.03, 0.12) + 3 * part(at, 0.2, 0.33));
        near = 0;
        if (t > OVER + INK * 0.8 || (t > OVER && at > JOIN[0]) || at > 0.7) on = false;
        return;
      }
      // No faster than it could, unless they are; and in its place by the end of the bridge.
      near = Math.max(near + clamp(part(at, ...JOIN) - near, -s / 0.6, s * Math.max(1.25, 2.2 * pace)), part(at, 0.75, 0.97));
      if (leave !== 'free' || at >= JOIN[0] - 0.02) return;
      if (at < CALL * 0.6) due = true;
      wait -= s;
      const calls = at >= (under ? WAITS : CALL);
      if (!(calls && due) && (wait > 0 || (under && !calls))) return;
      if (calls) due = false;
      start(0);
      // It comes in past the edge of the picture, wherever that is.
      const seen = (p: P3) => { const [x, , k] = v.flat(v.turn(p)); return x > -5 * k; };
      while (t < 1 && !seen(flying(t + 0.05, gap(b), 0).at)) t += 0.05;
    },
    /** Where it is on its lap, for the showroom to bring it to. */
    pose: (b: Bridged): Pose => flying(Math.max(0, t), gap(b), aim ?? 0),
    /** On its lap, or a still of one. */
    draw(pen: Pen, v: View, b: Bridged, opacity: number, still?: number) {
      if (still !== undefined) return flyer(pen, v, b, still, 0, opacity);
      if (!on || t < 0 || opacity <= 0) return undefined;
      if (aim === null && t > AMID) aim = aimed(v.eye, gap(b));
      return flyer(pen, v, b, t, aim ?? 0, opacity * part(since, 0, 0.2));
    },
    /**
     * Over the deck: `to` is its place there, and `from` how far along the bridge
     * it first had it. Whether it is among whoever is on the deck, or outside
     * its cables still, and what there is to draw.
     */
    over(pen: Pen, v: View, to: Pose, from: number, clock: number, opacity: number) {
      const u = 1 - near;
      const pose = settling(to, u);
      const w = placed(pose);
      return { pose, inside: u < IN || !afloat(v), draw: () => {
        const dark = 0.7 * (1 - part(u, 0.1, 0.36));
        if (dark > 0) drawShade(pen, v, pose, 0.02, dark * opacity);
        const x = to.at[0] + OUTLET[0];
        // The line behind it comes down on the road, all of it, as the plane finds its place.
        const [tail, down] = [w.pt(OUTLET), soft(part(near, 0.55, 1))];
        const back = Array.from({ length: 33 }, (_, i): P3 => {
          const q = i / 32;
          const far = u > 0 ? 0 : lerp(0, x - from - OUTLET[0], Math.min(1, q * 2));
          const p = short(u > 0 ? lerp(u, 1, q) : Math.max(0, q * 2 - 1));
          const at: P3 = [x - far + p[0], to.at[1] + OUTLET[1] + p[1], to.at[2] + p[2]];
          const low = down * part(tail[0] - at[0], 0, 19);
          return [at[0], lerp(at[1], 0.05, low), lerp(at[2], 0, low)];
        });
        pen.path(trace(v, [tail, ...back]), 'trail', opacity);
        drawPlane(pen, v, pose, clock, opacity);
      } };
    },
    /** It is made while there is nothing else to do. */
    make: NEAR.ahead,
  };
}
