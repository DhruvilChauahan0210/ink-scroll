'use client';

import './garage.css';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { FEET } from './journey/film';
import { FLY, garage, listen, pick, reopen, RIDES, state } from './journey/garage';
import { LANE, shadow } from './journey/land';
import { drawPlane, drawShade } from './journey/plane';
import { drawModel, type Pose } from './journey/solid';
import { face, Inker, lerp, part, trace, view, type P3, type Shot } from './journey/stage';
import { SHORE } from './journey/stops/shore';

/**
 * The showroom: on a first visit three cars and a plane draw themselves on their
 * turntables where the bridge will be, and the one that is picked goes there in
 * one move, from its own camera to the bridge's: a car while the road runs in
 * under it, the plane into the lap it flies under the deck. Scrolling on takes
 * the car that is there. Whoever has picked is not asked again, and can change it
 * from the line over the headline.
 */

const RM = '(prefers-reduced-motion: reduce)';
const watch = (cb: () => void) => {
  const mq = window.matchMedia(RM);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useReduced = () => useSyncExternalStore(watch, () => window.matchMedia(RM).matches, () => false);
/** Which car, and whether the showroom is open; nothing until the page is alive. */
const useGarage = () => useSyncExternalStore(listen, state, () => '').split(' ');

/** As in the stylesheet. */
const UPRIGHT = '(max-width: 719.98px) and (orientation: portrait)';
/** In a sentence: "the race coupe", but "the SUV". */
const within = (name: string) => name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());

const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 3;

/** How a car stands: its front and its side, from a little over it. Degrees and metres. */
const [YAW, PITCH, DIST] = [-37, 11, 15];
/** Metres from the middle of its turntable to the edge, and the height of whatever is the tallest on one so wide. */
const room = (flies?: boolean) => (flies ? { ring: 5.5, tall: 4.7 } : { ring: 2.72, tall: 2.92 });
/** Milliseconds: a car draws itself, and the next one starts. */
const [DRAW, NEXT] = [1300, 170];
/** Degrees a second, for one that is looked at. */
const TURN = 26;

const DEG = Math.PI / 180;
/** Between two cameras: round the car and not through it, which keeps its place on the way from one spot on the screen to the other. */
function passage(a: Shot, b: Shot, car: P3, t: number): Shot {
  const [p, q] = [view(a), view(b)];
  const polar = (e: P3): P3 => { const [x, y, z] = [e[0] - car[0], e[1] - car[1], e[2] - car[2]]; const r = Math.hypot(x, y, z); return [r, Math.atan2(-x, z), Math.asin(y / r)]; };
  const [m, n] = [polar(p.eye), polar(q.eye)];
  const r = 1 / lerp(1 / m[0], 1 / n[0], t);
  const [turn, up] = [lerp(m[1], n[1], t), lerp(m[2], n[2], t)];
  const eye: P3 = [car[0] - Math.sin(turn) * Math.cos(up) * r, car[1] + Math.sin(up) * r, car[2] + Math.cos(turn) * Math.cos(up) * r];
  const [yaw, pitch] = [lerp(a.yaw, b.yaw, t), lerp(a.pitch, b.pitch, t)];
  const size = Math.exp(lerp(Math.log((a.scale * a.dist) / m[0]), Math.log((b.scale * b.dist) / n[0]), t));
  const shot: Shot = {
    at: [eye[0] + Math.sin(yaw * DEG) * Math.cos(pitch * DEG) * r, eye[1] - Math.sin(pitch * DEG) * r, eye[2] - Math.cos(yaw * DEG) * Math.cos(pitch * DEG) * r],
    yaw, pitch, roll: 0, dist: r, scale: size, cx: 0, cy: 0,
  };
  const [f, g, h] = [p.flat(p.turn(car)), q.flat(q.turn(car)), view(shot)];
  const now = h.flat(h.turn(car));
  return { ...shot, cx: lerp(f[0], g[0], t) - now[0], cy: lerp(f[1], g[1], t) - now[1] };
}

export function Garage() {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const [id, door] = useGarage();
  const open = door === 'open';
  const ride = RIDES.find((r) => r.id === id) ?? RIDES[0];

  useEffect(() => {
    const el = host.current;
    const pin = el?.parentElement;
    const svg = el?.querySelector('svg');
    const title = pin?.querySelector<HTMLElement>('.he-title');
    const row = pin?.querySelector<HTMLElement>('.he-row');
    const cta = row?.querySelector<HTMLElement>('.he-cta');
    const set = el?.querySelector<HTMLElement>('.gr-set');
    if (!el || !pin || !svg || !title || !row || !cta || !set) return;
    const cells = Array.from(set.querySelectorAll<HTMLElement>('.gr-car'));
    const groups = Array.from(svg.querySelectorAll('g'));
    const pens = groups.map((g) => new Inker(g));

    /** Where each car stands on the screen, and the pixels to a metre there. */
    let spots: { x: number; y: number; m: number }[] = [];
    const measure = () => {
      const [w, h] = [pin.clientWidth, pin.clientHeight];
      set.style.top = `${title.offsetTop + title.offsetHeight}px`;
      // On an upright phone the sentence makes room for it, down to the two buttons.
      set.style.bottom = `${h - row.offsetTop - (window.matchMedia(UPRIGHT).matches ? cta.offsetTop - 14 : 0)}px`;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const box = pin.getBoundingClientRect();
      spots = cells.map((c, i) => {
        const { ring, tall } = room(RIDES[i].flies);
        const bay = c.querySelector('.gr-bay')!.getBoundingClientRect();
        const m = Math.min(bay.width / (ring * 2 + 0.1), bay.height / tall);
        return { x: bay.left - box.left + bay.width / 2, y: bay.bottom - box.top - m * ring * Math.sin(PITCH * DEG) - 2, m };
      });
      for (const p of pens) { p.w = w; p.h = h; }
    };

    const cars = RIDES.map(() => ({ yaw: YAW, keen: 0, drawn: 0 }));
    /** Which is looked at, and which has been picked; how far it has got, and how far it is on the way back in. */
    let [eyed, fly, home] = [-1, 0, 0];
    let [raf, before, since] = [0, 0, 0];
    let shown = false;

    const draw = () => {
      const { landing } = garage;
      /** Where the picked one goes. The others stand where that is as well, each before a camera of its own. */
      const to: Pose = landing?.pose ?? { at: [0, 0, LANE] };
      const mine = RIDES.indexOf(garage.ride);
      cars.forEach((car, i) => {
        const pen = pens[i];
        const { x: cx, y: cy, m } = spots[i];
        const p = car.drawn;
        const { flies, long, wide, car: model } = RIDES[i];
        const { ring: rim } = room(flies);
        /** The plane stands on its wheels here, and is told by its middle there. */
        const at: P3 = [to.at[0], to.at[1] - (flies ? FEET : 0), to.at[2]];
        const [x, floor, z] = at;
        pen.begin();
        let shot: Shot = { at, yaw: car.yaw - 46 * (1 - out(p)), pitch: PITCH, roll: 0, dist: DIST, scale: m, cx, cy };
        const gone = i === mine ? inOut(fly) : 0;
        if (gone && landing) shot = passage({ ...shot, yaw: ((((shot.yaw + 180) % 360) + 360) % 360) - 180 }, landing.shot, at, gone);
        const v = view(shot);
        const there = p * (1 - part(fly, 0, 0.35));
        // The turntable: a ring with a mark every ten degrees; the one that is looked at has its ring drawn in red.
        if (there > 0) {
          const spot = (a: number, r: number): P3 => [x + Math.cos(a * DEG) * r, floor, z + Math.sin(a * DEG) * r];
          const ring = (r: number, share = 1, from = 0) => Array.from({ length: Math.ceil(72 * share) + 1 }, (_, k) => spot(from + Math.min(k * 5, 360 * share), r));
          pen.path(face(v, ring(rim)), 'dark', there);
          pen.path(trace(v, ring(rim)), 'thin', there);
          pen.path(Array.from({ length: 36 }, (_, k) => trace(v, [spot(k * 10, rim), spot(k * 10, rim * (k % 9 ? 0.967 : 0.912))])).join(''), 'thin', there);
          if (car.keen > 0.01) pen.path(trace(v, ring(rim, car.keen, 90 + shot.yaw)), 'red', there);
        }
        if (flies) {
          // Off its wheels, and into the lap it is flying there by then.
          const by = (a = 0) => a * gone;
          const pose: Pose = { at: [x, floor + FEET, z], heading: by(to.heading), pitch: by(to.pitch), roll: by(to.roll), size: lerp(1, to.size ?? 1, gone) };
          if (p > 0.4) drawShade(pen, v, pose, floor, 0.9 * part(p, 0.4, 1) * (1 - part(gone, 0, 0.3)));
          if (p > 0) drawPlane(pen, v, pose, gone * 2.4, 1);
        } else {
          if (p > 0.4) shadow(pen, v, SHORE.road, x, LANE, long, wide, part(p, 0.4, 1));
          if (p > 0) drawModel(pen, v, model, { at, heading: 0, rolled: x + home * 5 });
        }
        pen.end();
        // Every line grows from its own beginning; the metal comes in behind them.
        const g = groups[i];
        g.style.strokeDasharray = p < 1 ? `${(m * 7 * p * p).toFixed(1)} 9999` : '';
        g.style.fillOpacity = p < 1 ? part(p, 0.35, 0.9).toFixed(3) : '';
        g.toggleAttribute('data-off', !garage.open && i !== mine);
      });
    };
    const wipe = () => { for (const p of pens) { p.begin(); p.end(); } shown = false; };

    const loop = (now: number) => {
      const dt = before ? Math.min(60, now - before) : 16;
      before = now;
      raf = requestAnimationFrame(loop);
      let busy = !shown;
      if (garage.open) {
        // Somebody who only scrolls takes the car that is there.
        if (garage.scrolled > 0.004) { pick(garage.ride, false); return; }
        since += dt;
        if (fly > 0) { fly = Math.max(0, fly - dt / (FLY * 0.6)); busy = true; }
        cars.forEach((car, i) => {
          const t = Math.min(1, Math.max(car.drawn, (since - 150 - i * NEXT) / DRAW, 0));
          if (t !== car.drawn) { car.drawn = t; busy = true; }
        });
      } else if (garage.lent) {
        cars.forEach((car) => { car.drawn = Math.max(car.drawn, 1); });
        fly = Math.min(1, Math.max(fly + dt / FLY, part(garage.scrolled, 0, 0.04)));
        home = fly;
        busy = true;
        // Its place on the bridge is there to take it.
        if (fly >= 1 && garage.landing?.there) { garage.lent = false; busy = false; since = 0; }
      } else {
        // The bridge has had a frame to draw it in.
        wipe();
        cars.forEach((car) => { car.yaw = YAW; car.keen = 0; });
        cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      cars.forEach((car, i) => {
        const on = garage.open && i === eyed ? 1 : 0;
        if (Math.abs(car.keen - on) > 0.002) { car.keen = lerp(car.keen, on, 1 - Math.exp(-dt / 170)); busy = true; } else car.keen = on;
        if (!garage.open) return;
        if (on) { car.yaw += (TURN * dt * car.keen) / 1000; busy = true; return; }
        // Back the short way.
        const off = ((((car.yaw - YAW + 180) % 360) + 360) % 360) - 180;
        if (Math.abs(off) > 0.05) { car.yaw = YAW + off * Math.exp(-dt / 260); busy = true; } else car.yaw = YAW;
      });
      if (busy) { draw(); shown = true; }
    };

    /** Without motion it is a page of four pictures, and the next one is of the bridge. */
    const still = () => {
      if (garage.open) { cars.forEach((c) => { c.drawn = 1; }); fly = 0; measure(); draw(); } else { garage.lent = false; wipe(); }
    };
    const changed = () => {
      if (reduced) { still(); return; }
      if (raf || !(garage.open || garage.lent)) return;
      // Called back: the car comes from the bridge, and the others draw themselves again.
      if (garage.scrolled < 0.004 && garage.landing?.there) {
        const mine = RIDES.indexOf(garage.ride);
        cars.forEach((c, i) => { c.drawn = i === mine ? 1 : 0; });
        fly = 1;
      }
      since = 0;
      before = 0;
      measure();
      raf = requestAnimationFrame(loop);
    };
    const look = (e: Event) => { eyed = cells.findIndex((c) => c.contains(e.target as Node)); };
    const away = () => { eyed = -1; };
    set.addEventListener('pointerover', look);
    set.addEventListener('pointerleave', away);
    set.addEventListener('focusin', look);
    set.addEventListener('focusout', away);
    const deaf = listen(changed);
    const ro = new ResizeObserver(() => { measure(); if (garage.open) { shown = false; if (reduced) still(); } });
    for (const s of [pin, title, row]) ro.observe(s);
    measure();
    changed();
    return () => {
      cancelAnimationFrame(raf);
      deaf();
      ro.disconnect();
      set.removeEventListener('pointerover', look);
      set.removeEventListener('pointerleave', away);
      set.removeEventListener('focusin', look);
      set.removeEventListener('focusout', away);
      groups.forEach((g) => g.replaceChildren());
    };
  }, [reduced]);

  /** Whoever got here by keyboard goes on from where the choice is now. */
  const byKeys = useRef(false);
  useEffect(() => {
    if (!byKeys.current) return;
    byKeys.current = false;
    host.current?.closest('.he')?.querySelector<HTMLElement>('.gr-switch')?.focus({ preventScroll: true });
  }, [open]);
  const take = (r: typeof ride, detail: number) => { byKeys.current = detail === 0; pick(r, true); };

  return (
    <div ref={host} className="gr" data-open={open || undefined} onKeyDown={(e) => { if (e.key === 'Escape' && open) take(ride, 0); }}>
      <svg className="gr-svg jn-svg" aria-hidden="true" focusable="false">{RIDES.map((r) => <g key={r.id} />)}</svg>
      <div className="gr-set" role="group" aria-labelledby="gr-ask" inert={!open}>
        <p className="gr-ask" id="gr-ask">What are we taking? <span>Or scroll, and take the {within(ride.name)}.</span></p>
        {RIDES.map((r) => (
          <button key={r.id} type="button" className="gr-car" onClick={(e) => take(r, e.detail)}>
            <span className="gr-bay" />
            <b>{r.name}</b>
            <span className="gr-says">{r.says}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** In the line over the headline, once there is something to change. */
export function CarSwitch() {
  const [id, door] = useGarage();
  const ride = RIDES.find((r) => r.id === id);
  if (!ride) return null;
  const change = (keys: boolean) => {
    const go = () => {
      reopen();
      if (keys) requestAnimationFrame(() => document.querySelectorAll<HTMLElement>('.gr-car')[RIDES.indexOf(garage.ride)]?.focus({ preventScroll: true }));
    };
    if (garage.scrolled < 0.004) { go(); return; }
    // The showroom is at the top of the page.
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const until = performance.now() + 2500;
    const wait = () => { if (garage.scrolled < 0.004) go(); else if (performance.now() < until) requestAnimationFrame(wait); };
    wait();
  };
  return (
    <button type="button" className="gr-switch" disabled={door === 'open'} onClick={(e) => change(e.detail === 0)}>
      {ride.name} <u>Change car</u>
    </button>
  );
}
