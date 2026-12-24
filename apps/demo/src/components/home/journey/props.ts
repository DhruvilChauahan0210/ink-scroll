/** What scenes are put together from: things on the road, beside it and behind it, sorted from the far end to the near one. */

import { type Built, sign } from './built';
import { legOf, screenOf } from './cars/cabin';
import { drawCar, drawOpenCar, garage } from './garage';
import { CITY, CITY_FAR } from './city';
import { type Ctx, FEET, type Footing, type Key, type Room, type Scene, shown, type Side } from './film';
import { haul } from './rail/haul';
import { drawBirds, drawClouds, drawEarth, drawFields, drawRidges, drawSun, drawTrail, drawWoods, EDGE, hash, type Item, LANE, type Road, shadow, strides } from './land';
import { drawShade } from './plane';
import { grow, type Plant, poles, type Row } from './plants';
import { drawModel, type Model, placed, type Pose } from './solid';
import { DEG, face, type Ink, lerp, type P3, part, soft, type Surface, trace } from './stage';
import { BIKE, BIKE_FAR, CART, CART_FAR, COW, CYCLE, CYCLE_FAR, METRO, MILKMAN, MILKMAN_FAR, SCOOTER, SCOOTER_FAR, STALL, STALL_FAR, STOP, VIADUCT, WALKERS, WALKERS_FAR } from './street';
import { AUTO, BUS, CARS, FAR, HATCH, SALOON, VAN } from './traffic';
import { RIGID, RIGID_FAR } from './truck';

export type Stand = { what: (shape: number) => Built; s: number; z: number; turn: number; /** Up in the air. */ y?: number };
export const poseOf = (road: Road, { s, z, turn, y = 0 }: Omit<Stand, 'what'>): Pose => ({ at: road.side(s, z, y), heading: road.at(s).h + turn });
export const surfaceOf = (road: Road, st: Stand, shape: number): Surface => {
  const { face: f } = st.what(shape);
  const w = placed(poseOf(road, st));
  return { at: w.pt([f.x, f.y, f.z]), right: w.dir([1, 0, 0]), up: [0, 1, 0], wide: f.wide, high: f.high };
};
/** The watch in the clock: the section round it, sized so that one is the other. */
export const dialOf = (road: Road, st: Stand, r: Room): Surface => {
  const s = surfaceOf(road, st, r.shape);
  if (r.slides) return s;
  const d = r.dial ?? { x: r.w * 0.66, y: r.h * 0.5, r: r.h * 0.3 };
  const k = s.wide / 2 / d.r;
  const [a, b] = [(r.w / 2 - d.x) * k, (d.y - r.h / 2) * k];
  return { ...s, at: [0, 1, 2].map((i) => s.at[i] + s.right[i] * a + s.up[i] * b) as P3, wide: r.w * k, high: r.h * k };
};
export const stand = (c: Ctx, st: Stand, side?: Side): Item => {
  const p = poseOf(c.road, st);
  return { depth: c.v.turn(p.at)[2], p: p.at, draw: () => { drawModel(c.pen, c.v, st.what(c.shape).model, p); if (side) c.lift(side); } };
};
export const thing = (c: Ctx, m: Model, s: number, z: number, turn = 0, more: Partial<Pose> = {}): Item => {
  const p: Pose = { at: c.road.side(s, z), heading: c.road.at(s).h + turn, ...more };
  return { depth: c.v.turn(p.at)[2], p: p.at, draw: () => drawModel(c.pen, c.v, m, p) };
};
/** Far enough off, a vehicle is its outline and its glass. */
export const PLAIN = new Map<Model, Model>([...CARS.map((m, i): [Model, Model] => [m, FAR[i]]), [RIGID, RIGID_FAR], [SCOOTER, SCOOTER_FAR], [BIKE, BIKE_FAR], [MILKMAN, MILKMAN_FAR], [CYCLE, CYCLE_FAR], [CART, CART_FAR], [STALL, STALL_FAR], ...WALKERS.map((m, i): [Model, Model] => [m, WALKERS_FAR[i]]), ...CITY.map((m, i): [Model, Model] => [m, CITY_FAR[i]])]);
/** How far up the road small things are put out: less far on a slow machine. */
export const sight = (c: Ctx, m: number) => m * (1 - c.pen.lite * 0.18);
/** Pixels to the metre of something there; behind you, as good as endless. */
const big = (c: Ctx, p: P3) => { const q = c.v.turn(p); return q[2] < c.v.near ? c.v.flat(q)[2] : 1e4; };
/** Whether a thing is drawn smaller than so many pixels to its metre; with `ease`, sooner on a slow machine. */
export const small = (c: Ctx, p: P3, under: number, ease = 0) => big(c, p) < under * (1 + c.pen.lite * ease);
/** The size, in pixels to the metre, at which a thing and its likeness for the distance look the same: only there may one stand in for the other. */
const ALIKE = new Map<Model, number>([[HATCH, 9], [SALOON, 9], [VAN, 10], [AUTO, 10], [STALL, 17], [CART, 17], [CYCLE, 16], [MILKMAN, 14], [SCOOTER, 14], [BIKE, 14]]);
/** A slow machine draws less on everything, so the two look the same sooner; and what is smallest on it is not put out. */
const SOON = [1, 1.5, 2.3];
const FEW = [1, 1.2, 1.5];
const alike = (c: Ctx, m: Model, px: number) => (px < (ALIKE.get(m) ?? 12) * SOON[c.pen.lite] && PLAIN.get(m)) || m;
/** A small thing by the road: near enough to look at, or its likeness. */
export const smaller = (c: Ctx, m: Model, s: number, z: number, turn = 0, more: Partial<Pose> = {}) => thing(c, alike(c, m, big(c, c.road.side(s, z))), s, z, turn, more);
/** `there` is how much of it has come out of the distance. */
export const vehicle = (c: Ctx, m: Model, s: number, z: number, towards: boolean, rolled: number, there = 1): Item => {
  const pose: Pose = { at: c.road.side(s, z), heading: c.road.at(s).h + (towards ? 180 : 0), rolled };
  const as = alike(c, m, big(c, pose.at));
  return { depth: c.v.turn(pose.at)[2], p: pose.at, draw: () => {
    if (there <= 0.01) return;
    shadow(c.pen, c.v, c.road, s, z, m.long * 1.06, TWO.has(m) ? 0.9 : 2.1, there);
    drawModel(c.pen, c.v, as, pose, { opacity: there });
  } };
};

/** Whoever comes the other way, on their own time: always somewhere on the road. */
export const FLEET = [HATCH, AUTO, SALOON, BIKE, BUS, VAN, SCOOTER, HATCH, RIGID, SALOON, AUTO, MILKMAN, VAN];
/** In town, half of what moves has two wheels or three. */
export const TOWN = [AUTO, SCOOTER, HATCH, BIKE, AUTO, BUS, CYCLE, SCOOTER, SALOON, BIKE, AUTO, VAN, MILKMAN, HATCH, RIGID];
export const TWO = new Set<Model>([SCOOTER, BIKE, MILKMAN, CYCLE]);
/** Where each of them is just now: a pure matter of the clock, so the bridge and the road past it agree. */
export function comers(t: number, s: number, o: { every?: number; pace?: number; seed?: number; ahead?: number; behind?: number; fleet?: Model[]; away?: boolean } = {}): { s: number; model: Model }[] {
  const { every = 62, pace = 13, seed = 0, ahead = 300, behind = 60, fleet = FLEET, away = false } = o;
  const go = (away ? 1 : -1) * pace * t;
  const out: { s: number; model: Model }[] = [];
  for (let k = Math.floor((s - behind - go) / every); k * every + go < s + ahead; k++) {
    const n = Math.abs(k + seed * 7);
    out.push({ s: k * every + go + (hash(n + seed) - 0.5) * every * 0.5, model: fleet[n % fleet.length] });
  }
  return out;
}
/** Two wheels keep to the outside. */
const beside = (m: Model, z: number) => z + (TWO.has(m) ? Math.sign(z) * 0.9 : 0);
/** Coming out of the distance goes by sixths: things as faint as one another are drawn in one go. */
const faint = (there: number) => Math.round(there * 6) / 6;
/** What is `d` metres off, of `far`: nobody turns up out of nowhere, or is gone all at once. */
const dawn = (d: number, far: number) => faint(1 - part(d, far * 0.74, far * 0.92));
export const oncoming = (c: Ctx, o: Parameters<typeof comers>[2] & { z?: number; from?: number; until?: number } = {}): Item[] => {
  const ahead = o.ahead ?? sight(c, 300);
  return comers(c.t, c.s, { ...o, ahead }).filter((k) => k.s > (o.from ?? -Infinity) && k.s < (o.until ?? Infinity)).map((k) => vehicle(c, k.model, k.s, beside(k.model, o.z ?? -LANE), !o.away, (o.pace ?? 13) * c.t, dawn(k.s - c.s, ahead)));
};
/**
 * Whoever drives ahead of us in our own lane. They keep our pace, and the free
 * road between them breathes with the way and a little with the clock, so that
 * nobody is ever where we are and nobody has to come or go. `gone` metres more
 * for all of them: they are off down the road before we stop.
 */
export const convoy = (c: Ctx, o: { seed?: number; z?: number; fleet?: Model[]; gap?: number; gone?: number } = {}): Item[] => {
  const { seed = 0, z = LANE, fleet = TOWN, gap = 16, gone = 0 } = o;
  const far = sight(c, 240);
  const out: Item[] = [];
  let front = 2.2 + gone;
  for (let i = 0; front < far; i++) {
    const m = fleet[(seed + i * 4) % fleet.length];
    const free = gap * (0.9 + 0.9 * hash(seed + i * 3.1));
    const at = front + free * (1 + 0.2 * Math.sin(c.s / (34 + 22 * hash(seed + i)) + i * 2.4 + seed) + 0.1 * Math.sin(c.t / (3.6 + 3 * hash(seed - i)) + i * 1.7)) + m.long / 2;
    front = at + m.long / 2;
    out.push(vehicle(c, m, c.s + at, beside(m, z), false, (c.car.rolled ?? 0) + at, dawn(at, far)));
  }
  return out;
};

/**
 * Somebody slower, at the edge of the road and going our way: at `meet` we are
 * beside them, and for each metre of ours they make `pace` of one. All of it goes
 * by how far we are, so nobody drives off from under a page that stands still.
 */
export type Slow = [m: Model, meet: number, pace: number];
const ASIDE = -3.3;
export const slower = (c: Ctx, list: Slow[]): Item[] => list.map(([m, meet, pace]) => {
  const s = meet + (c.s - meet) * pace;
  return vehicle(c, m, s, ASIDE, false, s, dawn(s - c.s, sight(c, 300)));
});
/** Our own lane, and out of it a little for each of them; it stays out between two that are close together, and never turns back on the spot. */
export const passing = (list: Slow[]) => (s: number) => LANE + 1.05 * (1 - list.reduce((m, [, meet]) => m * (1 - soft(1 - part(Math.abs(s - meet), 5, 25))), 1));

/** What stands where people walk: how far along, how far from the middle, and half its length and its depth. */
export type Block = [s: number, z: number, long: number, deep: number];
/** People on the pavements, each at their own pace, half of them going the other way, and round what stands in it. */
export const walkers = (c: Ctx, o: { every?: number; seed?: number; from?: number; until?: number; near?: number; wide?: number; past?: Block[] } = {}): Item[] => {
  const { every = 13, seed = 0, from = -Infinity, until = Infinity, near = 5.9, wide = 2.6, past = [] } = o;
  const out: Item[] = [];
  for (const side of [-1, 1]) for (const way of [-1, 1]) {
    const go = way * 1.25 * c.t;
    for (let k = Math.floor((c.s - 26 - go) / every); k * every + go < c.s + 105; k++) {
      const n = Math.abs(k * 3 + seed + (side > 0 ? 7 : 0) + (way > 0 ? 13 : 0));
      const d = k * every + go + (hash(n) - 0.5) * every;
      if (hash(n + 4) < 0.38) continue;
      let z = near + hash(n + 9) * wide;
      for (const [s, mid, long, deep] of past) {
        const off = Math.abs(d - s) - long;
        if (off > 2.4 || mid * side < 0) continue;
        // Round it on the side there is less to go: neither off the pavement nor among the trees.
        const [a, b] = [Math.abs(mid) - deep - 0.45, Math.abs(mid) + deep + 0.45];
        if (z > a && z < b) z = lerp(b > 8.8 + wide - 2.6 || (a > 5.4 && z - a < b - z) ? a : b, z, part(off, 0.3, 2.4));
      }
      const p = c.road.side(d, side * z);
      const px = big(c, p);
      // Out of the distance, and into it; and where the pavement ends.
      const there = faint(part(px / FEW[c.pen.lite], 7.5, 10.5) * part(d - from, 0, 5) * part(until - d, 0, 5));
      if (there <= 0.01) continue;
      const m = WALKERS[n % WALKERS.length];
      const pose: Pose = { at: p, heading: c.road.at(d).h + (way > 0 ? 0 : 180) };
      out.push({ depth: c.v.turn(p)[2], p, draw: () => drawModel(c.pen, c.v, alike(c, m, px), pose, { opacity: there }) });
    }
  }
  return out;
};

/** The car, shut or open, and whatever else there is, from the far end to the near one. */
export const paint = (c: Ctx, items: Item[], hidden = false) => {
  const all = [...items];
  const w = placed(c.car);
  const eye = w.inside(c.v.eye);
  if (c.scene.high) { fly(c, all, eye[0], hidden); return; }
  if (garage.ride.rails) { if (hidden || c.car.size === 0) inOrder(all); else haul(c, all, eye); return; }
  // How much of its back window is left: as long as that is all of it, there is no looking in.
  const glass = part(garage.ride.window - eye[0], 1.4, 4.6);
  const near = c.scene.cabin?.some(([a, b]) => c.q > a && c.q < b) && eye[0] < 0.4 && glass < 1;
  if (!hidden && c.car.size !== 0) all.push({
    // From the seat, it is in front of everything.
    depth: near && eye[0] > -2.6 ? 1e6 : c.v.turn([c.car.at[0], c.car.at[1] + 0.8, c.car.at[2]])[2],
    draw: () => {
      const { s } = c;
      if (!near || eye[0] < -2.2) shadow(c.pen, c.v, c.road, s, c.scene.lane(s), garage.ride.long, garage.ride.wide, 1, (c.car.heading ?? 0) - c.road.at(s).h);
      if (near) drawOpenCar(c.pen, c.v, c.car, { speed: shown(c.speed), page: c.page, steer: (c.car.steer ?? 0) * 5, t: c.t, stop: c.stop, far: c.far, leg: legOf(c.scene, c.q, c.s), shape: c.shape, map: c.scene.to && c.q > 2.5 ? 1 - part(c.q, 2.84, 2.95) : c.scene.from && c.q < 0.3 ? part(c.q, 0.05, 0.16) : 1 }, glass);
      else drawCar(c.pen, c.v, c.car);
    },
  });
  inOrder(all);
};
const inOrder = (all: Item[]) => all.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
/** The line in the air: how much of it there is, and where it is broken off for a word in it, from so many metres along the way to so many. Set by a scene for its own frames. */
export const smoke: { much: number; gap: [number, number] | null } = { much: 1, gap: null };
/**
 * The line it writes, `s` metres along and going back from there: as high as it
 * flew, and on the ground wherever it rolled. `at` is where that is so many
 * metres back, and it starts `from` so many: at its tail, or under its wheels.
 */
export function wakeOf(scene: Scene, s: number, car: Pose): { from: number; at: (d: number) => P3 } {
  const high = scene.high!;
  const { tail } = garage.ride;
  const [w, off] = [placed(car), soft(part(high(s), FEET, FEET + 1.6))];
  const [end, foot] = [w.pt([-tail, 0.24, 0]), w.pt([-0.4, 0, 0])];
  foot[1] = scene.road.at(s).p[1] + 0.03;
  const [from, head] = [lerp(0.4, tail, off), [0, 1, 2].map((i) => lerp(foot[i], end[i], off)) as P3];
  return { from, at: (d) => {
    const y = high(s - d);
    const p = scene.road.side(s - d, scene.lane(s - d), lerp(0.03, y + 0.24, soft(part(y, FEET, FEET + 3))));
    // A line let go of does not swing with whoever let it go.
    return d < 24 ? [0, 1, 2].map((i) => lerp(head[i], p[i], part(d, from, 24))) as P3 : p;
  } };
}
/** The plane, from outside or from its seat, with the line it writes in the air behind it and its shadow far below. */
const fly = (c: Ctx, all: Item[], x: number, hidden: boolean) => {
  const { pen, v, car, s, q } = c;
  const glass = part(garage.ride.window - x, 1.4, 4.6);
  const near = !!c.scene.cabin?.some(([a, b]) => q > a && q < b) && x < 0.6 && glass < 1;
  if (!hidden && car.size !== 0) {
    const under = c.road.at(s).p[1];
    const up = car.at[1] - under;
    const foot: P3 = [car.at[0], under, car.at[2]];
    const dark = (c.scene.shade?.(s) ?? 1) * lerp(0.85, 0.3, part(up, 6, 90));
    if ((!near || x < -2.4) && dark > 0.01) all.push({ depth: v.turn(foot)[2] - 6, draw: () => drawShade(pen, v, car, under, dark) });
    const depth = v.turn(car.at)[2];
    all.push({ depth: near && x > -2.6 ? 1e6 : depth, draw: () => {
      if (!near) { drawCar(pen, v, car); return; }
      drawOpenCar(pen, v, car, {
        speed: shown(c.speed * 0.62), page: c.page, steer: (car.roll ?? 0) * 0.5, t: c.t, stop: c.stop, far: c.far, leg: legOf(c.scene, q, s), shape: c.shape,
        map: c.scene.to && q > 2.5 ? 1 - part(q, 2.84, 2.95) : c.scene.from && q < 0.3 ? part(q, 0.05, 0.16) : 1, fly: { pitch: car.pitch ?? 0, bank: car.roll ?? 0, high: up, heading: car.heading ?? 0 },
      }, glass);
    } });
    // From the seat it is behind you.
    if (!near || x < -2.4) {
      const { from: start, at: was } = wakeOf(c.scene, s, car);
      const ends = [start, 16, 44, 100, 210, 420, 760];
      const cut = smoke.gap && [s - smoke.gap[1], s - smoke.gap[0]];
      for (let i = 0; i < ends.length - 1; i++) {
        const [a, b] = [ends[i], ends[i + 1]];
        for (const [from, to] of cut && cut[0] < b && cut[1] > a ? [[a, cut[0]], [cut[1], b]] : [[a, b]]) {
          if (to - from < 0.3) continue;
          const pts = Array.from({ length: 13 }, (_, k) => was(lerp(from, to, k / 12)));
          all.push({ depth: i ? v.turn(pts[6])[2] : depth - 0.01, draw: () => pen.path(trace(v, pts), 'trail', (i < 5 ? 1 : 0.6) * smoke.much) });
        }
      }
    }
  }
  all.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
};
export const trail = (c: Ctx, back = 160) => drawTrail(c.pen, c.v, c.road, c.s - back, c.s - garage.ride.tail, c.scene.lane);
/** Two pools of light on the road ahead. */
export const beams = (c: Ctx, alpha = 1) => {
  const { pen, v, road, s } = c;
  const z = c.scene.lane(s);
  for (const side of [-0.46, 0.46]) for (const [long, wide, o] of [[26, 2.6, 0.16], [15, 1.7, 0.2]]) {
    pen.path(face(v, [road.side(s + 2, z + side - 0.12, 0.02), road.side(s + 2 + long * 0.8, z + side * 2 - wide, 0.02), road.side(s + 2 + long, z + side * 2, 0.02), road.side(s + 2 + long * 0.8, z + side * 2 + wide, 0.02), road.side(s + 2, z + side + 0.12, 0.02)]), 'beam', o * alpha);
  }
};

export type Land = { seed: number; ridges?: number; woods?: number; clouds?: number; sun?: [number, number]; fields?: boolean; birds?: boolean; from?: number };
/** Sky, hills, woods and ground: everything behind everything. */
export const country = (c: Ctx, o: Land, alpha = 1) => {
  const { pen, v, w, h, t, road, s } = c;
  if (alpha <= 0) return;
  if (o.sun) drawSun(pen, v, o.sun[0], o.sun[1], 0.075, alpha);
  const sky = c.sky ?? 1;
  if (o.clouds !== 0) drawClouds(pen, v, w, t, o.seed, (o.clouds ?? 1) * alpha * sky);
  if (o.birds) drawBirds(pen, v, t, road.at(s).h + 14, alpha * sky);
  drawRidges(pen, v, w, o.seed * 7 + 3, (o.ridges ?? 1) * 1.7 * lerp(0.42, 1, sky));
  drawEarth(pen, v, w, h);
  drawWoods(pen, v, w, o.seed, alpha, (o.woods ?? 1) * lerp(0.65, 1, sky));
  if (o.fields !== false) drawFields(pen, v, road, s, { seed: o.seed, alpha });
};
export const VERGE = (seed: number, left = -6.7, right = 7.2): Row[] => [
  // Not a hedge: a few together, then the bare shoulder.
  { kinds: ['grass', 'bush', 'grass', 'grass', 'rock', 'grass', 'agave'], every: 2.7, z: right + 0.5, wide: 2.6, tall: [0.4, 1.05], seed: seed + 11, gaps: 0.46, herd: 4 },
  { kinds: ['grass', 'bush', 'grass', 'agave', 'grass'], every: 2.7, z: left - 0.5, wide: 2.4, tall: [0.4, 1], seed: seed + 12, gaps: 0.46, herd: 5 },
  { kinds: ['stone'], every: 52, z: left + 0.6, wide: 0.1, tall: [0.9, 0.91], seed: seed + 13 },
];
/** Trees along a road: old ones near it, in twos and threes, and groves off in the fields. */
export const AVENUE = (seed: number, kinds: Plant[] = ['round', 'round', 'ashoka', 'palm'], tall = 1): Row[] => [
  { kinds, every: 12, z: -15, wide: 6, tall: [6.5 * tall, 10.5 * tall], seed: seed + 1, gaps: 0.4, herd: 3 },
  { kinds: ['round', 'banyan', 'palm', 'neem'], every: 15, z: 17.5, wide: 7, tall: [7 * tall, 11.5 * tall], seed: seed + 2, gaps: 0.4, herd: 3 },
  { kinds: ['round', 'palm', 'banyan', 'round'], every: 15, z: -49, wide: 30, tall: [7, 11], seed: seed + 3, gaps: 0.5, herd: 4 },
  { kinds: ['round', 'palm', 'banyan', 'round'], every: 15, z: 52, wide: 30, tall: [7, 11], seed: seed + 4, gaps: 0.5, herd: 4 },
];
export const plants = (c: Ctx, rows: Row[], o: Parameters<typeof grow>[6] = {}) => grow(c.pen, c.v, c.w, c.road, c.s, rows, o);
export const wires = (c: Ctx, z: number, o: Parameters<typeof poles>[5] = {}) => poles(c.pen, c.v, c.road, c.s, z, o);

/** Street lamps, two by two. */
export const lamps = (c: Ctx, every = 26, z = EDGE + 2.3, o: { from?: number; until?: number } = {}): Item[] => {
  const { pen, v, road, s } = c;
  const out: Item[] = [];
  const far = sight(c, 210);
  for (let k = Math.ceil((s - 40) / every); k * every < s + far; k++) for (const side of [-1, 1]) {
    const d = k * every;
    if (d < (o.from ?? -1e9) || d > (o.until ?? 1e9)) continue;
    const p = (a: number, y: number) => road.side(d, side * a, y);
    const depth = v.turn(p(z, 0))[2];
    // Seen from up there its head comes past far closer than its foot: gone before it lies across the picture.
    const over = part(v.eye[1], 4, 7);
    const head = part(v.near - v.turn(p(z - 2.3, 8.5))[2], lerp(3, 6, over), lerp(7, 13, over));
    const clear = faint(Math.min(part(v.near - depth, 3, 7), head) * (1 - part(d - s, far * 0.8, far)));
    if (clear <= 0) continue;
    out.push({ depth, p: p(z, 0), draw: () => {
      const foot = [p(z + 0.16, 0), p(z + 0.16, 0.9), p(z - 0.16, 0.9), p(z - 0.16, 0)];
      pen.path(face(v, [p(z + 0.09, 0.9), p(z - 0.09, 0.9), p(z - 0.05, 8), p(z + 0.05, 8)]) + face(v, foot), 'side', clear);
      // From close by, a post has two edges; from further off it is a line.
      const post = big(c, p(z, 1)) > 26 ? trace(v, [p(z + 0.09, 0.9), p(z + 0.05, 7.8), p(z - 0.25, 8.25), p(z - 2.1, 8.55)]) + trace(v, [p(z - 0.09, 0.9), p(z - 0.05, 7.7), p(z - 0.32, 8.1), p(z - 2.1, 8.45)]) : trace(v, [p(z, 0.9), p(z, 7.7), p(z - 0.3, 8.2), p(z - 2.1, 8.5)]);
      pen.path(post + trace(v, foot, true), 'detail', clear);
      pen.path(face(v, [p(z - 1.2, 8.42), p(z - 2.3, 8.58), p(z - 2.3, 8.46), p(z - 1.2, 8.3)]), 'lit', clear);
    } });
  }
  return out;
};

export const [BAZAAR, DECO, HAVELI, HALL, OFFICE, SOCIETY, HOTEL, SITE, MANDIR] = CITY;
/** Along the street, low and busy; behind it, what looks over their roofs. */
export const FRONT = [BAZAAR, HAVELI, DECO, HOTEL, BAZAAR, MANDIR, SITE, HAVELI, HALL, BAZAAR, DECO, HOTEL];
export const BEHIND = [SOCIETY, DECO, OFFICE, SOCIETY, SITE, OFFICE, SOCIETY];
export const building = (c: Ctx, m: Model, s: number, z: number, turn: number, under = 16) => thing(c, (small(c, c.road.side(s, z), under, 0.06) && PLAIN.get(m)) || m, s, z, turn);
/** Blocks of a city along a road: each lot one building, its front to the street. */
export const CITY_LOT = 24;
export const blocks = (c: Ctx, o: { from: number; until: number; seed?: number; skip?: (s: number, z: number) => boolean; deep?: number }): Item[] => {
  const { road, s, v } = c;
  const out: Item[] = [];
  const { seed = 0, deep = 2 } = o;
  for (let k = Math.ceil(Math.max(o.from, s - 70) / CITY_LOT); k * CITY_LOT < Math.min(o.until, s + 330); k++) for (const side of [-1, 1]) for (let row = 0; row < deep; row++) {
    const [d, z] = [k * CITY_LOT, side * (22.5 + row * 25)];
    if (o.skip?.(d, z)) continue;
    const p = road.side(d, z);
    if (v.turn(p)[2] > v.near + 4) continue;
    // No two alike near one another: each side walks its own way through the list.
    const list = row ? BEHIND : FRONT;
    const n = list.length;
    out.push(building(c, list[(((k * (side > 0 ? 5 : 1) + seed + row * 2) % n) + n) % n], d, z, side > 0 ? 180 : 0, row ? 24 : 14));
  }
  return out;
};
/** What stands on a pavement: tea, fruit, a shelter, whoever has lain down there. */
export const FIXTURES: [m: Model, z: number, along?: boolean][] = [[STALL, 8.7], [CART, 6.3], [COW, 5.7, true], [STOP, 6.6], [CART, 8.2], [STALL, 8.7], [CYCLE, 5.5, true]];
type Fixed = { from?: number; until?: number; seed?: number; clear?: [number, number][] };
const stood = ({ from = -Infinity, until = Infinity, seed = 0, clear = [] }: Fixed, a: number, b: number) => {
  const out: { m: Model; d: number; z: number; along?: boolean }[] = [];
  for (const side of [-1, 1]) for (let k = Math.ceil(a / 15); k * 15 < b; k++) {
    let d = k * 15 + (side > 0 ? 6 : 0);
    if (d < from || d > until || clear.some(([a, b]) => d > a && d < b)) continue;
    const [m, z, along] = FIXTURES[(((k * 3 + (side > 0 ? 2 : 0) + seed) % 7) + 7) % 7];
    // By the kerb it makes way for the lamps.
    const [off, half] = [d - Math.round(d / 26) * 26, m.long / 2 + 0.5];
    if (z < 7.5 && Math.abs(off) < half) d += Math.sign(off || 1) * (half - Math.abs(off));
    out.push({ m, d, z: side * z, along });
  }
  return out;
};
const fixed = (c: Ctx, o: Fixed) => stood(o, c.s - 30, c.s + 110);
/** The small trees of a street, one row a side, with room between them for the stalls and the signs. */
export const saplings = (o: Fixed, seed: number, bare: [left: [number, number][], right: [number, number][]] = [[], []]): Row[] => {
  const all = stood(o, -90, 420).filter((f) => Math.abs(f.z) > 8);
  return [-1, 1].map((side, i): Row => ({ kinds: ['ashoka', 'round'], every: 13, z: side * 9.6, wide: 0.5, tall: [4, 6], seed: seed + i, clear: [...bare[i], ...all.filter((f) => f.z * side > 0).map((f): [number, number] => [f.d - 0.6, f.d + 0.6])] }));
};
export const fixtures = (c: Ctx, o: Fixed = {}): Item[] => fixed(c, o).flatMap(({ m, d, z }) => {
  const p = c.road.side(d, z);
  const px = big(c, p);
  const there = faint(part(px / FEW[c.pen.lite], 6.5, 9.5));
  if (there <= 0.01) return [];
  const pose: Pose = { at: p, heading: c.road.at(d).h + (z > 0 ? 180 : 0) };
  return [{ depth: c.v.turn(p)[2], p, draw: () => drawModel(c.pen, c.v, alike(c, m, px), pose, { opacity: there }) }];
});
/** The same as people see them: something to go round. */
export const inTheWay = (c: Ctx, o: Fixed = {}): Block[] => fixed(c, o).map(({ m, d, z, along }) => [d, z, m.long / 2, along ? 0.5 : m === STALL ? 1.5 : m === CART ? 1 : 0.9]);
/** The metro, over the road from side to side, and a train on it now and then. */
export const metro = (c: Ctx, s: number): Item => {
  const { pen, v, road } = c;
  const eye = v.eye;
  const far = (z: number) => { const p = road.side(s, z); return Math.hypot(p[0] - eye[0], p[2] - eye[2]); };
  const turn = road.at(s).h + 90;
  return { depth: v.turn(road.side(s, 0))[2], draw: () => {
    const train = () => drawModel(pen, v, METRO, { at: road.side(s - 2.2, ((c.t * 15 + s) % 300) - 150), heading: turn });
    // From under the deck it hides the train's wheels; from over it, the train is on top.
    if (eye[1] < 10.6) train();
    for (const z of [-84, -60, -36, -12, 12, 36, 60, 84].sort((a, b) => far(b) - far(a))) drawModel(pen, v, VIADUCT, { at: road.side(s, z), heading: turn });
    if (eye[1] >= 10.6) train();
  } };
};
/** Kerbs, pavements, and a crossing now and then. */
export const street = (c: Ctx, from = -200, until = 1e4) => {
  const { pen, v, road, s } = c;
  const [a, b] = [Math.max(from, s - 60), Math.min(until, s + 330)];
  if (b <= a) return;
  const run = strides(road, a, b, s, 0.1);
  for (const side of [-1, 1]) {
    pen.path(face(v, [...run.map((d) => road.side(d, side * 4.4, 0.16)), ...run.map((d) => road.side(d, side * 11.4, 0.16)).reverse()]), 'end');
    pen.path(trace(v, run.map((d) => road.side(d, side * 4.4, 0.16))) + trace(v, run.map((d) => road.side(d, side * 4.4, 0))), 'detail');
    let slabs = '';
    for (let k = Math.ceil(Math.max(a, s - 30) / 3); k * 3 < Math.min(b, s + 60); k++) slabs += trace(v, [road.side(k * 3, side * 4.4, 0.16), road.side(k * 3, side * 11.4, 0.16)]);
    pen.path(slabs + trace(v, run.map((d) => road.side(d, side * 7.6, 0.16))), 'thin', 0.7);
  }
  // Between two dashes of the middle line, not over one.
  let zebra = '';
  for (let k = Math.ceil((a - 40.5) / 72); k * 72 + 40.5 < b; k++) for (let i = -4; i < 5; i++) { const [d, z] = [k * 72 + 40.5, i * 0.84]; zebra += face(v, [road.side(d, z - 0.21, 0.01), road.side(d + 3.4, z - 0.21, 0.01), road.side(d + 3.4, z + 0.21, 0.01), road.side(d, z + 0.21, 0.01)]); }
  pen.path(zebra, 'lit', 0.8);
};
export const names = (c: Ctx, from: number, until: number, every = 24, z = 10.9): Item[] =>
  c.facts.frameworks.flatMap((name, i) => {
    const s = from + i * every;
    return s < until && Math.abs(s - c.s) < 200 ? [thing(c, sign(name), s, (i % 2 ? 1 : -1) * z, 90)] : [];
  });

/** Legs, footings and lamps for a plate of the page itself, in its own pixels: how wide and how high it is, how far down the ground, and how many pixels there are to a metre. */
export const legs: Footing = (wide, foot, ground, k) => {
  let [steel, edge, brace, slab, lamp] = ['', '', '', '', ''];
  const box = (x0: number, y0: number, x1: number, y1: number) => `M${x0.toFixed(1)} ${y0.toFixed(1)}H${x1.toFixed(1)}V${y1.toFixed(1)}H${x0.toFixed(1)}Z`;
  for (const x of [wide * 0.16, wide * 0.84]) {
    const a = 0.34 * k;
    steel += box(x - a, foot - 2, x + a, ground);
    edge += `M${(x - a).toFixed(1)} ${foot.toFixed(1)}V${ground.toFixed(1)}M${(x + a).toFixed(1)} ${foot.toFixed(1)}V${ground.toFixed(1)}`;
    const n = Math.max(1, Math.round((ground - foot) / (a * 2)));
    for (let i = 0; i < n; i++) { const [y, y2] = [lerp(foot, ground, i / n), lerp(foot, ground, (i + 1) / n)]; brace += `M${(x - a).toFixed(1)} ${y.toFixed(1)}L${(x + a).toFixed(1)} ${y2.toFixed(1)}M${(x + a).toFixed(1)} ${y.toFixed(1)}L${(x - a).toFixed(1)} ${y2.toFixed(1)}`; }
    slab += box(x - a * 1.7, ground - 0.16 * k, x + a * 1.7, ground + 0.1 * k);
  }
  for (const t of [0.2, 0.5, 0.8]) { const x = wide * t; edge += `M${x.toFixed(1)} 0v${(-0.3 * k).toFixed(1)}`; lamp += box(x - 0.42 * k, -0.42 * k, x + 0.42 * k, -0.28 * k); }
  return [['side', steel], ['thin', brace], ['detail', edge], ['end', slab], ['detail', slab], ['lit', lamp]];
};

/** Two small drones over a plate of the page itself, and the ropes it hangs from, in its own pixels: how wide it is, and how far over it they fly. */
export const slung = (wide: number, over: number): [ink: Ink, d: string][] => {
  const n = (x: number) => x.toFixed(1);
  const u = Math.min(1, over / 74);
  let [ropes, arms, rotors, body, pods, lamps] = ['', '', '', '', '', ''];
  for (const q of [0.18, 0.82]) {
    const [x, y] = [wide * q, -over];
    ropes += [-0.13, 0.13].map((o) => `M${n(x)} ${n(y + 9 * u)}L${n(x + o * wide)} 0`).join('');
    arms += [-1, 1].map((m) => `M${n(x + m * 12 * u)} ${n(y + u)}L${n(x + m * 40 * u)} ${n(y - 5 * u)}`).join('');
    for (const m of [-1, 1]) {
      const [a, b] = [x + m * 40 * u, y - 5 * u];
      pods += `M${n(a - 4 * u)} ${n(b + 6 * u)}V${n(b - 7 * u)}H${n(a + 4 * u)}V${n(b + 6 * u)}Z`;
      rotors += `M${n(a - 25 * u)} ${n(b - 10 * u)}a${n(25 * u)} ${n(4.4 * u)} 0 1 0 ${n(50 * u)} 0a${n(25 * u)} ${n(4.4 * u)} 0 1 0 ${n(-50 * u)} 0Z`;
      lamps += `M${n(a)} ${n(b + 8 * u)}h.01`;
    }
    body += `M${n(x - 15 * u)} ${n(y + 3 * u)}q0 ${n(-10 * u)} ${n(10 * u)} ${n(-10 * u)}h${n(10 * u)}q${n(10 * u)} 0 ${n(10 * u)} ${n(10 * u)}q0 ${n(7 * u)} ${n(-8 * u)} ${n(7 * u)}h${n(-14 * u)}q${n(-8 * u)} 0 ${n(-8 * u)} ${n(-7 * u)}Z`;
  }
  return [['detail', ropes], ['line', arms], ['side', pods], ['detail', pods], ['beam', rotors], ['thin', rotors], ['side', body], ['line', body], ['star-big', lamps]];
};

/** A key from a place for the eyes and one to look at, in the car's own metres. */
export const eyes = (q: number, eye: P3, at: P3, lens = 780, cy = 0.5): Key => {
  const d: P3 = [eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]];
  const dist = Math.hypot(...d);
  return { q, at, yaw: Math.atan2(-d[0], d[2]) / DEG, pitch: Math.asin(d[1] / dist) / DEG, dist, size: lens / dist, cx: 0.5, cy, inside: true };
};
export const keep = () => LANE;

/** The screen in the dash: it goes where the car goes. */
export const dash = (r: Room, car: Pose): Surface => {
  const w = placed(car);
  const { at: p, wide, high } = (garage.ride.screen ?? screenOf)(r.shape);
  return { at: w.pt([p[0] - 0.002, p[1] - garage.ride.low, p[2]]), right: w.dir([0, 0, 1]), up: w.dir([0, 1, 0]), wide, high };
};
