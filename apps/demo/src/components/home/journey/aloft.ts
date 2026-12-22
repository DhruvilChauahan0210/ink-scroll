/**
 * What the plane meets in the air, and where it comes down: a cloth between two
 * balloons, an airship with a wall of lamps on its side, the cloth the plane
 * tows itself, kites; and a runway with what stands beside it. Metres, y up. A surface for a chapter is read from +z, left to
 * right along +x, and has the window's own shape, as in `built.ts`.
 */

import { box, facet, hash, lines, pane, quad, thin, turned, uprights, wire, type Built, type Dab, type On } from './built';
import type { Ctx } from './film';
import { strides, type Item, type Road } from './land';
import { card, posters, say, talk, type Sheet } from './posters';
import { around, block, brick, disc, glazed, model, planeOf, steps, type Brush, type Face, type Solid } from './solid';
import { clamp, DEG, face, hull, lerp, reach, ruled, trace, unreach, type Ink, type P2, type P3, type Pen, type View } from './stage';

/* ── The kit ───────────────────────────────────────────────────────────── */

const TURN = 2 * Math.PI;
/** Once for each shape of window. */
export const once = (make: (shape: number) => Built) => {
  const made = new Map<string, Built>();
  return (shape: number) => { const key = shape.toFixed(3); let b = made.get(key); if (!b) made.set(key, (b = make(shape))); return b; };
};
/** As wide as it likes, unless that makes it too tall. */
export const fit = (wide: number, shape: number, tallest: number) => { const high = Math.min(tallest, wide / shape); return { wide: high * shape, high }; };
/** Puts down what `make` spells, and tells the pen how far that went over the screen, so that it need not find out. */
export const ink = (b: Brush, how: Ink, make: () => string, share = 1): Laid => { unreach(); const d = make(); const l = { d, over: [...reach] }; again(b, l, how, share); return l; };
type Laid = { d: string; over: number[] };
/** The same once more, in another ink. */
export const again = ({ pen, opacity }: Brush, { d, over }: Laid, how: Ink, share = 1) => { if (d) pen.path(d, how, opacity * share, over); };
/** A shape, and lines, in a thing's own metres. */
export const flat = (b: Brush, pts: P3[]) => ruled(b.l, pts, true);
export const strung = (b: Brush, runs: P3[][]) => { let d = ''; for (const r of runs) d += ruled(b.l, r, false); return d; };
/** A closed shape on the screen. */
const spot = (pts: P2[]): string => {
  for (const [x, y] of pts) { reach[0] = Math.min(reach[0], x); reach[1] = Math.min(reach[1], y); reach[2] = Math.max(reach[2], x); reach[3] = Math.max(reach[3], y); }
  return around(pts);
};
/** Round things: all there is to see of one is its outline and what lies on it. In the order of things it takes up its box. */
export const lump = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, more: (b: Brush) => void): Solid => ({ ...brick(x0, x1, y0, y1, z0, z1, { ghost: true })[0], more });
/** The outline round a cloud of points; nothing when some of it is behind the camera. */
export const outline = ({ v, w }: Brush, pts: P3[]): string => {
  const out: P2[] = [];
  for (const p of pts) { const q = v.turn(w.pt(p)); if (q[2] > v.near) return ''; const [x, y] = v.flat(q); out.push([x, y]); }
  return spot(hull(out));
};
/** What there is of a ball: a circle. */
export const ball = ({ v, w }: Brush, p: P3, r: number): string => {
  const q = v.turn(w.pt(p));
  if (q[2] > v.near) return '';
  const [x, y, k] = v.flat(q);
  return spot(steps(0, TURN, r * k > 5 ? 16 : 9).slice(1).map((a): P2 => [x + r * k * Math.cos(a), y + r * k * Math.sin(a)]));
};
export const ringOf = (n: number, f: (c: number, s: number) => P3): P3[] => { const out: P3[] = []; for (let i = 0; i < n; i++) out.push(f(Math.cos((i / n) * TURN), Math.sin((i / n) * TURN))); return out; };
/** Too small for a face to have edges. */
export const tiny = (b: Brush) => b.k < 8 * (b.ease ?? 1);
/** Parts without a hollow in them keep an outline even then. */
export const edged = (list: Solid[]): Solid[] => list.map((s) => {
  const pts = s.faces.flatMap((f) => f.pts);
  return { ...s, more: (b) => { if (tiny(b)) ink(b, 'detail', () => outline(b, pts)); s.more?.(b); } };
});
/** The surface itself: flat, in the page's own colour, with a line round it, and what is on it while the page is not. */
export const page = (s: Sheet, more?: (b: Brush) => void) => {
  const edge = quad((u, y) => [s.x + u, y, s.z], -s.wide / 2, s.wide / 2, s.y - s.high / 2, s.y + s.high / 2);
  return (b: Brush) => {
    if (b.eye[2] <= s.z) return;
    again(b, ink(b, 'page', () => flat(b, edge)), 'detail');
    more?.(b);
  };
};

/** Where the light comes from. */
const SUN: P3 = [-0.5, 0.62, 0.6];

/* ── Bodies turned on an axis ──────────────────────────────────────────── */

/** A ring of one: how far along the axis, how far out, and which way its skin faces there, outwards and along. */
type Ring = { t: number; r: number; m: number; q: number };
/** A body that bulges everywhere, from its corners, [out, along]. */
const ringed = (pts: P2[]): Ring[] => pts.map(([r, t], i) => {
  const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { t, r, m: (b[1] - a[1]) / l, q: (a[0] - b[0]) / l };
});
const between = (a: Ring, b: Ring, u: number): Ring => ({ t: lerp(a.t, b.t, u), r: lerp(a.r, b.r, u), m: lerp(a.m, b.m, u), q: lerp(a.q, b.q, u) });
const ringAt = (body: Ring[], t: number): Ring => {
  const i = clamp(body.findIndex((r) => r.t >= t), 1, body.length - 1);
  return between(body[i - 1], body[i], clamp((t - body[i - 1].t) / (body[i].t - body[i - 1].t)));
};
/** A piece of its skin: some rings in a row, and from which angle to which on each. */
type Patch = { at: Ring[]; lo: number[]; hi: number[] };
/** Straight up it, or leaning, or running to a point: degrees where it starts and where it ends. */
const cutFrom = (body: Ring[]) => (t0: number, t1: number, [a0, b0]: P2, [a1, b1]: P2 = [a0, b0]): Patch => {
  const at = [ringAt(body, t0), ...body.filter((r) => r.t > t0 + 0.05 && r.t < t1 - 0.05), ringAt(body, t1)];
  const u = at.map((r) => (r.t - t0) / (t1 - t0));
  return { at, lo: u.map((q) => lerp(a0, a1, q) * DEG), hi: u.map((q) => lerp(b0, b1, q) * DEG) };
};
const whole = (at: Ring[]): Patch => ({ at, lo: at.map(() => 0), hi: at.map(() => TURN) });
/** Which way it stands: a place on it, and a direction told as so much along the axis, so much out, and the angle of that. */
type Axis = { o: P3; put: (r: number, t: number, a: number) => P3; way: (d: P3) => P3 };
const upright = (o: P3): Axis => ({ o, put: (r, t, a) => [o[0] + r * Math.cos(a), o[1] + t, o[2] + r * Math.sin(a)], way: ([x, y, z]) => [y, Math.hypot(x, z), Math.atan2(z, x)] });
/** Along +x; the angle is from the side that faces you, upwards. */
const level = (o: P3): Axis => ({ o, put: (r, t, a) => [o[0] + t, o[1] + r * Math.sin(a), o[2] + r * Math.cos(a)], way: ([x, y, z]) => [x, Math.hypot(y, z), Math.atan2(y, z)] });
/** From one angle to another the short way. */
const apart = (a: number, b: number) => Math.abs(((((a - b) % TURN) + 3 * Math.PI) % TURN) - Math.PI);
/** The side of it the sun is not on, with more rings where its edge runs across them. */
const dusk = (body: Ring[], [along, out, to]: P3, least = 0): Patch => {
  const g = ({ m, q }: Ring) => Math.PI - Math.acos(clamp(m * out < 1e-3 ? (q * along < least ? 1 : -1) : (least - q * along) / (m * out), -1, 1));
  const at = body.flatMap((r, i) => { const n = i ? Math.min(6, Math.floor(Math.abs(g(r) - g(body[i - 1])) / 0.2)) : 0; return [...steps(0, 1, n + 1).slice(1, n + 1).map((u) => between(body[i - 1], r, u)), r]; });
  return { at, lo: at.map((r) => to + Math.PI - g(r)), hi: at.map((r) => to + Math.PI + g(r)) };
};
/** One as it is seen from here: only the side that is turned to the eye is ever drawn. */
const seen = (b: Brush, { o, put, way }: Axis) => {
  const [along, off, to] = way([b.eye[0] - o[0], b.eye[1] - o[1], b.eye[2] - o[2]]);
  /** How far round a ring you see, to both sides of where the eye is. */
  const half = ({ t, r, m, q }: Ring) => Math.acos(clamp(m < 1e-3 ? (q * (along - t) > 0 ? -1 : 1) : (r - (q / m) * (along - t)) / (off || 1e-6), -1, 1));
  /** The rings of a piece, each with how much of it is seen and its place among them; and more of them where that changes fast. */
  const fine = (at: Ring[]) => {
    const out: { r: Ring; w: number; i: number }[] = [];
    for (let i = 0, was = 0; i < at.length; i++) {
      const w = half(at[i]);
      const n = i ? Math.min(8, Math.floor(Math.abs(w - was) / 0.17)) : 0;
      for (let j = 1; j <= n; j++) { const u = j / (n + 1); const r = between(at[i - 1], at[i], u); out.push({ r, w: half(r), i: i - 1 + u }); }
      out.push({ r: at[i], w, i });
      was = w;
    }
    return out;
  };
  /** What lies between two angles on a ring. */
  const arc = (r: Ring, a: number, c: number, out: P3[]) => { const n = Math.round(Math.abs(c - a) / 0.16); for (let i = 1; i < n; i++) out.push(put(r.r, r.t, to + lerp(a, c, i / n))); };
  return {
    half, to,
    /** Its outline: what is just in sight, and an end that is open. */
    rim: (body: Ring[]): string => {
      const pts: P3[] = [];
      fine(body).forEach(({ r, w }, i, all) => {
        if (r.r < 0.01) { pts.push(put(0, r.t, 0)); return; }
        const cut = w > 0 && w < Math.PI;
        if (cut) pts.push(put(r.r, r.t, to - w), put(r.r, r.t, to + w));
        if (!i || i === all.length - 1 || (!cut && (all[i - 1].w !== w || all[i + 1].w !== w))) pts.push(...ringOf(clamp(Math.round((r.r * b.k) / 5), 20, 48), (c, s) => put(r.r, r.t, Math.atan2(s, c))));
      });
      return outline(b, pts);
    },
    /** Its two sides alone, for when part of it is behind the camera. */
    sides: (body: Ring[]): string => {
      const all = fine(body).filter(({ w }) => w > 0 && w < Math.PI);
      return strung(b, [-1, 1].map((q) => all.map(({ r, w }) => put(r.r, r.t, to + q * w))));
    },
    part: ({ at, lo, hi }: Patch): string => {
      let d = '';
      const all = fine(at);
      let [low, high] = [Infinity, -Infinity];
      for (let i = 0; i < lo.length; i++) { low = Math.min(low, lo[i] - to); high = Math.max(high, hi[i] - to); }
      const side = (list: number[], i: number) => { const j = Math.floor(i); return j === i ? list[j] : lerp(list[j], list[j + 1], i - j); };
      for (let n = Math.ceil((-Math.PI - high) / TURN); n * TURN + low < Math.PI; n++) {
        const is = all.map(({ r, w, i }) => ({ r, l: Math.max(side(lo, i) - to + n * TURN, -w), h: Math.min(side(hi, i) - to + n * TURN, w) }));
        const wide = (i: number) => i >= 0 && i < is.length && is[i].h - is[i].l > 1e-3;
        for (let i = 0; i < is.length; i++) {
          if (!wide(i)) continue;
          // As far as it goes on; and where it runs to a point, the point is still part of it.
          let j = i;
          while (wide(j + 1)) j++;
          const [first, last] = [i && is[i - 1].h - is[i - 1].l > -1e-6 ? i - 1 : i, j + 1 < is.length && is[j + 1].h - is[j + 1].l > -1e-6 ? j + 1 : j];
          i = j;
          if (first === last) continue;
          const pts: P3[] = [];
          for (let m = first; m <= last; m++) pts.push(put(is[m].r.r, is[m].r.t, to + is[m].l));
          arc(is[last].r, is[last].l, is[last].h, pts);
          for (let m = last; m >= first; m--) pts.push(put(is[m].r.r, is[m].r.t, to + is[m].h));
          arc(is[first].r, is[first].h, is[first].l, pts);
          d += flat(b, pts);
        }
      }
      return d;
    },
    /** Lines from one end of it to the other, at these angles, as far as they are on this side. */
    along: (body: Ring[], angles: number[]): string => {
      const all = fine(body);
      let d = '';
      for (const a of angles) {
        const away = apart(a, to);
        let run: P3[] = [];
        for (let i = 0; i < all.length; i++) {
          const { r, w } = all[i];
          if (i && all[i - 1].w > away !== w > away) { const was = all[i - 1].w - away; const c = between(all[i - 1].r, r, was / (was - w + away)); run.push(put(c.r, c.t, a)); }
          if (w > away) run.push(put(r.r, r.t, a));
          if ((w <= away || i === all.length - 1) && run.length) { if (run.length > 1) d += ruled(b.l, run, false); run = []; }
        }
      }
      return d;
    },
    /** Lines round it. */
    across: (list: Ring[]): string => {
      let d = '';
      for (const r of list) { const w = half(r); if (w < 0.02) continue; const pts = [put(r.r, r.t, to - w)]; arc(r, -w, w, pts); pts.push(put(r.r, r.t, to + w)); d += ruled(b.l, pts, false); }
      return d;
    },
  };
};

/* ── Balloons ──────────────────────────────────────────────────────────── */

/** Sixteen metres through and twenty tall: a cone that rounds off into half a ball. From its mouth, [out, up]; with so many rings to each. */
const envelope = (low: number, up: number) => ringed([...steps(0, 1, low).slice(0, low).map((u): P2 => [1.55 + 6.45 * Math.sin(u * 90 * DEG), u * 12.6]), ...steps(0, 90, up).map((a): P2 => [8 * Math.cos(a * DEG), 12.6 + 7.4 * Math.sin(a * DEG)])]);
/** For under so many pixels to the metre. */
const BODIES = [{ under: 6, body: envelope(5, 6) }, { under: 15, body: envelope(8, 8) }, { under: Infinity, body: envelope(13, 11) }];
/** The basket's floor to the mouth over it. */
const MOUTH = 4;
const TALL = MOUTH + 20;
const GORE = 360 / 16;
const SEAMS = steps(0, TURN, 16).slice(1);

/** What is sewn into one, all in one tone. */
type Weave = (p: ReturnType<typeof cutFrom>) => Patch[];
const row = (n: number, f: (a: number) => Patch[]) => Array.from({ length: n }, (_, i) => f((i * 360) / n)).flat();
const WEAVES = {
  gores: (p) => row(8, (a) => [p(0, 20, [a, a + GORE])]),
  chequer: (p) => row(8, (a) => [0, 1, 2, 3].map((j) => p(5.2 + j * 2.7, 7.9 + j * 2.7, [a + (j % 2) * GORE, a + (1 + (j % 2)) * GORE]))),
} satisfies Record<string, Weave>;
type Name = keyof typeof WEAVES;

/** The bag, with its mouth `y` metres up. */
const bag = (x: number, y: number, name: Name): Solid => {
  const axis = upright([x, y, 0]);
  const made = BODIES.map(({ under, body }) => ({ under, body, sewn: WEAVES[name](cutFrom(body)), dark: dusk(body, axis.way(SUN)), crown: [ringAt(body, 19.5)] }));
  return lump(x - 8.05, x + 8.05, y, y + 20.05, -8.05, 8.05, (b) => {
    const { k } = b;
    const s = seen(b, axis);
    const { body, sewn, dark, crown } = made.find((m) => k < m.under)!;
    const rim = ink(b, 'end', () => s.rim(body));
    if (!rim.d) ink(b, 'end', () => s.part(whole(body)));
    ink(b, 'top', () => sewn.map(s.part).join(''));
    ink(b, 'shade', () => s.part(dark), 0.4);
    if (k > 6 && !b.bare) ink(b, 'thin', () => s.along(body, SEAMS) + (k > 9 ? s.across(crown) : ''));
    if (rim.d) again(b, rim, 'detail'); else ink(b, 'detail', () => s.sides(body));
  });
};
/** A flame now and then, each at its own time. */
const burning = (seed: number) => { const t = (posters.time + seed * 2.9) % 8.3; return t < 1.5 ? Math.sin((t / 1.5) * Math.PI) ** 0.4 * (0.9 + 0.1 * Math.sin(t * 40)) : 0; };
const FOUR = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;
/** Everything under it: the scoop, the burner on its frame, the ropes, and two people in a wicker basket whose floor is `y` metres up. */
const basket = (x: number, y: number, seed: number): Solid[] => {
  const at = (r: number, h: number, n = 20) => ringOf(n, (c, s) => [x + r * c, y + h, r * s]);
  const four = (r: number, d: number, h: number) => FOUR.map(([a, c]): P3 => [x + a * r, y + h, c * d]);
  const [low, scoop] = [at(1.3, 3.05), [...at(1.55, MOUTH), ...at(1.3, 3.05)]];
  const burner = [...at(0.2, 2.04, 10), ...at(0.2, 2.36, 10)];
  const [feet, frame] = [four(0.8, 0.56, 1.23), four(0.5, 0.42, 2.1)];
  const poles = [...feet.map((p, i) => [p, frame[i]]), [...frame, frame[0]]];
  const [ropes, more] = [[...poles, ...four(0.92, 0.92, 3.05).map((p, i) => [frame[i], p])], [...poles, ...[four(1.12, 0.66, 3.05), four(0.66, 1.12, 3.05)].flatMap((l) => l.map((p, i) => [frame[i], p]))]];
  const crew = ([[-0.4, 0.12, 1.6], [0.36, -0.14, 1.7]] as P3[]).map(([u, z, h]) => ({ head: [x + u, y + h, z] as P3, body: ([[0.2, 1.23], [0.21, h - 0.32], [0.1, h - 0.18]] as P2[]).flatMap(([r, c]) => ringOf(8, (e, f): P3 => [x + u + r * e, y + c, z + r * 0.7 * f])) }));
  /** Where it is too small to have edges it has an outline, as it does further off. */
  const corners = [...four(0.85, 0.62, 0), ...four(0.91, 0.68, 1.23)];
  const small = (b: Brush) => { if (tiny(b)) ink(b, 'detail', () => outline(b, corners)); };
  return [
    ...box(x - 0.85, x + 0.85, y, y + 1.12, -0.62, 0.62, { more: small, walls: (on, h) => [...lines(on, -h, h, y, y + 1.12, 5), ...uprights(on, -h, h, y, y + 1.12, h > 0.7 ? 8 : 6)] }),
    ...box(x - 0.91, x + 0.91, y + 1.12, y + 1.23, -0.68, 0.68, { tone: 'top', more: small }),
    lump(x - 1.6, x + 1.6, y + 1.23, y + MOUTH, -1.6, 1.6, (b) => {
      const { k } = b;
      if (k > 9) ink(b, 'lit', () => crew.map((c) => outline(b, c.body) + ball(b, c.head, 0.125)).join(''));
      const fire = k > 4 ? burning(seed) : 0;
      if (fire) ink(b, 'red', () => strung(b, [[[x - 0.15, y + 2.36, 0], [x - 0.05, y + 2.36 + 1.2 * fire, 0], [x + 0.05, y + 2.36 + 1.2 * fire, 0], [x + 0.15, y + 2.36, 0]]]));
      ink(b, 'end-line', () => outline(b, scoop));
      if (b.eye[1] < y + 3.05) ink(b, 'glass-line', () => flat(b, low));
      ink(b, 'detail', () => strung(b, k > 7 ? more : ropes));
      if (k > 7) ink(b, 'lit', () => outline(b, burner));
    }),
  ];
};
const balloon = (x: number, y: number, name: Name, seed: number): Solid[] => [...basket(x, y, seed), bag(x, y + MOUTH, name)];

/* ── 1. A cloth between two of them ────────────────────────────────────── */

/** A flat cloth with a hem and rings in it; plain behind. */
const cloth = (s: Sheet, hem: number, more: (b: Brush) => void): Solid[] => {
  const [r, h] = [s.wide / 2 + hem, s.high / 2 + hem];
  const back: On = (u, y) => [s.x + u, s.y + y, s.z - 0.06];
  const eyes = (from: number, to: number, gap: number) => steps(from, to, Math.max(1, Math.round((to - from) / gap)));
  const eye = (u: number, y: number): Dab => ({ pts: disc(s.x + u, s.y + y, s.z, hem * 0.2, 'z', 8), fill: 'lit' });
  return box(s.x - r, s.x + r, s.y - h, s.y + h, s.z - 0.06, s.z, {
    front: [...eyes(-r + hem / 2, r - hem / 2, 1.7).flatMap((u) => [eye(u, h - hem / 2), eye(u, hem / 2 - h)]), ...eyes(-h + hem / 2, h - hem / 2, 1.7).slice(1, -1).flatMap((y) => [eye(hem / 2 - r, y), eye(r - hem / 2, y)])],
    back: [...uprights(back, -r, r, -h, h, Math.max(3, Math.round(s.wide / 2.6))), { pts: quad(back, hem - r, r - hem, hem - h, h - hem), ink: 'thin', close: true }],
    more: page(s, more),
  });
};
/** Bags of sand on ropes, in the order of their boxes. */
const sand = (at: P3[], long: number): Solid[] => at.map(([x, y, z], i) => {
  const [top, w] = [y - long * (0.7 + 0.3 * hash(i + x)), 0.3];
  const pts = ([[0.07, 0], [0.24, -0.16], [0.29, -0.5], [0.2, -0.76]] as P2[]).flatMap(([r, d]) => ringOf(10, (c, s): P3 => [x + r * c, top + d, z + r * s]));
  return lump(x - w, x + w, top - 0.8, y, z - w, z + w, (b) => {
    ink(b, 'detail', () => strung(b, [[[x, y, z], [x, top, z]]]));
    ink(b, 'side-line', () => outline(b, pts));
  });
});

export const sheetOf = once((shape) => {
  const { wide, high } = fit(26, shape, 17);
  const s: Sheet = { x: 0, y: 0, z: 0, wide, high };
  const hem = 0.34;
  const [r, top] = [wide / 2 + hem, high / 2 + hem];
  /** One at each end; where there is no room for two, one over the middle. */
  const pair = wide > 17;
  const spar = top + 0.16;
  const floor = spar + 2.7;
  const tie = (x: number, to: number[]): Solid[] => wire(Math.min(x - 0.9, ...to), Math.max(x + 0.9, ...to), spar + 0.18, floor, -0.6, 0.6, [['detail', to.flatMap((u, i) => [-1, 1].map((q): P3[] => [[x + (i < to.length / 2 ? -0.82 : 0.82), floor, q * 0.55], [u, spar + 0.18, 0]]))]], 1.5);
  return { face: s, model: model(() => [
    ...cloth(s, hem, card(s, 'Six things', 'all lines, all drawn')),
    ...box(-r - 0.5, r + 0.5, spar, spar + 0.18, -0.13, 0.05),
    ...wire(-r, r, top, spar, -0.05, 0, [['detail', steps(0.17 - r, r - 0.17, Math.round(wide / 1.7)).map((u): P3[] => [[u, top, -0.02], [u, spar, -0.02]])]]),
    ...(pair ? [-1, 1].flatMap((q) => [...tie((q * wide) / 2, (q < 0 ? [-r - 0.3, 2.6 - r] : [r - 2.6, r + 0.3])), ...balloon((q * wide) / 2, floor, q < 0 ? 'gores' : 'chequer', q + 3)]) : [...tie(0, [-r - 0.3, -r * 0.35, r * 0.35, r + 0.3]), ...balloon(0, floor, 'gores', 2)]),
    ...sand([[-r + 0.2, -top, -0.03], [-r + 1, -top, -0.03], [r - 1, -top, -0.03], [r - 0.2, -top, -0.03]], 1.7),
  ], wide + 16, floor + TALL) };
});

/* ── 2. The airship ────────────────────────────────────────────────────── */

/** What its wall of lamps says while the page is not on it. */
export const lcd = { big: '', small: '', on: 1 };

/** Seventy-four metres long, eighteen through: thickest before its middle, the nose rounder than the tail. */
const HULL = ringed([...steps(90, 0, 15).slice(0, 15).map((a): P2 => [9 * Math.cos(a * DEG) ** 1.6, 7 - 44 * Math.sin(a * DEG)]), ...steps(90, 0, 13).map((a): P2 => [9 * Math.sin(a * DEG), 7 + 30 * Math.cos(a * DEG)])]);
/** A fin from its nose round its tip to its tail, [along, out]; from there it runs back along the skin. */
const FIN: P2[] = [[-15.6, 0], [-22.8, 11.9], [-24.2, 12.6], [-31, 12.6], [-31.9, 11.9], [-31.2, 0]];
const FINS = [45, 135, 225, 315].map((a) => a * DEG);
/** Half as thick as a fin is. */
const THIN = 0.2;

export const airship = once((shape) => {
  const { wide, high } = fit(24, shape, 13);
  const s: Sheet = { x: 4, y: 0, z: 9.3, wide, high };
  const rim = 0.32;
  const [x0, x1, up] = [s.x - wide / 2 - rim, s.x + wide / 2 + rim, high / 2 + rim];
  const axis = level([0, 0, 0]);
  const at = (t: number) => ringAt(HULL, t);
  const dark = dusk(HULL, axis.way([0.15, 0.8, 0.45]), 0.02);
  const ribs = [-30, -22, -14, -6, 2, 10, 18, 25].map(at);
  const battens = HULL.filter((r) => r.t > 30.5);
  const [cap, tail] = [[at(34.6)], at(-24)];
  /** Out from the skin, in the plane of a fin, and so far to one side of that. */
  const on = ([t, out]: P2, a: number, side: number): P3 => { const p = axis.put(out || at(t).r - 0.05, t, a); return [p[0], p[1] + side * Math.cos(a), p[2] - side * Math.sin(a)]; };
  const root = steps(-31.2, -15.6, 5).slice(1, -1).map((t): P2 => [t, 0]);
  /** Both sides of one, all worked out: the edge round it, the side itself, what is drawn on that. */
  const fins = FINS.map((a) => {
    const edge = FIN.slice(1).map((p, i) => facet([on(FIN[i], a, -THIN), on(p, a, -THIN), on(p, a, THIN), on(FIN[i], a, THIN)], on([-24, 5], a, 0)));
    const sides = [-THIN, THIN].map((side) => {
      const far = (list: P2[][]) => list.map((r) => r.map((p) => on(p, a, side)));
      return {
        tone: (side * Math.cos(a) > 0 ? 'top-line' : 'side-line') as Ink, pts: [...FIN, ...root].map((p) => on(p, a, side)),
        lines: far([[[-28, 12.6], [-26.6, 0]], [[-28, 8.4], [-31.65, 8.4]]]), more: far([[[-20.4, 8], [-27.3, 8]], [[-22.8, 11.9], [-28, 11.9]], [[-18.2, 4.4 + at(-18.2).r / 3], [-26.9, 6]]]),
      };
    });
    return { a, edge, sides };
  });
  const fin = (b: Brush, { a, edge, sides }: (typeof fins)[number]) => {
    const { eye, k } = b;
    // The edge of it that is turned this way, and then the side that is.
    ink(b, 'end-line', () => edge.map(({ n, d, pts }) => (n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2] > d ? flat(b, pts) : '')).join(''));
    const to = eye[1] * Math.cos(a) - eye[2] * Math.sin(a);
    if (Math.abs(to) <= THIN) return;
    const side = sides[to > 0 ? 1 : 0];
    ink(b, side.tone, () => flat(b, side.pts));
    if (k > 3) ink(b, 'thin', () => strung(b, side.lines) + (k > 7 ? strung(b, side.more) : ''));
  };
  /** The housing of the lamps, from the panel back to the skin: where it meets that, all the way round, and its four corners. */
  const lean = Math.asin((up + 0.9) / 9);
  const [t0, t1] = [x0 - 1.3, x1 + 1.3];
  const seat: P2[] = [...steps(t0, t1, 6).map((t): P2 => [t, lean]), ...steps(lean, -lean, 6).slice(1, -1).map((a): P2 => [t1, a]), ...steps(t1, t0, 6).map((t): P2 => [t, -lean]), ...steps(-lean, lean, 6).slice(1, -1).map((a): P2 => [t0, a])];
  const corners = ([[x0, up, t0, lean], [x1, up, t1, lean], [x1, -up, t1, -lean], [x0, -up, t0, -lean]] as const).map(([x, y, t, a]) => ({ t, a, from: [x, y, 9] as P3, to: axis.put(at(t).r, t, a) }));
  const sides = corners.map((c, i) => { const d = corners[(i + 1) % 4]; return facet([c.from, d.from, d.to, c.to], [s.x, 0, 7]); });
  const housing = (b: Brush, { half, to }: ReturnType<typeof seen>) => {
    const { eye } = b;
    const foot = seat.map(([t, a]) => { const r = at(t); const w = half(r); return axis.put(r.r, t, to + clamp(a - to, -w, w)); });
    ink(b, 'end-line', () => outline(b, [...foot, ...corners.map((c) => c.from)]));
    const turned = sides.map((f) => f.n[0] * eye[0] + f.n[1] * eye[1] + f.n[2] * eye[2] > f.d);
    ink(b, 'detail', () => strung(b, corners.flatMap((c, i) => ((turned[i] || turned[(i + 3) % 4]) && Math.abs(c.a - to) < half(at(c.t)) ? [[c.from, c.to]] : []))));
  };
  const cabin: [number, number, number][] = [[3.4, -11, 1.45], [13.6, -11.35, 1.45], [15.6, -10.7, 1.45], [16.2, -9.9, 1.45], [15.8, -9, 1.45], [2.6, -9, 1.45]];
  return { face: s, model: model(() => [
    lump(-37, 37, -9, 9, -9, 9, (b) => {
      const { eye, k } = b;
      const view = seen(b, axis);
      const { half, to } = view;
      const shown = fins.map(({ a }) => apart(a, to) < half(tail));
      const side = eye[2] > 9 || seat.some(([t, a]) => Math.abs(a - to) < half(at(t)));
      fins.forEach((f, i) => { if (!shown[i]) fin(b, f); });
      if (!side) housing(b, view);
      const rim = ink(b, 'side', () => view.rim(HULL));
      if (!rim.d) ink(b, 'side', () => view.part(whole(HULL)));
      ink(b, 'shade', () => view.part(dark), 0.4);
      if (k > 2.5) ink(b, 'thin', () => view.across(ribs) + view.along(HULL, SHIP_SEAMS));
      if (k > 4) ink(b, 'detail', () => view.along(battens, NOSE) + view.across(cap));
      if (rim.d) again(b, rim, 'detail'); else ink(b, 'detail', () => view.sides(HULL));
      const rear = () => fins.filter((_, i) => shown[i]).sort((p, q) => Math.cos(p.a - to) - Math.cos(q.a - to)).forEach((f) => fin(b, f));
      if (eye[0] > -12) rear();
      if (side) housing(b, view);
      if (eye[0] <= -12) rear();
    }),
    ...box(x0, x1, -up, up, 9, 9.3, { tone: 'end', more: page(s, (b) => { if (lcd.on > 0 && (lcd.big || lcd.small)) told({ ...b, opacity: b.opacity * lcd.on }, s, lcd.big, lcd.small); }) }),
    // The gondola, and an engine on each side of it.
    ...edged(block(cabin, { smooth: [1, 2, 3], side: [
      ...steps(4.4, 12.4, 5).slice(0, 5).map((x) => glazed([[x + 0.12, -10.45, 1.45], [x + 1.48, -10.45, 1.45], [x + 1.48, -9.55, 1.45], [x + 0.12, -9.55, 1.45]])),
      glazed([[12.6, -10.5, 1.45], [15.45, -10.5, 1.45], [15.95, -9.9, 1.45], [15.8, -9.5, 1.45], [12.6, -9.5, 1.45]]), thin([3.1, -10.75, 1.45], [15.2, -10.8, 1.45]), thin([14.1, -10.5, 1.45], [14.1, -9.5, 1.45]),
    ], edge: { 2: [glazed([[15.7, -10.55, 1.3], [15.7, -10.55, -1.3], [16.15, -9.95, -1.3], [16.15, -9.95, 1.3]])], 3: [glazed([[16.16, -9.8, 1.3], [16.16, -9.8, -1.3], [15.99, -9.45, -1.3], [15.99, -9.45, 1.3]])] } })),
    ...[-1, 1].map((q) => lump(3.4, 7.2, -12, -9.02, q > 0 ? 1.46 : -4.9, q > 0 ? 4.9 : -1.46, engine([5.4, -10.5, q * 3.5], q))),
  ], 74, 6) };
});
const SHIP_SEAMS = steps(0, TURN, 12).slice(1).map((a) => a + 15 * DEG);
const NOSE = steps(0, TURN, 12).slice(1);
/** Two lines on the wall of lamps, or one. */
const told = (b: Brush, s: Sheet, big: string, small: string) => {
  if (big && small) { talk(b, s, { big, small, still: true }); return; }
  const text = big || small;
  const size = Math.min(s.high * 0.42, (s.wide * 0.86) / (text.length * 0.54));
  say(b, text, [s.x, s.y - size * 0.35, s.z + 0.01], size);
};
/** One of its engines: a pod on an arm, a round of blades behind it. */
const engine = ([x, y, z]: P3, way: number) => {
  const at = (t: number, r: number, n = 16) => ringOf(n, (c, s): P3 => [x + t, y + r * c, z + r * s]);
  const arm = ([[z - way * 2, y + 0.75], [z - way * 0.4, y + 0.1]] as P2[]).flatMap(([d, h]) => ([[-0.5, 0], [0.5, 0], [0, 0.14]] as P2[]).map(([u, e]): P3 => [x + u, h + e, d]));
  const pod = [...at(1.7, 0.2), ...at(1.4, 0.48), ...at(0.4, 0.62), ...at(-0.9, 0.5), ...at(-1.5, 0.24)];
  const ring = at(-1.7, 1.4, 22);
  return (b: Brush) => {
    const { k, eye } = b;
    const parts = [
      () => { ink(b, 'side-line', () => outline(b, pod)); if (k > 5) ink(b, 'thin', () => strung(b, [arcAt(x + 0.9, y, z, 0.57, eye)])); },
      () => {
        ink(b, 'thin', () => strung(b, [[...ring, ring[0]]]), 0.8);
        if (k <= 3) return;
        const turn = posters.time * 21 * way;
        ink(b, 'lit', () => [0, 1, 2].map((i) => { const a = turn + (i / 3) * TURN; const p = (r: number, o: number): P3 => [x - 1.7, y + r * Math.cos(a + o), z + r * Math.sin(a + o)]; return flat(b, [p(0.1, -1), p(0.8, -0.16), p(1.36, -0.05), p(1.36, 0.05), p(0.8, 0.13), p(0.1, 1)]); }).join(''));
      },
    ];
    // The blades behind the pod or before it; the arm from the outside in, or the other way.
    if (eye[0] > x - 1.6) parts.reverse();
    const hold = () => ink(b, 'end-line', () => outline(b, arm));
    if ((eye[2] - z) * way > 0) parts.unshift(hold); else parts.push(hold);
    for (const f of parts) f();
  };
};
/** The side of a ring round x that is turned to the eye. */
const arcAt = (x: number, y: number, z: number, r: number, eye: P3): P3[] => { const to = Math.atan2(eye[2] - z, eye[1] - y); return steps(-1.4, 1.4, 10).map((a) => [x, y + r * Math.cos(to + a), z + r * Math.sin(to + a)]); };

/* ── 3. The cloth the plane tows ───────────────────────────────────────── */

/** Seconds, and how much it flaps: 0 is dead flat, for when the page is on it. */
export const wind = { t: 0, much: 1 };

export const banner = once((shape) => {
  const { wide, high } = fit(24, shape, 15);
  const pole = -8.3;
  const lead = pole - 0.35;
  const s: Sheet = { x: lead - wide / 2, y: 0, z: 0, wide, high };
  const h = high / 2;
  /** So far behind the pole, and up: where the wind has it just now. */
  const on = (d: number, y: number): P3 => {
    const { t, much } = wind;
    const [far, turn] = [much * Math.min(1, 0.12 + d / 13), (d / 9.4 - t * 0.85) * TURN + (y / high) * 0.7];
    return [lead - d, y + far * 0.16 * Math.sin(turn + 0.9), far * 0.72 * Math.sin(turn)];
  };
  const n = Math.max(8, Math.round(wide * 1.25));
  const ds = steps(0, wide, n);
  const along = (y: number) => ds.map((d) => on(d, y));
  const [grips, laces] = [steps(-h, h, 4), steps(-h + 0.15, h - 0.15, Math.round(high / 1.5))];
  const words = card(s, 'Live numbers', 'straight from the source');
  return { face: s, model: model(() => [
    lump(lead - wide - 0.4, pole - 0.09, -h - 0.4, h + 0.4, -0.9, 0.9, (b) => {
      const { eye, k } = b;
      const { t, much } = wind;
      const front = eye[2] > 0;
      const all = ink(b, front ? 'page' : 'side', () => flat(b, [...along(h), ...along(-h).reverse()]));
      // The folds that lean the other way; in the dark nothing is darker than the cloth itself.
      if (much > 0.02) ink(b, front ? 'end' : 'shade', () => {
        let [folds, from] = ['', -1];
        ds.forEach((d, i) => {
          const away = Math.cos((d / 9.4 - t * 0.85) * TURN) * (front ? 1 : -1) > 0.25;
          if (away && from < 0) from = d;
          if (from < 0 || (away && i < n)) return;
          const part = steps(from, d, Math.max(1, Math.round((d - from) / 0.9)));
          folds += flat(b, [...part.map((q) => on(q, h)), ...part.map((q) => on(q, -h)).reverse()]);
          from = -1;
        });
        return folds;
      }, front ? much : 0.3 * much);
      if (k > 3 && (much > 0.02 || !front)) ink(b, 'thin', () => strung(b, [h - 0.4, ...(posters.cards && front ? [] : [h / 3, -h / 3]), 0.4 - h].map(along)));
      again(b, all, 'detail');
      if (k > 4) ink(b, 'detail', () => strung(b, laces.map((y): P3[] => [on(0, y), [pole - 0.09, y, 0]])));
      words(b);
    }),
    ...box(pole - 0.08, pole + 0.08, -h - 0.35, h + 0.35, -0.08, 0.08, { tone: 'top' }),
    ...box(pole - 0.2, pole + 0.2, -h - 0.95, -h - 0.35, -0.2, 0.2),
    ...wire(pole + 0.09, 0, -h, h, -0.02, 0.02, [['detail', grips.map((y): P3[] => [[pole + 0.09, y, 0], [0, 0, 0]])]], 1.2),
  ], wide * 2 + 18, 2) };
});

/* ── 4. The runway ─────────────────────────────────────────────────────── */

const WIDE = 11.5;
/** Flat on the ground along a straight piece of road, from its one end to its other; with a way off it on the right, to an apron. */
export function drawRunway(pen: Pen, v: View, road: Road, from: number, until: number) {
  const { p, h } = road.at(from);
  const here = clamp((v.eye[0] - p[0]) * Math.cos(h * DEG) + (v.eye[2] - p[2]) * Math.sin(h * DEG) + from, from, until);
  /** Its joints: none where the road runs straight on. */
  let was = road.at(from);
  const run = strides(road, from, until, here).filter((s, i, all) => {
    const is = road.at(s);
    const on = !i || i === all.length - 1 || Math.abs(is.h - was.h) > 0.05 || Math.abs(is.p[1] - was.p[1]) > 0.02;
    if (on) was = is;
    return on;
  });
  const at = ([s, z]: P2) => road.side(s, z);
  const strip = (z0: number, z1: number) => face(v, [...run.map((s) => at([s, z0])), ...run.map((s) => at([s, z1])).reverse()]);
  const shape = (pts: P2[]) => face(v, pts.map(at));
  const line = WIDE - 0.7;
  /** The way off leaves the runway in two bends, and so does the verge round it. */
  const off = from + 320;
  const round = (out: number, z0: number): P2[] => {
    const bend = (way: number) => steps(0, 90, 6).map((a): P2 => [off - way * (12 + out + 14 * (1 - Math.sin(a * DEG))), lerp(22 - out, z0, Math.cos(a * DEG))]);
    return [...bend(1), [from + 260 - out, 22 - out], [from + 260 - out, 46 + out], [from + 380 + out, 46 + out], [from + 380 + out, 22 - out], ...bend(-1).reverse()];
  };
  const [apron, verge] = [round(0, line), round(2.4, WIDE + 3)];
  const open = until > from + 384;
  pen.path(strip(-WIDE - 3, WIDE + 3), 'field', 1);
  if (open) { pen.path(shape(verge), 'field', 1); pen.path(shape(apron), 'ground', 1); }
  pen.path(strip(-WIDE, WIDE), 'ground', 1);
  // Its edges, open where you turn off.
  const along = (z: number, a: number, c: number) => trace(v, [a, ...run.filter((s) => s > a && s < c), c].map((s) => at([s, z])));
  const edge = (z: number, way: P2[]) => along(-z, from, until) + (open ? along(z, from, way[0][0]) + trace(v, way.map(at)) + along(z, way[way.length - 1][0], until) : along(z, from, until));
  pen.path(edge(line, apron) + [from, until].map((s) => trace(v, [at([s, -line]), at([s, line])])).join(''), 'line', 1);
  pen.path(edge(WIDE + 3, verge), 'thin', 1);
  // What is painted on it has a width near by; far off each is a line.
  let [near, far] = ['', ''];
  const paint = (a: number, c: number, z: number, w: number) => {
    const m = v.turn(at([clamp(here, a, c), z]));
    if (m[2] > v.near || v.flat(m)[2] * w > 1.5) near += shape([[a, z - w / 2], [c, z - w / 2], [c, z + w / 2], [a, z + w / 2]]);
    else far += trace(v, [at([a, z]), at([c, z])]);
  };
  for (const [end, way] of [[from, 1], [until, -1]] as const) {
    const put = (a: number, c: number, z: number, w: number) => paint(end + way * a, end + way * c, z, w);
    for (let i = 0; i < 4; i++) for (const q of [-1, 1]) put(6, 36, q * (1.7 + i * 2.4), 1.25);
    for (const q of [-1, 1]) { put(150, 195, q * 5.6, 3); for (const z of [3.6, 5.6, 7.6]) put(75, 97, q * z, 1.2); }
  }
  for (let s = from + 50; s + 30 < until - 44; s += 50) paint(s, s + 30, 0, 0.9);
  pen.path(near, 'lit', 1);
  pen.path(far, 'thin', 1);
  if (!open) return;
  // A line to follow to where you stop, beside the one down the middle; and the joints of the slabs.
  const lead: P2[] = [[off - 64, 1.3], ...steps(0, 90, 7).map((a): P2 => [off - 24 + 24 * Math.sin(a * DEG), 16 - 14.7 * Math.cos(a * DEG)]), [off, 34]];
  pen.path(trace(v, lead.map(at)) + trace(v, [at([from + 268, 34]), at([from + 372, 34])]) + [from + 285, from + 355].map((s) => trace(v, [at([s, 31.5]), at([s, 36.5])])).join(''), 'detail', 1);
  const mid = v.turn(at([off, 34]));
  if (mid[2] < v.near && v.flat(mid)[2] > 2.2) pen.path([28, 40].map((z) => trace(v, [at([from + 260, z]), at([from + 380, z])])).join('') + steps(from + 260, from + 380, 10).slice(1, 10).map((s) => trace(v, [at([s, 22]), at([s, 46])])).join(''), 'thin', 0.6);
}

/* ── 5. Beside it ──────────────────────────────────────────────────────── */

/** The two ends of a thing, its last faces, have an edge all round too: seen from under it or from behind, that is all there is. */
export const rimmed = (list: Solid[], n = 2): Solid[] => {
  for (const { faces } of list) for (const f of faces.slice(-n)) f.strokes = [...f.strokes.filter((r) => r.pts.length !== f.pts.length + 1), ...f.pts.map((p, i) => ({ pts: [p, f.pts[(i + 1) % f.pts.length]], ink: 'line' as const }))];
  return list;
};
/** Pushed along z from an outline in x and y; round where its corners are gentle, with ribs across the round of it. */
export const vault = (plan: P2[], z0: number, z1: number, back: Dab[], front: Dab[], ribs: number[]): Solid[] => {
  const n = plan.length;
  const inside: P3 = [0, plan.reduce((a, p) => a + p[1], 0) / n, (z0 + z1) / 2];
  const at = (i: number, z: number): P3 => { const [x, y] = plan[(i + n) % n]; return [x, y, z]; };
  const walls = plan.map((_, i) => facet([at(i, z0), at(i + 1, z0), at(i + 1, z1), at(i, z1)], inside));
  walls.forEach((f, i) => {
    f.strokes = [{ pts: [at(i, z0), at(i + 1, z0)], ink: 'line' }, { pts: [at(i, z1), at(i + 1, z1)], ink: 'line' }];
    for (const [m, q] of [[i, i - 1], [i + 1, i + 1]]) {
      const by = walls[(q + n) % n];
      f.strokes.push({ pts: [at(m, z0), at(m, z1)], ink: 'line', edge: f.n[0] * by.n[0] + f.n[1] * by.n[1] > 0.8 ? { n: by.n, d: by.d } : undefined });
    }
    if (f.n[1] > 0.05) for (const z of ribs) f.strokes.push({ pts: [at(i, z), at(i + 1, z)], ink: 'thin' });
  });
  const ends = [z0, z1].map((z): Face => facet(plan.map((_, i) => at(i, z)), inside));
  [back, front].forEach((dabs, i) => { for (const { pts, ink, close, fill } of dabs) {
    if (fill) ends[i].fills.push({ pts, tone: fill });
    if (ink) ends[i].strokes.push({ pts: close ? [...pts, pts[0]] : pts, ink });
  } });
  return rimmed([{ faces: [...walls, ...ends] }], 2);
};

/** A pole; a line from far off. */
export const pole = (y0: number, y1: number, r: number): Solid[] => box(-r, r, y0, y1, -r, r, { tone: 'top', more: (b) => { if (tiny(b)) ink(b, 'detail', () => strung(b, [[[0, y0, 0], [0, y1, 0]]])); } });

/** A mast with a sleeve that shows where the wind is. */
export const WINDSOCK = model(() => [
  ...box(-0.5, 0.5, 0, 0.18, -0.5, 0.5, { tone: 'top' }),
  ...pole(0.18, 6.3, 0.06),
  lump(-4.2, -0.07, 3.2, 6.6, -1.9, 1.9, (b) => {
    const t = posters.time;
    const [h, dip] = [(180 + 13 * Math.sin(t * 0.8) + 4 * Math.sin(t * 2.7)) * DEG, 0.2 + 0.07 * Math.sin(t * 1.3)];
    /** So far down the sleeve, which hangs more the further you go. */
    const hoop = (q: number, n = 14): P3[] => {
      const [d, r, a] = [0.25 + q * 3.3, lerp(0.46, 0.24, q), dip * (0.6 + q * 0.9)];
      const o: P3 = [d * Math.cos(h) * Math.cos(a), 6.05 - d * Math.sin(a), d * Math.sin(h) * Math.cos(a) + q * 0.14 * Math.sin(t * 5 - q * 4)];
      return ringOf(n, (c, s) => [o[0] - r * (s * Math.sin(h) - c * Math.sin(a) * Math.cos(h)), o[1] + r * c * Math.cos(a), o[2] + r * (s * Math.cos(h) + c * Math.sin(a) * Math.sin(h))]);
    };
    const all = steps(0, 1, 5).map((q) => hoop(q));
    // Its bands, the one furthest from you first.
    const { eye } = b;
    const far = all.slice(1).map((r, i) => { const [p, q] = [all[i][0], r[7]]; return { i, d: Math.hypot((p[0] + q[0]) / 2 - eye[0], (p[1] + q[1]) / 2 - eye[1], (p[2] + q[2]) / 2 - eye[2]) }; });
    for (const { i } of far.sort((p, q) => q.d - p.d)) ink(b, i % 2 ? 'glass-line' : 'lit-line', () => outline(b, [...all[i], ...all[i + 1]]));
    // Its mouth, when you look into that; and what holds it.
    const f = planeOf(all[0]);
    const away = f.n[0] * Math.cos(h) + f.n[2] * Math.sin(h) > 0 ? -1 : 1;
    if ((f.n[0] * eye[0] + f.n[1] * eye[1] + f.n[2] * eye[2] - f.d) * away > 0) ink(b, 'glass-line', () => flat(b, all[0]));
    ink(b, 'detail', () => strung(b, [[[-0.07, 6.24, 0], all[0][0]], [[-0.07, 5.8, 0], all[0][7]]]));
  }),
], 3, 6.6);

/** A round tower with a room of glass on it, and a lamp on that. */
export const BEACON = model(() => {
  const ring = (r: number, y: number) => ringOf(24, (c, s): P3 => [r * c, y, r * s]);
  const rails = (r: number, y: number): [Ink, P3[][]][] => [['detail', [[...ring(r, y + 1), ring(r, y + 1)[0]], ...ring(r, y).filter((_, i) => i % 2 === 0).map(([x, , z]): P3[] => [[x, y, z], [x, y + 1, z]])]], ['thin', [[...ring(r, y + 0.5), ring(r, y + 0.5)[0]]]]];
  return [
    ...edged(rimmed(turned(0, 0, [[2.75, 0], [2.6, 0.5]], { n: 18 }))),
    ...turned(0, 0, [[2.2, 0.5], [1.85, 8.6]], { n: 18, on: (at, half, i) => (i === 4 ? [pane(at, -half * 1.7, half * 1.7, 0.5, 2.6, 'end'), ...[4.1, 6.5].map((y) => pane(at, -half * 0.8, half * 0.8, y, y + 1.1))] : []) }),
    ...edged(rimmed(turned(0, 0, [[1.85, 8.6], [3.1, 9.6], [3.1, 9.85]], { n: 18, rings: [1, 2] }))),
    ...wire(-3.05, 3.05, 9.85, 10.86, -3.05, 3.05, rails(3, 9.85), 6),
    ...edged(turned(0, 0, [[2.2, 9.86], [2.6, 12.3]], { n: 8, flat: true, from: 22.5, on: (at, half) => [{ pts: quad(at, -half * 0.86, half * 0.86, 10.75, 12.15), fill: 'glass', ink: 'line', close: true }] })),
    ...edged(rimmed(turned(0, 0, [[3, 12.3], [3, 12.55], [1.1, 13.2]], { n: 8, flat: true, from: 22.5, rings: [0, 1, 2] }))),
    ...pole(13.2, 15.4, 0.05),
    lump(-0.3, 0.3, 15.4, 15.9, -0.3, 0.3, (b) => { ink(b, 'red-fill', () => ball(b, [0, 15.6, 0], 0.2), posters.time % 1.6 < 0.8 ? 1 : 0.35); }),
  ];
}, 6, 15.8);

/* ── 6. Kites ──────────────────────────────────────────────────────────── */

const DIAMOND: P2[] = [[0, 0.5], [0.52, 0.04], [0.03, -0.47], [0.1, -0.6], [-0.1, -0.6], [-0.03, -0.47], [-0.52, 0.04]];
const BOW: P2[] = steps(-0.52, 0.52, 8).map((x): P2 => [x, 0.04 + 0.2 * (1 - (x / 0.52) ** 2)]);
const PAPER = ['side-line', 'top-line', 'glass-line', 'lit-line', 'side-line'] as const;
/** So many of them over one place, each on a thread that somebody down there is holding: paper, a spine and a bow. */
export const kites = (c: Ctx, o: { s: number; z: number; y: number; n: number; seed: number; wide: number }): Item[] => Array.from({ length: o.n }, (_, i): Item => {
  const r = (n: number) => hash(o.seed * 17.3 + i * 5.9 + n * 1.7);
  const { pen, v, t } = c;
  const [size, own] = [1.2 + 0.8 * r(1), r(2) * TURN];
  const p = c.road.side(o.s + (r(3) - 0.5) * o.wide, o.z + (r(4) - 0.5) * o.wide, o.y + (r(5) - 0.5) * o.wide * 0.45);
  p[0] += 1.7 * Math.sin(t * (0.5 + 0.3 * r(6)) + own);
  p[1] += 1.1 * Math.sin(t * (0.7 + 0.4 * r(7)) + own * 2);
  const depth = v.turn(p)[2];
  return { depth, draw: () => {
    if (depth > v.near) return;
    // Its face is more or less to you, and it leans back on the wind.
    const to = Math.atan2(v.eye[2] - p[2], v.eye[0] - p[0]) + (r(8) - 0.5) * 1.5;
    const tilt = (0.5 * Math.sin(t * (0.8 + 0.5 * r(9)) + own * 3) + 0.14 * Math.sin(t * 4.3 + own)) * 0.8;
    const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
    const at = ([a, e]: P2): P3 => { const [x, y] = [(a * ct - e * st) * size, (a * st + e * ct) * size]; return [p[0] + x * Math.sin(to) - y * 0.42 * Math.cos(to), p[1] + y * 0.9, p[2] - x * Math.cos(to) - y * 0.42 * Math.sin(to)]; };
    const red = i % 5 === 4;
    const away = own + 0.4;
    const [far, drop] = [16 + 14 * r(10), p[1] * 0.72];
    const k = v.flat(v.turn(p))[2];
    // The thread, fainter and fainter.
    const down = (q: number): P3 => [p[0] + Math.cos(away) * far * q, p[1] - drop * (1.45 * q - 0.45 * q * q), p[2] + Math.sin(away) * far * q];
    if (k > 5) [0.7, 0.44, 0.2].forEach((o, i) => pen.path(trace(v, steps(i / 3, (i + 1) / 3, 3).map(down)), 'thin', o));
    pen.path(face(v, DIAMOND.map(at)), PAPER[Math.floor(r(11) * 5)], 1);
    if (k * size > 7) pen.path(trace(v, BOW.map(at)) + trace(v, [at([0, 0.5]), at([0, -0.47])]) + (red ? trace(v, DIAMOND.map(at), true) : ''), red ? 'red' : 'detail', 1);
  } };
});
