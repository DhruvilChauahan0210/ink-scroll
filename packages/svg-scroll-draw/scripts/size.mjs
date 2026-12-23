#!/usr/bin/env node
/**
 * Measures the real gzipped size of every built entry point.
 *
 *   node scripts/size.mjs            → print the table
 *   node scripts/size.mjs --write    → regenerate the size tables in both READMEs
 *   node scripts/size.mjs --check    → fail if an entry exceeds its budget, or if
 *                                      either README's table no longer matches
 *
 * An entry's size is its own file plus every shared chunk it imports, gzipped
 * together (see bundle-size.mjs) — the ESM entries share code through chunks, so
 * gzipping an entry file alone would report a few hundred bytes for the library.
 *
 * The budgets below exist so a size regression breaks the build instead of
 * quietly making the README's claims false — which is exactly what happened
 * between v1 and v2.9.0 (README said 4.4 KB; the real figure was 8.9 KB). The
 * README tables are written by this script for the same reason: the hand-pasted
 * one drifted, and missed three entries outright.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findEntries, closure, measure, measureTogether, entryFile, CDN } from './bundle-size.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/*
 * Budget = current size + a little headroom. Tighten as the library shrinks.
 *
 * When the ESM build moved to shared chunks, an entry measured as shipped files
 * started paying for the `import … from './chunk-….mjs'` lines that join it to
 * its chunks, 0.1–0.5 KB gzipped, and the budgets moved with it. Through a
 * bundler nothing grew: esbuild-bundling `export *` from each entry measured
 * within 0.01 KB of the unsplit build, and pin 0.3 KB smaller.
 */
/*
 * 2.19.0 moved most budgets up 0.1–0.4 KB. Every scroll-linked engine follows
 * layout changes now (one shared ResizeObserver, core/layout-watch), not only
 * window resizes; the React, Vue, Astro and web-component wrappers follow their
 * options; an adversarial review before release added the reference counts and
 * transition handling. The main entry went 10.7 → 11.2 KB for that. Measured, not guessed:
 * each figure below is the 2.19.0 build rounded up to the next 0.1 KB.
 *
 * 2.19.1 moved the entries that carry the draw engine up 0.1–0.2 KB: a
 * staggered drawing fits its stagger to where the page ends and keeps
 * following the scroll off screen until its last path is done (it never
 * finished before), 0.14 KB gzipped on the main entry. Same rule as above.
 *
 * 2.21.0 moved the entries that carry scrollText up 0.1 KB: it keeps one
 * visually hidden copy of the text for screen readers instead of an aria-label
 * ARIA forbids on a <p> (text 3.1 -> 3.17 KB). Same rule.
 *
 * 2.22.0 moved the entries that carry an engine up 0.1-0.4 KB: reduced motion
 * turned on mid-visit finishes every effect at once. One shared helper
 * (core/motion-live, rebuilt behind a stable object) and the preference
 * listener in text, video and cinematic, which had none (main 11.38 -> 11.70,
 * text 3.17 -> 3.41; the single-file CDN build, no chunk overhead, +0.22).
 * The helper has a file of its own so snap and the timeline, which only
 * listen, do not carry it. Same rule.
 *
 * 2.23.0 moved the drop-ins up about 0.14 KB each: AOS, ScrollReveal and vivus
 * listen for reduced motion turned on mid-visit too (core/motion-watch). Only
 * aos crossed its budget (3.22).
 *
 * After 2.24.0, react, vue and nuxt moved up about 2.1 KB each: they gained
 * <ScrollFrames> (and Vue useScrollFrames), which brings the scrollFrames
 * engine into the entry (its loader, canvas sizing and draw; the frame gate,
 * triggers and easings were already there for ScrollVideo) plus the wrapper's
 * URL fingerprint and label check (react 12.8 -> 14.89, vue 12.9 -> 15.06,
 * nuxt 13.0 -> 15.16; with the main entry 14.4 -> 16.55). An app's bundler
 * drops it when ScrollFrames is not imported. Same rule.
 *
 * After 2.25.0, svelte, solid and angular moved up about 2.1 KB each, the same
 * step for the same reason: they gained scrollFrames (scrollFramesAction and
 * createScrollFrames, useScrollFrames and createScrollFrames, ScrollFramesRef),
 * which brings the scrollFrames engine into the entry plus the wrapper's URL
 * fingerprint, label check and selector lookup (svelte 12.24 -> 14.35, solid
 * 12.25 -> 14.36, angular 12.27 -> 14.39). The selector lookup Vue shares
 * moved to frames/start, apart from frames/wrapper, so react does not load it
 * (react 14.90 -> 14.91). An app's bundler drops it when they are not
 * imported. Same rule.
 *
 *
 * 2.26.0 moved every entry that carries an easing up about 0.4 KB (main entry
 * 11.50 -> 11.90, cdn 11.42 -> 11.79, react 14.91 -> 15.28, snap 1.98 -> 2.44, main + react 16.5 -> 16.87):
 * `easing` takes a CSS cubic-bezier() string or 'ease' (core/easing
 * resolveEasing: the parser, an eight-step Newton solver with a 30-step
 * bisection fallback, and a one-line dev warning for anything else; core/
 * css-easing hands the native path the same function). Before, every engine
 * ran such a string as its default without a word. Kept to 0.4 KB on purpose:
 * steps() is not parsed, there is no parse cache, and the warning is one short
 * sentence. Each budget is the build rounded up to the next 0.1 KB, plus 0.1.
 * The drop-ins, pin, devtools and lenis carry no easing and did not move for it;
 * lenis went 0.2 -> 0.3 in the same release for its own fix (destroy() puts
 * the browser's window.scrollY back instead of deleting it), inside its budget.
 * The dash fix in the same release (core/dash.ts, `L 2L` so WebKit paints no
 * cap dot on an undrawn path) is a shared module: main + react 16.87 -> about
 * 16.95 and cinematic 3.6 -> 3.7, both inside their budgets.
 *
 * 2.26.1: main + react 17.0 -> 17.1 (built 17.01). <ScrollCounter> renders its
 * final number in the server HTML instead of an empty span (counter
 * counterText, shared by React and Vue), about 20 bytes on the main entry and
 * 40 on react, both inside their own budgets; only the pair crossed 17.0.
 *
 * 2.27.0: nuxt 15.7 -> 16.1 (built 15.92). `svg-scroll-draw/nuxt` is now also
 * a Nuxt module (nuxt/module.ts, its default export): a function Nuxt runs at
 * build time to add auto-import entries. An app that uses the module imports
 * from svg-scroll-draw/vue and never ships it; only a hand import from /nuxt
 * carries it, as this measure of the whole entry does.
 *
 * 2.29.0: react 15.4 -> 15.5 (built 15.41), vue 15.6 -> 15.7 (built 15.64).
 * `progressVar` (types.ts) guards the --scroll-draw-progress write in each of
 * seven engines, a few bytes each, and these two entries carry all of them.
 * It is what takes a 60-card scrollReveal from 76 to 41 ms of main-thread
 * time (CHANGELOG 2.29.0).
 */
const BUDGETS_KB = {
  '.':              12.0,
  // The whole library in one IIFE, web component included — the single file a
  // `<script src>` user downloads. Not split, so unchanged by the chunks.
  cdn:              11.9,
  react:            15.5,
  vue:              15.7,
  nuxt:             16.1,
  svelte:           14.9,
  solid:            14.9,
  angular:          14.9,
  astro:            12.5,
  group:             10.7,
  'web-component':   8.4,
  reveal:            6.3,
  // The AOS drop-in, stylesheet included (AOS itself is 6.7 KB with aos.css).
  // 3.08 -> 3.22 in 2.23.0: it follows reduced motion turned on mid-visit.
  aos:               3.3,
  'cdn-aos':         3.4,
  // The ScrollReveal drop-in (ScrollReveal 4.0.9 itself is 5.6 KB).
  scrollreveal:      4.9,
  'cdn-scrollreveal': 4.9,
  // React hooks for the drop-ins. Each shares its drop-in's chunk, so an app
  // using AOS and useAOS ships the drop-in once (React is external).
  'aos/react':          3.6,
  'scrollreveal/react': 5.2,
  'vivus/react':        4.6,
  // The vivus drop-in (vivus 0.4.6 itself is 4.1 KB).
  vivus:             4.2,
  'cdn-vivus':       4.2,
  // 4.7 -> 5.0 in 2.18.1: it follows the layout (ResizeObserver, a rebuild only
  // when the travel or the runway moved) and measures against its sticky stage.
  horizontal:        6.2,
  // 4.1 -> 4.2 in 2.22.0 with no change to its code: its files are the same
  // bytes, but the chunks now load in another order, and gzip of the joined
  // files went 4,198 -> 4,201 bytes, 3 over the line.
  timeline:          4.8,
  text:              4.1,
  video:             3.5,
  // scrollFrames: 3.63 KB at its first build. It carries scrollVideo's engine
  // (the frame gate, triggers, easings, about 2.9 KB) plus the loader (load
  // order, concurrency, decode with its onload fallback), the canvas sizing
  // and the cover/contain draw.
  // 3.63 -> 3.97 before its first release, from an adversarial review: it holds
  // the box of a canvas sized by its own attributes (which grew without end at
  // 2x), isolates user callbacks so a throw cannot stall the loader, treats a
  // frames function that throws as a failed frame, and validates count and
  // concurrency. Rounded up to the next 0.1 KB with 0.1 KB more.
  frames:            4.6,
  // 2.4 -> 3.1 in 2.23.7: Cinematic moved off its IntersectionObserver onto the
  // shared frame gate (core/frame-gate + layout-watch, ~0.5 KB, the chunk every
  // other engine already ships), so a story jumped past paints its last frame.
  // A page that imports Cinematic with any other API pays it once.
  // 3.1 -> 3.2: it finds the element that scrolls the story (a scrolling div, a body-scroller) instead of assuming the window.
  cinematic:         3.8,
  progress:          3.0,
  devtools:          1.9,
  snap:              2.6,
  // 1.39 once clamp got a file of its own; it used to drag every easing along.
  // 1.58 in 2.20.0: pinDistance reads '150vh' (from an element 100vh tall, as
  // CSS measures it) and '600px', and warns once on anything else.
  pin:               1.6,
  lenis:             0.5,
  // 2.30.0: splitSubpaths / joinSubpaths, 0.80 KB at its first build. An entry
  // of its own so the draw engine carries none of it: every other entry stayed
  // at its 2.29.0 size (main 11.95 -> 11.93 with the waypoint fix's shared
  // loop). Rounded up with 0.1 KB more.
  subpaths:          0.9,
  // 2.31.0: scrollWrite and writePaths with two Hershey single-stroke fonts,
  // 7.0 KB at its first build: the fonts are 2.9 of it (roman, which italic
  // slants, 1.3), the shared trigger, frame-gate and reduced-motion files 1.4.
  // Its own frame loop rather than scrollDrawTimeline, which made it 9.8.
  // The chunks it splits cost frames 12 bytes, angular 15 and nuxt 14 (each
  // rounds up 0.1 KB, within budget), the main entry 3. Rounded up with 0.1 KB more.
  // Unreleased: several lines (wrap, align, a pause between lines) took it
  // 7.0 -> 7.4 KB (built 7.40), and 7.1 -> 7.5. The pen and the faces are entries
  // of their own, so none of their code is in the 7.4: the pen is 0.6 KB (it
  // places its marker with getPointAtLength; going through scrollFollow would add
  // its 4 KB engine), and each face is only its glyph data: gothic 3.9, sans 1.6,
  // formal 2.6, serif 2.1. A page pays for the ones it imports.
  write:             7.5,
  'write/pen':       0.7,
  'write/fonts/gothic': 4.0,
  'write/fonts/sans':   1.7,
  'write/fonts/formal': 2.7,
  'write/fonts/serif':  2.2,
  // scrollFollow: an element along a path as the page scrolls, 4.0 KB (4,087
  // bytes) at its first build, most of it the shared trigger, frame-gate,
  // easing and reduced-motion files. Built with and without it, no other entry
  // moved by a byte. Rounded up with 0.1 KB more.
  follow:            4.1,
  // scrollMorph, interpolatePaths and shapeToPath: 6.98 KB at its first build
  // (7,152 bytes), its own code 5.0 of it (a path parser with arcs, arc-length
  // tables, ring pairing and alignment, cubic splitting), the shared trigger,
  // frame-gate, easing and reduced-motion chunks the rest. An entry of its own:
  // every other entry, the main one included, built to the byte as before it.
  // Rounded up with 0.1 KB more.
  morph:             7.1,
  // hatchFill and hatchLines: 6.9 KB at its first build, its own code about 4.8 of
  // it (a path flattener with arcs, even-odd scanline clipping, contour offset
  // with its crossing guards), the shared trigger, frame-gate and reduced-motion
  // chunks the rest. An entry of its own; its geometry is not shared with morph's
  // so neither entry's chunks move. Rounded up with 0.1 KB more.
  hatch:             7.0,
  // scrollBorder, a line traced round any element's border (draw on scroll,
  // hover, beam): 4.44 KB at its first build (4,542 bytes). Its own code is
  // about 2.8 of it (the outline from the computed radii with CSS's overlap
  // rule, insets and a seeded wobble; the three modes; the instance), the
  // shared trigger, frame-gate, layout-watch and reduced-motion chunks the rest.
  // Built with and without it, every other entry is the same to the byte. The
  // wrappers carry React 4.63, Vue 4.72, Svelte 4.46, each with the entry
  // inside. Rounded up with 0.1 KB more.
  border:            4.6,
  'border/react':    4.8,
  'border/vue':      4.9,
  'border/svelte':   4.6,
  // annotate and annotationGroup, the rough-notation drop-in with scroll drawing:
  // 3.68 KB at its first build (rough-notation 0.5.1 is 3.9 KB, 4,002 bytes for
  // its IIFE). Its own code is about 1.9 of it (seeded strokes and loops for the
  // seven types, Web Animations timing, re-layout), the shared trigger,
  // frame-gate, layout-watch and reduced-motion chunks the rest. The script-tag
  // build is 3.55, the wrappers carry React 4.48, Vue 4.27, Svelte 3.95, each
  // with the drop-in inside. An entry of its own: every other entry built to the
  // byte as before it. Rounded up with 0.1 KB more.
  annotate:          3.8,
  'cdn-annotate':    3.7,
  'annotate/react':  4.6,
  'annotate/vue':    4.4,
  'annotate/svelte': 4.1,
  // scrollama(), the scrollama drop-in with drawing by steps: 3.15 KB (3,221 bytes)
  // at its first build, 2.66 as one file (the script-tag build); scrollama 3.2.0's
  // build/scrollama.min.js is 2.0 KB (2,073 bytes), its IntersectionObservers doing
  // the geometry. Its own code is about 2.1 of it (the observers' rules each frame,
  // progress marks, data-draw and draw, debug marks), the shared trigger,
  // frame-gate, layout-watch and reduced-motion chunks the rest. It takes the
  // drawn share from core/trigger, and writes the dash and the length itself, so
  // no shared chunk splits: every other entry built to the byte as before it. The
  // wrappers carry React 3.70, Vue 3.78, Svelte 3.44, each with the drop-in
  // inside. Rounded up with 0.1 KB more.
  scrollama:          3.3,
  'cdn-scrollama':    2.8,
  'scrollama/react':  3.8,
  'scrollama/vue':    3.9,
  'scrollama/svelte': 3.6,
  // smoothScroll, eased wheel, keys and in-page links on the real scroll
  // position: 3.0 KB, its own code and the reduced-motion watch, nothing of the engine
  // (Lenis 1.3.27, which it stands in for on the site, is 5.3 KB). Every other
  // entry built as before it. Rounded up with 0.1 KB more.
  smooth:             3.1,
};

/*
 * Entries an app imports together. Before the chunks, each entry bundled its
 * own engine and these were close to the sum of their parts (main + react was
 * 18.1 KB); the budget is what keeps the sharing from quietly coming undone.
 */
const COMBINATIONS = [
  { names: ['.', 'react'], budget: 17.1 },
];

// ── Measure ──────────────────────────────────────────────────────────────────

const entries = findEntries();

if (entries.size === 0) {
  console.error('✗ No built entries found in dist/. Run `npm run build` first.');
  process.exit(1);
}

const rows = [...entries]
  .map(([name, file]) => ({ name, ...measure(closure(file)) }))
  .sort((a, b) => b.gzip - a.gzip || a.name.localeCompare(b.name));
const byName = new Map(rows.map((r) => [r.name, r]));

const combos = COMBINATIONS.map((c) => {
  const files = c.names.map((n) => entryFile(n));
  return { ...c, ...(files.every(Boolean) ? measureTogether(files) : { raw: NaN, gzip: NaN }) };
});

// ── README tables ────────────────────────────────────────────────────────────

const kb = (n) => `${n.toFixed(1)} KB`;
const label = (n) =>
  n === '.' ? '`svg-scroll-draw`'
  : n in CDN ? `\`dist/cdn/${CDN[n]}\``
  : `\`svg-scroll-draw/${n}\``;
const together = (names) => names.map(label).join(' + ');

/** The root README: every entry, largest first. */
function rootTable() {
  const pad = Math.max(...rows.map((r) => label(r.name).length));
  const lines = [
    `| ${'Entry point'.padEnd(pad)} | Raw | Gzipped |`,
    `|${'-'.repeat(pad + 2)}|----:|--------:|`,
    ...rows.map((r) => `| ${label(r.name).padEnd(pad)} | ${kb(r.raw)} | **${kb(r.gzip)}** |`),
    '',
    ...combos.map((c) =>
      `Entries share code through chunks instead of each carrying its own copy, so ` +
      `${together(c.names)} together is **${kb(c.gzip)}**, not ` +
      `${c.names.map((n) => kb(byName.get(n).gzip)).join(' + ')}.`),
  ];
  return lines.join('\n');
}

/*
 * The npm README: the entries people ask about, in the order they ask, with the
 * caveats that keep each figure honest. Same measurements, fewer rows.
 */
const NPM_ROWS = [
  { names: ['.'], before: '(main, every core API)' },
  { names: ['react'], before: '(includes the engine)' },
  { names: ['.', 'react'], before: '(together; the engine ships once)' },
  { names: ['reveal'] },
  { names: ['text'] },
  { names: ['video'] },
  { names: ['frames'] },
  { names: ['scrollreveal'] },
  { names: ['vivus'] },
  { names: ['aos'], before: '(styles included)' },
  { names: ['snap'] },
  { names: ['devtools'], after: '(dev only)' },
  { names: ['pin'] },
];

function npmTable() {
  const lines = ['| Entry | Gzipped |', '|---|---|'];
  for (const { names, before, after } of NPM_ROWS) {
    const gzip = names.length === 1
      ? byName.get(names[0])?.gzip
      : combos.find((c) => c.names.join() === names.join())?.gzip;
    if (gzip === undefined || Number.isNaN(gzip)) throw new Error(`size.mjs: no measurement for ${names.join(' + ')}`);
    lines.push(`| ${together(names)}${before ? ` ${before}` : ''} | ${kb(gzip)}${after ? ` ${after}` : ''} |`);
  }
  return lines.join('\n');
}

const START = '<!-- size-table:start -->';
const END = '<!-- size-table:end -->';

const READMES = [
  { file: join(ROOT, '..', '..', 'README.md'), name: 'README.md', table: rootTable },
  { file: join(ROOT, 'README.md'), name: 'packages/svg-scroll-draw/README.md', table: npmTable },
];

/** The README with its table replaced, or an error string. */
function withTable({ file, name, table }) {
  const src = readFileSync(file, 'utf8');
  const start = src.indexOf(START);
  const end = src.indexOf(END);
  if (start === -1 || end === -1 || end < start) {
    return { error: `${name} has no ${START} … ${END} block for the size table` };
  }
  const next = `${src.slice(0, start + START.length)}\n${table()}\n${src.slice(end)}`;
  return { src, next };
}

// ── Modes ────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);

if (args.includes('--write')) {
  for (const readme of READMES) {
    if (!existsSync(readme.file)) continue;
    const { error, src, next } = withTable(readme);
    if (error) { console.error(`✗ ${error}`); process.exit(1); }
    if (next !== src) writeFileSync(readme.file, next);
    console.log(`${next === src ? '·' : '✓'} ${readme.name}${next === src ? ' (already current)' : ' size table written'}`);
  }
  process.exit(0);
}

if (args.includes('--check')) {
  let failed = 0;
  let unbudgeted = 0;

  for (const { name, gzip } of rows) {
    const budget = BUDGETS_KB[name];
    if (budget === undefined) {
      console.warn(`⚠ ${name} — ${gzip.toFixed(2)} KB gzip (no budget defined)`);
      unbudgeted++;
      continue;
    }
    if (gzip > budget) {
      console.error(`✗ ${name} — ${gzip.toFixed(2)} KB gzip exceeds budget ${budget} KB`);
      failed++;
    }
  }

  for (const c of combos) {
    if (!(c.gzip <= c.budget)) {
      console.error(`✗ ${c.names.join(' + ')} together — ${c.gzip.toFixed(2)} KB gzip exceeds budget ${c.budget} KB`);
      failed++;
    }
  }

  if (failed > 0) {
    console.error(
      `\n${failed} ${failed === 1 ? 'entry' : 'entries'} over budget. ` +
      `Either shrink the code or raise the budget in scripts/size.mjs — ` +
      `then run \`npm run size -- --write\` and \`npm run check:claims\`.`
    );
    process.exit(1);
  }

  /*
   * The tables are generated, so a stale one is a forgotten `--write`, not a
   * judgement call. A README missing from disk (a packed tarball) is skipped.
   */
  const stale = [];
  for (const readme of READMES) {
    if (!existsSync(readme.file)) continue;
    const { error, src, next } = withTable(readme);
    if (error) stale.push(error);
    else if (next !== src) stale.push(`${readme.name}: the size table does not match the build`);
  }
  if (stale.length) {
    for (const s of stale) console.error(`✗ ${s}`);
    console.error('\nRegenerate with `npm run size -- --write`.');
    process.exit(1);
  }

  console.log(
    `✓ All ${rows.length} entries and ${combos.length} combination${combos.length === 1 ? '' : 's'} within budget` +
    (unbudgeted ? ` (${unbudgeted} unbudgeted)` : '') +
    '; README size tables current'
  );
  process.exit(0);
}

// Report mode — the root README's table, as it would be written.
console.log(rootTable());
console.log(`\nTotal entries: ${rows.length}. Write it into both READMEs with \`npm run size -- --write\`.`);
