/**
 * Bundle the fixture entries from the built dist/ (the files that ship), with
 * React, Vue and Svelte. Svelte components are compiled with svelte/compiler
 * through a ten-line esbuild plugin. Output: e2e/fixtures/build/ (gitignored).
 */
import { build } from 'esbuild';
import { readFile, copyFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from 'svelte/compiler';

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
  entryPoints: ['grid', 'frameworks', 'lengths', 'demo', 'morph'].map((n) => join(HERE, 'fixtures', `${n}.mjs`)),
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
// lucide-static's SVGs, for the geometry comparison.
await mkdir(join(HERE, 'fixtures/build'), { recursive: true });
await copyFile(require.resolve('lucide-static/icon-nodes.json'), join(HERE, 'fixtures/build/lucide-icon-nodes.json'));
await copyFile(require.resolve('svg-scroll-draw/no-flash.css'), join(HERE, 'fixtures/build/no-flash.css'));
console.log('icons e2e fixtures built');
