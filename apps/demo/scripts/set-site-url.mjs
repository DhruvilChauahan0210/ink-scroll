#!/usr/bin/env node
/**
 * Move the site to another address: rewrite it wherever the site, its registry
 * files and the package docs name it. History (CHANGELOG, reports) keeps the old one.
 *   node scripts/set-site-url.mjs https://example.dev [--dry]
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const [to] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const dry = process.argv.includes('--dry');
if (!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(to ?? '')) throw new Error('Give the new address, https:// and no slash at the end');
const from = /SITE_URL = '(https:[^']+)'/.exec(readFileSync(join(root, 'apps/demo/src/lib/json-ld.ts'), 'utf8'))[1];
const bare = (u) => u.replace('https://', '');
// Not the CDN build's file name, svg-scroll-draw.dev.global.js: an address ending in .dev reads the same.
const named = new RegExp(`${bare(from).replace(/[.]/g, '\\.')}(?!\\.global|['"]\\s*:)`, 'g');

const paths = ['apps/demo', 'README.md', 'STATUS-DOC.md', 'packages', 'skills', 'examples', 'scripts', '.github'];
const files = execFileSync('git', ['grep', '-lIF', bare(from), '--', ...paths], { cwd: root, encoding: 'utf8' }).trim().split('\n');
let n = 0;
for (const f of files) {
  const s = readFileSync(join(root, f), 'utf8');
  n += (s.match(named) ?? []).length;
  if (!dry) writeFileSync(join(root, f), s.replace(named, bare(to)));
}
console.log(`${from} → ${to}: ${n} places in ${files.length} files${dry ? ' (nothing written)' : ''}`);
if (dry) console.log(files.join('\n'));
