/**
 * The package name lives in package.json. Everything else that spells it out
 * (README, licence note, warnings, docs comments) is rewritten from it here:
 *
 *   node scripts/rename.mjs <new-name>
 *
 * Then rebuild. Touches only text files of this package (not dist/, node_modules/).
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const next = process.argv[2];
if (!next || !/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/.test(next)) {
  console.error('usage: node scripts/rename.mjs <valid-npm-name>');
  process.exit(1);
}
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const prev = pkg.name;
const SKIP = new Set(['dist', 'node_modules', 'storyboard', 'test-results', 'build', '.ssr-test']);
const TEXT = new Set(['.md', '.ts', '.mjs', '.js', '.json', '.svelte', '.html', '']);
let changed = 0;
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) {
      if (!SKIP.has(f)) walk(p);
      continue;
    }
    if (!TEXT.has(extname(f)) && !f.startsWith('LICENSE')) continue;
    const s = readFileSync(p, 'utf8');
    if (!s.includes(prev)) continue;
    writeFileSync(p, s.split(prev).join(next));
    changed++;
  }
})(root);
console.log(`${prev} → ${next}: ${changed} files`);
