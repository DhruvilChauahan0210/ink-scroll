// @vitest-environment node
// The built Angular entry (ngc's partial compilation, JIT-compiled here) rendered on the server by
// @angular/platform-server, as an Angular SSR app renders it. Needs `npm run build` first.
import { describe, expect, it } from 'vitest';
import type { Provider, Type } from '@angular/core';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { data, morphPairs } from './helpers';

const require = createRequire(import.meta.url);
const dist = join(__dirname, '../dist');
const PENDING = 'data-scroll-draw-pending';
const pascal = (s: string) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/**
 * Node loads these itself: vitest.config.ts externalizes dist/, which is 4,000
 * modules Node loads in a second and Vite would transform for a minute. Angular
 * is external too (it is in node_modules), so the app and the icons share one
 * @angular/core.
 */
const nativeImport = (url: string): Promise<Record<string, any>> => import(/* @vite-ignore */ url);
const pkg = (name: string) => nativeImport(name);

type Ng = Record<string, any>;
let cache: Promise<{ ng: Ng; morph: Ng; core: Ng; browser: Ng; server: Ng }> | null = null;
function load() {
  if (!existsSync(join(dist, 'angular/index.js'))) throw new Error('dist/angular is missing: run `npm run build` first');
  cache ??= (async () => {
    await pkg('@angular/compiler');
    const [core, browser, server] = await Promise.all([pkg('@angular/core'), pkg('@angular/platform-browser'), pkg('@angular/platform-server')]);
    const ng = await nativeImport(join(dist, 'angular/index.js'));
    const morph = await nativeImport(join(dist, 'angular/morph/index.js'));
    return { ng, morph, core, browser, server };
  })();
  return cache;
}

/** Render a template on the server; returns what is inside the root element. */
async function render(template: string, imports: unknown[], providers: Provider[] = []): Promise<string> {
  const { core, browser, server } = await load();
  class App {}
  core.Component({ selector: 'app-root', imports: imports as Type<unknown>[], template, providers })(App);
  const html: string = await server.renderApplication(
    (context: unknown) => browser.bootstrapApplication(App, { providers: [server.provideServerRendering(), core.provideZonelessChangeDetection()] }, context),
    { document: '<html><body><app-root></app-root></body></html>', url: '/' },
  );
  return html.match(/<app-root[^>]*>([^]*)<\/app-root>/)![1];
}

/** Each `<svg>` (with its children) in some markup. */
const svgs = (html: string) => [...html.matchAll(/<svg\b[^>]*>[^]*?<\/svg>/g)].map((m) => m[0]);
const norm = (tag: string, attrs: string) => `${tag} ${[...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => `${m[1]}=${m[2]}`).sort().join(' ')}`;
const elementsOf = (html: string) => [...html.matchAll(/<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)\/?>/g)].map((m) => norm(m[1], m[2]));
const svgAttrs = (html: string): Record<string, string> => Object.fromEntries([...html.match(/^<svg\b([^>]*)>/)![1].matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const staticElements = (name: string) => elementsOf(readFileSync(require.resolve(`lucide-static/icons/${name}.svg`), 'utf8'));

describe('svg-scroll-draw-icons/angular', () => {
  it("exports every name @lucide/angular exports, and lucide-angular's module, component and icon names", { timeout: 180_000 }, async () => {
    const { ng } = await load();
    const ours = new Set(Object.keys(ng));
    const dts = readFileSync(join(dirname(require.resolve('@lucide/angular')), '../types/lucide-angular.d.ts'), 'utf8');
    const theirs = new Set<string>();
    for (const m of dts.matchAll(/^export declare (?:abstract )?(?:class|const|function) (\w+)/gm)) theirs.add(m[1]);
    theirs.add('icons');
    expect(theirs.size).toBeGreaterThan(2500);
    expect([...theirs].filter((n) => !ours.has(n))).toEqual([]);
    // lucide-angular: the module, the component and every icon's data under lucide-react's (unprefixed) names.
    for (const n of ['LucideAngularModule', 'LucideAngularComponent', 'LucideIconConfig', 'LucideIconProvider', 'Check', 'CheckIcon', 'Edit', 'Home']) expect(ours.has(n), n).toBe(true);
    const { icons } = await data();
    for (const i of icons) for (const e of i.exports) expect(ours.has(e), e).toBe(true);
    // An alias is the same class, so it has the canonical selector.
    expect(ng.LucideEdit).toBe(ng.LucideSquarePen);
    expect((ng.LucideCheck as { icon: { name: string } }).icon.name).toBe('check');
  });

  it("renders @lucide/angular's markup: the top 200 icons' elements are lucide-static's", async () => {
    const { ng } = await load();
    const { icons } = await data();
    const top = icons.filter((i) => i.top);
    const html = await render(top.map((i) => `<svg lucide${pascal(i.name)} trigger="none"></svg>`).join(''), top.map((i) => ng[`Lucide${pascal(i.name)}`]));
    const out = svgs(html);
    expect(out.length).toBe(200);
    top.forEach((i, k) => {
      const a = svgAttrs(out[k]);
      expect(a.class, i.name).toBe(['lucide', `lucide-${i.name}`, ...(i.aliases ?? []).map((x) => `lucide-${x}`)].join(' '));
      expect(a).toMatchObject({ xmlns: 'http://www.w3.org/2000/svg', width: '24', height: '24', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
      expect(a[PENDING]).toBeUndefined();
      expect(elementsOf(out[k]), i.name).toEqual(staticElements(i.name));
    });
  });

  it('matches @lucide/angular itself, attribute for attribute', { timeout: 180_000 }, async () => {
    const { ng } = await load();
    const lucide = await pkg('@lucide/angular');
    const names = ['check', 'circle-check', 'calendar', 'trophy', 'square-pen', 'loader-circle'];
    const tpl = (attrs: string) => names.map((n) => `<svg lucide${pascal(n)} ${attrs}></svg>`).join('');
    for (const attrs of ['', '[size]="32" color="tomato" [strokeWidth]="1.5" class="x"', '[size]="48" [absoluteStrokeWidth]="true"', 'aria-label="Label"']) {
      const ours = svgs(await render(tpl(`${attrs} trigger="none"`), names.map((n) => ng[`Lucide${pascal(n)}`])));
      const theirs = svgs(await render(tpl(attrs), names.map((n) => lucide[`Lucide${pascal(n)}`])));
      names.forEach((n, k) => {
        const a = svgAttrs(ours[k]);
        const b = svgAttrs(theirs[k]);
        delete a.trigger;
        // @lucide/angular writes aria-hidden="false" next to a label; this package leaves it out, as lucide-react does.
        if (b['aria-hidden'] === 'false') delete b['aria-hidden'];
        expect(a, `${n} ${attrs}`).toEqual(b);
        expect(elementsOf(ours[k]), `${n} ${attrs}`).toEqual(elementsOf(theirs[k]));
      });
    }
  });

  it('marks icons that start empty for the no-flash stylesheet, from the input or the provided config', async () => {
    const { ng } = await load();
    const C = ng.LucideCheck;
    const html = await render(['', 'trigger="view"', 'trigger="scroll"', 'trigger="mount"', 'trigger="loop"', 'trigger="hover"', 'trigger="click"', 'trigger="none"'].map((t) => `<svg lucideCheck ${t}></svg>`).join(''), [C]);
    expect(svgs(html).map((s) => PENDING in svgAttrs(s))).toEqual([true, true, true, true, true, false, false, false]);
    const provided = await render('<svg lucideCheck></svg>', [C], [(ng.provideLucideConfig as (c: object) => Provider)({ trigger: 'hover', size: 20 })]);
    expect(svgAttrs(svgs(provided)[0])).toMatchObject({ width: '20' });
    expect(PENDING in svgAttrs(svgs(provided)[0])).toBe(false);
  });

  it('svg[lucideIcon] renders a provided, registered or given icon; nonScalingStroke and title', async () => {
    const { ng } = await load();
    const provide = ng.provideLucideIcons as (...i: unknown[]) => Provider;
    const html = await render(
      '<svg lucideIcon="check"></svg><svg lucideIcon="Edit" trigger="hover"></svg><svg [lucideIcon]="bell"></svg><svg lucideIcon="check" [nonScalingStroke]="true" title="Done"></svg>',
      [ng.LucideDynamicIcon],
      // Two providers in one array add up (LUCIDE_ICONS is a multi provider, as lucide-angular's is).
      [provide(ng.LucideCheck), provide({ Edit: ng.SquarePen })],
    );
    // [lucideIcon]="bell" reads a field the app does not have: no icon renders no elements, and does not throw.
    const out = svgs(html);
    expect(out.length).toBe(4);
    expect(svgAttrs(out[0]).class).toBe('lucide lucide-check');
    expect(elementsOf(out[0])).toEqual(staticElements('check'));
    expect(svgAttrs(out[1]).class).toContain('lucide-square-pen');
    expect(PENDING in svgAttrs(out[1])).toBe(false);
    expect(out[3]).toContain('<title>Done</title>');
    expect(out[3]).toContain('vector-effect="non-scaling-stroke"');
    expect(svgAttrs(out[3])['aria-hidden']).toBeUndefined();
  });

  it("<lucide-icon name> and LucideAngularModule.pick render lucide-angular's markup", async () => {
    const { ng } = await load();
    const pick = ng.LucideAngularModule.pick({ Check: ng.Check, LucideBell: ng.LucideBell });
    const html = await render(
      '<lucide-icon name="check"></lucide-icon><lucide-angular name="bell" [size]="32" color="red" class="x" trigger="hover"></lucide-angular><i-lucide [img]="menu"></i-lucide><span-lucide name="check" aria-label="Done"></span-lucide>',
      [ng.LucideAngularModule],
      pick.providers,
    );
    const hosts = [...html.matchAll(/<(lucide-icon|lucide-angular|i-lucide|span-lucide)\b([^>]*)>([^]*?)<\/\1>/g)];
    expect(hosts.map((h) => h[1])).toEqual(['lucide-icon', 'lucide-angular', 'i-lucide', 'span-lucide']);
    expect(hosts[0][2]).toContain('aria-hidden="true"');
    expect(svgAttrs(hosts[0][3])).toMatchObject({ class: 'lucide lucide-check', width: '24', [PENDING]: '' });
    expect(elementsOf(hosts[0][3])).toEqual(staticElements('check'));
    expect(svgAttrs(hosts[1][3])).toMatchObject({ class: 'lucide lucide-bell x', width: '32', height: '32', stroke: 'red' });
    expect(PENDING in svgAttrs(hosts[1][3])).toBe(false);
    expect(elementsOf(hosts[2][3])).toEqual([]); // [img] bound to nothing
    expect(hosts[3][2]).not.toContain('aria-hidden');
  });

  it('morph icons render the state they are in: every pair, both ways, both states', async () => {
    const { morph } = await load();
    const parts: string[] = [];
    const expected: string[] = [];
    const comps = new Set<unknown>();
    for (const p of await morphPairs()) {
      for (const [self, other] of [[p.a, p.b], [p.b, p.a]]) {
        const C = morph[`Lucide${pascal(self.name)}`];
        comps.add(C);
        for (const [active, shown] of [[false, self], [true, other]] as const) {
          parts.push(`<svg lucide${pascal(self.name)} morphTo="${other.name}" [active]="${active}" [size]="32"></svg>`);
          expected.push(shown.name);
        }
      }
    }
    const out = svgs(await render(parts.join(''), [...comps]));
    expect(out.length).toBe((await morphPairs()).length * 4);
    out.forEach((s, k) => {
      const a = svgAttrs(s);
      expect(a.class.split(' ')[1], parts[k]).toBe(`lucide-${expected[k]}`);
      expect(a.width).toBe('32');
      expect(PENDING in a).toBe(false);
      expect(elementsOf(s), parts[k]).toEqual(staticElements(expected[k]));
    });
    // Without morphTo: a drawing icon, pending.
    const plain = svgs(await render('<svg lucideMenu></svg>', [morph.LucideMenu]))[0];
    expect(PENDING in svgAttrs(plain)).toBe(true);
    expect(elementsOf(plain)).toEqual(staticElements('menu'));
  });
});
