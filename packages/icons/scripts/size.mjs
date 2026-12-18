/**
 * What the package costs an app, measured the way an app pays it: each entry
 * bundled by esbuild (minified, tree-shaken) from dist/, then gzipped and
 * brotli'd. Frameworks are external. The Angular entries go through the
 * Angular linker first, as an app's build links them. The script-tag files
 * are measured as they ship. Run after a build: node scripts/size.mjs
 */
import { build } from 'esbuild';
import { transformAsync } from '@babel/core';
import linkerPlugin from '@angular/compiler-cli/linker/babel';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist').replace(/\\/g, '/');

/** The Angular linker on dist/angular, as an AOT app's build runs it. */
const angularLinker = {
  name: 'angular-linker',
  setup(b) {
    b.onLoad({ filter: /[\\/]dist[\\/]angular[\\/].*\.js$/ }, async (args) => {
      const code = readFileSync(args.path, 'utf8');
      if (!code.includes('ɵɵngDeclare')) return undefined;
      const r = await transformAsync(code, { filename: args.path, plugins: [linkerPlugin], configFile: false, babelrc: false });
      return { contents: r.code, loader: 'js', resolveDir: dirname(args.path) };
    });
  },
};

async function bundle(code) {
  const r = await build({
    stdin: { contents: code, resolveDir: root, loader: 'js' },
    bundle: true, minify: true, format: 'esm', write: false, treeShaking: true,
    plugins: [angularLinker],
    logOverride: { 'ignored-bare-import': 'silent' },
    external: ['react', 'react-dom', 'vue', 'svelte', 'svelte/*', 'solid-js', 'solid-js/*', '@angular/*'],
    // Production, as each framework's build sets it (Angular's CLI defines its dev-mode flags false).
    define: { 'process.env.NODE_ENV': '"production"', ngDevMode: 'false', ngJitMode: 'false', ngI18nClosureMode: 'false' },
    logLevel: 'silent',
  });
  const bytes = r.outputFiles[0].contents;
  return { min: bytes.length, gz: gzipSync(bytes, { level: 9 }).length, br: brotliCompressSync(bytes).length };
}
const kb = (n) => (n / 1024).toFixed(2) + ' kB';
const row = (label, s) => `| ${label} | ${kb(s.min)} | ${kb(s.gz)} | ${kb(s.br)} |`;

const icons10 = ['Check', 'X', 'Menu', 'Search', 'ChevronDown', 'ArrowRight', 'Settings', 'User', 'Bell', 'Heart'];
const cases = [
  ['vanilla: `createIcon` + Check', `import { createIcon, Check } from '${dist}/index.js'; createIcon(Check, document.body);`],
  ['vanilla: `createIcon` + 10 icons', `import { createIcon, ${icons10} } from '${dist}/index.js'; for (const i of [${icons10}]) createIcon(i, document.body);`],
  ['React: `<Check />`', `import { Check } from '${dist}/react/index.js'; export default Check;`],
  ['React: 10 icons', `import { ${icons10} } from '${dist}/react/index.js'; export default [${icons10}];`],
  ['Vue: `<Check />`', `import { Check } from '${dist}/vue/index.js'; export default Check;`],
  ['Solid: `<Check />`', `import { Check } from '${dist}/solid/index.js'; export default Check;`],
  ['Solid: 10 icons', `import { ${icons10} } from '${dist}/solid/index.js'; export default [${icons10}];`],
  ['Angular: `<svg lucideCheck>`', `import { LucideCheck } from '${dist}/angular/index.js'; export default LucideCheck;`],
  ['Angular: 10 icons', `import { ${icons10.map((n) => 'Lucide' + n)} } from '${dist}/angular/index.js'; export default [${icons10.map((n) => 'Lucide' + n)}];`],
  ['Angular: `<lucide-icon name>` + `pick({ Check })`', `import { LucideAngularModule, Check } from '${dist}/angular/index.js'; export default LucideAngularModule.pick({ Check });`],
  ['`<draw-icon>` + Check registered', `import { registerIcons } from '${dist}/element/define.js'; import { Check } from '${dist}/index.js'; registerIcons({ Check });`],
  ['`svg-scroll-draw-icons/all` (every icon)', `import { icons } from '${dist}/all.js'; export default icons;`],
  ['morph, vanilla: `createIcon` + Menu (menu ↔ x, menu ↔ arrow-left)', `import { createIcon, Menu } from '${dist}/morph/index.js'; createIcon(Menu, document.body, { morphTo: 'x' });`],
  ['morph, React: `<Menu morphTo="x" />`', `import { Menu } from '${dist}/react/morph/index.js'; export default Menu;`],
  ['morph, React: `<Menu />` + `<Copy />` + `<Play />`', `import { Menu, Copy, Play } from '${dist}/react/morph/index.js'; export default [Menu, Copy, Play];`],
  ['morph, Vue: `<Menu morph-to="x" />`', `import { Menu } from '${dist}/vue/morph/index.js'; export default Menu;`],
  ['morph, Solid: `<Menu morphTo="x" />`', `import { Menu } from '${dist}/solid/morph/index.js'; export default Menu;`],
  ['morph, Angular: `<svg lucideMenu morphTo="x">`', `import { LucideMenu } from '${dist}/angular/morph/index.js'; export default LucideMenu;`],
  ['morph, `<draw-icon morph-to>` + Menu registered', `import { registerIcons } from '${dist}/element/define.js'; import { Menu } from '${dist}/morph/index.js'; registerIcons({ Menu });`],
];

const out = ['| Import | min | gzip | brotli |', '|---|---|---|---|'];
const res = {};
for (const [label, code] of cases) {
  res[label] = await bundle(code);
  out.push(row(label, res[label]));
}

// The script-tag builds, as they ship (one file each, no imports).
for (const file of ['draw-icons.global.js', 'draw-icons.top200.global.js']) {
  const b = readFileSync(join(root, 'dist/cdn', file));
  const meta = JSON.parse(readFileSync(join(root, 'dist/meta.json'), 'utf8'));
  const morphing = new Set(meta.morphs.flat());
  const top = meta.icons.filter((i) => i.tuned || morphing.has(i.name)).length;
  const label = `script tag: \`dist/cdn/${file}\` (${file.includes('top200') ? `${top} icons` : 'every icon'}, morphs included)`;
  res[label] = { min: b.length, gz: gzipSync(b, { level: 9 }).length, br: brotliCompressSync(b).length };
  out.push(row(label, res[label]));
}

// One icon's own data, from the generated modules.
const files = readdirSync(join(root, 'dist/icons')).filter((f) => f.endsWith('.js'));
const sizes = files.map((f) => {
  const b = readFileSync(join(root, 'dist/icons', f));
  return { raw: b.length, gz: gzipSync(b, { level: 9 }).length };
}).sort((a, b) => a.gz - b.gz);
const median = sizes[Math.floor(sizes.length / 2)];
const mean = sizes.reduce((s, x) => s + x.raw, 0) / sizes.length;
const tenMinusOne = (a, b) => ({ min: (res[b].min - res[a].min) / 9, gz: (res[b].gz - res[a].gz) / 9, br: (res[b].br - res[a].br) / 9 });

console.log(out.join('\n'));
console.log();
console.log(`Per icon, in a bundle (10 icons minus 1, over 9): vanilla ${kb(tenMinusOne('vanilla: `createIcon` + Check', 'vanilla: `createIcon` + 10 icons').gz)} gzip, React ${kb(tenMinusOne('React: `<Check />`', 'React: 10 icons').gz)} gzip, Solid ${kb(tenMinusOne('Solid: `<Check />`', 'Solid: 10 icons').gz)} gzip, Angular ${kb(tenMinusOne('Angular: `<svg lucideCheck>`', 'Angular: 10 icons').gz)} gzip`);
console.log(`One icon module on its own (${files.length} icons): median ${median.raw} B raw / ${median.gz} B gzip, mean ${Math.round(mean)} B raw, largest ${sizes[sizes.length - 1].raw} B raw`);

// Morph: the runtime on top of a drawing icon, and each pair's own data.
const diff = (a, b) => res[b].gz - res[a].gz;
const pairs = readdirSync(join(root, 'dist/morph/pairs')).filter((f) => f.endsWith('.js')).map((f) => {
  const b = readFileSync(join(root, 'dist/morph/pairs', f), 'utf8').replace(/^\/\/.*\n/, '');
  return { f, raw: b.length, gz: gzipSync(b, { level: 9 }).length };
}).sort((a, b) => a.gz - b.gz);
console.log(`Morph: React <Menu morphTo="x" /> costs ${kb(diff('React: `<Check />`', 'morph, React: `<Menu morphTo="x" />`'))} gzip more than React <Check /> (the morph runtime, MorphIcon, Menu's two pairs and the X and ArrowLeft data)`);
console.log(`Morph pair data (${pairs.length} pairs, gzip each): smallest ${pairs[0].gz} B (${pairs[0].f}), median ${pairs[Math.floor(pairs.length / 2)].gz} B, largest ${pairs[pairs.length - 1].gz} B (${pairs[pairs.length - 1].f})`);
