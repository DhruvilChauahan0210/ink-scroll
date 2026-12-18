import { expect, test, type Page } from '@playwright/test';

// The page is @angular/platform-server's render of e2e/fixtures/angular-app.mjs, hydrated in
// the browser with the icons linked ahead of time by the Angular linker.
async function open(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/e2e/fixtures/build/angular.html');
  await page.waitForFunction(() => (window as any).ready || (window as any).errors?.length);
  return errors;
}

const dash = (page: Page, sel: string) => page.locator(`${sel} > :not(title)`).first().evaluate((el) => (el as SVGElement).style.strokeDasharray || (el as SVGElement).style.visibility);

test.describe('Angular', () => {
  test('hydrates the server-rendered icons in place and draws on mount', async ({ page }) => {
    const ssr = await (await page.request.get('/e2e/fixtures/build/angular.html')).text();
    expect(ssr.match(/<svg\b[^>]*id="ng-check"[^>]*>/)![0]).toContain('data-scroll-draw-pending=""');
    expect(ssr).toContain('ngh='); // hydration annotations
    const errors = await open(page);
    expect(await page.evaluate(() => (window as any).errors)).toEqual([]);
    expect(await page.locator('#ng-check').getAttribute('class')).toBe('lucide lucide-check');
    expect(await page.locator('#ng-check path').count()).toBe(1);
    expect(await page.locator('#ng-check path').getAttribute('d')).toBe('M20 6 9 17l-5-5');
    expect(await page.locator('#ng-check').getAttribute('width')).toBe('32');
    // lucide-angular's component: the <svg> inside it.
    expect(await page.locator('#ng-legacy > svg').getAttribute('class')).toBe('lucide lucide-check');
    expect(await page.locator('#ng-legacy svg path').count()).toBe(1);
    // Both drew on mount (provideLucideConfig set a 600 ms draw) and emitted drawComplete.
    await expect.poll(() => page.evaluate(() => (window as any).events.slice().sort()), { timeout: 3000 }).toEqual(['angular:check', 'angular:legacy']);
    expect(await page.locator('#ng-check').getAttribute('data-scroll-draw-pending')).toBeNull();
    expect(errors).toEqual([]);
  });

  test('hover redraws, for svg[lucideBell] and svg[lucideIcon]', async ({ page }) => {
    await open(page);
    for (const [btn, icon] of [['ng-btn', '#ng-bell'], ['ng-dyn-btn', '#ng-dyn']]) {
      expect(await page.locator(`${icon} path`).count(), icon).toBe(2);
      expect(await dash(page, icon), icon).toBe('');
      await page.locator(`#${btn}`).hover();
      await expect.poll(() => dash(page, icon), { timeout: 1000 }).not.toBe('');
    }
  });

  test('morphs a pair: a click toggles menu ↔ x, and [active] drives copy ↔ check', async ({ page }) => {
    await open(page);
    expect(await page.locator('#ng-menu').getAttribute('class')).toContain('lucide-menu');
    await page.locator('#ng-menu-btn').click();
    await expect.poll(() => page.locator('#ng-menu g[data-morph]').count(), { timeout: 500 }).toBe(1);
    await expect.poll(() => page.locator('#ng-menu').getAttribute('class'), { timeout: 2000 }).toContain('lucide-x');
    await expect.poll(() => page.locator('#ng-menu g[data-morph]').count(), { timeout: 2000 }).toBe(0);
    expect(await page.locator('#ng-menu path').evaluateAll((ps) => ps.map((p) => p.getAttribute('d')))).toEqual(['M18 6 6 18', 'm6 6 12 12']);
    expect(await page.evaluate(() => (window as any).events)).toContain('angular:menu:true');
    await page.evaluate(() => (window as any).setCopied(true));
    await expect.poll(() => page.locator('#ng-copy').getAttribute('class'), { timeout: 2000 }).toContain('lucide-check');
    await expect.poll(() => page.locator('#ng-copy g[data-morph]').count(), { timeout: 2000 }).toBe(0);
    expect(await page.locator('#ng-copy path').getAttribute('d')).toBe('M20 6 9 17l-5-5');
  });

  test('morphs a 0.4.0 pair on click: square ↔ square-check, landing on Lucide\'s elements', async ({ page }) => {
    await open(page);
    const nodes = await page.evaluate(async () => (await fetch('/e2e/fixtures/build/lucide-icon-nodes.json')).json());
    const want = (name: string) => nodes[name].map(([t, a]: [string, Record<string, string>]) => `${t} ${Object.entries(a).map(([k, v]) => `${k}=${v}`).sort().join(' ')}`);
    const got = () => page.locator('#ng-new > :not(g)').evaluateAll((els) => els.map((c) => `${c.tagName.toLowerCase()} ${Array.from(c.attributes).map((x) => `${x.name}=${x.value}`).sort().join(' ')}`));
    expect(await got()).toEqual(want('square'));
    await page.locator('#ng-new-btn').click();
    await expect.poll(() => page.locator('#ng-new g[data-morph]').count(), { timeout: 500 }).toBe(1);
    await expect.poll(() => page.locator('#ng-new').getAttribute('class'), { timeout: 2000 }).toContain('lucide-square-check');
    await expect.poll(() => page.locator('#ng-new g[data-morph]').count(), { timeout: 2000 }).toBe(0);
    expect(await got()).toEqual(want('square-check'));
  });
});
