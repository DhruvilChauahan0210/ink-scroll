#!/usr/bin/env node
/**
 * Build the site as plain files in out/, for Cloudflare's static hosting.
 *   node scripts/build-static.mjs            the checks, the build, then the audit
 *   node scripts/build-static.mjs --audit    only rewrite the host files and audit out/
 * Fails when out/ would not fit the free plan: 20,000 files, 25 MiB each,
 * 2,000 fixed redirects.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REDIRECTS } from '../src/data/redirects.mjs';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(app, 'out');
const run = (args, env = {}) => {
  const r = spawnSync(process.execPath, args, { cwd: app, stdio: 'inherit', env: { ...process.env, ...env } });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

if (!process.argv.includes('--audit')) {
  for (const s of ['check-competitors', 'check-bench', 'check-examples', 'check-jsx-text', 'check-nav']) run([`scripts/${s}.mjs`]);
  run(['scripts/build-registry.mjs', '--check']);
  rmSync(out, { recursive: true, force: true });
  run([createRequire(import.meta.url).resolve('next/dist/bin/next'), 'build'], { STATIC_EXPORT: '1' });
}
if (!existsSync(out)) throw new Error('out/ is missing: run without --audit first');

// The router preloads links from `__next.docs.__PAGE__.txt`. Next 16.4 turns only `/` into dots, so a
// build on Windows leaves `__next.docs/__PAGE__.txt` and every preload is a 404. On Linux there are none.
for (const d of readdirSync(out, { recursive: true, withFileTypes: true })) {
  if (!d.isDirectory() || !d.name.startsWith('__next.')) continue;
  const dir = join(d.parentPath, d.name);
  for (const f of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!f.isFile()) continue;
    const from = join(f.parentPath, f.name);
    renameSync(from, join(d.parentPath, relative(d.parentPath, from).split(sep).join('.')));
  }
  rmSync(dir, { recursive: true });
}

writeFileSync(join(out, '_redirects'), REDIRECTS.map(([a, b]) => `${a} ${b} 308`).join('\n') + '\n');
// The share images and the star count have no file extension, so the host cannot tell what they are.
const png = ['', '/:a', '/:a/:b'].map((p) => `${p}/opengraph-image*\n  Content-Type: image/png`);
writeFileSync(join(out, '_headers'), [
  '/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable',
  '/api/stars\n  Content-Type: application/json',
  ...png,
].join('\n\n') + '\n');

// Films go through the worker, which answers Range requests; nothing else does.
const films = readdirSync(out, { recursive: true }).map((f) => `/${f.split(sep).join('/')}`).filter((f) => /\.(webm|mp4)$/.test(f));
copyFileSync(join(app, 'scripts/range-worker.mjs'), join(out, '_worker.js'));
writeFileSync(join(out, '_routes.json'), JSON.stringify({ version: 1, include: films, exclude: [] }));

const files = readdirSync(out, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
const sized = files.map((f) => [relative(out, f).split(sep).join('/'), statSync(f).size]).sort((a, b) => b[1] - a[1]);
const mb = (n) => `${(n / 2 ** 20).toFixed(1)} MB`;
console.log(`\nout/: ${files.length} of 20000 files, ${mb(sized.reduce((n, f) => n + f[1], 0))}, ${REDIRECTS.length} of 2000 redirects; largest ${sized[0][0]} ${mb(sized[0][1])}`);
const bad = [];
if (files.length > 20000) bad.push(`${files.length} files, the free plan takes 20000`);
if (sized[0][1] > 25 * 2 ** 20) bad.push(`${sized[0][0]} is over 25 MiB`);
if (REDIRECTS.length > 2000) bad.push(`${REDIRECTS.length} redirects, the limit is 2000`);
for (const [from] of REDIRECTS) if (existsSync(join(out, `${from}.html`))) bad.push(`${from} is both a page and a redirect`);
if (!films.length || films.length > 100) bad.push(`${films.length} films, _routes.json takes 1 to 100`);
if (bad.length) { console.error(bad.map((b) => `✗ ${b}`).join('\n')); process.exit(1); }
