// Print icons' elements with index and auto plan: node scripts/nodes.mjs check x
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const meta = JSON.parse(readFileSync(join(root, 'dist/meta.json'), 'utf8'));
const by = new Map(); for (const m of meta.icons) { by.set(m.name, m.name); for (const a of m.aliases) if (!by.has(a)) by.set(a, m.name); }
for (const n of process.argv.slice(2)) {
  const name = by.get(n) ?? n;
  const icon = (await import(pathToFileURL(join(root, 'dist/icons', name + '.js')).href)).default;
  console.log(`${name}:`);
  icon.node.forEach(([t, a], i) => console.log(`  ${i} [${icon.plan[i].join(',')}] ${t} ${t === 'path' ? a.d : JSON.stringify(a)}`));
}
