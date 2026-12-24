#!/usr/bin/env node
// Look at an explain-by-scrolling page. Needs Node 22 or later and a Chrome, Edge, Brave or Chromium that is already installed.
//
//   node look.mjs page.html [--at 2.4,5.5] [--size 1440x900] [--dark] [--out explain-out]
//
// Writes wide.png (every step, twice), between.png (the change from each step to the next), phone.png and dark.png (every step, once), and with --at one large picture of each
// of those moments. 2.4 is the third step, four tenths through. Then it says what is wrong with the page.
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from './chrome.mjs';

class Oops extends Error {}
const USAGE = 'node look.mjs page.html [--at 2.4,5.5] [--size 1440x900] [--dark] [--out explain-out]';
const SIZES = [[360, 640], [390, 844], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [2000, 1100]];

/* These run inside the page. */
const fits = () => {
  const name = (s) => `"${s.querySelector('h1, h2')?.textContent.trim()}"`, out = [];
  if (document.documentElement.scrollWidth > innerWidth) out.push('the page scrolls sideways');
  const box = (e) => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const stage = box(document.querySelector('#stage')), dials = document.querySelector('#dials'), foot = box(document.querySelector('nav'));
  for (const say of document.querySelectorAll('.say')) {
    const parts = [...say.children].map(box);
    if (parts.some((r) => hit(r, stage))) out.push(`the words of ${name(say)} run into the drawing`);
    if (parts.some((r) => r.bottom > foot.top)) out.push(`the words of ${name(say)} run off the window`);
    if (dials && parts.some((r) => [...dials.children].some((d) => hit(r, box(d))))) out.push(`the words of ${name(say)} run into the dials`);
    if (parts.some((r) => r.right > innerWidth + 1)) out.push(`the words of ${name(say)} are wider than the window`);
  }
  return out;
};
const names = () => {
  const stage = document.querySelector('#stage'), s = stage.getBoundingClientRect(), out = [];
  const seen = (e) => { let o = 1; for (let n = e; n && n !== stage; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none') return false; o *= c.opacity; } return o > .4; };
  const all = [...stage.querySelectorAll('text')].filter((e) => e.textContent.trim() && seen(e)).map((e) => [e.textContent.trim(), e.getBoundingClientRect()]);
  all.forEach(([a, r], i) => {
    if (r.right < s.left || r.left > s.right || r.bottom < s.top || r.top > s.bottom) return;
    if (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1) out.push(`? the edge cuts through "${a}": fine for a neighbour the camera has left, wrong for something being explained`);
    for (const [b, q] of all.slice(i + 1)) if (r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom) out.push(`the names "${a}" and "${b}" lie on each other`);
  });
  const bad = [...stage.querySelectorAll('*')].find((e) => [...e.attributes].some((a) => /NaN|undefined|Infinity/.test(a.value)));
  if (bad) out.push(`a <${bad.tagName}>${bad.closest('g[id]') ? ` in #${bad.closest('g[id]').id}` : ''} has NaN, undefined or Infinity in it`);
  return out;
};
const whole = (moments) => {
  const out = [], stage = document.querySelector('#stage'), shot = () => {
    // Only what can be seen: something hidden may keep its old place.
    const seen = stage.cloneNode(true), dials = document.querySelector('#dials.on');
    for (const e of seen.querySelectorAll('[style]')) if (e.style.display === 'none' || e.style.opacity === '0') e.remove();
    return seen.innerHTML + dials?.textContent;
  };
  moments.forEach((g) => explain.at(g, 3));   // once round first: the browser rewrites a style the first time it is changed
  const before = moments.map((g) => (explain.at(g, 3), shot()));
  const back = moments.toReversed().map((g) => (explain.at(g, 3), shot())).reverse();
  const off = moments.filter((_, i) => before[i] !== back[i]);
  if (off.length) out.push(`scrolling back does not give the same picture at ${off.join(', ')}: draw() must set everything it changes, every time`);
  const cost = moments.map((g) => { const a = performance.now(); for (let i = 0; i < 20; i++) { explain.at(g, i / 20); stage.getBoundingClientRect(); } return (performance.now() - a) / 20; }), most = Math.max(...cost);
  if (most > 8) out.push(`a frame at ${moments[cost.indexOf(most)]} takes ${most.toFixed(1)} ms of script: over 8, slower computers stutter`);
  for (const s of document.querySelectorAll('.say')) { const n = s.querySelector('p')?.textContent.trim().split(/\s+/).length ?? 0; if (n > 45) out.push(`"${s.querySelector('h1, h2').textContent.trim()}" has ${n} words under it: 45 is the most anybody reads there`); }
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id), twice = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  if (twice.length) out.push(`more than one thing has the id ${twice.join(', ')}: steps, dials and groups share one page, so one of them is changing the other`);
  for (const i of document.querySelectorAll('[data-draw]')) if (!document.querySelector(i.dataset.draw)) out.push(`data-draw="${i.dataset.draw}" finds nothing`);
  if (!document.querySelector('#stage').getAttribute('aria-label')) out.push('the drawing has no aria-label');
  if (![...document.querySelectorAll('footer a')].some((a) => !/ink-scroll|svg-scroll-draw/.test(a.href))) out.push('the footer has no source: link one for every fact and number');
  return { out, most };
};

/** Scroll as a reader does, with the clock running: down through a few steps and back. */
const ride = async () => {
  const steps = [...document.querySelectorAll('.step')], some = [...new Set([0, 1, Math.floor(steps.length / 2), steps.length - 1])], out = [], nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const stop = async (i) => {
    const r = steps[i].getBoundingClientRect();
    scrollTo(0, scrollY + r.top + r.height * .6 - innerHeight / 2);
    await nap(1100);
    const said = document.querySelector('.say.on h1, .say.on h2')?.textContent, should = steps[i].querySelector('h1, h2').textContent;
    if (said !== should) out.push(`scrolled to "${should}", the page shows the words of "${said}"`);
    if (document.querySelector('#dials.on') && [...document.querySelectorAll('#dials dd')].some((d) => !d.textContent.trim())) out.push(`a dial is empty in "${should}"`);
    return document.querySelector('#world').getAttribute('transform');
  };
  const near = (a, b) => { const [p, q] = [a, b].map((s) => s.match(/-?[\d.]+(e-?\d+)?/g).map(Number)); return p.every((v, i) => Math.abs(v - q[i]) <= .02 * Math.max(1, Math.abs(v))); };
  const down = []; for (const i of some) down.push(await stop(i));
  for (const i of some.slice(0, -1).reverse()) if (!near(down[some.indexOf(i)], await stop(i))) out.push(`scrolled back to "${steps[i].querySelector('h1, h2').textContent}", the camera is somewhere else`);
  return out;
};

async function main(argv) {
  const o = { at: '', size: '1440x900', out: 'explain-out' }, rest = [];
  let dark = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--help' || argv[i] === '-h') return console.log(USAGE), 0;
    if (argv[i] === '--dark') dark = true;
    else if (!argv[i].startsWith('--')) rest.push(argv[i]);
    else if (!(argv[i].slice(2) in o)) throw new Oops(`Unknown option ${argv[i]}.\n${USAGE}`);
    else if (argv[i + 1] == null) throw new Oops(`${argv[i]} needs a value.`);
    else o[argv[i].slice(2)] = argv[++i];
  }
  const [path] = rest;
  if (!path) throw new Oops(`Which page?\n${USAGE}`);
  if (!existsSync(path)) throw new Oops(`There is no ${path}.`);
  const size = o.size.split('x').map(Number);
  if (!(size.length === 2 && size.every((n) => n >= 200 && n <= 4000))) throw new Oops('--size is a width and a height, like 1440x900.');
  const at = o.at ? o.at.split(',').map(Number) : [];

  const chrome = await launch();
  try {
    const url = pathToFileURL(resolve(path)).href, wrong = new Map(), note = (what, where) => wrong.set(what, [...new Set([...(wrong.get(what) ?? []), where])].filter(Boolean));
    const open = async (w, h, look = 'light', motion = 'no-preference') => {
      const tab = await chrome.page();
      await tab.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: look }, { name: 'prefers-reduced-motion', value: motion }] });
      await tab.call('Page.addScriptToEvaluateOnNewDocument', { source: `window.__bad = []; addEventListener('error', (e) => __bad.push(e.message ? e.message + ' (line ' + e.lineno + ')' : 'could not load ' + (e.target.src || e.target.href || 'the library')), true); addEventListener('unhandledrejection', (e) => __bad.push(String(e.reason)));` });
      await tab.size(w, h, 1, w < 760);
      await tab.open(url);
      await tab.run('document.fonts.ready.then(() => new Promise(requestAnimationFrame))');
      if (!(await tab.run('typeof window.explain?.go === "function"'))) throw new Oops(`The page did not start: ${(await tab.run('__bad.join("; ")')) || 'window.explain is missing. Is it made from template.html?'}`);
      return tab;
    };
    const go = (tab, g) => tab.run(`explain.go(${g})`).then(() => new Promise((r) => setTimeout(r, 450)));   // the words fade for .4 s

    const first = await open(1440, 900), stills = await first.run(`[...document.querySelectorAll('.step')].map((s, i) => i + Number(s.dataset.still ?? .6))`);
    if (at.some((g) => !(g >= 0 && g < stills.length))) throw new Oops(`--at takes moments from 0 up to ${stills.length}, with commas.`);
    mkdirSync(o.out, { recursive: true });
    for (const f of readdirSync(o.out)) if (/^at-[\d.]+\.png$/.test(f)) rmSync(join(o.out, f));   // the ones of the last run
    const { out, most } = await first.run(`(${whole})(${JSON.stringify(stills)})`);
    out.forEach((f) => note(f));

    /** The same page at several moments, on one sheet. */
    const sheet = async (tab, moments, [w, h], width, columns, file, check = true) => {
      const shots = [];
      for (const g of moments) {
        await go(tab, g);
        if (check) for (const f of await tab.run(`(${names})()`)) note(f, `${g.toFixed(2)} at ${w}x${h}`);
        shots.push([g, (await tab.view('jpeg', 88)).toString('base64')]);
      }
      const board = await chrome.page(), tall = Math.round((width * h) / w) + 26;
      await board.size(width * columns, 800);
      await board.run(`(async () => { document.body.style.cssText = 'margin:0;display:grid;align-content:start;grid-template-columns:repeat(${columns},${width}px);background:#777;color:#fff;font:14px/26px system-ui';
        document.body.innerHTML = ${JSON.stringify(shots)}.map(([g, d]) => '<div style="outline:1px solid #777">&ensp;' + g.toFixed(2) + '<img style="display:block;width:100%" src="data:image/jpeg;base64,' + d + '"></div>').join('');
        await Promise.all([...document.images].map((i) => i.decode())); })()`);
      writeFileSync(join(o.out, file), await board.shot({ width: width * columns, height: tall * Math.ceil(moments.length / columns) }));
      await board.call('Page.close').catch(() => {});
    };
    const twice = stills.flatMap((s) => { const i = Math.floor(s), a = s - i < .5 ? s : i + .25; return [a, a === s ? i + .85 : s]; });
    if (twice.length) twice[twice.length - 1] = Math.min(twice.at(-1), stills.length - 1 + .72);   // later, the sources cover it
    const jobs = [sheet(first, twice, [1440, 900], 480, 4, 'wide.png')];
    jobs.push(open(1440, 900).then((tab) => sheet(tab, stills.slice(1).flatMap((_, i) => [i + .97, i + 1.05, i + 1.13]), [1440, 900], 400, 3, 'between.png', false)));
    jobs.push(open(390, 844).then((tab) => sheet(tab, stills, [390, 844], 280, Math.min(6, stills.length), 'phone.png')));
    jobs.push(open(1440, 900, 'dark').then((tab) => sheet(tab, stills, [1440, 900], 480, 3, 'dark.png')));
    jobs.push((async () => { for (const [w, h] of SIZES) { const tab = await open(w, h); for (const f of await tab.run(`(${fits})()`)) note(f, `${w}x${h}`); for (const b of await tab.run('[...new Set(__bad)]')) note(b); await tab.call('Page.close').catch(() => {}); } })());
    jobs.push(open(1280, 720).then(async (tab) => { for (const f of await tab.run(`(${ride})()`)) note(f); }));
    jobs.push(open(1280, 720, 'light', 'reduce').then(async (tab) => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      await tab.run(`document.querySelectorAll('.step')[${stills.length >> 1}].scrollIntoView()`); await wait(1200);
      const a = await tab.view(); await wait(400);
      if (!a.equals(await tab.view())) note('with reduced motion something still moves');
    }));
    if (at.length) jobs.push((async () => { const tab = await open(...size, dark ? 'dark' : 'light'); for (const g of at) { await go(tab, g); writeFileSync(join(o.out, `at-${g}.png`), await tab.view()); } })());
    await Promise.all(jobs);
    for (const b of await first.run('[...new Set(__bad)]')) if (!wrong.has(b)) note(b);

    console.log(`${stills.length} steps, ${most.toFixed(1)} ms of script in the slowest frame`);
    for (const [what, where] of wrong) console.log(`  ${what.startsWith('? ') ? '' : '✗ '}${what}${where.length ? ` (${where.length > 4 ? `${where.slice(0, 4).join(', ')} and ${where.length - 4} more` : where.join(', ')})` : ''}`);
    console.log(`  look at ${['wide.png', 'between.png', 'phone.png', 'dark.png', ...at.map((g) => `at-${g}.png`)].map((f) => join(o.out, f)).join(', ')}`);
    return [...wrong.keys()].some((w) => !w.startsWith('? ')) ? 1 : 0;
  } finally {
    await chrome.close();
  }
}

main(process.argv.slice(2)).then((status) => (process.exitCode = status), (e) => {
  console.error(e instanceof Oops ? e.message : e.stack);
  process.exitCode = 1;
});
