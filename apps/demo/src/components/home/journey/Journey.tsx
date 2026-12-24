'use client';

import './journey.css';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ahead, enough } from './ahead';
import { Easel, frail } from './easel';
import { cabinOf, garage, listen, state } from './garage';
import { handover } from './link';
import { posters } from './posters';
import { legs, slung } from './props';
import { seat } from './rail/seat';
import { drive, flown, scenes, shoot, type Ctx, type Facts, type Room, type Scene, type Side } from './scenes';
import type { Pose } from './solid';
import { clamp, corners, Inker, laid, lerp, part, Relay, soft, view, type Lite, type P2, type View } from './stage';

/**
 * The journey. One car goes down the whole page, and each chapter is a place on
 * its way. A `Stretch` between two chapters leaves the screen to the film; the
 * chapter before it is let go onto the board, wall or screen it was on, and the
 * next is brought up on its own. All of it comes from the scroll: go back, and
 * the car backs up. While the page is still so is the car: whoever comes the other
 * way goes by, and a plane rides the air it is in.
 */

const RM = '(prefers-reduced-motion: reduce)';
const watch = (cb: () => void) => {
  const mq = window.matchMedia(RM);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};

/** The clock the air under a plane goes by, in units a second; less, the faster the page moves. */
const CRUISE = 5.5;

/** A move tied to the scroll, where the browser has that. */
type Tied = new (o: { source: Element; axis: 'y' }) => AnimationTimeline;

/** A scene on the page: where each unit of its time starts, in scroll. */
type Reel = { scene: Scene; marks: number[]; before: HTMLElement | null; after: HTMLElement | null };

export function Journey({ facts }: { facts: Facts }) {
  const under = useRef<SVGSVGElement>(null);
  const above = useRef<SVGSVGElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const reduced = useSyncExternalStore(watch, () => window.matchMedia(RM).matches, () => true);

  useEffect(() => {
    const el = under.current;
    const top = above.current;
    const sign = hud.current;
    const home = el?.closest<HTMLElement>('.home');
    if (!el || !top || !sign || !home || reduced) return;
    const film = new Inker(el);
    const over = new Inker(top);
    const pen = new Relay(film);
    /** What some machines are given instead of elements: a slow one once it has shown that it is one, a frail one as soon as the page is up. */
    let easel: Easel | null | undefined;
    const hire = () => { if (easel === undefined) { easel = Easel.for([el, top]); easel?.fit(room.w, room.h); } };
    const ease = (lite: Lite) => {
      handover.lite = film.lite = over.lite = lite;
      el.dataset.lite = top.dataset.lite = `${lite}`;
      if (easel) easel.forget(); else hire();
    };
    const far = sign.querySelector<HTMLElement>('[data-far]')!;
    const stop = sign.querySelector<HTMLElement>('[data-stop]')!;
    const hero = home.querySelector<HTMLElement>('.he');
    /** A finger scrolls the page by itself: there the sections slide, and nothing is hung on anything. */
    const hangs = window.matchMedia('(pointer: fine)').matches;
    const live = Array.from(home.querySelectorAll<HTMLElement>('[data-live]:not(.he)'));
    live.forEach((s) => s.setAttribute('data-open', ''));

    let room: Room = { w: 1, h: 1, shape: 1.6, dial: null, facts };
    let page = 1;
    /** How far down the page the opening is behind you. */
    let landed = 0;
    let reels: Reel[] = [];
    /** Sections with no ground of their own: the journey goes on behind them. */
    let opens: { el: HTMLElement; rail: boolean; top: number; foot: number }[] = [];
    /** The plates by the road stand on legs of their own, each part of its plate: nothing can move one without the other. */
    const plates = Array.from(home.querySelectorAll<HTMLElement>('.tk-head, .tk-card')).map((on) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'jn-svg jn-legs');
      svg.setAttribute('aria-hidden', 'true');
      on.append(svg);
      return { on, svg, wide: 0, high: 0, top: 0 };
    });
    let ground = '';
    /** Lets the legs down to the ground, `y` down the screen, at so many pixels to the metre; where there is no ground, two drones have it, `over` pixels above it; and a train has a wagon under each. */
    const plant = (y: number, metre: number, over = 0, how = legs) => {
      const now = `${y.toFixed(1)} ${metre.toFixed(2)} ${over}`;
      if (now === ground) return;
      ground = now;
      for (const { svg, wide, high, top } of plates) svg.innerHTML = (over ? slung(wide, Math.max(24, Math.min(over, top - 84))) : how(wide, high, y - top, metre)).map(([ink, d]) => `<path class="jn-${ink}" d="${d}"/>`).join('');
    };
    const heights = new Map<HTMLElement, number>();
    /**
     * A section that hangs in the world is where the picture has it, and the page
     * goes on moving under it: also in the frames there is no new picture for.
     * Taken out of it only with the pictures, the scroll would make it jump up
     * and down on its board; so it is taken out the moment the page has scrolled:
     * here, in the same frame, when it is our own smooth scroll that did it
     * (`led`), and otherwise, as when somebody drags the scrollbar, by the
     * browser, which does not wait for us then. Each is a frame late at the
     * other's work. `at` is the scroll the section is in its own place at.
     */
    type Held = { at: number; by: Animation | null };
    const held = new Map<HTMLElement, Held>();
    const { ScrollTimeline } = window as unknown as { ScrollTimeline?: Tied };
    let led = false;
    const grip = (g: Held, s: HTMLElement) => {
      if (led && g.by) { g.by.cancel(); g.by = null; }
      if (g.by) return;
      s.style.translate = `0 ${(window.scrollY - g.at).toFixed(2)}px`;
      if (!led && ScrollTimeline) g.by = s.animate({ translate: [`0 ${-g.at}px`, `0 ${page - g.at}px`] }, { timeline: new ScrollTimeline({ source: document.documentElement, axis: 'y' }), fill: 'both' });
    };
    const hold = (s: HTMLElement, at: number) => {
      const was = held.get(s);
      if (was?.at === at) return;
      was?.by?.cancel();
      const g: Held = { at, by: null };
      held.set(s, g);
      grip(g, s);
    };
    const onScrolled = (e: Event) => { led = (e as CustomEvent<boolean>).detail; held.forEach(grip); };
    const free = (s: HTMLElement | null) => {
      if (!s) return;
      const was = held.get(s);
      if (was) { was.by?.cancel(); s.style.translate = ''; held.delete(s); }
      if (s.style.transform || s.style.opacity || s.style.clipPath || s.style.visibility) s.style.transform = s.style.transformOrigin = s.style.clipPath = s.style.opacity = s.style.visibility = s.style.willChange = '';
    };
    /** One look at a scene, with nothing drawn: only to know what is in it. */
    const glance = (scene: Scene, q: number) => {
      const { car, s } = drive(scene, q, 0, 0, 0);
      const { star } = handover;
      handover.star = null;
      try {
        scene.draw({ ...room, scene, pen: new Relay({ lite: film.lite, w: room.w, h: room.h, path() {}, word() {} }), v: view(shoot(scene, q, car, room, null)), q, s, t: 0, speed: 0, page: 0, road: scene.road, car: garage.open ? { ...car, size: 0 } : car, far: '', stop: '', plates: null, lift() {}, front() {} });
      } finally { handover.star = star; }
    };
    /** The car, once there is one, and then the road from here on: all of it is got ready while the page is idle. */
    const ready = () => {
      const here = Math.max(0, reels.findIndex((r) => r.marks[r.marks.length - 1] > window.scrollY));
      const looks = [...reels.slice(here), ...reels.slice(0, here)].flatMap(({ scene }) => {
        const end = scene.keys[scene.keys.length - 1].q;
        return Array.from({ length: Math.ceil(end / 0.1) + 1 }, (_, i) => () => glance(scene, Math.min(end, i * 0.1)));
      });
      ahead(`${state()} ${room.shape.toFixed(2)}`, garage.open ? [] : cabinOf(room.shape), looks);
    };
    const measure = () => {
      reels.forEach((r) => { free(r.before); free(r.after); });
      live.forEach(free);
      const [w, h] = [Math.min(window.innerWidth, document.documentElement.clientWidth), window.innerHeight];
      page = Math.max(1, document.documentElement.scrollHeight - h);
      landed = hero ? hero.offsetTop + hero.offsetHeight - h : 0;
      const y = window.scrollY;
      const face = home.querySelector<HTMLElement>('.cal-svg');
      const pin = home.querySelector<HTMLElement>('.cal-pin') ?? face?.closest<HTMLElement>('section');
      let dial: Room['dial'] = null;
      if (face && pin) {
        const [a, b] = [face.getBoundingClientRect(), pin.getBoundingClientRect()];
        dial = { x: a.left + a.width / 2, y: a.top - b.top + a.height / 2, r: a.width * 0.352 };
      }
      room = { w, h, shape: w / h, dial, facts, slides: !hangs };
      posters.cards = !hangs;
      for (const p of [film, over]) { p.w = w; p.h = h; }
      easel?.fit(w, h);
      const gaps = Array.from(home.querySelectorAll<HTMLElement>('[data-stretch]'));
      reels = [];
      for (const scene of scenes()) {
        const own = gaps.filter((g) => g.dataset.stretch === scene.id);
        if (!own.length) continue;
        const marks: number[] = [];
        own.forEach((g, i) => {
          const r = g.getBoundingClientRect();
          const [t, b] = [r.top + y, r.bottom + y];
          // A section that hangs is let go from its last screen, and brought up
          // for its first; one that slides is out of the way before it starts.
          const first = scene.from ? (hangs ? t - h : t) : t;
          marks.push(i ? t - h : first, i < own.length - 1 ? b : scene.to && !hangs ? b - h : b);
        });
        const sibling = (n: Element | null) => (n instanceof HTMLElement && !n.matches('[data-stretch]') ? n : null);
        reels.push({ scene, marks, before: scene.from ? sibling(own[0].previousElementSibling) : null, after: scene.to ? sibling(own[own.length - 1].nextElementSibling) : null });
      }
      opens = live.map((s) => { const b = s.getBoundingClientRect(); return { el: s, rail: s.dataset.live === 'rail', top: b.top + y, foot: b.bottom + y - h }; });
      const sheet = plates[0]?.on.closest('section, .tk-stage')?.querySelector('.tk-pin')?.getBoundingClientRect().top ?? 0;
      for (const p of plates) { p.svg.replaceChildren(); [p.wide, p.high, p.top] = [p.on.offsetWidth, p.on.offsetHeight, p.on.getBoundingClientRect().top - sheet]; }
      ground = '';
      heights.clear();
      for (const r of reels) for (const s of [r.before, r.after]) if (s) heights.set(s, s.offsetHeight);
      for (const s of [el, top]) s.setAttribute('viewBox', `0 0 ${w} ${h}`);
      ready();
    };

    /** An open section comes in with the journey, not up the page: plates from down the road, the sky's page out of the dark. */
    const bring = (y: number) => {
      for (const { el: s, rail, top: t, foot: b } of opens) {
        const off = y < t ? y - t : y > b ? y - b : 0;
        if (!off) { free(s); continue; }
        const { w, h } = room;
        const far = Math.abs(off) / (rail ? h * 0.24 : h * 0.2);
        if (far >= 1 || !hangs || (rail && w < 900)) { free(s); if (hangs && Math.abs(off) < h && !(rail && w < 900)) { s.style.visibility = 'hidden'; s.style.opacity = '0'; } continue; }
        s.style.visibility = '';
        hold(s, off < 0 ? t : b);
        s.style.transform = rail ? `translateX(${(-Math.sign(off) * far * w).toFixed(1)}px)` : '';
        s.style.opacity = rail ? '' : (1 - far).toFixed(3);
      }
    };

    /**
     * The library measures a section where it lies on the page. Until it has
     * (after a load, or 150 ms after a resize) nothing is hung: measured on its
     * board, a section's strokes would keep the board's place once it landed.
     */
    let settled = performance.now() + 450;
    /** Frames drawn since the load: a slow machine gets as many as a fast one. */
    let frames = 0;
    /** Out of sight, whatever it was hung on. */
    const away = (s: HTMLElement) => { if (s.style.visibility !== 'hidden') { free(s); s.style.visibility = 'hidden'; s.style.opacity = '0'; } };
    /** Hangs a section on its place in the world, by the corner of its first screen or its last: once `acts` are done, which is when the frame is seen. */
    const hang = (s: HTMLElement, side: Side, scene: Scene, v: View, car: Pose, along: number, there: number, acts: (() => void)[]): boolean => {
      const none = () => { acts.push(() => away(s)); return false; };
      const place = scene[side]?.(room, car, along);
      if (!place) return false;
      const { w, h } = room;
      const pts = corners(place).map(v.turn);
      const tall = heights.get(s) ?? s.offsetHeight;
      const lift = side === 'from' ? tall - h : 0;
      if (performance.now() < settled || frames < 12 || pts.some((p) => p[2] > v.near)) return none();
      const flat = pts.map((p): P2 => { const [a, b] = v.flat(p); return [a, b]; });
      const wide = Math.hypot(flat[1][0] - flat[0][0], flat[1][1] - flat[0][1]) / w;
      const on = part(wide, 0.05, 0.1) * there;
      const facing = (flat[1][0] - flat[0][0]) * (flat[3][1] - flat[0][1]) - (flat[1][1] - flat[0][1]) * (flat[3][0] - flat[0][0]) > 0;
      if (on <= 0 || !facing || Math.min(...flat.map((p) => p[0])) > w || Math.max(...flat.map((p) => p[0])) < 0) return none();
      const marks = reels.find((r) => r.scene === scene)!.marks;
      const mark = side === 'from' ? marks[0] : marks[marks.length - 1];
      const matrix = laid(w, h, flat);
      const d = room.dial;
      const round = d && s.querySelector('.cal-svg');
      // The watch is seen in the clock's face, and the face opens onto the page.
      const clip = round
        ? `circle(${lerp(d.r * 1.02, Math.hypot(w, h), part(wide, 0.62, 1) ** 2).toFixed(1)}px at ${d.x.toFixed(1)}px ${(lift + d.y).toFixed(1)}px)`
        : side === 'from' ? `inset(${lift}px 0 0 0)` : `inset(0 0 ${tall - h}px 0)`;
      acts.push(() => {
        s.style.visibility = '';
        s.style.willChange = 'transform';
        s.style.transformOrigin = `0 ${lift}px`;
        s.style.transform = matrix;
        hold(s, mark);
        s.style.opacity = on < 1 ? on.toFixed(3) : '';
        s.style.clipPath = clip;
      });
      return true;
    };

    let raf = 0;
    let [before, lastY, lastS, lastId, still, touched] = [0, window.scrollY, 0, '', 0, 0];
    let [speed, push, spin, slow] = [0, 0, 0, 16];
    let [mx, my, ax, ay] = [0, 0, 0, 0];

    /** Draws a frame. `acts` are what the page has to do as it is seen. */
    const shootAt = (scene: Scene, q: number, v: View | null, t: number): { s: number; acts: (() => void)[] } => {
      const acts: (() => void)[] = [];
      const end = Math.ceil(scene.keys[scene.keys.length - 1].q);
      const { car, s } = drive(scene, q, spin, push, part(q, 0.02, 0.2) * (1 - part(q, end - 0.2, end - 0.02)));
      const own = scene.stops.find(([until]) => q <= until) ?? scene.stops[scene.stops.length - 1];
      const says = `${Math.max(0, Math.round((own[2] - s) / 10) * 10)} m`;
      if (!v) {
        const shot = shoot(scene, q, car, room, scene === scenes()[0] ? handover.opening : null);
        // It leans with the cursor, and otherwise stands as still as the world. Square on to a page.
        const set = part(q, 0.05, 0.2) * (1 - part(q, end - 0.22, end - 0.06));
        // Less of it from the seat, and none from straight above: a little at a time on the way there.
        const small = lerp(0.35, 1, soft(part(shot.dist, 4, 9)));
        shot.yaw += ax * 5 * set * small;
        shot.pitch += ay * 2.4 * set * small * (1 - soft(part(shot.pitch, 46, 70)));
        v = view(shot);
      }
      const reel = reels.find((r) => r.scene === scene);
      const y = window.scrollY;
      const hung: Record<Side, boolean> = { from: false, to: false };
      if (reel && hangs) {
        // Too far from its board to be read: put away, not left where the last frame had it.
        const { before: b, after: a } = reel;
        const { early = end / 2, late = 0.62 } = scene;
        if (b && scene.from) { if (q < early) hung.from = hang(b, 'from', scene, v, car, s, scene.early ? 1 - part(q, early - 0.07, early) : 1, acts); else acts.push(() => away(b)); }
        if (a && scene.to) { if (q > end - late) hung.to = hang(a, 'to', scene, v, car, s, scene.late ? part(q, end - late, end - late + 0.07) : 1, acts); else acts.push(() => away(a)); }
      }
      const there = scene.id === 'under' && room.w >= 900 && opens.some((o) => o.rail && Math.abs(clamp(y, o.top, o.foot) - y) < room.h * 0.24);
      pen.now = film;
      const c: Ctx = { ...room, scene, pen, v, q, s, t, speed: Math.abs(speed), page: clamp(y / page), road: scene.road, car, far: says, stop: own[1], plates: there ? (at, metre, over, how) => { acts.push(() => plant(at, metre, over, how)); } : null, lift: (side) => { if (hung[side]) pen.now = over; }, front: () => { pen.now = over; } };
      scene.draw(c);
      if (far.textContent !== says) far.textContent = says;
      if (stop.textContent !== own[1]) stop.textContent = own[1];
      sign.style.opacity = (part(q, 0.2, 0.3) * (1 - part(q, end - 0.4, end - 0.3)) * (scene.cabin?.some(([a, b]) => q > a + 0.06 && q < b - 0.04) || (end > 1 && Math.abs(q - 1.5) < 0.85) || v.shot.pitch > 50 ? 0 : 1)).toFixed(3);
      const { star } = handover;
      if (star) { const out = star.gone > 0; acts.push(() => { star.pin.toggleAttribute('data-loose', out); }); }
      return { s, acts };
    };

    // What is past the opening, for as long as that is what you are on.
    handover.beyond = (v, { s, car, sky, open }) => {
      const [scene] = scenes();
      if (reels[0]?.scene !== scene) return;
      const lite = Math.max(film.lite, handover.lite) as Lite;
      if (lite && lite !== film.lite) ease(lite);
      easel?.rest();
      film.begin();
      over.begin();
      el.style.opacity = open.toFixed(3);
      pen.now = film;
      const t = handover.t;
      const who: Pose = scene.high ? flown(scene, s) : garage.ride.rails ? seat(scene.road, s) : { at: scene.road.side(s, scene.lane(s)), heading: scene.road.at(s).h, rolled: s + spin };
      scene.draw({ ...room, scene, pen, v, q: 0, s, t, speed: 0, page: 0, road: scene.road, car: car ? who : { ...who, size: 0 }, sky, far: '', stop: '', plates: null, lift: () => {}, front: () => {} });
      film.end();
      over.end();
    };

    const frame = (now: number) => {
      raf = 0;
      easel?.show();
      const y = window.scrollY;
      const { star } = handover;
      if (y !== lastY || (star && star.gone > 0 && star.gone < 1)) touched = now;
      // While nobody scrolls, and no star falls, only others are on the move: half the frames are enough for that.
      const rests = now - touched > 500;
      if ((rests && now - before < 30) || easel?.busy) { raf = requestAnimationFrame(frame); return; }
      frames++;
      const dt = clamp((now - before) / 1000, 0.001, 0.1);
      before = now;
      const t = (handover.t = now / 1000);
      // Where sections slide, the scene stands still under the one that leaves and the one that comes.
      const under = hangs ? 0 : room.h;
      const reel = reels.find((r) => y >= r.marks[0] - (r.scene.from ? under : 0) && y <= r.marks[r.marks.length - 1] + (r.scene.to ? under : 0));
      for (const r of reels) if (r !== reel) { if (r.before !== reel?.after) free(r.before); if (r.after !== reel?.before) free(r.after); }
      bring(y);
      if (garage.ride.flies) spin += CRUISE * (1 - part(Math.abs(speed), 4, 22)) * dt; else spin = 0;
      [ax, ay] = [lerp(ax, mx, 0.05), lerp(ay, my, 0.05)];
      const atStart = y < landed;
      if (reel && !atStart) {
        const { marks, scene } = reel;
        let i = 0;
        while (i < marks.length - 2 && marks[i + 1] < y) i++;
        const q = i + clamp((y - marks[i]) / Math.max(1, marks[i + 1] - marks[i]));
        if (lastId === scene.id && !rests) slow = lerp(slow, dt * 1000, 0.03);
        // Frames that come late are drawn with less in them, a step at a time.
        if (slow > (film.lite ? 34 : 22) && film.lite < 2) { ease((film.lite + 1) as Lite); slow = 16; }
        if (lastId !== scene.id) easel?.drop();
        el.style.opacity = '';
        film.begin();
        over.begin();
        const { s, acts } = shootAt(scene, q, null, t);
        if (easel?.ready) easel.paint([film.take(), over.take()], acts);
        else { easel?.rest(); acts.forEach((a) => a()); film.end(); over.end(); }
        const moved = lastId === scene.id ? s - lastS : 0;
        const was = speed;
        speed = lerp(speed, clamp(moved / dt, -70, 70), 0.14);
        push = lerp(push, clamp((Math.abs(speed) - Math.abs(was)) * 0.55, -1.6, 1.6), 0.12);
        [lastS, lastId] = [s, scene.id];
      } else {
        speed = push = 0;
        lastId = '';
        sign.style.opacity = '0';
        if (!atStart && still < 2) { easel?.rest(); film.begin(); film.end(); over.begin(); over.end(); }
      }
      // Asleep while a section has the whole screen.
      still = reel || y !== lastY ? 0 : still + 1;
      lastY = y;
      if (reel || still < 4 || frames < 12) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) { before = performance.now(); raf = requestAnimationFrame(frame); } };

    measure();
    wake();
    const early = window.setTimeout(() => { if (frail()) hire(); }, 900);
    let timer = 0;
    const again = () => { settled = Math.max(settled, performance.now() + 230); window.clearTimeout(timer); timer = window.setTimeout(() => { measure(); wake(); }, 60); };
    // By road, by rail or by air: each is another film than the others, on the same stretches of the page.
    let list = scenes();
    const deaf = listen(() => {
      if (list === scenes()) { ready(); return; }
      list = scenes();
      easel?.drop();
      lastId = '';
      measure();
      wake();
    });
    const ro = new ResizeObserver(again);
    ro.observe(document.body);
    const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') { mx = e.clientX / room.w - 0.5; my = e.clientY / room.h - 0.5; } };
    window.addEventListener('resize', again);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('home:scrolled', onScrolled);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.clearTimeout(early);
      ro.disconnect();
      deaf();
      window.removeEventListener('resize', again);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('home:scrolled', onScrolled);
      window.removeEventListener('pointermove', onMove);
      handover.beyond = null;
      enough();
      easel?.stop();
      reels.forEach((r) => { free(r.before); free(r.after); });
      live.forEach((s) => { free(s); s.removeAttribute('data-open'); });
      plates.forEach((p) => p.svg.remove());
      el.replaceChildren();
      top.replaceChildren();
    };
  }, [reduced, facts]);

  return (
    <>
      <div className="jn" aria-hidden="true">
        <svg ref={under} className="jn-svg" focusable="false" />
      </div>
      <div className="jn jn-over" aria-hidden="true">
        <svg ref={above} className="jn-svg" focusable="false" />
        <div ref={hud} className="jn-sign">
          <svg viewBox="0 0 24 24"><path d="M7 21V11a4 4 0 0 1 4-4h8M15 3l4 4-4 4" /></svg>
          <p><b data-far /> <span data-stop /></p>
        </div>
      </div>
    </>
  );
}

/** Open road: a length of page, in screens, left free for a scene of the journey. */
export const Stretch = ({ scene, screens }: { scene: string; screens: number }) => (
  <div className="jn-stretch" data-stretch={scene} style={{ height: `${screens * 100}svh` }} aria-hidden="true" />
);
