import { arcCenter, arcPoint, geometry, isLower, num, transformArc, type Arc, type Letter, type Pt, type Seg } from '../pathedit/path-data';
import { shapePath, readLength, readPoints, type Get, type ShapeTag } from '../shape2path/convert';
import { apply, isUpright, uniformScale, type Matrix } from './matrix';

/**
 * A path or a basic shape under a matrix, written with new coordinates and no
 * transform. Pure functions, no DOM.
 *
 * Lines and curves are exact: a matrix moves a Bézier by moving its points.
 * An arc stays an arc, with the radii and rotation of the ellipse the matrix
 * makes of its own. What is left is rounding, and `shift` is the furthest any
 * point moved because of it.
 */

/** Decimal places, or 'exact' for 12 significant digits. */
export type Places = 'exact' | 4 | 3 | 2 | 1;

export function rounder(places: 'exact' | number): (n: number) => number {
  return (n) => {
    const v = places === 'exact' ? (Math.abs(n) < 1e-9 ? 0 : Number(n.toPrecision(12))) : Number(n.toFixed(places));
    return v === 0 ? 0 : v;
  };
}

/** A width or a dash: rounded the same way, with more digits where that would move it by over 0.5%. */
export function roundSize(n: number, places: 'exact' | number): number {
  const v = rounder(places)(n);
  return Math.abs(v - n) > Math.abs(n) * 0.005 ? Number(n.toPrecision(3)) : v;
}

export type Flat = { segs: Seg[]; shift: number };

const gap = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function flattenPath(segs: Seg[], m: Matrix, places: Places): Flat {
  const round = rounder(places);
  const unit = places === 'exact' ? 1e-6 : 10 ** -places;
  const straight = m[1] === 0 && m[2] === 0;
  const out: Seg[] = [];
  /** The pen where the rounded path has it, so rounding never adds up along relative commands. */
  let cur: Pt = [0, 0];
  let sub: Pt = [0, 0];
  let shift = 0;

  geometry(segs).forEach((g, i) => {
    const lower = isLower(segs[i].c);
    const base: Pt = g.rel ? cur : [0, 0];
    /** The numbers to write for a point, and where that puts it. */
    const put = (q: Pt, from = base): { v: Pt; at: Pt } => {
      const v: Pt = [round(q[0] - from[0]), round(q[1] - from[1])];
      const at: Pt = [from[0] + v[0], from[1] + v[1]];
      shift = Math.max(shift, gap(at, q));
      return { v, at };
    };
    const push = (c: string, v: number[], at: Pt) => {
      out.push({ c: (lower ? c.toLowerCase() : c) as Letter, v });
      cur = at;
    };
    const end = apply(m, g.end);

    switch (g.type) {
      case 'Z':
        push('Z', [], sub);
        return;
      case 'M':
      case 'L':
      case 'T': {
        const e = put(end);
        push(g.type, e.v, e.at);
        if (g.type === 'M') sub = e.at;
        return;
      }
      case 'H':
      case 'V': {
        if (!straight) {
          const e = put(end);
          push('L', e.v, e.at);
          return;
        }
        const k = g.type === 'H' ? 0 : 1;
        const v = round(end[k] - base[k]);
        const at: Pt = k ? [cur[0], base[1] + v] : [base[0] + v, cur[1]];
        shift = Math.max(shift, gap(at, end));
        push(g.type, [v], at);
        return;
      }
      case 'C': {
        const [c1, c2, e] = [put(apply(m, g.c1!)), put(apply(m, g.c2!)), put(end)];
        push('C', [...c1.v, ...c2.v, ...e.v], e.at);
        return;
      }
      case 'S':
      case 'Q': {
        const [c, e] = [put(apply(m, (g.type === 'S' ? g.c2 : g.c1)!)), put(end)];
        push(g.type, [...c.v, ...e.v], e.at);
        return;
      }
      case 'A': {
        const start = apply(m, g.start);
        const arc = transformArc(g.arc!, [m[0], m[1], m[2], m[3]]);
        // A circle has no direction to turn.
        if (Math.abs(arc.rx - arc.ry) <= 1e-9 * arc.rx) arc.rot = 0;
        const turn = (deg: number) => (places === 'exact' ? round(deg) : Number(deg.toFixed(places + 2)));
        const c = arcCenter(start, end, arc);
        const e = put(end);
        const write = (a: Arc, p: { v: Pt; at: Pt }) => push('A', [a.rx, a.ry, a.rot, a.large, a.sweep, ...p.v], p.at);
        const rounded = (f: (n: number) => number): Arc => ({ ...arc, rx: f(arc.rx), ry: f(arc.ry), rot: turn(arc.rot) });
        if (!c) {
          // A straight line (a radius of 0), or nothing at all.
          write(rounded(round), e);
          return;
        }
        /** How far the arc as written strays from the exact one. */
        const stray = (a: Arc): number => {
          const w = arcCenter(cur, e.at, a);
          if (!w) return Infinity;
          let far = 0;
          for (let k = 0; k <= 8; k++) far = Math.max(far, gap(arcPoint(w, w.theta1 + (w.dtheta * k) / 8), arcPoint(c, c.theta1 + (c.dtheta * k) / 8)));
          return far;
        };
        // A radius rounded up past half the distance it spans swings a half
        // arc off its centre by far more than the rounding (a circle is two of
        // them). Rounded down, browsers scale it back up to fit.
        const down = (n: number) => (places === 'exact' ? n : Math.floor(n * 10 ** places) / 10 ** places);
        for (const a of [rounded(round), rounded(down)]) {
          const far = stray(a);
          if (far <= 2 * unit) {
            shift = Math.max(shift, far);
            write(a, e);
            return;
          }
        }
        // Otherwise cut it into quarter turns or less, which hold still.
        const n = Math.max(2, Math.ceil(Math.abs(c.dtheta) / (Math.PI / 2) - 1e-9));
        for (let k = 1; k <= n; k++) {
          const p = put(k === n ? end : arcPoint(c, c.theta1 + (c.dtheta * k) / n), g.rel ? cur : [0, 0]);
          write({ rx: round(c.rx), ry: round(c.ry), rot: turn(arc.rot), large: 0, sweep: arc.sweep }, p);
        }
      }
    }
  });
  return { segs: out, shift };
}

// ── Basic shapes ────────────────────────────────────────────────────────────

export type FlatShape =
  | { ok: true; as: 'shape'; attrs: Record<string, string>; shift: number }
  | { ok: true; as: 'path'; segs: Seg[]; shift: number }
  | { ok: false; reason: string };

/**
 * A basic shape under a matrix. With `keep` it stays the same element where
 * that element can say the result: a line or a poly shape always, a circle
 * where the scale is the same both ways, a rect or an ellipse where it is only
 * moved and scaled. Otherwise it becomes the path it is equal to. `dashed`
 * matters for a turned circle, whose dashes would start somewhere else.
 */
export function flattenShape(tag: ShapeTag, get: Get, m: Matrix, places: Places, keep: boolean, dashed: boolean): FlatShape {
  const path = shapePath(tag, get);
  if (!path.ok) return { ok: false, reason: path.reason.replace(/ Left as it is\.$/, '') };
  if ((tag === 'rect' || tag === 'ellipse') && ['rx', 'ry'].some((a) => get(a)?.trim().toLowerCase() === 'auto')) {
    return { ok: false, reason: 'A radius is auto, which browsers draw differently.' };
  }
  const round = rounder(places);
  const len = (name: string) => readLength(get(name)).n ?? 0;
  const s = uniformScale(m);

  if (keep) {
    if (tag === 'line') {
      const a = flatPoints([[len('x1'), len('y1')], [len('x2'), len('y2')]], m, round);
      const [[x1, y1], [x2, y2]] = a.points;
      return shape({ x1, y1, x2, y2 }, a.shift);
    }
    if (tag === 'polyline' || tag === 'polygon') {
      const a = flatPoints(readPoints(get('points')).points, m, round);
      return { ok: true, as: 'shape', attrs: { points: a.points.map((p) => p.map(num).join(',')).join(' ') }, shift: a.shift };
    }
    if (tag === 'circle' && s !== null && (!dashed || isUpright(m))) {
      const { points: [[cx, cy]], shift } = flatPoints([[len('cx'), len('cy')]], m, round);
      const r = roundSize(len('r') * s, places);
      return shape({ cx, cy, r }, shift + Math.abs(r - len('r') * s));
    }
    if (tag === 'ellipse' && isUpright(m)) {
      const { points: [[cx, cy]], shift } = flatPoints([[len('cx'), len('cy')]], m, round);
      const [rx, ry] = [radius(get, 'rx', 'ry') * m[0], radius(get, 'ry', 'rx') * m[3]];
      const [wx, wy] = [roundSize(rx, places), roundSize(ry, places)];
      return shape({ cx, cy, rx: wx, ry: wy }, shift + Math.max(Math.abs(wx - rx), Math.abs(wy - ry)));
    }
    if (tag === 'rect' && isUpright(m)) {
      const { points: [[x, y]], shift } = flatPoints([[len('x'), len('y')]], m, round);
      const [w, h] = [len('width') * m[0], len('height') * m[3]];
      const attrs: Record<string, number> = { x, y, width: roundSize(w, places), height: roundSize(h, places) };
      const [rx, ry] = [radius(get, 'rx', 'ry') * m[0], radius(get, 'ry', 'rx') * m[3]];
      if (rx || ry) {
        attrs.rx = roundSize(rx, places);
        if (attrs.rx !== roundSize(ry, places) || get('ry') !== null) attrs.ry = roundSize(ry, places);
      }
      return shape(attrs, shift + Math.hypot(attrs.width - w, attrs.height - h));
    }
  }
  const flat = flattenPath(path.segments.map(([c, ...v]) => ({ c: c as Letter, v })), m, places);
  return { ok: true, as: 'path', ...flat };
}

/** A radius; one that is missing, or that the browser ignores, takes the other's value. */
function radius(get: Get, name: string, other: string): number {
  const read = (a: string) => {
    const n = readLength(get(a)).n;
    return n !== null && n >= 0 ? n : null;
  };
  return read(name) ?? read(other) ?? 0;
}

function flatPoints(points: Pt[], m: Matrix, round: (n: number) => number): { points: Pt[]; shift: number } {
  let shift = 0;
  const out = points.map((p): Pt => {
    const q = apply(m, p);
    const w: Pt = [round(q[0]), round(q[1])];
    shift = Math.max(shift, gap(w, q));
    return w;
  });
  return { points: out, shift };
}

const shape = (attrs: Record<string, number>, shift: number): FlatShape => ({
  ok: true,
  as: 'shape',
  attrs: Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, num(v)])),
  shift,
});
