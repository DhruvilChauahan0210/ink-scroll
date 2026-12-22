'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { scrollAnimate } from 'svg-scroll-draw';
import { along, CABLES, carAt, look, mast, passage, planeAt, slowLane, stageOf, type Seg, type Side, type Stage } from './art/bridge';
import { flown, type Ctx, type Fellow } from './journey/film';
import { deck as aloft, SHORE_AIR } from './journey/flown/shore';
import { arrive, garage, listen, plate } from './journey/garage';
import { LANE } from './journey/land';
import { handover } from './journey/link';
import { BANK, builtOf, drawBridge, mastOf, WATER, type Bridged, type Rider } from './journey/pier';
import { comers, paint, TWO, vehicle } from './journey/props';
import type { Model, Pose } from './journey/solid';
import { DEG, Inker, lerp, part, Relay, trace, view as lens, type Lite, type P2, type P3, type View } from './journey/stage';
import { SHORE } from './journey/stops/shore';
import { stunt } from './journey/stunt';
import { BIKE, SCOOTER } from './journey/street';
import { AUTO, BUS, HATCH, SALOON, VAN } from './journey/traffic';
import { RIGID } from './journey/truck';

/**
 * Chapter 00 — the bridge. On load the deck runs in, the mast goes up and the
 * first cable comes down, in red across the whole screen. The scroll hangs the
 * other thirty-one, one after another, while the camera comes round from over
 * the river to the road; then it drives down that road and through the mast's
 * legs, and the next chapter is what is on the other side. The scroll's part is
 * the library's own scrollAnimate progress over the pinned stage.
 *
 * It is one place with the rest of the film: the far bank is the journey's
 * first scene, drawn through this camera from the start, so the country is
 * small and far off to begin with and only ever comes nearer.
 *
 * The car holds its place. While nobody scrolls only traffic moves, and the
 * slower of it falls back past the car in the outside lane; and a cable rings
 * like a string when it lands or the cursor crosses it. The plane does not
 * wait: it flies laps under the deck until the scroll calls it onto the road
 * (`stunt.ts`), and what is on the far bank is the first scene of its own film.
 */

const RM = '(prefers-reduced-motion: reduce)';
const watchReduced = (cb: () => void) => {
  const mq = window.matchMedia(RM);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useReduced = () => useSyncExternalStore(watchReduced, () => window.matchMedia(RM).matches, () => false);

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 3;

const INTRO_MS = 2400;
const UNDO_MS = 700;
/** The scroll's two parts: hang and turn, then drive, with hardly a breath between. */
const TURNED = 0.46;
const LEAVE = 0.485;

/** Every cable after the first, from the top down, the two sides in turn. */
const ORDER = Array.from({ length: CABLES * 2 }, (_, k): [i: number, side: Side] => [CABLES - 1 - (k >> 1), k % 2 ? -1 : 1]).slice(1);
export const LINES = CABLES * 2;

/** Metres a second: how fast the wheels turn, and how much faster we are than the outside lane. */
const CRUISE = 5.5;
const FASTER = 4.4;
/** Who we pass, one every so many metres, from far ahead to well behind. */
const SLOWER: Model[] = [HATCH, SCOOTER, AUTO, SALOON, BIKE, VAN, AUTO];
const [EVERY, TAIL] = [28, 46];
const ROUND = EVERY * SLOWER.length;
/** Nearer than this they are beside us, and will be passed before the road narrows. */
const BESIDE = 8;
/** Oncoming, these keep to their outside lane as well. */
const HEAVY = new Set<Model>([BUS, RIGID, AUTO, ...TWO]);

/** Of the plane's laps, the moment a still has: out from under the deck, on its way to you. */
const STILL = 3.95;
/** What is on the far bank, by road or by air. */
const ahead = () => (garage.ride.flies ? SHORE_AIR : SHORE);
/** A frame of the film's first scene, for the bridge's own pens. */
const NOTHING = { dial: null, facts: { examples: 0, tools: 0, morphs: 0, icons: 0, kb: 0, gsapKb: 0, apis: [], frameworks: [] }, q: 0, speed: 0, page: 0, far: '', stop: '', plates: null, lift: () => {}, front: () => {} };

export function Bridge({ stage, gzipKb }: { stage: string; gzipKb: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    const el = svg.current;
    const cloth = sky.current;
    const host = el?.closest<HTMLElement>(stage);
    const pin = el?.parentElement;
    const title = host?.querySelector<HTMLElement>('.he-title');
    const row = host?.querySelector<HTMLElement>('.he-row');
    if (!el || !cloth || !host || !pin || !title || !row) return;
    const note = el.querySelector<SVGGElement>('.br-note')!;
    const layers = ['.br-land', '.br-all'].map((k) => el.querySelector<SVGGElement>(k)!);
    const [land, film] = layers.map((g) => new Inker(g));
    const [landPen, pen] = [new Relay(land), new Relay(film)];
    const count = host.querySelector<HTMLElement>('[data-count]');

    let size: Stage;
    let built: Bridged;
    plate.number = `${gzipKb}`;
    arrive(reduced);
    let [intro, scrolled] = [reduced || window.scrollY > window.innerHeight ? 1 : 0, 0];
    let lean: P2 = [0, 0];
    let to: P2 = [0, 0];

    // The first cable goes from under the nav on the right to the deck on the
    // left; the type has the sky over it, and the row its own ground under the
    // river. Upright screens put the type on top.
    const measure = () => {
      const [w, h] = [pin.clientWidth, pin.clientHeight];
      const upright = w < 720 && h > w;
      const gutter = parseFloat(getComputedStyle(pin).paddingLeft);
      const nav = parseFloat(getComputedStyle(pin).getPropertyValue('--nav-h')) || 64;
      const roof = upright ? title.offsetTop + title.offsetHeight * 0.78 : nav + h * 0.04;
      // Room under it for what it stands on.
      const deck = Math.min(h * 0.7, row.offsetTop - (upright ? 62 : Math.min(w * 0.1, h * 0.155)));
      size = stageOf({ w, h, gutter, roof, deck });
      built = builtOf(mast(size, WATER + 0.8));
      aloft.y = passage(size);
      for (const p of [land, film]) { p.w = w; p.h = h; }
      el.setAttribute('viewBox', `0 0 ${w} ${h}`);
    };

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
      const size = r.pull * Math.exp(-t * lerp(3.4, 1.7, i / CABLES));
      if (Math.abs(size) < 0.15) { rung.delete(key); return 0; }
      return size * Math.sin(2 * Math.PI * lerp(7, 3.2, i / CABLES) * t);
    };
    let landed = 0;
    /** Metres the outside lane has fallen back, and the time of the last frame. */
    let [fallen, before] = [22, 0];
    /** And how much further those already passed have, since the drive began. */
    const late = SLOWER.map(() => 0);
    /** The plane, for whoever flies, and where it was last looked at from. */
    const air = stunt();
    let seen: View;
    const gapOf = (k: number) => ((((k * EVERY - fallen) % ROUND) + ROUND) % ROUND) - TAIL;

    const draw = (now: number) => {
      const turn = inOut(part(scrolled, 0.02, TURNED));
      const going = part(scrolled, LEAVE, 1);
      // The still picture is of a moment with nobody in front of the car.
      const clock = (handover.t = reduced ? 48.2 : now / 1000);
      // On the road the camera is close, and the same step sideways is a big one.
      const close = lerp(1, 0.15, turn) * (1 - part(going, 0.6, 0.95));
      const shot = look(size, turn, going, [lean[0] * close, lean[1] * close]);
      const v = (seen = lens(shot));
      const { mast: m } = built;

      // The intro: the road runs in, the mast goes up it, the cable comes down.
      const road = inOut(part(intro, 0, 0.55));
      const rise = out(part(intro, 0.28, 0.72));
      const drop = inOut(part(intro, 0.55, 1));
      const there = part(intro, 0.62, 0.9);
      el.style.clipPath = road < 1 ? `inset(0 ${((1 - road) * 100).toFixed(2)}% 0 0)` : '';

      // The car, and who it shares the road with. Before the mast the outside
      // lane ends: by then whoever is in it has been passed, or has gone on.
      const lead = carAt(size, turn, going);
      const flies = !!garage.ride.flies;
      const x = flies ? planeAt(size, going) : lead;
      const fellows: Fellow[] = SLOWER.map((model, k) => {
        const gap = gapOf(k);
        const s = lead + gap + (gap > BESIDE ? 30 * going + 170 * going * going : -60 * going - late[k]);
        return { m: model, s, z: -slowLane(s, -LANE), rolled: clock * CRUISE + s };
      });
      const pose = (size?: number): Pose => (flies ? { ...flown(SHORE_AIR, x, clock * CRUISE, reduced ? 0 : 1 - part(going, 0.7, 0.95)), size } : { at: [x, 0, LANE], heading: 0, rolled: x + clock * CRUISE, size });
      const ctx = (p: Relay, car: Pose): Ctx => ({ ...NOTHING, scene: ahead(), road: ahead().road, w: size.w, h: size.h, shape: size.w / size.h, pen: p, v, s: x, t: clock, car });
      const c = ctx(pen, pose());
      const at = (z: number, s: number) => v.turn([s, 0.8, z])[2];
      const riders: Rider[] = [];
      if (there > 0) {
        // The bank's own road is the journey's: these are the ones on the deck.
        const edge = BANK + 8;
        for (const f of fellows) if (f.s < edge) riders.push({ z: f.z, ...vehicle(c, f.m, f.s, f.z, false, f.rolled) });
        for (const o of comers(clock, 0, { ahead: edge, behind: 90 })) {
          const two = TWO.has(o.model) ? 1.3 : 0;
          const z = HEAVY.has(o.model) ? slowLane(o.s, two - LANE) : -LANE;
          riders.push({ z, ...vehicle(c, o.model, o.s, z, true, clock * 13) });
        }
        if (!garage.lent && !flies) riders.push({ z: LANE, depth: at(LANE, x), draw: () => paint(c, []) });
      }
      // The plane: outside the cables as it comes in, and then one of those over the deck.
      const over = flies && !garage.lent && air.near > 0 ? air.over(pen, v, pose(), planeAt(size, 0), clock, 1) : null;
      if (over?.inside) riders.push({ z: 0, depth: at(0, x), draw: over.draw });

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
      if (reduced && intro) ahead().draw({ ...ctx(landPen, pose(0)), sky: 0 });
      drawBridge(pen, v, built, {
        t: clock, x, near: Math.min(30, v.eye[2] - 14),
        solids: rise < 1 ? mastOf(m, rise) : undefined,
        floor: () => flies || pen.path(trace(v, [[-90, 0.02, LANE], [Math.min(x - garage.ride.tail, BANK), 0.02, LANE]]), 'trail', there),
        cables: (side) => {
          if (side > 0) pen.path(pencil, 'detail', 0.24 * part(intro, 0.6, 1));
          pen.path(done[side], 'detail', side > 0 ? 1 : lerp(0.55, 1, turn));
          pen.path(live[side], 'red');
          if (side > 0 && drop) pen.path(string(CABLES - 1, 1, along(first, drop), drop >= 1), 'trail');
        },
        riders,
        flyer: !flies || garage.lent ? undefined : over && !over.inside ? { x: over.pose.at[0], draw: (where) => { if (where === 'over') over.draw(); } } : air.draw(pen, v, built, there > 0 ? 1 : 0, reduced ? STILL : undefined),
      });
      land.end();
      film.end();
      const spot = ends(along(first, 0.2));
      if (spot) note.setAttribute('transform', `translate(${spot[1][0].toFixed(1)} ${spot[1][1].toFixed(1)})`);

      // What is on the far bank, seen from here; and the shot it is left with.
      handover.beyond?.(v, { s: x, car: going > 0.9, more: fellows.filter((f) => f.s > BANK + 8), sky: part(turn, 0.45, 1), open: part(intro, 0.3, 0.75) });
      // Told from the car: in its own metres, and from where it points.
      const { at: o, heading = 0, bob = 0 } = pose();
      const [dx, dz, ca, sa] = [shot.at[0] - o[0], shot.at[2] - o[2], Math.cos(heading * DEG), Math.sin(heading * DEG)];
      handover.opening = { ...shot, at: [dx * ca + dz * sa, shot.at[1] - o[1] + bob, dz * ca - dx * sa], yaw: shot.yaw - heading };
      cloth.style.visibility = handover.beyond ? 'hidden' : '';
      garage.landing = { shot, pose: flies ? air.pose(built) : pose(), there: there > 0 && (!flies || air.on) };

      // The type and the row leave the drawing to itself.
      host.style.setProperty('--gone', part(scrolled, 0.03, 0.14).toFixed(3));
      host.style.setProperty('--past', part(going, 0.2, 0.42).toFixed(3));
      host.toggleAttribute('data-waiting', !reduced && intro === 1 && scrolled < 0.01);
      host.toggleAttribute('data-clear', scrolled > 0.14);
      host.toggleAttribute('data-end', scrolled > TURNED * 0.94 && going < 0.34);
      host.toggleAttribute('data-through', scrolled >= 1);
      if (count) count.textContent = String((drop >= 1 ? 1 : 0) + up);
    };

    measure();
    draw(performance.now());
    el.setAttribute('data-on', '');
    // The next chapter comes up under the pinned stage only when there is a
    // machine to open it: without one it would stay covered.
    host.toggleAttribute('data-live', !reduced);
    const ro = new ResizeObserver(() => { measure(); draw(performance.now()); });
    ro.observe(pin);
    ro.observe(title);
    ro.observe(row);
    // The pens' paths are theirs alone: whoever comes next starts on a clean sheet.
    const clear = () => { ro.disconnect(); layers.forEach((g) => g.replaceChildren()); };
    if (reduced) {
      // A still is drawn again when the car in it is another, once the showroom has let go of it; and there is none while that is open.
      let due = 0;
      const deaf = listen(() => { cancelAnimationFrame(due); due = requestAnimationFrame((now) => { intro = garage.open ? 0 : 1; draw(now); }); });
      return () => { cancelAnimationFrame(due); deaf(); clear(); };
    }

    // One loop while any of it is on screen; none once it is behind you.
    let raf = 0;
    const t0 = performance.now() + 200;
    let [moved, slow] = [0, 16];
    /** Nothing is drawn, and nothing has to be. */
    let blank = false;
    const loop = (now: number) => {
      raf = scrolled < 1 ? requestAnimationFrame(loop) : 0;
      const still = Math.abs(to[0] - lean[0]) < 0.02 && Math.abs(to[1] - lean[1]) < 0.004;
      // Nothing but traffic: half the frames are enough for that.
      const shut = garage.open && intro === 0;
      const rests = intro === 1 && still && !rung.size && !air.up && now - moved > 400;
      if ((rests && now - before < 30) || (shut && blank)) {
        // The frames there is nothing to draw in are for making the plane.
        if (!shut && garage.ride.flies) air.make(() => now + 11 - performance.now());
        return;
      }
      blank = shut;
      const dt = Math.min(100, now - before);
      before = now;
      // Frames that come late are drawn with less in them, a step at a time.
      if (!rests) slow = lerp(slow, dt, 0.03);
      if (slow > (handover.lite ? 34 : 22) && handover.lite < 2) { handover.lite = (handover.lite + 1) as Lite; slow = 16; }
      // While the showroom is open there is no bridge: it goes the way it came.
      if (garage.open) intro = Math.max(0, intro - dt / UNDO_MS);
      else if (intro < 1 && now > t0) {
        // A scroll before it is done hurries it along.
        intro = Math.max(clamp(intro + dt / INTRO_MS), part(scrolled, 0, 0.05));
        if (intro === 1) ring(`${CABLES - 1}1`, 9, now);
      }
      // Once we drive on, those ahead go at our pace, so that nobody is beside
      // us where the lane ends; those we have passed go on falling back.
      const on = part(scrolled, LEAVE, LEAVE + 0.03);
      const step = (FASTER * dt) / 1000;
      fallen += step * (1 - on);
      late.forEach((m, k) => { late[k] = gapOf(k) > BESIDE ? 0 : m + step * on; });
      lean = still ? to : [lerp(lean[0], to[0], 0.06), lerp(lean[1], to[1], 0.06)];
      if (garage.ride.flies) air.go(dt, scrolled, garage.open ? 'shut' : garage.lent ? 'lent' : intro < 1 ? 'soon' : 'free', size.w < size.h, seen, built); else air.stop();
      if (air.up) air.make(() => now + 8 - performance.now());
      draw(now);
    };
    const wake = () => { moved = performance.now(); if (!raf) { air.back(scrolled); before = moved; raf = requestAnimationFrame(loop); } };
    wake();
    const scroll = scrollAnimate(el, {
      props: { rotate: [0, 0] },
      triggerElement: host,
      trigger: { start: 'top top', end: 'bottom bottom' },
      easing: 'linear',
      onProgress: (p: number) => { scrolled = garage.scrolled = p; wake(); },
    });

    // The cursor walks the viewpoint a little way round the bridge, and plucks
    // every string it crosses, harder the faster it goes.
    let last: P2 | null = null;
    const cross = (a: P2, b: P2, c: P2, e: P2) => {
      const turnOf = (p: P2, q: P2, r: P2) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      return turnOf(a, b, c) * turnOf(a, b, e) < 0 && turnOf(c, e, a) * turnOf(c, e, b) < 0;
    };
    const onMove = (e: PointerEvent) => {
      const box = pin.getBoundingClientRect();
      const at: P2 = [e.clientX - box.left, e.clientY - box.top];
      // Degrees round it, and metres up.
      if (e.pointerType === 'mouse') to = [(at[0] / size.w - 0.5) * 11, (0.5 - at[1] / size.h) * 1.6];
      if (last) {
        const from = last;
        const pull = Math.min(11, 3 + Math.hypot(at[0] - from[0], at[1] - from[1]) * 0.25);
        strings.forEach(([p, q], key) => {
          if (cross(from, at, p, q)) ring(key, at[1] > from[1] ? pull : -pull, performance.now());
        });
      }
      last = at;
    };
    const onLeave = () => { to = [0, 0]; last = null; };
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      scroll.destroy();
      clear();
    };
  }, [stage, reduced, gzipKb]);

  return (
    <>
      <div ref={sky} className="he-sky" aria-hidden="true" />
      <svg ref={svg} className="br" aria-hidden="true" focusable="false">
        <g className="br-land jn-svg" />
        <g className="br-all jn-svg" />
        <g className="br-note">
          <circle r="3.4" />
          <path d="M0 0L-24 -54H-216" />
          <text x="-216" y="-64">Scroll to draw the rest ↓</text>
        </g>
      </svg>
    </>
  );
}
