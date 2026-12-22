/**
 * The rest of the road: a hatchback, an old rounded saloon, a loaded microvan,
 * an auto-rickshaw and a state bus. None of them is any one make; all of them
 * are what you would meet out there. Metres, on the ground, facing +x.
 */

import { across, block, brick, disc, glazed, letter, line, model, panel, patch, rect, shift, slab, steps, well, wheels, type Corner, type Mark, type Solid, type Wheel } from './solid';
import { DEG, face, lerp, trace, type P3 } from './stage';

/**
 * Wheels let into a body's side: the face of each flush with it, over the dark
 * of its arch, and the rest of the tyre under the sill.
 */
export function rolling(xs: number[], r: number, side: number, sill: number, width = 0.17, kind: Wheel['kind'] = 'road') {
  const b = Math.asin((r - sill) / r) / DEG;
  const under = (x: number) => block(steps(180 + b, 360 - b, 6).map((a): Corner => [x + r * Math.cos(a * DEG), r + r * Math.sin(a * DEG), side]), { tone: 'glass', smooth: [1, 2, 3, 4, 5] }, side - width);
  return {
    wells: xs.map((x) => well(x, r, r * 1.16, sill, side)),
    tyres: xs.flatMap(under),
    wheels: wheels(xs.flatMap((x) => [1, -1].map((s): Wheel => ({ hub: [x, r, s * (side + 0.02)], r, width: 0.04, axis: 'z', side: s, turns: true, kind })))),
  };
}
/** Something long and round-cornered along the road: its section (z, y) from x0 to x1, wound anticlockwise from behind. */
export function prism(section: [z: number, y: number][], x0: number, x1: number, trim: { tone?: Mark['fill']; smooth?: boolean; back?: Mark[]; front?: Mark[]; skin?: Record<number, Mark[]>; more?: Solid['more'] } = {}): Solid[] {
  const at = (x: number) => section.map(([z, y]): P3 => [x, y, z]);
  const [a, b] = [at(x0), at(x1)];
  const n = section.length;
  const skins = section.map((_, i) => {
    const j = (i + 1) % n;
    const up = Math.abs(section[j][0] - section[i][0]) > Math.abs(section[j][1] - section[i][1]);
    const [q] = panel([a[i], a[j], b[j], b[i]].reverse(), trim.tone ?? (up ? 'top' : 'side'), trim.skin?.[i]);
    // Along it only the outline shows, not where one flat meets the next.
    const f = q.faces[0];
    f.strokes = [{ pts: [a[i], a[j]], ink: 'line' }, { pts: [b[i], b[j]], ink: 'line' }, ...f.strokes.slice(1)];
    return f;
  });
  if (trim.smooth !== false) skins.forEach((f, i) => { f.strokes.push({ pts: [a[i], b[i]], ink: 'line', edge: skins[(i + n - 1) % n] }, { pts: [a[(i + 1) % n], b[(i + 1) % n]], ink: 'line', edge: skins[(i + 1) % n] }); });
  else skins.forEach((f, i) => f.strokes.push({ pts: [a[i], b[i]], ink: 'line' }));
  const ends = [panel(a, trim.tone ?? 'end', trim.back)[0].faces[0], panel([...b].reverse(), trim.tone ?? 'end', trim.front)[0].faces[0]];
  return [{ faces: [...skins, ...ends], more: trim.more }];
}
/** A pair of small things, one each side. */
export const pair = (x0: number, x1: number, y0: number, y1: number, inner: number, outer: number, tone?: Mark['fill']) => block(slab(x0, x1, y0, y1, outer), { tone }, inner);

/** Out to the skin of a glasshouse at a height. */
const skin = (y0: number, z0: number, y1: number, z1: number) => (y: number) => lerp(z0, z1, (y - y0) / (y1 - y0));
const on = (z: (y: number) => number) => (pts: [number, number][]): P3[] => pts.map(([x, y]) => [x, y, z(y)]);
const hull = (z: (y: number) => number, pts: [number, number][]): Corner[] => pts.map(([x, y]) => [x, y, z(y)]);
/** The corner of a body as it turns in towards an end. */
const turnIn = (x0: number, z0: number, x1: number, z1: number, pts: [number, number][]): Corner[] => pts.map(([x, y]) => [x, y, lerp(z0, z1, (x - x0) / (x1 - x0))]);
const both = (f: (s: number) => Mark[]) => [1, -1].flatMap(f);

/* ── What goes on a roof ───────────────────────────────────────────────── */

/** A tin trunk: a lid, two clasps, a handle at each end. */
const trunk = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Solid[] => {
  const [lid, z] = [lerp(y0, y1, 0.7), (z1 - z0) / 2];
  const end = (x: number) => [line([[x, lid, z], [x, lid, -z]]), line([[x, lerp(y0, y1, 0.46), z * 0.34], [x, lerp(y0, y1, 0.3), z * 0.3], [x, lerp(y0, y1, 0.3), -z * 0.3], [x, lerp(y0, y1, 0.46), -z * 0.34]])];
  return brick(x0, x1, y0, y1, z0, z1, {
    side: [line([[x0, lid, z], [x1, lid, z]]), ...[0.2, 0.8].map((u) => { const x = lerp(x0, x1, u); return patch([[x - 0.035, lid - 0.06, z], [x + 0.035, lid - 0.06, z], [x + 0.035, lid + 0.03, z], [x - 0.035, lid + 0.03, z]], 'lit'); })],
    edge: { 1: end(x1), 3: end(x0), 2: [line([[x0 + 0.05, y1, z - 0.05], [x1 - 0.05, y1, z - 0.05], [x1 - 0.05, y1, 0.05 - z], [x0 + 0.05, y1, 0.05 - z]], 'line', true)] },
  });
};
/** A soft case with two straps round it. */
const valise = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Solid[] => {
  const [z, c, mid] = [(z1 - z0) / 2, 0.05, (z0 + z1) / 2];
  const straps = [0.24, 0.32, 0.68, 0.76].map((u) => lerp(x0, x1, u));
  return shift(block([[x0, y0, z], [x1, y0, z], [x1, y1 - c, z], [x1 - c, y1, z - c], [x0 + c, y1, z - c], [x0, y1 - c, z]], {
    smooth: [2, 3, 4, 5], side: straps.map((x) => line([[x, y0, z], [x, y1 - c, z]])), edge: { 3: straps.map((x) => line([[x, y1, z - c], [x, y1, c - z]])) },
  }), (p) => [p[0], p[1], p[2] + mid]);
};
/** Bedding in a roll across the roof, tied twice; its end shows how it was rolled. */
const roll = (x: number, y: number, r: number, half: number): Solid[] => {
  const at = steps(0, 360, 14).slice(0, 14).map((a): [number, number] => [x + r * Math.cos(a * DEG), y + r + r * Math.sin(a * DEG)]);
  return block(at.map(([a, b]): Corner => [a, b, half]), {
    tone: 'top', smooth: at.map((_, i) => i), side: [line(steps(0, 800, 26).map((a) => [x + r * (0.12 + a * 0.00086) * Math.cos(a * DEG), y + r + r * (0.12 + a * 0.00086) * Math.sin(a * DEG), half]))],
    edge: Object.fromEntries(at.map((p, i) => [i, [0.56, 0.44, -0.44, -0.56].map((u) => { const q = at[(i + 1) % 14]; return line([[p[0], p[1], half * u], [q[0], q[1], half * u]]); })])),
  });
};
/** A bundle in a sheet, its four corners knotted on top. */
const bundle = (x: number, y: number, z: number, r: number, h: number): Solid[] => {
  const [top, knot] = [y + h, 0.05];
  const fold = (a: number): Mark[] => [line([[x + a * r, y + h * 0.62, r * 0.45], [x + a * knot, top, knot]]), line([[x + a * r, y + h * 0.62, -r * 0.45], [x + a * knot, top, -knot]])];
  return shift([
    ...block([[x - r * 0.8, y, r * 0.8], [x + r * 0.8, y, r * 0.8], [x + r * 1.1, y + h * 0.3, r * 1.1], [x + r, y + h * 0.62, r], [x + knot, top, knot * 1.6], [x - knot, top, knot * 1.6], [x - r, y + h * 0.62, r], [x - r * 1.1, y + h * 0.3, r * 1.1]], {
      tone: 'top', smooth: [0, 1, 2, 3, 6, 7], edge: { 3: fold(1), 5: fold(-1) }, side: [line([[x - knot, top, knot * 1.6], [x - r * 0.4, y + h * 0.4, r * 1.06]]), line([[x + knot, top, knot * 1.6], [x + r * 0.5, y + h * 0.3, r * 1.1]])],
    }),
    ...brick(x - 0.07, x + 0.07, top, top + 0.09, -0.04, 0.04, { tone: 'lit' }),
  ], (p) => [p[0], p[1], p[2] + z]);
};

/* ── A hatchback ───────────────────────────────────────────────────────── */

export const HATCH = model(() => {
  const W = 0.83;
  const r = rolling([1.2, -1.2], 0.3, W, 0.24);
  const z = skin(0.94, 0.79, 1.49, 0.62);
  const p = on(z);
  const b = (pts: [number, number][]): P3[] => pts.map(([x, y]) => [x, y, W]);
  const nose = across([1.93, 0.5, 0], [1.84, 0.74, 0]);
  const tail = across([-1.74, 0.965, 0], [-1.9, 0.8, 0]);
  const back = across([-1.9, 0.8, 0], [-1.93, 0.44, 0]);
  const glass = across([0.98, 0.935, 0], [0.3, 1.41, 0]);
  const rear = across([-1.56, 1.37, 0], [-1.72, 0.985, 0]);
  return [
    ...block(hull(() => W, [[-1.54, 0.24], [1.53, 0.24], [1.53, 0.815], [0.98, 0.935], [-1.54, 0.98]]), {
      seam: [1, 4], smooth: [3],
      side: [
        ...r.wells,
        line(b([[0.86, 0.32], [0.94, 0.62], [0.9, 0.93]])), line(b([[0.0, 0.3], [-0.04, 0.95]])), line(b([[-0.78, 0.6], [-0.86, 0.96]])), line(b([[0.84, 0.32], [-0.82, 0.32]])),
        line(b([[1.5, 0.7], [0.3, 0.75], [-1.5, 0.82]]), 'thin'), line(b([[0.8, 0.42], [-0.8, 0.42]]), 'thin'),
        ...[[0.16, 0.8], [-0.7, 0.83]].map(([x, y]) => patch(b([[x, y], [x - 0.16, y + 0.005], [x - 0.16, y + 0.035], [x, y + 0.03]]), 'top', 'thin')),
      ],
      edge: { 2: [line([[1.53, 0.816, 0.44], [0.98, 0.935, 0.56]]), line([[1.53, 0.816, -0.44], [0.98, 0.935, -0.56]])] },
    }),
    // The nose: swept lamps, a mouth, a plate.
    ...block(turnIn(1.53, W, 1.95, 0.66, [[1.53, 0.24], [1.78, 0.25], [1.93, 0.36], [1.93, 0.5], [1.84, 0.74], [1.53, 0.815]]), {
      seam: [5], smooth: [1, 3, 4],
      side: [line([[1.86, 0.68, 0.7], [1.62, 0.77, 0.794]], 'line')],
      edge: {
        3: [
          ...both((s) => [patch([nose(0.2, s * 0.34), nose(0.3, s * 0.655), nose(0.94, s * 0.69), nose(0.72, s * 0.36)], 'lit'), line([nose(0.45, s * 0.42), nose(0.7, s * 0.6)], 'thin')]),
          glazed(rect(nose, 0.24, 0.7, -0.28, 0.28)), line([nose(0.47, -0.28), nose(0.47, 0.28)]), line(disc(1.892, 0.61, 0, 0.045, 'x', 14), 'line', true),
        ],
        2: [patch([[1.931, 0.38, 0.22], [1.931, 0.38, -0.22], [1.931, 0.47, -0.22], [1.931, 0.47, 0.22]], 'lit')],
        1: both((s) => [patch(rect(across([1.78, 0.25, 0], [1.93, 0.36, 0]), 0.3, 0.85, s * 0.42, s * 0.6), 'glass')]),
      },
    }),
    // The tail: tall lamps, the hatch's line, a plate, a bumper's shadow.
    ...block(turnIn(-1.54, W, -1.94, 0.7, [[-1.54, 0.98], [-1.74, 0.965], [-1.9, 0.8], [-1.93, 0.44], [-1.82, 0.25], [-1.54, 0.24]]), {
      seam: [5], smooth: [1, 2, 3, 4],
      side: [line([[-1.9, 0.52, 0.713], [-1.54, 0.55, 0.83]], 'thin')],
      edge: {
        1: [line([tail(0.3, 0.56), tail(0.3, -0.56)], 'thin')],
        2: [
          ...both((s) => [line([back(0.04, s * 0.5), back(0.04, s * 0.69), back(0.6, s * 0.69), back(0.42, s * 0.52)], 'red', true)]),
          patch(rect(back, 0.3, 0.56, -0.2, 0.2), 'lit'), line([back(0.86, 0.6), back(0.86, -0.6)]), line([back(0.02, 0.48), back(0.8, 0.44), back(0.8, -0.44), back(0.02, -0.48)], 'thin'),
        ],
      },
    }),
    ...block(hull(z, [[-1.74, 0.98], [0.98, 0.935], [0.3, 1.41], [0.02, 1.49], [-1.2, 1.47], [-1.56, 1.37]]), {
      seam: [0], smooth: [3, 4],
      side: [
        glazed(p([[0.78, 0.99], [0.0, 1.0], [0.0, 1.4], [0.24, 1.39]])), glazed(p([[-0.08, 1.005], [-0.84, 1.02], [-0.84, 1.38], [-0.08, 1.4]])), glazed(p([[-0.92, 1.03], [-1.44, 1.09], [-1.3, 1.33], [-0.92, 1.37]])),
        line(p([[0.86, 0.96], [0.27, 1.43], [-1.3, 1.42]]), 'thin'),
      ],
      edge: {
        1: [glazed([glass(0.08, 0.68), glass(0.08, -0.68), glass(0.94, -0.58), glass(0.94, 0.58)]), line([glass(0.1, 0.5), glass(0.34, 0.06)], 'thin'), line([glass(0.1, -0.04), glass(0.34, -0.48)], 'thin')],
        5: [glazed([rear(0.12, 0.54), rear(0.12, -0.54), rear(0.86, -0.64), rear(0.86, 0.64)]), line([rear(0.84, 0.05), rear(0.66, 0.4)], 'thin')],
        4: [line([[-1.42, 1.41, 0.16], [-1.42, 1.41, -0.16]], 'red')],
        3: [line([[-0.05, 1.49, 0.5], [-1.15, 1.47, 0.5]], 'thin'), line([[-0.05, 1.49, -0.5], [-1.15, 1.47, -0.5]], 'thin')],
      },
    }),
    ...pair(0.62, 0.7, 1.0, 1.12, 0.79, 0.96, 'side'),
    ...r.tyres, ...r.wheels,
  ];
}, 3.88, 1.49);

/* ── The old saloon: round all over ────────────────────────────────────── */

export const SALOON = model(() => {
  const W = 0.82;
  const r = rolling([1.28, -1.24], 0.32, W, 0.27);
  const z = skin(0.98, 0.76, 1.58, 0.54);
  const p = on(z);
  const b = (pts: [number, number][]): P3[] => pts.map(([x, y]) => [x, y, W]);
  const front = (y: number, zz: number): P3 => [2.09, y, zz];
  const glass = across([0.86, 0.98, 0], [0.4, 1.44, 0]);
  const rear = across([-1.02, 1.46, 0], [-1.38, 0.98, 0]);
  const lid = across([-1.72, 0.92, 0], [-2.0, 0.76, 0]);
  return [
    ...block(hull(() => W, [[-1.62, 0.27], [1.64, 0.27], [1.64, 0.9], [1.3, 0.97], [0.86, 0.98], [-1.38, 0.98], [-1.62, 0.95]]), {
      seam: [1, 6], smooth: [3, 4, 5],
      side: [
        ...r.wells,
        // Swept wings over both wheels, and the waistline between them.
        line(b([[1.64, 0.76], [1.2, 0.8], [0.86, 0.68], [0.8, 0.36]]), 'thin'), line(b([[-0.72, 0.36], [-0.8, 0.66], [-1.14, 0.8], [-1.62, 0.72]]), 'thin'),
        line(b([[1.6, 0.88], [-1.6, 0.9]]), 'thin'), line(b([[0.76, 0.33], [-0.68, 0.33]])),
        line(b([[0.72, 0.36], [0.76, 0.97]])), line(b([[0.02, 0.36], [0.02, 0.98]])), line(b([[-0.68, 0.36], [-0.72, 0.7], [-0.9, 0.97]])),
        ...[0.2, -0.54].map((x) => patch(b([[x, 0.82], [x - 0.15, 0.82], [x - 0.15, 0.85], [x, 0.85]]), 'top', 'thin')),
        line(disc(-1.44, 0.84, W, 0.04, 'z', 12), 'thin', true),
      ],
    }),
    // Wings with a round lamp in each, a wide barred mouth between.
    ...block(turnIn(1.64, W, 2.09, 0.7, [[1.64, 0.27], [1.94, 0.3], [2.09, 0.46], [2.09, 0.74], [1.98, 0.87], [1.64, 0.9]]), {
      seam: [5], smooth: [1, 2, 3, 4],
      side: [line([[1.98, 0.76, 0.73], [1.64, 0.76, W]], 'thin')],
      edge: { 2: [
        ...both((s) => [patch(disc(2.09, 0.63, s * 0.55, 0.105, 'x', 22), 'lit'), line(disc(2.091, 0.63, s * 0.55, 0.125, 'x', 22), 'line', true), line(disc(2.091, 0.63, s * 0.55, 0.05, 'x', 12), 'thin', true)]),
        glazed([front(0.5, 0.38), front(0.5, -0.38), front(0.62, -0.41), front(0.72, -0.34), front(0.72, 0.34), front(0.62, 0.41)]),
        ...[0.545, 0.585, 0.625, 0.67].map((y) => line([front(y, 0.38), front(y, -0.38)])), line([front(0.5, 0), front(0.72, 0)], 'line'),
      ] },
    }),
    // The bonnet stands proud of the wings, with a bright strip down it.
    ...block([[0.88, 0.982, 0.56], [1.3, 0.972, 0.56], [1.96, 0.88, 0.44], [1.9, 0.98, 0.4], [1.6, 1.07, 0.42], [0.92, 1.12, 0.5]], {
      seam: [0, 1], smooth: [3, 4], edge: { 3: [line([[1.86, 0.99, 0], [1.62, 1.066, 0]])], 4: [line([[1.6, 1.071, 0], [0.94, 1.121, 0]])] },
    }),
    // A boot that rolls away, its handle, and two small lamps.
    ...block(turnIn(-1.62, W, -2.08, 0.66, [[-1.62, 0.95], [-1.72, 0.92], [-2.0, 0.76], [-2.08, 0.56], [-2.0, 0.34], [-1.62, 0.27]]), {
      seam: [5], smooth: [1, 2, 3, 4],
      edge: {
        1: [line([lid(0, 0.5), lid(1, 0.46)], 'thin'), line([lid(0, -0.5), lid(1, -0.46)], 'thin'), line([lid(0.7, 0.09), lid(0.7, -0.09)])],
        2: [...both((s) => [line(disc(-2.05, 0.65, s * 0.56, 0.055, 'x', 12), 'red', true)]), line([[-2.0, 0.76, 0.46], [-2.07, 0.58, 0.45], [-2.07, 0.58, -0.45], [-2.0, 0.76, -0.46]], 'thin'), patch([[-2.03, 0.62, -0.2], [-2.03, 0.62, 0.2], [-2.01, 0.72, 0.2], [-2.01, 0.72, -0.2]], 'lit')],
      },
    }),
    ...block(hull(z, [[-1.38, 0.982], [0.86, 0.982], [0.4, 1.44], [0.14, 1.55], [-0.34, 1.58], [-0.76, 1.55], [-1.02, 1.46]]), {
      seam: [0], smooth: [3, 4, 5, 6],
      side: [
        glazed(p([[0.7, 1.04], [0.06, 1.04], [0.06, 1.44], [0.34, 1.41]])), glazed(p([[-0.02, 1.04], [-0.72, 1.04], [-0.72, 1.44], [-0.02, 1.45]])), glazed(p([[-0.8, 1.05], [-1.2, 1.09], [-1.0, 1.36], [-0.8, 1.42]])),
        line(p([[0.5, 1.05], [0.46, 1.32]])), line(p([[0.76, 1.01], [0.34, 1.47], [-0.9, 1.49]]), 'thin'),
      ],
      edge: {
        1: [...both((s) => [glazed([glass(0.14, s * 0.02), glass(0.14, s * 0.64), glass(0.88, s * 0.54), glass(0.9, s * 0.02)])]), line([glass(0.16, 0.5), glass(0.5, 0.2)], 'thin'), line([glass(0.16, -0.14), glass(0.5, -0.44)], 'thin')],
        6: [glazed([rear(0.14, 0.4), rear(0.1, 0), rear(0.14, -0.4), rear(0.74, -0.56), rear(0.74, 0.56)])],
      },
    }),
    // Bright bumpers with their overriders; a mirror on the wing.
    ...brick(2.13, 2.2, 0.38, 0.47, -0.74, 0.74, { tone: 'top' }), ...pair(2.13, 2.23, 0.471, 0.56, 0.3, 0.36, 'top'),
    ...brick(-2.18, -2.11, 0.38, 0.47, -0.74, 0.74, { tone: 'top' }), ...pair(-2.21, -2.11, 0.471, 0.56, 0.3, 0.36, 'top'),
    ...pair(1.02, 1.08, 1.05, 1.13, 0.72, 0.84, 'side'), ...pair(1.04, 1.06, 0.98, 1.05, 0.74, 0.76, 'side'),
    ...r.tyres, ...r.wheels,
  ];
}, 4.4, 1.58);

/* ── A microvan, moving house ──────────────────────────────────────────── */

export const VAN = model(() => {
  const W = 0.72;
  const r = rolling([1.0, -1.02], 0.27, W, 0.25, 0.15);
  const z = skin(0.98, 0.71, 1.64, 0.6);
  const p = on(z);
  const b = (pts: [number, number][]): P3[] => pts.map(([x, y]) => [x, y, W]);
  const glass = across([1.6, 0.98, 0], [1.22, 1.56, 0]);
  const rear = across([-1.62, 1.54, 0], [-1.68, 0.98, 0]);
  const face0 = (y: number, zz: number): P3 => [1.72, y, zz];
  return [
    ...block(hull(() => W, [[-1.4, 0.25], [1.42, 0.25], [1.42, 0.98], [-1.4, 0.98]]), {
      seam: [1, 3],
      side: [
        ...r.wells,
        line(b([[0.62, 0.32], [0.66, 0.98]])), line(b([[-0.18, 0.32], [-0.18, 0.98]])), line(b([[-1.0, 0.66], [-1.0, 0.98]])), line(b([[-0.18, 0.92], [-1.38, 0.92]])),
        line(b([[1.42, 0.62], [-1.4, 0.62]]), 'thin'), line(b([[1.42, 0.56], [-1.4, 0.56]]), 'thin'), line(b([[0.6, 0.32], [-0.66, 0.32]]), 'thin'),
        ...[-0.02, -0.26].map((x) => patch(b([[x, 0.79], [x, 0.83], [x - 0.13, 0.83], [x - 0.13, 0.79]]), 'top', 'thin')),
      ],
    }),
    ...block(turnIn(1.42, W, 1.72, 0.62, [[1.42, 0.25], [1.62, 0.26], [1.72, 0.4], [1.72, 0.72], [1.6, 0.98], [1.42, 0.98]]), {
      seam: [5], smooth: [1, 3],
      edge: {
        2: [...both((s) => [patch([face0(0.52, s * 0.36), face0(0.52, s * 0.58), face0(0.68, s * 0.58), face0(0.68, s * 0.36)], 'lit'), line([face0(0.52, s * 0.47), face0(0.68, s * 0.47)], 'thin')]), line([face0(0.6, 0.34), face0(0.6, -0.34)]), line([face0(0.52, 0.34), face0(0.52, -0.34)], 'thin'), line([face0(0.68, 0.34), face0(0.68, -0.34)], 'thin'), patch([face0(0.41, 0.18), face0(0.41, -0.18), face0(0.49, -0.18), face0(0.49, 0.18)], 'lit')],
        3: [glazed(rect(across([1.72, 0.72, 0], [1.6, 0.98, 0]), 0.3, 0.55, -0.4, 0.4))],
      },
    }),
    ...block(turnIn(-1.4, W, -1.7, 0.66, [[-1.4, 0.98], [-1.68, 0.98], [-1.7, 0.6], [-1.64, 0.26], [-1.4, 0.25]]), {
      seam: [4], smooth: [2],
      edge: {
        1: [...both((s) => [line([[-1.69, 0.66, s * 0.58], [-1.69, 0.66, s * 0.64], [-1.682, 0.92, s * 0.64], [-1.682, 0.92, s * 0.58]], 'red', true)]), line([[-1.69, 0.8, 0.12], [-1.69, 0.8, -0.12]]), line([[-1.682, 0.97, 0.52], [-1.698, 0.64, 0.52], [-1.698, 0.64, -0.52], [-1.682, 0.97, -0.52]], 'thin')],
        2: [patch(rect(across([-1.7, 0.6, 0], [-1.64, 0.26, 0]), 0.18, 0.5, -0.2, 0.2), 'lit'), line([[-1.665, 0.4, 0.64], [-1.665, 0.4, -0.64]], 'thin')],
      },
    }),
    ...block(hull(z, [[-1.68, 0.98], [1.6, 0.98], [1.22, 1.56], [1.06, 1.64], [-1.5, 1.64], [-1.62, 1.54]]), {
      seam: [0], smooth: [3, 5],
      side: [
        glazed(p([[1.4, 1.04], [0.72, 1.04], [0.72, 1.53], [1.1, 1.53]])), glazed(p([[0.6, 1.04], [-0.14, 1.04], [-0.14, 1.53], [0.6, 1.53]])), glazed(p([[-0.24, 1.04], [-1.0, 1.04], [-1.0, 1.53], [-0.24, 1.53]])), glazed(p([[-1.1, 1.04], [-1.56, 1.04], [-1.5, 1.53], [-1.1, 1.53]])),
        line(p([[0.23, 1.04], [0.23, 1.53]])), line(p([[-0.62, 1.04], [-0.62, 1.53]])),
      ],
      edge: {
        1: [glazed([glass(0.08, 0.63), glass(0.08, -0.63), glass(0.95, -0.55), glass(0.95, 0.55)]), line([glass(0.1, 0.46), glass(0.36, 0.08)], 'thin'), line([glass(0.1, -0.06), glass(0.36, -0.44)], 'thin')],
        5: [glazed([rear(0.1, 0.52), rear(0.1, -0.52), rear(0.86, -0.6), rear(0.86, 0.6)]), line([rear(0.1, 0), rear(0.86, 0)], 'thin')],
      },
    }),
    ...pair(1.3, 1.36, 1.1, 1.24, 0.74, 0.86, 'side'),
    ...brick(1.74, 1.79, 0.29, 0.38, -0.66, 0.66, { tone: 'top' }),
    // The rack, and everything they own on it.
    ...[-1.3, -0.35, 0.6].flatMap((x) => brick(x, x + 0.05, 1.64, 1.71, -0.56, 0.56)),
    ...pair(-1.4, 0.75, 1.71, 1.74, 0.56, 0.6, 'side'), ...brick(-1.4, 0.75, 1.71, 1.74, -0.56, 0.56, { tone: 'end' }),
    ...trunk(-1.34, -0.72, 1.741, 2.03, -0.52, 0.08), ...bundle(-1.02, 1.741, 0.32, 0.18, 0.32), ...roll(-0.45, 1.745, 0.18, 0.53),
    ...valise(-0.2, 0.46, 1.741, 1.97, -0.5, 0.26), ...trunk(-0.08, 0.34, 1.971, 2.14, -0.36, 0.12), ...bundle(0.12, 1.741, 0.4, 0.12, 0.24),
    ...r.tyres, ...r.wheels,
  ];
}, 3.5, 2.14);

/* ── An auto-rickshaw ──────────────────────────────────────────────────── */

export const AUTO = model(() => {
  const W = 0.64;
  const r = rolling([-0.78], 0.21, W, 0.2, 0.12);
  const nose = (pts: [number, number][]) => turnIn(0.66, 0.58, 1.24, 0.2, pts);
  const cowl = across([1.24, 0.6, 0], [1.02, 1.02, 0]);
  const hood = across([-1.2, 1.5, 0], [-1.27, 0.94, 0]);
  const screen = across([0.86, 1.03, 0], [0.7, 1.56, 0]);
  return [
    // The tub at the back, louvred over its engine; the floor; a seat for each.
    ...block([[-1.24, 0.2, W], [-0.34, 0.2, W], [-0.34, 0.62, W], [-0.5, 0.92, W], [-1.27, 0.92, W], [-1.3, 0.6, W]], {
      smooth: [5], tone: 'top',
      side: [...r.wells, line([[-0.5, 0.86, W], [-1.28, 0.86, W]], 'thin'), line([[-1.24, 0.5, W], [-1.1, 0.56, W]], 'thin'), ...[0, 1, 2, 3].map((i) => line([[-0.5 - i * 0.05, 0.62, W], [-0.5 - i * 0.05, 0.76, W]], 'thin'))],
      edge: {
        4: [...both((s) => [line([[-1.29, 0.66, s * 0.5], [-1.29, 0.66, s * 0.59], [-1.28, 0.84, s * 0.59], [-1.28, 0.84, s * 0.5]], 'red', true)]), patch([[-1.286, 0.72, -0.17], [-1.286, 0.72, 0.17], [-1.28, 0.83, 0.17], [-1.28, 0.83, -0.17]], 'lit')],
        5: [0.28, 0.34, 0.4, 0.46, 0.52].map((y) => line([[-1.27, y, 0.42], [-1.27, y, -0.42]], 'thin')),
      },
    }),
    ...brick(-1.36, -1.31, 0.3, 0.4, -0.6, 0.6, { tone: 'end' }),
    ...brick(-0.335, 0.655, 0.24, 0.31, -0.6, 0.6),
    ...brick(-0.33, -0.12, 0.311, 0.64, -0.54, 0.54, { tone: 'end' }), ...brick(-0.62, -0.5, 0.921, 1.3, -0.54, 0.54, { tone: 'end', edge: { 1: [-0.18, 0.18].map((q) => line([[-0.5, 0.94, q], [-0.5, 1.28, q]], 'thin')) } }),
    ...brick(0.2, 0.42, 0.311, 0.66, -0.3, 0.3, { tone: 'end' }), ...brick(0.17, 0.2, 0.7, 1.0, -0.26, 0.26, { tone: 'end' }),
    // The cowl over the one front wheel, its lamp, its two side lights.
    ...block(nose([[0.66, 0.24], [0.8, 0.3], [1.2, 0.47], [1.24, 0.6], [1.02, 1.02], [0.66, 1.02]]), {
      smooth: [1, 3], tone: 'top',
      side: [line(nose([[0.7, 0.66], [1.18, 0.62]]) as P3[], 'thin'), line(nose([[0.7, 0.72], [1.16, 0.68]]) as P3[], 'thin')],
      edge: { 3: [patch(steps(0, 340, 17).map((a) => cowl(0.36 + 0.2 * Math.sin(a * DEG), 0.095 * Math.cos(a * DEG))), 'lit'), line(steps(0, 360, 18).map((a) => cowl(0.36 + 0.25 * Math.sin(a * DEG), 0.118 * Math.cos(a * DEG)))), ...both((s) => [patch(rect(cowl, 0.68, 0.8, s * 0.2, s * 0.3), 'lit')])] },
    }),
    ...block([[0.8, 1.021, 0.55], [0.86, 1.021, 0.55], [0.7, 1.56, 0.55], [0.64, 1.56, 0.55]], {
      edge: { 1: [glazed([screen(0.08, 0.5), screen(0.08, -0.5), screen(0.92, -0.5), screen(0.92, 0.5)]), line([screen(0.1, 0.1), screen(0.5, 0.34)], 'thin')], 3: [glazed([[0.785, 1.07, 0.5], [0.785, 1.07, -0.5], [0.655, 1.51, -0.5], [0.655, 1.51, 0.5]])] },
    }),
    ...pair(0.74, 0.79, 1.12, 1.24, 0.58, 0.7, 'side'),
    // A dark hood: the back with its window, the quarters, the roof, two posts.
    ...block([[-1.27, 0.921, 0.62], [-1.19, 0.921, 0.62], [-1.12, 1.5, 0.62], [-1.2, 1.5, 0.62]], { tone: 'glass', edge: { 3: [patch([hood(0.2, 0.3), hood(0.2, -0.3), hood(0.62, -0.3), hood(0.62, 0.3)], 'end'), ...both((s) => [line([hood(0, s * 0.4), hood(1, s * 0.42)], 'thin')])] } }),
    ...block([[-1.18, 0.93, 0.62], [-0.72, 0.93, 0.62], [-0.56, 1.5, 0.62], [-1.11, 1.5, 0.62]], { tone: 'glass', side: [line([[-0.8, 0.96, 0.62], [-0.66, 1.48, 0.62]], 'thin')] }, 0.58),
    ...pair(-0.02, 0.02, 0.312, 1.5, 0.56, 0.6, 'side'),
    ...prism([[0.62, 1.561], [0.6, 1.64], [0.46, 1.71], [0, 1.735], [-0.46, 1.71], [-0.6, 1.64], [-0.62, 1.561]], -1.16, 0.84, { tone: 'glass', skin: Object.fromEntries([1, 2, 3, 4].map((i) => [i, [-0.7, -0.2, 0.3].map((x) => { const s = [[0.62, 1.561], [0.6, 1.64], [0.46, 1.71], [0, 1.735], [-0.46, 1.71], [-0.6, 1.64]]; return line([[x, s[i][1], s[i][0]], [x, s[i + 1][1], s[i + 1][0]]]); })])) }),
    ...pair(-1.16, 0.62, 1.501, 1.56, 0.55, 0.62, 'glass'),
    ...r.tyres,
    ...wheels([{ hub: [0.98, 0.2, 0], r: 0.2, width: 0.1, axis: 'z', side: 1, turns: true, kind: 'road' }, { hub: [0.98, 0.2, -0.052], r: 0.2, width: 0.004, axis: 'z', side: -1, turns: true, kind: 'road' }]),
    ...r.wheels,
  ];
}, 2.62, 1.73);

/* ── The state bus ─────────────────────────────────────────────────────── */

export const BUS = model(() => {
  const W = 1.22;
  const r = rolling([3.15, -2.75], 0.5, W, 0.42, 0.3, 'lorry');
  const side = (pts: [number, number][]): P3[] => pts.map(([x, y]) => [x, y, W]);
  const box = (x0: number, x1: number, y0: number, y1: number) => side([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  const at = (x: number) => (y: number, z: number): P3 => [x, y, z];
  const [f, b] = [at(5.12), at(-5.12)];
  const bays = steps(-4.7, 3.7, 9).slice(0, 9);
  const pane = 8.4 / 9 - 0.12;
  const roof: [number, number][] = [[1.22, 2.62], [1.16, 2.8], [0.94, 2.92], [0, 2.98], [-0.94, 2.92], [-1.16, 2.8], [-1.22, 2.62]];
  return [
    ...block([[-5.0, 0.42, W], [4.9, 0.42, W], [5.12, 0.6, W], [5.12, 2.62, W], [-5.12, 2.62, W], [-5.12, 0.56, W]], {
      seam: [3], smooth: [2, 5],
      side: [
        ...r.wells,
        // Windows without glass, three bars in each.
        ...bays.flatMap((x) => [glazed(box(x, x + pane, 1.62, 2.4)), ...[1.8, 1.98, 2.16].map((y) => line(side([[x, y], [x + pane, y]]), 'thin'))]),
        glazed(box(4.0, 4.92, 1.5, 2.4)), line(side([[4.46, 1.5], [4.46, 2.4]])), line(box(3.9, 5.0, 0.72, 2.46), 'line', true),
        patch(box(-5.0, 3.78, 1.2, 1.4), 'top', 'thin'), line(side([[-5.1, 1.5], [3.8, 1.5]]), 'thin'), line(side([[-5.1, 2.5], [5.1, 2.5]]), 'thin'), line(side([[-5.1, 0.72], [5.1, 0.72]]), 'thin'),
        line(box(-1.5, 0.3, 0.48, 1.1), 'thin', true), line(box(0.5, 1.9, 0.48, 1.1), 'thin', true), line(box(-4.7, -3.5, 0.6, 1.1), 'thin', true),
        ...[-4.4, -4.2, -4.0, -3.8].map((x) => line(side([[x, 0.7], [x, 1.0]]), 'thin')),
      ],
      edge: {
        2: [
          ...both((s) => [glazed([f(1.42, s * 0.03), f(1.42, s * 1.1), f(2.3, s * 1.06), f(2.3, s * 0.03)]), patch(disc(5.121, 0.94, s * 0.9, 0.125, 'x', 20), 'lit'), line(disc(5.121, 0.94, s * 0.9, 0.16, 'x', 20), 'line', true), line([f(1.44, s * 0.3), f(1.78, s * 0.72)], 'thin')]),
          patch([f(2.36, -0.9), f(2.36, 0.9), f(2.58, 0.9), f(2.58, -0.9)], 'glass'),
          glazed([f(0.8, -0.56), f(0.8, 0.56), f(1.14, 0.56), f(1.14, -0.56)]), ...[0.88, 0.97, 1.06].map((y) => line([f(y, -0.54), f(y, 0.54)])),
          patch([f(1.2, -W), f(1.2, W), f(1.36, W), f(1.36, -W)], 'top', 'thin'),
        ],
        4: [
          glazed([b(1.62, -0.96), b(1.62, 0.1), b(2.36, 0.1), b(2.36, -0.96)]), line([b(1.62, -0.43), b(2.36, -0.43)]),
          ...both((s) => [line(disc(-5.121, 1.05, s * 1.02, 0.075, 'x', 14), 'red', true), line(disc(-5.121, 0.83, s * 1.02, 0.075, 'x', 14), 'red', true)]),
          patch([b(0.76, -0.3), b(0.76, 0.3), b(0.92, 0.3), b(0.92, -0.3)], 'lit'), line([b(0.7, -0.8), b(0.7, 0.5), b(1.44, 0.5), b(1.44, -0.8)], 'line', true),
        ],
      },
      more: (q) => {
        letter(q, 'PATHPUR EXPRESS', [5.13, 2.4, 0], [0, 0, -1], 0.19);
        letter(q, 'HORN PLEASE', [-5.13, 1.12, -0.15], [0, 0, 1], 0.2);
        for (const s of [1, -1]) letter(q, 'SCROLL STATE TRANSPORT', [-0.6, 1.235, s * (W + 0.01)], [s, 0, 0], 0.19);
      },
    }),
    ...brick(5.13, 5.26, 0.5, 0.72, -1.14, 1.14, { edge: { 1: steps(-1.05, 0.9, 7).map((z) => patch([[5.26, 0.51, z], [5.26, 0.51, z + 0.14], [5.26, 0.71, z + 0.24], [5.26, 0.71, z + 0.1]], 'lit')) } }),
    ...brick(-5.24, -5.13, 0.5, 0.66, -1.14, 1.14),
    ...pair(5.13, 5.2, 1.9, 2.36, 1.24, 1.42, 'side'), ...pair(5.13, 5.17, 2.36, 2.42, 1.1, 1.42, 'side'),
    ...prism(roof, -5.12, 5.12, { skin: Object.fromEntries([1, 2, 3, 4].map((i) => [i, [1.9, 2.7, 3.5, 4.3].map((x) => line([[x, roof[i][1], roof[i][0]], [x, roof[i + 1][1], roof[i + 1][0]]]))])) }),
    // The ladder up the back, and what went up it.
    ...[0.62, 1.0].flatMap((z) => brick(-5.32, -5.28, 0.8, 3.24, z, z + 0.04)),
    ...steps(1.0, 3.0, 6).flatMap((y) => brick(-5.31, -5.29, y, y + 0.03, 0.66, 1.0)),
    ...pair(-4.6, 1.4, 3.2, 3.24, 0.98, 1.02, 'side'), ...[-4.6, 1.36].flatMap((x) => brick(x, x + 0.04, 3.2, 3.24, -0.98, 0.98)),
    ...[-4.6, -2.6, -0.6, 1.36].flatMap((x) => pair(x, x + 0.04, 2.92, 3.2, 0.98, 1.02, 'side')),
    ...brick(-4.55, 1.35, 3.05, 3.09, -0.9, 0.9, { tone: 'end' }),
    ...trunk(-4.4, -3.5, 3.1, 3.5, -0.8, 0.1), ...bundle(-3.95, 3.1, 0.5, 0.3, 0.46), ...roll(-3.05, 3.1, 0.22, 0.75), ...valise(-2.7, -1.8, 3.1, 3.42, -0.75, 0.1), ...bundle(-2.2, 3.1, 0.5, 0.3, 0.5), ...trunk(-1.5, -0.4, 3.1, 3.46, -0.8, 0.4), ...bundle(0.4, 3.1, -0.3, 0.34, 0.44),
    ...r.tyres, ...r.wheels,
  ];
}, 10.5, 3.2);

export const CARS = [HATCH, SALOON, VAN, AUTO, BUS];

/* ── For the distance ──────────────────────────────────────────────────── */

/** Tyres seen from the side; and from in front or behind, where all there is of them is what shows under the body. */
export const discs = (xs: number[], r: number, z: number): Mark[] => xs.flatMap((x) => [glazed(disc(x, r, z, r, 'z', 10)), patch(disc(x, r, z, r * 0.55, 'z', 8), 'top', 'thin')]);
export const feet = (x: number, z: number, high: number, wide = 0.17): Mark[] => both((s) => [patch([[x, 0, s * z], [x, 0, s * (z - wide)], [x, high, s * (z - wide)], [x, high, s * z]], 'glass')]);
/** Some of a block's sides in a tone of their own: 0 for its flanks, then one more than each edge. */
export const toned = (list: Solid[], tone: Mark['fill'], which: number[]): Solid[] => {
  for (const s of list) s.faces.forEach((f, i) => { if (which.includes(Math.max(0, i - 1))) f.tone = tone!; });
  return list;
};
const all = (n: number) => Array.from({ length: n }, (_, i) => i);
/**
 * A car under ten pixels to the metre: the same outline, nose and tail drawn in,
 * a dark glasshouse raked at both ends with the roof on it, its lamps, its feet.
 */
const car = (body: Corner[], house: Corner[], o: { edge: Record<number, Mark[]>; roof: number[]; xs: number[]; r: number; more?: Solid[]; long: number; tall: number }) => model(() => {
  const n = house.length;
  const W = Math.max(...body.map((p) => p[2]));
  return [
    ...block(body, { smooth: all(body.length), side: discs(o.xs, o.r, W), edge: o.edge }),
    ...toned(block(house, { tone: 'glass', smooth: all(n).filter((i) => o.roof.includes(i) && o.roof.includes((i + n - 1) % n)) }), 'top', o.roof.map((i) => i + 1)),
    ...(o.more ?? []),
  ];
}, o.long, o.tall, true);
const lamps = (x: number, y0: number, y1: number, z0: number, z1: number, x1 = x): Mark[] => both((s) => [patch([[x, y0, s * z0], [x, y0, s * z1], [x1, y1, s * z1], [x1, y1, s * z0]], 'lit', 'thin')]);
const reds = (x: number, y0: number, y1: number, z: number, x1 = x): Mark[] => both((s) => [line([[x, y0, s * z], [x1, y1, s * z]], 'red')]);

/** The five again, in the same order, for the distance. */
export const FAR = [
  car([[-1.6, 0.24, 0.83], [1.53, 0.24, 0.83], [1.94, 0.36, 0.66], [1.84, 0.74, 0.68], [0.98, 0.935, 0.83], [-1.74, 0.975, 0.76], [-1.92, 0.62, 0.72]], [[-1.72, 0.98, 0.78], [0.98, 0.94, 0.79], [0.3, 1.41, 0.65], [0.02, 1.49, 0.62], [-1.2, 1.47, 0.62], [-1.56, 1.37, 0.66]], {
    roof: [2, 3, 4], xs: [1.2, -1.2], r: 0.3, long: 3.88, tall: 1.49,
    edge: { 2: [...lamps(1.9, 0.56, 0.72, 0.34, 0.64, 1.85), line([[1.89, 0.62, 0.3], [1.89, 0.62, -0.3]]), ...feet(1.38, 0.82, 0.24)], 5: reds(-1.76, 0.92, 0.68, 0.66, -1.88), 6: feet(-1.38, 0.82, 0.24) },
  }),
  car([[-1.7, 0.27, 0.82], [1.64, 0.27, 0.82], [2.1, 0.44, 0.7], [2.02, 0.86, 0.68], [0.86, 1.05, 0.78], [-1.38, 0.98, 0.8], [-1.9, 0.86, 0.7], [-2.08, 0.5, 0.66]], [[-1.38, 0.985, 0.76], [0.86, 1.055, 0.75], [0.4, 1.46, 0.6], [-0.3, 1.58, 0.54], [-1.02, 1.46, 0.58]], {
    roof: [2, 3], xs: [1.28, -1.24], r: 0.32, long: 4.4, tall: 1.58,
    edge: { 2: [...both((s) => [patch(disc(2.06, 0.64, s * 0.54, 0.13, 'x', 8), 'lit', 'thin')]), glazed([[2.08, 0.52, 0.36], [2.08, 0.52, -0.36], [2.05, 0.74, -0.36], [2.05, 0.74, 0.36]]), ...feet(1.46, 0.8, 0.27)], 6: reds(-1.98, 0.76, 0.62, 0.56, -2.05), 7: [line([[-2.08, 0.44, 0.66], [-2.08, 0.44, -0.66]]), ...feet(-1.42, 0.8, 0.27)] },
  }),
  car([[-1.66, 0.25, 0.72], [1.62, 0.25, 0.7], [1.73, 0.42, 0.64], [1.72, 0.74, 0.64], [1.6, 0.98, 0.71], [-1.69, 0.98, 0.7]], [[-1.69, 0.985, 0.71], [1.6, 0.985, 0.71], [1.22, 1.56, 0.61], [1.04, 1.64, 0.6], [-1.5, 1.64, 0.6], [-1.62, 1.54, 0.62]], {
    roof: [2, 3, 4], xs: [1.0, -1.02], r: 0.27, long: 3.5, tall: 2.12,
    edge: { 2: [...lamps(1.73, 0.5, 0.68, 0.34, 0.6), line([[1.73, 0.36, 0.66], [1.73, 0.36, -0.66]]), ...feet(1.16, 0.7, 0.25)], 5: [...reds(-1.69, 0.9, 0.66, 0.6), ...feet(-1.18, 0.7, 0.25)] },
    more: [
      ...block([[-1.36, 1.7, 0.52], [0.48, 1.7, 0.5], [0.46, 1.95, 0.46], [0.34, 1.97, 0.4], [0.32, 2.13, 0.34], [-0.1, 2.13, 0.34], [-0.28, 1.98, 0.46], [-0.4, 2.1, 0.5], [-0.6, 2.04, 0.5], [-0.76, 2.03, 0.48], [-1.34, 2.03, 0.48]], { tone: 'top', smooth: [2, 7, 8], side: [line([[-0.68, 1.7, 0.5], [-0.68, 2.03, 0.49]]), line([[-0.2, 1.7, 0.5], [-0.22, 2.0, 0.47]])] }),
      ...brick(-1.42, 0.76, 1.645, 1.7, -0.58, 0.58),
    ],
  }),
  model(() => [
    ...block([[-1.26, 0.2, 0.64], [-0.34, 0.2, 0.64], [-0.46, 0.92, 0.64], [-1.28, 0.92, 0.64]], { tone: 'top', side: discs([-0.78], 0.21, 0.64), edge: { 3: [...reds(-1.28, 0.84, 0.64, 0.54), line([[-1.27, 0.36, 0.6], [-1.27, 0.36, -0.6]]), ...feet(-0.88, 0.62, 0.2, 0.12)] } }),
    // Open at the side: dark, with the back of a seat in it.
    ...brick(-0.33, 0.655, 0.24, 1.5, -0.55, 0.55, { tone: 'glass', side: [patch([[0.16, 0.66, 0.55], [0.4, 0.66, 0.55], [0.4, 0.24, 0.55], [0.16, 0.24, 0.55]].reverse() as P3[], 'end')] }),
    ...block([[0.66, 0.24, 0.58], [1.16, 0.42, 0.26], [1.24, 0.6, 0.22], [1.02, 1.02, 0.36], [0.66, 1.02, 0.56]], { tone: 'top', smooth: [1, 2], side: discs([0.98], 0.2, 0.3), edge: { 2: [patch(steps(0, 320, 8).map((a) => { const u = 0.36 + 0.24 * Math.sin(a * DEG); return [lerp(1.24, 1.02, u), lerp(0.6, 1.02, u), 0.11 * Math.cos(a * DEG)] as P3; }), 'lit', 'thin')], 1: [patch([[1.2, 0, 0.06], [1.2, 0, -0.06], [1.2, 0.44, -0.06], [1.2, 0.44, 0.06]], 'glass')] } }),
    ...block([[0.7, 1.025, 0.55], [0.86, 1.025, 0.55], [0.72, 1.5, 0.55], [0.6, 1.5, 0.55]], { tone: 'glass' }),
    ...block([[-1.27, 0.925, 0.62], [-0.7, 0.925, 0.62], [-0.52, 1.5, 0.62], [-1.2, 1.5, 0.62]], { tone: 'glass', edge: { 3: [patch([[-1.25, 1.12, -0.28], [-1.25, 1.12, 0.28], [-1.215, 1.36, 0.28], [-1.215, 1.36, -0.28]], 'end')] } }),
    ...block([[-1.2, 1.505, 0.62], [0.86, 1.505, 0.62], [0.84, 1.64, 0.58], [0.3, 1.735, 0.44], [-1.16, 1.7, 0.46]], { tone: 'glass', smooth: [2, 3] }),
  ], 2.62, 1.73, true),
  model(() => {
    const W = 1.22;
    const f = (y: number, z: number): P3 => [5.12, y, z];
    const b = (y: number, z: number): P3 => [-5.12, y, z];
    const at = (pts: [number, number][]): P3[] => pts.map(([x, y]) => [x, y, W]);
    return [
      ...block([[-5.12, 0.44, W], [5.12, 0.44, W], [5.12, 2.62, W], [-5.12, 2.62, W]], {
        seam: [2],
        side: [
          ...discs([3.15, -2.75], 0.5, W), glazed(at([[-4.7, 1.62], [3.7, 1.62], [3.7, 2.4], [-4.7, 2.4]])), ...steps(-3.77, 2.77, 7).map((x) => line(at([[x, 1.62], [x, 2.4]]))),
          glazed(at([[4.0, 0.74], [4.92, 0.74], [4.92, 2.4], [4.0, 2.4]])), patch(at([[-5.0, 1.2], [3.78, 1.2], [3.78, 1.4], [-5.0, 1.4]]), 'top', 'thin'),
        ],
        edge: {
          1: [glazed([f(1.42, 1.08), f(1.42, -1.08), f(2.3, -1.06), f(2.3, 1.06)]), line([f(1.42, 0), f(2.3, 0)]), ...both((s) => [patch(disc(5.12, 0.94, s * 0.9, 0.16, 'x', 8), 'lit', 'thin')]), patch([f(0.82, 0.54), f(0.82, -0.54), f(1.12, -0.54), f(1.12, 0.54)], 'glass'), line([f(0.66, 1.14), f(0.66, -1.14)]), ...feet(3.4, 1.2, 0.44, 0.3)],
          3: [glazed([b(1.62, -0.96), b(1.62, 0.1), b(2.36, 0.1), b(2.36, -0.96)]), ...reds(-5.12, 1.12, 0.78, 1.02), line([b(1.44, -0.8), b(0.74, -0.8), b(0.74, 0.5), b(1.44, 0.5)], 'line', true), ...[0.64, 1.0].map((z) => line([b(0.8, z), b(3.0, z)])), ...feet(-3.0, 1.2, 0.44, 0.5)],
        },
      }),
      ...prism([[W, 2.625], [1.12, 2.84], [0.5, 2.97], [-0.5, 2.97], [-1.12, 2.84], [-W, 2.625]], -5.12, 5.12),
      ...block([[-4.6, 2.98, 1.0], [1.4, 2.98, 1.0], [1.4, 3.22, 1.0], [-4.6, 3.22, 1.0]], { side: steps(-3.4, 0.2, 3).map((x) => line([[x, 2.98, 1], [x, 3.22, 1]])) }),
      ...block([[-4.4, 3.225, 0.76], [0.7, 3.225, 0.7], [0.4, 3.54, 0.4], [-0.3, 3.44, 0.6], [-1.5, 3.46, 0.7], [-2.0, 3.58, 0.6], [-2.6, 3.42, 0.66], [-3.05, 3.54, 0.74], [-3.4, 3.5, 0.72], [-4.4, 3.5, 0.76]], { tone: 'top', smooth: [2, 5, 7], side: [-3.4, -2.7, -1.6, -0.35].map((x) => line([[x, 3.23, 0.72], [x, 3.46, 0.7]])) }),
    ];
  }, 10.5, 3.5, true),
];

/** Little flags on a string between two points of a thing, moving a little with it. */
export const bunting = (from: P3, to: P3, count: number, drop: number): Solid['more'] => ({ pen, v, w, opacity, k }) => {
  if (k < 12) return;
  const at = (t: number, d = 0): P3 => w.pt([lerp(from[0], to[0], t), lerp(from[1], to[1], t) - d, lerp(from[2], to[2], t)]);
  let [light, dark] = ['', ''];
  for (let i = 0; i < count; i++) {
    const d = face(v, [at(i / count), at((i + 1) / count), at((i + 0.5) / count, drop)]);
    if (i % 2) light += d; else dark += d;
  }
  pen.path(dark, 'glass', opacity);
  pen.path(light, 'lit', opacity);
  pen.path(trace(v, [at(0), at(1)]) + trace(v, steps(0, count * 2, count * 2).map((i) => at(i / (count * 2), i % 2 ? drop : 0))), 'thin', opacity);
};
