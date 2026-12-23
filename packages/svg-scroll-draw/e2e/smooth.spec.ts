import { test, expect, type Page } from '@playwright/test';
import { openFixture, collectErrors, read, call } from './helpers';

/**
 * `svg-scroll-draw/smooth` with real wheels, keys and clicks. jsdom neither
 * scrolls nor lays out, so everything about where the page ends up is here.
 */
type Row = { y: number; scroll: number; limit: number; progress: number; velocity: number; moving: boolean; calls: number; ends: number; done: number; hash: string; inner: number; box: number };

const rest = (page: Page) => call<number>(page, 'rest');
const open = async (page: Page, options = {}) => {
  const errors = collectErrors(page);
  await openFixture(page, 'smooth.html');
  await call(page, 'make', options);
  await page.mouse.move(400, 300);
  return errors;
};
/** The wheel and the frames recorded after it. */
const turn = async (page: Page, px: number, ms = 1500) => {
  const log = call<[number, number][]>(page, 'record', ms);
  await page.mouse.wheel(0, px);
  return log;
};

test.describe('smoothScroll', () => {
  test('a turn of the wheel eases there over many frames, one way, and lands exactly', async ({ page }) => {
    const errors = await open(page);
    const ys = (await turn(page, 240)).map(([, y]) => y);
    expect(await rest(page)).toBe(240);
    expect(new Set(ys).size).toBeGreaterThan(10);
    expect(ys.every((y, i) => !i || y >= ys[i - 1])).toBe(true);
    expect(Math.max(...ys)).toBeLessThanOrEqual(240);
    expect(errors).toEqual([]);
  });

  test('the curve is the same at 60 and 120 frames a second', async ({ page }) => {
    await open(page);
    const slow = await call<number[]>(page, 'curve', 60);
    const fast = await call<number[]>(page, 'curve', 120);
    // The first frame has no time before it to measure from, so it counts as a sixtieth at any rate.
    slow.forEach((y, i) => expect(Math.abs(y - fast[i])).toBeLessThan(25));
    expect(slow[0]).toBeLessThan(200);
    expect(slow.at(-1)).toBeGreaterThan(594);
  });

  test('turning back goes back from where it is, not from where it was heading', async ({ page }) => {
    await open(page);
    await call(page, 'jump', 2000);
    await rest(page);
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(120);
    await page.mouse.wheel(0, -120);
    const end = await rest(page);
    expect(end).toBeLessThan(2900);
  });

  test('a box that scrolls keeps its own wheel until its end, and data-smooth-ignore keeps all of it', async ({ page }) => {
    await open(page);
    await page.mouse.move(650, 600);
    await page.mouse.wheel(0, 200);
    await rest(page);
    let row = await read<Row>(page);
    expect(row.inner).toBeGreaterThan(0);
    expect(row.y).toBe(0);
    // At its end, a new gesture goes to the page.
    await page.evaluate(() => { document.getElementById('inner')!.scrollTop = 9999; });
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, 120);
    expect(await rest(page)).toBe(120);

    // Ignored: the browser's own scroll, so nothing of ours is easing.
    await page.waitForTimeout(300);
    await page.mouse.move(200, 480);
    await page.mouse.wheel(0, 100);
    expect((await read<Row>(page)).moving).toBe(false);
  });

  test('keys: arrows, Page Down, End and Home ease; a text field keeps its own', async ({ page }) => {
    await open(page);
    const view = await page.evaluate(() => document.documentElement.clientHeight);
    await page.keyboard.press('ArrowDown');
    expect((await read<Row>(page)).moving).toBe(true);
    expect(await rest(page)).toBe(80);
    await page.keyboard.press('PageDown');
    expect(await rest(page)).toBe(Math.round(80 + view * 0.875));
    await page.keyboard.press('End');
    const end = await rest(page);
    expect(end).toBe(Math.round((await read<Row>(page)).limit));
    await page.keyboard.press('Home');
    expect(await rest(page)).toBe(0);
    await call(page, 'focus', 'field');
    await page.keyboard.press('End');
    await page.keyboard.press('Space');
    expect(await rest(page)).toBe(0);
  });

  test('a link to a place on the page eases there, with the address, :target and scroll-margin', async ({ page }) => {
    await open(page);
    const log = call<[number, number][]>(page, 'record', 400);
    await page.click('#link');
    const early = (await log).map(([, y]) => y);
    // No flash of the destination: the jump the browser made was undone before a frame was painted.
    expect(early.every((y, i) => !i || y - early[i - 1] < 900)).toBe(true);
    expect(early.filter((y) => y > 0 && y < 2900).length).toBeGreaterThan(3);
    expect(await rest(page)).toBe(2950);
    const row = await read<Row>(page);
    expect(row.hash).toBe('#sect');
    expect(await page.evaluate(() => document.querySelector(':target')?.id)).toBe('sect');
    await page.goBack();
    expect(new URL(page.url()).hash).toBe('');
  });

  test('scrollTo: a selector, an offset, the ends, at once, and onComplete once each', async ({ page }) => {
    await open(page);
    await call(page, 'to', '#sect', { offset: -30 });
    expect(await rest(page)).toBe(2920);
    await call(page, 'to', 'top', { immediate: true });
    expect((await read<Row>(page)).y).toBe(0);
    await call(page, 'to', 'bottom');
    const end = await rest(page);
    const row = await read<Row>(page);
    expect(end).toBe(Math.round(row.limit));
    expect(row.progress).toBeCloseTo(1, 2);
    expect(row.done).toBe(3);
    // Already there.
    await call(page, 'to', 'bottom');
    expect((await read<Row>(page)).done).toBe(4);
  });

  test('something else moving the page takes over; the ease does not pull it back', async ({ page }) => {
    await open(page);
    await call(page, 'to', 5000);
    await page.waitForTimeout(150);
    await call(page, 'jump', 1000);
    expect(await rest(page)).toBe(1000);
    expect((await read<Row>(page)).done).toBe(0);
  });

  test('scrollTo an element still finds it when the page grows on the way', async ({ page }) => {
    await open(page);
    await call(page, 'to', '#sect');
    await page.waitForTimeout(150);
    await call(page, 'grow', 700);
    await rest(page);
    const top = await page.evaluate(() => document.getElementById('sect')!.getBoundingClientRect().top);
    expect(Math.abs(top - 50)).toBeLessThan(2);
  });

  test('stop() holds the page and start() lets it go; boxes still scroll', async ({ page }) => {
    await open(page);
    await call(page, 'stop');
    await page.mouse.wheel(0, 400);
    await page.keyboard.press('PageDown');
    expect(await rest(page)).toBe(0);
    await page.mouse.move(650, 600);
    await page.mouse.wheel(0, 100);
    await rest(page);
    expect((await read<Row>(page)).inner).toBeGreaterThan(0);
    await page.mouse.move(400, 300);
    await call(page, 'start');
    await page.mouse.wheel(0, 120);
    expect(await rest(page)).toBe(120);
  });

  test('a page whose overflow is hidden stays put', async ({ page }) => {
    await open(page);
    await call(page, 'lock', true);
    await page.mouse.wheel(0, 400);
    await page.keyboard.press('PageDown');
    expect(await rest(page)).toBe(0);
  });

  test('one scrollend for one ease, not one for each step', async ({ page }) => {
    await open(page);
    const has = await page.evaluate(() => 'onscrollend' in window);
    test.skip(!has, 'no scrollend here');
    await page.mouse.wheel(0, 360);
    await rest(page);
    await page.waitForTimeout(200);
    expect((await read<Row>(page)).ends).toBe(1);
  });

  test('a scrolling box of its own, with the page left alone', async ({ page }) => {
    await open(page, { container: '#box' });
    await page.mouse.move(800, 700);
    await page.mouse.wheel(0, 240);
    await rest(page);
    const row = await read<Row>(page);
    expect(Math.round(row.box)).toBe(240);
    expect(row.y).toBe(0);
  });

  test('reduced motion, also when turned on halfway: no easing', async ({ page }) => {
    await open(page);
    await call(page, 'to', 4000);
    await page.waitForTimeout(100);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForTimeout(50);
    expect((await read<Row>(page)).y).toBe(4000);
    await call(page, 'to', 1000);
    const row = await read<Row>(page);
    expect(row.y).toBe(1000);
    expect(row.moving).toBe(false);
  });

  test('destroy() gives the wheel back to the browser', async ({ page }) => {
    await open(page);
    await call(page, 'destroy');
    const kept = await page.evaluate(() => {
      const e = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
      document.body.dispatchEvent(e);
      return e.defaultPrevented;
    });
    expect(kept).toBe(false);
  });
});
