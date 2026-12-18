// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createSSRApp, h } from 'vue';
import { renderToString as vueToString } from 'vue/server-renderer';
import { compile } from 'svelte/compiler';
import { render as svelteRender } from 'svelte/server';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import * as LucideReact from 'lucide-react';
import { data, morphIcon, morphPairs } from './helpers';
import { createDrawIcon, LucideProvider } from '../src/react/runtime';
import { createMorphIcon } from '../src/react/morph-runtime';
import { createVueIcon } from '../src/vue/runtime';
import { createMorphVueIcon } from '../src/vue/morph-runtime';
import { toSvg, PENDING } from '../src/runtime';

const require = createRequire(import.meta.url);
const pascal = (s: string) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/** The icon's elements from lucide-static's own SVG file. */
function staticElements(name: string): string[] {
  const svg = readFileSync(require.resolve(`lucide-static/icons/${name}.svg`), 'utf8');
  return [...svg.matchAll(/<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)\/?>/g)].map((m) => norm(m[1], m[2]));
}
function norm(tag: string, attrs: string): string {
  const pairs = [...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => `${m[1]}=${m[2]}`).sort();
  return `${tag} ${pairs.join(' ')}`;
}
const elementsOf = (html: string) =>
  [...html.matchAll(/<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)\/?>/g)].map((m) => norm(m[1], m[2]));

describe('server rendering', () => {
  it('imports every runtime entry with no DOM', async () => {
    expect(typeof window).toBe('undefined');
    await import('../src/runtime');
    await import('../src/react/runtime');
    await import('../src/vue/runtime');
    await import('../src/svelte/action');
    await import('../src/morph/runtime');
    await import('../src/morph/create');
    await import('../src/react/morph-runtime');
    await import('../src/vue/morph-runtime');
    // Solid: its server build, as Node resolves solid-js. Angular is imported with no DOM in angular.test.ts.
    await import('../src/solid/runtime');
    await import('../src/solid/morph-runtime');
    const el = await import('../src/element/define');
    expect(el.DrawIconElement).toBeTypeOf('function');
  });

  it("React morph icons render the state they are in: lucide-react's icon, byte for byte, for every pair both ways", async () => {
    const { icons } = await data();
    const L = LucideReact as unknown as Record<string, Parameters<typeof createElement>[0]>;
    const lucide = (name: string) => {
      const i = icons.find((x) => x.name === name)!;
      return L[i.exports.find((e) => !e.endsWith('Icon') && !e.startsWith('Lucide')) ?? i.exports[0]];
    };
    const props = { size: 32, color: 'tomato', strokeWidth: 1.5, className: 'x', 'data-id': 'n' };
    let compared = 0;
    for (const p of await morphPairs()) {
      for (const [self, other] of [[p.a, p.b], [p.b, p.a]]) {
        const C = createMorphIcon(await morphIcon(self.name));
        expect(renderToStaticMarkup(createElement(C, { ...props, morphTo: other.name })), self.name).toBe(renderToStaticMarkup(createElement(lucide(self.name), props)));
        expect(renderToStaticMarkup(createElement(C, { ...props, morphTo: other.name, active: true })), `${self.name} active`).toBe(
          renderToStaticMarkup(createElement(lucide(other.name), props)),
        );
        compared++;
      }
    }
    // Every pair, both ways (105 pairs in 0.4.0).
    expect(compared).toBe((await morphPairs()).length * 2);
    expect(compared).toBe(210);
  });

  it("Vue morph icons render the state they are in: lucide-static's elements", async () => {
    for (const [a, b] of (await morphPairs()).flatMap((p) => [[p.a.name, p.b.name], [p.b.name, p.a.name]])) {
      const C = createMorphVueIcon(await morphIcon(a));
      for (const [active, name] of [[false, a], [true, b]] as const) {
        const html = await vueToString(createSSRApp({ render: () => h(C, { morphTo: b, active, size: 32 }) }));
        // Its own class first, then any old names' (lock-open: lucide-unlock), as lucide-static writes them.
        expect(html).toMatch(new RegExp(`class="lucide lucide-${name}[" ]`));
        expect(html).not.toContain(PENDING);
        expect(elementsOf(html), `${a} active=${active}`).toEqual(staticElements(name));
      }
    }
  });

  it("React: a static icon's markup is lucide-react's, byte for byte, for every icon", async () => {
    const { icons } = await data();
    const L = LucideReact as unknown as Record<string, Parameters<typeof createElement>[0]>;
    let compared = 0;
    for (const i of icons) {
      const Ours = createDrawIcon(i);
      const Theirs = L[i.exports.find((e) => !e.endsWith('Icon') && !e.startsWith('Lucide')) ?? i.exports[0]];
      const props = { size: 32, color: 'tomato', strokeWidth: 1.5, className: 'x', 'data-id': 'n' };
      expect(renderToStaticMarkup(createElement(Ours, { ...props, trigger: 'none' })), i.name).toBe(renderToStaticMarkup(createElement(Theirs, props)));
      compared++;
    }
    expect(compared).toBe(icons.length);
  });

  it('React: a drawing icon is the same markup plus the no-flash marker', async () => {
    const { icons } = await data();
    const check = icons.find((i) => i.name === 'check')!;
    const ours = renderToStaticMarkup(createElement(createDrawIcon(check)));
    const theirs = renderToStaticMarkup(createElement(LucideReact.Check));
    expect(ours).toContain(` ${PENDING}=""`);
    expect(ours.replace(` ${PENDING}=""`, '')).toBe(theirs);
    expect(renderToStaticMarkup(createElement(createDrawIcon(check), { trigger: 'hover' }))).toBe(theirs);
  });

  it('React: absoluteStrokeWidth, aria props and the provider work as in lucide-react', async () => {
    const { icons } = await data();
    const check = icons.find((i) => i.name === 'check')!;
    const C = createDrawIcon(check);
    const pairs: Record<string, unknown>[] = [
      { size: 48, absoluteStrokeWidth: true },
      { 'aria-label': 'Done' },
      { title: 'Done' },
    ];
    for (const p of pairs) {
      expect(renderToStaticMarkup(createElement(C, { ...p, trigger: 'none' }))).toBe(renderToStaticMarkup(createElement(LucideReact.Check, p)));
    }
    const viaProvider = renderToStaticMarkup(createElement(LucideProvider, { size: 40, trigger: 'none' }, createElement(C)));
    expect(viaProvider).toContain('width="40"');
    expect(viaProvider).not.toContain(PENDING);
  });

  it("Vue: the icon's elements are lucide-static's", async () => {
    const { icons } = await data();
    for (const name of ['check', 'circle-check', 'calendar', 'settings', 'arrow-right', 'trophy']) {
      const i = icons.find((x) => x.name === name)!;
      const html = await vueToString(createSSRApp({ render: () => h(createVueIcon(i), { size: 32 }) }));
      expect(html, name).toMatch(/^<svg /);
      expect(html).toContain('class="lucide lucide-' + name);
      expect(html).toMatch(new RegExp(`<svg [^>]*${PENDING}`));
      expect(elementsOf(html), name).toEqual(staticElements(name));
    }
  });

  it("Svelte: the icon's elements are lucide-static's", async () => {
    const { icons } = await data();
    // Compile Icon.svelte for the server next to the modules it imports.
    const dir = join(__dirname, '../src/svelte');
    const out = join(dir, '.ssr-test');
    mkdirSync(out, { recursive: true });
    const source = readFileSync(join(dir, 'Icon.svelte'), 'utf8').replace("'./action.js'", "'../action.ts'").replace("'../core/svg.js'", "'../../core/svg.ts'");
    const { js } = compile(source, { generate: 'server', filename: 'Icon.svelte' });
    const file = join(out, 'Icon.server.js');
    writeFileSync(file, js.code);
    const Icon = (await import(/* @vite-ignore */ file)).default;
    for (const name of ['check', 'circle-check', 'calendar', 'trophy']) {
      const i = icons.find((x) => x.name === name)!;
      const { body } = svelteRender(Icon, { props: { icon: i, size: 32 } });
      expect(body).toContain('class="lucide lucide-' + name);
      expect(elementsOf(body), name).toEqual(staticElements(name));
    }

    // MorphIcon.svelte, which renders Icon.svelte when there is no pair.
    const morphSource = readFileSync(join(dir, 'MorphIcon.svelte'), 'utf8')
      .replace("'./Icon.svelte'", "'./Icon.server.js'")
      .replace("'../core/svg.js'", "'../../core/svg.ts'")
      .replace("'../morph/runtime.js'", "'../../morph/runtime.ts'");
    const morphFile = join(out, 'MorphIcon.server.js');
    writeFileSync(morphFile, compile(morphSource, { generate: 'server', filename: 'MorphIcon.svelte' }).js.code);
    const MorphIcon = (await import(/* @vite-ignore */ morphFile)).default;
    for (const [a, b] of (await morphPairs()).flatMap((p) => [[p.a.name, p.b.name], [p.b.name, p.a.name]])) {
      const m = await morphIcon(a);
      for (const [active, name] of [[false, a], [true, b]] as const) {
        const { body } = svelteRender(MorphIcon, { props: { icon: m, morphTo: b, active, size: 32 } });
        expect(body).toMatch(new RegExp(`class="lucide lucide-${name}[" ]`));
        expect(elementsOf(body), `${a} active=${active}`).toEqual(staticElements(name));
      }
    }
    // No morphTo: the drawing icon.
    const { body } = svelteRender(MorphIcon, { props: { icon: await morphIcon('menu') } });
    expect(body).toContain(PENDING);
    expect(elementsOf(body)).toEqual(staticElements('menu'));
  });

  it("toSvg: lucide-static's SVG, for every icon", async () => {
    const { icons } = await data();
    for (const i of icons) expect(elementsOf(toSvg(i)), i.name).toEqual(staticElements(i.name));
    const check = icons.find((x) => x.name === 'check')!;
    expect(toSvg(check, { trigger: 'hover' })).toContain('data-draw-icon="hover"');
  });

  void pascal;
});
