/** Growing things, and the poles between them. */

import { hash, type Item, type Road } from './land';
import { DEG, face, lerp, type P2, type P3, part, type Pen, soft, spell, trace, type View } from './stage';

export type Plant = 'round' | 'mango' | 'neem' | 'gulmohar' | 'banyan' | 'ashoka' | 'palm' | 'pine' | 'bush' | 'agave' | 'grass' | 'rock' | 'stone';

/* ── How they are made ─────────────────────────────────────────────────── */

/** Points on a plant, x and y by turns: a unit is its own height, y goes up from the ground. */
type Line = number[];
/** One body of leaves, nearer than those before it: its edge, and where the light falls on it. */
type Body = { edge: Line; lit: Line; flecks: Line[]; ticks: Line[] };
/** What is drawn of a plant at one size: solid shapes, with the lines on them; patches of light; the edges inside its outline; the finest lines. */
type Sprite = { solid: Line[]; lines: Line[]; lit: Line[]; inner: Line[]; fine: Line[]; cap?: Line[]; box: number[] };
/** How finely: the length of an edge's steps, whether they are leaves, how many ticks to a body, how small its leaves are, and how far off its true line an edge may be drawn. */
type Grain = { step: number; leaves: boolean; ticks: number; small?: number; off: number };
const GRAINS: Grain[] = [
  { step: 0.12, leaves: false, ticks: 0, off: 0.02 },
  { step: 0.072, leaves: true, ticks: 0, off: 0.011 },
  { step: 0.04, leaves: true, ticks: 4, off: 0.005 },
  { step: 0.02, leaves: true, ticks: 9, small: 0.7, off: 0.0012 },
];
/** From how many pixels tall each of them is used. */
const SIZES = [0, 48, 145, 430];

type Dice = (a?: number, b?: number) => number;
const dice = (seed: number): Dice => { let n = seed * 613; return (a = 0, b = 1) => lerp(a, b, hash(n++)); };
/** The light comes from up and to the left. */
const LIGHT = 124 * DEG;

const inside = (e: Line, x: number, y: number) => {
  let on = false;
  for (let i = 0, j = e.length - 2; i < e.length; j = i, i += 2) if (e[i + 1] > y !== e[j + 1] > y && x < ((e[j] - e[i]) * (y - e[i + 1])) / (e[j + 1] - e[i + 1]) + e[i]) on = !on;
  return on;
};
const boxOf = (e: Line) => { const b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < e.length; i += 2) { b[0] = Math.min(b[0], e[i]); b[1] = Math.min(b[1], e[i + 1]); b[2] = Math.max(b[2], e[i]); b[3] = Math.max(b[3], e[i + 1]); } return b; };
const within = (b: number[], x: number, y: number) => x > b[0] && x < b[2] && y > b[1] && y < b[3];
const area = (e: Line) => { let a = 0; for (let i = 0, j = e.length - 2; i < e.length; j = i, i += 2) a += e[j] * e[i + 1] - e[i] * e[j + 1]; return a / 2; };
/** The same way round, all of them. */
const wound = (e: Line) => {
  if (area(e) > 0) return e;
  const q: Line = [];
  for (let i = e.length - 2; i >= 0; i -= 2) q.push(e[i], e[i + 1]);
  return q;
};
/** Where a step from outside a shape into it, or out of it, crosses its edge: how far along. */
const crosses = (e: Line, ax: number, ay: number, bx: number, by: number, last: boolean) => {
  let at = last ? -1 : 2;
  for (let i = 0, j = e.length - 2; i < e.length; j = i, i += 2) {
    const [cx, cy, dx, dy] = [e[j], e[j + 1], e[i] - e[j], e[i + 1] - e[j + 1]];
    const n = (bx - ax) * dy - (by - ay) * dx;
    if (!n) continue;
    const t = ((cx - ax) * dy - (cy - ay) * dx) / n;
    const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / n;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) at = last ? Math.max(at, t) : Math.min(at, t);
  }
  return at;
};

/** The same edge with no step in it longer than `most`: shapes that cross are then found out by their points. */
const dense = (e: Line, most: number): Line => {
  const q: Line = [];
  for (let i = 0; i < e.length; i += 2) {
    const j = (i + 2) % e.length;
    const n = Math.ceil(Math.hypot(e[j] - e[i], e[j + 1] - e[i + 1]) / most) || 1;
    for (let t = 0; t < n; t++) q.push(lerp(e[i], e[j], t / n), lerp(e[i + 1], e[j + 1], t / n));
  }
  return q;
};

/**
 * Solid shapes, one over another, the first `wood` of them wood: `shut` is the
 * outline round all of them with the gaps between, `on` the edges of leaves
 * across wood, `open` those of leaves across leaves. What is behind something
 * is in none of them.
 */
function over(list: Line[], wood: number): { shut: Line[]; on: Line[]; open: Line[] } {
  const edges = list.map((e) => wound(dense(e, 0.035)));
  const boxes = edges.map(boxOf);
  const hits = (k: number, x: number, y: number) => within(boxes[k], x, y) && inside(edges[k], x, y);
  const [shut, on, open, runs]: Line[][] = [[], [], [], []];
  edges.forEach((e, k) => {
    const n = e.length / 2;
    // The nearest of the others it is in, or -1.
    const by = Array.from({ length: n }, (_, i) => { for (let j = edges.length - 1; j >= 0; j--) if (j !== k && hits(j, e[i * 2], e[i * 2 + 1])) return j; return -1; });
    const kind = by.map((j) => (j < 0 ? 0 : j > k || k < wood ? 3 : j < wood ? 1 : 2));
    if (kind.every((c) => !c)) { shut.push(e); return; }
    /** Where the edge between two of its points goes behind another, or comes out: of `j`, or of whichever it is. */
    const edgeOf = (a: number, b: number, j: number, last: boolean): Line => {
      const [ax, ay, bx, y] = [e[a * 2], e[a * 2 + 1], e[b * 2], e[b * 2 + 1]];
      const all = (j < 0 ? edges.filter((_, i) => i !== k) : [edges[j]]).map((o) => crosses(o, ax, ay, bx, y, last));
      const t = last ? Math.max(...all) : Math.min(...all);
      return t < 0 || t > 1 ? [] : [lerp(ax, bx, t), lerp(ay, y, t)];
    };
    for (const c of [0, 1, 2]) for (let i = 0; i < n; i++) {
      const was = (i + n - 1) % n;
      if (kind[i] !== c || (kind[was] === c && !(i === 0 && kind.every((q) => q === c)))) continue;
      const run = by[was] >= 0 ? edgeOf(was, i, c ? by[was] : -1, true) : edgeOf(was, i, by[i], false);
      let j = i;
      for (; j < i + n && kind[j % n] === c; j++) run.push(e[(j % n) * 2], e[(j % n) * 2 + 1]);
      const [end, next] = [(j - 1) % n, j % n];
      run.push(...(by[next] >= 0 ? edgeOf(end, next, c ? by[next] : -1, false) : edgeOf(end, next, by[end], true)));
      if (!c) runs.push(run); else if (run.length > 4) (c === 1 ? on : open).push(run);
    }
  });
  // The outer pieces, each going on where the nearest one starts.
  while (runs.length) {
    const loop = runs.shift()!;
    for (;;) {
      const [x, y] = loop.slice(-2);
      let [best, near] = [-1, Math.min(0.004, (loop[0] - x) ** 2 + (loop[1] - y) ** 2)];
      runs.forEach((r, i) => { const d = (r[0] - x) ** 2 + (r[1] - y) ** 2; if (d < near) { near = d; best = i; } });
      if (best < 0) break;
      loop.push(...runs.splice(best, 1)[0]);
    }
    // A pinhole is not a gap.
    if (loop.length > 6 && Math.abs(area(loop)) > 0.0009) shut.push(loop);
  }
  return { shut, on, open };
}

/** What a kind of leaf does to an edge: how long it is, and how it hangs. */
type Leaf = { long: number; sag: number };
/** A body of leaves: an ellipse with a will of its own, in lobes, its edge all leaf tips that point out and down. */
function clump(r: Dice, g: Grain, x: number, y: number, rx: number, ry: number, leaf: Leaf, flat = 0.8): Body {
  const at = [r(0, 6), r(0, 6), r(0, 6), r(0, 6)];
  const long = leaf.long * (g.small ?? 1);
  const f = dice(Math.round(r(0, 1e4)));
  const p = (a: number, q: number): P2 => {
    const R = q * (0.95 + 0.07 * Math.sin(2 * a + at[0]) + 0.06 * Math.sin(3 * a + at[1]) + 0.09 * Math.abs(Math.sin(2.5 * a + at[2])) + 0.06 * Math.abs(Math.sin(4.5 * a + at[3])));
    const s = Math.sin(a) * R;
    return [x + rx * R * Math.cos(a), y + ry * s * (s < 0 ? flat : 1)];
  };
  const n = Math.max(8, Math.round((Math.PI * 2 * Math.sqrt((rx * rx + ry * ry) / 2)) / g.step));
  const edge: Line = [];
  const one = (2 * Math.PI) / n;
  for (let i = 0; i < n; i++) {
    const a = (i + f(-0.25, 0.25)) * one;
    if (!g.leaves) { edge.push(...p(a, 1 + (long * 0.3) / rx)); continue; }
    edge.push(...p(a, f(0.955, 1.01)));
    // Here and there the edge runs on without one.
    if (f() < 0.2) continue;
    const l = long * f(0.35, 1.2);
    // On the way up its tip comes first, on the way down last: either way it hangs.
    const [bx, by] = p(a + one * (0.5 - 0.42 * Math.cos(a)), 1);
    edge.push(bx + Math.cos(a) * l * 0.8, by + Math.sin(a) * l * 0.7 - leaf.sag * l * f(0.4, 1));
  }
  // The light: whole on its own side, and where it gives out, leaf by leaf.
  const lit: Line = [];
  const k = Math.max(6, Math.round(n * (g.ticks > 4 ? 0.8 : 0.66)));
  for (let i = 0; i < k; i++) {
    const a = ((i + (g.leaves ? f(-0.3, 0.3) : 0)) / k) * 2 * Math.PI;
    const c = Math.cos(a - LIGHT);
    const q = lerp(-0.12, 0.92, soft(part(c, -0.85, 0.5)));
    const [px, py] = p(a, q);
    if (!g.leaves || c > 0.42) { lit.push(px, py); continue; }
    const l = long * f(0.5, 1.7);
    if (i % 2) lit.push(px + l * 0.5, py - l * 0.9); else lit.push(px - l * 0.35, py + l * 0.7);
  }
  // Past that it still catches a cluster of leaves here and there.
  const flecks: Line[] = [];
  for (let i = 0; i < g.ticks / 2; i++) {
    const [cx, cy] = p(LIGHT + Math.PI + f(-1.35, 1.35), f(0.15, 0.7));
    const u = long * f(0.7, 1.6);
    flecks.push([cx - u * 1.6, cy - u * 0.6, cx - u * 0.7, cy + u * 0.35, cx + u * 0.3, cy + u * 0.5, cx + u * 1.4, cy - u * 0.5, cx + u * 0.6, cy - u * 0.2, cx + u * 0.2, cy - u * 0.95, cx - u * 0.4, cy - u * 0.2]);
  }
  // In the shade, sprigs that hang.
  const ticks: Line[] = [];
  for (let i = 0; i < g.ticks * 2; i++) {
    const [cx, cy] = p(LIGHT + Math.PI + f(-1.45, 1.45), f(0.35, 0.92));
    const u = long * f(0.7, 1.3);
    ticks.push([cx - u * 0.8, cy - u * 0.5, cx, cy, cx + u * 0.05, cy - u * 1.1, cx, cy, cx + u * 0.85, cy - u * 0.6]);
  }
  return { edge, lit, flecks, ticks };
}

/** A limb: along a bent line, thinner as it goes; `foot` spreads it where it stands on the ground. */
function limb(a: P2, c: P2, b: P2, w0: number, w1: number, n = 6, foot = 0): Line {
  const [l, r]: Line[] = [[], []];
  for (let i = 0; i <= n; i++) {
    const t = foot ? (i / n) ** 1.6 : i / n;
    const q = (j: 0 | 1) => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * c[j] + t * t * b[j];
    const d = (j: 0 | 1) => (1 - t) * (c[j] - a[j]) + t * (b[j] - c[j]);
    const len = Math.hypot(d(0), d(1)) || 1;
    const w = (lerp(w0, w1, t) / 2 / len) * (1 + foot * Math.max(0, 1 - t / 0.3) ** 2.4);
    r.push(q(0) + d(1) * w, q(1) - d(0) * w);
    l.unshift(q(0) - d(1) * w, q(1) + d(0) * w);
  }
  return [...r, ...l];
}
/** The same line in fewer points, none of the others further off it than `off`. */
function eased(e: Line, off: number): Line {
  const keep = [0, e.length / 2 - 1];
  const cut = (a: number, b: number) => {
    const [ax, ay, dx, dy] = [e[a * 2], e[a * 2 + 1], e[b * 2] - e[a * 2], e[b * 2 + 1] - e[a * 2 + 1]];
    const n = Math.hypot(dx, dy);
    let [most, at] = [off, -1];
    for (let i = a + 1; i < b; i++) {
      const [px, py] = [e[i * 2] - ax, e[i * 2 + 1] - ay];
      const d = n < 1e-6 ? Math.hypot(px, py) : Math.abs(px * dy - py * dx) / n;
      if (d > most) { most = d; at = i; }
    }
    if (at < 0) return;
    keep.push(at);
    cut(a, at);
    cut(at, b);
  };
  cut(0, keep[1]);
  return keep.sort((a, b) => a - b).flatMap((i) => [e[i * 2], e[i * 2 + 1]]);
}
/** What stands in the ground has no line under it: the outline is left open there. */
const rooted = (e: Line): Line => {
  const n = e.length / 2;
  let [at, wide] = [-1, 0.01];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; const w = Math.abs(e[j * 2] - e[i * 2]); if (e[i * 2 + 1] < 0.035 && e[j * 2 + 1] < 0.035 && w > wide) { wide = w; at = j; } }
  // Two ends too far apart to be one are left so.
  const apart = Math.hypot(e[0] - e[e.length - 2], e[1] - e[e.length - 1]) > 0.09;
  return at < 0 ? (apart ? e : [...e, e[0], e[1]]) : [...e.slice(at * 2), ...e.slice(0, at * 2)];
};
/** The same body with every point of it moved. */
const moved = (b: Body, to: (x: number, y: number) => P2): Body => {
  const all = (l: Line) => { const q: Line = []; for (let i = 0; i < l.length; i += 2) q.push(...to(l[i], l[i + 1])); return q; };
  return { edge: all(b.edge), lit: all(b.lit), flecks: b.flecks.map(all), ticks: b.ticks.map(all) };
};
/** Blades that fan out from one place, as one jagged edge. */
const blades = (r: Dice, n: number, wide: number, tall: number, thick: number): Line => {
  const e: Line = [-wide, 0];
  for (let i = 0; i < n; i++) {
    const t = ((i + r(0.2, 0.8)) / n) * 2 - 1;
    const [x, to, y] = [t * wide, t * wide * 2.6 + r(-0.08, 0.08), tall * r(0.55, 1) * (1 - 0.42 * t * t)];
    const [mx, my] = [lerp(x, to, 0.3), y * 0.58];
    e.push(x - thick, y * 0.14, mx - thick * 0.8, my, to, y, mx + thick * 0.8, my - thick * 0.6, x + thick, y * 0.12);
  }
  return [...e, wide, 0];
};
/** Grass round the foot of a thing, so that it stands in the ground. */
const tuft = (r: Dice, wide: number, tall: number, n: number): Line => { const e: Line = [-wide, 0]; for (let i = 0; i < n; i++) { const x = lerp(-wide, wide, (i + 0.5) / n); e.push(x + r(-0.4, 0.4) * tall, tall * r(0.45, 1), x + (wide / n) * 0.7, tall * r(0.02, 0.14)); } return [...e, wide, 0]; };

/** Bodies of leaves on their wood, each in front of those before it, with everything out of sight left out. */
function grown(g: Grain, wood: Line[], bodies: Body[], o: { bark?: Line[]; sun?: Line[]; foot?: Line[]; fine?: Line[] } = {}): Sprite {
  const boxes = bodies.map((b) => boxOf(b.edge));
  const hidden = (k: number, x: number, y: number) => { for (let j = k + 1; j < bodies.length; j++) if (within(boxes[j], x, y) && inside(bodies[j].edge, x, y)) return true; return false; };
  const lit: Line[] = [];
  /** What a nearer body covers of a patch is drawn in to that body's edge. */
  const patch = (k: number, e: Line) => {
    let [px, py, n] = [0, 0, 0];
    const seen: boolean[] = [];
    for (let i = 0; i < e.length; i += 2) { const out = !hidden(k, e[i], e[i + 1]); seen.push(out); if (out) { px += e[i]; py += e[i + 1]; n++; } }
    if (n < 3) return;
    px /= n; py /= n;
    const q: Line = [];
    seen.forEach((ok, j) => {
      const [x, y] = [e[j * 2], e[j * 2 + 1]];
      let t = 0;
      if (!ok) { for (t = 0.1; t < 1 && hidden(k, lerp(x, px, t), lerp(y, py, t)); t += 0.09); t = Math.min(1, t + 0.05); }
      q.push(lerp(x, px, t), lerp(y, py, t));
    });
    lit.push(wound(q));
  };
  const shown = (k: number, l: Line) => { for (let i = 0; i < l.length; i += 2) if (hidden(k, l[i], l[i + 1])) return false; return true; };
  const fine: Line[] = (o.fine ?? []).filter((l) => shown(-1, l));
  o.sun?.forEach((e) => patch(-1, e));
  bodies.forEach((b, k) => {
    patch(k, b.lit);
    lit.push(...b.flecks.filter((l) => shown(k, l)).map(wound));
    fine.push(...b.ticks.filter((l) => shown(k, l)));
  });
  const { shut, on, open } = over([...wood, ...bodies.map((b) => b.edge)], wood.length);
  const box = shut.map(boxOf).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])], [0, 0, 0, 0]);
  return { solid: [...shut.map((l) => rooted(eased(l, g.off))), ...(o.foot ?? [])], lines: [...on, ...(o.bark ?? []).filter((l) => shown(-1, l))], lit, inner: open, fine, box };
}

type Make = (r: Dice, g: Grain) => Sprite;
type Place = [x: number, y: number, rx: number, ry: number];
/** Bodies from a list of places, each a little off it; `m` turns the list round. */
const bodies = (r: Dice, g: Grain, m: number, list: Place[], leaf: Leaf, off = 0.03, flat = 0.8) =>
  list.map(([x, y, rx, ry]) => clump(r, g, x * m + r(-off, off), y + r(-off, off) * 0.7, rx * r(0.84, 1.14), ry * r(0.86, 1.14), leaf, flat));

const KINDS: Record<Exclude<Plant, 'round'>, Make> = {
  // Broad, dense and dark, nearly down to where the trunk divides.
  mango: (r, g) => {
    const m = r() < 0.5 ? 1 : -1;
    const lean = r(-0.02, 0.02);
    return grown(g,
      [limb([0, 0], [lean * 2, 0.18], [lean, 0.56], 0.085, 0.05, 9, 0.9), limb([lean, 0.24], [-0.05, 0.36], [-0.2, 0.5], 0.05, 0.026), limb([lean, 0.26], [0.06, 0.36], [0.2, 0.5], 0.048, 0.026)],
      bodies(r, g, m, [[0, 0.63, 0.38, 0.26], [0.03, 0.82, 0.21, 0.13], [-0.25, 0.68, 0.18, 0.14], [0.27, 0.66, 0.18, 0.14], [-0.04, 0.66, 0.17, 0.12], [0.16, 0.5, 0.21, 0.11], [-0.2, 0.47, 0.2, 0.1]], { long: 0.026, sag: 0.5 }, 0.045),
      { foot: [tuft(r, 0.09, 0.032, 5)], sun: [[-0.034, 0.05, -0.034, 0.2, lean - 0.03, 0.4, lean, 0.4, -0.008, 0.2, -0.014, 0.04]], bark: g.ticks ? [[0.012, 0.05, 0.008, 0.16, 0.014, 0.27], [0.024, 0.07, 0.022, 0.14], [-0.004, 0.16, lean, 0.3]] : [] },
    );
  },
  // Taller and looser: its limbs are seen between the leaves.
  neem: (r, g) => {
    const m = r() < 0.5 ? 1 : -1;
    const k = 0.015 * m;
    return grown(g,
      [limb([0, 0], [-0.02 * m, 0.22], [k, 0.66], 0.058, 0.03, 8, 0.9), limb([k * 0.6, 0.34], [-0.03 * m, 0.5], [-0.2 * m, 0.62], 0.036, 0.016), limb([k, 0.42], [0.02 * m, 0.58], [0.05 * m, 0.78], 0.036, 0.016), limb([k, 0.38], [0.08 * m, 0.48], [0.24 * m, 0.56], 0.032, 0.015), limb([-0.055 * m, 0.5], [-0.12 * m, 0.52], [-0.22 * m, 0.48], 0.018, 0.01)],
      bodies(r, g, m, [[0.02, 0.74, 0.22, 0.16], [0.2, 0.74, 0.14, 0.11], [-0.18, 0.77, 0.15, 0.11], [0.03, 0.87, 0.17, 0.11], [-0.27, 0.62, 0.14, 0.085], [0.28, 0.58, 0.15, 0.085], [0.03, 0.67, 0.15, 0.08], [-0.21, 0.47, 0.11, 0.055]], { long: 0.03, sag: 1 }, 0.035, 0.7),
      { foot: [tuft(r, 0.065, 0.028, 4)], sun: [[-0.024, 0.05, -0.034, 0.2, k - 0.02, 0.45, k, 0.45, -0.012, 0.2, -0.008, 0.04]], bark: g.ticks ? [[0.008, 0.05, -0.002, 0.16, 0.004, 0.3], [0.016, 0.1, 0.01, 0.2]] : [] },
    );
  },
  // The umbrella: limbs that spread from low down, under a wide shallow roof of feather.
  gulmohar: (r, g) => {
    const m = r() < 0.5 ? 1 : -1;
    const k = 0.02 * m;
    return grown(g,
      [limb([0, 0], [-0.03 * m, 0.16], [k, 0.36], 0.07, 0.05, 8, 0.9), limb([k * 0.6, 0.26], [-0.08 * m, 0.42], [-0.36 * m, 0.66], 0.042, 0.014, 8), limb([k, 0.3], [0, 0.5], [-0.13 * m, 0.78], 0.036, 0.014, 8), limb([k, 0.31], [0.09 * m, 0.5], [0.2 * m, 0.8], 0.036, 0.014, 8), limb([k, 0.27], [0.16 * m, 0.44], [0.4 * m, 0.64], 0.04, 0.014, 8), limb([-0.15 * m, 0.485], [-0.2 * m, 0.6], [-0.19 * m, 0.74], 0.018, 0.01), limb([0.19 * m, 0.465], [0.27 * m, 0.6], [0.29 * m, 0.72], 0.018, 0.01)],
      bodies(r, g, m, [[0, 0.8, 0.44, 0.13], [0.04, 0.88, 0.28, 0.1], [0.33, 0.79, 0.22, 0.09], [-0.31, 0.81, 0.23, 0.09], [-0.44, 0.7, 0.18, 0.07], [0.46, 0.67, 0.17, 0.065], [0.06, 0.77, 0.24, 0.075], [-0.2, 0.71, 0.17, 0.055]], { long: 0.022, sag: 0.8 }, 0.032, 0.5),
      { foot: [tuft(r, 0.075, 0.028, 4)], sun: [[-0.03, 0.04, -0.04, 0.16, k - 0.03, 0.28, k - 0.005, 0.28, -0.014, 0.16, -0.012, 0.03]], bark: g.ticks ? [[0.01, 0.04, 0, 0.14, 0.012, 0.26], [0.02, 0.07, 0.016, 0.15]] : [] },
    );
  },
  // Wider than it is tall, on a trunk made of many, with roots let down from the limbs.
  banyan: (r, g) => {
    const m = r() < 0.5 ? 1 : -1;
    const props = (g.ticks ? [-0.49, -0.34, 0.3, 0.42, 0.55] : [-0.47, -0.32, 0.36, 0.53]).map((x) => { const k = (x + r(-0.035, 0.035)) * m; const w = r(0.007, 0.024); return limb([k, 0.004], [k + r(-0.02, 0.02), 0.25], [k + r(-0.02, 0.02), 0.58], w, w, 7, 1.2); });
    const hair: Line[] = Array.from({ length: g.ticks * 2 }, () => { const x = r(-0.55, 0.55); return [x, 0.46, x + r(-0.01, 0.01), r(0.12, 0.34)]; }).filter(([x]) => Math.abs(x) > 0.15);
    return grown(g,
      [...props, limb([0, 0], [0.01, 0.2], [-0.02, 0.66], 0.15, 0.08, 9, 0.6), limb([-0.075, 0], [-0.02, 0.26], [-0.2, 0.62], 0.07, 0.045, 9, 0.9), limb([0.08, 0], [0.02, 0.26], [0.18, 0.62], 0.07, 0.045, 9, 0.9), limb([-0.05, 0.26], [-0.16, 0.44], [-0.46, 0.58], 0.07, 0.026, 8), limb([0.05, 0.24], [0.16, 0.42], [0.46, 0.58], 0.07, 0.026, 8)],
      bodies(r, g, m, [[0, 0.7, 0.55, 0.19], [0.05, 0.85, 0.3, 0.13], [-0.35, 0.76, 0.23, 0.13], [0.4, 0.75, 0.24, 0.13], [-0.56, 0.62, 0.17, 0.095], [0.6, 0.6, 0.16, 0.09], [0.14, 0.7, 0.24, 0.11], [-0.18, 0.63, 0.24, 0.1], [0.36, 0.56, 0.17, 0.07]], { long: 0.022, sag: 0.4 }, 0.04, 0.6),
      {
        foot: [tuft(r, 0.17, 0.028, 8)], fine: hair,
        sun: [[-0.1, 0.03, -0.07, 0.18, -0.1, 0.36, -0.07, 0.36, -0.045, 0.18, -0.07, 0.03], [-0.025, 0.03, -0.02, 0.2, -0.035, 0.5, 0, 0.5, 0.01, 0.2, 0.01, 0.03]],
        bark: [[-0.045, 0.02, -0.034, 0.2, -0.055, 0.42], [0.036, 0.02, 0.028, 0.22, 0.042, 0.42], ...(g.ticks ? [[-0.005, 0.03, 0, 0.3], [0.07, 0.03, 0.06, 0.16, 0.08, 0.36], [-0.075, 0.06, -0.066, 0.24]] : [])],
      },
    );
  },
  // The tall, drooping ones Indian avenues are planted with: long leaves, hung close against the trunk.
  ashoka: (r, g) => {
    const n = g.leaves ? 9 : 5;
    const wide = r(0.092, 0.115);
    const list = Array.from({ length: n }, (_, i): Place => { const t = i / (n - 1); return [(i % 2 ? 1 : -1) * wide * 0.24 * (1 - t), lerp(0.2, 0.89, t), wide * (0.75 + 0.4 * Math.sin(Math.PI * (0.2 + t * 0.6))) * lerp(1, 0.4, t ** 4), lerp(0.13, 0.11, t)]; });
    // Close against one another, they take the light as one: down the left of each.
    const own = bodies(r, g, 1, list, { long: 0.028, sag: 1.9 }, 0.014, 1).map((b, i) => { const [x, y, w, h] = list[i]; return { ...b, flecks: [], lit: [x - w * 0.1, y + h * 0.8, x - w * 0.6, y + h * 0.55, x - w * 0.86, y - h * 0.1, x - w * 0.62, y - h * 0.62, x - w * 0.5, y - h * 0.2, x - w * 0.3, y - h * 0.66, x - w * 0.16, y - h * 0.05, x + w * 0.12, y + h * 0.1] }; });
    return grown(g, [limb([0, 0], [0, 0.1], [0, 0.22], 0.026, 0.022, 5, 0.9)], own, { foot: [tuft(r, 0.045, 0.025, 4)] });
  },
  // Coconut: a ringed, leaning trunk, fronds with the leaflets cut into them, and the nuts where they meet.
  palm: (r, g) => {
    const lean = r(-0.16, 0.16);
    const [tx, ty] = [lean, r(0.76, 0.82)];
    const n = g.ticks ? 13 : g.leaves ? 11 : 9;
    const wood = [limb([0, 0], [lean * 0.15, ty * 0.5], [tx, ty], 0.034, 0.022, g.leaves ? 9 : 4, 0.6)];
    const cut = g.ticks > 4 ? 13 : g.ticks ? 9 : g.leaves ? 4 : 0;
    const fronds = Array.from({ length: n }, (_, i): Body => {
      // The upright ones are behind, the hanging ones in front.
      const t = i / (n - 1);
      const a = (90 + (i % 2 ? 1 : -1) * lerp(6, 128, t) + r(-7, 7)) * DEG;
      const len = r(0.3, 0.37) * lerp(0.82, 1, Math.sin(Math.PI * t));
      const [ca, sa] = [Math.cos(a), Math.sin(a)];
      const c: P2 = [tx + len * 0.5 * ca, ty + len * 0.52 * sa + 0.075];
      const b: P2 = [tx + len * (0.3 * Math.sign(ca) + 0.72 * ca), ty + len * 0.62 * sa - 0.115 * Math.abs(ca) - 0.02];
      const at = (t: number): P2 => [(1 - t) ** 2 * tx + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) ** 2 * ty + 2 * t * (1 - t) * c[1] + t * t * b[1]];
      const way = Math.sign(ca) || 1;
      const deep = (t: number) => 0.082 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)) ** 0.7;
      const [up, down, rib]: Line[] = [[], [], []];
      const k = cut || 3;
      for (let j = 0; j <= k; j++) {
        const t = j / k;
        const [x, y] = at(t);
        rib.push(x, y);
        const x1 = at(Math.min(1, t + 0.12))[0];
        const d = deep(t);
        up.push(x + (x1 - x) * 0.5 - way * d * 0.05, y + d * 0.34);
        if (cut && j < k) { const [x2, y2] = at(t + 0.35 / k); down.unshift(x2 + way * d * 0.1, y2 - d * 0.12); }
        down.unshift(x + way * d * (cut ? r(0.25, 0.6) : 0.3), y - d * (cut ? r(0.75, 1.1) : 0.8));
      }
      const [ex, ey] = [b[0] + way * 0.016, b[1] - 0.028];
      const edge = [...up.slice(0, -2), ex, ey, ...down.slice(2)];
      const lit = [...up.slice(0, -2), ...rib.reduce<Line>((q, _, i) => (i % 2 ? q : [rib[i], rib[i + 1], ...q]), [])];
      // Those that hang away from the light have none.
      return { edge, lit: way > 0 && t > 0.45 && !g.ticks ? [] : lit, flecks: [], ticks: [] };
    });
    const nuts: Body[] = g.leaves ? [[-0.022, -0.03], [0.024, -0.032], [0, -0.045]].map(([x, y]) => { const e: Line = []; for (let i = 0; i < 8; i++) e.push(tx + x + 0.02 * Math.cos((i / 8) * 2 * Math.PI), ty + y + 0.024 * Math.sin((i / 8) * 2 * Math.PI)); return { edge: e, lit: e.map((v, i) => (i % 2 ? lerp(v, ty + y + 0.008, 0.45) : lerp(v, tx + x - 0.006, 0.45))), flecks: [], ticks: [] }; }) : [];
    const rings: Line[] = g.ticks ? Array.from({ length: 15 }, (_, i) => { const t = (i + 0.7) / 16; const x = 2 * t * (1 - t) * lean * 0.15 + t * t * tx; const y = 2 * t * (1 - t) * ty * 0.5 + t * t * ty; const w = lerp(0.017, 0.01, t); return [x - w, y, x, y - 0.006, x + w, y + 0.003]; }) : [];
    return grown(g, wood, [...fronds.slice(0, -3), ...nuts, ...fronds.slice(-3)], { foot: [tuft(r, 0.045, 0.028, 4)], bark: rings });
  },
  // A deodar: boughs held out in tiers, hanging at their ends, with the light along the top of each.
  pine: (r, g) => {
    const n = g.ticks ? 15 : 13;
    const at = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return { t, y: lerp(0.2, 0.93, t ** 0.94), out: lerp(0.27, 0.035, t ** 0.8) * r(0.8, 1.15) }; });
    const trunk = limb([0, 0], [r(-0.01, 0.01), 0.5], [0, 1], 0.036, 0.004, 7, 0.7);
    if (!g.leaves) {
      // From far off, the tips of its boughs and the dark between them.
      const side = (k: number, m: number): Line[] => at.filter((_, i) => i % 3 === k).map(({ y, out }) => [m * out * 1.02, y - out * 0.36, m * out * 0.3, y + 0.05]);
      const [right, left] = [side(1, 1), side(0, -1)];
      const edge = [0.012, 0.15, ...right.flat(), 0, 1, ...left.reverse().flatMap(([a, b, c, d]) => [c, d, a, b]), -0.012, 0.15];
      const lit = [0, 0.93, ...left.flatMap(([a, b, c, d]) => [c * 0.6, d, a * 0.82, b + 0.012]), 0, 0.2, 0.01, 0.5];
      return grown(g, [[-0.018, 0, -0.012, 0.2, 0.012, 0.2, 0.018, 0]], [{ edge, lit, flecks: [], ticks: [] }]);
    }
    // By turns to the left, to the right, and towards you.
    const list = at.map(({ y, out }, i) => moved(clump(r, g, [-0.52, 0.5, 0.04][i % 3] * out, y, out * (i % 3 === 2 ? 0.5 : 0.6), 0.05, { long: 0.024, sag: 1.5 }, 0.55), (px, py) => [px, py - (px * px) / (out * 3.4)]));
    return grown(g, [trunk], list, { foot: [tuft(r, 0.045, 0.025, 4)] });
  },
  bush: (r, g) => grown(g, [], bodies(r, { ...g, step: g.step * 1.6 }, r() < 0.5 ? 1 : -1, [[0.05, 0.6, 0.42, 0.34], [-0.46, 0.4, 0.34, 0.3], [0.52, 0.34, 0.34, 0.27], [0.3, 0.56, 0.26, 0.22], [-0.1, 0.34, 0.42, 0.3]], { long: 0.075, sag: 0.5 }, 0.1, 1.2).map((b) => moved(b, (x, y) => [x, Math.max(0, y)])), { foot: [tuft(r, 0.7, 0.14, 7)] }),
  agave: (r, g) => {
    const n = g.leaves ? 13 : 7;
    const list = Array.from({ length: n }, (_, i): Body => {
      const t = i / (n - 1);
      const a = (90 + (i % 2 ? 1 : -1) * lerp(4, 80, t) + r(-5, 5)) * DEG;
      const l = r(0.8, 1.02) * lerp(1, 0.86, t);
      const [ca, sa] = [Math.cos(a), Math.sin(a)];
      const b: P2 = [l * ca, Math.max(0.06, l * sa * 0.96 - 0.1 * Math.abs(ca))];
      const c: P2 = [l * 0.5 * ca, l * 0.6 * sa + 0.07];
      return { edge: limb([0, 0.03], c, b, 0.13, 0.004, g.leaves ? 4 : 2), lit: limb([-0.014, 0.08], [c[0] - 0.02, c[1] + 0.014], [lerp(c[0], b[0], 0.8), lerp(c[1], b[1], 0.8) + 0.006], 0.045, 0.004, 3), flecks: [], ticks: [] };
    });
    return grown(g, [], list, { foot: [tuft(r, 0.3, 0.12, 5)] });
  },
  // Long grass: a clump behind, a shorter one in front.
  grass: (r, g) => {
    const k = g.leaves ? 1 : 0.42;
    const fan = (n: number, wide: number, tall: number): Body => ({ edge: blades(r, Math.round(n * k), wide, tall, 0.02 / k), lit: [], flecks: [], ticks: [] });
    return grown(g, [], g.leaves ? [fan(9, 0.2, 1), fan(7, 0.26, 0.62)] : [fan(12, 0.24, 1)]);
  },
  // A boulder, faces and all, and a smaller one against it.
  rock: (r, g) => {
    const m = r() < 0.5 ? 1 : -1;
    const [a, b, c, d] = [r(0.3, 0.44), r(0.82, 0.98), r(0.72, 0.9), r(0.3, 0.44)];
    const [mx, my, nx, ny] = [r(-0.16, 0.02), r(0.42, 0.54), r(0.28, 0.4), r(0.46, 0.56)];
    const edge = [-0.8, 0, -0.82, a * 0.6, -0.7, a, -0.5, a + 0.2, -0.36, b * 0.9, -0.14, b, 0.12, c + 0.03, 0.3, c - 0.05, 0.46, ny + 0.12, 0.66, d + 0.06, 0.84, d * 0.5, 0.86, 0];
    const faces = [[-0.48, a + 0.19, -0.34, b * 0.88, -0.14, b * 0.96, 0.11, c - 0.01, nx, ny, mx, my, -0.36, a + 0.08], [-0.76, a * 0.6, -0.67, a * 0.95, -0.5, a + 0.12, -0.4, a + 0.02, -0.46, a * 0.5]];
    const bark = g.step < 0.05 ? [[mx, my, mx + 0.06, my * 0.5, mx - 0.06, 0.02], [nx, ny, 0.62, d, 0.78, d * 0.6], [nx, ny, nx + 0.04, ny * 0.5]] : [];
    const small = [0.46 * m, 0, 0.5 * m, 0.17, 0.66 * m, 0.3, 0.86 * m, 0.26, 1.02 * m, 0.12, 1.06 * m, 0];
    return grown(g, [], [{ edge, lit: faces[0], flecks: [faces[1]], ticks: bark }, { edge: small, lit: [0.55 * m, 0.17, 0.67 * m, 0.27, 0.84 * m, 0.22, 0.72 * m, 0.14], flecks: [], ticks: [] }], { foot: [tuft(r, 0.8, 0.12, 6)] });
  },
  // A milestone: round-topped, its side in the shade, its cap painted.
  stone: (r, g) => {
    const top = (x0: number, x1: number, y0: number, y1: number, n: number): Line => { const e: Line = []; for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n); e.push(lerp(x0, x1, 0.5 + 0.5 * Math.cos(a)), lerp(y0, y1, Math.sin(a) ** 0.8)); } return e; };
    const n = g.leaves ? 10 : 6;
    return {
      solid: [[-0.2, 0, ...top(-0.2, 0.2, 0.76, 1, n), 0.2, 0], tuft(r, 0.26, 0.09, 5)], lines: g.leaves ? [[...top(-0.19, 0.13, 0.76, 0.985, n), 0.13, 0.02], [-0.19, 0.62, 0.13, 0.62, 0.2, 0.635]] : [],
      lit: [[-0.18, 0.05, -0.18, 0.61, 0.12, 0.61, 0.12, 0.05]], cap: [[-0.18, 0.64, ...top(-0.18, 0.12, 0.76, 0.97, n), 0.12, 0.64]],
      inner: [], fine: g.ticks ? [[-0.12, 0.5, 0.06, 0.5], [-0.09, 0.4, 0.03, 0.4], [-0.06, 0.3, 0, 0.3]] : [], box: [-0.26, 0, 0.26, 1],
    };
  },
};
/** How many ways each of them grows. */
const VARIANTS = 6;
/** What grows no higher than a man. */
const LOW = new Set<Plant>(['bush', 'agave', 'grass', 'rock', 'stone']);
/** The broad trees of any Indian road, by turns. */
const ROUND = ['mango', 'neem', 'mango', 'gulmohar', 'neem', 'mango'] as const;
type Own = Exclude<Plant, 'round'>;
const drawn = new Map<string, Sprite>();
/** One of the ways a kind grows, as finely as asked: made once, then kept. */
const sprite = (own: Own, k: number, grain: number) => {
  const key = `${own}${k}/${grain}`;
  let q = drawn.get(key);
  if (!q) {
    const g = GRAINS[grain];
    const s = KINDS[own](dice(k * 17 + own.length * 5 + 3), g);
    const few = (list: Line[], off = g.off) => list.map((l) => eased(l, off)).filter((l) => l.length > 2);
    drawn.set(key, (q = { ...s, solid: few(s.solid), lines: few(s.lines), lit: few(s.lit, g.off * 1.9).filter((l) => l.length > 4), inner: few(s.inner), fine: few(s.fine) }));
  }
  return q;
};
let ready = false;
/** Growing one takes a few milliseconds: they are grown while the page has nothing else to do, not as they come into view. */
function sow() {
  if (ready) return;
  ready = true;
  if (typeof requestIdleCallback === 'undefined') return;
  const all = [1, 0, 2, 3].flatMap((g) => (Object.keys(KINDS) as Own[]).flatMap((own) => Array.from({ length: VARIANTS }, (_, k) => () => sprite(own, k, g))));
  const some = (idle: IdleDeadline) => { while (all.length && idle.timeRemaining() > 6) all.shift()!(); if (all.length) requestIdleCallback(some); };
  requestIdleCallback(some);
}

/** A path of a plant's lines on the screen, step by step: a step is half as long to write as a place. */
function path(lines: Line[], x: number, y: number, w: number, h: number, shut: boolean): string {
  let d = '';
  for (const l of lines) {
    let [px, py] = [Math.round((x + l[0] * w) * 10), Math.round((y - l[1] * h) * 10)];
    d += `M${spell(px / 10)} ${spell(py / 10)}l`;
    for (let i = 2; i < l.length; i += 2) {
      const [qx, qy] = [Math.round((x + l[i] * w) * 10), Math.round((y - l[i + 1] * h) * 10)];
      const [dx, dy] = [qx - px, qy - py];
      d += (dx < 0 || i === 2 ? '' : ' ') + spell(dx / 10) + (dy < 0 ? '' : ' ') + spell(dy / 10);
      px = qx; py = qy;
    }
    if (shut) d += 'Z';
  }
  return d;
}

/** One plant, standing at `p`, `tall` metres high, always facing you. Its shadow is a level one: on a steep slope it is to have none. */
export function plant(pen: Pen, v: View, w: number, kind: Plant, id: number, p: P3, tall: number, alpha = 1, shade = true): Item | null {
  sow();
  const t = v.turn(p);
  if (t[2] > v.near - 0.4) return null;
  const [x, y, k] = v.flat(t);
  const u = tall * k;
  const low = LOW.has(kind);
  if (u < (low ? 8 : 5) || x < -u || x > w + u || u > 6000) return null;
  const h = u * lerp(1, 0.5, part(v.shot.pitch, 15, 75));
  // No two alike: some are broader than others.
  const b = u * (kind === 'stone' ? 1 : lerp(0.9, 1.12, hash(id + 9)));
  return {
    depth: t[2], p,
    draw: () => {
      // A bush has as many leaves to its height as a tree has to twice that.
      const size = u * (low ? 2 : kind === 'pine' ? 0.8 : 1) * (1 - pen.lite * 0.19);
      let g = SIZES.length - 1;
      while (size < SIZES[g]) g--;
      const s = sprite(kind === 'round' ? ROUND[id % VARIANTS] : kind, id % VARIANTS, g);
      const at = [x + s.box[0] * b, y - s.box[3] * h, x + s.box[2] * b, y + 1];
      const lines = (l: Line[], shut = false) => path(l, x, y, b, h, shut);
      if (!g) {
        pen.path(lines(s.solid), 'leaf-far', alpha, at);
        if (size > 24) pen.path(lines(s.lit, true), 'leaf-lit', alpha, at);
        return;
      }
      if (shade && !low && g > 1) { const [rx, ry] = [b * 0.3, b * 0.3 * Math.max(0.07, Math.sin(v.shot.pitch * DEG))]; pen.path(`M${spell(x - rx * 0.8)} ${spell(y)}a${spell(rx)} ${spell(ry)} 0 1 0 ${spell(rx * 2)} 0a${spell(rx)} ${spell(ry)} 0 1 0 ${spell(-rx * 2)} 0Z`, 'shade', alpha * 0.7); }
      pen.path(lines(s.solid) + lines(s.lines), 'leaf', alpha, at);
      pen.path(lines(s.lit, true), 'leaf-lit', alpha, at);
      if (s.cap) pen.path(lines(s.cap, true), 'lit', alpha, at);
      if (g > 1 || pen.lite < 2) pen.path(lines(s.inner) + (g > 2 || pen.lite < 2 ? lines(s.fine) : ''), g > 1 ? 'leaf-in' : 'thin', alpha, at);
    },
  };
}

export type Row = {
  kinds: Plant[]; every: number; z: number; wide?: number; tall: [number, number]; seed: number;
  /** Some places are left empty: 0 none, 1 all; `herd` of them at a time, so that the rest stand together. */
  gaps?: number; herd?: number; y?: (s: number, z: number) => number; clear?: [number, number][];
};
/** A row of plants along the road at `z`, give or take. */
export function grow(pen: Pen, v: View, w: number, road: Road, s: number, rows: Row[], o: { ahead?: number; behind?: number; alpha?: number; from?: number; until?: number } = {}): Item[] {
  const { ahead = 260, behind = 50, alpha = 1, from = -Infinity, until = Infinity } = o;
  const out: Item[] = [];
  for (const r of rows) {
    for (let k = Math.ceil((s - behind) / r.every); k * r.every < s + ahead; k++) {
      const id = Math.abs(k * 7 + r.seed * 131);
      if (hash(r.herd ? Math.floor(k / r.herd) * 5 + r.seed * 17 : id) < (r.gaps ?? 0)) continue;
      const d = k * r.every + (hash(id + 1) - 0.5) * r.every * 0.7;
      const z = r.z + (hash(id + 2) - 0.5) * (r.wide ?? 4);
      const tall = lerp(r.tall[0], r.tall[1], hash(id + 4));
      // A crown reaches further than its trunk.
      const wide = tall > 3 ? tall * 0.65 : 0;
      if (d < from || d > until || r.clear?.some(([a, b]) => d > a - wide && d < b + wide)) continue;
      const own = r.kinds[Math.floor(hash(id + 3) * r.kinds.length)];
      // Under a banyan nothing else grows, another one least of all.
      const it = plant(pen, v, w, own === 'banyan' && k % 3 ? 'round' : own, id, road.side(d, z, r.y?.(d, z) ?? 0), tall, alpha);
      if (it) out.push(it);
    }
  }
  return out;
}

/** Poles along the road, with their arms and insulators, and the wires that sag between them. */
export function poles(pen: Pen, v: View, road: Road, s: number, z: number, o: { every?: number; tall?: number; from?: number; until?: number } = {}): Item[] {
  const { every = 46, tall = 8.6, from = -Infinity, until = Infinity } = o;
  const out: Item[] = [];
  const first = Math.floor((s - 60) / every);
  for (let k = first; k < first + 9; k++) {
    const d = k * every;
    if (d < from || d > until) continue;
    const p = road.side(d, z);
    const at = v.turn(p);
    const o = part(v.near - at[2], 7, 16);
    out.push({ depth: at[2], p, draw: () => {
      let wires = '';
      if (d + every <= until) for (const o of [-1.2, 0, 1.2]) wires += trace(v, Array.from({ length: 9 }, (_, i) => { const t = i / 8; return road.side(d + t * every, z + o, tall - 0.55 - 5 * t * (1 - t)); }));
      pen.path(wires, 'thin', 0.8);
      if (o <= 0) return;
      const q = (a: number, y: number, x = 0) => road.side(d + x, z + a, y);
      pen.path(face(v, [q(-0.13, 0), q(0.13, 0), q(0.09, tall), q(-0.09, tall)]), 'side', o);
      pen.path(trace(v, [q(-0.13, 0), q(-0.09, tall), q(0.09, tall), q(0.13, 0)]) + trace(v, [q(-1.45, tall - 0.75), q(1.45, tall - 0.75)]) + trace(v, [q(-0.9, tall - 0.75), q(0, tall - 1.6), q(0.9, tall - 0.75)]) + [-1.2, 0, 1.2].map((a) => trace(v, [q(a, tall - 0.75), q(a, tall - 0.5)])).join(''), 'detail', o);
      if (k % 3 === 0) { const b = [q(-0.75, tall - 3.2), q(0.75, tall - 3.2), q(0.75, tall - 2.2), q(-0.75, tall - 2.2)]; pen.path(face(v, b), 'end', o); pen.path(trace(v, b, true) + [-0.45, -0.15, 0.15, 0.45].map((a) => trace(v, [q(a, tall - 3.1), q(a, tall - 2.3)])).join(''), 'detail', o); }
    } });
  }
  return out;
}
