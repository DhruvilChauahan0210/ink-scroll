// @vitest-environment node
// Solid's server build (solid-js and solid-js/web resolve to it under Node): what renderToString writes.
import { describe, expect, it } from 'vitest';
import { createComponent, renderToString } from 'solid-js/web';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { data, morphIcon, morphPairs } from './helpers';
import { createSolidIcon, createLucideIcon, Icon, LucideProvider } from '../src/solid/runtime';
import { createSolidMorphIcon, MorphIcon } from '../src/solid/morph-runtime';
import { PENDING } from '../src/runtime';

const require = createRequire(import.meta.url);
const dist = join(__dirname, '../dist');

/** The icon's elements from lucide-static's own SVG file, attributes sorted. */
function staticElements(name: string): string[] {
  return elementsOf(readFileSync(require.resolve(`lucide-static/icons/${name}.svg`), 'utf8'));
}
const norm = (tag: string, attrs: string) => `${tag} ${[...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => `${m[1]}=${m[2]}`).filter((a) => !a.startsWith('data-hk=')).sort().join(' ')}`;
const elementsOf = (html: string) => [...html.matchAll(/<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)\/?>/g)].map((m) => norm(m[1], m[2]));
/** The `<svg>`'s own attributes, hydration key left out. */
const svgAttrs = (html: string): Record<string, string> =>
  Object.fromEntries([...html.match(/^<svg\b([^>]*)>/)![1].matchAll(/([\w:-]+)="([^"]*)"/g)].filter((m) => m[1] !== 'data-hk').map((m) => [m[1], m[2].trim()]));
const ssr = (C: (p: Record<string, unknown>) => unknown, props: Record<string, unknown> = {}) => renderToString(() => createComponent(C as never, props as never));

/** Every export name of lucide-solid's entry. */
function lucideSolidExports(): string[] {
  // lucide-solid exports no package.json: from its CommonJS entry (dist/cjs/) to its ESM one.
  const entry = readFileSync(join(dirname(require.resolve('lucide-solid')), '../esm/lucide-solid.mjs'), 'utf8');
  const names = new Set<string>();
  for (const m of entry.matchAll(/export \{([^}]*)\}/g)) for (const n of m[1].split(',')) names.add(n.trim().split(/\s+as\s+/).pop()!);
  names.delete('');
  return [...names];
}

describe('svg-scroll-draw-icons/solid', () => {
  it("exports every name lucide-solid exports (built entry)", async () => {
    expect(existsSync(join(dist, 'solid/index.js')), 'run `npm run build` first').toBe(true);
    const index = readFileSync(join(dist, 'solid/index.js'), 'utf8');
    const ours = new Set<string>([...index.matchAll(/default as (\w+)/g)].map((m) => m[1]));
    const runtime = await import('../src/solid/runtime');
    for (const k of Object.keys(runtime)) ours.add(k);
    if (index.includes("export * as icons from './all-icons.js'")) ours.add('icons');
    const theirs = lucideSolidExports();
    expect(theirs.length).toBeGreaterThan(7000);
    expect(theirs.filter((n) => !ours.has(n))).toEqual([]);
    for (const n of ['Check', 'CheckIcon', 'LucideCheck', 'Edit', 'Home', 'Loader2', 'Icon', 'LucideProvider', 'LucideContext', 'icons']) expect(ours.has(n), n).toBe(true);
  });

  it("renders lucide-solid's markup, the icon's elements lucide-static's, for the 200 most-used icons", async () => {
    const { icons } = await data();
    const top = icons.filter((i) => i.top);
    expect(top.length).toBe(200);
    for (const i of top) {
      const html = ssr(createSolidIcon(i), { trigger: 'none' });
      expect(elementsOf(html), i.name).toEqual(staticElements(i.name));
      const a = svgAttrs(html);
      expect(a.class, i.name).toBe(['lucide', `lucide-${i.name}`, ...(i.aliases ?? []).map((x) => `lucide-${x}`), 'lucide-icon'].join(' '));
      expect(a).toMatchObject({ xmlns: 'http://www.w3.org/2000/svg', width: '24', height: '24', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
      expect(a[PENDING]).toBeUndefined();
    }
  });

  it('marks icons that start empty for the no-flash stylesheet, and only those', async () => {
    const { icons } = await data();
    const C = createSolidIcon(icons.find((i) => i.name === 'check')!);
    for (const trigger of [undefined, 'view', 'scroll', 'mount', 'loop']) expect(svgAttrs(ssr(C, { trigger }))[PENDING], String(trigger)).toBe('');
    for (const trigger of ['hover', 'click', 'none']) expect(svgAttrs(ssr(C, { trigger }))[PENDING], trigger).toBeUndefined();
    // The provider's trigger counts too.
    const viaProvider = renderToString(() => createComponent(LucideProvider, { trigger: 'hover', size: 40, get children() { return createComponent(C, {}); } }));
    expect(svgAttrs(viaProvider)[PENDING]).toBeUndefined();
    expect(svgAttrs(viaProvider).width).toBe('40');
  });

  it("takes lucide-solid's props: size, color, strokeWidth, absoluteStrokeWidth, class, width/height, nonScalingStroke, aria, any attribute", async () => {
    const { icons } = await data();
    const C = createSolidIcon(icons.find((i) => i.name === 'bell')!);
    const a = svgAttrs(ssr(C, { size: 48, color: 'tomato', strokeWidth: 1.5, class: 'x y', id: 'b', 'data-k': 'v', trigger: 'none' }));
    expect(a).toMatchObject({ width: '48', height: '48', stroke: 'tomato', 'stroke-width': '1.5', class: 'lucide lucide-bell lucide-icon x y', id: 'b', 'data-k': 'v' });
    expect(svgAttrs(ssr(C, { size: 48, absoluteStrokeWidth: true }))['stroke-width']).toBe('1');
    expect(svgAttrs(ssr(C, { width: 30, height: 20 }))).toMatchObject({ width: '30', height: '20' });
    const labelled = svgAttrs(ssr(C, { 'aria-label': 'Alerts' }));
    expect(labelled['aria-hidden']).toBeUndefined();
    expect(labelled['aria-label']).toBe('Alerts');
    expect(ssr(C, { nonScalingStroke: true })).toContain('vector-effect="non-scaling-stroke"');
    // The provider: lucide-solid's defaults, and its class first.
    const p = renderToString(() => createComponent(LucideProvider, { size: 20, color: 'red', strokeWidth: 3, class: 'from-provider', get children() { return createComponent(C, { class: 'own' }); } }));
    expect(svgAttrs(p)).toMatchObject({ width: '20', stroke: 'red', 'stroke-width': '3', class: 'lucide lucide-bell lucide-icon from-provider own' });
  });

  it('Icon takes an icon or any icon node; createLucideIcon makes a component', async () => {
    const { icons } = await data();
    const check = icons.find((i) => i.name === 'check')!;
    expect(elementsOf(ssr(Icon, { icon: check }))).toEqual(staticElements('check'));
    const custom = ssr(Icon, { iconNode: [['circle', { cx: '12', cy: '12', r: '4' }]] });
    expect(svgAttrs(custom).class).toBe('lucide lucide-icon');
    expect(elementsOf(custom)).toEqual(['circle cx=12 cy=12 r=4']);
    const Dot = createLucideIcon('MyDot', [['circle', { cx: '12', cy: '12', r: '2' }]]);
    expect(svgAttrs(ssr(Dot)).class).toBe('lucide lucide-my-dot lucide-icon');
  });

  it('morph icons render the state they are in: every pair, both ways, both states', async () => {
    let compared = 0;
    for (const p of await morphPairs()) {
      for (const [self, other] of [[p.a, p.b], [p.b, p.a]]) {
        const C = createSolidMorphIcon(await morphIcon(self.name));
        for (const [active, shown] of [[false, self], [true, other]] as const) {
          const html = ssr(C, { morphTo: other.name, active, size: 32 });
          const a = svgAttrs(html);
          expect(a.class, `${self.name} active=${active}`).toBe(['lucide', `lucide-${shown.name}`, ...(shown.aliases ?? []).map((x) => `lucide-${x}`), 'lucide-icon'].join(' '));
          expect(a[PENDING]).toBeUndefined();
          expect(a.width).toBe('32');
          expect(elementsOf(html), `${self.name} active=${active}`).toEqual(staticElements(shown.name));
        }
        compared++;
      }
    }
    expect(compared).toBe((await morphPairs()).length * 2);
    // Without morphTo: the drawing icon. MorphIcon takes the icon as a prop.
    const menu = await morphIcon('menu');
    expect(svgAttrs(ssr(createSolidMorphIcon(menu)))[PENDING]).toBe('');
    expect(svgAttrs(ssr(MorphIcon, { icon: menu, morphTo: 'arrow-left', active: true })).class).toContain('lucide-arrow-left');
  });
});
