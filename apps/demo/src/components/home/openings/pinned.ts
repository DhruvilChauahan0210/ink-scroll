import { scrollAnimate } from 'svg-scroll-draw';
import { LEAVE, TURNED } from '../art/acts';
import { garage, listen } from '../journey/garage';
import { handover } from '../journey/link';
import type { Pose } from '../journey/solid';
import { clamp, DEG, lerp, part, type Lite, type P2, type Shot } from '../journey/stage';

/**
 * What all openings of the page have in common: a pinned first screen that
 * draws itself in, stands there for as long as nobody scrolls, and then goes by
 * the scroll: the library's own scrollAnimate progress over the pinned stage.
 * It says when the headline goes and when the last word comes, gives way to the
 * showroom while that is open, and draws less on a machine that falls behind.
 */

export type Box = { x: number; y: number; w: number; h: number };
/** What there is room for: the sheet, and what of it the page's own type takes. */
export type Room = {
  w: number; h: number; upright: boolean; gutter: number; nav: number;
  /** The headline's lines; and where the row at the foot starts. */
  type: Box[];
  row: number;
};
export type Frame = {
  now: number; dt: number;
  /** The clock everything on the road goes by, in seconds. */
  clock: number;
  /** How far it has drawn itself in, and how far the page is scrolled over it. */
  intro: number; scrolled: number;
  /** The same in its two parts: round behind whoever travels, and after them. */
  turn: number; going: number;
  /** What the cursor asks: degrees round it, and metres up. */
  lean: P2;
};
export type Show = {
  measure: (r: Room) => void;
  /** Draws it, and says how many lines are up. */
  draw: (f: Frame) => number;
  /** Whether something of it is on the move besides traffic: then every frame counts. */
  busy: () => boolean;
  /** The first line has just landed. */
  landed?: (now: number) => void;
  /** Where the cursor went, in the stage's pixels: from nowhere as it comes, and to nowhere as it leaves. */
  cursor: (from: P2 | null, to: P2 | null) => void;
  clear: () => void;
};

export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const out = (t: number) => 1 - (1 - t) ** 3;
const INTRO_MS = 2400;
const UNDO_MS = 700;
/** The moment a still is of, in seconds: there is nobody in front of the car. */
const STILL = 48.2;

/** The shot the film is left with, told from whoever travels: in their own metres, and from where they point. */
export function handOn(shot: Shot, { at: [x, y, z], heading = 0, bob = 0 }: Pose) {
  const [dx, dz, c, s] = [shot.at[0] - x, shot.at[2] - z, Math.cos(heading * DEG), Math.sin(heading * DEG)];
  handover.opening = { ...shot, at: [dx * c + dz * s, shot.at[1] - y + bob, dz * c - dx * s], yaw: shot.yaw - heading };
}

/** Runs one of them on `el`, an SVG in the pinned part of `stage`. */
export function runPinned(el: SVGSVGElement, stage: string, reduced: boolean, make: (el: SVGSVGElement) => Show): (() => void) | undefined {
  const host = el.closest<HTMLElement>(stage);
  const pin = el.parentElement;
  const title = host?.querySelector<HTMLElement>('.he-title');
  const row = host?.querySelector<HTMLElement>('.he-row');
  const kicker = host?.querySelector<HTMLElement>('.he-kicker');
  if (!host || !pin || !title || !row) return undefined;
  const count = host.querySelector<HTMLElement>('[data-count]');
  const show = make(el);
  let [intro, scrolled] = [reduced || window.scrollY > window.innerHeight ? 1 : 0, 0];
  let [lean, to]: [P2, P2] = [[0, 0], [0, 0]];

  const measure = () => {
    const [w, h] = [pin.clientWidth, pin.clientHeight];
    const [style, box] = [getComputedStyle(pin), pin.getBoundingClientRect()];
    const letters = document.createRange();
    letters.selectNodeContents(title);
    // It may be on its way up and out: where it stands is what counts.
    const off = title.getBoundingClientRect().top - box.top - title.offsetTop;
    const type = Array.from(letters.getClientRects()).filter((r) => r.width > 4).map((r) => ({ x: r.left - box.left, y: r.top - box.top - off, w: r.width, h: r.height }));
    show.measure({ w, h, upright: w < 720 && h > w, gutter: parseFloat(style.paddingLeft), nav: parseFloat(style.getPropertyValue('--nav-h')) || 64, type, row: row.offsetTop });
    el.setAttribute('viewBox', `0 0 ${w} ${h}`);
  };
  const draw = (now: number, dt = 16) => {
    const [turn, going] = [inOut(part(scrolled, 0.02, TURNED)), part(scrolled, LEAVE, 1)];
    const clock = (handover.t = reduced ? STILL : now / 1000);
    // Behind them the camera is close, and the same step sideways is a big one.
    const close = lerp(1, 0.15, turn) * (1 - part(going, 0.6, 0.95));
    const up = show.draw({ now, dt, clock, intro, scrolled, turn, going, lean: [lean[0] * close, lean[1] * close] });
    // The type and the row leave the drawing to itself. Only they are told: said to the whole stage, every line of the drawing would be styled again for it.
    const gone = part(scrolled, 0.03, 0.14).toFixed(3);
    for (const s of [title, row]) s.style.setProperty('--gone', gone);
    kicker?.style.setProperty('--past', part(going, 0.2, 0.42).toFixed(3));
    host.toggleAttribute('data-waiting', !reduced && intro === 1 && scrolled < 0.01);
    host.toggleAttribute('data-clear', scrolled > 0.14);
    host.toggleAttribute('data-end', scrolled > TURNED * 0.94 && going < 0.34);
    host.toggleAttribute('data-through', scrolled >= 1);
    if (count) count.textContent = String(up);
  };

  measure();
  draw(performance.now());
  // The next chapter comes up under the pinned stage only when there is a
  // machine to open it: without one it would stay covered.
  host.toggleAttribute('data-live', !reduced);
  // Taken off the page it has no size, and that is told before the effect is cleaned up: a view 0 by 0 draws nothing but NaN.
  const ro = new ResizeObserver(() => { if (!pin.clientWidth || !pin.clientHeight) return; measure(); draw(performance.now()); });
  for (const s of [pin, title, row]) ro.observe(s);
  // The pens' paths are theirs alone: whoever comes next starts on a clean sheet.
  const clear = () => { ro.disconnect(); show.clear(); el.style.clipPath = ''; };
  if (reduced) {
    // A still is drawn again when whoever is in it is another, once the showroom has let go of them; and there is none while that is open.
    let due = 0;
    const deaf = listen(() => { cancelAnimationFrame(due); due = requestAnimationFrame((now) => { intro = garage.open ? 0 : 1; draw(now); }); });
    return () => { cancelAnimationFrame(due); deaf(); clear(); };
  }

  // One loop while any of it is on screen; none once it is behind you.
  let [raf, before] = [0, 0];
  const t0 = performance.now() + 200;
  let [moved, slow] = [0, 16];
  /** Nothing is drawn, and nothing has to be. */
  let blank = false;
  const loop = (now: number) => {
    raf = scrolled < 1 ? requestAnimationFrame(loop) : 0;
    const still = Math.abs(to[0] - lean[0]) < 0.02 && Math.abs(to[1] - lean[1]) < 0.004;
    const shut = garage.open && intro === 0;
    // Nothing but traffic: half the frames are enough for that.
    const rests = intro === 1 && still && !show.busy() && now - moved > 400;
    if ((rests && now - before < 30) || (shut && blank)) return;
    blank = shut;
    const dt = Math.min(100, now - before);
    before = now;
    // Frames that come late are drawn with less in them, a step at a time.
    if (!rests) slow = lerp(slow, dt, 0.03);
    if (slow > (handover.lite ? 34 : 22) && handover.lite < 2) { handover.lite = (handover.lite + 1) as Lite; slow = 16; }
    // While the showroom is open there is nothing here: it goes the way it came.
    if (garage.open) intro = Math.max(0, intro - dt / UNDO_MS);
    else if (intro < 1 && now > t0) {
      // A scroll before it is done hurries it along.
      intro = Math.max(clamp(intro + dt / INTRO_MS), part(scrolled, 0, 0.05));
      if (intro === 1) show.landed?.(now);
    }
    lean = still ? to : [lerp(lean[0], to[0], 0.06), lerp(lean[1], to[1], 0.06)];
    draw(now, dt);
  };
  const wake = () => { moved = performance.now(); if (!raf) { before = moved; raf = requestAnimationFrame(loop); } };
  wake();
  const scroll = scrollAnimate(el, {
    props: { rotate: [0, 0] },
    triggerElement: host,
    trigger: { start: 'top top', end: 'bottom bottom' },
    easing: 'linear',
    // Nothing in the drawing reads it, and every line of it would be styled again for it.
    progressVar: false,
    onProgress: (p: number) => { scrolled = garage.scrolled = p; wake(); },
  });

  // The cursor walks the viewpoint a little way round.
  let last: P2 | null = null;
  const onMove = (e: PointerEvent) => {
    const box = pin.getBoundingClientRect();
    const at: P2 = [e.clientX - box.left, e.clientY - box.top];
    if (e.pointerType === 'mouse') to = [(at[0] / box.width - 0.5) * 11, (0.5 - at[1] / box.height) * 1.6];
    show.cursor(last, at);
    last = at;
  };
  const onLeave = () => { to = [0, 0]; show.cursor(last, null); last = null; };
  host.addEventListener('pointermove', onMove, { passive: true });
  host.addEventListener('pointerleave', onLeave);
  return () => {
    cancelAnimationFrame(raf);
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerleave', onLeave);
    scroll.destroy();
    clear();
  };
}
