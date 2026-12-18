#!/usr/bin/env node
// Prints one release's section of CHANGELOG.md: the lines under the first
// `##` or `###` heading that contains the given text, up to the next `##` or
// `###` heading. Exits 1 when there is no such section or it is empty.
//
//   node scripts/release-notes.mjs '`svg-scroll-draw-icons` 0.2.0' [CHANGELOG.md]
//
// Used by .github/workflows/release-icons.yml. It replaced an awk one-liner
// that found the section under gawk but printed nothing in the release
// container (icons-v0.2.0's first run, 2026-12-18), most likely because that
// image's awk does not take the `#{2,3}` interval. Node is in every release
// job and behaves the same on a laptop, so the step can be tested locally.
import { readFileSync } from 'node:fs';

const [, , needle, file = 'CHANGELOG.md'] = process.argv;
if (!needle) {
  console.error('usage: release-notes.mjs <heading text> [CHANGELOG.md]');
  process.exit(2);
}

const heading = /^#{2,3} /;
const out = [];
let on = false;
for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
  if (heading.test(line)) {
    if (on) break;
    if (line.includes(needle)) { on = true; continue; }
  }
  if (on) out.push(line);
}

const text = out.join('\n').trim();
if (!text) {
  console.error(`${file} has no section for ${needle}`);
  process.exit(1);
}
process.stdout.write(text + '\n');
