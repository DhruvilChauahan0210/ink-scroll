import { test, expect, type Page } from '@playwright/test';
import { collectErrors, openFixture, call, scrollToY, settle } from './helpers';

/**
 * svg-scroll-draw/scrollama in a real browser.
 *
 * Beside scrollama 3.2.0 itself (fixtures/scrollama-pair.html): both on the
 * same six steps in the same page, set up with the same options, so both see
 * the same frames, and every callback each one makes logged as a line. The
 * logs have to match line for line: the same enters and exits in the same
 * order with the same direction, the same progress reports, each value within
 * 0.002 of scrollama's. Slow scrolls, jumps, a smooth scroll, a page already
 * scrolled at setup, lines exactly on a step's edge, per-step data-offset,
 * once, threshold, offset(), a scrolling box, and the script-tag build.
 *
 * Then what the library adds (fixtures/scrollama.html, from the npm entry):
 * drawing by steps, reduced motion, layout changes; and the React, Vue and
 * Svelte wrappers from the built files (fixtures/fw-scrollama.html).
 *
 * scrollama is MIT; it is a devDependency copied into the gitignored
 * fixtures/build/ at test time, like the other drop-ins' references.
 */

type Logs = { real: string[]; ours: string[] };

/** A slow scroll: every 100px, each a scroll of 100k + 2, between two progress marks. */
const DOWN = Array.from({ length: 50 }, (_, i) => 2 + i * 100);
const UP = [...DOWN].reverse();
/** Jumps over one step, over several, onto the next, back. */
const JUMPS = [1802, 3002, 602, 4402, 2, 2302, 2202, 4902, 102, 3502, 3302, 1202, 1102];

/** The logs split at each settled scroll: one list of callbacks per frame. */
const frames = (log: string[]) =>
  log.reduce<string[][]>((out, line) => (line[0] === '@' ? out.push([]) : out[out.length - 1].push(line), out), [[]]);

const sameLine = (a: string, b: string, tol: number) => {
  const x = a.split(' ');
  const y = b.split(' ');
  return x.length === y.length && x.every((w, j) => w === y[j] || (x[0] === 'progress' && j === 2 && Math.abs(+w - +y[j]) <= tol));
};

/**
 * Why two logs differ, or null.
 *
 * scrollama hears from one IntersectionObserver per step for enter and exit
 * and one per step for progress, and a frame's callbacks come in the order
 * the browser delivers the observers. WebKit delivers them in the order they
 * were made, so every enter and exit in step order, then every progress in
 * step order: ours always keeps that order, so in WebKit the logs must match
 * line for line. Chromium delivers them from a hash set, in an order that
 * changes from one page load to the next (measured: S0 S2 P2 P0 S1 P1 S3 P3,
 * then S1 P1 P2 S2 P0 S3 P3 S0), so scrollama there reports a frame's
 * callbacks in no fixed order, and a step's progress observer heard before its
 * own step observer adds or drops a report. In Chromium each frame must hold
 * the same enters and exits, and the same progress for every step that did not
 * enter or exit in it.
 */
function differ({ real, ours }: Logs, strict: boolean, tol = 0.002): string | null {
  const a = frames(real);
  const b = frames(ours);
  if (a.length !== b.length) return `${a.length} frames in scrollama's log, ${b.length} in ours`;
  for (let f = 0; f < a.length; f++) {
    const show = () => `frame ${f}\n  scrollama: ${a[f].join(' | ')}\n  ours:      ${b[f].join(' | ')}`;
    if (strict) {
      if (a[f].length !== b[f].length || a[f].some((l, i) => !sameLine(l, b[f][i], tol))) return show();
      continue;
    }
    const moves = (fr: string[]) => fr.filter((l) => !l.startsWith('progress')).sort();
    if (moves(a[f]).join() !== moves(b[f]).join()) return show();
    const moved = new Set(moves(a[f]).map((l) => l.split(' ')[1]));
    const progress = (fr: string[]) => fr.filter((l) => l.startsWith('progress') && !moved.has(l.split(' ')[1])).sort();
    const [pa, pb] = [progress(a[f]), progress(b[f])];
    if (pa.length !== pb.length || pa.some((l, i) => !sameLine(l, pb[i], tol))) return show();
  }
  return null;
}

async function open(page: Page, query = '') {
  const errors = collectErrors(page);
  await openFixture(page, `scrollama-pair.html${query}`);
  return errors;
}

const logs = (page: Page) => call<Logs>(page, 'logs');
/** WebKit delivers scrollama's observers in a fixed order; see differ(). */
const strictIn = (browserName: string) => browserName === 'webkit';

test.describe('beside scrollama 3.2.0', () => {
  // A slow scroll settles a hundred times.
  test.describe.configure({ timeout: 120_000 });

  test('the same callbacks in the same order: a slow scroll down and back up, then jumps', async ({ page, browserName }) => {
    const errors = await open(page);
    await call(page, 'setup', { progress: true });
    await call(page, 'go', DOWN);
    await call(page, 'go', UP);
    await call(page, 'go', JUMPS);
    const got = await logs(page);
    expect(got.real.length).toBeGreaterThan(200);
    expect(differ(got, strictIn(browserName))).toBeNull();
    expect(errors).toEqual([]);
  });

  const VARIANTS: Array<[string, Record<string, unknown>]> = [
    ['offset 0.25', { progress: true, offset: 0.25 }],
    // No progress: with once a step enters again without a callback, so nothing in
    // the log says which of Chromium's progress reports its observer order decided.
    ['once', { once: true }],
    ["offset '200px', no progress", { offset: '200px' }],
    ['threshold 10', { progress: true, threshold: 10 }],
    ['offset 1, the bottom of the viewport', { progress: true, offset: 1 }],
  ];
  for (const [name, options] of VARIANTS) {
    test(`the same callbacks with ${name}`, async ({ page, browserName }) => {
      const errors = await open(page);
      await call(page, 'setup', options);
      await call(page, 'go', DOWN);
      await call(page, 'go', JUMPS);
      await call(page, 'go', UP);
      const got = await logs(page);
      expect(got.real.length).toBeGreaterThan(20);
      expect(differ(got, strictIn(browserName))).toBeNull();
      expect(errors).toEqual([]);
    });
  }

  test('a page already scrolled at setup: the step on the line enters, going down, and reports its progress', async ({ page, browserName }) => {
    await open(page);
    await call(page, 'go', [1802]);
    await call(page, 'setup', { progress: true });
    const got = await logs(page);
    // In Chromium scrollama drops that progress when the step's progress observer happens to be heard first.
    expect(got.ours).toEqual(['@1802', 'enter 2 down', 'progress 2 0.1700 down', '@setup']);
    expect(differ(got, strictIn(browserName))).toBeNull();
  });

  test('smooth scrolls: every frame on the way, down past every step and back', async ({ page, browserName }) => {
    await open(page);
    await call(page, 'setup', { progress: true });
    for (const y of [1500, 3000, 5000, 2500, 0]) await call(page, 'glide', y);
    const got = await logs(page);
    // Fast enough to go straight past a short step in one frame now and then: the two must agree on which.
    expect(differ(got, strictIn(browserName))).toBeNull();
    expect(got.real.filter((l) => l.startsWith('enter')).length).toBeGreaterThanOrEqual(4);
  });

  test('a line exactly on a step\'s edge, and on the edge two steps share, counts as inside', async ({ page, browserName }) => {
    await open(page);
    await call(page, 'setup', { progress: true });
    await call(page, 'go', [598, 600, 602, 998, 1000, 1002, 2298, 2300, 2302, 2300, 2298]);
    const got = await logs(page);
    expect(got.real).toContain('enter 3 down');
    expect(differ(got, strictIn(browserName))).toBeNull();
  });

  test('back into a step within one progress mark: no progress, as its observer reports none', async ({ page, browserName }) => {
    await open(page);
    await call(page, 'setup', { progress: true });
    // 1001: a quarter of a mark past the bottom of step 0; 999: a quarter of a mark inside it.
    await call(page, 'go', [802, 1002, 1001, 999, 995]);
    const got = await logs(page);
    expect(got.ours).toContain('enter 0 up');
    expect(differ(got, strictIn(browserName))).toBeNull();
  });

  test('a step that grows under a still page enters at once, as its observer sees it', async ({ page, browserName }) => {
    await open(page);
    // No progress: scrollama gives a step that changed size a new step observer, but not a new progress one.
    await call(page, 'setup', {});
    await call(page, 'go', [1502]);
    await call(page, 'grow', 1, 400);
    const got = await logs(page);
    expect(got.real).toEqual(['@setup', '@1502', 'enter 1 down', '@grow']);
    expect(differ(got, strictIn(browserName))).toBeNull();
  });

  test('offset() moves the line for both', async ({ page, browserName }) => {
    await open(page);
    await call(page, 'setup', { progress: true });
    await call(page, 'go', [1102]);
    await call(page, 'both', 'offset', 0.1);
    await call(page, 'go', [1302, 1602, 1902, 2402]);
    expect(differ(await logs(page), strictIn(browserName))).toBeNull();
  });

  test('inside a scrolling box, the box as container and root', async ({ page, browserName }) => {
    const errors = await open(page, '?box');
    // scrollama's observers count only the part of a step inside the box, so a step taller
    // than its line is low leaves early there, and its progress stops short; ours counts
    // the whole step, as on the page. Those two steps are left out.
    // And scrollama reads a box's scroll only when a step changes (its listener is on the
    // document, which a box's scroll never reaches), so after a jump that changes no step
    // it reports the way the box moved since the last change. Ours reports the last scroll.
    // Scrolled through and back, the two are the same thing.
    await call(page, 'setup', { step: '.step:not(.tall)', progress: true, container: '#box', root: '#box' });
    await call(page, 'go', DOWN);
    await call(page, 'go', UP);
    const got = await logs(page);
    expect(got.real.length).toBeGreaterThan(80);
    expect(differ(got, strictIn(browserName))).toBeNull();
    expect(errors).toEqual([]);
  });

  test('the script-tag build: window.scrollama is ours, and makes the same callbacks', async ({ page, browserName }) => {
    const errors = await open(page, '?ours=cdn');
    expect(await call(page, 'which')).toEqual({ ours: 'global', same: false });
    await call(page, 'setup', { progress: true, offset: 0.4 });
    await call(page, 'go', DOWN.slice(0, 25));
    await call(page, 'go', JUMPS);
    const got = await logs(page);
    expect(got.real.length).toBeGreaterThan(70);
    expect(differ(got, strictIn(browserName))).toBeNull();
    expect(errors).toEqual([]);
  });
});

type Drawn = Record<'a' | 'b' | 'c1' | 'c2' | 'route', number | null>;

test.describe('drawing by steps', () => {
  const read = (page: Page) => call<Drawn>(page, 'read');
  const near = (got: Drawn, want: Drawn) => Object.entries(want).every(([k, v]) => Math.abs((got[k as keyof Drawn] ?? NaN) - (v as number)) <= 0.01);

  test('each step draws its shapes across its own progress; the draw option shares the route between the steps', async ({ page }) => {
    const errors = collectErrors(page);
    await openFixture(page, 'scrollama.html');
    const at = async (y: number, want: Drawn) => {
      await scrollToY(page, y);
      const got = await read(page);
      expect(near(got, want), `at ${y}: ${JSON.stringify(got)}`).toBe(true);
    };
    await at(0, { a: 0, b: 0, c1: 0, c2: 0, route: 0 });
    await at(800, { a: 0.5, b: 0, c1: 0, c2: 0, route: 1 / 6 });
    await at(1200, { a: 1, b: 0, c1: 0, c2: 0, route: 1 / 3 });
    await at(1550, { a: 1, b: 0.375, c1: 0, c2: 0, route: (1 + 0.375) / 3 });
    await at(2500, { a: 1, b: 1, c1: 0.75, c2: 0.75, route: (2 + 0.75) / 3 });
    await at(3000, { a: 1, b: 1, c1: 1, c2: 1, route: 1 });
    await at(1550, { a: 1, b: 0.375, c1: 0, c2: 0, route: (1 + 0.375) / 3 });
    await at(0, { a: 0, b: 0, c1: 0, c2: 0, route: 0 });
    expect(errors).toEqual([]);
  });

  test('a jump past every step leaves every shape drawn, though no step was entered', async ({ page }) => {
    await openFixture(page, 'scrollama.html');
    await scrollToY(page, 4000);
    expect(await read(page)).toEqual({ a: 1, b: 1, c1: 1, c2: 1, route: 1 });
    await scrollToY(page, 0);
    expect(await read(page)).toEqual({ a: 0, b: 0, c1: 0, c2: 0, route: 0 });
    expect(await call(page, 'log')).toEqual([]);
  });

  test('painted at setup, before any frame: nothing undrawn shows whole; destroy() gives the dash back', async ({ page }) => {
    await openFixture(page, 'scrollama.html');
    await scrollToY(page, 800);
    const { before, now } = await call<{ before: string[]; now: Drawn }>(page, 'again');
    expect(before).toEqual(['', '', '', '', '']);
    expect(near(now, { a: 0.5, b: 0, c1: 0, c2: 0, route: 1 / 6 })).toBe(true);
    await call(page, 'destroy');
    expect(await call(page, 'dash')).toEqual(['|', '|', '|', '|', '|']);
  });

  test('reduced motion: every shape drawn from the start, and the callbacks fire as ever', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openFixture(page, 'scrollama.html');
    expect(await read(page)).toEqual({ a: 1, b: 1, c1: 1, c2: 1, route: 1 });
    await scrollToY(page, 800);
    expect(await call(page, 'log')).toEqual(['enter 0 down']);
  });

  test('reduced motion turned on mid-visit: drawn at once', async ({ page }) => {
    await openFixture(page, 'scrollama.html');
    await scrollToY(page, 800);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await settle(page);
    expect(await read(page)).toEqual({ a: 1, b: 1, c1: 1, c2: 1, route: 1 });
  });

  test('content growing above the story moves the steps\' lines with them, without resize()', async ({ page }) => {
    await openFixture(page, 'scrollama.html');
    await scrollToY(page, 500);
    await call(page, 'grow', 300); // step 0 now holds the line from 900, not 600
    await page.waitForTimeout(300);
    await scrollToY(page, 700);
    expect(await call(page, 'log')).toEqual([]);
    await scrollToY(page, 1000);
    expect(await call(page, 'log')).toEqual(['enter 0 down']);
  });
});

test.describe('the React, Vue and Svelte wrappers, from the built files', () => {
  type WrapperLogs = { react: string[]; vue: string[]; svelte: string[] };

  test('each runs its steps, and picks up a step added later; the Svelte action stops on destroy', async ({ page }) => {
    const errors = collectErrors(page);
    await openFixture(page, 'fw-scrollama.html');
    for (const y of [700, 1000, 1300, 1600, 2700, 3000, 3300, 3600, 4700, 5000, 5300, 5600]) await scrollToY(page, y);
    const got = await call<WrapperLogs>(page, 'logs');
    expect(got.react).toEqual(['enter r0 down', 'done r0', 'exit r0 down', 'enter r1 down', 'done r1', 'exit r1 down']);
    expect(got.vue).toEqual(['enter 0 down', 'done 0', 'exit 0 down', 'enter 1 down', 'done 1', 'exit 1 down']);
    expect(got.svelte).toEqual(['enter 0 down', 'exit 0 down', 'enter 1 down', 'exit 1 down']);

    await call(page, 'growReact');
    await call(page, 'growVue');
    await call(page, 'stopSvelte');
    await settle(page);
    for (const y of [1900, 3900, 4700]) await scrollToY(page, y);
    const more = await call<WrapperLogs>(page, 'logs');
    expect(more.react.slice(6)).toEqual(['enter r2 up', 'done r2', 'exit r2 down']);
    expect(more.vue.slice(6)).toEqual(['enter 2 down', 'done 2', 'exit 2 down']);
    expect(more.svelte).toHaveLength(4);
    expect(errors).toEqual([]);
  });
});
