import { test, expect, type Page } from '@playwright/test';
import { openFixture, collectErrors, scrollToY, call, settle } from './helpers';

/**
 * `svg-scroll-draw/border` in a real browser (fixtures/border.html): the path
 * against the border the browser paints, checked with the browser's own hit
 * test (it follows border-radius) along the whole outline for square, round,
 * per-corner, elliptical, percentage and pill shapes; insets inside an uneven
 * border and outside the box; the overlay changing no layout; a resize; hover
 * and focus; the beam; drawing in on scroll and with it; reduced motion, at
 * load and turned on mid-visit; destroy().
 */

type Hug = { misses: unknown[]; count: number };
type Box = { el: number[]; path: number[]; svg: number[] };
type Overlay = { first: boolean; count: number; position: string; pointerEvents: string; ariaHidden: string; mode: string; elPosition: string } | null;
type Anim = { iterations: number; duration: number; state: string };
type Dash = { array: number[]; offset: number; len: number; stroke: string };

const drawn = (page: Page, id: string) => call<number | null>(page, 'drawn', id);
const anims = (page: Page, id: string) => call<Anim[] | null>(page, 'anims', id);

async function at(page: Page, id: string, p: number): Promise<void> {
  await scrollToY(page, await call<number>(page, 'yAt', id, p));
  await settle(page);
}

test.describe('svg-scroll-draw/border', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = collectErrors(page);
    await openFixture(page, 'border.html');
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('the path lies on the real border box, by the browser’s own hit test, for every kind of radius', async ({ page }) => {
    // #chip is sized by its content, so the overlay must not have been in the flow when it was measured.
    for (const id of ['sq', 'r16', 'per', 'ell', 'pill', 'oval', 'big', 'grow', 'chip', 'stack']) {
      const hug = await call<Hug>(page, 'hug', id);
      expect(hug, id).toEqual({ misses: [], count: 0 });
    }
  });

  test('the outline spans the border box exactly', async ({ page }) => {
    for (const id of ['sq', 'r16', 'per', 'ell', 'pill', 'oval', 'big', 'chip']) {
      const { el, path, svg } = await call<Box>(page, 'box', id);
      path.forEach((n, i) => expect(n, `${id} ${i}`).toBeCloseTo([0, 0, el[0], el[1]][i], 1));
      expect(svg, id).toEqual([0, 0, el[0], el[1]]);
    }
    // A button sized by its text, the default inset: a 2px line inside its 1px border.
    const btn = await call<Box>(page, 'box', 'btn');
    [2, 2, btn.el[0] - 2, btn.el[1] - 2].forEach((n, i) => expect(btn.path[i], `btn ${i}`).toBeCloseTo(n, 1));
    expect(btn.el[0]).toBeLessThan(160);
  });

  test('inside runs inside an uneven CSS border; outside runs outside the box; rough wanders but stays near', async ({ page }) => {
    // #thick: 6px border, 12px on the left, a 2px line: its middle 1px into the padding box.
    const thick = await call<Box>(page, 'box', 'thick');
    [13, 7, thick.el[0] - 7, thick.el[1] - 7].forEach((n, i) => expect(thick.path[i]).toBeCloseTo(n, 1));
    // #out: a 4px line, its middle 2px outside.
    const out = await call<Box>(page, 'box', 'out');
    [-2, -2, out.el[0] + 2, out.el[1] + 2].forEach((n, i) => expect(out.path[i]).toBeCloseTo(n, 1));
    // #rough, roughness 2: never more than about 3.4px off, and the end that runs past the start 3px more;
    // 7px either side is still inside and outside.
    expect(await call<Hug>(page, 'hug', 'rough', 7)).toEqual({ misses: [], count: 0 });
    const tight = await call<Hug>(page, 'hug', 'rough', 0.6);
    expect(tight.count).toBeGreaterThan(20);
  });

  test('the overlay is the first child, out of pointers’ and screen readers’ way, and nothing on the page moves', async ({ page }) => {
    const o = await call<Overlay>(page, 'overlay', 'r16');
    expect(o).toEqual({ first: true, count: 1, position: 'absolute', pointerEvents: 'none', ariaHidden: 'true', mode: 'hover', elPosition: 'relative' });
    // An absolutely placed element keeps its position.
    expect((await call<Overlay>(page, 'overlay', 'placed'))!.elPosition).toBe('absolute');
    // Every element on the page where it was, #stack's space-y and `> *` rules included.
    expect(await call(page, 'layoutShift')).toBe(0);
  });

  test('it re-measures when the element changes size', async ({ page }) => {
    const before = await call<Box>(page, 'box', 'grow');
    expect(before.el[0]).toBe(260);
    await call(page, 'setWidth', 'grow', 420);
    await expect.poll(async () => (await call<Box>(page, 'box', 'grow')).path[2], { timeout: 2000 }).toBeCloseTo(420, 1);
    expect((await call<Box>(page, 'box', 'grow')).svg).toEqual([0, 0, 420, 120]);
    expect(await call<Hug>(page, 'hug', 'grow')).toEqual({ misses: [], count: 0 });
  });

  test('hover draws it while the pointer is over it, and undraws it after; focus does the same', async ({ page }) => {
    expect(await drawn(page, 'btn')).toBe(0);
    await page.hover('#btn');
    expect(await anims(page, 'btn')).toHaveLength(1);
    await expect.poll(() => drawn(page, 'btn'), { timeout: 4000 }).toBe(1);
    await page.mouse.move(890, 790);
    await expect.poll(() => drawn(page, 'btn'), { timeout: 4000 }).toBe(0);
    await page.focus('#btn');
    await expect.poll(() => drawn(page, 'btn'), { timeout: 4000 }).toBe(1);
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await expect.poll(() => drawn(page, 'btn'), { timeout: 4000 }).toBe(0);
    expect((await call<Dash>(page, 'dash', 'btn')).stroke).toBe('#e11');
  });

  test('beam: one dash of beamLength runs round the outline, forever, at speed px a second', async ({ page }) => {
    const d = await call<Dash>(page, 'dash', 'beam');
    expect(d.array[0]).toBeCloseTo(60, 1);
    expect(d.array[0] + d.array[1]).toBeCloseTo(d.len, 0);
    const [a] = (await anims(page, 'beam'))!;
    expect(a.iterations).toBe(Infinity);
    expect(a.duration).toBeCloseTo((d.len / 400) * 1000, 0);
    expect(a.state).toBe('running');
    const first = (await call<Dash>(page, 'dash', 'beam')).offset;
    await page.waitForTimeout(150);
    expect((await call<Dash>(page, 'dash', 'beam')).offset).not.toBe(first);
    expect(await call(page, 'gradient', 'beam')).toEqual(['#f0f', '#0ff']);
  });

  test('draw: drawn in over its duration once it scrolls into view, undrawn when it leaves below', async ({ page }) => {
    expect(await drawn(page, 'draw')).toBe(0);
    await at(page, 'draw', 0.2);
    expect(await anims(page, 'draw')).toHaveLength(1);
    expect(await drawn(page, 'draw')).toBeLessThan(1);
    await expect.poll(() => drawn(page, 'draw'), { timeout: 4000 }).toBe(1);
    await scrollToY(page, 0);
    await settle(page);
    expect(await drawn(page, 'draw')).toBe(0);
  });

  test('scrub: the scroll draws it through the window, and back', async ({ page }) => {
    await at(page, 'scrub', 0.5);
    expect(await drawn(page, 'scrub')).toBeCloseTo(0.5, 1);
    expect(await call<number>(page, 'progress', 'scrub')).toBeCloseTo(0.5, 1);
    // Past the end of the window: WebKit lands a fractional scroll a hair short of it.
    await at(page, 'scrub', 1.1);
    expect(await drawn(page, 'scrub')).toBe(1);
    await at(page, 'scrub', 0.25);
    expect(await drawn(page, 'scrub')).toBeCloseTo(0.25, 1);
    expect(await anims(page, 'scrub')).toEqual([]);
  });

  test('reduced motion turned on mid-visit: the beam goes, a drawing finishes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(() => call<Overlay>(page, 'overlay', 'beam')).toBeNull();
    expect(await drawn(page, 'draw')).toBe(1);
    expect(await drawn(page, 'scrub')).toBe(1);
  });

  test('destroy() takes the svg out and puts the element back as it was', async ({ page }) => {
    for (const id of ['r16', 'btn', 'beam', 'draw', 'placed']) {
      const r = await call<{ html: string; was: string; svgs: number }>(page, 'destroy', id);
      expect(r.svgs, id).toBe(0);
      expect(r.html, id).toBe(r.was);
    }
  });
});

test('a page loaded under reduced motion: drawings finished at once, hover at once, no beam', async ({ page }) => {
  const errors = collectErrors(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openFixture(page, 'border.html');
  expect(await drawn(page, 'draw')).toBe(1);
  expect(await drawn(page, 'scrub')).toBe(1);
  expect(await anims(page, 'draw')).toEqual([]);
  expect(await call<Overlay>(page, 'overlay', 'beam')).toBeNull();
  const beam = await call<{ html: string; was: string }>(page, 'destroy', 'beam');
  expect(beam.html).toBe(beam.was);
  await page.hover('#btn');
  await settle(page);
  expect(await drawn(page, 'btn')).toBe(1);
  expect(await anims(page, 'btn')).toEqual([]);
  expect(errors).toEqual([]);
});

test('the React, Vue and Svelte wrappers: one border each, on the element they render, following their options, gone on unmount', async ({ page }) => {
  const errors = collectErrors(page);
  await openFixture(page, 'fw-border.html');
  // StrictMode mounted the React ones twice: still one svg each.
  expect(await call<number>(page, 'svgs')).toBe(5);
  expect(await call(page, 'mode', 'r-btn')).toBe('hover');
  expect(await call(page, 'stroke', 'r-btn')).toBe('#e11');
  expect(await call(page, 'mode', 'r-hook')).toBe('beam');
  expect(await call(page, 'mode', 'v-card')).toBe('beam');
  expect(await call(page, 'stroke', 'v-card')).toMatch(/^url\(#scroll-border-\d+\)$/);
  expect(await call(page, 'mode', 's-card')).toBe('hover');
  // Inset 0: the outline spans the border box.
  for (const id of ['v-card', 's-card']) {
    const [x, y, w, h, ew, eh] = await call<number[]>(page, 'box', id);
    expect([x, y, w, h]).toEqual([0, 0, ew, eh]);
  }

  // React sets the button's textContent for a new lone text child, which takes the svg out: it goes back.
  await call(page, 'setLabel', 'Copied!');
  await settle(page);
  expect(await call(page, 'text', 'r-label')).toBe('Copied!');
  expect(await call(page, 'mode', 'r-label')).toBe('hover');

  await call(page, 'setReact', 'beam');
  await call(page, 'setVue', 'hover');
  await call(page, 'svelte', { mode: 'draw', inset: 0 });
  await settle(page);
  expect(await call(page, 'mode', 'r-btn')).toBe('beam');
  expect(await call(page, 'mode', 'v-card')).toBe('hover');
  expect(await call(page, 'mode', 's-card')).toBe('draw');
  expect(await call<number>(page, 'svgs')).toBe(5);

  await call(page, 'unmount');
  expect(await call<number>(page, 'svgs')).toBe(0);
  expect(await page.evaluate(() => document.getElementById('s-card')!.getAttribute('style'))).toBeNull();
  expect(errors).toEqual([]);
});
