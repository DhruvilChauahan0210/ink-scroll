import { TURNED } from '../art/acts';
import { along, CABLES, carAt, look, mast, pulledOver, slowLane, stageOf, waitsAt, type Seg, type Side, type Stage } from '../art/bridge';
import type { Ctx } from '../journey/film';
import { garage } from '../journey/garage';
import { drawTrail, LANE } from '../journey/land';
import { handover } from '../journey/link';
import { BANK, builtOf, drawBridge, mastOf, WATER, type Bridged, type Rider } from '../journey/pier';
import { comers, paint, TWO, vehicle } from '../journey/props';
import { placed, type Model, type Pose } from '../journey/solid';
import { clamp, DEG, face, Inker, lerp, part, Relay, trace, view as lens, type P2, type P3, type Pen, type View } from '../journey/stage';
import { SHORE } from '../journey/stops/shore';
import { AUTO, BUS } from '../journey/traffic';
import { RIGID } from '../journey/truck';
import { handOn, inOut, out, type Show } from './pinned';

/**
 * Chapter 00, by road — the bridge. On load the deck runs in, the mast goes up
 * and the first cable comes down, in red across the whole screen. The scroll
 * hangs the other thirty-one, one after another, while the camera comes round
 * from over the river to the road; then it drives down that road and through
 * the mast's legs, and the next chapter is what is on the other side.
 *
 * It is one place with the rest of the film: the far bank is the journey's
 * first scene, drawn through this camera from the start, so the country is
 * small and far off to begin with and only ever comes nearer.
 *
 * The car waits at the side of the road with its hazard lights on, and only who
 * comes the other way goes by; the scroll takes it out into its lane, and over
 * the bridge it catches up with whoever is ahead. A cable rings like a string
 * when it lands or the cursor crosses it.
 */

/** Every cable after the first, from the top down, the two sides in turn. */
const ORDER = Array.from({ length: CABLES * 2 }, (_, k): [i: number, side: Side] => [CABLES - 1 - (k >> 1), k % 2 ? -1 : 1]).slice(1);
/** Seconds from one blink of a lamp to the next. */
const BLINK = 0.86;
/** Oncoming, these keep to their outside lane as well. */
const HEAVY = new Set<Model>([BUS, RIGID, AUTO, ...TWO]);
/** A frame of the film's first scene, for the bridge's own pens. */
const NOTHING = { dial: null, facts: { examples: 0, tools: 0, morphs: 0, icons: 0, kb: 0, gsapKb: 0, apis: [], frameworks: [] }, q: 0, speed: 0, page: 0, far: '', stop: '', plates: null, lift: () => {}, front: () => {} };

export const bridge = (reduced: boolean) => (el: SVGSVGElement): Show => {
  const cloth = el.parentElement!.querySelector<HTMLElement>('.he-sky')!;
  const note = el.querySelector<SVGGElement>('.br-note')!;
  const layers = ['.br-land', '.br-all'].map((k) => el.querySelector<SVGGElement>(k)!);
  const [land, film] = layers.map((g) => new Inker(g));
  const [landPen, pen] = [new Relay(land), new Relay(film)];
  let size: Stage;
  let built: Bridged;

  /** Strings: how far each cable was pulled, and when it was let go. */
  const rung = new Map<string, { pull: number; at: number }>();
  const strings = new Map<string, [P2, P2]>();
  const ring = (key: string, pull: number, now: number) => {
    const last = rung.get(key);
    if (!last || now - last.at > 160) rung.set(key, { pull, at: now });
  };
  /** Sideways, in pixels, at `now`: short cables ring higher and die sooner. */
  const swing = (key: string, i: number, now: number) => {
    const r = rung.get(key);
    if (!r) return 0;
    const t = (now - r.at) / 1000;
    const much = r.pull * Math.exp(-t * lerp(3.4, 1.7, i / CABLES));
    if (Math.abs(much) < 0.15) { rung.delete(key); return 0; }
    return much * Math.sin(2 * Math.PI * lerp(7, 3.2, i / CABLES) * t);
  };
  let landed = 0;
  /** Metres right of the middle, wherever the car is on the bridge. */
  const lane = (x: number) => pulledOver(size, x, LANE);
  /** Its lamps, the ones on its right alone when it pulls out: a dot that lights up, and a ring that leaves it. */
  const blink = (p: Pen, v: View, pose: Pose, clock: number, right: boolean) => {
    const { long, wide, lamps } = garage.ride;
    const t = reduced ? 0.2 : (clock / BLINK) % 1;
    if (!lamps || t > 0.62) return;
    const w = placed(pose);
    const eye = w.inside(v.eye);
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const [x, y, z] = lamps[a > 0 ? 0 : 1].map((q, i) => (i === 2 ? q * b : q));
      // Round the corner from you there is nothing to see of it.
      const [side, end] = [eye[2] * b > wide / 2, eye[0] * a > long / 2];
      if ((right && b < 0) || !(side || end)) continue;
      const round = (r: number) => Array.from({ length: 14 }, (_, i): P3 => { const q = (i / 14) * 2 * Math.PI; return w.pt(side ? [x + r * Math.cos(q), y + r * Math.sin(q), z + b * 0.02] : [x + a * 0.05, y + r * Math.sin(q), z - b * 0.12 + r * Math.cos(q)]); });
      const lit = 1 - part(t, 0.36, 0.62);
      p.path(face(v, round(0.1)), 'red-fill', lit);
      p.path(trace(v, round(lerp(0.16, 0.5, part(t, 0, 0.62))), true), 'red', lit * 0.8);
    }
  };

  return {
    // The first cable goes from under the nav on the right to the deck on the
    // left; the type has the sky over it, and the row its own ground under the
    // river. Upright screens put the type on top.
    measure({ w, h, upright, gutter, nav, type, row }) {
      const [from, foot] = [Math.min(...type.map((l) => l.y)), Math.max(...type.map((l) => l.y + l.h))];
      const roof = upright ? lerp(from, foot, 0.78) : nav + h * 0.04;
      // Room under it for what it stands on.
      const deck = Math.min(h * 0.7, row - (upright ? 62 : Math.min(w * 0.1, h * 0.155)));
      size = stageOf({ w, h, gutter, roof, deck });
      built = builtOf(mast(size, WATER + 0.8));
      for (const p of [land, film]) { p.w = w; p.h = h; }
    },

    draw({ now, clock, intro, scrolled, turn, going, lean }) {
      const shot = look(size, turn, going, lean);
      const v = lens(shot);
      const { mast: m } = built;

      // The intro: the road runs in, the mast goes up it, the cable comes down.
      const road = inOut(part(intro, 0, 0.55));
      const rise = out(part(intro, 0.28, 0.72));
      const drop = inOut(part(intro, 0.55, 1));
      const there = part(intro, 0.62, 0.9);
      el.style.clipPath = road < 1 ? `inset(0 ${((1 - road) * 100).toFixed(2)}% 0 0)` : '';

      // The car, and who it shares the road with.
      const x = carAt(size, scrolled);
      /** Metres since it stood, and which way that takes it. */
      const since = x - waitsAt(size);
      const toward = Math.atan(lane(x + 0.5) - lane(x - 0.5)) / DEG;
      const pose = (k?: number): Pose => ({ at: [x, 0, lane(x)], heading: toward, steer: 24 * (part(since, 0, 1) * (1 - part(since, 4, 7)) - 0.6 * part(since, 6, 9) * (1 - part(since, 10, 14))), rolled: x, size: k });
      const scene = { ...SHORE, lane };
      const ctx = (p: Relay, car: Pose): Ctx => ({ ...NOTHING, scene, road: scene.road, w: size.w, h: size.h, shape: size.w / size.h, pen: p, v, s: x, t: clock, car });
      const c = ctx(pen, pose());
      const at = (z: number, s: number) => v.turn([s, 0.8, z])[2];
      const riders: Rider[] = [];
      if (there > 0) {
        // The bank's own road is the journey's: these are the ones on the deck.
        const edge = BANK + 8;
        for (const o of comers(clock, 0, { ahead: edge, behind: 90 })) {
          const two = TWO.has(o.model) ? 1.3 : 0;
          const z = HEAVY.has(o.model) ? slowLane(o.s, two - LANE) : -LANE;
          riders.push({ z, ...vehicle(c, o.model, o.s, z, true, clock * 13) });
        }
        if (!garage.lent) riders.push({ z: lane(x), depth: at(lane(x), x), draw: () => { paint(c, []); if (since < 10) blink(pen, v, c.car, clock, turn > 0); } });
      }

      // The cables: each one runs from the mast to the deck, live in red.
      const ends = ([a, b]: Seg): [P2, P2] | null => {
        const [p, q] = [v.turn(a), v.turn(b)];
        if (p[2] > v.near && q[2] > v.near) return null;
        const cut = (o: P3, i: P3): P3 => { const t = (v.near - i[2]) / (o[2] - i[2]); return [lerp(i[0], o[0], t), lerp(i[1], o[1], t), v.near]; };
        const [f, g] = [v.flat(p[2] > v.near ? cut(p, q) : p), v.flat(q[2] > v.near ? cut(q, p) : q)];
        return [[f[0], f[1]], [g[0], g[1]]];
      };
      const string = (i: number, side: Side, s: Seg, whole: boolean) => {
        const l = ends(s);
        if (!l) return '';
        const key = `${i}${side}`;
        const [[ax, ay], [bx, by]] = l;
        if (whole) strings.set(key, l);
        const off = whole ? swing(key, i, now) : 0;
        const start = `M${ax.toFixed(1)} ${ay.toFixed(1)}`;
        if (!off) return `${start}L${bx.toFixed(1)} ${by.toFixed(1)}`;
        const len = Math.hypot(bx - ax, by - ay) || 1;
        // A quadratic's middle is half as far out as its control.
        return `${start}Q${((ax + bx) / 2 - ((by - ay) / len) * off * 2).toFixed(1)} ${((ay + by) / 2 + ((bx - ax) / len) * off * 2).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
      };
      strings.clear();
      // The near cables leave the mast to the left until you are behind the car.
      const inner = 1 - part(turn, 0.82, 0.92);
      const cable = (i: number, side: Side) => m.cable(i, side, side > 0 ? inner : 0);
      // 1.6: two are always in the air at once.
      const hung = reduced ? Infinity : part(scrolled, 0.015, TURNED * 0.93) * (ORDER.length + 0.6);
      const [done, live] = [{ 1: '', [-1]: '' }, { 1: '', [-1]: '' }];
      let [up, pencil] = [0, ''];
      ORDER.forEach(([i, side], k) => {
        const t = clamp((hung - k) / 1.6);
        const s = cable(i, side);
        if (t >= 1) {
          up += 1;
          if (up > landed && !reduced) ring(`${i}${side}`, 5, now);
          done[side] += string(i, side, s, true);
          return;
        }
        // Where the near ones will hang is already pencilled in.
        if (side > 0) pencil += string(i, side, s, true);
        if (t > 0) live[side] += string(i, side, along(s, t), false);
      });
      landed = up;
      const first = cable(CABLES - 1, 1);

      for (const [i, p] of [land, film].entries()) { p.lite = handover.lite; if (p.lite) layers[i].dataset.lite = `${p.lite}`; p.begin(); }
      if (reduced && intro) SHORE.draw({ ...ctx(landPen, pose(0)), sky: 0 });
      drawBridge(pen, v, built, {
        t: clock, x, near: Math.min(30, v.eye[2] - 14),
        solids: rise < 1 ? mastOf(m, rise) : undefined,
        floor: () => drawTrail(pen, v, scene.road, -90, Math.min(x - garage.ride.tail, BANK), lane, there),
        cables: (side) => {
          if (side > 0) pen.path(pencil, 'detail', 0.24 * part(intro, 0.6, 1));
          pen.path(done[side], 'detail', side > 0 ? 1 : lerp(0.55, 1, turn));
          pen.path(live[side], 'red');
          if (side > 0 && drop) pen.path(string(CABLES - 1, 1, along(first, drop), drop >= 1), 'trail');
        },
        riders,
      });
      land.end();
      film.end();
      const spot = ends(along(first, 0.2));
      if (spot) note.setAttribute('transform', `translate(${spot[1][0].toFixed(1)} ${spot[1][1].toFixed(1)})`);

      // What is on the far bank, seen from here; and the shot it is left with.
      handover.beyond?.(v, { s: x, car: going > 0.9, sky: part(turn, 0.45, 1), open: part(intro, 0.3, 0.75) });
      handOn(shot, pose());
      cloth.style.visibility = handover.beyond ? 'hidden' : '';
      garage.landing = { shot, pose: pose(), there: there > 0 };
      return (drop >= 1 ? 1 : 0) + up;
    },
    busy: () => rung.size > 0,
    landed: (now) => ring(`${CABLES - 1}1`, 9, now),
    // It plucks every string it crosses, harder the faster it goes.
    cursor(from, to) {
      if (!from || !to) return;
      const side = (p: P2, q: P2, r: P2) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      const cross = (a: P2, b: P2, c: P2, d: P2) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
      const pull = Math.min(11, 3 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.25);
      strings.forEach(([p, q], key) => { if (cross(from, to, p, q)) ring(key, to[1] > from[1] ? pull : -pull, performance.now()); });
    },
    clear: () => layers.forEach((g) => g.replaceChildren()),
  };
};
