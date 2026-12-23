/* ── 8. The great station, to the board with the numbers ───────────────── */

import { fit, once, page } from '../aloft';
import { arched, beam, box, hash, lattice, lines, pane, quad, thin, turned, uprights, wire, type Dab, type On } from '../built';
import { box as flat, draw, hole, shell, stroke, type Drawn } from '../cars/shell';
import { type Ctx, type Facts, type Scene } from '../film';
import { type Item, makeRoad } from '../land';
import { card, say } from '../posters';
import { BEHIND, building, country, paint, PLAIN, small, stand, type Stand, surfaceOf, thing } from '../props';
import { block, disc, drawModel, letter, model, wheels, type Brush, type Model, type Solid } from '../solid';
import { DEG, face, lerp, part, soft, trace, type P2, type P3 } from '../stage';
import { WALKERS } from '../street';
import { shade } from './haul';
import { CABIN } from './points';
import { RAIL } from './seat';
import { BENCH, canopy, DECK, LAMP, LAMP_CLOCK, LIP, platform, signals, waiting } from './station';
import { ahead, drawBed, drawRails, nearest, NEXT, overhead, portal } from './track';

/* ── The board ─────────────────────────────────────────────────────────── */

/** What it says and what time it is there: told by the scene, frame by frame. */
const board: { facts: Facts | null; time: number } = { facts: null, time: 0 };
/** The lines over the page and under it, and how high one is, in metres. */
const [OVER, UNDER, HIGH] = [2, 3, 1.02];
/** Seconds from one time it all moves up a line to the next, flaps a second the wave goes along, and how many of them are turning. */
const [EVERY, RUNS, TURNING] = [7.5, 30, 9];
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
/** What leaves here: the project's own figures, as a board puts them. */
const services = (f: Facts): [string, string][] => [[`${f.icons}`.replace(/\B(?=(\d{3})+$)/, ','), 'ICONS'], [`${f.examples}`, 'EXAMPLES'], [`${f.tools}`, 'FREE TOOLS'], [`${f.kb}`, 'KB IN ALL'], [`${f.morphs}`, 'ICON MORPHS']];
/** A line of it, a letter to a flap. */
const lineOf = (f: Facts, i: number, n: number) => {
  const list = services(f);
  const [much, what] = list[((i % list.length) + list.length) % list.length];
  const text = `${much.padStart(5)} ${what}`;
  return (n > 26 ? `${text.padEnd(n - 8)}ON TIME` : text).padEnd(n).slice(0, n);
};
/** One line of flaps, `row` from the top: the wave gets to it a little after the one above. */
const flaps = (b: Brush, x0: number, wide: number, n: number, y: number, z: number, row: number) => {
  const { pen, v, w, opacity, k } = b;
  if (!board.facts) return;
  const cell = wide / n;
  const at = board.time / EVERY - row * 0.07;
  const turn = Math.floor(at);
  const front = (at - turn) * EVERY * RUNS;
  const [was, now] = [lineOf(board.facts, row + turn - 1, n), lineOf(board.facts, row + turn, n)];
  const beat = Math.floor(board.time * 13);
  let [text, falling] = ['', ''];
  for (let i = 0; i < n; i++) {
    const d = front - i;
    if (d < 0 || d >= TURNING) { text += (d < 0 ? was : now)[i]; continue; }
    text += LETTERS[Math.floor(hash(beat + i * 7.3 + row * 31) * LETTERS.length)];
    if (cell * k < 5) continue;
    // Its upper half comes down over the lower one.
    const a = Math.PI * ((board.time * 13 + hash(i + row)) % 1);
    const [h, off] = [HIGH * 0.44 * Math.cos(a), HIGH * 0.44 * Math.sin(a)];
    const [l, r] = [x0 + i * cell + 0.03, x0 + (i + 1) * cell - 0.03];
    falling += face(v, ([[l, y, z], [r, y, z], [r, y + h, z + off], [l, y + h, z + off]] as P3[]).map(w.pt));
  }
  // Word by word, each at its own flap: blanks in a row are not kept by whoever sets the type.
  for (const m of text.matchAll(/\S+(?: \S+)*/g)) say(b, m[0], [x0 + m.index * cell, y - cell * 0.6, z + 0.01], cell / 0.6, 'mono', { anchor: 'start' });
  pen.path(falling, 'top', opacity);
};
/** The time it is where you are, on a dial of its own. */
const hours = ({ pen, v, w, opacity, k }: Brush, x: number, y: number, z: number, r: number) => {
  const at = (a: number, q: number): P3 => w.pt([x + Math.sin(a * DEG) * r * q, y + Math.cos(a * DEG) * r * q, z]);
  const ring = Array.from({ length: 24 }, (_, i) => at(i * 15, 1));
  pen.path(face(v, ring), 'page', opacity);
  pen.path(trace(v, ring, true), 'line', opacity);
  if (r * k < 9) return;
  const d = new Date();
  const m = d.getMinutes() + d.getSeconds() / 60;
  pen.path(Array.from({ length: 12 }, (_, i) => trace(v, [at(i * 30, i % 3 ? 0.86 : 0.76), at(i * 30, 0.95)])).join('') + trace(v, [at(0, 0), at(d.getHours() * 30 + m / 2, 0.52)]) + trace(v, [at(0, 0), at(m * 6, 0.8)]), 'detail', opacity);
  pen.path(trace(v, [at(d.getSeconds() * 6 + 180, 0.16), at(d.getSeconds() * 6, 0.86)]), 'red', opacity);
};
/**
 * The departures, over all the platforms at once: two masts and a girder, and
 * from that a board as wide as three tracks, with the page in the middle of it
 * and lines of flaps over and under that.
 */
const flapBoard = once((shape) => {
  const upright = shape < 1;
  const { wide, high } = fit(19, shape, upright ? 15 : 9.4);
  const n = Math.max(18, Math.min(34, Math.round(wide / 0.58)));
  const low = 8.75;
  const [half, y0] = [wide / 2, low + 0.4 + UNDER * HIGH + 0.2];
  const s = { x: 0, y: y0 + high / 2, z: 0.02, wide, high };
  const head = y0 + high + 0.2 + OVER * HIGH;
  const top = head + 1.55;
  const leg = Math.min(8.9, half - 0.6);
  const rows = [...Array.from({ length: OVER }, (_, i) => head - (i + 0.5) * HIGH), ...Array.from({ length: UNDER }, (_, i) => y0 - 0.2 - (i + 0.5) * HIGH)];
  const arms = upright ? [0] : [-0.36, -0.12, 0.12, 0.36];
  return {
    face: s,
    model: model(() => [
      ...[-leg, leg].flatMap((x) => [...box(x - 0.95, x + 0.95, 0, DECK + 0.45, -2.6, -0.7, { tone: 'end' }), ...lattice(x, -1.65, 0.62, DECK + 0.45, top + 1.5, 12, 0.14)]),
      // The girder it hangs from.
      ...wire(-half - 0.6, half + 0.6, top + 0.3, top + 1.5, -1.66, -1.64, [
        ['line', [[[-half - 0.6, top + 0.3, -1.65], [half + 0.6, top + 0.3, -1.65]], [[-half - 0.6, top + 1.5, -1.65], [half + 0.6, top + 1.5, -1.65]]]],
        ['detail', Array.from({ length: 16 }, (_, i): P3[] => [[lerp(-half - 0.6, half + 0.6, i / 16), i % 2 ? top + 1.5 : top + 0.3, -1.65], [lerp(-half - 0.6, half + 0.6, (i + 1) / 16), i % 2 ? top + 0.3 : top + 1.5, -1.65]])],
      ], 3),
      ...box(-half - 0.45, half + 0.45, low, top, -0.62, 0, {
        front: [...rows.map((y): Dab => ({ pts: quad((u, h) => [u, h, 0], -half, half, y - HIGH * 0.46, y + HIGH * 0.46), fill: 'glass', ink: 'thin', close: true })), thin([-half, head + 0.06, 0], [half, head + 0.06, 0])],
        back: [...lines((u, y) => [-u, y, -0.62], -half, half, low, top, 6), ...uprights((u, y) => [-u, y, -0.62], -half, half, low, top, 8)],
        more: (b) => {
          if (b.eye[2] <= 0.02) return;
          const { pen, v, w, k, opacity } = b;
          say(b, 'DEPARTURES', [-half + 0.1, head + 0.5, 0.02], Math.min(1.1, wide * 0.09), 'word', { anchor: 'start' });
          hours(b, half - 0.62, head + 0.84, 0.03, 0.56);
          rows.forEach((y, i) => flaps(b, -half, wide, n, y, 0.03, i));
          if ((wide / n) * k > 7) {
            const at = (u: number, y: number) => w.pt([u, y, 0.03]);
            pen.path(rows.map((y) => trace(v, [at(-half, y), at(half, y)]) + Array.from({ length: n - 1 }, (_, i) => { const x = lerp(-half, half, (i + 1) / n); return trace(v, [at(x, y - HIGH * 0.46), at(x, y + HIGH * 0.46)]); }).join('')).join(''), 'thin', opacity * 0.8 * part((wide / n) * k, 7, 12));
          }
          page(s, card(s, 'On time', 'and counted live'))(b);
        },
      }),
      // Lamps on arms, over the front of it.
      ...wire(-half, half, top, top + 0.7, -0.2, 1.3, [['detail', arms.map((q): P3[] => [[q * wide, top, -0.2], [q * wide, top + 0.62, 0.4], [q * wide, top + 0.5, 1.1]])]]),
      ...arms.flatMap((q) => box(q * wide - 0.42, q * wide + 0.42, top + 0.32, top + 0.5, 0.95, 1.3, { under: [{ pts: quad((u, y) => [q * wide + u, top + 0.32, y], -0.36, 0.36, 1.0, 1.25), fill: 'lit' }] })),
    ], wide + 1, top + 1.6),
  };
});

/* ── What stands there ─────────────────────────────────────────────────── */

/** A coach of the slow train at the next platform: bars before every window, its doors open. What it runs on is behind the platform. */
export const SLOW = model(() => {
  const marks: Drawn[] = [
    ...Array.from({ length: 9 }, (_, i) => -7.6 + i * 1.9).flatMap((x) => [hole('side', flat(x - 0.52, x + 0.52, 1.98, 2.78)), ...[2.25, 2.51].map((y) => stroke('side', [[x - 0.52, y], [x + 0.52, y]], { ink: 'thin' }))]),
    ...[-9.9, 9.9].map((x) => hole('side', flat(x - 0.45, x + 0.45, 1.1, 2.95))),
    stroke('side', [[-11, 1.72], [11, 1.72]]),
  ];
  const ring: P2[] = [[1.0, 1.62], [3.3, 1.62], [3.72, 1.34], [3.98, 0.7]];
  return draw(shell({ at: [[-11, ...ring], [11, ...ring]] }), marks);
}, 22, 4);
/** A roof of a platform from far off, or from over it: its slopes, and what holds it up in one go. */
const roof = (long: number, deep: number, high = 4.6): Model => model(() => {
  const n = Math.round(long / 8);
  const [x0, x1, h, up, low] = [-long / 2, long / 2, deep / 2, high + 0.66, high];
  const ribs = Array.from({ length: Math.round(long / 2.4) - 1 }, (_, i) => lerp(x0, x1, (i + 1) / Math.round(long / 2.4)));
  return [
    ...wire(x0, x1, 0, high, -0.02, 0.02, [['line', Array.from({ length: n }, (_, i): P3[] => { const x = x0 + ((i + 0.5) * long) / n; return [[x, 0, 0], [x, high, 0]]; })], ['detail', Array.from({ length: n }, (_, i): P3[] => { const x = x0 + ((i + 0.5) * long) / n; return [[x, high, -h * 0.66], [x, high - 1.1, 0], [x, high, h * 0.66]]; })]], 2),
    ...[1, -1].flatMap((s) => block(([[0, low, 0], [h, up, 0], [h, up + 0.1, 0], [0, low + 0.1, 0]] as P3[]).map(([z, y]): P3 => [z, y, long / 2]), {}).map((q) => laidOut(q, s, ribs, h, low, up))),
  ];
}, long, high + 0.8);
/** A slope made across the line, turned along it, with its ribs. */
function laidOut(s: Solid, way: number, ribs: number[], h: number, low: number, up: number): Solid {
  const f = ([x, y, z]: P3): P3 => [z, y, way * x];
  return { ...s, faces: s.faces.map((q) => {
    const top = q.n[1] > 0.5;
    const pts = q.pts.map(f);
    return { ...q, n: f(q.n), pts: way > 0 ? pts.reverse() : pts, strokes: [...q.strokes.map((t) => ({ ...t, pts: t.pts.map(f), edge: undefined })), ...(top ? ribs.map((x) => ({ pts: [[x, low + 0.1, 0], [x, up + 0.1, way * h]] as P3[], ink: 'thin' as const })) : [])] };
  }) };
}
/** A footbridge from one side to the other, with a roof of tin, boards as high as your hands, and a stair tower at either end. */
const [WALK, FROM, TO] = [8.1, -21.4, 18.4];
const BRIDGE = model(() => {
  const n = 10;
  const at = (i: number) => lerp(FROM, TO, i / n);
  const side = (x: number): Solid[] => {
    const out = x + (x < 0 ? -0.06 : 0.06);
    return [
      ...box(x - 0.06, x + 0.06, WALK, WALK + 1.08, FROM, TO, { [x < 0 ? 'left' : 'right']: Array.from({ length: n * 3 - 1 }, (_, i) => { const z = lerp(FROM, TO, (i + 1) / (n * 3)); return thin([out, WALK, z], [out, WALK + 1.08, z]); }) }),
      ...wire(x - 0.02, x + 0.02, WALK + 1.08, WALK + 2.7, FROM, TO, [['detail', Array.from({ length: n + 1 }, (_, i): P3[] => [[x, WALK + 1.08, at(i)], [x, WALK + 2.7, at(i)]])], ['thin', Array.from({ length: n }, (_, i): P3[] => [[x, i % 2 ? WALK + 2.7 : WALK + 1.08, at(i)], [x, i % 2 ? WALK + 1.08 : WALK + 2.7, at(i + 1)]])]], 4),
    ];
  };
  const ribs = (way: number) => Array.from({ length: 19 }, (_, i) => { const z = lerp(FROM, TO, (i + 1) / 20); return thin([way * 2.2, WALK + 2.66, z], [0, WALK + 3.5, z]); });
  return [
    ...box(-1.75, 1.75, WALK - 0.42, WALK, FROM, TO), ...side(-1.7), ...side(1.7),
    ...gable(ribs),
    ...[-14.8, 14.6].flatMap((z) => lattice(0, z, 0.9, 0, WALK - 0.42, 4, 0.16)),
    ...[FROM - 1.9, TO + 1.9].flatMap((z) => box(-2.3, 2.3, 0, WALK + 3.7, z - 1.9, z + 1.9, { walls: (u, h) => [pane(u, -h * 0.5, h * 0.5, 2.6, 4.4), pane(u, -h * 0.5, h * 0.5, 6, 7.8), ...lines(u, -h, h, WALK + 2.7, WALK + 3.7, 2)] })),
  ];
}, 44, WALK + 3.7);
function gable(ribs: (way: number) => Dab[]): Solid[] {
  const [a, b]: P3[][] = [[[2.2, WALK + 2.66, FROM], [0, WALK + 3.5, FROM], [0, WALK + 3.5, TO], [2.2, WALK + 2.66, TO]], [[-2.2, WALK + 2.66, FROM], [0, WALK + 3.5, FROM], [0, WALK + 3.5, TO], [-2.2, WALK + 2.66, TO]]];
  const [s] = box(-2.2, 2.2, WALK + 2.66, WALK + 3.5, FROM, TO);
  const l = Math.hypot(0.84, 2.2);
  const make = (pts: P3[], n: P3, dabs: Dab[], tone: 'top' | 'side' | 'end') => ({ pts, n, d: n[0] * pts[0][0] + n[1] * pts[0][1] + n[2] * pts[0][2], tone, strokes: [{ pts: [...pts, pts[0]], ink: 'line' as const }, ...dabs.map((d) => ({ pts: d.pts, ink: 'thin' as const }))], fills: [] });
  return [{ ...s, faces: [
    make([...a].reverse(), [0.84 / l, 2.2 / l, 0], ribs(1), 'top'), make(b, [-0.84 / l, 2.2 / l, 0], ribs(-1), 'top'),
    make([[-2.2, WALK + 2.66, FROM], [2.2, WALK + 2.66, FROM], [2.2, WALK + 2.66, TO], [-2.2, WALK + 2.66, TO]], [0, -1, 0], [], 'end'),
    make([[-2.2, WALK + 2.66, TO], [2.2, WALK + 2.66, TO], [0, WALK + 3.5, TO]], [0, 0, 1], [], 'side'), make([[2.2, WALK + 2.66, FROM], [-2.2, WALK + 2.66, FROM], [0, WALK + 3.5, FROM]], [0, 0, -1], [], 'side'),
  ] }];
}
/** Its stairs, down to a platform against the way the line goes. */
const [RUN, WIDE] = [13.6, 1.25];
const STAIRS = model(() => {
  const high = WALK - DECK;
  const at = (q: number, y = 0): P3 => [-RUN * (1 - q), DECK + high * q + y, WIDE];
  const treads = Array.from({ length: 17 }, (_, i) => { const q = (i + 1) / 18; return { pts: [at(q, -0.5), at(q, 0)], ink: 'thin' as const }; });
  const railing = (z: number): Solid[] => wire(-RUN, 0, DECK, WALK + 1.1, z - 0.02, z + 0.02, [['detail', [[[-RUN, DECK, z], [-RUN, DECK + 1.05, z], [0, WALK + 1.05, z]], ...Array.from({ length: 8 }, (_, i): P3[] => { const q = (i + 1) / 9; return [[-RUN * (1 - q), DECK + high * q, z], [-RUN * (1 - q), DECK + high * q + 1.05, z]]; })]], ['thin', [[[-RUN, DECK + 0.55, z], [0, WALK + 0.55, z]]]]], 5);
  return [
    ...block([[-RUN, DECK, WIDE], [-RUN + 1.1, DECK, WIDE], [0, WALK - 0.55, WIDE], [0, WALK, WIDE]], { side: treads, edge: { 3: Array.from({ length: 17 }, (_, i) => { const q = (i + 1) / 18; return { pts: [[-RUN * q, WALK - high * q, -WIDE], [-RUN * q, WALK - high * q, WIDE]] as P3[], ink: 'thin' as const }; }) } }),
    ...railing(WIDE - 0.05), ...railing(0.05 - WIDE),
    ...box(-6.4, -6.1, DECK, WALK - high * 0.46 - 0.5, -0.9, 0.9),
  ];
}, RUN, WALK + 1.1);
/** What a porter has on his head, and the arm that holds it there: to go with one of those who walk by. */
const LOAD = model(() => [
  ...box(-0.24, 0.26, 1.79, 2.02, -0.4, 0.4, { left: lines((u, y) => [-0.24, y, u], -0.4, 0.4, 1.79, 2.02, 2), front: [thin([-0.1, 1.79, 0.4], [-0.1, 2.02, 0.4]), thin([0.12, 1.79, 0.4], [0.12, 2.02, 0.4])], back: [thin([-0.1, 1.79, -0.4], [-0.1, 2.02, -0.4]), thin([0.12, 1.79, -0.4], [0.12, 2.02, -0.4])] }),
  ...box(-0.18, 0.2, 2.02, 2.2, -0.3, 0.28, { tone: 'lit' }),
  ...beam([0.02, 1.38, 0.22], [0.1, 1.56, 0.38], 0.075), ...beam([0.1, 1.56, 0.38], [0.06, 1.84, 0.4], 0.06),
], 0.8, 2.2);
const LOAD_FAR = model(() => box(-0.24, 0.26, 1.79, 2.16, -0.38, 0.38, { tone: 'lit' }), 0.8, 2.2);
/** A hand cart with trunks and sacks on it. */
export const TROLLEY = model(() => [
  ...box(-1.15, 1.15, 0.42, 0.52, -0.55, 0.55, { top: lines((u, y) => [u, 0.52, y], -1.15, 1.15, -0.55, 0.55, 4) }),
  ...wheels([-0.8, 0.8].flatMap((x) => [1, -1].map((s) => ({ hub: [x, 0.2, s * 0.44] as P3, r: 0.2, width: 0.07, axis: 'z' as const, side: s as 1 | -1, turns: false, kind: 'rail' as const })))),
  ...wire(1.15, 1.62, 0.5, 1.05, -0.42, 0.42, [['line', [[[1.15, 0.5, -0.4], [1.6, 1.02, -0.4], [1.6, 1.02, 0.4], [1.15, 0.5, 0.4]]]]]),
  ...box(-1.05, -0.15, 0.52, 0.98, -0.46, 0.4, { front: [thin([-0.8, 0.52, 0.4], [-0.8, 0.98, 0.4]), thin([-0.4, 0.52, 0.4], [-0.4, 0.98, 0.4])], back: [thin([-0.8, 0.52, -0.46], [-0.8, 0.98, -0.46]), thin([-0.4, 0.52, -0.46], [-0.4, 0.98, -0.46])] }),
  ...box(-0.95, -0.3, 0.98, 1.28, -0.36, 0.3, { tone: 'lit' }),
  ...box(-0.05, 0.98, 0.52, 0.8, -0.44, 0.44), ...box(0.06, 0.86, 0.8, 1.06, -0.36, 0.38, { tone: 'top' }),
], 2.8, 1.3);
/** Small things from far off: a lamp on its post, with its clock or without; a bench. */
const lampFar = (hour: boolean) => model(() => [
  ...wire(-0.05, 0.05, 0, 4.6, -1.1, 1.1, [['line', [[[0, 0, 0], [0, 4.2, 0]]]], ['detail', [[[0, 4.5, -0.95], [0, 4.45, -0.4], [0, 4.2, 0], [0, 4.45, 0.4], [0, 4.5, 0.95]], ...(hour ? [disc(0, 2.93, 0.53, 0.42, 'x', 8).concat([[0, 2.93, 0.95]])] : [])]]], 3),
], 1, 4.6);
const [POST, POST_CLOCK] = [lampFar(false), lampFar(true)];
const SEAT = model(() => box(-1, 1, 0.38, 0.5, -0.2, 0.26, { tone: 'top' }), 2, 0.9);
/** Tea on the platform: a counter all round, a roof on four posts, glasses and jars, and the kettle. Read from its -z, where whoever sells it is not. */
export const KIOSK = model(() => {
  const at: On = (u, y) => [-u, y, -0.8];
  const word = (b: Brush, z: number, way: number) => { if (b.eye[2] * way > 0) letter(b, 'चाय', [0, 2.62, z], [way, 0, 0], 0.4); };
  return [
    ...box(-1.3, 1.3, 0, 0.94, -0.8, 0.8, { back: [pane(at, -1.18, 1.18, 0.12, 0.8, 'end', 'thin'), ...uprights(at, -1.18, 1.18, 0.12, 0.8, 5)] }),
    ...box(-1.42, 1.42, 0.94, 1.0, -0.94, 0.94, { tone: 'top' }),
    ...[-1.22, 1.22].flatMap((x) => [-0.72, 0.72].flatMap((z) => box(x - 0.035, x + 0.035, 1.0, 2.36, z - 0.035, z + 0.035))),
    ...box(-1.62, 1.62, 2.36, 2.46, -1.2, 1.2, { back: [...uprights((u, y) => [-u, y, -1.2], -1.62, 1.62, 2.36, 2.46, 12)] }),
    ...box(-1.0, 1.0, 2.46, 3.02, -0.05, 0.05, { tone: 'end', more: (b) => { word(b, -0.06, -1); word(b, 0.06, 1); } }),
    // What is on the counter: biscuits, the stove with the kettle, a tray of glasses.
    ...[0.32, 0.62, 0.92].flatMap((x) => turned(x, -0.45, [[0.11, 1.0], [0.11, 1.26], [0.07, 1.3], [0.07, 1.36]], { n: 7, rings: [1, 3], tone: 'lit' })),
    ...box(-1.12, -0.62, 1.0, 1.1, -0.68, -0.24, { tone: 'glass' }),
    ...turned(-0.87, -0.46, [[0.17, 1.1], [0.2, 1.2], [0.16, 1.36], [0.07, 1.42], [0.03, 1.48]], { n: 9, rings: [2, 3], tone: 'lit' }),
    ...box(-0.46, 0.1, 1.0, 1.1, -0.7, -0.4, { back: uprights((u, y) => [-u - 0.18, y, -0.7], -0.28, 0.28, 1.0, 1.1, 7), tone: 'glass' }),
  ];
}, 3.2, 3);

/** The front of the station itself: arcades on two floors, a clock in the gable, and a dome on each corner. */
const HOUSE = model(() => {
  const wall = (n: number) => (at: On, h: number, side: number): Dab[] => (side === 0 ? [
    ...Array.from({ length: n }, (_, i) => lerp(-h, h, (i + 0.5) / n)).flatMap((u) => [arched(at, u, 0.2, 2.6, 5, 'glass', 1.35), arched(at, u, 6.5, 1.8, 3.4, 'glass', 1.35)]),
    pane(at, -h, h, 5.7, 6.0, 'end', 'thin'),
  ] : []);
  const dome = (x: number, y: number, r: number): Solid[] => turned(x, 0, [[r, y], [r, y + 1.4], [r * 1.12, y + 1.5], [r * 1.12, y + 1.75], [r * 1.02, y + 2.5], [r * 0.72, y + 3.7], [r * 0.24, y + 4.6], [0.06, y + 5.6], [0, y + 6.4]], { n: 10, rings: [0, 2, 3] });
  return [
    ...[-1, 1].flatMap((s) => box(s > 0 ? 8 : -34, s > 0 ? 34 : -8, 0, 11.4, -5, 5, { walls: wall(6) })),
    ...box(-8, 8, 0, 16, -6, 6.4, { front: [arched((u, y) => [u, y, 6.4], 0, 0.2, 9, 9.6, 'glass', 1.3), ...[-6.4, 6.4].flatMap((u) => [arched((x, y) => [x, y, 6.4], u, 1, 1.5, 3.4, 'glass', 1.35), arched((x, y) => [x, y, 6.4], u, 6.6, 1.5, 3, 'glass', 1.35)]), { pts: disc(0, 12.9, 6.4, 1.5, 'z', 20), fill: 'glass', ink: 'line', close: true }, thin([0, 12.9, 6.41], [0, 14.1, 6.41]), thin([0, 12.9, 6.41], [0.8, 12.5, 6.41])] }),
    ...[-34, 34].flatMap((x) => [...box(x - 3.4, x + 3.4, 0, 15, -4, 6, { front: [arched((u, y) => [x + u, y, 6], 0, 1, 2.8, 6, 'glass', 1.35), arched((u, y) => [x + u, y, 6], 0, 9, 2.4, 4.4, 'glass', 1.35)] }), ...dome(x, 15, 2.9)]),
    ...dome(0, 16, 5.2),
  ];
}, 76, 28);

/* ── Who is there ──────────────────────────────────────────────────────── */

const walker = (c: Ctx, i: number, at: P3) => (small(c, at, 13) && PLAIN.get(WALKERS[i])) || WALKERS[i];
/** Porters, all the way along a platform and back at its other end: one every so many metres, the cases on their heads. */
const porters = (c: Ctx, o: { from: number; until: number; every: number; z: number; way: 1 | -1; seed: number; far?: number }): Item[] => {
  const { pen, v, road, s, t } = c;
  const long = o.until - o.from;
  const mid = nearest(road, v.eye, s);
  return Array.from({ length: Math.floor(long / o.every) }, (_, i): Item[] => {
    const d = o.from + ((((i + hash(i + o.seed) * 0.6) * o.every + o.way * t * 1.2) % long) + long) % long;
    if (Math.abs(d - mid) > (o.far ?? 60)) return [];
    const at = road.side(d, o.z + (hash(i * 3 + o.seed) - 0.5) * 1.6, DECK);
    const pose = { at, heading: road.at(d).h + (o.way < 0 ? 180 : 0) };
    const far = small(c, at, 13);
    return [{ depth: v.turn(at)[2], p: at, draw: () => { drawModel(pen, v, walker(c, 1, at), pose); drawModel(pen, v, far ? LOAD_FAR : LOAD, pose); } }];
  }).flat();
};
/** Pigeons on a platform, until the train is as good as on them: then up, round, and away over the roofs. */
const flock = (c: Ctx, from: number, z: number, seed: number) => {
  const { pen, v, road, s, t } = c;
  const gone = (s + 9 - from) / 74;
  if (gone < -1.4 || gone >= 1) return;
  let [birds, near, far] = ['', '', ''];
  const f = (n: number) => n.toFixed(1);
  for (let i = 0; i < 26; i++) {
    const [a, b, e] = [hash(i * 3.1 + seed), hash(i * 5.7 + seed), hash(i * 9.3 + seed)];
    const go = soft(part(gone, a * 0.2, 0.5 + a * 0.5));
    if (go >= 1) continue;
    const turn = go * (1.6 + b * 1.2);
    const q = v.turn(road.side(from + (a - 0.5) * 24 + go * 40 + 7 * Math.sin(turn), z - b * 3.4 - 9 * go * (0.5 + e) + 5 * (Math.cos(turn) - 1), DECK + go * (13 + 13 * e)));
    if (q[2] > v.near) continue;
    const [x, y, k] = v.flat(q);
    const [w, way] = [0.17 * k, e > 0.5 ? 1 : -1];
    if (w < 0.8) continue;
    // Going up, it leans back.
    const lean = go > 0 ? 0.62 - 0.5 * go : 0;
    const [cs, sn] = [Math.cos(lean) * w, Math.sin(lean) * w];
    const at = (u: number, h: number) => `${f(x + way * (u * cs - h * sn))} ${f(y - u * sn - h * cs)}`;
    if (go <= 0) { birds += `M${at(-1.25, 0.1)}Q${at(-0.2, 1)} ${at(0.55, 0.85)}L${at(0.72, 1.3)}Q${at(1.05, 1.5)} ${at(1.02, 1.15)}Q${at(0.9, 0.1)} ${at(0.1, 0.05)}Z`; continue; }
    // Its wings are up and down, swept back, and as long as it is.
    const flap = Math.sin(t * 19 + i * 2.4);
    const up = flap * (flap > 0 ? 1 : 0.75);
    birds += `M${at(-1.35, -0.14)}L${at(-1.3, 0.14)}Q${at(-0.4, 0.24)} ${at(0.35, 0.42)}Q${at(0.62, 0.66)} ${at(0.88, 0.48)}L${at(1.12, 0.34)}L${at(0.86, 0.26)}Q${at(0.55, -0.26)} ${at(-0.1, -0.22)}Q${at(-0.8, -0.12)} ${at(-1.35, -0.14)}Z`;
    far += `M${at(0.56, 0.34)}Q${at(0.86, 0.3 + up * 1.1)} ${at(0.22, 0.3 + up * 1.75)}Q${at(0.02, 0.26 + up * 0.8)} ${at(0.05, 0.2)}Z`;
    near += `M${at(0.42, 0.28)}Q${at(0.5, 0.26 + up * 1.2)} ${at(-0.5, 0.24 + up * 1.9)}Q${at(-0.5, 0.2 + up * 0.9)} ${at(-0.38, 0.14)}Z`;
  }
  pen.path(far, 'top-line', 1);
  pen.path(birds, 'lit', 1);
  pen.path(near, 'lit-line', 1);
};

/* ── The scene ─────────────────────────────────────────────────────────── */

/** How deep a platform is; the middle of one; and the tracks beyond them. */
const DEEP = 8.4;
const [MID, SIDE] = [LIP + DEEP / 2, 2 * LIP + DEEP];
const [START, STOPS] = [66, 420];
/** Where the footbridge is, and the board. */
const [CROSS, HANGS] = [214, 289.2];
export const FLAPS: Stand = { what: flapBoard, s: HANGS, z: 0, turn: 90 };
const CABIN_2: Stand = { ...CABIN, s: -34, z: -26, turn: 70 };
const PORTAL = portal(-20.2, 21.6, [-SIDE - NEXT, -SIDE, 0, SIDE]);
const [ROOF, ROOF_FAR] = [canopy(24, 7), roof(24, 7)];
/** Everything of one layer goes under all of the next: a platform before whoever is on it, and what is behind it before that. */
const under = (n: number, items: Item[]): Item[] => items.map((i) => ({ ...i, depth: i.depth - n * 1e4 }));
const ROAD = makeRoad(470);
export const CONCOURSE: Scene = {
  id: 'toll', lane: () => 0, run: [[0, -14], [0.24, 46], [0.5, 128], [0.62, 178], [0.76, 268], [1, 420]],
  road: ROAD,
  stops: [[0.5, 'The great station', 128], [1, 'The departures', 289]],
  keys: [
    { q: 0.1, at: [8, 3, -5], yaw: 98, pitch: 7, dist: 42, size: 32, cx: 0.5, cy: 0.62 },
    { q: 0.23, at: [5, 2.4, -2], yaw: 112, pitch: 4.6, dist: 34, size: 35, cx: 0.5, cy: 0.62 },
    { q: 0.42, at: [-1, 2.1, -1.6], yaw: 160, pitch: 4.5, dist: 17, size: 56, cx: 0.52, cy: 0.56 },
    { q: 0.55, at: [-16, 2.1, -1.6], yaw: 163, pitch: 4.5, dist: 17, size: 56, cx: 0.5, cy: 0.56 },
    { q: 0.71, pin: ROAD.side(204, 0, 5), yaw: 96, pitch: 10.6, dist: 58, size: 24.5, cx: 0.5, cy: 0.62 },
    { q: 0.86, pin: ROAD.side(HANGS, 0, 13.4), yaw: 90, pitch: 4.4, dist: 62, size: 22, cx: 0.5, cy: 0.5 },
  ],
  from: (r) => surfaceOf(CONCOURSE.road, CABIN_2, r.shape),
  to: (r) => surfaceOf(CONCOURSE.road, FLAPS, r.shape),
  draw: (c) => {
    const { pen, v, road, s, t } = c;
    // It gets busier as you come nearer: the page's own way moves it on too.
    // Not as one pair: the build puts the values `board` starts with where its names are, and does not load.
    board.facts = c.facts;
    board.time = t + part(c.q, 0.62, 1) * 14;
    country(c, { seed: 28, fields: false, ridges: 0.7 });
    // Four tracks: two that nobody is on, ours, and the one of the slow train.
    drawBed(pen, v, road, s, -SIDE - NEXT, -SIDE);
    for (const z of [-SIDE - NEXT, -SIDE]) drawRails(pen, v, road, s, { z });
    drawBed(pen, v, road, s, SIDE, SIDE);
    drawRails(pen, v, road, s, { z: SIDE, smooth: true });
    drawBed(pen, v, road, s);
    drawRails(pen, v, road, s, ahead(c));
    shade(c);
    const on = (m: Model, d: number, z: number, turn = 0, y = DECK) => thing(c, m, d, z, turn, { at: road.side(d, z, y) });
    const there = (d: number, z: number, y: number, i: number, turn: number) => { const at = road.side(d, z, y); return thing(c, walker(c, i, at), d, z, turn, { at }); };
    const cover = (d: number, z: number) => on(small(c, road.side(d, z, DECK + 4), 24) || v.eye[1] > DECK + 6 ? ROOF_FAR : ROOF, d, z);
    const lamp = (d: number, z: number, hour: boolean) => on(small(c, road.side(d, z, DECK + 3), 22) ? (hour ? POST_CLOCK : POST) : hour ? LAMP_CLOCK : LAMP, d, z);
    const bench = (d: number, z: number) => on(small(c, road.side(d, z, DECK), 22) ? SEAT : BENCH, d, z, 180);
    // What crosses the line is over the train, wherever it has its feet.
    const over = (i: Item, d: number, y: number): Item => ({ ...i, p: road.side(d, 0, y) });
    paint(c, [
      over(stand(c, FLAPS, 'to'), HANGS, 12),
      // Right of the line, from the far side on.
      ...under(6, [thing(c, HOUSE, 176, SIDE + 18, 180), ...[96, 168, 262, 330, 420, 500].map((d, i) => building(c, BEHIND[(i * 2) % BEHIND.length], d, 62 + (i % 2) * 14, 180, 40)), ...[60, 140, 235, 330, 410, 490].map((d, i) => building(c, BEHIND[(i * 3 + 1) % BEHIND.length], d, -64 - (i % 2) * 16, 0, 40))]),
      ...under(5, [platform(c, { from: START - 20, until: STOPS, z: SIDE + LIP, deep: 9 })]),
      ...under(4, Array.from({ length: 7 }, (_, i) => on(SLOW, 246 - i * 23, SIDE, 0, RAIL))),
      ...under(3, [platform(c, { from: START, until: STOPS, z: LIP, deep: DEEP })]),
      ...[100, 124, 148, 172].map((d) => cover(d, MID)), ...[254, 316, 340].map((d) => cover(d, MID)),
      ...waiting(c, { from: START + 12, until: STOPS - 12, z: 3.5, deep: 5, seed: 9, every: 4.4, far: 60, clear: [[196, 213]] }),
      ...[143, 226].map((d) => lamp(d, MID + 3, false)),
      // Left of it.
      ...under(2, [platform(c, { from: START, until: STOPS, z: -LIP, deep: -DEEP })]),
      ...[100, 124, 148, 172].map((d) => cover(d, -MID)), ...[254, 316, 340].map((d) => cover(d, -MID)),
      ...waiting(c, { from: START + 12, until: STOPS - 12, z: -3.3, deep: -3.4, seed: 4, every: 3.4, far: 70, clear: [[196, 213]] }),
      ...porters(c, { from: START + 10, until: 196, every: 22, z: -7.7, way: 1, seed: 3 }), ...porters(c, { from: START + 10, until: 196, every: 31, z: -3.4, way: -1, seed: 8 }),
      { ...on(KIOSK, 122, -8.4), draw: () => { drawModel(pen, v, WALKERS[1], { at: road.side(121.8, -8.1, DECK), heading: -90 }); drawModel(pen, v, KIOSK, { at: road.side(122, -8.4, DECK), heading: 0 }); } },
      there(124.3, -9.1, DECK, 0, 130), there(119.6, -9.4, DECK, 2, 60),
      on(TROLLEY, 139, -8.8, 8), bench(108, -MID), bench(156, -MID), ...[92, 143, 191, 226].map((d, i) => lamp(d, -MID - 3, i % 2 > 0)),
      // Over it.
      over(on(BRIDGE, CROSS, 0, 0, 0), CROSS, WALK), on(STAIRS, CROSS - 1.75, -MID), on(STAIRS, CROSS - 1.75, MID),
      ...Array.from({ length: 7 }, (_, i) => { const way = i % 2 ? 1 : -1; const z = FROM + ((((i * 6.1 + way * t * 1.1) % (TO - FROM)) + TO - FROM) % (TO - FROM)); return there(CROSS + way * 0.7, z, WALK, i % 3, way * 90); }),
      ...[0.25, 0.52, 0.8].map((q, i) => there(CROSS - 1.75 - RUN * (1 - q), -MID + (i % 2 ? 0.5 : -0.4), lerp(DECK, WALK, q), (i + 1) % 3, i % 2 ? 180 : 0)),
      ...signals(c, [40, 256], -3.2),
      ...Array.from({ length: 9 }, (_, i) => 2 + i * 48).filter((d) => d > s - 90).map((d) => over(on(PORTAL, d, 0, 0, 0), d, 7.4)),
      ...overhead(c, { side: 0, start: 50, behind: 90 }), ...[-SIDE - NEXT, -SIDE, SIDE].flatMap((z) => overhead(c, { z, side: 0, start: 50, ahead: 150, behind: 60 })),
    ]);
    flock(c, 108, -6.8, 3);
    flock(c, 150, -6.8, 11);
    // The cabin you come from is before all of it, its wires too, until you are past.
    if (c.q < 0.1) stand(c, CABIN_2, 'from').draw();
  },
};
