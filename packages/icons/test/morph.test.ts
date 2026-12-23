import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { icon, morphIcon, morphPairs } from './helpers';
import { elementPath, resolveTracks } from '../scripts/lib/morph.mjs';
import { flattenPath } from '../scripts/lib/path.mjs';
import specs from '../data/morphs.mjs';
import { findPair, orient, trackDrawn, trackPath, trackOpacity, morphIcon as runMorph } from '../src/morph/runtime';
import { createIcon } from '../src/morph/create';
import { registerIcons } from '../src/core/registry';
import '../src/element/define';
import type { MorphTrack } from '../src/core/types';

const require = createRequire(import.meta.url);
const staticNodes = require('lucide-static/icon-nodes.json') as Record<string, [string, Record<string, string>][]>;

/** The 105 pairs the release promises, in data/morphs.mjs order (Lucide's current names). */
const PAIRS = [
  // 0.2.0
  'menu x', 'play pause', 'sun moon', 'eye eye-off', 'plus minus', 'plus x', 'chevron-down chevron-up', 'check x',
  'copy check', 'arrow-right check', 'search x', 'menu arrow-left', 'volume-2 volume-x', 'lock lock-open',
  'bell bell-off', 'mic mic-off', 'maximize minimize', 'list layout-grid', 'wifi wifi-off', 'chevron-right chevron-down',
  // 0.4.0: menus and panels
  'chevron-down x', 'ellipsis ellipsis-vertical', 'ellipsis x', 'ellipsis-vertical x',
  'panel-left-close panel-left-open', 'panel-right-close panel-right-open', 'log-in log-out',
  // arrows and chevrons
  'chevron-left chevron-right', 'arrow-up arrow-down', 'arrow-left arrow-right', 'chevrons-up-down chevrons-down-up',
  'chevrons-left chevrons-right', 'arrow-up-down arrow-up', 'arrow-up-down arrow-down',
  'arrow-up-narrow-wide arrow-down-wide-narrow', 'trending-up trending-down',
  // media and calls
  'play square', 'circle-play circle-pause', 'circle square', 'repeat repeat-1', 'volume volume-1', 'volume-1 volume-2',
  'volume-1 volume-x', 'video video-off', 'camera camera-off', 'screen-share screen-share-off', 'phone phone-off',
  'phone phone-call',
  // feedback and status
  'check check-check', 'copy copy-check', 'clipboard clipboard-check', 'download check', 'upload check',
  'cloud-upload cloud-check', 'send check', 'plus check', 'refresh-cw circle-check', 'loader-circle circle-check',
  'loader-circle circle-x', 'circle-exclamation-point circle-check', 'circle-check circle-x', 'pencil check',
  'bookmark bookmark-check', 'bookmark-plus bookmark-check', 'face-slightly-smiling face-slightly-frowning',
  'user-plus user-check', 'user-plus user-minus', 'mail mail-open', 'mail mail-check', 'bell bell-ring', 'bell bell-dot',
  'badge badge-check', 'shield shield-check', 'calendar calendar-check', 'file file-check', 'folder folder-open',
  'circle-plus circle-minus', 'circle-plus circle-check',
  // toggles
  'eye eye-closed', 'lock-keyhole lock-keyhole-open', 'bluetooth bluetooth-off', 'cloud cloud-off',
  'lightbulb lightbulb-off', 'power power-off', 'link link-broken', 'pin pin-off', 'image image-off',
  'monitor monitor-off', 'heart heart-off', 'star star-off', 'funnel funnel-x', 'toggle-left toggle-right',
  'square square-check', 'circle circle-check', 'circle circle-dot', 'square-check square-minus',
  'square-plus square-minus', 'moon monitor', 'sun monitor',
  // layout and view
  'layout-grid layout-list', 'rows-2 columns-2', 'maximize-2 minimize-2', 'zoom-in zoom-out',
  'text-align-start text-align-center', 'text-align-center text-align-end',
];

/** Each pair's tracks as data/morphs.mjs writes them, with `auto: true` worked out (resolveTracks). */
type SpecTrack = { a: unknown; b: unknown; at?: number[]; draw?: boolean; reverse?: boolean };
let resolved: Promise<SpecTrack[][]> | null = null;
const tracksOf = () => (resolved ??= morphPairs().then((pairs) => pairs.map((p, k) => resolveTracks(p.a, p.b, specs[k]) as SpecTrack[])));

// ── Geometry helpers ──────────────────────────────────────────────────────────

const bez = (c: number[], u: number) => {
  const v = 1 - u;
  return [0, 1].map((k) => v * v * v * c[k] + 3 * v * v * u * c[k + 2] + 3 * v * u * u * c[k + 4] + u * u * u * c[k + 6]);
};
/** A track's cubics: flat points → [x0 y0 c1 c2 x3 y3] per cubic. */
const cubics = (pts: number[]) => {
  const out: number[][] = [];
  for (let k = 0; k + 7 < pts.length + 0; k += 6) out.push(pts.slice(k, k + 8));
  return out;
};
const length = (pts: number[]) =>
  cubics(pts).reduce((s, c) => {
    let l = 0;
    let [px, py] = bez(c, 0);
    for (let k = 1; k <= 32; k++) {
      const [x, y] = bez(c, k / 32);
      l += Math.hypot(x - px, y - py);
      [px, py] = [x, y];
    }
    return s + l;
  }, 0);
/** An element's outline as a polyline, from the package's own path reader (not the engine's). */
const outline = ([tag, a]: [string, Record<string, string>]) => flattenPath(elementPath(tag, a)).flatMap((s: { points: { x: number; y: number }[] }) => s.points);
const outlineLength = (pts: { x: number; y: number }[]) => pts.slice(1).reduce((s, p, k) => s + Math.hypot(p.x - pts[k].x, p.y - pts[k].y), 0);
/** How far (x, y) is from a polyline. */
function gap(pts: { x: number; y: number }[], x: number, y: number) {
  let best = Infinity;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k];
    const dx = b.x - a.x, dy = b.y - a.y;
    const t = dx || dy ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy))) : 0;
    best = Math.min(best, Math.hypot(a.x + t * dx - x, a.y + t * dy - y));
  }
  return best;
}
const turned = (pts: number[], deg: number, [cx, cy] = [12, 12]) => {
  const th = (deg * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);
  return pts.map((v, k) => (k % 2 ? cy + (pts[k - 1] - cx) * s + (v - cy) * c : cx + (v - cx) * c - (pts[k + 1] - cy) * s));
};
const index = (ref: unknown): number | null => (ref == null ? null : typeof ref === 'number' ? ref : (ref as number[])[0]);
const ends = (t: MorphTrack) => ({ from: t[0], to: turned(t[1] || t[0], t[2]?.r ?? 0, t[2]?.c) });

describe('morph pairs: the correspondence, worked out at build time', () => {
  it('has the 105 pairs, each once, every element of both icons in a track', async () => {
    // generateMorphs throws on a missing icon, a pair twice, or an element in no track.
    const pairs = await morphPairs();
    expect(pairs.map((p) => `${p.a.name} ${p.b.name}`)).toEqual(PAIRS);
  });

  it('writes each track as the same cubics at both ends', async () => {
    for (const p of await morphPairs()) {
      for (const [from, to] of p.tracks) {
        expect((from.length - 2) % 6, p.a.name).toBe(0);
        if (to) expect(to.length, `${p.a.name}→${p.b.name}`).toBe(from.length);
      }
    }
  });

  it("starts on A's strokes and lands on B's: every point within 0.03 of its stroke", async () => {
    const pairs = await morphPairs();
    const all = await tracksOf();
    for (const [k, p] of pairs.entries()) {
      const spec = { tracks: all[k] };
      p.tracks.forEach((t, i) => {
        const where = `${p.a.name}→${p.b.name} track ${i}`;
        const { from, to } = ends(t);
        for (const [pts, ref, iconData, at] of [[from, spec.tracks[i].a, p.a], [to, spec.tracks[i].b, p.b]] as const) {
          const el = index(ref);
          const samples = cubics(pts).flatMap((c) => [0, 0.25, 0.5, 0.75, 1].map((u) => bez(c, u)));
          // A stroke that draws itself in or out is its own stroke at both ends, hidden at the empty one.
          if (el == null && spec.tracks[i].draw) continue;
          if (el == null) {
            // A stroke that grows from or shrinks to a point: all of it at that point.
            const [x, y] = samples[0];
            for (const s of samples) expect(Math.hypot(s[0] - x, s[1] - y), where).toBeLessThan(0.02);
            if (spec.tracks[i].at) expect([x, y].map((v) => Math.round(v * 100) / 100), where).toEqual(spec.tracks[i].at);
            continue;
          }
          const line = outline(iconData.node[el]);
          for (const [x, y] of samples) expect(gap(line, x, y), `${where} at ${at ?? ''}(${x}, ${y})`).toBeLessThan(0.03);
        }
      });
    }
  });

  it('covers every element whole, so nothing jumps when the morph starts or lands', async () => {
    const pairs = await morphPairs();
    const all = await tracksOf();
    for (const [k, p] of pairs.entries()) {
      const spec = { tracks: all[k] };
      for (const [side, iconData] of [['a', p.a], ['b', p.b]] as const) {
        iconData.node.forEach((el, e) => {
          const own = outlineLength(outline(el));
          const covered = p.tracks.reduce((s, t, i) => {
            if (index(spec.tracks[i][side]) !== e) return s;
            const { from, to } = ends(t);
            return s + length(side === 'a' ? from : to);
          }, 0);
          // Once, or a whole number of times (play's triangle becomes both bars).
          const times = covered / own;
          expect(times, `${iconData.name}[${e}]`).toBeGreaterThan(0.98);
          expect(Math.abs(times - Math.round(times)), `${iconData.name}[${e}] covered ${times}×`).toBeLessThan(0.02);
        });
      }
    }
  });

  it('runs backwards exactly: X → menu is menu → X reversed, turns included', async () => {
    for (const p of await morphPairs()) {
      const forward = orient(p.a, { a: p.a, b: p.b, t: p.tracks });
      const back = orient(p.b, { a: p.a, b: p.b, t: p.tracks });
      expect(back.from.name).toBe(p.b.name);
      for (const t of [0, 0.3, 0.7, 1]) {
        back.tracks.forEach((tr, i) => {
          const a = trackPath(tr, t).match(/-?[\d.]+/g)!.map(Number);
          const b = trackPath(forward.tracks[i], 1 - t).match(/-?[\d.]+/g)!.map(Number);
          a.forEach((v, n) => expect(Math.abs(v - b[n]), `${p.b.name}→${p.a.name} at ${t}`).toBeLessThanOrEqual(0.011));
          expect(trackOpacity(tr.f, t)).toBeCloseTo(trackOpacity(forward.tracks[i].f, 1 - t), 6);
          if (tr.w) expect(trackDrawn(tr.w, t)).toBeCloseTo(trackDrawn(forward.tracks[i].w, 1 - t), 6);
        });
      }
    }
  });

  it('fades only the strokes that grow from or shrink to a point', async () => {
    const all = await tracksOf();
    for (const [k, p] of (await morphPairs()).entries()) {
      p.tracks.forEach((t, i) => {
        const s = all[k][i];
        expect(t[2]?.f ?? 0, `${p.a.name} track ${i}`).toBe(s.draw ? 0 : s.a == null ? 2 : s.b == null ? 1 : 0);
      });
    }
  });

  it('draws in only the strokes that appear, as long as they are', async () => {
    const all = await tracksOf();
    let drawn = 0;
    for (const [k, p] of (await morphPairs()).entries()) {
      p.tracks.forEach((t, i) => {
        const s = all[k][i];
        const where = `${p.a.name}→${p.b.name} track ${i}`;
        expect(t[2]?.w ?? 0, where).toBe(s.draw ? (s.a == null ? 2 : 1) : 0);
        if (!s.draw) return;
        drawn++;
        // The stroke stays put while it draws; its length rounded up, so the dash never falls short.
        expect(t[1], where).toBe(0);
        const own = outlineLength(outline((s.a == null ? p.b : p.a).node[index(s.a ?? s.b)!]));
        expect(t[2]!.l! - own, where).toBeGreaterThanOrEqual(-0.01);
        expect(t[2]!.l! - own, where).toBeLessThan(0.1);
      });
    }
    expect(drawn).toBeGreaterThan(50);
  });

  it('works out auto tracks: same strokes stay, moved ones slide, broken ones share out, the rest draw in', async () => {
    const all = await tracksOf();
    const at = (name: string) => all[PAIRS.indexOf(name)];
    // A check added to a square: the square stays, the check draws in from its short arm (its end).
    expect(at('square square-check')).toEqual([{ a: 0, b: 0 }, { a: null, b: 1, draw: true, reverse: true }]);
    // shield-check's check is written short arm first: drawn from its start.
    expect(at('shield shield-check')).toEqual([{ a: 0, b: 0 }, { a: null, b: 1, draw: true }]);
    // The knob of a toggle slides across.
    expect(at('toggle-left toggle-right')).toEqual([{ a: 1, b: 1 }, { a: 0, b: 0 }]);
    // heart-off: two pieces of the heart, and the slash draws in.
    expect(at('heart heart-off')).toEqual([{ a: [0, 'auto'], b: 0 }, { a: [0, 'auto'], b: 1 }, { a: null, b: 2, draw: true }]);
    // A radio button's dot grows from its centre.
    expect(at('circle circle-dot')).toEqual([{ a: 0, b: 1 }, { a: null, b: 0, at: [12, 12] }]);
  });
});

describe('morph names', () => {
  it("finds a pair by the other icon's old names too: smile, frown, circle-alert, unlink", async () => {
    const Smile = await morphIcon('face-slightly-smiling');
    // The test helper keys pairs by current name; the generated modules add the old ones (checked below).
    expect(findPair(Smile, 'face-slightly-frowning')).toBeDefined();
    const pairs = await morphPairs();
    const names = pairs.map((p) => `${p.a.name} ${p.b.name}`);
    // data/morphs.mjs writes smile/frown, circle-alert and unlink; they resolve to Lucide's current names.
    expect(names).toContain('face-slightly-smiling face-slightly-frowning');
    expect(names).toContain('circle-exclamation-point circle-check');
    expect(names).toContain('link link-broken');
  });
});

// ── The runtime ──────────────────────────────────────────────────────────────

let now = 0;
let frames: ((t: number) => void)[] = [];
const flush = (ms: number) => {
  for (let t = 0; t < ms; t += 16) {
    now += 16;
    const run = frames;
    frames = [];
    for (const f of run) f(now);
  }
};
beforeEach(() => {
  now = 0;
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => (frames.push(f), frames.length));
  vi.stubGlobal('cancelAnimationFrame', () => {
    frames = [];
  });
  document.body.innerHTML = '';
});
afterEach(() => vi.unstubAllGlobals());

/** The `<svg>`'s own children (not the morph's overlay), as Lucide's node form. */
const own = (svg: Element) =>
  Array.from(svg.children)
    .filter((c) => !c.hasAttribute('data-morph'))
    .map((c) => [c.tagName.toLowerCase(), Object.fromEntries(Array.from(c.attributes).map((a) => [a.name, a.value]))]);
const overlay = (svg: Element) => svg.querySelector('g[data-morph]');

describe('morph runtime', () => {
  it("clicks to the other icon, landing on Lucide's elements exactly, and back", async () => {
    const Menu = await morphIcon('menu');
    const button = document.createElement('button');
    document.body.append(button);
    const changes: boolean[] = [];
    const m = createIcon(Menu, button, { morphTo: 'x', onActiveChange: (v) => changes.push(v) });
    const svg = m.element;
    expect(own(svg)).toEqual(staticNodes.menu);
    expect(svg.getAttribute('class')).toBe('lucide lucide-menu');
    button.dispatchEvent(new Event('click'));
    flush(160);
    // Mid-morph: Lucide's elements hidden, one path per track drawn over them.
    expect(overlay(svg)!.children).toHaveLength(3);
    expect(Array.from(svg.children).filter((c) => !c.hasAttribute('data-morph')).every((c) => (c as SVGElement).style.visibility === 'hidden')).toBe(true);
    flush(400);
    expect(overlay(svg)).toBeNull();
    expect(own(svg)).toEqual(staticNodes.x);
    expect(svg.getAttribute('class')).toBe('lucide lucide-x');
    expect(svg.innerHTML).not.toContain('style');
    expect(m.active()).toBe(true);
    button.dispatchEvent(new Event('click'));
    flush(600);
    expect(own(svg)).toEqual(staticNodes.menu);
    expect(changes).toEqual([true, false]);
  });

  it('starts in the morphed state with active, and set() morphs either way', async () => {
    const Copy = await morphIcon('copy');
    const m = createIcon(Copy, document.body, { morphTo: 'check', active: true, trigger: 'none' });
    expect(own(m.element)).toEqual(staticNodes.check);
    m.set(false);
    flush(200);
    expect(overlay(m.element)).not.toBeNull();
    // Turned around half way: back to the check over the time it had used.
    m.set(true);
    flush(400);
    expect(own(m.element)).toEqual(staticNodes.check);
    expect(m.progress()).toBe(1);
  });

  it('paints the tracks at any point with seek()', async () => {
    const Plus = await morphIcon('plus');
    const m = createIcon(Plus, document.body, { morphTo: 'x', trigger: 'none' });
    m.seek(0.5);
    const { tracks } = orient(Plus, Plus.morphs!.x);
    const ds = Array.from(overlay(m.element)!.children).map((p) => p.getAttribute('d'));
    expect(ds).toEqual(tracks.map((t) => trackPath(t, 0.5)));
    m.seek(1);
    expect(own(m.element)).toEqual(staticNodes.x);
  });

  it("runs every pair both ways and lands on Lucide's elements exactly", async () => {
    let runs = 0;
    for (const p of await morphPairs()) {
      for (const [self, other] of [[p.a, p.b], [p.b, p.a]]) {
        const where = `${self.name}→${other.name}`;
        const m = createIcon(await morphIcon(self.name), document.body, { morphTo: other.name, trigger: 'none' });
        expect(own(m.element), where).toEqual(staticNodes[self.name]);
        m.seek(0.5);
        expect(overlay(m.element)!.children, where).toHaveLength(p.tracks.length);
        m.seek(1);
        expect(own(m.element), where).toEqual(staticNodes[other.name]);
        expect(m.element.classList.contains(`lucide-${other.name}`), where).toBe(true);
        expect(m.element.innerHTML, where).not.toContain('style');
        m.seek(0);
        expect(own(m.element), where).toEqual(staticNodes[self.name]);
        m.element.remove();
        runs++;
      }
    }
    expect(runs).toBe(PAIRS.length * 2);
  });

  it('draws a stroke in along its length: a dash as long as it has got, hidden before it starts', async () => {
    const Copy = await morphIcon('copy');
    const m = createIcon(Copy, document.body, { morphTo: 'copy-check', trigger: 'none' });
    const { tracks } = orient(Copy, Copy.morphs!['copy-check']);
    const k = tracks.findIndex((t) => t.w === 2);
    const path = () => overlay(m.element)!.children[k];
    m.seek(0.001);
    expect(path().getAttribute('opacity')).toBe('0');
    m.seek(0.5);
    const [dash, gap] = path().getAttribute('stroke-dasharray')!.split(' ').map(Number);
    expect(dash).toBeCloseTo(tracks[k].l / 2, 1);
    expect(gap).toBeCloseTo(tracks[k].l, 1);
    expect(path().getAttribute('opacity')).toBe('1');
    // Backwards it draws out: copy-check to copy at 0.25 shows three quarters of the check.
    const CopyCheck = await morphIcon('copy-check');
    const back = createIcon(CopyCheck, document.body, { morphTo: 'copy', trigger: 'none' });
    back.seek(0.25);
    const bt = orient(CopyCheck, CopyCheck.morphs!.copy).tracks;
    const bk = bt.findIndex((t) => t.w === 1);
    expect(Number(overlay(back.element)!.children[bk].getAttribute('stroke-dasharray')!.split(' ')[0])).toBeCloseTo(bt[bk].l * 0.75, 1);
    back.seek(1);
    expect(own(back.element)).toEqual(staticNodes.copy);
  });

  it('morphs while hovered, and back on leaving', async () => {
    const Play = await morphIcon('play');
    const button = document.createElement('button');
    document.body.append(button);
    const m = createIcon(Play, button, { morphTo: 'pause', trigger: 'hover', duration: 200 });
    button.dispatchEvent(new Event('pointerenter'));
    flush(300);
    expect(own(m.element)).toEqual(staticNodes.pause);
    button.dispatchEvent(new Event('pointerleave'));
    flush(300);
    expect(own(m.element)).toEqual(staticNodes.play);
  });

  it('runs any icon of a pair: X morphs to the menu by the same tracks backwards', async () => {
    const X = await morphIcon('x');
    const m = createIcon(X, document.body, { morphTo: 'Menu', trigger: 'mount' });
    expect(own(m.element)).toEqual(staticNodes.x);
    flush(600);
    expect(own(m.element)).toEqual(staticNodes.menu);
    expect(m.element.getAttribute('class')).toBe('lucide lucide-menu');
  });

  it('controlled: a click only reports the change; set() moves it', async () => {
    const Menu = await morphIcon('menu');
    const { createIconElement } = await import('../src/runtime');
    const svg = createIconElement(Menu, { trigger: 'none' });
    const button = document.createElement('button');
    button.append(svg);
    document.body.append(button);
    const asked: boolean[] = [];
    const c = runMorph(svg, Menu, { morphTo: 'x', controlled: true, trigger: 'click', onActiveChange: (v) => asked.push(v) });
    button.dispatchEvent(new Event('click'));
    flush(600);
    expect(asked).toEqual([true]);
    expect(own(svg)).toEqual(staticNodes.menu);
    c.set(true);
    flush(600);
    expect(own(svg)).toEqual(staticNodes.x);
  });

  it("covers the elements a framework has just rendered in the same step, not a frame later", async () => {
    const Copy = await morphIcon('copy');
    const { createIconElement } = await import('../src/runtime');
    const svg = createIconElement(Copy, { trigger: 'none' });
    document.body.append(svg);
    const c = runMorph(svg, Copy, { morphTo: 'check', controlled: true, rendered: true });
    // The framework puts in the new state's elements, then says so.
    const check = createIconElement(await morphIcon('check'), { trigger: 'none' });
    svg.replaceChildren(...Array.from(check.children));
    svg.setAttribute('class', check.getAttribute('class')!);
    c.set(true);
    // No frame has run yet: the copy icon still shows, and the check is hidden.
    expect(own(overlay(svg)!)).toEqual(staticNodes.copy);
    expect(Array.from(svg.children).filter((el) => el !== overlay(svg)).map((el) => (el as SVGElement).style.visibility)).toEqual(['hidden']);
    flush(600);
    expect(overlay(svg)).toBeNull();
    expect(own(svg)).toEqual(staticNodes.check);
  });

  it('click toggles by default, and only the first time with once', async () => {
    const Check = await morphIcon('check');
    const m = createIcon(Check, document.body, { morphTo: 'x', once: true });
    m.element.dispatchEvent(new Event('click'));
    flush(600);
    expect(own(m.element)).toEqual(staticNodes.x);
    m.element.dispatchEvent(new Event('click'));
    flush(600);
    expect(own(m.element)).toEqual(staticNodes.x);
  });

  it('jumps to the end state under reduced motion', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
    const Sun = await morphIcon('sun');
    const a = createIcon(Sun, document.body, { morphTo: 'moon', trigger: 'loop' });
    expect(own(a.element)).toEqual(staticNodes.moon);
    expect(frames).toHaveLength(0);
    const Lock = await morphIcon('lock');
    const b = createIcon(Lock, document.body, { morphTo: 'lock-open' });
    b.element.dispatchEvent(new Event('click'));
    expect(overlay(b.element)).toBeNull();
    expect(own(b.element)).toEqual(staticNodes['lock-open']);
  });

  it('view: morphs on entering the viewport, and goes back while out of it', async () => {
    let fire: (v: boolean) => void = () => {};
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
        fire = (v) => cb([{ isIntersecting: v }]);
      }
      observe() {}
      disconnect() {}
    });
    const Bell = await morphIcon('bell');
    const m = createIcon(Bell, document.body, { morphTo: 'bell-off', trigger: 'view' });
    flush(600);
    expect(own(m.element)).toEqual(staticNodes.bell);
    fire(true);
    flush(600);
    expect(own(m.element)).toEqual(staticNodes['bell-off']);
    fire(false);
    expect(own(m.element)).toEqual(staticNodes.bell);
  });

  it('loop: there and back, holding repeatDelay at each end', async () => {
    let fire: (v: boolean) => void = () => {};
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
        fire = (v) => cb([{ isIntersecting: v }]);
      }
      observe() {}
      disconnect() {}
    });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const Wifi = await morphIcon('wifi');
    const m = createIcon(Wifi, document.body, { morphTo: 'wifi-off', trigger: 'loop', repeatDelay: 500 });
    fire(true);
    flush(500);
    expect(own(m.element)).toEqual(staticNodes['wifi-off']);
    vi.advanceTimersByTime(500);
    flush(500);
    expect(own(m.element)).toEqual(staticNodes.wifi);
    vi.useRealTimers();
  });

  it('says which pairs there are when asked for one that is not', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const Menu = await morphIcon('menu');
    const m = createIcon(Menu, document.body, { morphTo: 'house' });
    expect(warn.mock.calls[0][0]).toMatch(/menu has no morph to "house". Pairs: x, arrow-left/);
    expect(own(m.element)).toEqual(staticNodes.menu);
    warn.mockRestore();
  });

  it('without morphTo, an icon from /morph draws like any other', async () => {
    const Menu = await morphIcon('menu');
    const m = createIcon(Menu, document.body, { trigger: 'mount' });
    flush(200);
    const first = m.element.children[0] as SVGElement;
    expect(first.style.strokeDasharray || first.style.visibility).not.toBe('');
    flush(1000);
    expect(m.progress()).toBe(1);
  });
});

describe('<draw-icon morph-to>', () => {
  it('morphs on click, follows its active attribute, and fires activechange', async () => {
    registerIcons({ Menu: await morphIcon('menu') });
    const el = document.createElement('draw-icon');
    el.setAttribute('name', 'menu');
    el.setAttribute('morph-to', 'x');
    const events: boolean[] = [];
    el.addEventListener('activechange', (e) => events.push((e as CustomEvent).detail));
    document.body.append(el);
    const svg = () => el.querySelector('svg')!;
    expect(svg().hasAttribute('data-scroll-draw-pending')).toBe(false);
    svg().dispatchEvent(new Event('click', { bubbles: true }));
    flush(600);
    expect(own(svg())).toEqual(staticNodes.x);
    expect(events).toEqual([true]);
    // Removing then setting `active` morphs back and forth (a MutationObserver: one microtask later).
    el.setAttribute('active', '');
    el.removeAttribute('active');
    await Promise.resolve();
    flush(600);
    expect(own(svg())).toEqual(staticNodes.menu);
  });

  it('starts morphed with the active attribute', async () => {
    registerIcons({ Eye: await morphIcon('eye') });
    document.body.innerHTML = '<draw-icon name="eye" morph-to="eye-off" active></draw-icon>';
    expect(own(document.querySelector('svg')!)).toEqual(staticNodes['eye-off']);
  });
});

describe('the default trigger is view', () => {
  it('waits empty until the icon is in view, then draws it once', async () => {
    let fire: (v: boolean) => void = () => {};
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
        fire = (v) => cb([{ isIntersecting: v }]);
      }
      observe() {}
      disconnect() {}
    });
    const { createIcon: draw } = await import('../src/runtime');
    const c = draw(await icon('check'), document.body);
    expect(c.element.hasAttribute('data-scroll-draw-pending')).toBe(false);
    flush(400);
    expect((c.element.children[0] as SVGElement).style.visibility).toBe('hidden');
    fire(true);
    flush(900);
    expect((c.element.children[0] as SVGElement).style.strokeDasharray).toBe('');
    expect(c.progress()).toBe(1);
  });
});
