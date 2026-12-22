/** Clouds from above, as far as there is anything to see: heaps on a grid that stays where it is, the far ones first. */

import { hash } from '../built';
import type { Ctx } from '../film';
import { bearing, type Item } from '../land';
import { clamp, DEG, lerp, part, type P3 } from '../stage';

export type Sea = { /** How high its tops are, in the world. */ y: number; seed?: number; cell?: number; /** How far it goes in heaps; after that it is one flat white. */ far?: number; alpha?: number; /** Nobody goes nearer than this to a heap in the way. */ way?: number };

/** Heaps in rows, each with how near it is; the white they stand on goes down at once. */
export const sea = (c: Ctx, { y, seed = 0, cell = 64, far = 1500, alpha = 1, way = 0 }: Sea): Item[] => {
  const { pen, v, w, h, road, s, t } = c;
  if (alpha <= 0.01) return [];
  const { eye } = v;
  const over = eye[1] - y;
  if (over < 2) return [];
  const reach = far * (1 - pen.lite * 0.2);
  const a = bearing(v) * DEG;
  const [ca, sa] = [Math.cos(a), Math.sin(a)];
  // The white itself: from the horizon down.
  const out = (d: number) => v.turn([eye[0] + d * ca, y, eye[2] + d * sa]);
  const rim = out(6e4);
  const top = rim[2] < v.near ? clamp(v.flat(rim)[1], -h, h * 1.4) : -h;
  const roll = Math.tan(v.shot.roll * DEG);
  const [y0, y1] = [top + (roll * w) / 2, top - (roll * w) / 2];
  pen.path(`M0 ${y0.toFixed(1)}L${w} ${y1.toFixed(1)}V${h * 2}H0Z`, 'glass', alpha);
  // They drift, all of them together.
  const [dx, dz] = [t * 1.6, t * 0.5];
  type Row = { d: number; body: string; inner: string };
  const rows = new Map<number, Row>();
  const [ex, ez] = [eye[0] - dx, eye[2] - dz];
  const at = road.at(s);
  const [hc, hs] = [Math.cos(at.h * DEG), Math.sin(at.h * DEG)];
  /** Further off, two and then four of them make one. */
  for (const [lod, from, to] of [[1, 0, reach * 0.28], [2, reach * 0.28, reach * 0.6], [4, reach * 0.6, reach]] as const) {
    const g = cell * lod;
    for (let i = Math.floor((ex - to) / g); i * g < ex + to; i++) for (let j = Math.floor((ez - to) / g); j * g < ez + to; j++) {
      const n = i * 31.7 + j * 17.3 + seed * 5.1 + lod * 3;
      const [x, z] = [(i + 0.5 + (hash(n) - 0.5) * 0.7) * g, (j + 0.5 + (hash(n + 1) - 0.5) * 0.7) * g];
      const off = Math.hypot(x - ex, z - ez);
      if (off < from || off >= to) continue;
      const p: P3 = [x + dx, y - 2, z + dz];
      if (way) { const beside = Math.abs((p[2] - at.p[2]) * hc - (p[0] - at.p[0]) * hs); if (beside < way) continue; }
      const q = v.turn(p);
      if (q[2] > v.near) continue;
      const [sx, sy, k] = v.flat(q);
      const u = g * k * lerp(0.56, 0.86, hash(n + 2));
      if (u < 2 || sx < -u * 1.2 || sx > w + u * 1.2 || sy > h + u || sy < -u) continue;
      // Seen from right above, a heap is as deep as it is wide.
      const flat = lerp(0.3, 0.62, part(v.shot.pitch, 10, 70)) * lerp(0.75, 1.25, hash(n + 3)) * (lod > 1 ? 0.62 : 1);
      const bumps = u > 90 ? 6 : u > 26 ? 5 : 3;
      const fade = 1 - part(off, reach * 0.8, reach);
      if (fade < 0.3) continue;
      const f = (e: number, o: number) => `${(sx + e * u).toFixed(1)} ${(sy - o * u * flat).toFixed(1)}`;
      const tops = Array.from({ length: bumps + 1 }, (_, m) => { const e = lerp(-1, 1, m / bumps); return [e, m % bumps ? 0.25 + 0.75 * Math.sqrt(1 - e * e) * lerp(0.72, 1.12, hash(n + m * 7)) : 0] as const; });
      let d = `M${f(...tops[0])}`;
      let inner = '';
      for (let m = 1; m <= bumps; m++) {
        const [b, o] = [tops[m - 1], tops[m]];
        const r = Math.hypot((o[0] - b[0]) * u, (o[1] - b[1]) * u * flat) * lerp(0.53, 0.62, hash(n + m));
        d += `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${f(...o)}`;
        if (u > 60 && m < bumps && m % 2) inner += `M${f(o[0], o[1])}a${(r * 0.7).toFixed(1)} ${(r * 0.7).toFixed(1)} 0 0 ${o[0] < 0 ? 0 : 1} ${((o[0] < 0 ? 1 : -1) * r * 0.4).toFixed(1)} ${(r * 0.55).toFixed(1)}`;
      }
      // Its foot is lost in the ones before it.
      const key = Math.round(Math.log(-q[2] + 1) * (off < 200 ? 34 : 16));
      let row = rows.get(key);
      if (!row) rows.set(key, row = { d: q[2], body: '', inner: '' });
      row.d = Math.max(row.d, q[2]);
      row.body += d;
      row.inner += inner;
    }
  }
  return [...rows.values()].map((r) => ({ depth: r.d - cell, draw: () => {
    pen.path(r.body, 'glass', alpha);
    pen.path(r.body, 'detail', alpha * lerp(0.95, 0.3, part(-r.d, 160, reach * 0.8)));
    pen.path(r.inner, 'thin', alpha * 0.6);
  } }));
};
