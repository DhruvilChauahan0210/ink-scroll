import { airship, lcd } from '../aloft';
import { COCKPIT } from '../cars/cockpit';
import { type Key, type Scene } from '../film';
import { type Item, makeRoad } from '../land';
import { posters } from '../posters';
import { dash, paint, smoke } from '../props';
import { drawModel, type Pose } from '../solid';
import { lerp, part, soft } from '../stage';
import { airs, hung } from './air';
import { cloud, clouds, drawInside, land } from './below';
import { ring, ringFor } from './rings';
import { sea } from './sea';

/* ── 5. Into a cloud, through eight rings, and out over all of them ────── */

/** Where the airship is that you leave, and how high you are. */
const UP = 120;
const shipAt = (t: number): Pose => ({ at: road.side(-4, -70, UP + 2 + 0.6 * Math.sin(t * 0.22)), heading: road.at(-4).h });
const road = makeRoad(2000, (s) => (s > 1420 ? 0.05 * Math.sin((s - 1420) / 90) : 0));
/** The rings: where the first is, and how far it is from one to the next. */
const [FIRST, APART] = [338, 54];
const spin = (s: number) => soft(part(s, 230, 330)) * (1 - soft(part(s, FIRST + 7 * APART, FIRST + 7 * APART + 90)));
/** Round and round through them, as if down a screw. */
const lane = (s: number) => 9.5 * Math.sin(((s - FIRST) / (APART * 4)) * 2 * Math.PI) * spin(s);
const high = (s: number) => UP + 4.4 * (1 - Math.cos(((s - FIRST) / (APART * 4)) * 2 * Math.PI)) * spin(s);
/** Side on: the plane along the bottom of the screen, with the plates hanging over it. */
const RAIL: Omit<Key, 'q'> = { yaw: 0, pitch: 4, dist: 46, size: 27, cx: 0.3, cy: 0.87 };
const LAST = FIRST + 7 * APART;
/** Behind it, and near enough for each ring to go by all round you. */
const CHASE: Omit<Key, 'q'> = { at: [6, 1.4, 0], yaw: 90, pitch: 4, dist: 33, size: 34, cx: 0.5, cy: 0.63 };

export const CLOUDS: Scene = {
  id: 'under', road, lane, high, lean: 40, shade: (s) => 1 - part(s, 60, 130),
  run: [[0, -30], [0.09, 22], [0.2, 130], [0.31, 232], [0.745, LAST + 20], [0.85, LAST + 104], [0.97, 940], [1, 962], [2, 1190], [2.06, 1230], [2.14, 1290], [3, 1830]],
  stops: [[0.32, 'Into the white', 236], [0.9, 'Eight APIs, one import', LAST], [2, 'Eight plates, in the air', 956], [3, 'The panel in front of you', 1830]],
  cabin: [[2.2, 3.01]], sway: [0.8, 0.45],
  keys: [
    { q: 0.09, at: [3, 1, 0], yaw: 78, pitch: 9, dist: 40, size: 29, cx: 0.5, cy: 0.58 },
    { q: 0.155, yaw: 90, pitch: 6, dist: 24, size: 44, cx: 0.5, cy: 0.58 },
    { q: 0.3, ...CHASE }, { q: 0.74, ...CHASE },
    { q: 0.84, at: [2, 0, 0], yaw: 104, pitch: 9, dist: 40, size: 29, cx: 0.5, cy: 0.56 },
    { q: 0.92, at: [2, 0, 0], yaw: 58, pitch: 11, dist: 36, size: 32, cx: 0.46, cy: 0.64 },
    { q: 0.97, ...RAIL }, { q: 1, ...RAIL }, { q: 1.5, ...RAIL, cx: 0.4 }, { q: 2, ...RAIL, cx: 0.5 }, { q: 2.05, ...RAIL, cx: 0.5 },
    { q: 2.17, at: [2, 0, 0], yaw: 56, pitch: 12, dist: 36, size: 32, cx: 0.5, cy: 0.62 },
    { q: 2.28, yaw: 90, pitch: 6, dist: 24, size: 44, cx: 0.5, cy: 0.58 },
    ...COCKPIT.keys.map((k, i): Key => ({ ...k, q: 2.38 + i * 0.058, inside: true })),
  ],
  from: (r) => hung(shipAt(posters.time), airship(r.shape).face),
  to: dash,
  draw: (c) => {
    const { pen, v, s, q, facts } = c;
    airs(c);
    lcd.big = `${facts.gsapKb} KB`;
    lcd.small = 'GSAP + SCROLLTRIGGER + DRAWSVG';
    lcd.on = part(q, 0.12, 0.2);
    const white = part(s, 196, 236) * (1 - part(s, LAST + 26, LAST + 84));
    const above = s > (LAST + 236) / 2;
    const dusk = part(q, 1.9, 2.3);
    const all: Item[] = [];
    // What is under you: the country before it, and nothing but clouds after.
    if (white < 1) {
      if (above) {
        land(c, { seed: 5, bare: () => true, road: false, sun: [road.at(s).h + lerp(-52, 5, dusk), lerp(8, 3.4, dusk)], ridges: 0.45, birds: q > 2 });
        all.push(...sea(c, { y: UP - 34, seed: 2, way: 0 }));
      } else all.push(...land(c, { seed: 5, turn: 12, road: false, birds: true, sun: [34, 16] }), ...clouds(c, { every: 96, seed: 6, y: [UP - 40, UP + 26], z: [70, 260], r: [26, 58], from: 30, until: 190 }));
    }
    if (s < 240) for (const [d, z, y, r, n] of [[246, -58, 8, 74, 3], [252, 60, -6, 82, 8], [262, 0, 22, 90, 5], [240, 14, -30, 70, 11], [300, -20, 0, 130, 2]]) all.push(cloud(c, road.side(d, z, UP + y), r, n));
    drawInside(c, white);
    if (s < 170) { const ship = airship(c.shape); const pose = shipAt(c.t); all.push({ depth: v.turn(pose.at)[2], draw: () => { drawModel(pen, v, ship.model, pose); c.lift('from'); } }); }
    if (q < 1) facts.apis.forEach((name, i) => {
      const d = FIRST + i * APART;
      if (d < s - 4 || d > s + APART * 2.9 || s < 190) return;
      const at = road.side(d, lane(d), high(d));
      const m = ringFor(name);
      all.push({ depth: v.turn(at)[2], draw: () => {
        ring.t = c.t;
        ring.p = 1 - part(d - s, 15, APART * 1.12);
        ring.near = 1 - part(d - s, APART * 1.5, APART * 2.8);
        if (ring.near > 0.02) drawModel(pen, v, m, { at, heading: road.at(d).h + 90 });
      } });
    });
    smoke.much = 1 - white;
    // The page's own plates hang between you and the far clouds; two drones have each of them.
    if (c.plates) all.push({ depth: v.turn(road.side(s, -26, UP))[2], draw: () => { c.plates?.(0, 1, 96); c.front(); } });
    paint(c, all);
  },
};
