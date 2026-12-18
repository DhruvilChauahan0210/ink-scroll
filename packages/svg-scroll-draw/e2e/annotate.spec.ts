import { test, expect, type Browser, type Page } from '@playwright/test';
import { collectErrors, openFixture, call, settle, scrollToY, table } from './helpers';

/**
 * svg-scroll-draw/annotate in a real browser.
 *
 * Beside rough-notation 0.5.1 itself (fixtures/annotate-pair.html, the same
 * page and the same calls with ?lib=real or ?lib=ours, ours from the
 * script-tag build): the svg it adds and where, the number of strokes and
 * their attributes, where the marks land, each stroke's animation (start,
 * length, easing) and how much is drawn at each moment with every animation
 * paused there, groups, show/hide/remove/isShowing, live fields and the
 * redraw after a resize. The strokes themselves differ by design (rough.js's
 * random lines there, a seeded wobble here), so marks are compared by where
 * they land, within a few pixels.
 *
 * Then what the library adds (fixtures/annotate.html, from the npm entry):
 * drawing on scroll, reduced motion, a web font arriving, seeds, multiline
 * line boxes. And the React, Vue and Svelte wrappers from the built files
 * (fixtures/fw-annotate.html).
 *
 * rough-notation is MIT; it is a devDependency copied into the gitignored
 * fixtures/build/ at test time, like the vivus and ScrollReveal references.
 */

type Read = {
  where: string;
  cls: string;
  style: string;
  position: string;
  count: number;
  attrs: string[][];
  box: [number, number, number, number] | null;
  size: [number, number];
  lines: number;
  drawn: number;
} | null;
type Timing = Array<[number, number, string] | null>;

const IDS = ['u', 'b', 'c', 'h', 's', 'x', 'k', 'm'];

async function pair(browser: Browser) {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 800 } });
  const real = await ctx.newPage();
  const ours = await ctx.newPage();
  const errors = [...collectErrors(real), ...collectErrors(ours)];
  await openFixture(real, 'annotate-pair.html?lib=real');
  await openFixture(ours, 'annotate-pair.html?lib=ours');
  const both = async <T>(method: string, ...args: unknown[]): Promise<[T, T]> =>
    Promise.all([call<T>(real, method, ...args), call<T>(ours, method, ...args)]);
  return { ctx, real, ours, errors, both };
}

/** Every edge of the marks within `tol` px of where rough-notation's land. */
function closeBoxes(a: Read, b: Read, tol: number): boolean {
  if (!a?.box || !b?.box) return a?.box === b?.box;
  return a.box.every((v, i) => Math.abs(v - b.box![i]) <= tol);
}

test.describe('beside rough-notation 0.5.1', () => {
  test('the same svg in the same place, the same strokes with the same attributes, marks where its marks are', async ({ browser }) => {
    const { ctx, errors, both } = await pair(browser);
    await both('makeAll');
    const mismatches: Record<string, unknown>[] = [];
    for (const id of IDS) {
      const [real, ours] = await both<Read>('read', id);
      // Nothing is drawn until show(): an empty svg is already in place.
      for (const key of ['where', 'cls', 'style', 'position', 'count'] as const) {
        if (real?.[key] !== ours?.[key]) mismatches.push({ at: 'made', id, key, real: real?.[key], ours: ours?.[key] });
      }
    }
    await both('showAll');
    await Promise.all([ctx.pages()[0], ctx.pages()[1]].map(settle));
    await both('pauseAt', 100000);
    for (const id of IDS) {
      const [real, ours] = await both<Read>('read', id);
      for (const key of ['where', 'cls', 'style', 'position', 'count', 'lines'] as const) {
        if (real?.[key] !== ours?.[key]) mismatches.push({ at: 'shown', id, key, real: real?.[key], ours: ours?.[key] });
      }
      if (JSON.stringify(real?.attrs) !== JSON.stringify(ours?.attrs)) {
        mismatches.push({ at: 'shown', id, key: 'attrs', real: JSON.stringify(real?.attrs[0]), ours: JSON.stringify(ours?.attrs[0]) });
      }
      // Both wobble at random, so the edges differ by up to the two wobbles together: measured
      // over 60 loads, at most 3.8px for lines and 6.1px for rough.js's circles and its highlights
      // (roughness 3 there, twice the others').
      if (!closeBoxes(real, ours, id === 'c' || id === 'h' ? 10 : 6)) mismatches.push({ at: 'shown', id, key: 'box', real: real?.box, ours: ours?.box });
      if (Math.abs(real!.drawn - 1) > 0.001 || Math.abs(ours!.drawn - 1) > 0.001) {
        mismatches.push({ at: 'shown', id, key: 'drawn', real: real?.drawn, ours: ours?.drawn });
      }
    }
    expect(mismatches, `differs from rough-notation:\n${table(mismatches)}`).toEqual([]);
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test('the same timeline: each stroke starts and ends with it, eases out, and as much is drawn at each moment', async ({ browser }) => {
    const { ctx, real, ours, errors, both } = await pair(browser);
    await both('makeAll');
    await both('showAll', IDS);
    await Promise.all([real, ours].map(settle));

    const mismatches: Record<string, unknown>[] = [];
    for (const id of IDS) {
      const [rt, ot] = await both<Timing>('timeline', id);
      if (rt.length !== ot.length || rt.some((x) => !x) || ot.some((x) => !x)) {
        mismatches.push({ id, key: 'animations', real: rt.length, ours: ot.length });
        continue;
      }
      // The first stroke starts at 0 and the last one ends at the duration, in both.
      const end = (t: Timing) => Math.max(...t.map((x) => x![0] + x![1]));
      if (rt[0]![0] !== ot[0]![0]) mismatches.push({ id, key: 'first start', real: rt[0]![0], ours: ot[0]![0] });
      if (Math.abs(end(rt) - end(ot)) > 0.5) mismatches.push({ id, key: 'last end', real: end(rt), ours: end(ot) });
      if (ot.some((x) => x![2] !== 'ease-out') || rt.some((x) => x![2] !== 'ease-out')) {
        mismatches.push({ id, key: 'easing', real: rt[0]![2], ours: ot[0]![2] });
      }
      // Each stroke back to back: it starts where the one before ended.
      for (const t of [ot]) {
        for (let i = 1; i < t.length; i++) {
          if (Math.abs(t[i]![0] - (t[i - 1]![0] + t[i - 1]![1])) > 0.5) mismatches.push({ id, key: `stroke ${i} start`, ours: t[i]![0] });
        }
      }
    }
    for (const t of [0, 100, 200, 300, 400, 500, 600, 700, 800, 1000, 1200]) {
      await both('pauseAt', t);
      for (const id of IDS) {
        const [r, o] = await both<Read>('read', id);
        // Strokes of different lengths take different shares, so the totals drift a little.
        if (Math.abs(r!.drawn - o!.drawn) > 0.08) mismatches.push({ id, key: `drawn at ${t}ms`, real: r!.drawn.toFixed(3), ours: o!.drawn.toFixed(3) });
      }
    }
    expect(mismatches, `timeline differs from rough-notation:\n${table(mismatches)}`).toEqual([]);
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test('a group plays its annotations one after another, from the same starts', async ({ browser }) => {
    const { ctx, real, ours, errors, both } = await pair(browser);
    await both('makeAll');
    await both('group', ['g3', 'g1', 'g2']);
    await Promise.all([real, ours].map(settle));
    const starts = async (page: Page) => {
      const out: number[] = [];
      for (const id of ['g3', 'g1', 'g2']) out.push((await call<Timing>(page, 'timeline', id))[0]![0]);
      return out;
    };
    const [r, o] = [await starts(real), await starts(ours)];
    expect(r).toEqual([0, 800, 1600]);
    expect(o).toEqual(r);
    // The wait stays with the annotation: shown again on its own, it waits again.
    await both('hide', 'g2');
    await both('show', 'g2');
    await Promise.all([real, ours].map(settle));
    expect((await call<Timing>(ours, 'timeline', 'g2'))[0]![0]).toBe((await call<Timing>(real, 'timeline', 'g2'))[0]![0]);
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test('show, hide, remove and isShowing go through the same states', async ({ browser }) => {
    const { ctx, errors, both } = await pair(browser);
    const trace: Array<[unknown, unknown]> = [];
    const step = async () => {
      const [ri, oi] = await both<boolean>('isShowing', 'u');
      const [rr, or] = await both<Read>('read', 'u');
      trace.push([`${ri} ${rr?.count ?? 'no svg'}`, `${oi} ${or?.count ?? 'no svg'}`]);
    };
    await both('make', 'u');
    await step();
    await both('show', 'u');
    await step();
    await both('show', 'u'); // again, while showing: redrawn at once
    await step();
    await both('hide', 'u');
    await step();
    await both('show', 'u');
    await step();
    await both('remove', 'u');
    await step();
    await both('show', 'u');
    await step();
    await both('hide', 'u');
    await step();
    expect(trace.map(([r]) => r)).toEqual(trace.map(([, o]) => o));
    expect(trace.map(([r]) => r)).toEqual(['false 0', 'true 2', 'true 2', 'false 0', 'true 2', 'true no svg', 'true no svg', 'false no svg']);
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test('a style field changed live redraws; a resized element is redrawn where it now is', async ({ browser }) => {
    const { ctx, errors, both } = await pair(browser);
    await both('make', 'x');
    await both('show', 'x');
    await both('set', 'x', 'color', 'rgb(0, 128, 0)');
    await both('set', 'x', 'strokeWidth', 5);
    const [r, o] = await both<Read>('read', 'x');
    expect(o!.attrs).toEqual(r!.attrs);
    expect(o!.attrs[0]).toEqual(['none', 'rgb(0, 128, 0)', '5']);
    expect(await both('get', 'x', 'color')).toEqual(['rgb(0, 128, 0)', 'rgb(0, 128, 0)']);

    // animate: false, then the element grows: both redraw it to the new width.
    await both('make', 'w');
    await both('show', 'w');
    await both('style', 'w', 'font-size: 40px;');
    await ctx.pages()[1].waitForTimeout(700);
    const [rw, ow] = await both<Read>('read', 'w');
    expect(ow!.size).toEqual(rw!.size);
    expect(closeBoxes(rw, ow, 6), `real ${rw!.box} ours ${ow!.box}`).toBe(true);
    expect(ow!.box![2]).toBeGreaterThan(ow!.size[0] - 6);
    expect(errors).toEqual([]);
    await ctx.close();
  });
});

// ── What the library adds ─────────────────────────────────────────────────────

test.describe('svg-scroll-draw/annotate on its own', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = collectErrors(page);
  });
  test.afterEach(() => expect(errors).toEqual([]));

  const drawn = (page: Page, id: string) => call<number>(page, 'drawn', id);
  async function at(page: Page, id: string, p: number, start?: number, end?: number) {
    await scrollToY(page, await call<number>(page, 'yAt', id, p, start, end));
    await settle(page);
  }

  test('scroll: true draws with the scroll through the window, undraws scrolling back, and once holds', async ({ page }) => {
    await openFixture(page, 'annotate.html');
    await call(page, 'make', 'su', { type: 'underline', scroll: true, seed: 1 });
    await call(page, 'make', 'so', { type: 'circle', scroll: true, once: true, seed: 2 });
    await call(page, 'show', 'su');
    await call(page, 'show', 'so');
    await settle(page);
    expect(await drawn(page, 'su')).toBeLessThan(0.001);
    expect(await call<number>(page, 'animations')).toBe(0);

    await at(page, 'su', 0.25);
    expect(await drawn(page, 'su')).toBeCloseTo(0.25, 1);
    await at(page, 'su', 0.5);
    expect(await drawn(page, 'su')).toBeCloseTo(0.5, 1);
    await at(page, 'su', 1.2);
    expect(await drawn(page, 'su')).toBe(1);
    await at(page, 'su', 0.5);
    expect(await drawn(page, 'su')).toBeCloseTo(0.5, 1);
    await scrollToY(page, 0);
    expect(await drawn(page, 'su')).toBeLessThan(0.001);

    await at(page, 'so', 0.6);
    expect(await drawn(page, 'so')).toBeCloseTo(0.6, 1);
    await scrollToY(page, 0);
    expect(await drawn(page, 'so')).toBeCloseTo(0.6, 1);
  });

  test('start and end set the window; a jump past it draws it all', async ({ page }) => {
    await openFixture(page, 'annotate.html');
    await call(page, 'make', 'sw', { type: 'box', scroll: true, start: 'top bottom', end: 'top 20%' });
    await call(page, 'show', 'sw');
    await at(page, 'sw', 0.5, 1, 0.2);
    expect(await drawn(page, 'sw')).toBeCloseTo(0.5, 1);
    await scrollToY(page, 100000);
    expect(await drawn(page, 'sw')).toBe(1);
  });

  test('a page loaded under reduced motion shows every annotation finished at once, scroll ones too', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openFixture(page, 'annotate.html');
    await call(page, 'make', 't', { type: 'underline' });
    await call(page, 'make', 'su', { type: 'underline', scroll: true });
    await call(page, 'show', 't');
    await call(page, 'show', 'su');
    await settle(page);
    expect(await call<number>(page, 'animations')).toBe(0);
    expect(await drawn(page, 't')).toBe(1);
    expect(await drawn(page, 'su')).toBe(1);
  });

  test('reduced motion turned on mid-draw finishes the drawing at once', async ({ page }) => {
    await openFixture(page, 'annotate.html');
    await call(page, 'make', 'r', { type: 'circle', animationDuration: 5000 });
    await call(page, 'show', 'r');
    await settle(page);
    expect(await drawn(page, 'r')).toBeLessThan(0.5);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await settle(page);
    expect(await drawn(page, 'r')).toBe(1);
    expect(await call<number>(page, 'animations')).toBe(0);
  });

  test('a web font arriving redraws the marks where the text now is', async ({ page }) => {
    await openFixture(page, 'annotate.html');
    await call(page, 'style', 't', 'display: inline-block;');
    await call(page, 'make', 't', { type: 'underline', animate: false });
    await call(page, 'show', 't');
    await page.waitForTimeout(300);
    const before = await call<number[][]>(page, 'boxes', 't');
    // Moved without a resize anyone observes: a transform. The marks stay behind...
    await call(page, 'style', 't', 'transform: translateX(60px);');
    await page.waitForTimeout(300);
    expect((await call<number[][]>(page, 'boxes', 't'))[0][0]).toBeCloseTo(before[0][0] - 60, -1);
    // ...until a font arrives, which redraws them where the text now is.
    await call(page, 'fontsLoaded');
    await page.waitForTimeout(300);
    expect((await call<number[][]>(page, 'boxes', 't'))[0][0]).toBeCloseTo(before[0][0], -1);
  });

  test('the same seed draws the same marks on every visit; without one they differ', async ({ page }) => {
    const marks = async (seed?: number) => {
      await openFixture(page, 'annotate.html');
      await call(page, 'make', 'r', { type: 'circle', seed });
      await call(page, 'show', 'r');
      return call<string[]>(page, 'd', 'r');
    };
    const first = await marks(42);
    expect(await marks(42)).toEqual(first);
    expect(await marks()).not.toEqual(await marks());
  });

  test('multiline: one set of strokes under each line box', async ({ page }) => {
    await openFixture(page, 'annotate.html');
    await call(page, 'make', 'm', { type: 'underline', multiline: true, iterations: 1, roughness: 0, animate: false });
    await call(page, 'show', 'm');
    const lines = await call<number[][]>(page, 'lineBoxes', 'm');
    expect(lines.length).toBeGreaterThan(1);
    const strokes = await call<number[][]>(page, 'boxes', 'm');
    expect(strokes).toHaveLength(lines.length);
    strokes.forEach(([x, y, w], i) => {
      const [lx, ly, lw, lh] = lines[i];
      expect(Math.abs(x - lx)).toBeLessThanOrEqual(3);
      expect(Math.abs(w - lw)).toBeLessThanOrEqual(4);
      expect(Math.abs(y - (ly + lh + 5))).toBeLessThanOrEqual(3);
    });
  });
});

// ── Wrappers ──────────────────────────────────────────────────────────────────

test('the React, Vue and Svelte wrappers from the built files: show, a group in order, unmount', async ({ page }) => {
  const errors = collectErrors(page);
  await openFixture(page, 'fw-annotate.html');
  expect(await call<number>(page, 'count', 'r-box')).toBe(8);
  expect(await call<number>(page, 'count', 'v-circle')).toBe(2);
  expect(await call<number>(page, 'count', 's-target')).toBe(2);
  // StrictMode mounted everything twice: still one svg per annotation.
  expect(await call<number>(page, 'svgs')).toBe(6);
  expect(await call<number>(page, 'count', 'r-a')).toBe(0);

  await call(page, 'group', true);
  await settle(page);
  // order 1 first: its two strokes share its 800ms by length, so the second starts near 400.
  const first = await call<number[]>(page, 'starts', 'r-c');
  expect(first[0]).toBe(0);
  expect(Math.abs(first[1] - 400)).toBeLessThan(40);
  expect((await call<number[]>(page, 'starts', 'r-b'))[0]).toBe(800);
  expect((await call<number[]>(page, 'starts', 'r-a'))[0]).toBe(1600);

  await call(page, 'vue', false);
  await settle(page);
  expect(await call<number>(page, 'count', 'v-circle')).toBe(0);
  await call(page, 'svelte', { type: 'box', show: true });
  expect(await call<number>(page, 'count', 's-target')).toBe(8);

  await call(page, 'unmount');
  expect(await call<number>(page, 'svgs')).toBe(0);
  expect(errors).toEqual([]);
});
