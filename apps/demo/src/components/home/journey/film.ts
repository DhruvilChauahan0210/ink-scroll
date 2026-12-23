/**
 * What a scene is, and how it is filmed. `q` is a scene's own time; its keys are
 * the shots, and the camera never cuts, only travels between them.
 */

import { garage } from './garage';
import type { Road } from './land';
import { seat } from './rail/seat';
import { placed, type Pose } from './solid';
import { clamp, DEG, lerp, part, view, type Ink, type P2, type P3, type Relay, type Shot, type Surface, type View } from './stage';

export type Facts = { examples: number; tools: number; morphs: number; icons: number; kb: number; gsapKb: number; apis: string[]; frameworks: string[] };

/** What the page gives a scene: its size, and where the watch is drawn on its own section. */
export type Room = {
  w: number; h: number; shape: number; dial: { x: number; y: number; r: number } | null; facts: Facts;
  /** A finger scrolls: sections slide over the scene, and none hangs in it. */
  slides?: boolean;
};
export type Side = 'from' | 'to';

export type Key = {
  q: number;
  /** What it looks at, in the car's own metres; or a place in the world. */
  at?: P3;
  world?: P3;
  /** A place in the world that has the camera to itself: the car goes on without it. */
  pin?: P3;
  /** From the car's right (0), behind (90), left (180), in front (-90 or 270). `fixed`: from the world's. */
  yaw: number;
  fixed?: boolean;
  pitch: number;
  roll?: number;
  dist: number;
  /** So many metres have to be on the screen from side to side, however narrow it is; and on an upright one, if that is to show less of it, and what of the world it looks at then. */
  fit?: number;
  slim?: number;
  slimAt?: P3;
  /** Pixels to the metre on a 1000-pixel screen. */
  size: number;
  cx?: number;
  cy?: number;
  /** On the way into the cabin: as high as the car wants it. */
  inside?: boolean;
};

/** What one of the page's plates stands on, in its own pixels: how wide and how high it is, how far down the ground, and how many pixels there are to a metre. */
export type Footing = (wide: number, foot: number, ground: number, k: number) => [ink: Ink, d: string][];

export type Ctx = Room & {
  pen: Relay; v: View; q: number; s: number; t: number;
  /** Metres a second, and the share of the page behind you. */
  speed: number; page: number;
  scene: Scene; road: Road; car: Pose; far: string; stop: string;
  /** The page's own plates, while they go by at the roadside: lets their legs down to the ground, so far down the screen, at so many pixels to the metre. */
  plates: ((ground: number, metre: number, /** In the air: how far over each its drones are. */ over?: number, /** Or something else for them to stand on. */ how?: Footing) => void) | null;
  /** Called when a place that has a section on it has been drawn: what follows goes over the section. */
  lift: (side: Side) => void;
  /** What follows goes over the page's own plates. */
  front: () => void;
  /** Seen from the page's opening: how much of the sky's own things there are. */
  sky?: number;
};

export type Scene = {
  id: string;
  road: Road;
  /** Where the car is: metres along the road, by q. */
  run: [q: number, s: number][];
  /** Metres right of the middle of the road, by how far along it is. */
  lane: (s: number) => number;
  /** Flown: how many metres over the road; how steeply it leans into a bend at the most, in degrees; and how much of its swerving the camera goes along with, to the side and in turning. */
  high?: (s: number) => number;
  lean?: number;
  sway?: [beside: number, turn: number];
  /** Flown: degrees its nose is held up besides, as it comes off the ground. */
  nose?: (s: number) => number;
  /** Flown: how much of its shadow falls on the ground, by how far along it is: none over clouds. */
  shade?: (s: number) => number;
  keys: Key[];
  /** The place the last section is on as it opens, and the one the next is on as it ends; `s` is how far along the road you are then. */
  from?: (r: Room, car: Pose, s: number) => Surface;
  to?: (r: Room, car: Pose, s: number) => Surface;
  /** How long before the end, and after the start, the next section and the last one are out on their places; else for as long as they can be seen. */
  late?: number;
  early?: number;
  /** While the camera is in the car, or on its way through the back window. */
  cabin?: [number, number][];
  /** The next stops, by q, for the sign in the corner; and where each is, in metres. */
  stops: [until: number, name: string, at: number][];
  draw: (c: Ctx) => void;
};

/** What the needle says: quick off the mark, and never off the dial. */
export const shown = (metresASecond: number) => 240 * (1 - Math.exp((-metresASecond * 3.6) / 95));

/* ── The camera between keys ───────────────────────────────────────────── */

type Resolved = { q: number; at: P3; yaw: number; pitch: number; roll: number; dist: number; scale: number; cx: number; cy: number };

/** A smooth pass through a list of [q, value]: no stop at each shot, no overshoot at a held one. */
export const through = (pts: [number, number][], q: number) => {
  const n = pts.length;
  if (q <= pts[0][0]) return pts[0][1];
  if (q >= pts[n - 1][0]) return pts[n - 1][1];
  let i = 0;
  while (pts[i + 1][0] < q) i++;
  const d = (j: number) => (pts[j + 1][1] - pts[j][1]) / (pts[j + 1][0] - pts[j][0]);
  const m = (j: number) => {
    if (j === 0 || j === n - 1) return 0;
    const [a, b] = [d(j - 1), d(j)];
    // Monotone: flat where it turns back, never steeper than either side allows.
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const h = pts[i + 1][0] - pts[i][0];
  const t = (q - pts[i][0]) / h;
  const [t2, t3] = [t * t, t * t * t];
  return pts[i][1] * (2 * t3 - 3 * t2 + 1) + m(i) * h * (t3 - 2 * t2 + t) + pts[i + 1][1] * (3 * t2 - 2 * t3) + m(i + 1) * h * (t3 - t2);
};
/** Where the car is at `q`: the same, but already moving at the first point and still at the last. */
export function at(run: Scene['run'], q: number): number {
  const n = run.length;
  if (n === 2) return lerp(run[0][1], run[1][1], (q - run[0][0]) / (run[1][0] - run[0][0]));
  let i = 0;
  while (i < n - 2 && run[i + 1][0] < q) i++;
  const d = (j: number) => (run[j + 1][1] - run[j][1]) / (run[j + 1][0] - run[j][0]);
  const m = (j: number) => { if (j === 0) return d(0); if (j === n - 1) return d(n - 2); const [a, b] = [d(j - 1), d(j)]; return (2 * a * b) / (a + b); };
  const h = run[i + 1][0] - run[i][0];
  const t = (q - run[i][0]) / h;
  const [t2, t3] = [t * t, t * t * t];
  return run[i][1] * (2 * t3 - 3 * t2 + 1) + m(i) * h * (t3 - 2 * t2 + t) + run[i + 1][1] * (3 * t2 - 2 * t3) + m(i + 1) * h * (t3 - t2);
}

/** How far the camera leans for `up` to be up, when it looks that way. */
const lean = (up: P3, yaw: number, pitch: number) => {
  const [c, s, cp, sp] = [Math.cos(yaw * DEG), Math.sin(yaw * DEG), Math.cos(pitch * DEG), Math.sin(pitch * DEG)];
  return Math.atan2(up[0] * c + up[2] * s, up[0] * s * sp + up[1] * cp - up[2] * c * sp) / DEG;
};
/** Square on to a surface, so that it is the screen; or in the middle of it, where the page slides over. */
const square = (q: number, s: Surface, r: Room): Resolved => {
  const { right: a, up: b } = s;
  const n: P3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // Of what lies on the ground, only which way it reads tells how it is turned.
  const [yaw, pitch] = [(Math.abs(n[1]) > 0.9999 ? Math.atan2(a[2], a[0]) : Math.atan2(-n[0], n[2])) / DEG, Math.asin(clamp(n[1], -1, 1)) / DEG];
  return { q, at: s.at, yaw, pitch, roll: lean(b, yaw, pitch), dist: s.wide * 0.95, scale: r.slides ? Math.min(r.w / s.wide, r.h / s.high) * 0.8 : r.w / s.wide, cx: r.w / 2, cy: r.h / 2 };
};
/** A place in the seat, or on the way to it: it goes where the plane goes, and leans as it leans. */
const seated = (k: Key, w: ReturnType<typeof placed>) => {
  const [c, s, cp, sp] = [Math.cos(k.yaw * DEG), Math.sin(k.yaw * DEG), Math.cos(k.pitch * DEG), Math.sin(k.pitch * DEG)];
  const to = w.dir([-s * cp, sp, c * cp]);
  const [yaw, pitch] = [Math.atan2(-to[0], to[2]) / DEG, Math.asin(clamp(to[1], -1, 1)) / DEG];
  return { at: w.pt(k.at ?? [0, 0, 0]), yaw, pitch, roll: lean(w.dir([s * sp, cp, -c * sp]), yaw, pitch) };
};

/** The shot the opening leaves off with: the first key of the first scene. */
export type Opening = Omit<Resolved, 'q' | 'roll'>;

export function shoot(scene: Scene, q: number, car: Pose, r: Room, opening?: Opening | null): Shot {
  const { w, h } = r;
  const s = at(scene.run, q);
  // An upright screen is narrow for its height: closer, so the car keeps its size.
  const u = (Math.min(w, h * 1.6) / 1000) * (h > w ? lerp(1, 1.5, part(h / w, 1, 1.9)) : 1);
  // One that swerves from side to side has the camera with it for only part of that.
  const { sway, road } = scene;
  const way = road.at(s).h;
  const head = sway ? way + short((car.heading ?? 0) - way) * sway[1] : (car.heading ?? 0);
  const [o, y0] = [sway ? road.side(s, scene.lane(s) * sway[0]) : car.at, car.at[1] - (car.bob ?? 0)];
  const [c, n] = [Math.cos(head * DEG), Math.sin(head * DEG)];
  const place = ([x, y, z]: P3): P3 => [o[0] + x * c - z * n, y0 + y, o[2] + x * n + z * c];
  const cockpit = (scene.high || garage.ride.rails) && placed(car);
  // And it has no room for a look far to one side of the plane.
  const beside = scene.high && h > w ? lerp(1, 0.4, part(h / w, 1, 1.9)) : 1;
  const last = scene.keys[scene.keys.length - 1].q;
  const keys: Resolved[] = scene.keys.map((k): Resolved => {
    const res = { q: k.q, at: k.pin ?? place(k.at ? (k.fit ? k.at : [k.at[0] * beside, k.at[1], k.at[2] * beside]) : [0, scene.high ? 0 : 0.95, 0]), yaw: k.fixed ? k.yaw : k.yaw + head, pitch: k.pitch, roll: k.roll ?? 0, dist: k.dist, scale: k.fit ? Math.min(k.size * u, w / ((h > w && k.slim) || k.fit)) : k.size * u, cx: (k.cx ?? 0.5) * w, cy: (k.cy ?? 0.6) * h };
    if (k.inside && cockpit) return { ...res, ...seated(k, cockpit) };
    if (!k.world) return res;
    // A place in the world, told as where the car is seen from there: moving to
    // or from it then never loses the car.
    const v = view({ ...res, at: (h > w && k.slimAt) || k.world });
    const [x, y] = v.flat(v.turn(res.at));
    return { ...res, cx: x, cy: y };
  });
  if (scene.from) keys.unshift(square(0, scene.from(r, car, s), r));
  else if (opening) keys.unshift({ ...opening, q: 0, roll: 0, at: place(opening.at), yaw: opening.yaw + head });
  if (scene.to) keys.push(square(Math.ceil(last), scene.to(r, car, s), r));
  // Always the short way round.
  for (let i = 1; i < keys.length; i++) keys[i].yaw += 360 * Math.round((keys[i - 1].yaw - keys[i].yaw) / 360);
  const pick = (f: (k: Resolved) => number) => through(keys.map((k) => [k.q, f(k)]), q);
  const shot: Shot = {
    at: [0, 1, 2].map((i) => pick((k) => k.at[i])) as P3, yaw: pick((k) => k.yaw), pitch: pick((k) => k.pitch), roll: pick((k) => k.roll),
    dist: Math.exp(pick((k) => Math.log(k.dist))), scale: Math.exp(pick((k) => Math.log(k.scale))), cx: pick((k) => k.cx), cy: pick((k) => k.cy),
  };
  // Through the back window and into the seat, each car has them somewhere else.
  // A surface is where it is already.
  const seats: [number, number][] = scene.keys.map((k) => [k.q, k.inside ? 1 : 0]);
  if (scene.from) seats.unshift([0, 0]);
  if (scene.to) seats.push([Math.ceil(last), 0]);
  const go = !cockpit && scene.keys.some((k) => k.inside) ? clamp(through(seats, q)) : 0;
  if (go > 0) shot.at[1] += go * byWay(garage.ride.way, placed(car).inside(view(shot).eye)[0]);
  return shot;
}
/** From place to place, with no corner in it. */
const byWay = (way: P2[], x: number) => {
  let [t, all] = [0, 0];
  for (let i = -4; i <= 4; i++) {
    const at = clamp(x + i * 0.06, way[0][0], way[way.length - 1][0]);
    const j = Math.max(1, way.findIndex((p) => p[0] >= at));
    const [a, b] = [way[j - 1], way[j]];
    const share = 5 - Math.abs(i);
    t += share * lerp(a[1], b[1], (at - a[0]) / (b[0] - a[0]));
    all += share;
  }
  return t / all;
};

/** The car at `q`: on its lane, turned with the road, wheels rolling, nose down as you brake. */
export function drive(scene: Scene, q: number, rolled: number, push: number, calm = 1): { car: Pose; s: number } {
  const s = at(scene.run, q);
  const z = scene.lane(s);
  const drift = (Math.atan2(scene.lane(s + 1) - z, 1) / DEG) * 0.9;
  const { h } = scene.road.at(s);
  if (scene.high) return { s, car: flown(scene, s, rolled, calm) };
  if (garage.ride.rails) return { s, car: { ...seat(scene.road, s, z), rolled: rolled + s, brake: push < -0.25 } };
  const bend = scene.road.at(s + 6).h - scene.road.at(s - 4).h;
  const hill = (Math.atan2(scene.road.at(s + 3).p[1] - scene.road.at(s - 3).p[1], 6) / DEG);
  return {
    s,
    car: { at: scene.road.side(s, z), heading: h + drift, rolled: rolled + s, steer: clamp(bend * 1.6 + drift * 0.8, -26, 26), roll: clamp(-bend * 0.25, -2.4, 2.4) * calm, pitch: hill + clamp(push, -1.6, 1.6) * calm, brake: push < -0.25 },
  };
}

/** From one bearing to another, the short way round. */
const short = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
/** The plane at `s`: it leans into its bends, its nose goes where it goes, and the air is never quite still. */
export function flown(scene: Scene, s: number, rolled = 0, calm = 0): Pose {
  const high = (d: number) => scene.road.at(d).p[1] + scene.high!(d);
  /** Which way it really goes: along the road, and across it. */
  const way = (d: number) => { const [a, b] = [d - 3, d + 3].map((k) => scene.road.side(k, scene.lane(k))); return Math.atan2(b[2] - a[2], b[0] - a[0]) / DEG; };
  const { h } = scene.road.at(s);
  const heading = h + short(way(s) - h);
  /** Degrees a metre, and how steeply it goes up. On its wheels it stays level. */
  const turn = short(way(s + 30) - way(s - 10)) / 40;
  const up = Math.atan2(high(s + 10) - high(s - 10), 20) / DEG;
  const [on, t] = [part(scene.high!(s), FEET + 0.1, FEET + 5), rolled];
  const bob = 0.16 * Math.sin(t * 0.2) * on * calm;
  return {
    at: scene.road.side(s, scene.lane(s), scene.high!(s) + bob), heading, bob, rolled: rolled + s,
    roll: ((scene.lean ?? 42) * Math.tanh(turn * 6.5) + 1.1 * Math.sin(t * 0.15 + 1) * calm) * on, pitch: (up * 0.9 + 0.5 * Math.sin(t * 0.17 + 2) * calm) * on + (scene.nose?.(s) ?? 0),
  };
}
/** How high it stands on its wheels. */
export const FEET = 1.16;
