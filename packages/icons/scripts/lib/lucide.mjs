/**
 * Reads Lucide's icons from the pinned devDependencies.
 *
 *  - Geometry and aliases come from lucide-react's own icon modules
 *    (`__iconData`), so the markup this package renders is the markup
 *    lucide-react renders, element for element.
 *  - Export names come from lucide-react's entry file: every
 *    `export { default as Check, default as CheckIcon, ... } from './icons/check.mjs'`
 *    line, so `import { X } from 'lucide-react'` and
 *    `import { X } from 'svg-scroll-draw-icons/react'` take the same names.
 *
 * Lucide is ISC-licensed; see LICENSE-LUCIDE.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);

export function lucideReactDir() {
  return dirname(require.resolve('lucide-react/package.json'));
}

export function lucideVersion() {
  const react = require('lucide-react/package.json').version;
  const stat = require('lucide-static/package.json').version;
  if (react !== stat) throw new Error(`lucide-react ${react} and lucide-static ${stat} differ: pin both to one version`);
  return react;
}

/** Map of icon file name (canonical kebab name) → every lucide-react export name for it. */
export function readExportNames() {
  const entry = readFileSync(join(lucideReactDir(), 'dist/esm/lucide-react.mjs'), 'utf8');
  const byFile = new Map();
  const re = /export \{([^}]*)\} from '\.\/icons\/([a-z0-9-]+)\.mjs';/g;
  for (const m of entry.matchAll(re)) {
    const names = [...m[1].matchAll(/default as (\w+)/g)].map((x) => x[1]);
    const file = m[2];
    byFile.set(file, [...(byFile.get(file) ?? []), ...names]);
  }
  return byFile;
}

/** Every icon: { name, node, aliases, exports } in lucide-react's export order, sorted by name. */
export async function readLucide() {
  const exportsByFile = readExportNames();
  const dir = join(lucideReactDir(), 'dist/esm/icons');
  const icons = [];
  for (const [file, exportNames] of exportsByFile) {
    const mod = await import(pathToFileURL(join(dir, `${file}.mjs`)).href);
    const data = mod.__iconData;
    if (!data) throw new Error(`lucide-react icon ${file} has no __iconData`);
    icons.push({
      name: data.name,
      // Drop React's `key`: it is not an SVG attribute.
      node: data.node.map(([tag, attrs]) => {
        const { key, ...rest } = attrs;
        return [tag, rest];
      }),
      aliases: data.aliases ?? [],
      exports: [...new Set(exportNames)].sort(),
    });
  }
  icons.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return icons;
}

/** lucide-static's icon-nodes.json, as a cross-check on the geometry above. */
export function readStaticNodes() {
  return require('lucide-static/icon-nodes.json');
}

/** lucide-static's search tags per icon (what lucide.dev searches besides names). */
export function readTags() {
  return require('lucide-static/tags.json');
}
