import { expect, test, type Page } from '@playwright/test';

// dist/cdn/*.global.js from plain HTML files: one <script src>, no bundler, no modules.
async function open(page: Page, file: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`/e2e/fixtures/${file}`);
  await page.waitForFunction(() => (window as any).ready);
  return errors;
}

test.describe('script tag', () => {
  test('defines <draw-icon> with every icon, sets window.DrawIcons, and draws on mount', async ({ page }) => {
    const errors = await open(page, 'cdn.html');
    const api = await page.evaluate(() => {
      const d = (window as any).DrawIcons;
      return { icons: Object.keys(d.icons).length, fns: ['createIcon', 'createIcons', 'registerIcons', 'toSvg', 'drawIcon'].filter((k) => typeof d[k] === 'function'), pairs: d.MORPH_PAIRS.length, defined: !!customElements.get('draw-icon') };
    });
    expect(api).toEqual({ icons: 2199, fns: ['createIcon', 'createIcons', 'registerIcons', 'toSvg', 'drawIcon'], pairs: 105, defined: true });
    expect(await page.locator('#c-check svg').getAttribute('class')).toBe('lucide lucide-check');
    expect(await page.locator('#c-check svg path').getAttribute('d')).toBe('M20 6 9 17l-5-5');
    expect(await page.locator('#c-check svg').getAttribute('width')).toBe('40');
    // An alias, and an icon outside the 200 most used.
    expect(await page.locator('#c-alias svg').getAttribute('class')).toContain('lucide-square-pen');
    expect(await page.locator('#c-rare svg').getAttribute('class')).toContain('lucide-a-arrow-down');
    // Lucide's <i data-lucide> placeholder, replaced by createIcons(): its id carries over to the <svg>.
    expect(await page.locator('i[data-lucide]').count()).toBe(0);
    expect(await page.locator('#grid > svg#c-placeholder.lucide-trophy').count()).toBe(1);
    await expect.poll(() => page.evaluate(() => (window as any).events), { timeout: 3000 }).toContain('check');
    expect(errors).toEqual([]);
  });

  test('hover redraws', async ({ page }) => {
    await open(page, 'cdn.html');
    const first = page.locator('#c-bell svg > *').first();
    expect(await first.evaluate((el) => (el as SVGElement).style.strokeDasharray)).toBe('');
    await page.locator('#c-btn').hover();
    await expect.poll(() => first.evaluate((el) => (el as SVGElement).style.strokeDasharray || (el as SVGElement).style.visibility), { timeout: 1000 }).not.toBe('');
  });

  test('morphs a pair on click: menu ↔ x', async ({ page }) => {
    await open(page, 'cdn.html');
    await page.locator('#c-menu-btn').click();
    await expect.poll(() => page.locator('#c-menu svg g[data-morph]').count(), { timeout: 500 }).toBe(1);
    await expect.poll(() => page.locator('#c-menu svg').getAttribute('class'), { timeout: 2000 }).toContain('lucide-x');
    await expect.poll(() => page.locator('#c-menu svg g[data-morph]').count(), { timeout: 2000 }).toBe(0);
    expect(await page.locator('#c-menu svg path').evaluateAll((ps) => ps.map((p) => p.getAttribute('d')))).toEqual(['M18 6 6 18', 'm6 6 12 12']);
    expect(await page.evaluate(() => (window as any).events)).toContain('menu:true');
  });

  test('morphs a 0.4.0 pair on click: eye ↔ eye-closed, landing on Lucide\'s elements', async ({ page }) => {
    await open(page, 'cdn.html');
    const nodes = await page.evaluate(async () => (await fetch('/e2e/fixtures/build/lucide-icon-nodes.json')).json());
    const want = (name: string) => nodes[name].map(([t, a]: [string, Record<string, string>]) => `${t} ${Object.entries(a).map(([k, v]) => `${k}=${v}`).sort().join(' ')}`);
    const got = () => page.locator('#c-new svg > :not(g)').evaluateAll((els) => els.map((c) => `${c.tagName.toLowerCase()} ${Array.from(c.attributes).map((x) => `${x.name}=${x.value}`).sort().join(' ')}`));
    expect(await got()).toEqual(want('eye'));
    await page.locator('#c-new-btn').click();
    await expect.poll(() => page.locator('#c-new svg g[data-morph]').count(), { timeout: 500 }).toBe(1);
    await expect.poll(() => page.locator('#c-new svg').getAttribute('class'), { timeout: 2000 }).toContain('lucide-eye-closed');
    await expect.poll(() => page.locator('#c-new svg g[data-morph]').count(), { timeout: 2000 }).toBe(0);
    expect(await got()).toEqual(want('eye-closed'));
  });

  test('the top-200 build: the common icons and the morph pairs, not the rest', async ({ page }) => {
    const warnings: string[] = [];
    page.on('console', (m) => m.type() === 'warning' && warnings.push(m.text()));
    const errors = await open(page, 'cdn-top200.html');
    // The top 200 and every icon in a morph pair (265 with 0.4.0's 105 pairs), from the build's own list.
    const meta = await page.evaluate(async () => (await fetch('/dist/meta.json')).json());
    const morphing = new Set(meta.morphs.flat());
    const expected = meta.icons.filter((i: { tuned: boolean; name: string }) => i.tuned || morphing.has(i.name)).length;
    expect(expected).toBe(265);
    expect(await page.evaluate(() => Object.keys((window as any).DrawIcons.icons).length)).toBe(expected);
    expect(await page.locator('#t-check svg').getAttribute('class')).toBe('lucide lucide-check');
    expect(await page.locator('#t-rare svg').count()).toBe(0);
    expect(warnings.join('\n')).toContain('a-arrow-down');
    await page.locator('#t-menu-btn').click();
    await expect.poll(() => page.locator('#t-menu svg').getAttribute('class'), { timeout: 2000 }).toContain('lucide-x');
    await expect.poll(() => page.evaluate(() => (window as any).events), { timeout: 3000 }).toContain('check');
    expect(errors).toEqual([]);
  });
});
