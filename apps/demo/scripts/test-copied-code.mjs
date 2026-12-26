#!/usr/bin/env node
/**
 * Pastes the code people copy into blank pages and scrolls them.
 *
 * test-tools.mjs runs each tool's downloadable page. This runs what is copied
 * piece by piece instead: the first sample in the README and the docs, and the
 * tabs of the shape to path converter and the handwriting, line drawing and
 * text fill generators, in a page holding only the copied markup and room to scroll.
 *
 * Library URLs on jsDelivr are served from packages/svg-scroll-draw/dist, so
 * run `npm run build:lib` first. Run: node apps/demo/scripts/test-copied-code.mjs
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const dist = resolve(root, 'packages/svg-scroll-draw/dist');
const version = JSON.parse(readFileSync(resolve(root, 'packages/svg-scroll-draw/package.json'), 'utf8')).version;
const read = (file) => readFileSync(resolve(root, file), 'utf8').replace(/\r\n/g, '\n');
if (!existsSync(resolve(dist, 'index.mjs'))) {
  console.error('✗ test-copied-code: no dist/ build. Run `npm run build:lib` first.');
  process.exit(1);
}

let checks = 0;
const failures = [];
const check = (ok, name, detail = '') => {
  checks++;
  if (!ok) failures.push(`${name}${detail ? `: ${detail}` : ''}`);
};

const { outputFiles: [tools] } = await build({
  stdin: {
    contents: `
      export * as s2p from './shape2path/code';
      export { convertSvg } from './shape2path/convert-svg';
      export { SHAPE_TAGS } from './shape2path/convert';
      export { SAMPLE } from './shape2path/sample';
      export { sanitizeSvg } from '@/lib/svg-sanitize';
      export * as hw from './handwriting/code';
      export { missingNote, toAscii } from './handwriting/layout';
      export * as line from './linedraw/generate';
      export * as fill from './textfill/model';
    `,
    resolveDir: resolve(here, '../src/components'), loader: 'ts',
  },
  bundle: true, format: 'iife', globalName: 'tools', write: false, tsconfig: resolve(here, '../tsconfig.json'), logLevel: 'warning',
});

const browser = await chromium.launch();
const ROOM = '<div style="height:120vh"></div>';

/** A page with only `body` in it, loaded, with its errors collected. */
async function open(body) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url === 'http://copied.test/') {
      return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html><head><meta charset="utf-8"></head><body>${body}</body></html>` });
    }
    const lib = url.split(`https://cdn.jsdelivr.net/npm/svg-scroll-draw@${version}/dist/`)[1];
    const file = lib && resolve(dist, lib);
    if (file && existsSync(file)) {
      return route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: readFileSync(file) });
    }
    if (!url.endsWith('/favicon.ico')) errors.push(`asked for ${url}`);
    return route.fulfill({ status: 404, body: '' });
  });
  await page.goto('http://copied.test/');
  await page.waitForTimeout(150);
  return { page, errors };
}

/** Scrolls through and counts the different values `read` gives on the way. */
async function values(page, read) {
  const seen = new Set();
  for (let k = 0; k <= 16; k++) {
    await page.evaluate((f) => window.scrollTo(0, f * (document.documentElement.scrollHeight - innerHeight)), k / 16);
    await page.waitForTimeout(60);
    seen.add(JSON.stringify(await page.evaluate(read)));
  }
  return seen.size;
}
const offsets = () => Array.from(document.querySelectorAll('svg :is(path, rect, circle, line, polyline, polygon)'), (p) => getComputedStyle(p).strokeDashoffset);
const script = (js) => `<script type="module">\n${js}\n</script>`;

async function draws(name, body, readValue = offsets) {
  const { page, errors } = await open(body);
  const n = await values(page, readValue);
  check(n > 3, `${name} moves with the scroll`, `${n} different states`);
  check(!errors.length, `${name} runs without errors`, errors.join(' | '));
  await page.close();
}

/** A React listing, mounted. Its `svg-scroll-draw/react` comes from dist. */
async function mounted(code, name, exported) {
  const out = await build({
    stdin: {
      contents: `import { createRoot } from 'react-dom/client';\nimport { ${exported} as C } from 'copied';\ncreateRoot(document.getElementById('root')).render(<C />);`,
      resolveDir: resolve(here, '..'), loader: 'tsx',
    },
    bundle: true, format: 'esm', write: false, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"development"' }, logLevel: 'silent',
    plugins: [{
      name: 'copied',
      setup(b) {
        b.onResolve({ filter: /^copied$/ }, () => ({ path: 'copied', namespace: 'copied' }));
        b.onLoad({ filter: /.*/, namespace: 'copied' }, () => ({ contents: code, loader: 'tsx', resolveDir: resolve(here, '..') }));
      },
    }],
  }).catch((e) => { check(false, `${name} compiles`, e.message); return null; });
  if (out) await draws(name, `${ROOM}<div id="root"></div>${ROOM}${script(out.outputFiles[0].text)}`);
}

// ── The first samples ───────────────────────────────────────────────────────

const LINE = '<svg viewBox="0 0 200 100" width="400" height="200"><path d="M10 80 C40 10 60 10 190 80" fill="none" stroke="black" /></svg>';
const CDN = `https://cdn.jsdelivr.net/npm/svg-scroll-draw@${version}/dist/index.mjs`;
const samples = {
  'README Vanilla JS': /### Vanilla JS\n\n```js\n([\s\S]*?)```/.exec(read('README.md'))?.[1],
  'docs Quick Start': /id="quick-start"[\s\S]*?<CodeBlock file="main\.js">\n\{`([\s\S]*?)`\}/.exec(read('apps/demo/src/components/DocsPage.tsx'))?.[1],
};
for (const [name, code] of Object.entries(samples)) {
  check(!!code, `${name} is found`);
  if (!code) continue;
  const id = /scrollDraw\('#([\w-]+)'/.exec(code)?.[1];
  await draws(name, `${ROOM}<div id="${id}">${LINE}</div>${ROOM}${script(code.replace("'svg-scroll-draw'", `'${CDN}'`))}`);
}

// ── The generators, run in a page ───────────────────────────────────────────

const lab = await browser.newPage();
await lab.setContent('<!doctype html><body></body>');
await lab.addScriptTag({ content: tools.text });
const got = await lab.evaluate((v) => {
  const { s2p, convertSvg, SHAPE_TAGS, SAMPLE, sanitizeSvg, hw, missingNote, toAscii, line, fill } = window.tools;
  const convert = (text) => convertSvg(text, { arcs: 2, precision: 'exact' }, SHAPE_TAGS);
  const listings = (text) => {
    const conv = convert(text);
    if (!conv.ok) return { error: conv.error };
    const after = sanitizeSvg(conv.after);
    const svgs = [sanitizeSvg(conv.before).svg, after.svg];
    svgs.forEach((s) => document.body.append(s));
    s2p.writeDrawings(svgs, true);
    const plan = s2p.drawPlan(conv);
    const stagger = s2p.staggerFor(plan.n);
    const out = {
      svg: conv.output,
      js: s2p.jsCode(stagger, plan.ellipse, true, v),
      react: s2p.reactCode(s2p.markup(svgs[1], true), stagger, plan.ellipse),
      leftOut: s2p.leftOut(after.removed, conv.after),
      warnings: conv.warnings,
      paths: svgs[1].querySelectorAll('path').length,
    };
    svgs.forEach((s) => s.remove());
    return out;
  };
  const out = hw.buildOutput(hw.DEFAULTS, v);
  // The line drawing generator, on the converter's sample.
  const lineSvg = document.body.appendChild(sanitizeSvg(SAMPLE).svg);
  const m = line.measure(lineSvg);
  const drawn = line.buildOutput(line.toTree(lineSvg), m.shapes, line.DEFAULTS, { viewBox: m.viewBox, bare: m.bare, previewName: 'x' });
  lineSvg.remove();
  const note = (t) => missingNote(toAscii(t));
  return {
    sample: listings(SAMPLE),
    rich: listings('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90"><defs><linearGradient id="g"/></defs><rect class="a" style="opacity:.5" fill="url(#g)" width="40" height="40"/><text>Hi</text></svg>'),
    xlink: listings('<svg viewBox="0 0 50 50"><use xlink:href="#a"/><rect id="a" width="9" height="9"/></svg>'),
    xlinkShapes: listings('<use xlink:href="#a"/><rect id="a" width="9" height="9"/>'),
    broken: listings('<svg><rect'),
    hw: { html: out.scrollMarkup, js: out.scroll.code, react: out.react },
    line: { html: drawn.scrollMarkup, js: drawn.scroll.code },
    notes: { none: note('Zoë'), some: note('Zoë Łukasz'), all: note('प्रिया') },
    fills: Object.fromEntries(['css', 'progress', 'text'].map((engine) => {
      const s = { ...fill.INITIAL, engine };
      const tab = (t) => fill.codeFor(s, t, v);
      return [engine, { css: tab('css'), html: tab('html'), js: engine === 'css' ? '' : tab('js') }];
    })),
  };
}, version);
await lab.close();

// The shape to path converter.
await draws('converter, SVG and JavaScript tabs', `${ROOM}<div id="drawing">${got.sample.svg}</div>${ROOM}${script(got.sample.js)}`);
check((got.sample.react.match(/<path /g) ?? []).length === got.sample.paths && got.sample.paths > 1, 'converter, React tab has every path');
await mounted(got.sample.react, 'converter, React tab', 'Drawing');
for (const part of ['<defs>', '<text>', 'class="…"', 'style="…"', 'currentColor']) {
  check(got.rich.leftOut.includes(part), `converter says it leaves out ${part}`, got.rich.leftOut);
}
check(got.sample.leftOut === '' || /leave out/.test(got.sample.leftOut), 'converter, sample note', got.sample.leftOut);
check(got.xlink.svg?.includes('xmlns:xlink=') && got.xlink.svg.includes('<path'), 'converter takes xlink:href without its namespace', got.xlink.error);
check(got.xlink.warnings?.some((w) => w.includes('xmlns:xlink')), 'converter says it added the namespace');
check(!!got.xlinkShapes.svg?.includes('<path'), 'converter takes loose shapes with xlink:href', got.xlinkShapes.error);
check(!!got.broken.error, 'converter still refuses broken markup');

// The handwriting generator.
await draws('handwriting, On scroll tab', `${ROOM}${got.hw.html}${ROOM}${script(got.hw.js)}`);
await mounted(got.hw.react, 'handwriting, React tab', 'default');
check(got.notes.none === '', 'handwriting: no note for é', got.notes.none);
check(got.notes.some.includes('“Ł”') && got.notes.some.includes('“Zoe ukasz”') && got.notes.some.includes('“L” for “Ł”'), 'handwriting names Ł and what to type', got.notes.some);
check(got.notes.all.startsWith('Nothing to draw') && got.notes.all.includes('“या”'), 'handwriting lists Devanagari letters whole', got.notes.all);

// The line drawing generator, whose JavaScript tab still imports from npm.
await draws('line drawing, On scroll tab', `${ROOM}${got.line.html}${ROOM}${script(got.line.js.replace("'svg-scroll-draw'", `'${CDN}'`))}`);

// The text fill generator.
const paint = () => Array.from(document.querySelectorAll('.text-fill, .text-fill *'), (e) => {
  const c = getComputedStyle(e);
  return `${c.backgroundSize} ${c.opacity}`;
});
for (const [engine, f] of Object.entries(got.fills)) {
  const body = `<style>${f.css}</style>${ROOM}${f.html}${ROOM}${f.js ? script(f.js) : ''}`;
  await draws(`text fill, ${engine}`, body, paint);
  const { page } = await open(body);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check(bg === 'rgb(11, 11, 12)', `text fill, ${engine}: the page colour comes with the CSS`, bg);
  await page.close();
}

await browser.close();
if (failures.length) {
  console.error(`✗ test-copied-code: ${failures.length} of ${checks} failed\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ test-copied-code: ${checks} checks passed`);
