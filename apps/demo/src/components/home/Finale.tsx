'use client';

import './finale.css';
import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { ScrollDraw } from 'svg-scroll-draw/react';
import { garage, listen } from './journey/garage';
import { handover } from './journey/link';
import { clamp, lerp, part, soft } from './journey/stage';
import { on, R, STAR, TURNS, WHEN, WIND } from './journey/star';
import { prefersReducedMotion } from './useStageFlag';
import { shortCount, useStars } from './useStars';

/**
 * The open sky, before the last tunnel. Five shooting stars fall across it, one
 * after another; each leaves its line glowing, and where the five cross they
 * are a star. From its heart one more line winds out, round and round without
 * lifting, until it is the star's own edge and the star is solid. All of that
 * starts in ink; from halfway on every turn comes in more of the colour, and
 * those before it follow, so that it has all of it once it is whole, and
 * shines. Then it breaks loose, and shoots away behind the mountains the road
 * goes on into: from there it is the film's, which is behind all of this
 * (`data-live="sky"`, `journey/star.ts`). With no film it stays.
 *
 * The lines are the library's: two ScrollDraws over the same pinned track, one
 * for the five streaks, one for the winding line, cut into its turns.
 * Everything else is placed from the same progress, in screens of scroll
 * (`WHEN`), and the sheet reads it as --fin-t.
 */

const GH = 'https://github.com/DhruvilChauahan0210/ink-scroll';

type Pt = [number, number];
const f = (n: number) => n.toFixed(1);
const TIP = (k: number) => STAR[k * 2];
const path = (pts: Pt[]) => `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}`;

/* ── What falls ────────────────────────────────────────────────────────── */

type Fall = { from: Pt; to: Pt; at: number; long: number; size: number; tail: number };
/** From one point of the star to another, lit so far before the first and out so far past the second. */
const streak = (a: number, b: number, before: number, after: number, i: number, size: number, tail: number): Fall => {
  const [p, q] = [TIP(a), TIP(b)];
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const [x, y] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  return { from: [p[0] - x * before, p[1] - y * before], to: [q[0] + x * after, q[1] + y * after], at: i * EVERY, long: EACH, size, tail };
};
/** Screens of scroll: how far apart the five start, and how long each takes. */
const EVERY = 0.2;
const EACH = 0.4;
const FIVE = [
  streak(0, 3, 860, 90, 0, 2.1, 620),
  streak(4, 2, 420, 110, 1, 1.05, 300),
  streak(1, 3, 760, 80, 2, 1.1, 320),
  streak(0, 2, 860, 100, 3, 1.05, 300),
  streak(1, 4, 780, 70, 4, 1.15, 340),
];
/** The rest of the shower, far off: all from the one place in the sky, as they do. */
const RADIANT: Pt = [500, -1700];
const SMALL: Fall[] = (
  [[-1180, -250, 0.11, 330], [-820, -60, 0.26, 260], [-1460, 60, 0.37, 300], [560, -330, 0.44, 190], [-700, -330, 0.53, 240], [-1120, 40, 0.59, 280], [650, -80, 0.81, 200], [470, 210, 1.08, 170]] as const
).map(([x, y, at, l]): Fall => {
  const d = Math.hypot(x - RADIANT[0], y - RADIANT[1]);
  return { from: [x, y], to: [x + ((x - RADIANT[0]) / d) * l, y + ((y - RADIANT[1]) / d) * l], at, long: 0.165, size: 0.55, tail: 130 };
});
const FALLS = [...FIVE, ...SMALL];

/* ── What they leave ───────────────────────────────────────────────────── */

/** The line it is filled with, a turn at a time: the last one is its edge. */
const RINGS = Array.from({ length: TURNS + 1 }, (_, i) => path(WIND.slice(i * 10, i * 10 + 11)));
/** How much of that is out at `t`; it goes on past 1. */
const wound = (t: number) => (t - WHEN.wind[0]) / (WHEN.wind[1] - WHEN.wind[0]);
/** Screens for one turn; and for the first, with all there is before it, as the library counts from where the sky is pinned. */
const RING = (WHEN.wind[1] - WHEN.wind[0]) / RINGS.length;
const FIRST = WHEN.wind[0] + RING;
const turn = (p: number) => part(p, WHEN.wind[0] / FIRST, 1);

/** Its ten faces, light and dark by turns. */
const face = (j: number) => `${path([[0, 0], STAR[j], STAR[(j + 1) % 10]])}Z`;
const [LIT, DIM] = [1, 0].map((n) => STAR.map((_, j) => (j % 2 === n ? face(j) : '')).join(''));

/** How far out the star's edge is, at an angle from one of its points. */
const edge = (a: number) => {
  const [[x0, y0], [x1, y1]] = [STAR[0], STAR[1]].map(([x, y]) => [-y, x]);
  const [c, d] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  return (x0 * (y1 - y0) - y0 * (x1 - x0)) / (c * (y1 - y0) - d * (x1 - x0));
};
/** Its light: fine lines out from it, longest at the points, in three sets that twinkle each in its own time. */
const RAYS = [0, 1, 2].map((set) =>
  Array.from({ length: 180 }, (_, i) => i).filter((i) => (i % 4 ? i % 3 : (i / 4) % 3) === set).map((i) => {
    const off = Math.abs((i * 2 + 36) % 72 - 36);
    const near = edge(off) + 20;
    return path([on(i * 2 - 90, near), on(i * 2 - 90, near + [1, 0.3, 0.62, 0.3][i % 4] * (30 + 66 * (1 - off / 36) ** 2.5))]);
  }).join(''),
);
/** Brighter stars about it, and how big. */
const NEAR: [x: number, y: number, r: number][] = [[-560, -300, 13], [-455, 250, 9], [468, -372, 16], [560, 60, 10], [395, 330, 12], [-330, -420, 8], [700, -190, 8]];
const glint = ([x, y, r]: (typeof NEAR)[number]) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

/** Inline, as the copies `use` makes of these lines are out of reach of the sheet's rules; each group says what of and how fat its own are. */
const FAT: CSSProperties = { stroke: 'var(--ink)', strokeWidth: 'var(--fat)', strokeLinecap: 'round', strokeLinejoin: 'round' };
const at = (v: number): CSSProperties => ({ '--fin-at': v.toFixed(3) }) as CSSProperties;
/** From ink to the colour, as the star fills: the first turn of all is the last to have it, and begins when nearly three quarters are out. */
const inked = (i: number): CSSProperties => ({ ...FAT, '--ink': `color-mix(in oklab, var(--fg), var(--accent) calc(clamp(0, (var(--fin-f) - ${(0.72 - (0.22 * i) / TURNS).toFixed(3)}) / 0.3, 1) * 100%))` }) as CSSProperties;

export function Finale() {
  const ref = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const stars = useStars();

  /** Puts everything that is not a line of the library's where it is, `t` screens on. */
  const write = useCallback((t: number) => {
    const [pin, el] = [ref.current, svg.current];
    if (!pin || !el) return;
    pin.style.setProperty('--fin-t', t.toFixed(4));
    pin.style.setProperty('--fin-f', wound(t).toFixed(4));
    pin.toggleAttribute('data-ready', t > WHEN.shine[0] && t < WHEN.dim[1]);
    if (handover.star) handover.star.t = t;
    const u = Number(el.dataset.u ?? 1.75);
    const put = (g: Element | null, to: string) => { if (g && g.getAttribute('transform') !== to) g.setAttribute('transform', to); };
    // It hangs a little askew until the line is round it.
    put(el.querySelector('.fin-star'), `rotate(${(-9 * (1 - soft(clamp(wound(t))))).toFixed(2)})`);
    // The solid star grows a turn behind the line.
    put(el.querySelector('.fin-body'), `scale(${clamp(wound(t) * (RINGS.length / TURNS) - 1 / TURNS).toFixed(4)})`);
    el.querySelector('.fin-shine')?.setAttribute('r', f(lerp(100, 490, (1 - (1 - part(t, ...WHEN.shine)) ** 2) * (1 - soft(part(t, ...WHEN.dim))))));
    const fly = (g: Element, { from, to, at: start, long, size, tail }: Fall) => {
      const q = (t - start) / long;
      if (q <= 0 || q >= 1) { put(g, 'scale(0)'); return; }
      const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
      const l = Math.hypot(dx, dy);
      // It catches light, and goes out.
      const k = u * size * part(q, 0, 0.12) ** 0.5 * (1 - part(q, 0.86, 1)) ** 0.5;
      put(g, `translate(${f(from[0] + dx * q)} ${f(from[1] + dy * q)}) rotate(${f((Math.atan2(dy, dx) * 180) / Math.PI)}) scale(${k.toFixed(3)})`);
      put(g.firstElementChild, `scale(${(Math.min(l * q, tail * u) / Math.max(k, 0.01) / 100).toFixed(3)} 1)`);
    };
    el.querySelectorAll('.fin-fall').forEach((g, i) => fly(g, FALLS[i]));
  }, []);

  const read = useCallback(() => {
    const r = ref.current?.closest('.fin')?.getBoundingClientRect();
    if (!r) return;
    const span = r.height - window.innerHeight;
    // Standing still it is whole, and shines.
    const film = ref.current!.closest('[data-open]') && !prefersReducedMotion() && span > 0;
    write(film ? clamp(-r.top / span) * WHEN.end : WHEN.dim[0]);
  }, [write]);

  // How many units a pixel is, and where the star hangs: both are the window's.
  useLayoutEffect(() => {
    const fit = () => {
      const [pin, el] = [ref.current, svg.current];
      if (!pin || !el) return;
      const [b, box] = [el.getBoundingClientRect(), pin.getBoundingClientRect()];
      const u = 1000 / Math.min(b.width, b.height);
      el.dataset.u = u.toFixed(3);
      el.style.setProperty('--u', u.toFixed(3));
      handover.star = { at: [b.left - box.left + b.width / 2, b.top - box.top + b.height / 2], size: 1 / u, t: 0, gone: handover.star?.gone ?? 0, then: 0, pin };
      read();
    };
    fit();
    window.addEventListener('resize', fit);
    return () => { window.removeEventListener('resize', fit); handover.star = null; };
  }, [read]);

  useEffect(() => {
    // Twinkling is only for whoever is looking.
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-seen', e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const way = useSyncExternalStore(listen, () => (garage.ride.flies ? 'flight' : garage.ride.rails ? 'ride' : 'drive'), () => 'drive');

  const head = (key: number) => (
    <g key={key} className="fin-fall" transform="scale(0)">
      <g><path className="fin-tail" d="M0 -2.4L-100 0L0 2.4ZM-7 -6.4L-62 -4.6L-7 -5.4ZM-13 5.2L-80 4L-13 6.2Z" /></g>
      <path className="fin-head" d="M10 0L2.2 2L0 7L-2.2 2L-9 0L-2.2 -2L0 -7L2.2 -2Z" />
    </g>
  );

  return (
    <ScrollDraw className="fin" selector=".fin-wind" trigger={TRACK} stagger={RING / WHEN.end} speed={WHEN.end / FIRST} easing={turn} progressVar={false} onProgress={read}>
      <ScrollDraw className="fin-fill" selector=".fin-streak" trigger={TRACK} stagger={EVERY / WHEN.end} speed={WHEN.end / EACH} progressVar={false}>
        <section ref={ref} className="fin-pin" aria-labelledby="fin-title">
          <div className="fin-copy">
            <p className="fin-k">★ / on the way home</p>
            <h2 id="fin-title" className="fin-title">If you liked the {way}, leave a star</h2>
            <p className="fin-say">svg-scroll-draw is free and MIT licensed. A star on GitHub is how the next person finds it.</p>
            <a href={GH} target="_blank" rel="noopener noreferrer" className="btn btn-solid fin-cta" data-magnetic>
              <svg className="fin-cta-star" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M12 2.6l2.85 5.95 6.55.85-4.8 4.55 1.2 6.5L12 17.3l-5.8 3.15 1.2-6.5-4.8-4.55 6.55-.85z" />
              </svg>
              <span>Star on GitHub</span>
              {stars !== null ? <span className="fin-cta-n" aria-label={`${stars} stars`}>{shortCount(stars)}</span> : null}
            </a>
          </div>

          <svg ref={svg} className="fin-plate" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="fin-tail" gradientUnits="userSpaceOnUse" x1="-100" y1="0" x2="0" y2="0">
                <stop offset="0" stopOpacity="0" />
                <stop offset="1" />
              </linearGradient>
              {/* What comes up from behind the mountains: the film's. */}
              <radialGradient id="fin-glow"><stop offset="0" stopOpacity="0.5" /><stop offset="0.45" stopOpacity="0.18" /><stop offset="1" stopOpacity="0" /></radialGradient>
              <clipPath id="fin-in"><circle r={R + 1} /></clipPath>
              <clipPath id="fin-day"><path d={LIT} /></clipPath>
              <clipPath id="fin-lit"><circle className="fin-shine" r="480" /></clipPath>
            </defs>
            {NEAR.map((n, i) => <path key={i} className={`fin-near fin-near-${i % 3}`} d={glint(n)} />)}
            <g className="fin-star">
              <g clipPath="url(#fin-lit)">
                {RAYS.map((d, i) => <path key={i} className={`fin-ray fin-ray-${i}`} d={d} />)}
              </g>
              {FIVE.map((s, i) => (
                <g key={i} className="fin-burn" style={at(s.at + s.long)}>
                  <path id={`fin-s${i}`} className="fin-streak" fill="none" stroke="currentColor" style={FAT} d={path([s.from, s.to])} />
                </g>
              ))}
              {/* What is left of the five inside the star stays lit. */}
              <g className="fin-lines" clipPath="url(#fin-in)">
                {FIVE.map((_, i) => <use key={i} href={`#fin-s${i}`} />)}
              </g>
              <g className="fin-body">
                <path className="fin-dim" d={DIM} />
                <path className="fin-lit" d={LIT} />
              </g>
              {/* A line that swells where the light falls on it, as an engraver's does. */}
              <g id="fin-wind">
                {RINGS.map((d, i) => <path key={i} className="fin-wind" fill="none" stroke="currentColor" style={inked(i)} d={d} />)}
              </g>
              <g className="fin-swell" clipPath="url(#fin-day)"><use href="#fin-wind" /></g>
              <path className="fin-rim" d={`${path(STAR)}Z`} />
              {FIVE.map((_, i) => head(i))}
            </g>
            {SMALL.map((_, i) => head(i))}
          </svg>
        </section>
      </ScrollDraw>
    </ScrollDraw>
  );
}

const TRACK = { start: 'top top', end: 'bottom bottom' };
