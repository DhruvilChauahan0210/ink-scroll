import { driveIn } from '../built';
import { type Scene } from '../film';
import { drawRoad, type Item, makeRoad } from '../land';
import { AVENUE, country, FLEET, oncoming, paint, passing, plants, poseOf, type Slow, slower, stand, type Stand, surfaceOf, trail, VERGE, wires } from '../props';
import { drawModel, placed, type Pose } from '../solid';
import { MILKMAN, SCOOTER } from '../street';
import { AUTO, BUS } from '../traffic';

/* ── 1. Off the bridge, to the drive-in ────────────────────────────────── */

export const CINEMA: Stand = { what: driveIn, s: 196, z: -50, turn: 34 };
/** Whoever is ahead of us as we leave the bridge: one after another we go by them. None is in sight while we wait there. */
const SLOWER: Slow[] = [[SCOOTER, 56, 0.3], [AUTO, 84, 0.4], [MILKMAN, 110, 0.3], [AUTO, 140, 0.42], [BUS, 236, 0.5]];
export const SHORE: Scene = {
  id: 'shore', lane: passing(SLOWER), run: [[0, 28], [1, 176]],
  road: makeRoad(260, (s) => (s < 70 ? 0 : 0.16 * Math.sin((s - 70) / 45))),
  stops: [[1, 'The drive-in', 176]],
  keys: [
    { q: 0.34, yaw: 78, pitch: 12, dist: 15, size: 66, cx: 0.52, cy: 0.66 },
    { q: 0.6, at: [6, 1.4, -4], yaw: 52, pitch: 9, dist: 26, size: 42, cx: 0.55, cy: 0.7 },
  ],
  to: (r) => surfaceOf(SHORE.road, CINEMA, r.shape),
  draw: (c) => {
    const { s, road } = c;
    country(c, { seed: 1, birds: true });
    drawRoad(c.pen, c.v, road, s, { edges: 'posts', from: 6 });
    trail(c);
    // The front rows, engines off.
    const rows: Item[] = [];
    [15, 24].forEach((d, r) => { for (let i = -2; i < 3; i++) { if ((i + r) % 3 === 2) continue; const p = placed(poseOf(road, CINEMA)).pt([i * 5.4 + r * 2.4, 0, d + 9]); const m = FLEET[Math.abs(i * 3 + r) % 3 === 1 ? 4 : i % 2 ? 0 : 2]; const pose: Pose = { at: p, heading: road.at(CINEMA.s).h + CINEMA.turn - 90 }; rows.push({ depth: c.v.turn(p)[2], draw: () => drawModel(c.pen, c.v, m, pose) }); } });
    paint(c, [
      stand(c, CINEMA, 'to'), ...rows, ...oncoming(c, { from: 6 }), ...slower(c, SLOWER), ...wires(c, 9, { from: 6 }),
      ...plants(c, [...VERGE(1), ...AVENUE(1, ['palm', 'palm', 'round'])].map((r) => ({ ...r, clear: r.z < -9 ? [[120, 236]] as [number, number][] : [] })), { from: 6 }),
    ]);
  },
};
