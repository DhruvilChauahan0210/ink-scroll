/**
 * Draw order: which stroke of an icon draws when, from which end, and, for a
 * closed shape, from which point.
 *
 * The plan of an icon is one step per Lucide element, in Lucide's element order
 * (the markup is never reordered, so it stays element-for-element Lucide's):
 *
 *   [slot, length]            draws in Lucide's direction
 *   [slot, length, 1]         draws from the other end
 *   [slot, length, r, start]  a closed shape that starts `start` of the way round
 *
 * Steps that share a slot draw together; slots draw in ascending order.
 *
 * ── The auto rules ────────────────────────────────────────────────────────────
 *
 *  1. Tiers. Every element falls in one tier, and tiers draw in this order:
 *       frame   – the outline: a closed shape covering at least 45% of the icon's
 *                 box, or the longest open stroke covering at least 60% of it
 *       main    – everything else that is not a detail or a dot
 *       detail  – strokes under a quarter of the longest one
 *       dot     – strokes under 1.2 units long and circles of r ≤ 1.1
 *                 (the "h.01" points Lucide uses for dots), so they land last
 *     Frames draw biggest first; inside the other tiers, in reading order:
 *     top to bottom by the centre of the stroke's box, then left to right.
 *
 *  2. Arrowheads last. A two-segment open stroke whose corner sits on the end of
 *     another open stroke (an arrow's head on its shaft, the hook on a
 *     refresh arc) draws right after that stroke, and the stroke is turned so it
 *     runs into the corner: shaft first, head second. Two heads on one shaft
 *     (a double arrow) draw together.
 *
 *  3. Direction. An open stroke otherwise draws as a hand writes it: from its
 *     left end when it is mostly horizontal (|dx| > 1.2·|dy|), else from its top.
 *     A stroke of several subpaths keeps Lucide's direction.
 *
 *  4. Rays. Four or more short straight strokes pointing away from one centre
 *     (a sun's rays, a loader's spokes) draw clockwise from 12 o'clock, each
 *     from its inner end outward, after the shapes they surround.
 *
 *  5. Circles and ellipses start at 12 o'clock and run clockwise. Rectangles
 *     start at their top-left corner and run clockwise (SVG's own start).
 *
 * Overrides (data/overrides.mjs) replace any of this per icon.
 */
import { measure, dist } from './geometry.mjs';

export const RULES = {
  frameClosedArea: 0.45,
  frameOpenArea: 0.6,
  detailLength: 0.25,
  dotLength: 1.2,
  dotRadius: 1.1,
  touch: 0.75,
  horizontal: 1.2,
  rayMin: 4,
  rayAlign: 0.94,
  circleStart: 0.75,
};

const area = (b) => Math.max(b.w, 0.01) * Math.max(b.h, 0.01);
const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

function unionBox(ms) {
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const m of ms) {
    b.x0 = Math.min(b.x0, m.bbox.x0);
    b.y0 = Math.min(b.y0, m.bbox.y0);
    b.x1 = Math.max(b.x1, m.bbox.x1);
    b.y1 = Math.max(b.y1, m.bbox.y1);
  }
  b.w = b.x1 - b.x0;
  b.h = b.y1 - b.y0;
  return b;
}

function isDot(m, attrs) {
  if (m.length < RULES.dotLength) return true;
  if (m.tag === 'circle' && Number(attrs.r) <= RULES.dotRadius) return true;
  return false;
}

/** A head: two straight segments of similar length meeting at 40°–140°. Returns its corner. */
function headCorner(m) {
  if (m.closed || !m.vertices || m.vertices.length !== 3) return null;
  const [a, c, b] = m.vertices;
  const la = dist(a, c), lb = dist(b, c);
  if (!la || !lb || la / lb > 2 || lb / la > 2) return null;
  const cos = ((a.x - c.x) * (b.x - c.x) + (a.y - c.y) * (b.y - c.y)) / (la * lb);
  const deg = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
  return deg >= 40 && deg <= 140 ? c : null;
}

/** Reading-direction rule: should this open stroke be drawn from its other end? */
function readingReverse(m) {
  if (m.closed || m.subpaths !== 1 || !m.start || !m.end) return false;
  const dx = m.end.x - m.start.x, dy = m.end.y - m.start.y;
  if (Math.abs(dx) > RULES.horizontal * Math.abs(dy)) return dx < 0;
  return dy < 0;
}

/**
 * Rule 4: straight single-segment strokes whose lines pass through one common
 * centre, pointing away from it. The centre is the middle of the icon's box.
 * Returns the members, which of them Lucide wrote inward (to reverse), and each
 * one's clockwise angle from 12 o'clock.
 */
function findRays(measures) {
  const none = { members: [], outward: [], angles: [] };
  const box = unionBox(measures);
  const c = { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 };
  const cand = [];
  measures.forEach((m, i) => {
    if (m.closed || m.subpaths !== 1 || !m.vertices || m.vertices.length !== 2 || m.length < 0.5) return;
    const [a, b] = m.vertices;
    const da = dist(a, c), db = dist(b, c);
    const inner = da <= db ? a : b, outer = da <= db ? b : a;
    const vx = outer.x - inner.x, vy = outer.y - inner.y;
    const rx = inner.x - c.x, ry = inner.y - c.y;
    const rl = Math.hypot(rx, ry), vl = Math.hypot(vx, vy);
    if (rl < 1 || !vl) return;
    if ((vx * rx + vy * ry) / (vl * rl) < RULES.rayAlign) return;
    // Clockwise from 12 o'clock in a y-down space.
    const angle = (Math.atan2(rx, -ry) + 2 * Math.PI) % (2 * Math.PI);
    cand.push({ i, angle, inward: inner === b, len: m.length });
  });
  if (cand.length < RULES.rayMin) return none;
  const maxLen = Math.max(...measures.map((m) => m.length));
  if (cand.some((r) => r.len > 0.5 * maxLen && cand.length < measures.length)) return none;
  return {
    members: cand.map((r) => r.i),
    outward: cand.filter((r) => r.inward).map((r) => r.i),
    angles: cand.map((r) => r.angle),
  };
}

/**
 * The auto plan, before overrides, plus the reason for each placement.
 * @returns {{ order: number[][], reverse: Set<number>, start: Record<number, number>, tiers: string[], measures: object[] }}
 */
export function autoPlan(node) {
  const measures = node.map(measure);
  const n = node.length;
  const solid = measures.filter((m, i) => !isDot(m, node[i][1]));
  const box = unionBox(solid.length ? solid : measures);
  const iconArea = area(box);
  const maxLen = Math.max(...measures.map((m) => m.length));

  const tiers = measures.map((m, i) => {
    if (isDot(m, node[i][1])) return 'dot';
    const share = area(m.bbox) / iconArea;
    if (m.closed && share >= RULES.frameClosedArea) return 'frame';
    if (!m.closed && m.length === maxLen && share >= RULES.frameOpenArea) return 'frame';
    if (m.length < RULES.detailLength * maxLen) return 'detail';
    return 'main';
  });

  // Rule 2: heads and the strokes they sit on.
  const shaftOf = new Map(); // head index → shaft index
  const reverse = new Set();
  const turned = new Set(); // shafts whose direction rule 2 has set
  for (let h = 0; h < n; h++) {
    const corner = headCorner(measures[h]);
    if (!corner) continue;
    let best = -1, bestEnd = null;
    for (let s = 0; s < n; s++) {
      if (s === h) continue;
      const m = measures[s];
      if (m.closed || m.subpaths !== 1 || !m.start || !m.end) continue;
      if (headCorner(m) && m.length <= measures[h].length) continue; // two chevrons touching
      for (const which of ['start', 'end']) {
        if (dist(m[which], corner) <= RULES.touch && (best < 0 || m.length > measures[best].length)) {
          best = s;
          bestEnd = which;
        }
      }
    }
    if (best < 0) continue;
    shaftOf.set(h, best);
    if (!turned.has(best)) {
      // Run the shaft into the head's corner; with a head at each end, the first head found wins.
      if (bestEnd === 'start') reverse.add(best);
      turned.add(best);
    }
  }

  // Rule 4: rays around a centre.
  const rays = findRays(measures);
  for (const r of rays.members) turned.add(r);
  for (const r of rays.outward) reverse.add(r);

  // Rule 3 for everything rule 2 did not orient. Heads keep Lucide's direction (barb, corner, barb).
  for (let i = 0; i < n; i++) {
    if (turned.has(i) || shaftOf.has(i)) continue;
    if (readingReverse(measures[i])) reverse.add(i);
  }

  // Rule 1: tiers, then reading order inside each.
  const rank = { frame: 0, main: 1, detail: 2, dot: 3 };
  const centre = (i) => ({ x: (measures[i].bbox.x0 + measures[i].bbox.x1) / 2, y: (measures[i].bbox.y0 + measures[i].bbox.y1) / 2 });
  const rayAngle = new Map(rays.members.map((r, k) => [r, rays.angles[k]]));
  const placed = [...Array(n).keys()].filter((i) => !shaftOf.has(i) && !rayAngle.has(i));
  placed.sort((a, b) => {
    const ta = rank[tiers[a]], tb = rank[tiers[b]];
    if (ta !== tb) return ta - tb;
    if (tiers[a] === 'frame') return area(measures[b].bbox) - area(measures[a].bbox) || a - b;
    const ca = centre(a), cb = centre(b);
    const dy = Math.round(ca.y) - Math.round(cb.y);
    if (dy) return dy;
    return Math.round(ca.x) - Math.round(cb.x) || a - b;
  });

  // Heads right after their shaft; heads sharing a shaft share a slot.
  const order = [];
  for (const i of placed) {
    order.push([i]);
    const heads = [...shaftOf].filter(([, s]) => s === i).map(([h]) => h);
    if (heads.length) order.push(heads.sort((a, b) => a - b));
  }
  // Rays after the rest, clockwise from 12 o'clock.
  for (const r of [...rayAngle.keys()].sort((a, b) => rayAngle.get(a) - rayAngle.get(b))) order.push([r]);
  // A head whose shaft is itself a head (rare): append so nothing is lost.
  const seen = new Set(order.flat());
  for (let i = 0; i < n; i++) if (!seen.has(i)) order.push([i]);

  // Rule 4.
  const start = {};
  measures.forEach((m, i) => {
    if (m.tag === 'circle' || m.tag === 'ellipse') start[i] = RULES.circleStart;
  });

  return { order, reverse, start, tiers, measures };
}

/** Check an override against its icon; throws with the icon name on any mistake. */
export function validateOverride(name, node, o) {
  const n = node.length;
  const fail = (msg) => {
    throw new Error(`overrides["${name}"]: ${msg}`);
  };
  if (o.order) {
    const flat = o.order.flatMap((x) => (Array.isArray(x) ? x : [x]));
    const sorted = [...flat].sort((a, b) => a - b);
    if (sorted.length !== n || sorted.some((v, i) => v !== i)) {
      fail(`order must list each of the ${n} elements (0–${n - 1}) exactly once, got ${JSON.stringify(o.order)}`);
    }
  }
  for (const i of o.reverse ?? []) if (!(i >= 0 && i < n)) fail(`reverse index ${i} out of range`);
  for (const k of Object.keys(o.start ?? {})) {
    const i = Number(k);
    if (!(i >= 0 && i < n)) fail(`start index ${k} out of range`);
    const v = o.start[k];
    if (!(v >= 0 && v < 1)) fail(`start[${k}] must be in [0, 1)`);
  }
  for (const k of Object.keys(o)) {
    if (!['order', 'reverse', 'start', 'note'].includes(k)) fail(`unknown key "${k}"`);
  }
}

/**
 * The final plan: auto rules, then the override on top.
 *
 * Override semantics:
 *  - order:   every element index once; a nested array draws those together
 *  - reverse: when present, the complete list of elements drawn against
 *             Lucide's direction (replaces the auto directions)
 *  - start:   per closed element, where it starts as a fraction of its length
 *             (merged over the auto starts)
 */
export function buildPlan(name, node, override) {
  const auto = autoPlan(node);
  let { order, reverse, start } = auto;
  if (override) {
    validateOverride(name, node, override);
    if (override.order) order = override.order.map((x) => (Array.isArray(x) ? x : [x]));
    if (override.reverse) reverse = new Set(override.reverse);
    if (override.start) start = { ...start, ...override.start };
  }
  const slotOf = new Array(node.length);
  order.forEach((group, slot) => group.forEach((i) => (slotOf[i] = slot)));
  const steps = node.map((_, i) => {
    const m = auto.measures[i];
    const step = [slotOf[i], Math.max(round(m.length), 0.01)];  // a zero-length line is a dot: keep a length for the dash
    const s = start[i];
    const r = reverse.has(i) ? 1 : 0;
    if (s) step.push(r, round(s, 3));
    else if (r) step.push(1);
    return step;
  });
  return { steps, tiers: auto.tiers, auto };
}
