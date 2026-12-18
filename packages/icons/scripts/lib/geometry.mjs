/**
 * Geometry of one Lucide element, measured at build time so the runtime never
 * calls getTotalLength(): its length, bounding box, the ends of an open stroke,
 * and, for a stroke of straight segments, its vertices.
 */
import { flattenPath } from './path.mjs';

const num = (v, d = 0) => (v == null ? d : Number(v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Ramanujan's second approximation; exact for a circle. */
function ellipseLength(rx, ry) {
  const h = ((rx - ry) / (rx + ry)) ** 2;
  return Math.PI * (rx + ry) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
}

function bboxOf(points) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of points) {
    if (p.x < x0) x0 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.x > x1) x1 = p.x;
    if (p.y > y1) y1 = p.y;
  }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}

function parsePoints(str) {
  const n = String(str).trim().split(/[\s,]+/).map(Number);
  const pts = [];
  for (let i = 0; i + 1 < n.length; i += 2) pts.push({ x: n[i], y: n[i + 1] });
  return pts;
}

function dedupe(pts) {
  return pts.filter((p, i) => i === 0 || dist(p, pts[i - 1]) > 1e-6);
}

function polyLength(pts, closed) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += dist(pts[i - 1], pts[i]);
  if (closed && pts.length > 1) len += dist(pts[pts.length - 1], pts[0]);
  return len;
}

/**
 * @returns {{ tag: string, length: number, bbox: object, closed: boolean,
 *   start: {x,y}|null, end: {x,y}|null, vertices: {x,y}[]|null,
 *   subpaths: number, filled: boolean }}
 */
export function measure([tag, attrs]) {
  const filled = attrs.fill != null && attrs.fill !== 'none';
  switch (tag) {
    case 'circle': {
      const cx = num(attrs.cx), cy = num(attrs.cy), r = num(attrs.r);
      return {
        tag, filled, closed: true, subpaths: 1, start: null, end: null, vertices: null,
        length: 2 * Math.PI * r,
        bbox: { x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r, w: 2 * r, h: 2 * r },
      };
    }
    case 'ellipse': {
      const cx = num(attrs.cx), cy = num(attrs.cy), rx = num(attrs.rx), ry = num(attrs.ry);
      return {
        tag, filled, closed: true, subpaths: 1, start: null, end: null, vertices: null,
        length: ellipseLength(rx, ry),
        bbox: { x0: cx - rx, y0: cy - ry, x1: cx + rx, y1: cy + ry, w: 2 * rx, h: 2 * ry },
      };
    }
    case 'rect': {
      const x = num(attrs.x), y = num(attrs.y), w = num(attrs.width), h = num(attrs.height);
      // SVG: a missing rx takes ry's value and the other way round; both are capped at half a side.
      let rx = attrs.rx != null ? num(attrs.rx) : attrs.ry != null ? num(attrs.ry) : 0;
      let ry = attrs.ry != null ? num(attrs.ry) : rx;
      rx = Math.min(rx, w / 2);
      ry = Math.min(ry, h / 2);
      const corners = rx > 0 && ry > 0 ? ellipseLength(rx, ry) : 0;
      return {
        tag, filled, closed: true, subpaths: 1, start: null, end: null, vertices: null,
        length: 2 * (w - 2 * rx) + 2 * (h - 2 * ry) + corners,
        bbox: { x0: x, y0: y, x1: x + w, y1: y + h, w, h },
      };
    }
    case 'line': {
      const a = { x: num(attrs.x1), y: num(attrs.y1) }, b = { x: num(attrs.x2), y: num(attrs.y2) };
      return {
        tag, filled, closed: false, subpaths: 1, start: a, end: b, vertices: [a, b],
        length: dist(a, b), bbox: bboxOf([a, b]),
      };
    }
    case 'polyline':
    case 'polygon': {
      const pts = parsePoints(attrs.points);
      const closed = tag === 'polygon';
      return {
        tag, filled, closed, subpaths: 1,
        start: closed ? null : pts[0], end: closed ? null : pts[pts.length - 1],
        vertices: pts, length: polyLength(pts, closed), bbox: bboxOf(pts),
      };
    }
    case 'path': {
      const subs = flattenPath(attrs.d);
      const all = subs.flatMap((s) => s.points);
      const length = subs.reduce((sum, s) => sum + polyLength(s.points, false), 0);
      const first = subs[0].points[0];
      const lastSub = subs[subs.length - 1];
      const last = lastSub.points[lastSub.points.length - 1];
      const one = subs.length === 1;
      const closed = one && (subs[0].closed || (length > 1 && dist(first, last) < 0.05));
      // A stroke made only of straight segments, one subpath: its corners.
      const vertices = one && subs[0].straight ? dedupe(subs[0].points) : null;
      return {
        tag, filled, closed, subpaths: subs.length,
        start: closed ? null : first, end: closed ? null : last,
        vertices, length, bbox: bboxOf(all),
      };
    }
    default:
      throw new Error(`Unknown Lucide element <${tag}>`);
  }
}

export { dist };
