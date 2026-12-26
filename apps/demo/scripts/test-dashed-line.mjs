#!/usr/bin/env node
/**
 * Checks the dashed line generator (/svg-dashed-line-animation).
 *
 *   node scripts/test-dashed-line.mjs                      the generator alone, no browser
 *   node scripts/test-dashed-line.mjs chromium webkit …    every variant it writes, in those browsers
 *
 * In a browser each variant is pasted into a blank page and photographed at
 * the start, part way and at the end:
 *
 *   - part way, every inked pixel is one the finished line has too, and there
 *     are fewer of them: the line is drawing and its dashes are not moving;
 *   - a flowing line does move, and has as much ink when it has;
 *   - on scroll the same, by scrolling, with the CSS and with scrollDraw;
 *   - with reduced motion, and without scroll timelines, the whole line shows.
 *
 * DASHED_SHOTS=<folder> keeps the pictures. The library is read from dist/
 * (npm run build:lib).
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const demo = resolve(here, '..');
const dist = resolve(demo, '../../packages/svg-scroll-draw/dist');

const { outputFiles: [bundle] } = await build({
  stdin: {
    contents: `export * from '@/components/dashed/generate';
      export { PRESETS } from '@/components/dashed/drawings';
      export { toTree } from '@/components/linedraw/generate';
      export { sanitizeSvg } from '@/lib/svg-sanitize';`,
    resolveDir: resolve(demo, 'src'),
    loader: 'ts',
  },
  bundle: true, write: false, format: 'iife', globalName: 'dashed', tsconfig: resolve(demo, 'tsconfig.json'), logLevel: 'warning',
});
const g = new Function(`${bundle.text}; return dashed;`)();

// ── The generator, from data ────────────────────────────────────────────────

const line = (over = {}) => ({
  length: 460, stroked: true, filled: false, width: 4, closed: false, pieces: 1, longest: over.length ?? 460, box: { x: 10, y: 20, w: 460, h: 0 }, scale: 1, ...over,
});
const drawing = (...shapes) => ({ shapes, viewBox: null, size: 480, restroked: null });
const el = (tag, attrs = {}, children = []) => ({ tag, attrs: Object.entries(attrs), children });
const svg = (...children) => el('svg', { viewBox: '0 0 480 40', fill: 'none', stroke: 'currentColor' }, children);
const H = () => el('path', { d: 'M10 20H470' });
const make = (s = {}, d = drawing(line()), tree = svg(H()), solid = []) => g.buildOutput(tree, d, solid, { ...g.DEFAULTS, ...s });
const attr = (html, name) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];

let passed = 0;
const failures = [];
function test(name, run) {
  try {
    run();
    passed += 1;
  } catch (e) {
    failures.push(`${name}\n    ${e.message.split('\n').join('\n    ')}`);
  }
}

test('the mask holds a solid copy, and only that copy animates', () => {
  const { html } = make();
  const mask = /<mask[\s\S]*?<\/mask>/.exec(html)[0];
  assert.match(mask, /class="pen"/);
  assert.match(mask, /stroke="#fff"/);
  assert.match(mask, /pathLength="1"/);
  assert.doesNotMatch(mask, /stroke-dasharray/);
  assert.equal(html.match(/stroke-dasharray="/g).length, 1);
  assert.match(html, /\.pen \{/);
  assert.doesNotMatch(html, /\.dashes/);
});
test('a horizontal line gets a mask region with height', () => {
  const { html } = make();
  assert.equal(attr(html, 'maskUnits'), 'userSpaceOnUse');
  const [, y, h] = /<mask[^>]* y="([^"]+)"[^>]* height="([^"]+)"/.exec(html);
  assert.ok(Number(h) >= 4 * 1.2 && Number(y) < 20 && Number(y) + Number(h) > 20, `y ${y}, height ${h}`);
});
test('ids, classes and keyframes are this output’s own', () => {
  const a = make();
  const b = make({ gap: 10 });
  assert.notEqual(a.id, b.id);
  assert.equal(a.id, make().id);
  for (const o of [a, make({ trigger: 'scroll', motion: 'both' }), make({ trigger: 'loop', motion: 'both' })]) {
    for (const [, id] of o.html.matchAll(/(?: id="|@keyframes |url\(#)([\w-]+)/g)) assert.ok(id.startsWith(o.id), id);
  }
});
test('a round dash looks as long as asked, caps included', () => {
  assert.deepEqual(g.dashOf(line(), { ...g.DEFAULTS, look: 'rounded', dash: 12, gap: 9, fit: false }), { on: 8, off: 13, step: 21, pathLength: null });
  assert.deepEqual(g.dashOf(line(), { ...g.DEFAULTS, look: 'dots', gap: 9, fit: false }), { on: 0, off: 13, step: 13, pathLength: null });
});
test('fitted, an open line ends on a whole dash and a closed one on a whole gap', () => {
  const s = { ...g.DEFAULTS, dash: 12, gap: 9 };
  const open = g.dashOf(line(), s);
  const over = (open.pathLength + 9) / 21;
  assert.ok(Math.abs(over - Math.round(over)) < 0.01, String(over));
  const closed = g.dashOf(line({ closed: true }), s);
  assert.equal(closed.pathLength % 21, 0);
  assert.equal(g.dashOf(line({ pieces: 2 }), s).pathLength, null);
  assert.equal(g.dashOf(line({ length: 3 }), s).pathLength, null);
});
test('lines take turns in proportion to their length', () => {
  const shapes = [line({ length: 100 }), line({ length: 300 }), line({ stroked: false })];
  assert.deepEqual(g.plan(shapes, g.DEFAULTS), [{ at: 0, for: 0.25 }, { at: 0.25, for: 0.75 }, null]);
  assert.deepEqual(g.plan(shapes, { ...g.DEFAULTS, together: true })[1], { at: 0, for: 1 });
});
test('short lines start solid, and a solid line has no mask', () => {
  const shapes = [line(), line({ length: 60 })];
  assert.deepEqual(g.solidByDefault(shapes), [1]);
  assert.deepEqual(g.solidByDefault([line()]), []);
  const { html } = make({}, drawing(...shapes), svg(H(), H()), [1]);
  assert.equal(html.match(/<mask /g).length, 1);
  assert.equal(html.match(/class="pen"/g).length, 2);
});
test('the pieces of one path draw together, the longest taking the whole time', () => {
  assert.match(make({}, drawing(line({ length: 300, longest: 200, pieces: 2 }))).html, /class="pen" pathLength="1.5"/);
});
test('flow alone needs no mask', () => {
  const { html } = make({ motion: 'flow' });
  assert.doesNotMatch(html, /<mask|class="pen"/);
  assert.match(html, /class="dashes"/);
  assert.match(html, /--step:-21px/);
  assert.match(make({ motion: 'flow', backward: true }).html, /--step:21px/);
});
test('a flow on load and in a loop are the same output', () => {
  assert.equal(make({ motion: 'flow', trigger: 'loop' }).html, make({ motion: 'flow', trigger: 'load' }).html);
});
test('every animation is behind reduced motion, and the scroll one behind support too', () => {
  for (const motion of ['draw', 'flow', 'both']) {
    for (const trigger of ['load', 'loop', 'scroll']) {
      const css = /<style>([\s\S]*?)<\/style>/.exec(make({ motion, trigger }).html)[1];
      const open = [];
      for (const row of css.split('\n')) {
        if (/^\s*(animation|stroke-dasharray)/.test(row)) {
          assert.ok(open.some((r) => r.includes('no-preference')), `${motion} ${trigger}: ${row}`);
        }
        if (row.trim().endsWith('{')) open.push(row);
        if (row.trim() === '}') open.pop();
      }
      assert.equal(/animation-timeline: --/.test(css), trigger === 'scroll', `${motion} ${trigger}`);
      assert.equal(/@supports \(animation-timeline: view\(\)\)/.test(css), trigger === 'scroll');
      assert.equal(css.split('{').length, css.split('}').length);
    }
  }
});
test('which outputs there are', () => {
  assert.ok(make().file && !make().library);
  assert.ok(!make({ trigger: 'scroll' }).file && make({ trigger: 'scroll' }).library);
  assert.equal(make({ trigger: 'scroll', motion: 'flow' }).library, null);
});
test('the library version leaves pathLength off the pens', () => {
  const { library } = make({ trigger: 'scroll', motion: 'both' });
  assert.doesNotMatch(/<mask[\s\S]*?<\/mask>/.exec(library.html)[0], /pathLength/);
  assert.match(library.html, /\.dashes/);
  assert.doesNotMatch(library.html, /\.pen \{/);
  assert.match(library.js, /selector: '\.pen'/);
});
test('a fill stays outside the mask, and a shape with no stroke is left alone', () => {
  const rect = el('rect', { x: '1', y: '1', width: '9', height: '9', fill: 'red' });
  const { html } = make({}, drawing(line({ filled: true, closed: true })), svg(rect));
  assert.match(html, /<rect[^>]*fill="red" stroke="none"\/>\s*<mask/);
  const flat = make({}, drawing(line({ stroked: false, filled: true })), svg(rect)).html;
  assert.doesNotMatch(flat, /<mask|class="pen"/);
});
test('the mask covers the pen of a scaled line', () => {
  const { html } = make({}, drawing(line({ scale: 5 })));
  assert.ok(Number(/<mask[^>]* height="([^"]+)"/.exec(html)[1]) >= 4 * 1.2 * 5);
});
test('a colour that is not a colour is not written', () => {
  assert.doesNotMatch(make({ stroke: 'custom', color: '"/><script>' }).html, /script/);
  assert.match(make({ stroke: 'custom', color: '#E0533D' }).html, /stroke="#e0533d"/);
});

const names = process.argv.slice(2);

// ── Every variant, in a browser ─────────────────────────────────────────────

if (names.length) {
  const playwright = await import('playwright');
  const shots = process.env.DASHED_SHOTS;
  if (shots) mkdirSync(shots, { recursive: true });
  const version = JSON.parse(readFileSync(resolve(dist, '../package.json'), 'utf8')).version;
  if (!existsSync(resolve(dist, 'index.mjs'))) throw new Error('no dist/: run npm run build:lib first');

  /** Drawings of the tool's own, and the ones that break masks. */
  const EXTRA = {
    vertical: '<svg viewBox="0 0 100 300" fill="none" stroke="#000" stroke-width="6"><line x1="50" y1="10" x2="50" y2="290"/></svg>',
    'bare path': 'M10 10H300',
    moved: '<svg viewBox="0 0 300 200" fill="none" stroke="#000" stroke-width="2"><g transform="translate(20 20)"><path transform="rotate(20) scale(3)" d="M0 0H70"/></g></svg>',
    closed: '<svg viewBox="0 0 300 200" fill="#ffeeaa" stroke="#000" stroke-width="6"><rect x="20" y="20" width="120" height="120"/><circle cx="220" cy="90" r="50" fill="none"/></svg>',
    icon: '<svg viewBox="0 0 24 24"><path d="M4 12h16M12 4l8 8-8 8"/></svg>',
  };
  const CASES = [];
  for (const { key } of g.PRESETS) CASES.push([key, {}], [key, { trigger: 'scroll' }]);
  for (const key of Object.keys(EXTRA)) CASES.push([key, {}], [key, { trigger: 'scroll', look: 'dots' }]);
  for (const look of ['dashes', 'rounded', 'dots']) CASES.push(['route', { look, trigger: 'loop' }], ['divider', { look, motion: 'flow' }]);
  CASES.push(
    ['arrow', { motion: 'both' }], ['arrow', { motion: 'both', trigger: 'loop' }], ['arrow', { motion: 'both', trigger: 'scroll' }],
    ['route', { motion: 'flow', trigger: 'scroll' }], ['route', { backward: true }], ['route', { together: true, trigger: 'loop' }],
    ['route', { width: 10, stroke: 'custom' }], ['underline', { fit: false }],
  );

  for (const name of names) {
    let browser;
    try {
      browser = await playwright[name].launch({ timeout: 40_000 });
    } catch (e) {
      failures.push(`${name} did not start: ${e.message.split('\n')[0]}`);
      continue;
    }
    const context = await browser.newContext({ viewport: { width: 640, height: 1600 } });
    await context.route('**/*', (route) => {
      const lib = /svg-scroll-draw@[^/]+\/dist\/([\w./-]+)$/.exec(route.request().url());
      if (lib) return route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: readFileSync(resolve(dist, lib[1])) });
      return route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>' });
    });
    const page = await context.newPage();
    const lab = await context.newPage();
    await lab.goto('http://dashed.test/');
    await lab.addScriptTag({ content: bundle.text });
    let where = '';
    page.on('pageerror', (e) => failures.push(`${name}, ${where}: ${e.message}`));
    const timelines = await lab.evaluate(() => CSS.supports('animation-timeline: view()'));

    const output = (key, s) => lab.evaluate(([key, s, extra, version]) => {
      const preset = dashed.PRESETS.find((p) => p.key === key);
      const parsed = dashed.sanitizeSvg(preset?.svg ?? extra);
      const copy = parsed.svg.cloneNode(true);
      document.body.append(copy);
      const m = dashed.measure(copy);
      copy.remove();
      const k = m.size / 480;
      const own = { ...dashed.DEFAULTS, dash: 12 * k, gap: 9 * k, ...preset?.settings, ...s };
      const out = dashed.buildOutput(dashed.toTree(parsed.svg), m, dashed.solidByDefault(m.shapes), own);
      return { html: out.html, file: out.file, library: out.library, page: dashed.htmlPage(out, version) };
    }, [key, s, EXTRA[key], version]);

    /** Which pixels of the drawing hold ink, as a string of 0 and 1. */
    const ink = async (shot) => lab.evaluate(async (b64) => {
      const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      const canvas = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
      const c = canvas.getContext('2d', { willReadFrequently: true });
      c.drawImage(img, 0, 0);
      const { data } = c.getImageData(0, 0, img.width, img.height);
      let out = '';
      for (let i = 0; i < data.length; i += 4) out += 765 - data[i] - data[i + 1] - data[i + 2] > 300 ? '1' : '0';
      return out;
    }, shot.toString('base64'));
    const count = (a) => a.split('1').length - 1;
    /** Ink in `a` that `b` does not have. */
    const extra = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] === '1' && b[i] !== '1') n += 1; return n; };

    const PAGE = (body, script = '') => `<!doctype html><style>body{margin:0;background:#fff;color:#000}svg{display:block;width:480px;max-height:200px;margin:0 auto}</style>${body}${script}`;
    /* The window is tall enough for the drawing to be whole in it at 86% down: a picture of one that is not scrolls the page. */
    const shoot = async (tag) => {
      const shot = await page.locator('svg').first().screenshot({ animations: 'allow' });
      if (shots) writeFileSync(resolve(shots, `${name} ${where} ${tag}.png`.replace(/[^\w. -]/g, '')), shot);
      return ink(shot);
    };
    const at = (ms) => page.evaluate((ms) => {
      for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; }
      return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, ms);
    const scrollTo = (percent) => page.evaluate((percent) => {
      const top = document.querySelector('svg').getBoundingClientRect().top + scrollY;
      window.scrollTo(0, top - innerHeight * percent / 100);
      return new Promise((r) => setTimeout(r, 120));
    }, percent);

    /** Nothing, then part of the finished line and nothing else, then all of it. */
    const drew = ([start, mid, end], most = 0.85) => {
      const all = count(end);
      assert.ok(all > 40, `the finished line has ${all} inked pixels`);
      assert.ok(count(start) < all * 0.06, `at the start ${count(start)} of ${all} pixels show`);
      assert.ok(count(mid) > all * 0.15 && count(mid) < all * most, `part way ${count(mid)} of ${all} pixels show`);
      assert.ok(extra(mid, end) <= all * 0.02, `part way ${extra(mid, end)} pixels are inked where the finished line has none`);
      return all;
    };

    for (const [key, s] of CASES) {
      const out = await output(key, s);
      const motion = s.motion ?? 'draw';
      const trigger = s.trigger ?? 'load';
      const check = async (label, run) => {
        where = `${key} ${JSON.stringify(s).replace(/[{}"]/g, '')} ${label}`;
        try {
          await run();
          passed += 1;
        } catch (e) {
          failures.push(`${name}, ${where}: ${e.message}`);
        }
      };
      // A shape with a fill keeps it from the start, so its yellow is under the ink threshold.
      if (trigger !== 'scroll') {
        await check('css', async () => {
          await page.goto('http://dashed.test/');
          await page.setContent(PAGE(out.html));
          if (motion === 'flow') {
            await at(0);
            const a = await shoot('0');
            await at(333);
            const b = await shoot('1');
            assert.ok(extra(b, a) > count(a) * 0.2, 'the dashes did not move');
            assert.ok(Math.abs(count(a) - count(b)) < count(a) * 0.12, `ink went from ${count(a)} to ${count(b)}`);
            return;
          }
          // With a flow, each frame has its own finished line: 2000 and 2666.67ms steps are whole ones.
          const frames = [];
          for (const [tag, ms] of [['0', 0], ['1', 1333.333], ['2', 2666.667]]) {
            await at(ms);
            frames.push(await shoot(tag));
          }
          drew(frames);
        });
        if (key === 'route' && !Object.keys(s).length) {
          await check('as an image', async () => {
            await page.setContent(PAGE(`<img width="480" src="data:image/svg+xml,${encodeURIComponent(out.file)}">`));
            await page.waitForTimeout(3200);
            const shot = await ink(await page.locator('img').screenshot({ animations: 'allow' }));
            assert.ok(count(shot) > 300, `the image shows ${count(shot)} inked pixels once drawn`);
          });
          await check('reduced motion', async () => {
            await page.setContent(PAGE(out.html));
            await at(2500);
            const end = await shoot('drawn');
            await page.emulateMedia({ reducedMotion: 'reduce' });
            const still = await shoot('still');
            await page.emulateMedia({ reducedMotion: 'no-preference' });
            assert.ok(extra(still, end) + extra(end, still) < count(end) * 0.03, 'not the finished line');
          });
        }
        continue;
      }
      const space = '<div style="height:2400px"></div>';
      const byScroll = async () => {
        await page.waitForTimeout(100);
        const frames = [];
        for (const [tag, percent] of [['0', 86], ['1', 62], ['2', 39]]) {
          await scrollTo(percent);
          frames.push(await shoot(tag));
        }
        return frames;
      };
      await check('css', async () => {
        await page.goto('http://dashed.test/');
        await page.setContent(PAGE(space + out.html + space));
        const frames = await byScroll();
        if (motion === 'both') return assert.ok(!timelines || (count(frames[0]) < count(frames[2]) * 0.06 && count(frames[1]) < count(frames[2]) * 0.85), 'did not draw');
        if (!timelines) return assert.equal(extra(frames[0], frames[2]) + extra(frames[2], frames[0]), 0, 'without scroll timelines it should not change');
        if (motion === 'flow') return assert.ok(extra(frames[1], frames[0]) > count(frames[0]) * 0.1, 'the dashes did not move');
        drew(frames);
      });
      if (!out.library) continue;
      if (key === 'route') {
        await check('the page to download', async () => {
          await page.goto('http://dashed.test/');
          await page.setContent(out.page);
          await page.waitForTimeout(200);
          const offsets = async (f) => {
            await page.evaluate((f) => scrollTo(0, f * document.documentElement.scrollHeight), f);
            await page.waitForTimeout(100);
            return page.evaluate(() => [...document.querySelectorAll('svg')].map((s) => parseFloat(getComputedStyle(s.querySelectorAll('.pen')[1]).strokeDashoffset)));
          };
          const [top, end] = [await offsets(0), await offsets(1)];
          assert.ok(top.length === 2 && top.every((v) => v > 0.99) && end.every((v) => v === 0), `${top} then ${end}`);
        });
      }
      await check('scrollDraw', async () => {
        const script = out.library.js.replace("'svg-scroll-draw'", `'https://cdn.jsdelivr.net/npm/svg-scroll-draw@${version}/dist/index.mjs'`);
        await page.goto('http://dashed.test/');
        await page.setContent(PAGE(space + out.library.html + space, `<script type="module">${script}</script>`));
        await page.waitForTimeout(150);
        const frames = await byScroll();
        if (motion === 'both') return assert.ok(count(frames[0]) < count(frames[2]) * 0.06, 'did not draw');
        // The icon's path has two pieces: scrollDraw measures them as one line, so both are done early.
        drew(frames, key === 'icon' ? 0.99 : undefined);
      });
    }
    console.log(`${name} ${browser.version()}: ${CASES.length} variants, scroll timelines ${timelines ? 'yes' : 'no'}`);
    await browser.close();
  }
}

if (failures.length) {
  console.error(`✗ test-dashed-line: ${failures.length} failed, ${passed} passed\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ test-dashed-line: ${passed} checks`);
