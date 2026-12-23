/**
 * What the cars' bodies are made with. A shell runs through cross-sections, as
 * they are read off a drawing: corners that are close to flat have no line and
 * show only as an outline, so it looks as round as it is. Whatever is on it,
 * from the windows to the shut lines, is drawn flat from one side, as on the
 * drawing too, and laid on the faces it falls on. And for when the camera goes
 * in, the same shell comes with the middle out and its windows cut.
 */

import { block, brick, disc, letter, line, model, over, panel, planeOf, steps, wheels, WHOLE, type Brush, type Corner, type Face, type MarkInk, type Model, type Skin, type Solid, type Wheel } from '../solid';
import { DEG, hull, lens, lerp, type P2, type P3 } from '../stage';

/* ── Bodies ────────────────────────────────────────────────────────────── */

/** How far along, and one side of the section there, from the sill up to the edge of the top: heights and half-widths. */
export type Station = [x: number, ...ring: [y: number, z: number][]];
/** At an end: a line round it, or none, where another piece goes on. */
type End = 'line' | 'seam';
export type Shell = {
  at: Station[];
  /** Corners of the section, and sections, that are an edge and always have a line. */
  lines?: number[]; ribs?: number[];
  ends?: [back: End, front: End];
  tone?: Skin;
};
type Plane = { n: P3; d: number };

const toneOf = ({ n }: Plane): Skin => (n[1] > 0.62 ? 'top' : Math.abs(n[0]) > 0.62 ? 'end' : 'side');

/** Solids, one from each section to the next; with `inner`, both walls of it, from there out. */
export function shell({ at, lines = [0], ribs = [], ends = ['line', 'line'], tone }: Shell, inner?: number): Solid[] {
  const k = at[0].length - 1;
  const loopOf = ([x, ...ring]: Station): { p: P3; corner: number }[] => {
    const right = ring.map(([y, z], corner) => ({ p: [x, y, z] as P3, corner }));
    if (inner != null) return [...right, { p: [x, ring[k - 1][0], inner], corner: -1 }, { p: [x, ring[0][0], inner], corner: -1 }];
    return [...right, ...right.map(({ p: [a, b, c], corner }) => ({ p: [a, b, -c] as P3, corner })).reverse()];
  };
  const make = (flip: number): Solid[] => {
    const loops = at.map((s) => loopOf(s).map((c) => ({ ...c, p: [c.p[0], c.p[1], c.p[2] * flip] as P3 })));
    const n = loops[0].length;
    const mids = loops.slice(1).map((l, i): P3 => { const all = [...l, ...loops[i]]; return [0, 1, 2].map((a) => all.reduce((s, c) => s + c.p[a], 0) / all.length) as P3; });
    const quads = mids.map((mid, i) => loops[i].map((a, j) => {
      const q = [a.p, loops[i][(j + 1) % n].p, loops[i + 1][(j + 1) % n].p, loops[i + 1][j].p].filter((p, m, l) => { const o = l[(m + 1) % l.length]; return Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) > 1e-4; });
      if (q.length < 3) return null;
      const f = planeOf(q);
      return over(mid, f) > 0 ? { ...planeOf([...q].reverse()), pts: q.reverse() } : { ...f, pts: q };
    }));
    return quads.map((row, i): Solid => {
      const faces = row.flatMap((q, j): Face[] => {
        if (!q) return [];
        const strokes: Face['strokes'] = [];
        for (const [corner, beside] of [[j, (j + n - 1) % n], [(j + 1) % n, (j + 1) % n]]) {
          const c = loops[i][corner].corner;
          const other = row[beside];
          strokes.push({ pts: [loops[i][corner].p, loops[i + 1][corner].p], ink: 'line', edge: c >= 0 && !lines.includes(c) && other ? { n: other.n, d: other.d } : undefined });
        }
        for (const s of [i, i + 1]) {
          const last = s === 0 ? 'back' : s === at.length - 1 ? 'front' : null;
          if (last && ends[last === 'back' ? 0 : 1] === 'seam') continue;
          const other = quads[s === i ? i - 1 : i + 1]?.[j];
          strokes.push({ pts: [loops[s][j].p, loops[s][(j + 1) % n].p], ink: 'line', edge: !last && !ribs.includes(s) && other ? { n: other.n, d: other.d } : undefined });
        }
        return [{ n: q.n, d: q.d, pts: q.pts, tone: tone ?? toneOf(q), strokes, fills: [] }];
      });
      for (const [s, way, end] of [[0, -1, ends[0]], [at.length - 1, 1, ends[1]]] as const) {
        if ((s ? s - 1 : 0) !== i) continue;
        const l = loops[s].map((c) => c.p);
        const f = planeOf(l);
        const pts = f.n[0] * way < 0 ? l.reverse() : l;
        faces.push({ ...planeOf(pts), pts, tone: tone ?? 'end', strokes: end === 'line' ? pts.map((p, m) => ({ pts: [p, pts[(m + 1) % n]], ink: 'line' as const })) : [], fills: [] });
      }
      // Between two sections there is no wall, but the next piece starts there.
      return { faces, ends: [{ n: [-1, 0, 0], d: -at[i][0] }, { n: [1, 0, 0], d: at[i + 1][0] }].map((q) => (at[i + 1][0] > at[i][0] ? q : { n: [-q.n[0], 0, 0] as P3, d: -q.d })) as Plane[] };
    });
  };
  return inner == null ? make(1) : [...make(1), ...make(-1)];
}

/* ── What is drawn on them ─────────────────────────────────────────────── */

/** Seen from the side it is [x, y], from the front or the back [z, y], and from above [x, z]. */
export type From = 'side' | 'front' | 'back' | 'top';
export type Drawn = { from: From; pts: P2[]; ink: MarkInk; close: boolean; fill?: Skin; /** Across the middle: there is no second one on the other side. */ one: boolean; /** A tone and no line round it. */ bare?: boolean };
const AXES: Record<From, [number, number, number]> = { side: [0, 1, 2], front: [2, 1, 0], back: [2, 1, 0], top: [0, 2, 1] };
type More = { ink?: MarkInk; one?: boolean };
/** A line, an outline, a shape with a tone of its own, and an opening. */
export const stroke = (from: From, pts: P2[], o: More = {}): Drawn => ({ from, pts, ink: o.ink ?? 'line', close: false, one: !!o.one });
export const outline = (from: From, pts: P2[], o: More = {}): Drawn => ({ ...stroke(from, pts, o), close: true });
export const area = (from: From, pts: P2[], fill: Skin, o: More = {}): Drawn => ({ ...outline(from, pts, o), fill });
export const hole = (from: From, pts: P2[], o: More = {}): Drawn => area(from, pts, 'glass', o);
/** Shapes for them. */
export const box = (a0: number, a1: number, b0: number, b1: number): P2[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const round = (a: number, b: number, r: number, q = r, n = 18): P2[] => steps(0, 360, n).slice(0, n).map((t) => [a + r * Math.cos(t * DEG), b + q * Math.sin(t * DEG)]);
export const arc = (a: number, b: number, r: number, from: number, to: number, n = 14): P2[] => steps(from, to, n).map((t) => [a + r * Math.cos(t * DEG), b + r * Math.sin(t * DEG)]);

const turn = (a: P2, b: P2, p: P2) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
const size = (p: P2[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const wound = (p: P2[]) => (size(p) < 0 ? [...p].reverse() : p);
const at = (p: P2, q: P2, t: number): P2 => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
/** The part of a shape on the left of a line, or on its right. */
const half = (shape: P2[], a: P2, b: P2, s = 1): P2[] => shape.flatMap((p, i) => {
  const q = shape[(i + 1) % shape.length];
  const [m, n] = [turn(a, b, p) * s, turn(a, b, q) * s];
  return [...(m >= 0 ? [p] : []), ...((m > 0 && n < 0) || (m < 0 && n > 0) ? [at(p, q, m / (m - n))] : [])];
});
const within = (shape: P2[], round: P2[]) => round.reduce((s, a, i) => (s.length ? half(s, a, round[(i + 1) % round.length]) : s), shape);
/** The parts of a line inside a shape. */
const lineIn = (pts: P2[], round: P2[]): P2[][] => {
  let runs = [pts];
  round.forEach((a, i) => {
    const b = round[(i + 1) % round.length];
    runs = runs.flatMap((run) => {
      const out: P2[][] = [];
      let on: P2[] = [];
      run.forEach((p, j) => {
        const m = turn(a, b, p);
        if (j) { const n = turn(a, b, run[j - 1]); if ((m > 1e-9 && n < -1e-9) || (m < -1e-9 && n > 1e-9)) on.push(at(run[j - 1], p, n / (n - m))); }
        if (m >= -1e-9) on.push(p); else { if (on.length > 1) out.push(on); on = []; }
      });
      if (on.length > 1) out.push(on);
      return out;
    });
  });
  return runs;
};

const LEAST: Record<From, (n: P3) => boolean> = { side: (n) => Math.abs(n[2]) > 0.24, front: (n) => n[0] > 0.2, back: (n) => n[0] < -0.2, top: (n) => n[1] > 0.3 };
/** A face as it is from there, and back from the drawing onto the face. */
const seen = (q: Plane & { pts: P3[] }, from: From) => {
  if (!LEAST[from](q.n)) return null;
  const [a, b, c] = AXES[from];
  return {
    shape: wound(q.pts.map((p): P2 => [p[a], p[b]])),
    up: (p: P2): P3 => { const r: P3 = [0, 0, 0]; r[a] = p[0]; r[b] = p[1]; r[c] = (q.d - q.n[a] * p[0] - q.n[b] * p[1]) / q.n[c]; return r; },
  };
};
const copies = (m: Drawn): P2[][] => (m.from === 'side' || m.one ? [m.pts] : [m.pts, m.pts.map(([a, b]): P2 => (m.from === 'top' ? [a, -b] : [-a, b]))]);

const facing = (pts: P3[], n: P3) => { const f = planeOf(pts); return f.n[0] * n[0] + f.n[1] * n[1] + f.n[2] * n[2] < 0 ? [...pts].reverse() : pts; };

/** Lays drawings on whatever faces that way. */
export const draw = (list: Solid[], marks: Drawn[]): Solid[] => {
  for (const s of list) for (const q of s.faces) for (const m of marks) {
    const on = seen(q, m.from);
    if (!on) continue;
    for (const pts of copies(m)) {
      // All of them the same way round as their face: two that overlap would else be a hole together.
      if (m.fill) { const p = within(pts, on.shape); if (p.length > 2 && Math.abs(size(p)) > 2e-5) q.fills.push({ pts: facing(p.map(on.up), q.n), tone: m.fill }); }
      if (!m.bare) for (const p of lineIn(m.close ? [...pts, pts[0]] : pts, on.shape)) q.strokes.push({ pts: p.map(on.up), ink: m.ink });
    }
  }
  return list;
};

/** A face whose four corners are not on one plane, as the two that are: flattened, it would no longer meet the next one. */
const untwisted = (q: Face): Face[] => {
  if (q.pts.length !== 4 || q.pts.every((p) => Math.abs(over(p, q)) < 1e-3)) return [q];
  const [a, b, c, d] = q.pts;
  return [[a, b, c], [a, c, d]].map((pts) => ({ ...planeOf(pts), pts, tone: q.tone, fills: [], strokes: q.strokes.filter((t) => t.pts.every((p) => pts.includes(p)) && !(t.pts.includes(a) && t.pts.includes(c))) }));
};
/**
 * A shell of nothing but its skin, with the panes cut out of it: every face a
 * solid of its own that has an inside as well. What only the road ahead could
 * see is left out.
 */
export const cutOut = (list: Solid[], panes: Drawn[], inside: Skin = 'end'): Solid[] => list.flatMap((s) => s.faces.flatMap(untwisted).flatMap((q): Solid[] => {
  if (q.n[1] < -0.5) return [];
  let rest: { pts: P3[]; strokes: Face['strokes'] }[] = [{ pts: q.pts, strokes: q.strokes }];
  for (const m of panes) {
    const on = seen(q, m.from);
    if (!on) continue;
    const flat = ([x, y, z]: P3): P2 => { const [a, b] = AXES[m.from]; const p = [x, y, z]; return [p[a], p[b]]; };
    for (const pts of copies(m)) {
      const pane = wound(hull(pts));
      rest = rest.flatMap((r) => {
        let shape = wound(r.pts.map(flat));
        const hit = within(shape, pane);
        // A window that only just reaches onto a face would leave a crack in it.
        if (hit.length < 3 || Math.abs(size(hit)) < Math.abs(size(shape)) * 0.01) return [r];
        const out: typeof rest = [];
        pane.forEach((a, i) => {
          const b = pane[(i + 1) % pane.length];
          const piece = half(shape, a, b, -1);
          if (piece.length > 2 && Math.abs(size(piece)) > 1e-6) out.push({
            pts: piece.map(on.up),
            strokes: [
              ...r.strokes.flatMap((t) => lineIn(t.pts.map(flat), wound(piece)).map((p) => ({ ...t, pts: p.map(on.up) }))),
              ...lineIn([a, b], shape).map((p) => ({ pts: p.map(on.up), ink: 'line' as const })),
            ],
          });
          shape = half(shape, a, b);
        });
        return out;
      });
    }
  }
  const back: Plane = { n: [-q.n[0], -q.n[1], -q.n[2]], d: -q.d };
  const faces = rest.flatMap((r): Face[] => [
    ...(q.n[0] > 0.3 ? [] : [{ n: q.n, d: q.d, pts: facing(r.pts, q.n), tone: q.tone, strokes: r.strokes, fills: [] }]),
    { ...back, pts: facing(r.pts, back.n), tone: inside, strokes: r.strokes.filter((t) => !t.edge), fills: [] },
  ]);
  return faces.length ? [{ faces }] : [];
}));
/** Metres the glass lies behind its wall: that is drawn after it, and the line round the hole stays whole. */
const SUNK = 0.005;
/** The glass itself, on whatever faces it lies: a solid with a name, to be faded. */
export const pane = (list: Solid[], m: Drawn): Solid[] => {
  const faces = list.flatMap((s) => s.faces.flatMap((q): Face[] => {
    const on = seen(q, m.from);
    const p = on ? within(m.pts, on.shape) : [];
    return on && p.length > 2 && Math.abs(size(p)) > 1e-4 ? [{ n: q.n, d: q.d - SUNK, pts: p.map((c) => on.up(c).map((x, i) => x - q.n[i] * SUNK) as P3), tone: 'glass', strokes: [], fills: [] }] : [];
  }));
  return faces.map((f) => ({ faces: [f], tag: 'glass' }));
};

/* ── Moving them ───────────────────────────────────────────────────────── */

/** The same solids somewhere else, with their wheels and with all they draw themselves. */
export const moved = (list: Solid[], [dx, dy, dz]: P3): Solid[] => {
  const to = ([x, y, z]: P3): P3 => [x + dx, y + dy, z + dz];
  const plane = (p: Plane): Plane => ({ n: p.n, d: p.d + p.n[0] * dx + p.n[1] * dy + p.n[2] * dz });
  return list.map((s) => ({
    ...s,
    ends: s.ends?.map(plane),
    wheel: s.wheel && { ...s.wheel, hub: to(s.wheel.hub) },
    faces: s.faces.map((q) => ({
      ...plane(q), tone: q.tone, pts: q.pts.map(to),
      strokes: q.strokes.map((t) => ({ ...t, pts: t.pts.map(to), edge: t.edge && plane(t.edge) })),
      fills: q.fills.map((t) => ({ ...t, pts: t.pts.map(to) })),
    })),
    more: s.more && s.more !== WHOLE ? (b: Brush) => {
      const pt = (p: P3) => b.w.pt(to(p));
      s.more!({ ...b, w: { ...b.w, pt }, l: lens(b.v, pt), eye: [b.eye[0] - dx, b.eye[1] - dy, b.eye[2] - dz] });
    } : s.more,
  }));
};

/* ── Parts ─────────────────────────────────────────────────────────────── */

/** Something on both sides, from `inner` out to `outer`. */
export const pair = (x0: number, x1: number, y0: number, y1: number, inner: number, outer: number, tone?: Skin) => block([[x0, y0, outer], [x1, y0, outer], [x1, y1, outer], [x0, y1, outer]], { tone }, inner);

/** An arch over a wheel, standing out of the side, between two lines drawn over it from the front to the back. */
export const arch = (under: P2[], top: P2[], inner: number, outer: number, tone?: Skin): Solid[] => under.slice(1).flatMap((q, i) => {
  const last = i === under.length - 2;
  const c = ([x, y]: P2): Corner => [x, y, outer];
  return block([c(under[i]), c(top[i]), c(top[i + 1]), c(q)], { seam: [...(i ? [0] : []), ...(last ? [] : [2])], tone }, inner);
});
/** The dark over a wheel, round but for where the sill cuts it off. */
export const well = (x: number, r: number, q: number, sill: number): Drawn => {
  const a = Math.asin((sill - r) / q) / DEG;
  return hole('side', arc(x, r, q, a, 180 - a, 24), { ink: 'thin' });
};
/** Wheels on both sides: the face of each just out of the side, and as much of the tyre as hangs under the sill. */
export const rolling = (xs: number[], r: number, side: number, sill: number, width: number, kind: Wheel['kind']): Solid[] => {
  const b = Math.asin((r - sill) / r) / DEG;
  return [
    ...xs.flatMap((x) => block(steps(180 + b, 360 - b, 8).map((a): Corner => [x + r * Math.cos(a * DEG), r + r * Math.sin(a * DEG), side]), { tone: 'glass', smooth: [1, 2, 3, 4, 5, 6, 7] }, side - width)),
    ...wheels(xs.flatMap((x) => [1, -1].map((s): Wheel => ({ hub: [x, r, s * (side + 0.042)], r, width: 0.028, axis: 'z', side: s, turns: true, kind })))),
  ];
};

/** What it says on a racing car's doors. Set by the page: how much this library weighs. */
export const plate = { number: '' };
/** A disc on each door with the number in it. */
export const roundel = (x: number, y: number, r: number, z: number): Solid[] => [1, -1].flatMap((s) => {
  const ring = disc(x, y, s * z, r, 'z', 24);
  return panel(s > 0 ? ring : [...ring].reverse(), 'glass', [line(disc(x, y, s * z, r * 0.88, 'z', 24), 'thin', true)], (b) => {
    if (b.eye[2] * s > z) letter(b, plate.number, [x, y - r * 0.27, s * (z + 0.002)], [s, 0, 0], r * 0.86, 'word');
  });
});

/** The floor and the wall behind the seats, for a shell with the middle out. */
export const tub = (x0: number, x1: number, floor: number, inner: number, back: number, front: number): Solid[] => [
  ...brick(x0, x1, floor, floor + 0.05, -inner, inner),
  ...brick(x0, x0 + 0.05, floor + 0.05, back, -inner, inner),
  ...brick(x1 - 0.1, x1, floor + 0.05, front, -inner, inner),
];
export const small = (make: () => Solid[], long: number, tall: number): Model => model(make, long, tall);
