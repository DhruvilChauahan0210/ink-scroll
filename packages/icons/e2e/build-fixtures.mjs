/**
 * Bundle the fixture entries from the built dist/ (the files that ship), with
 * React, Vue, Svelte, Solid and Angular. Svelte components are compiled with
 * svelte/compiler through a ten-line esbuild plugin; Angular code goes through
 * the Angular linker, as an app's build runs it on a library. The Solid and
 * Angular pages are rendered on the server here, with each framework's server
 * renderer, so the browser hydrates them. Output: e2e/fixtures/build/ (gitignored).
 */
import { build } from 'esbuild';
import { readFile, copyFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from 'svelte/compiler';
import { transformAsync } from '@babel/core';
import linkerPlugin from '@angular/compiler-cli/linker/babel';

const HERE = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const sveltePlugin = {
  name: 'svelte',
  setup(b) {
    b.onLoad({ filter: /\.svelte$/ }, async (args) => {
      const { js } = compile(await readFile(args.path, 'utf8'), { filename: args.path, generate: 'client' });
      return { contents: js.code, loader: 'js', resolveDir: dirname(args.path) };
    });
  },
};

await build({
  entryPoints: ['grid', 'frameworks', 'lengths', 'demo', 'morph', 'solid'].map((n) => join(HERE, 'fixtures', `${n}.mjs`)),
  outdir: join(HERE, 'fixtures/build'),
  bundle: true,
  format: 'esm',
  splitting: true,
  minify: false,
  plugins: [sveltePlugin],
  conditions: ['svelte', 'browser'],
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
});
/**
 * The Angular linker: turns partial declarations (ɵɵngDeclare…) into compiled definitions, as the
 * Angular CLI does. The fixture's own app component is compiled just in time, so the linker keeps
 * what JIT needs (an NgModule's scope), as the CLI does for a JIT app.
 */
const angularLinker = {
  name: 'angular-linker',
  setup(b) {
    b.onLoad({ filter: /\.m?js$/ }, async (args) => {
      const code = await readFile(args.path, 'utf8');
      if (!code.includes('ɵɵngDeclare')) return undefined;
      const r = await transformAsync(code, { filename: args.path, plugins: [[linkerPlugin, { linkerJitMode: true }]], configFile: false, babelrc: false, compact: false, sourceMaps: false });
      return { contents: r.code, loader: 'js', resolveDir: dirname(args.path) };
    });
  },
};

await build({
  entryPoints: [join(HERE, 'fixtures/angular.mjs')],
  outdir: join(HERE, 'fixtures/build'),
  bundle: true,
  format: 'esm',
  minify: false,
  plugins: [angularLinker],
  conditions: ['browser'],
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
  logOverride: { 'ignored-bare-import': 'silent' },
});

const page = (title, body, script, head = '') => `<!doctype html>
<html><head><meta charset="utf-8"><title>${title}</title><link rel="stylesheet" href="./no-flash.css">${head}
<style>body{font:13px system-ui;padding:24px} section{display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin:12px 0} button{display:inline-flex;gap:6px;align-items:center;padding:6px 12px}</style>
</head><body>${body}<script type="module" src="./${script}"></script></body></html>
`;

// Solid, rendered by its server build (Node resolves solid-js to it), for the browser to hydrate.
{
  const web = await import('solid-js/web');
  const { App } = await import('./fixtures/solid-app.mjs');
  const html = web.renderToString(() => web.createComponent(App, {}));
  await mkdir(join(HERE, 'fixtures/build'), { recursive: true });
  await writeFile(join(HERE, 'fixtures/build/solid.html'), page('icons in Solid', `<div id="solid-ssr">${html}</div><div id="solid-parity"></div>`, 'solid.js', web.generateHydrationScript()));
}

// Angular, rendered by @angular/platform-server (with hydration), for the browser to hydrate.
{
  await import('@angular/compiler');
  const core = await import('@angular/core');
  const { bootstrapApplication, provideClientHydration } = await import('@angular/platform-browser');
  const { renderApplication, provideServerRendering } = await import('@angular/platform-server');
  const { App } = await import('./fixtures/angular-app.mjs');
  const html = await renderApplication(
    (context) => bootstrapApplication(App, { providers: [provideServerRendering(), core.provideZonelessChangeDetection(), provideClientHydration()] }, context),
    { document: page('icons in Angular', '<app-root></app-root>', 'angular.js'), url: '/' },
  );
  await writeFile(join(HERE, 'fixtures/build/angular.html'), html);
}

// lucide-static's SVGs, for the geometry comparison.
await mkdir(join(HERE, 'fixtures/build'), { recursive: true });
await copyFile(require.resolve('lucide-static/icon-nodes.json'), join(HERE, 'fixtures/build/lucide-icon-nodes.json'));
await copyFile(require.resolve('svg-scroll-draw/no-flash.css'), join(HERE, 'fixtures/build/no-flash.css'));
console.log('icons e2e fixtures built');
