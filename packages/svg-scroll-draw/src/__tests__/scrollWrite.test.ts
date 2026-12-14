/**
 * `svg-scroll-draw/write`: writePaths (the layout, pure), penTimes (the pen's
 * timing) and scrollWrite (the element, the frames, reduced motion, destroy).
 *
 * jsdom has no geometry: every stroke measures 100 here, which is all the
 * offsets below need. Real lengths, real scrolling and the order strokes
 * appear on screen are in e2e/write.spec.ts; no DOM at all in ssr.test.ts.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { scrollWrite, writePaths, penTimes } from '../write';
import { writePen } from '../write/pen';
import { gothic } from '../write/fonts/gothic';
import { sans } from '../write/fonts/sans';
import { formal } from '../write/fonts/formal';
import { serif } from '../write/fonts/serif';

class RafQueue {
  private queue: { id: number; cb: FrameRequestCallback }[] = [];
  private id = 0;
  schedule = vi.fn((cb: FrameRequestCallback): number => { this.queue.push({ id: ++this.id, cb }); return this.id; });
  cancel = vi.fn((id: number) => { this.queue = this.queue.filter((f) => f.id !== id); });
  tick() { const frame = this.queue; this.queue = []; for (const f of frame) f.cb(performance.now()); }
}

/** Scroll the page as a browser does: the offset, then a scroll event, then a frame. */
function scroll(y: number): void {
  vi.stubGlobal('scrollY', y);
  window.dispatchEvent(new Event('scroll'));
  raf.tick();
}

let raf: RafQueue;
let reduce = false;

/** The line's top is at 1000: the window runs from scroll 320 (top 85% of 800) to 720 (top 35%). */
beforeEach(() => {
  reduce = false;
  raf = new RafQueue();
  vi.stubGlobal('requestAnimationFrame', raf.schedule);
  vi.stubGlobal('cancelAnimationFrame', raf.cancel);
  vi.stubGlobal('matchMedia', () => ({ matches: reduce, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    top: 1000, height: 60, left: 0, width: 400, right: 400, bottom: 1060, x: 0, y: 1000, toJSON: () => ({}),
  });
  (SVGElement.prototype as unknown as { getTotalLength: () => number }).getTotalLength = () => 100;
  vi.stubGlobal('scrollY', 0);
  vi.stubGlobal('innerHeight', 800);
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function heading(text = 'Hello'): HTMLHeadingElement {
  const el = document.createElement('h2');
  el.innerHTML = text;
  document.body.appendChild(el);
  return el;
}

const offsets = (el: Element) =>
  Array.from(el.querySelectorAll('path')).map((p) => parseFloat(p.style.strokeDashoffset));

describe('writePaths', () => {
  it('sets every stroke in writing order, letter by letter, on a one-em line', () => {
    const laid = writePaths('Hi you', { size: 64 });
    expect(laid.text).toBe('Hi you');
    expect(laid.height).toBe(64);
    // Hershey's baseline is 9 units below the em's middle: (9 + 16) / 32.
    expect(laid.baseline).toBe(50);
    expect(laid.width).toBeGreaterThan(0);
    const letters = laid.strokes.map((s) => s.letter);
    expect(letters).toEqual([...letters].sort((a, b) => a - b));
    // H i y o u: five letters, two words; the space draws nothing.
    expect(new Set(letters).size).toBe(5);
    expect(laid.strokes.at(-1)!.word).toBe(1);
    for (const s of laid.strokes) {
      expect(s.d).toMatch(/^M[\d.-]+ [\d.-]+/);
      expect(s.length).toBeGreaterThan(0);
    }
  });

  it('scales with size', () => {
    const a = writePaths('Ada', { size: 32 });
    const b = writePaths('Ada', { size: 64 });
    expect(b.width).toBeCloseTo(a.width * 2, 6);
    b.strokes.forEach((s, i) => expect(s.length).toBeCloseTo(a.strokes[i].length * 2, 6));
  });

  it('straightens typography, drops accents, collapses whitespace and lists what it cannot set', () => {
    const laid = writePaths('Café “ok” —  \tdone ✓');
    expect(laid.text).toBe('Cafe "ok" - done ');
    expect(laid.missing).toEqual(['✓']);
  });

  it('roman is upright print and italic slants it to the right above the baseline', () => {
    const roman = writePaths('l', { font: 'roman', size: 32 });
    const italic = writePaths('l', { font: 'italic', size: 32 });
    const script = writePaths('l', { font: 'script', size: 32 });
    expect(italic.strokes.length).toBe(roman.strokes.length);
    expect(italic.strokes[0].d).not.toBe(roman.strokes[0].d);
    expect(script.strokes[0].d).not.toBe(roman.strokes[0].d);
    // An upright stroke: its top and its foot share an x in roman, not in italic.
    const xs = (d: string) => [...d.matchAll(/[ML]([\d.-]+) /g)].map((m) => +m[1]);
    const [r0, r1] = xs(roman.strokes[0].d);
    const [i0, i1] = xs(italic.strokes[0].d);
    expect(r0).toBe(r1);
    expect(i0).toBeGreaterThan(i1);
  });

  it('an empty text sets nothing', () => {
    expect(writePaths('').strokes).toEqual([]);
    expect(writePaths('   ').width).toBeGreaterThan(0);
  });
});

describe('penTimes', () => {
  const s = (length: number, letter: number, word: number, line = 0) => ({ d: '', length, letter, word, line });

  it('gives each stroke a slice in proportion to its length, one after another', () => {
    const t = penTimes([s(10, 0, 0), s(30, 0, 0)], 10, 0, 0);
    expect(t).toEqual([[0, 0.25], [0.25, 1]]);
  });

  it('lifts the pen between letters, and longer at a space', () => {
    // 1 em of ink each, a 0.5 em lift between letters and 2 at the space.
    const t = penTimes([s(10, 0, 0), s(10, 1, 0), s(10, 2, 1)], 10, 0.5, 2);
    // 0..1, lift 0.5, 1.5..2.5, lift 2, 4.5..5.5: over 5.5.
    const at = t.map(([a, b]) => [a * 5.5, b * 5.5].map((n) => Math.round(n * 1000) / 1000));
    expect(at).toEqual([[0, 1], [1.5, 2.5], [4.5, 5.5]]);
  });

  it('lifts the pen between lines for linePause, which defaults to the word pause', () => {
    const strokes = [s(10, 0, 0, 0), s(10, 1, 1, 1)];
    const total = (t: number[][]) => t[1][0] * (t[1][1] > 0 ? 1 : 1);
    // 1 em, a lift, 1 em: the second starts at (1 + lift) / (2 + lift).
    expect(total(penTimes(strokes, 10, 0.3, 2))).toBeCloseTo(3 / 4, 6);
    expect(total(penTimes(strokes, 10, 0.3, 2, 4))).toBeCloseTo(5 / 6, 6);
    expect(total(penTimes(strokes, 10, 0.3, 2, 0))).toBeCloseTo(1 / 2, 6);
  });

  it('nothing to write is a run of nothing', () => {
    expect(penTimes([], 10, 1, 1)).toEqual([]);
  });
});

/** The x (0) or y (1) of every point in path data of M, L and Q. */
const coords = (d: string, axis: 0 | 1) => (d.match(/-?[\d.]+/g) ?? []).map(Number).filter((_, i) => i % 2 === axis);

describe('writePaths, several lines', () => {
  const lineOf = (laid: ReturnType<typeof writePaths>, i: number) => laid.strokes.filter((s) => s.line === i);

  it('a newline starts a line: strokes in reading order, the box grows by a line height each', () => {
    const one = writePaths('Hi', { size: 64 });
    const two = writePaths('Hi\nthere', { size: 64 });
    expect(two.lines).toEqual(['Hi', 'there']);
    expect(two.text).toBe('Hi\nthere');
    expect(two.strokes.map((s) => s.line)).toEqual([...two.strokes.map((s) => s.line)].sort());
    expect(new Set(two.strokes.map((s) => s.line))).toEqual(new Set([0, 1]));
    // 1.4 em between baselines by default; the first line's own box, as before.
    expect(one.height).toBe(64);
    expect(two.height).toBeCloseTo(64 + 64 * 1.4, 6);
    expect(two.baseline).toBe(one.baseline);
    // letters and words go on counting through the lines; a line end ends a word.
    expect(lineOf(two, 1)[0].letter).toBe(lineOf(two, 0).at(-1)!.letter + 1);
    expect(lineOf(two, 1)[0].word).toBe(lineOf(two, 0).at(-1)!.word + 1);
    // The first line is set exactly as it is alone.
    expect(lineOf(two, 0).map((s) => s.d)).toEqual(one.strokes.map((s) => s.d));
    // Ink sits lower on the second line.
    expect(Math.min(...lineOf(two, 1).flatMap((s) => coords(s.d, 1)))).toBeGreaterThan(64);
  });

  it('lineHeight is in em; blank lines count; each line is trimmed', () => {
    const tight = writePaths('a\nb', { size: 32, lineHeight: 1 });
    expect(tight.height).toBe(64);
    const gap = writePaths(' a \n\n b ', { size: 32, lineHeight: 1 });
    expect(gap.lines).toEqual(['a', '', 'b']);
    expect(gap.height).toBe(96);
    expect(writePaths('a\r\nb').lines).toEqual(['a', 'b']);
  });

  it('width wraps at spaces, greedily; a word wider than it keeps its own line', () => {
    const word = writePaths('Lovelace', { size: 32 }).width;
    const wrapped = writePaths('Ada Lovelace wrote notes', { size: 32, width: word * 1.1 });
    expect(wrapped.lines.length).toBeGreaterThan(1);
    expect(wrapped.lines.join(' ')).toBe('Ada Lovelace wrote notes');
    for (const l of wrapped.lines) expect(writePaths(l, { size: 32 }).width).toBeLessThanOrEqual(word * 1.1 + 1e-6);
    expect(wrapped.width).toBeLessThanOrEqual(word * 1.1 + 1e-6);
    const narrow = writePaths('Extraordinary day', { size: 32, width: 10 });
    expect(narrow.lines).toEqual(['Extraordinary', 'day']);
    // Everything that fits stays one line, and a wide width does not change a left-aligned block.
    const fits = writePaths('Hi there', { size: 32, width: 1000 });
    expect(fits.lines).toEqual(['Hi there']);
    expect(fits.width).toBe(writePaths('Hi there', { size: 32 }).width);
  });

  it('align places each line in the block: the width when centred or right, else the widest line', () => {
    const left = writePaths('Hi\nthere you', { size: 32 });
    const widest = left.width;
    const x0 = (laid: ReturnType<typeof writePaths>, i: number) =>
      Math.min(...lineOf(laid, i).flatMap((s) => coords(s.d, 0)));
    const center = writePaths('Hi\nthere you', { size: 32, align: 'center' });
    const right = writePaths('Hi\nthere you', { size: 32, align: 'right' });
    expect(center.width).toBe(widest);
    expect(x0(center, 0)).toBeGreaterThan(x0(left, 0) + 1);
    expect(x0(right, 0)).toBeGreaterThan(x0(center, 0));
    // The wide line is where it was.
    expect(x0(right, 1)).toBeCloseTo(x0(left, 1), 6);
    // Given a width, centred text is set in a box that wide.
    expect(writePaths('Hi', { size: 32, align: 'center', width: 300 }).width).toBe(300);
    expect(writePaths('Hi', { size: 32, align: 'left', width: 300 }).width).toBeLessThan(300);
  });
});

describe('writePaths, faces', () => {
  const faces = { gothic, sans, formal, serif };

  it.each(Object.entries(faces))('%s has a glyph for every character from space to tilde', (_, face) => {
    expect(face.glyphs).toHaveLength(95);
    for (const g of face.glyphs) expect(g).toMatch(/^[\x20-~]{2}/);
    const text = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).join('');
    const laid = writePaths(text, { font: face, size: 40 });
    expect(laid.missing).toEqual([]);
    expect(laid.strokes.length).toBeGreaterThan(90);
    for (const s of laid.strokes) expect(s.length).toBeGreaterThanOrEqual(0);
  });

  it('a face is set in its own shapes; slant on a face slants it', () => {
    const base = writePaths('Hamburg', { size: 40 });
    const ds = Object.values(faces).map((f) => writePaths('Hamburg', { size: 40, font: f }).strokes.map((s) => s.d).join());
    expect(new Set([base.strokes.map((s) => s.d).join(), ...ds]).size).toBe(5);
    const slanted = writePaths('l', { size: 32, font: { ...sans, slant: 0.2 } });
    const upright = writePaths('l', { size: 32, font: sans });
    expect(slanted.strokes[0].d).not.toBe(upright.strokes[0].d);
  });

  it('an unknown name falls back to script', () => {
    const a = writePaths('Hi', { font: 'nope' as never });
    expect(a.strokes.map((s) => s.d)).toEqual(writePaths('Hi').strokes.map((s) => s.d));
  });
});

describe('scrollWrite', () => {
  it('without the element it warns and does nothing', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const inst = scrollWrite('#missing');
    expect(inst.getProgress()).toBe(0);
    expect(() => inst.destroy()).not.toThrow();
    warnSpy.mockRestore();
  });

  it("writes the element's own text as an <svg> hidden from screen readers, with a readable copy", () => {
    const el = heading('Hello  <em>there</em>');
    scrollWrite(el, { size: 48 });
    const svg = el.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('height')).toBe('48');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.querySelectorAll('path').length).toBe(writePaths('Hello there', { size: 48 }).strokes.length);
    const copy = el.querySelector('span')!;
    expect(copy.textContent).toBe('Hello there');
    expect(copy.style.position).toBe('absolute');
  });

  it('text, color and strokeWidth options', () => {
    const el = heading('ignored');
    scrollWrite(el, { text: 'Hi', size: 56, color: '#c00', strokeWidth: 3 });
    const svg = el.querySelector('svg')!;
    expect(svg.getAttribute('stroke')).toBe('#c00');
    expect(svg.getAttribute('stroke-width')).toBe('3');
    expect(el.querySelector('span')!.textContent).toBe('Hi');
    // size / 28 when not given.
    const el2 = heading('Hi');
    scrollWrite(el2, { size: 56 });
    expect(el2.querySelector('svg')!.getAttribute('stroke-width')).toBe('2');
  });

  it('writes one stroke at a time in order as the page scrolls, and unwrites on the way back', () => {
    const el = heading('Hello');
    const done = vi.fn();
    scrollWrite(el, { onComplete: done });
    raf.tick();
    const n = el.querySelectorAll('path').length;
    expect(offsets(el)).toEqual(Array(n).fill(100));
    for (const y of [400, 520, 640]) {
      scroll(y);
      const o = offsets(el);
      // Written strokes, then at most one under the pen, then unwritten ones.
      const first = o.findIndex((v) => v > 0);
      expect(o.slice(0, first).every((v) => v === 0)).toBe(true);
      expect(o.slice(first + 1).every((v) => v === 100)).toBe(true);
    }
    expect(done).not.toHaveBeenCalled();
    scroll(720);
    expect(offsets(el)).toEqual(Array(n).fill(0));
    expect(done).toHaveBeenCalledTimes(1);
    scroll(0);
    expect(offsets(el)).toEqual(Array(n).fill(100));
  });

  it('with once it stays written', () => {
    const el = heading('Hi');
    const inst = scrollWrite(el, { once: true });
    scroll(800);
    expect(inst.getProgress()).toBe(1);
    scroll(0);
    expect(inst.getProgress()).toBe(1);
    expect(offsets(el).every((v) => v === 0)).toBe(true);
  });

  it('a custom trigger moves the window', () => {
    const el = heading('Hi');
    const inst = scrollWrite(el, { trigger: { start: 'top bottom', end: 'top top' } });
    // From 1000 - 800 = 200 to 1000: 600 is half way.
    scroll(600);
    expect(inst.getProgress()).toBeCloseTo(0.5, 5);
  });

  it('seek, pause, resume and replay', () => {
    const el = heading('Hello');
    const inst = scrollWrite(el);
    inst.seek(1);
    expect(offsets(el).every((v) => v === 0)).toBe(true);
    scroll(320);
    expect(inst.getProgress()).toBe(1);
    inst.resume();
    raf.tick();
    expect(inst.getProgress()).toBe(0);
    inst.pause();
    scroll(720);
    expect(inst.getProgress()).toBe(0);
    inst.replay();
    raf.tick();
    expect(inst.getProgress()).toBe(1);
  });

  it('progressVar: written on the <svg> by default, not with false', () => {
    const a = heading('Hi');
    scrollWrite(a);
    scroll(520);
    expect(a.querySelector('svg')!.style.getPropertyValue('--scroll-draw-progress')).toBe('0.5');
    const b = heading('Hi');
    scrollWrite(b, { progressVar: false });
    scroll(520);
    expect(b.querySelector('svg')!.style.getPropertyValue('--scroll-draw-progress')).toBe('');
  });

  it('destroy() puts the content back exactly', () => {
    const el = heading('Sign <b>here</b>');
    const before = el.innerHTML;
    const inst = scrollWrite(el);
    scroll(500);
    inst.destroy();
    expect(el.innerHTML).toBe(before);
  });

  it('under reduced motion the text is written at once', () => {
    reduce = true;
    const el = heading('Hello');
    const done = vi.fn();
    const inst = scrollWrite(el, { onComplete: done });
    raf.tick();
    expect(inst.getProgress()).toBe(1);
    expect(done).toHaveBeenCalledTimes(1);
    el.querySelectorAll('path').forEach((p) => expect(p.style.strokeDasharray).toBe(''));
    inst.destroy();
    expect(el.innerHTML).toBe('Hello');
  });

  it('writes several lines: one <svg> as tall as the lines, the text read as one line', () => {
    const el = heading('ignored');
    scrollWrite(el, { text: 'Dear Ada,\n  thank you', size: 48, font: serif, align: 'center' });
    const svg = el.querySelector('svg')!;
    const laid = writePaths('Dear Ada,\n  thank you', { size: 48, font: serif, align: 'center' });
    expect(svg.querySelectorAll('path').length).toBe(laid.strokes.length);
    expect(svg.getAttribute('height')).toBe(String(Math.round(laid.height * 100) / 100));
    expect(svg.getAttribute('width')).toBe(String(Math.round(laid.width * 100) / 100));
    expect(el.querySelector('span')!.textContent).toBe('Dear Ada, thank you');
  });

  it("an element's own text is HTML: its newlines are spaces, so it stays one line", () => {
    const el = heading('Dear Ada,\n   thank you');
    scrollWrite(el, { size: 48 });
    expect(el.querySelectorAll('path').length).toBe(writePaths('Dear Ada, thank you', { size: 48 }).strokes.length);
  });

  it('width wraps the element into lines', () => {
    const el = heading('Ada Lovelace wrote the first program');
    scrollWrite(el, { size: 40, width: 260 });
    const svg = el.querySelector('svg')!;
    expect(parseFloat(svg.getAttribute('height')!)).toBeGreaterThan(40 * 1.8);
    expect(parseFloat(svg.getAttribute('width')!)).toBeLessThanOrEqual(260);
  });

  it('the pen lifts between lines for lineBreakPause em', () => {
    const el = heading('ignored');
    scrollWrite(el, { text: 'a\nb', size: 40, lineBreakPause: 50 });
    raf.tick();
    // The run is dominated by the lift: at 20% the first stroke is done and the second not begun.
    scroll(320 + 0.2 * 400);
    const o = offsets(el);
    expect(o[0]).toBe(0);
    expect(o.at(-1)).toBe(100);
  });

  it('warns about characters it cannot write', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    scrollWrite(heading('ok ✓'));
    expect(warnSpy.mock.calls.flat().join(' ')).toContain('✓');
    warnSpy.mockRestore();
  });
});

describe('scrollWrite with a pen', () => {
  /** A path at (10 + 100 i, 0) → (110 + 100 i, 0), so a stroke's point at length L is easy to know. */
  beforeEach(() => {
    const proto = SVGElement.prototype as unknown as Record<string, unknown>;
    proto.getPointAtLength = function (this: SVGPathElement, l: number) {
      const i = Number(this.getAttribute('data-stroke'));
      return { x: i * 100 + l, y: i };
    };
  });

  const tipOf = (el: Element) => el.querySelector('[data-write-pen]') as SVGGElement;
  const at = (el: Element) => (tipOf(el).getAttribute('transform') || '').match(/[-\d.]+/g)!.map(Number);

  it('puts a dot in the <svg>: aria-hidden, hidden before the start and after the end', () => {
    const el = heading('Hi');
    scrollWrite(el, { pen: writePen(), size: 56 });
    raf.tick();
    const tip = tipOf(el);
    expect(tip.parentElement).toBe(el.querySelector('svg'));
    expect(tip.getAttribute('aria-hidden')).toBe('true');
    expect(tip.querySelector('circle')!.getAttribute('r')).toBe('3');
    expect(tip.querySelector('circle')!.getAttribute('fill')).toBe('currentColor');
    expect(tip.getAttribute('visibility')).toBe('hidden');
    scroll(520);
    expect(tip.getAttribute('visibility')).toBe('visible');
    scroll(720);
    expect(tip.getAttribute('visibility')).toBe('hidden');
    scroll(0);
    expect(tip.getAttribute('visibility')).toBe('hidden');
  });

  it('rides the stroke being written, from its start to its end', () => {
    const el = heading('ignored');
    scrollWrite(el, { text: 'll', size: 64, letterPause: 0, pen: writePen() });
    raf.tick();
    // Two strokes of 100 each, no lift: alpha 0.25 is half way along the first.
    scroll(320 + 0.25 * 400);
    expect(at(el)).toEqual([50, 0]);
    scroll(320 + 0.75 * 400);
    expect(at(el)).toEqual([150, 1]);
  });

  it('glides from one stroke to the next while the pen is lifted', () => {
    const el = heading('ignored');
    scrollWrite(el, { text: 'l\nl', size: 64, lineBreakPause: 100, pen: writePen() });
    raf.tick();
    // 100 px of ink is 1.5625 em each; the lift is 100 em: the middle of the run is the middle of the lift.
    scroll(320 + 0.5 * 400);
    const [x, y] = at(el);
    expect(x).toBeCloseTo(100, 0);
    expect(y).toBeCloseTo(0.5, 1);
  });

  it('takes a marker of your own, copied, with its origin on the tip', () => {
    const el = heading('Hi');
    const nib = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    nib.setAttribute('d', 'M0 0l-4-12h8z');
    scrollWrite(el, { pen: writePen({ marker: nib }) });
    expect(tipOf(el).querySelector('path')!.getAttribute('d')).toBe('M0 0l-4-12h8z');
    expect(tipOf(el).querySelector('circle')).toBeNull();
    expect(nib.parentNode).toBeNull();
  });

  it('radius and color style the dot', () => {
    const el = heading('Hi');
    scrollWrite(el, { pen: writePen({ radius: 7, color: '#c00' }) });
    const dot = tipOf(el).querySelector('circle')!;
    expect(dot.getAttribute('r')).toBe('7');
    expect(dot.getAttribute('fill')).toBe('#c00');
  });

  it('destroy() removes it with the rest, and reduced motion writes at once with no pen', () => {
    const el = heading('Hi');
    const before = el.innerHTML;
    const inst = scrollWrite(el, { pen: writePen() });
    expect(tipOf(el)).not.toBeNull();
    inst.destroy();
    expect(el.querySelector('[data-write-pen]')).toBeNull();
    expect(el.innerHTML).toBe(before);
    reduce = true;
    const el2 = heading('Hi');
    scrollWrite(el2, { pen: writePen() });
    expect(el2.querySelector('[data-write-pen]')).toBeNull();
  });
});
