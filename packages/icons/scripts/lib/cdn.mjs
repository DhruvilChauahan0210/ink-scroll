/**
 * The script-tag builds: one file that needs no bundler, defines
 * `<draw-icon>`, registers icons by name, and sets `window.DrawIcons`.
 *
 *   dist/cdn/draw-icons.global.js         every icon (and the morph pairs)
 *   dist/cdn/draw-icons.top200.global.js  the 200 most-used icons, plus every icon that morphs
 *
 * Icons that come in morph pairs are registered from the /morph modules, so
 * `<draw-icon name="menu" morph-to="x">` morphs; without `morph-to` they draw
 * like any other. `DrawIcons.createIcon` is the /morph one (it takes
 * `morphTo`, and without it is the drawing icon's).
 */
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const pascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());

/** The entry's source: imports every chosen icon, registers them, and re-exports the runtime. */
function entry(icons, morphNames) {
  const lines = [
    "import { registerIcons } from './runtime.js';",
    "import './element/define.js';",
    "export * from './runtime.js';",
    "export { createIcon, MORPH_PAIRS } from './morph/index.js';",
  ];
  const names = [];
  icons.forEach((i, k) => {
    const from = morphNames.has(i.name) ? `./morph/icons/${i.name}.js` : `./icons/${i.name}.js`;
    lines.push(`import i${k} from '${from}';`);
    names.push(`${pascal(i.name)}: i${k}`);
  });
  lines.push(`/** The icons this build registers, by PascalCase name. */`);
  lines.push(`export const icons = { ${names.join(', ')} };`);
  lines.push('registerIcons(icons);');
  return lines.join('\n') + '\n';
}

export async function buildCdn(out, icons, morphNames, version, pkgVersion) {
  const dir = join(out, 'cdn');
  mkdirSync(dir, { recursive: true });
  const banner = `/*! svg-scroll-draw-icons ${pkgVersion} | MIT. Icon shapes: Lucide ${version} (ISC), see LICENSE-LUCIDE. */`;
  const builds = [
    ['draw-icons.global.js', icons],
    ['draw-icons.top200.global.js', icons.filter((i) => i.top || morphNames.has(i.name))],
  ];
  const made = [];
  for (const [file, list] of builds) {
    const r = await build({
      stdin: { contents: entry(list, morphNames), resolveDir: out, loader: 'js', sourcefile: 'cdn-entry.js' },
      bundle: true,
      minify: true,
      format: 'iife',
      globalName: 'DrawIcons',
      target: 'es2019',
      banner: { js: banner },
      write: false,
      logLevel: 'warning',
      // svg-scroll-draw's tsup chunks import a pure helper chunk bare; dropping that import is right.
      logOverride: { 'ignored-bare-import': 'silent' },
    });
    writeFileSync(join(dir, file), r.outputFiles[0].contents);
    made.push(`${file} (${list.length} icons, ${(r.outputFiles[0].contents.length / 1024).toFixed(0)} kB)`);
  }
  return made;
}
