import { expect, test, type Page } from '@playwright/test';

/** The script-tag build under a strict Content-Security-Policy: no inline styles, no inline scripts. */
async function open(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && errors.push(m.text()));
  await page.goto('/e2e/fixtures/behaviour.html');
  return errors;
}

/** Whether any stroke of the icon in `sel` is hidden or part-drawn. */
const drawing = (page: Page, sel: string) =>
  page.locator(`${sel} svg > *`).evaluateAll((els) => els.some((el) => (el as SVGElement).style.visibility === 'hidden' || (el as SVGElement).style.strokeDasharray !== ''));
const drawn = (page: Page, sel: string) => expect.poll(() => drawing(page, sel), { timeout: 3000 }).toBe(false);
const starts = (page: Page, sel: string) => expect.poll(() => drawing(page, sel), { timeout: 1000 }).toBe(true);
/** Whether the icon starts drawing at any frame of the next 200 ms, over `act`. */
async function redrawsDuring(page: Page, sel: string, act: () => Promise<void>) {
  await page.evaluate((sel) => {
    const w = window as unknown as { seen: boolean };
    w.seen = false;
    const look = () => {
      w.seen ||= Array.from(document.querySelectorAll(`${sel} svg > *`)).some((el) => (el as SVGElement).style.visibility === 'hidden' || (el as SVGElement).style.strokeDasharray !== '');
      requestAnimationFrame(look);
    };
    look();
  }, sel);
  await act();
  await page.waitForTimeout(200);
  return page.evaluate(() => (window as unknown as { seen: boolean }).seen);
}

test('hover: a click on the hovered button, or into the field beside the icon, does not draw it again', async ({ page }) => {
  await open(page);
  for (const [host, target] of [['#save', '#save'], ['#find', '#q']]) {
    await page.locator(host).hover();
    await starts(page, host);
    await drawn(page, host);
    expect(await redrawsDuring(page, host, () => page.locator(target).click()), host).toBe(false);
  }
});

test('hover: keyboard focus draws, once for the whole host', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari does not tab to links or buttons by default');
  await open(page);
  await page.keyboard.press('Tab');
  await expect(page.locator('#save')).toBeFocused();
  await starts(page, '#save');
  await page.locator('#q').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#one')).toBeFocused();
  await starts(page, '#row');
  await drawn(page, '#row');
  expect(await redrawsDuring(page, '#row', () => page.keyboard.press('Tab'))).toBe(false);
  await expect(page.locator('#two')).toBeFocused();
});

test('hover: a row marked data-draw-host draws its icon', async ({ page }) => {
  await open(page);
  await page.locator('#two').hover();
  await starts(page, '#row');
});

test('view draws once; with once="false" it draws on every return', async ({ page }) => {
  await open(page);
  const show = () => page.locator('#once').scrollIntoViewIfNeeded();
  expect(await drawing(page, '#once')).toBe(true);
  await show();
  await drawn(page, '#once');
  await drawn(page, '#again');
  await page.evaluate(() => scrollTo(0, 0));
  await starts(page, '#again');
  expect(await drawing(page, '#once')).toBe(false);
  await show();
  await drawn(page, '#again');
});

test('a strict Content-Security-Policy refuses nothing while drawing and morphing', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => {
    (window as any).refused = [];
    document.addEventListener('securitypolicyviolation', (e) => (window as any).refused.push(`${e.violatedDirective} ${e.sample}`));
  });
  await page.locator('#menu').click();
  await expect.poll(() => page.locator('#menu svg').getAttribute('class'), { timeout: 2000 }).toContain('lucide-x');
  expect(await page.evaluate(() => (window as any).refused)).toEqual([]);
  expect(errors).toEqual([]);
});

test('a click on a label with a checkbox in it morphs the icon once', async ({ page }) => {
  await open(page);
  const icon = page.locator('#agree svg');
  const box = page.locator('#agree input');
  for (const [press, checked, name] of [['span', true, 'lucide-square-check'], ['input', false, 'lucide-square'], ['svg', true, 'lucide-square-check']] as const) {
    await page.locator(`#agree ${press}`).click();
    expect(await box.isChecked(), press).toBe(checked);
    await expect(icon, press).toHaveClass(new RegExp(`${name}( |$)`));
    await page.waitForTimeout(500);
    await expect(icon, press).toHaveClass(new RegExp(`${name}( |$)`));
  }
});

test('a name there is no pair for: the icon still draws', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('#odd svg')).toBeVisible();
  await drawn(page, '#odd');
  await page.locator('#odd').click();
  await expect(page.locator('#odd svg')).toHaveClass(/lucide-bell( |$)/);
  expect(errors).toEqual([]);
});

test('printing shows an icon not reached yet, whole', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium prints from a test');
  await open(page);
  expect(await drawing(page, '#once')).toBe(true);
  // Added after the icons' own listener, so it sees the page as it goes to paper.
  await page.evaluate(() => {
    const whole = () => Array.from(document.querySelectorAll('draw-icon svg > *')).every((el) => !(el as SVGElement).getAttribute('style'));
    addEventListener('beforeprint', () => ((window as any).printed = whole()));
  });
  await page.pdf();
  expect(await page.evaluate(() => (window as any).printed)).toBe(true);
  expect(await drawing(page, '#once')).toBe(true);
});

test('no-flash.css: hidden while the script is on its way, shown if it never comes, and on paper', async ({ page }) => {
  const icon = '<svg data-scroll-draw-pending width="24" height="24" fill="none" stroke="currentColor"><path d="M20 6 9 17l-5-5"/></svg>';
  await page.route('**/no-script.html', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><link rel="stylesheet" href="/dist/no-flash.css">${icon}` }));
  await page.goto('/no-script.html');
  const opacity = () => page.locator('path').evaluate((el) => getComputedStyle(el).strokeOpacity);
  expect(await opacity()).toBe('0');
  await page.emulateMedia({ media: 'print' });
  expect(await opacity()).toBe('1');
  await page.emulateMedia({ media: 'screen' });
  expect(await opacity()).toBe('0');
  await expect.poll(opacity, { timeout: 6000 }).toBe('1');
});
