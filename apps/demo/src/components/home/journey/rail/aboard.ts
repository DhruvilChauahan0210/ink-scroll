/* ── 5. Through the coaches, along the goods wagons, and into the cab ──── */

import { box, type Dab, facet, lines, mark, type On, pane, thin, uprights, wire } from '../built';
import { cluster } from '../city';
import type { Ctx, Footing, Key, Room, Scene } from '../film';
import { hash, type Item, makeRoad } from '../land';
import { country, dash, eyes, paint, plants, stand, type Stand, surfaceOf } from '../props';
import { block, brick, disc, drawModel, line, model, placed, shift, steps, wheels, type Model, type Solid, type Wheel } from '../solid';
import { clamp, DEG, face, type Ink, lerp, part, trace, type P2, type P3 } from '../stage';
import { tour } from '../stops/under';
import { aboard, OUT, saloonOf, type Says } from './coach';
import { CAB } from './cab';
import { DAM } from './gorge';
import { shade } from './haul';
import { COACHES, PITCH, RAIL, seat } from './seat';
import { ahead, drawTrack, overhead } from './track';

const DAM_2: Stand = { ...DAM, s: 30, z: 16 };

/** The line bends, ever the same, for as long as you are inside: so each coach stays where it is as the first one sees it. */
const BEND = 0.07;
const ROAD = makeRoad(1250, (s) => (s < 0 ? 0 : s < 440 ? BEND : 0));
/** A place in coach `i`, in the metres of the first. */
const HOLD = 330;
const FIRST = placed(seat(ROAD, HOLD));
const COACH = Array.from({ length: COACHES }, (_, i) => placed(seat(ROAD, HOLD - i * PITCH)));
const inCoach = (i: number, p: P3) => FIRST.inside(COACH[i].pt(p));
/** How high the eyes are of whoever walks through. */
const EYE = 2.66;
const LENS = 1000;
/** Looking on from `x` in coach `i`. */
const on = (q: number, i: number, x: number, y = EYE): Key => eyes(q, inCoach(i, [x, y, 0]), inCoach(i, [x + 6, y, 0]), LENS, 0.55);
/** From behind the train, in the metres of its last coach. */
const behind = (q: number, eye: P3, at: P3): Key => eyes(q, inCoach(COACHES - 1, eye), inCoach(COACHES - 1, at), LENS, 0.55);
/** The walk: an equal share of the way for each name, and slower where its sign is read. */
const [IN, UP] = [0.165, 0.785];
const share = (UP - IN) / COACHES;
const WALK: Key[] = Array.from({ length: COACHES }, (_, n) => n).flatMap((n): Key[] => {
  const i = COACHES - 1 - n;
  const door = saloonOf(i).x1;
  return [on(IN + share * (n + 0.3), i, door - 9), on(IN + share * (n + 0.82), i, door - (n < COACHES - 1 ? 3.4 : 4.4))];
});
/** Out of the window over the table: from `eye`, looking so many degrees round from there. */
const leave = (q: number, [x, y, z]: P3, yaw: number, down = 0, off = 2): Key => {
  const [a, b] = [yaw * DEG, down * DEG];
  return eyes(q, [x, y, z], [x + off * Math.sin(a) * Math.cos(b), y - off * Math.sin(b), z - off * Math.cos(a) * Math.cos(b)], LENS, 0.55);
};

/** Side on: the train along the bottom of the screen, with the plates standing over it. */
const SIDE: Omit<Key, 'q'> = { at: [0, 2.2, 0], yaw: 0, pitch: 3, dist: 60, size: 23, cx: 0.5, cy: 0.895 };

/* ── The goods line ────────────────────────────────────────────────────── */

/** It goes along ours for a while, on arches: how far to the left its track is, half of how wide its wall is, and how far it is from one pier to the next. */
const [ASIDE, THICK, BAY] = [-7.4, 1.95, 11];
/** Between these it is beside ours; before that it comes in from the left, and after it goes off there again. */
const [BESIDE, AWAY] = [330, 865];
const off = (s: number) => ASIDE - 0.0045 * (Math.max(0, BESIDE - s) ** 2 + Math.max(0, s - AWAY) ** 2);
/**
 * The page's sheet of plates, as wide as they are in this window (journey.css
 * says how wide that is): its first plate, the others and its last, from one to
 * the next, how far down the screen they end; and how high the rails of the
 * goods line are for that, over the ground: as high as it takes for its wagons to
 * reach up to them.
 */
const sheetOf = ({ w, h }: Room) => {
  const [head, card, end] = [clamp(w * 0.36, 400, 600), Math.min(w * 0.4, 640, ((h - 470) * 4) / 3 + 40), clamp(w * 0.24, 300, 400)];
  const [gap, wider] = [clamp(w * 0.05, 40, 104), clamp(w * 0.07, 56, 140)];
  const foot = 64 + clamp(h * 0.06, 28, 60) + card * 0.75 + 60;
  const [c, z] = [Math.cos(3 * DEG), Math.sin(3 * DEG)];
  const u = (Math.min(w, h * 1.6) / 1000) * (w < 900 ? 1.5 : 1);
  /** Pixels to the metre, on that line. */
  const k = (SIDE.size * u * 60) / (60 - ASIDE * c);
  const travel = clamp(w * 0.05, 20, 72) + Math.max(0, (w - 1560) / 2 - clamp(w * 0.05, 20, 72)) + head + wider + 8 * (card + gap) + end - w;
  return { head, card, end, gap, wider, travel, k, rails: w < 900 ? RAIL + 5.2 : RAIL + clamp(2.2 + ((h * 0.895 - foot - Math.max(2.05 * k, 40)) / k + ASIDE * z) / c, 4.5, 13) };
};
/** Where the last of its wagons ends, along the line. Past the window it goes with the page: that holds the sheet for a while at both ends, and has it come in and go out a good deal faster. */
const endOf = ({ w, h, q, s }: Ctx, { travel, k }: ReturnType<typeof sheetOf>) => {
  if (w < 900) return 760 + 0.27 * (s - 758);
  const gone = q > OUT_BY ? OUT_BY : q;
  const [lead, tail] = [0.45 * h, 0.3 * h];
  const rest = gone < 1 ? travel + ((1 - gone) * 6 * w) / 0.24 : gone > 2 ? (-(gone - 2) * 3.6 * w) / 0.24 : clamp(travel + lead - (gone - 1) * (lead + travel + tail), 0, travel);
  return (q > OUT_BY ? lerp(PAST, s, 0.3) : s) + (w / 2 + rest) / k;
};
/** When the page's sheet is out of the window again, and how far the train is then. */
const [OUT_BY, PAST] = [2 + 0.24 / 3.6, 829];
/** Its arches, each a thing of its own among what stands beside the line; and from some way off three of them in one. */
const arches = (c: Ctx, y: number): Item[] => {
  const { pen, v, road, s, w } = c;
  const out: Item[] = [];
  const top = y - 0.26;
  const crown = top - 1.5;
  const foot = Math.max(0.8, crown - 4.2);
  const at = (d: number, z: number, h: number): P3 => road.side(d, off(d) + z, h);
  const under = v.eye[1] < top;
  const add = (from: number, n: number) => {
    const [a0, long] = [from * BAY, n * BAY];
    const mid = v.turn(at(a0 + long / 2, 0, top / 2));
    if (mid[2] > v.near + long) return;
    const [x, , m] = mid[2] > v.near ? [w / 2, 0, 1e3] : v.flat(mid);
    if (n > 1 && m > 14) { for (let i = 0; i < n; i++) add(from + i, 1); return; }
    if (mid[2] < v.near - long * 2.5 && (x < -long * m || x > w + long * m)) return;
    // Out of the distance, by and by.
    const there = Math.round(part(m, 3, 5) * 5) / 5;
    if (!there) return;
    out.push({ depth: mid[2], p: at(a0 + long / 2, 0, 1), draw: () => {
      let [vault, wall, edge, rings, ledge, lips, rails, ties] = ['', '', '', '', '', '', '', ''];
      const on = (l: P2[], z = THICK) => l.map(([d, h]) => at(d, z, h));
      for (let k = from; k < from + n; k++) {
        const a = k * BAY;
        const arch = steps(0, 180, m > 9 ? 12 : 6).map((g): P2 => [a + BAY / 2 - 4.2 * Math.cos(g * DEG), foot + (crown - foot) * Math.sin(g * DEG)]);
        const line: P2[] = [[a + 1.3, 0], ...arch, [a + BAY - 1.3, 0]];
        // Through it, to the other side: its two piers, and its vault from below.
        vault += line.slice(1).map((q, i) => face(v, [...on([line[i], q]), ...on([q, line[i]], -THICK)])).join('');
        wall += face(v, on([[a, 0], [a, top], [a + BAY, top], [a + BAY, 0], ...[...line].reverse()]));
        edge += trace(v, on(line));
        if (m > 9) {
          const ring = steps(0, 180, 14).map((g): [P2, P2] => { const [cs, sn] = [Math.cos(g * DEG), Math.sin(g * DEG)]; return [[a + BAY / 2 - 4.2 * cs, foot + (crown - foot) * sn], [a + BAY / 2 - 4.75 * cs, foot + (crown - foot + 0.6) * sn]]; });
          rings += (m > 14 ? ring.map((l) => trace(v, on(l))).join('') : '') + trace(v, on(ring.map((l) => l[1]))) + trace(v, on([[a - 1.3, foot], [a + 1.3, foot]]));
          if (m > 14) rings += [0, 1, 2, 3, 4, 5].map((i) => { const d = a - 1.1 + 2.2 * hash(k * 7 + i); const h = 0.4 + (foot + 2.4) * hash(k + i * 3); return trace(v, on([[d - 0.3, h], [d + 0.3, h]])); }).join('');
        }
        // The ledge on top of it, and its track.
        if (!under) ledge += face(v, [at(a, -THICK, top), at(a + BAY, -THICK, top), at(a + BAY, THICK, top), at(a, THICK, top)]);
        if (!under && m > 9) ties += Array.from({ length: 16 }, (_, i) => a + (i + 0.5) * (BAY / 16)).map((d) => trace(v, [at(d, -1.3, y - 0.14), at(d, 1.3, y - 0.14)])).join('');
      }
      const run = Array.from({ length: n + 1 }, (_, i) => a0 + i * BAY);
      const [lip, low]: [P2[], P2[]] = [run.map((d) => [d, top]), run.map((d) => [d, top - 0.42])];
      lips = face(v, on([...lip, ...[...low].reverse()], THICK + 0.2));
      rails = [-0.84, 0.84].map((z) => trace(v, on(run.map((d) => [d, y]), z))).join('') + trace(v, on(lip, THICK + 0.2)) + (m > 6 ? trace(v, on(low, THICK + 0.2)) : '');
      pen.path(vault, 'end', there);
      pen.path(wall, 'side', there);
      if (rings) pen.path(rings, 'thin', there);
      if (ledge) pen.path(ledge, 'end', there);
      pen.path(lips, 'top', there);
      if (ties) pen.path(ties, 'thin', there);
      pen.path(edge + rails, 'detail', there);
    } });
  };
  for (let k = Math.floor((s - 240) / (BAY * 3)); k * BAY * 3 < s + 360; k++) add(k * 3, 3);
  return out;
};

/**
 * A flat wagon under a plate of the page, in the plate's own pixels: a deck on
 * two bogies, timbers on that for the plate to stand on, stakes on both sides
 * of it and chains over the timbers. How far its wheels have turned comes in with
 * the last digit of its scale, for it is drawn again only when that is another.
 */
const wagon = ({ head, card, end, gap, wider }: ReturnType<typeof sheetOf>): Footing => (wide, foot, ground, k) => {
  const n = (a: number) => a.toFixed(1);
  const bar = (x0: number, y0: number, x1: number, y1: number) => `M${n(x0)} ${n(y0)}H${n(x1)}V${n(y1)}H${n(x0)}Z`;
  const go = (l: P2[], shut = false) => `M${l.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}${shut ? 'Z' : ''}`;
  const round = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;
  /** Up from the rails, in metres. */
  const up = (m: number) => ground - m * k;
  // The first of them is the last of the train; and the last is cut off where the page ends, with the engine before it.
  const is = (that: number) => Math.abs(wide - that) < 6 && Math.abs(card - that) > 14;
  const [first, last] = [is(head), is(end)];
  const over = clamp(gap / 2 - 0.42 * k, 0, 1.5 * k);
  const [a, b] = [-over, last ? wide - 2 : wide + over];
  const [deck, sole] = [up(1.3), up(1.02)];
  const r = 0.46 * k;
  const turn = (Math.round((k * 10 - Math.floor(k * 10 + 1e-6)) * 10) % 10) * 7.2;
  let [steel, frame, rims, spokes, wood, edge, thin, stake] = ['', '', '', '', '', '', '', ''];
  const inset = Math.max(3 * k, (b - a) * 0.17);
  for (const x of [a + inset, b - inset]) {
    for (const d of [-1, 1]) {
      const [cx, cy] = [x + d * 1.0 * k, ground - r];
      rims += round(cx, cy, r);
      for (let i = 0; i < 5; i++) { const g = (turn + i * 72) * DEG; spokes += go([[cx + 0.1 * k * Math.cos(g), cy + 0.1 * k * Math.sin(g)], [cx + r * 0.8 * Math.cos(g), cy + r * 0.8 * Math.sin(g)]]); }
      spokes += round(cx, cy, r * 0.8);
      frame += bar(cx - 0.17 * k, up(0.62), cx + 0.17 * k, up(0.3));
    }
    // The frame over its axle boxes, and the springs in the middle.
    frame += go([[x - 1.45 * k, up(0.62)], [x - 1.2 * k, up(0.86)], [x + 1.2 * k, up(0.86)], [x + 1.45 * k, up(0.62)], [x + 0.55 * k, up(0.56)], [x + 0.36 * k, up(0.32)], [x - 0.36 * k, up(0.32)], [x - 0.55 * k, up(0.56)]], true);
    thin += [-0.2, 0, 0.2].map((d) => go([[x + d * k, up(0.36)], [x + d * k, up(0.6)]])).join('');
    steel += bar(x - 0.34 * k, sole, x + 0.34 * k, up(0.86));
  }
  // Its spine, deepest in the middle, and what works its brakes.
  const [p, q] = [a + inset + 1.9 * k, b - inset - 1.9 * k];
  if (q - p > 1.5 * k) {
    steel += go([[p - 0.5 * k, sole], [q + 0.5 * k, sole], [q - 0.7 * k, up(0.56)], [p + 0.7 * k, up(0.56)]], true);
    thin += go([[p + 0.3 * k, up(0.8)], [q - 0.3 * k, up(0.8)]]);
  }
  const plank = bar(a, deck, b, sole);
  // What it stands on, as high as there is room for; and from one timber to the next a chain, crosswise.
  const room = deck - foot;
  const many = Math.max(3, Math.round(wide / (3.1 * k)));
  const at = Array.from({ length: many }, (_, i) => wide * (0.05 + (0.9 * i) / (many - 1)));
  if (room > 3) at.forEach((x, i) => {
    wood += bar(x - 0.24 * k, foot, x + 0.24 * k, deck);
    if (!i) return;
    const [l, m] = [at[i - 1] + 0.24 * k, x - 0.24 * k];
    thin += go([[l, foot + 2], [m, deck - 1]]) + go([[l, deck - 1], [m, foot + 2]]);
    const [cx, cy] = [(l + m) / 2, (foot + deck) / 2 + 0.5];
    if (room > 0.4 * k) stake += bar(cx - 0.1 * k, cy - 0.06 * k, cx + 0.1 * k, cy + 0.06 * k);
  });
  // The stakes, in their pockets on the side of it, up past the foot of the plate.
  const held = Math.min(0.42 * k, 12);
  for (const x of at.map((t) => t + (t < wide / 2 ? 0.5 : -0.5) * k).filter((t, i) => many < 6 || i % 2 === 0 || i === many - 1)) { stake += bar(x - 0.07 * k, foot - held, x + 0.07 * k, sole + 0.05 * k); edge += bar(x - 0.15 * k, deck + 0.03 * k, x + 0.15 * k, sole - 0.02 * k); }
  // From this one to the next, whose deck lies over the end of it.
  const hook = last ? '' : bar(b, up(1.24), b + (first ? wider : gap), up(1.08));
  const tail = first ? bar(a - 0.35 * k, up(1.26), a, up(1.06)) : '';
  const lamp = first ? round(a + 0.22 * k, deck - 0.3 * k, 0.13 * k) : '';
  const list: [Ink, string][] = [
    ['end', hook + tail], ['detail', hook + tail], ['glass-line', rims], ['thin', spokes], ['end-line', steel], ['side-line', frame],
    ['end-line', wood], ['thin', thin], ['top-line', plank], ['detail', edge], ['lit', stake], ...(lamp ? [['detail', go([[a + 0.22 * k, deck], [a + 0.22 * k, deck - 0.2 * k]])], ['red-fill', lamp]] as [Ink, string][] : []),
  ];
  return list.filter(([, d]) => d);
};

/** Many small parts in a few strokes: it is never near. */
const few = (list: Solid[]) => cluster(list, { loose: 58 });
/** What runs, and what is on it: drawn one after the other, for whoever sees them never sees them from below. */
type Rolling = { gear: Model; body: Model };
const rolling = (long: number, tall: number, bogies: number[], axles: number[], r: number, make: () => Solid[]): Rolling => ({
  gear: model(() => [
    ...wheels(bogies.flatMap((x) => axles.flatMap((d) => [1, -1].map((s): Wheel => ({ hub: [x + d, r, s * 0.9], r, width: 0.13, axis: 'z', side: s, turns: true, kind: 'rail' }))))),
    ...bogies.flatMap((x) => brick(x + axles[0] - r * 0.6, x - axles[0] + r * 0.6, 0.3, 1.0, -0.78, 0.78, { tone: 'glass' })),
  ], long, tall),
  body: model(() => few([
    ...bogies.flatMap((x) => [1, -1].flatMap((s) => [
      ...block([[x + axles[0] - 0.36, 0.6, 0.06], [x - axles[0] + 0.36, 0.6, 0.06], [x - axles[0] + 0.1, 0.88, 0.06], [x + axles[0] - 0.1, 0.88, 0.06]], { tone: 'side' }).flatMap((q) => shift([q], (p) => [p[0], p[1], p[2] + s * 1.14])),
      ...axles.flatMap((d) => brick(x + d - 0.17, x + d + 0.17, 0.34, 0.62, s * 1.16 - 0.08, s * 1.16 + 0.08, { tone: 'end' })),
    ])),
    ...make(),
  ]), long, tall),
});
/** The same on both sides of a box, told from its middle: forward is forward on either. */
const sides = (f: (at: On) => Dab[]) => (at: On, _: number, n: number) => (n % 2 ? [] : f((x, y) => at(n ? -x : x, y)));
/** The engine at its head, a diesel: a long hood with a walk round it, the cab near its front, and a low nose before that. In its own metres, over its rails. */
const LONG = 21.6;
const ENGINE = rolling(LONG, 4.3, [-6.6, 6.6], [-1.85, 0, 1.85], 0.53, () => [
  ...block([[-3.2, 0.42, 1.36], [3.2, 0.42, 1.36], [3.5, 0.72, 1.36], [3.5, 1.14, 1.36], [-3.5, 1.14, 1.36], [-3.5, 0.72, 1.36]], { tone: 'side', side: [thin([-1.1, 0.44, 1.36], [-1.1, 1.12, 1.36]), thin([1.6, 0.44, 1.36], [1.6, 1.12, 1.36])] }),
  // The deck it all stands on, with steps up to it, and a plough.
  ...box(-10.2, 10.2, 1.14, 1.52, -1.52, 1.52, { tone: 'end', walls: sides((at) => [thin(at(-10.1, 1.4), at(10.1, 1.4))]) }),
  ...[-9.8, 9.8].flatMap((x) => [1, -1].flatMap((s) => box(x - 0.36, x + 0.36, 0.42, 1.14, s * 1.3 - 0.16, s * 1.3 + 0.16, { tone: 'side', walls: sides((at) => lines(at, -0.36, 0.36, 0.42, 1.14, 3)) }))),
  ...block([[10.2, 0.3, 1.4], [10.62, 0.24, 1.4], [10.4, 1.0, 1.4], [10.2, 1.14, 1.4]], { tone: 'side' }),
  // The hood: doors all along it, a grille by the cab, and the wider end with the radiators.
  ...box(-9.5, 5.1, 1.52, 4.02, -0.94, 0.94, { tone: 'side', walls: sides((at) => [...uprights(at, -7.3, 4.2, 1.62, 3.4, 10), thin(at(-7.3, 3.4), at(4.2, 3.4)), pane(at, 4.4, 7.0, 3.5, 3.92), ...uprights(at, 4.4, 7.0, 3.5, 3.92, 8), pane(at, 4.4, 7.0, 1.9, 3.3, 'side', 'thin')]) }),
  ...block([[-9.5, 3.1, 1.34], [-6.5, 3.1, 1.34], [-6.3, 3.3, 1.34], [-6.3, 4.2, 1.34], [-9.5, 4.2, 1.34]], { tone: 'side', side: [mark([-9.3, 3.3, 1.34], [-6.6, 3.3, 1.34], [-6.6, 4.05, 1.34], [-9.3, 4.05, 1.34], [-9.3, 3.3, 1.34]), ...steps(-9.3, -6.6, 9).slice(1, 9).map((x) => thin([x, 3.3, 1.34], [x, 4.05, 1.34]))] }),
  ...[-8.6, -7.2].flatMap((x) => box(x - 0.55, x + 0.55, 4.2, 4.32, -0.55, 0.55, { tone: 'end' })),
  ...box(-1.2, 0.4, 4.02, 4.36, -0.4, 0.4, { tone: 'end' }), ...box(1.8, 3.6, 4.02, 4.16, -0.6, 0.6, { tone: 'end' }),
  // The cab: two panes on each side, two before and behind, and its roof.
  ...box(5.1, 7.5, 1.52, 4.08, -1.5, 1.5, { tone: 'side', walls: (at, h, n) => (n % 2
    ? [-1, 1].map((e) => pane(at, e > 0 ? 0.12 : -1.36, e > 0 ? 1.36 : -0.12, 3.0, 3.74))
    : [pane(at, -1.05, -0.06, 2.85, 3.68), pane(at, 0.06, 1.05, 2.85, 3.68), thin(at(-h, 2.5), at(h, 2.5))]) }),
  ...block([[5.0, 4.08, 1.56], [7.66, 4.08, 1.56], [7.5, 4.3, 1.4], [5.1, 4.3, 1.4]], { tone: 'side' }),
  ...box(7.5, 9.5, 1.52, 2.86, -0.94, 0.94, { tone: 'side', walls: (at, h, n) => (n === 1 ? [pane(at, -0.32, 0.32, 2.3, 2.62, 'lit'), thin(at(-h, 1.9), at(h, 1.9))] : n === 3 ? [] : [thin(at(0, 1.6), at(0, 2.8))]) }),
  // A rail along the walk, and round the nose.
  ...[1, -1].flatMap((s) => wire(-10, 10.1, 1.52, 2.6, s * 1.46 - 0.02, s * 1.46 + 0.02, [
    ['detail', [[[-10, 1.52, s * 1.46], [-10, 2.5, s * 1.46], [5, 2.5, s * 1.46]], [[7.6, 2.5, s * 1.46], [10.1, 2.5, s * 1.46], [10.1, 1.52, s * 1.46]]]],
    ['thin', [...steps(-10, 5, 8).slice(1), 8.8].map((x): P3[] => [[x, 1.52, s * 1.46], [x, 2.5, s * 1.46]])],
  ], 9)),
  ...[-1, 1].flatMap((s) => brick(s > 0 ? 10.2 : -10.8, s > 0 ? 10.8 : -10.2, 0.98, 1.18, -0.12, 0.12, { tone: 'end' })),
]);

/* In a narrow window the page keeps its plates to itself: there the wagons carry what is made further up the line. */
const PITCHED = 13.4;
const flat = (load: () => Solid[]) => rolling(PITCHED, 3.6, [-4.3, 4.3], [-0.95, 0.95], 0.46, () => [
  ...brick(-2.7, 2.7, 0.6, 1.02, -0.4, 0.4, { tone: 'end' }), ...box(-6.3, 6.3, 1.02, 1.3, -1.35, 1.35, { tone: 'top' }),
  ...brick(6.3, 6.72, 1.02, 1.18, -0.1, 0.1, { tone: 'end' }), ...brick(-6.72, -6.3, 1.02, 1.18, -0.1, 0.1, { tone: 'end' }),
  ...load(),
]);
/** A pipe that lies along the wagon. */
const pipe = (y: number, z: number, r: number, x0: number, x1: number): Solid[] => {
  const ring = steps(0, 360, 12).slice(0, 12).map((a): P2 => [y + r * Math.sin(a * DEG), z + r * Math.cos(a * DEG)]);
  const mid: P3 = [(x0 + x1) / 2, y, z];
  const caps = [x0, x1].map((x) => { const f = facet(ring.map(([b, c]): P3 => [x, b, c]), mid, 'glass'); f.strokes = [{ pts: [...f.pts, f.pts[0]], ink: 'line' }]; return f; });
  const long = ring.map(([b, c], i) => { const [d, e] = ring[(i + 1) % 12]; return facet([[x0, b, c], [x1, b, c], [x1, d, e], [x0, d, e]], mid, b > y ? 'top' : 'side'); });
  long.forEach((f, i) => { const g = long[(i + 11) % 12]; const [b, c] = ring[i]; const seam = { pts: [[x0, b, c], [x1, b, c]] as P3[], ink: 'line' as const }; f.strokes.push({ ...seam, edge: { n: g.n, d: g.d } }); g.strokes.push({ ...seam, edge: { n: f.n, d: f.d } }); });
  return [{ faces: [...long, ...caps] }];
};
/** A tractor, new from the works. */
const tractor = (x: number): Solid[] => {
  const wheel = (d: number, r: number, z: number): Solid[] => [1, -1].map((s) => {
    const at = (q: number) => { const l = disc(x + d, 1.3 + r, s * z, r * q, 'z', 16); return [...l, l[0]]; };
    const f = facet(at(1).slice(1), [x, 1.3 + r, 0], 'end');
    f.strokes = [{ pts: at(1), ink: 'line' }, { pts: at(0.52), ink: 'line' }, { pts: at(0.16), ink: 'thin' }];
    return { faces: [f] };
  });
  return [
    ...block([[x - 1.35, 2.0, 0.3], [x + 1.5, 1.85, 0.3], [x + 1.5, 2.75, 0.3], [x + 0.1, 2.9, 0.3], [x - 0.15, 2.45, 0.3], [x - 1.35, 2.45, 0.3]], { tone: 'side', side: [mark([x + 0.55, 2.0, 0.3], [x + 0.55, 2.84, 0.3]), ...[2.2, 2.36, 2.52].map((y) => thin([x + 0.7, y, 0.3], [x + 1.36, y, 0.3]))] }),
    ...wheel(-0.85, 0.78, 0.95), ...wheel(1.08, 0.46, 0.8),
    ...block([[x - 1.1, 2.45, 0.26], [x - 0.6, 2.45, 0.26], [x - 0.62, 2.6, 0.26], [x - 1.0, 2.62, 0.26], [x - 1.08, 3.0, 0.26], [x - 1.2, 3.0, 0.26]], { tone: 'end' }),
    ...wire(x - 0.4, x + 0.9, 2.6, 3.7, -0.3, 0.3, [['line', [[[x + 0.1, 2.88, 0], [x - 0.28, 3.2, 0]], steps(0, 360, 10).map((a): P3 => [x - 0.28 + 0.1 * Math.sin(a * DEG), 3.2 + 0.18 * Math.sin(a * DEG), 0.22 * Math.cos(a * DEG)]), [[x + 0.8, 2.82, 0.16], [x + 0.8, 3.55, 0.16], [x + 0.72, 3.64, 0.16]]]]]),
  ];
};
/** What is under a sheet nobody knows; it is tied down. */
const sheeted = (): Solid[] => block([[-5.6, 1.3, 1.24], [5.6, 1.3, 1.24], [5.5, 2.9, 1.24], [4.7, 3.42, 1.24], [0.6, 3.5, 1.24], [-1.2, 3.1, 1.24], [-4.9, 3.16, 1.24], [-5.5, 2.7, 1.24]], { tone: 'side', side: [...steps(-4.8, 4.8, 6).flatMap((x) => [thin([x - 0.8, 1.34, 1.24], [x, 2.96, 1.24]), thin([x + 0.8, 1.34, 1.24], [x, 2.96, 1.24])]), thin([-5.5, 1.62, 1.24], [5.5, 1.62, 1.24])], edge: { 3: [line([[5, 3.2, -1], [5, 3.2, 1]], 'thin')] } });
const LOADS = [
  flat(() => [...pipe(1.92, -0.64, 0.6, -5.5, 5.8), ...pipe(1.92, 0.64, 0.6, -5.7, 5.7), ...pipe(2.98, 0, 0.6, -5.8, 5.6)]),
  flat(() => [-4.2, 0, 4.2].flatMap(tractor)),
  flat(sheeted),
];
/** What of it goes by without the page: its engine, and in a narrow window the rest of it. */
const goods = (c: Ctx, sheet: ReturnType<typeof sheetOf>): Item[] => {
  const { pen, v, road, q, w, s } = c;
  if (w >= 900 && q < 2) return [];
  const [end, y] = [endOf(c, sheet), sheet.rails];
  return [{ m: ENGINE, d: end + LONG / 2 }, ...(w < 900 ? Array.from({ length: 12 }, (_, i) => ({ m: LOADS[(i * 2 + (i > 5 ? 1 : 0)) % 3], d: end - PITCHED * (i + 0.5) })) : [])].flatMap(({ m, d }): Item[] => {
    if (d < BESIDE - 40 || Math.abs(d - s) > 240) return [];
    const at = road.side(d, off(d), y);
    const turn = (Math.atan2(off(d + 1) - off(d - 1), 2) / DEG);
    const p = road.side(d, off(d) + THICK + 0.6, y);
    return [{ depth: v.turn(p)[2], p, draw: () => { for (const part of [m.gear, m.body]) drawModel(pen, v, part, { at, heading: road.at(d).h + turn, rolled: d }); } }];
  });
};

/* ── The scene ─────────────────────────────────────────────────────────── */

export const ABOARD: Scene = {
  id: 'under', lane: () => 0, run: [[0, 200], [0.165, 234], [0.785, 414], [0.945, 468], [0.96, 472], [1, 540], [2, 758], [OUT_BY, PAST], [3, 1010]],
  road: ROAD,
  stops: [[0.86, 'Eight APIs, one import', 414], [2, 'Eight plates, on wagons', 758], [3, 'The test bench', 1010]],
  keys: [
    behind(0.06, [-31, 6, 7], [-11, 2.6, 0]), behind(0.09, [-22, 3.6, 1.9], [-10, 2.6, 0]), behind(0.115, [-16.5, 2.9, 0.25], [-9, 2.6, 0]), behind(0.14, [-12.4, 2.72, 0], [-6.4, 2.66, 0]),
    ...WALK,
    leave(0.807, [-0.7, 2.6, 0.02], 80), leave(0.826, [-1.6, 2.5, 0.12], 45), leave(0.842, [-2.3, 2.42, 0.6], 12), leave(0.857, [OUT, 2.4, 1.6], 0), leave(0.878, [OUT, 2.6, 5.4], 0, 1), leave(0.903, [-2, 3.4, 20], 0, 2, 8),
    { q: 0.945, ...SIDE }, { q: 1, ...SIDE }, { q: 2, ...SIDE }, { q: OUT_BY, ...SIDE },
    { q: 2.17, at: [-6, 2.6, 0], yaw: 38, pitch: 13, dist: 50, size: 25, cx: 0.5, cy: 0.7 },
    ...CAB.keys(2.3, 2.84),
  ],
  cabin: [[2.2, 3.01]],
  from: (r) => surfaceOf(ABOARD.road, DAM_2, r.shape),
  to: dash,
  draw: (c) => {
    const { pen, v, road, s, q, facts } = c;
    country(c, { seed: 25, birds: true });
    const sides = plants(c, [{ kinds: ['round', 'palm', 'banyan'], every: 15, z: -34, wide: 14, tall: [6, 10], seed: 25, clear: [[236, 272], [924, 960]] }, { kinds: ['round', 'palm'], every: 17, z: 34, wide: 14, tall: [6, 10], seed: 35, clear: [[-60, 60], [320, 868]] }]);
    const t = tour(facts.apis, 0.5, ABOARD);
    /** The sign over the door of coach `i`: the last coach has the first name. */
    const says = (i: number): Says | null => {
      const n = COACHES - 1 - i;
      return n < facts.apis.length ? { name: facts.apis[n], line: t.lines[n], of: `${n + 1} of ${facts.apis.length}`, ...t.sign(n, part(q, IN + share * (n + 0.25), IN + share * (n + 0.95))) } : null;
    };
    if (q < 0.145 || q > 0.84) { drawTrack(pen, v, road, s, ahead(c)); shade(c); }
    const sheet = sheetOf(c);
    const y = sheet.rails;
    const items = [stand(c, DAM_2, 'from'), ...arches(c, y), ...goods(c, sheet), ...overhead(c, { side: -1 }), ...sides];
    if (c.plates) items.push({ depth: v.turn(road.side(s, ASIDE + THICK + 0.6, y))[2], p: road.side(s, ASIDE + THICK + 0.6, y), draw: () => {
      const [, ground, metre] = v.flat(v.turn(road.side(s, ASIDE, y)));
      // How far round its wheels are is told in the last digit: ten steps from one spoke to the next.
      c.plates!(ground, Math.floor(metre * 10) / 10 + (Math.floor(endOf(c, sheet) * 17.3) % 10) / 100, 0, wagon(sheet));
      c.front();
    } });
    if (q < 1) aboard(c, items, says); else paint(c, items);
  },
};
