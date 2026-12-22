import { drawBore } from '../bore';
import { portal, readout } from '../built';
import { legOf, screen, type Tour } from '../cars/cabin';
import { at, type Ctx, type Key, type Scene } from '../film';
import { drawRoad, type Item, makeRoad } from '../land';
import { type Row } from '../plants';
import { AVENUE, beams, comers, country, dash, eyes, keep, paint, plants, sight, stand, type Stand, surfaceOf, thing, trail, VERGE, vehicle, wires } from '../props';
import { steps } from '../solid';
import { clamp, DEG, lerp, type P2, part, soft } from '../stage';
import { RIGID } from '../truck';
import { SCALE } from './pass';

/* ── 5. Under the mountain, along the plates, and into the dusk ────────── */

export const SCALE_2: Stand = { ...SCALE, s: 8, z: -16 };
export const [MOUTH, LIGHT] = [112, 392];
/** The way in, with a banner across the front of it that says what is in there. */
const front = (apis: string[]): Stand => ({ what: (shape) => portal(shape, 'API TUNNEL', { big: `${apis.length} APIs`, small: 'one import', note: apis.map((n) => n.replace('scroll', '').toLowerCase()).join(' · ') }), s: MOUTH, z: 0, turn: 90 });
/** Side on: the car along the bottom of the screen, with the plates standing over it. */
export const RAIL: Omit<Key, 'q'> = { yaw: 0, pitch: 2.5, dist: 26, size: 46, cx: 0.3, cy: 0.865 };
/** How far back from the road the plates stand. */
const PLATES = -9;
/** While the screen in the dash goes through the names. */
const [FIRST_NAME, LAST_NAME] = [0.41, 0.745];
export const UNDER: Scene = {
  id: 'under', lane: keep, run: [[0, -4], [0.09, 16], [0.175, 72], [0.28, 130], [0.715, 322], [0.835, 383], [0.968, 455], [1, 470], [2, 580], [2.055, 608], [2.12, 628], [3, 868]],
  road: makeRoad(960, (s) => (s < 150 ? 0 : s < 372 ? 0.13 * Math.sin((s - 150) / 60) * Math.min(1, (372 - s) / 30) : s < 640 ? 0 : 0.1 * Math.sin((s - 640) / 50))),
  stops: [[0.247, 'The API tunnel', MOUTH], [0.9, 'Eight APIs, one import', LIGHT], [2, 'Eight plates, by the road', 470], [3, 'The test bench', 868]],
  cabin: [[0.19, 0.88], [2.24, 3.01]],
  keys: [
    // Round by the kerb, and over the road between the tunnel and the plates: never through whoever comes the other way.
    { q: 0.09, at: [3, 1.5, 0], yaw: 100, pitch: 9.5, dist: 24, size: 46, cx: 0.5, cy: 0.77 },
    { q: 0.175, yaw: 90, pitch: 7, dist: 11.5, size: 84, cx: 0.5, cy: 0.74 },
    eyes(0.28, [-4.4, 1.78, 0], [-0.6, 1.4, 0], 860),
    eyes(0.365, [-1.5, 1.6, 0.04], [0.3, 1.36, 0.02], 760),
    eyes(0.445, [-0.62, 1.43, 0.26], [0.3, 1.27, 0.16], 760),
    eyes(0.715, [-0.62, 1.43, 0.26], [0.3, 1.27, 0.16], 760),
    eyes(0.775, [-1.5, 1.6, 0.04], [0.3, 1.36, 0.02], 760),
    eyes(0.835, [-4.4, 1.78, 0], [-0.6, 1.4, 0], 860),
    { q: 0.896, yaw: 76, pitch: 18, dist: 19, size: 56, cx: 0.48, cy: 0.7 }, { q: 0.97, ...RAIL },
    { q: 1, ...RAIL }, { q: 1.5, ...RAIL, cx: 0.4 }, { q: 2, ...RAIL, cx: 0.5 }, { q: 2.05, ...RAIL, cx: 0.5 },
    { q: 2.17, yaw: 58, pitch: 18, dist: 20, size: 54, cx: 0.5, cy: 0.7 },
    { q: 2.32, yaw: 90, pitch: 9, dist: 11.5, size: 84, cx: 0.5, cy: 0.68 },
    eyes(2.48, [-4.4, 1.78, 0], [-0.6, 1.4, 0], 860),
    eyes(2.6, [-1.5, 1.6, 0.04], [0.3, 1.36, 0.02], 760),
    eyes(2.74, [-0.74, 1.4, 0.05], [0.25, 1.2, 0.03], 760),
  ],
  from: (r) => surfaceOf(UNDER.road, SCALE_2, r.shape),
  to: dash,
  draw: (c) => {
    const { pen, v, road, s, q, facts } = c;
    /** How far along the road you are looking from: past a place, or not yet. */
    const past = (d: number) => { const { p, h } = road.at(d); return (v.eye[0] - p[0]) * Math.cos(h * DEG) + (v.eye[2] - p[2]) * Math.sin(h * DEG); };
    const [before, beyond] = [past(MOUTH) < 0, past(LIGHT) > 0];
    const within = !before && !beyond;
    // Side on, nothing stands between you and the car.
    const low = part(q, 0.9, 0.955) * (1 - part(q, 2.06, 2.14));
    const dusk = part(q, 2, 2.3);
    if (q < 1) readout.text = `${facts.kb} KB`;
    country(c, { seed: q > 1.5 ? 6 : 5, ridges: lerp(1.2, 0.8, low), sun: q > 2 ? [road.at(868).h, 2.4] : undefined, birds: q > 2 });
    if (before) drawRoad(pen, v, road, s, { edges: 'posts', until: MOUTH });
    else if (s > LIGHT - 200) drawRoad(pen, v, road, s, { edges: 'posts', from: LIGHT });
    const cars = others(c, s < 255 || q > 2.2, before || beyond);
    // From inside, what is out there is seen down the end of it: that first, and the bore round it.
    if (within && s > LIGHT - 200) [...cars.filter((i) => i.s > LIGHT), ...plants(c, WILD, { from: LIGHT + 10 })].sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
    if (!beyond) drawBore(pen, v, road, s, MOUTH, LIGHT, [48, 116, 184, 244].map((d) => MOUTH + d));
    trail(c, within ? 60 : 160);
    beams(c, Math.max(part(s, MOUTH - 14, MOUTH + 14) * (1 - part(s, LIGHT - 34, LIGHT)), dusk));
    const reach = beyond ? { from: LIGHT + 10 } : { until: MOUTH - 14 };
    screen.tour = q < 1 ? tour(facts.apis, q, UNDER) : null;
    paint(c, [
      ...(before ? [stand(c, front(facts.apis))] : []),
      ...(before ? [stand(c, SCALE_2, 'from'), thing(c, RIGID, 28, -30, -90)] : []),
      ...(within ? cars.filter((i) => i.s < LIGHT) : cars),
      ...(within ? [] : [...wires(c, 9, { ...reach, from: q > 1.8 ? 640 : 1e9 }), ...plants(c, WILD, reach)]),
      // The page's own plates stand between the far side of the road and the hills: what is nearer goes over them.
      ...(c.plates ? [{ depth: v.turn(road.side(s, PLATES))[2], draw: () => { const [, ground, metre] = v.flat(v.turn(road.side(s, PLATES))); c.plates?.(ground, metre); c.front(); } }] : []),
    ]);
    screen.tour = null;
  },
};

/** What grows along it: nothing under the camera, nothing between the plates and the car, and nothing between the car and you. */
const WILD = [...VERGE(5), ...AVENUE(5)].map((r): Row => ({ ...r, clear: r.z > 9 ? [[380, 640]] : r.z > 0 ? [[424, 616]] : r.z < -9 ? [[-40, 70], ...(r.z > -40 ? [[446, 612] as [number, number]] : [])] : [] }));

/* ── Whoever comes the other way ───────────────────────────────────────── */

/** Those on the road just now, by number. */
const about = new Set<number>();
let last = NaN;
/**
 * Who there is gets settled where they are too far off to be made out, or behind
 * you: nobody turns up close to, and nobody is gone. With the road closed to
 * them, the ones already near still come by, and after that it is empty.
 */
const others = (c: Ctx, open: boolean, air: boolean): (Item & { s: number })[] => {
  const [every, pace] = [84, 13];
  const far = air ? sight(c, 290) : 110;
  const jumped = !(Math.abs(c.s - last) < 40);
  last = c.s;
  const here = comers(c.t, c.s, { every, pace, seed: 6, ahead: sight(c, 300) }).map((k) => ({ ...k, id: Math.round((k.s + pace * c.t) / every) }));
  for (const id of about) if (!here.some((k) => k.id === id)) about.delete(id);
  for (const { id, s } of here) if (jumped || s - c.s > far || s - c.s < -30) { if (open) about.add(id); else about.delete(id); }
  return here.filter((k) => about.has(k.id)).map((k) => ({ ...vehicle(c, k.model, k.s, -keep(), true, pace * c.t), s: k.s }));
};

/* ── What the dash goes through on the way ─────────────────────────────── */

const box = (x: number, y: number, w: number, h: number): P2[] => [[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h], [x - w, y - h]];
const ring = (r: number, share = 1): P2[] => steps(90, 90 - 360 * share, Math.max(2, Math.ceil(22 * share))).map((a) => [r * Math.cos(a * DEG), r * Math.sin(a * DEG)]);
const wave = (to: number): P2[] => steps(-0.95, lerp(-0.95, 0.95, to), Math.max(1, Math.ceil(20 * to))).map((x) => [x, 0.62 * Math.sin(x * 3.6)]);
/** A line of hills, moved along by `by`. */
const hills = (y: number, high: number, by: number, n: number): P2[] => steps(-0.95, 0.95, 18).map((x) => [x, y + high * Math.abs(((x + by) * n + 100) % 2 - 1)]);
/** Each of them at what it does, `p` of the way through; and one short line of it. */
const DOES: Record<string, { line: string; sign: (p: number) => ReturnType<Tour['sign']> }> = {
  scrollDraw: { line: 'Any path, drawn by the scroll', sign: (p) => ({ pale: [wave(1)], red: p > 0 ? [wave(p)] : [] }) },
  scrollAnimate: { line: 'Any CSS property, scrubbed', sign: (p) => {
    const [x, y, a, k] = [lerp(-0.55, 0.5, p), lerp(-0.5, 0.45, p), (45 + 180 * p) * DEG, lerp(0.38, 0.62, p)];
    return { pale: [[[-0.55, -0.5], [0.5, 0.45]], box(-0.55, -0.5, 0.27, 0.27)], red: [[0, 1, 2, 3, 4].map((i): P2 => [x + k * Math.cos(a + (i * Math.PI) / 2), y + k * Math.sin(a + (i * Math.PI) / 2)])] };
  } },
  scrollText: { line: 'Words and letters, one by one', sign: (p) => {
    const words = ([[-0.9, -0.25, 0.6], [0, 0.9, 0.6], [-0.9, 0.3, 0], [0.55, 0.9, 0], [-0.9, -0.5, -0.6], [-0.25, 0.6, -0.6]] as const).map(([x0, x1, y], i) => ({ in: clamp(p * 6.6 - i), run: [x0, x1, y] }));
    const at = (l: typeof words) => l.map(({ in: n, run: [x0, x1, y] }): P2[] => [[x0, y - 0.3 * (1 - soft(n))], [x1, y - 0.3 * (1 - soft(n))]]);
    return { pale: at(words.filter((w) => w.in >= 1)), red: at(words.filter((w) => w.in > 0 && w.in < 1)) };
  } },
  scrollPin: { line: 'Hold a section, keep scrolling', sign: (p) => ({
    pale: steps(0, 4, 4).slice(0, 4).flatMap((i): P2[][] => { const y = ((i * 0.45 + p * 1.8) % 1.8) - 0.9; return Math.abs(y) < 0.44 ? [[[-0.95, y], [-0.66, y]], [[0.66, y], [0.95, y]]] : [[[-0.95, y], [0.95, y]]]; }),
    red: [box(0, 0, 0.56, 0.36), [[0, 0.36], [0, 0.02]]],
  }) },
  scrollParallax: { line: 'Layers, each at its own pace', sign: (p) => ({ pale: [hills(0.2, 0.62, p * 0.35, 1.4), hills(-0.25, 0.42, p * 0.8, 2)], red: [hills(-0.8, 0.36, p * 1.7, 2.6)] }) },
  scrollVideo: { line: 'Video, tied to the scroll', sign: (p) => ({ pale: [box(0, 0.18, 0.95, 0.66), [[-0.2, -0.12], [0.32, 0.18], [-0.2, 0.48], [-0.2, -0.12]], [[-0.95, -0.8], [0.95, -0.8]]], red: [[[-0.95, -0.8], [lerp(-0.94, 0.95, p), -0.8], [lerp(-0.94, 0.95, p), -0.62]]] }) },
  scrollCounter: { line: 'Numbers that count on arrival', sign: (p) => ({ pale: [ring(0.98)], red: p > 0.01 ? [ring(0.98, p)] : [], text: String(Math.round(p * 100)) }) },
  scrollSnap: { line: 'Stops cleanly at each section', sign: (p) => {
    // Two pages pass, each with a stop at the end of it.
    const to = soft(clamp(p * 3.2 - 0.4)) + soft(clamp(p * 3.2 - 1.9));
    const sheets = [0, 1, 2].map((i) => (to - i) * 1.24).filter((y) => Math.abs(y) < 1.4).map((y): P2[] => box(0, (clamp(y + 0.5, -1, 1) + clamp(y - 0.5, -1, 1)) / 2, 0.62, (clamp(y + 0.5, -1, 1) - clamp(y - 0.5, -1, 1)) / 2));
    return { pale: sheets, red: [-1, 1].flatMap((m): P2[][] => [[[m * 0.7, 0.62], [m * 0.92, 0.62], [m * 0.92, -0.62], [m * 0.7, -0.62]]]) };
  } },
};
let made: { of: string[]; on: Scene; tour: Omit<Tour, 'at'> } | null = null;
const tourOf = (names: string[], on: Scene): Omit<Tour, 'at'> => {
  if (made?.of !== names || made.on !== on) made = { of: names, on, tour: {
    names, lines: names.map((n) => DOES[n]?.line ?? ''),
    stations: names.map((_, i) => { const q = lerp(FIRST_NAME, LAST_NAME, (i + 0.5) / names.length); return legOf(on, q, at(on.run, q)); }),
    sign: (i, p) => DOES[names[i]]?.sign(p) ?? { pale: [], red: [] },
  } };
  return made.tour;
};
/** What the screen goes through at `q`, on the way there or on the flight. */
export const tour = (names: string[], q: number, on: Scene): Tour => ({ ...tourOf(names, on), at: ((q - FIRST_NAME) / (LAST_NAME - FIRST_NAME)) * names.length });
