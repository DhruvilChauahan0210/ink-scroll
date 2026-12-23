/**
 * The other way to put a frame on the page, for a machine that cannot keep up
 * with the first. As elements, every shape of a frame goes through style,
 * layout and the graphics process, one after another: downtown that is some
 * 1,500 of them, forty times a second at best. Here the same shapes are painted
 * on the processor by a few workers, a band of the screen each, and come back as
 * pictures while the page works out the next frame. Nothing is left out for it.
 * It is for machines that fall behind, and for those that are `frail`.
 *
 * A picture is seen a frame or two after it was worked out, so what the page
 * itself has hanging in it is moved at that moment and not before: its `acts`.
 */

import type { Anchor, Lot } from './stage';

/** How an ink goes on: its fill, or the colours of its light from the middle out; its line and how wide that is; and for lettering its typeface. Empty is none. */
export type Look = { fill: string; glow?: [at: number, colour: string][]; line: string; wide: number; rule: CanvasFillRule; font?: string; gap?: string };
/** A shape is its look, its opacity and its path, and for a light its middle and how far it goes; a word its look, opacity, text, matrix, and which way it runs from there. */
type Bit = string | number | number[];
/** One band of one frame: its size in the screen's own pixels, how far down it is, and for each sheet what is on it, end to end. */
export type Job = { no: number; w: number; h: number; top: number; k: number; looks?: Look[]; sheets: Bit[][] };
export type Setup = { faces: { family: string; src: string; how: FontFaceDescriptors }[]; fonts: string[]; says: string };
export type Done = { no: number; out: (ImageBitmap | null)[] };

/** The same as `text-anchor` says it, in a canvas's own words. */
const RUNS = { start: 'left', middle: 'center', end: 'right' } as const satisfies Record<Anchor, CanvasTextAlign>;

type Act = () => void;
type Flight = { left: number; out: Done['out'][]; acts: Act[] };
type Hand = { worker: Worker; leaves: HTMLCanvasElement[]; inks: CanvasRenderingContext2D[] };

/** Frames on their way at once: one being painted, and the next. */
const AHEAD = 2;
/** So many frames in a row with nothing back, and it is given up. */
const LOST = 300;
/** Pixels a line may reach past the box of its path. */
const SPILL = 4;
const NS = 'http://www.w3.org/2000/svg';

/** A colour as plain numbers, whatever way the stylesheet mixed it: the same everywhere. `dim` is what is left of it. */
const plain = (() => {
  let x: CanvasRenderingContext2D | null = null;
  return (css: string, dim = 1) => {
    if (!css || css === 'none' || css.startsWith('url')) return '';
    if (!x) { const c = document.createElement('canvas'); c.width = c.height = 1; x = c.getContext('2d', { willReadFrequently: true }); }
    if (!x) return css;
    x.clearRect(0, 0, 1, 1);
    x.fillStyle = '#000';
    x.fillStyle = css;
    x.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = x.getImageData(0, 0, 1, 1).data;
    return a ? `rgba(${r},${g},${b},${((a / 255) * dim).toFixed(3)})` : '';
  };
})();

/** The colours of a light, where an ink is filled with one. */
const lightOf = (css: string): Look['glow'] => {
  const id = /^url\(["']?[^#]*#([^"')]+)/.exec(css)?.[1];
  const stops = id && document.getElementById(id)?.querySelectorAll('stop');
  return stops && stops.length ? Array.from(stops, (e) => { const s = getComputedStyle(e); return [e.offset.baseVal, plain(s.stopColor, Number(s.stopOpacity)) || 'transparent']; }) : undefined;
};

/** The page's typefaces, as its stylesheets have them; those that only stand in for one are left out. */
function typefaces(): Setup['faces'] {
  const out: Setup['faces'] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const r of Array.from(rules)) {
      if (!(r instanceof CSSFontFaceRule)) continue;
      const own = (name: string) => r.style.getPropertyValue(name).trim();
      const src = own('src');
      if (!src.includes('url(')) continue;
      const how: FontFaceDescriptors = {};
      if (own('font-weight')) how.weight = own('font-weight');
      if (own('font-style')) how.style = own('font-style');
      if (own('unicode-range')) how.unicodeRange = own('unicode-range');
      out.push({ family: own('font-family').replace(/^["']|["']$/g, ''), src: src.replace(/url\(\s*["']?([^"')]+)["']?\s*\)/g, (_, u: string) => `url("${new URL(u, sheet.href ?? document.baseURI).href}")`), how });
    }
  }
  return out;
}

/**
 * Intel's graphics on Windows: over drawings as full as these the browser loses
 * the process that does them, and after a few times it goes on without. There
 * the shapes had better never get to it.
 */
export function frail() {
  const g = document.createElement('canvas').getContext('webgl');
  const own = g?.getExtension('WEBGL_debug_renderer_info');
  const name = g && own ? String(g.getParameter(own.UNMASKED_RENDERER_WEBGL)) : '';
  g?.getExtension('WEBGL_lose_context')?.loseContext();
  return /Intel.*Direct3D/.test(name);
}

export class Easel {
  /** Whether it is its pictures that are seen, and not the elements. */
  private on = false;
  private hands: Hand[] = [];
  private set = 0;
  private lost = false;
  private no = 0;
  private flights = new Map<number, Flight>();
  private next: Flight | null = null;
  private waits = 0;
  private looks: Look[] = [];
  private names = new Map<string, number>();
  private fresh = true;
  private probe: SVGSVGElement;
  private size = { k: 1, wide: 1, tall: 1 };
  private eye: MutationObserver;

  /** None, where the browser has not got what it takes. */
  static for(sheets: SVGSVGElement[]): Easel | null {
    const cores = navigator.hardwareConcurrency || 0;
    if (cores < 4 || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return null;
    try { return new Easel(sheets, cores >= 8 ? 3 : cores >= 6 ? 2 : 1); } catch { return null; }
  }

  private constructor(private sheets: SVGSVGElement[], bands: number) {
    this.probe = document.createElementNS(NS, 'svg');
    this.probe.setAttribute('class', 'jn-svg');
    this.probe.style.display = 'none';
    sheets[0].after(this.probe);
    const fonts = [this.look('word', true), this.look('mono', true)].map((i) => this.looks[i].font!);
    const setup: Setup = { faces: typefaces(), fonts, says: 'Ag 09' };
    for (let i = 0; i < bands; i++) {
      const worker = new Worker(new URL('./easel.worker.ts', import.meta.url), { type: 'module' });
      const leaves = sheets.map((s) => {
        const c = document.createElement('canvas');
        c.style.cssText = 'position:absolute;left:0;visibility:hidden';
        s.after(c);
        return c;
      });
      worker.onmessage = ({ data }: MessageEvent<Done | { ready: boolean }>) => {
        if ('ready' in data) { if (data.ready) this.set++; else this.lost = true; } else this.back(i, data);
      };
      worker.onerror = () => { this.lost = true; };
      worker.postMessage(setup);
      // Kept by the processor too: handed to the graphics process whole, the pictures took up six times as much of its memory.
      this.hands.push({ worker, leaves, inks: leaves.map((c) => c.getContext('2d', { willReadFrequently: true })!) });
    }
    this.eye = new MutationObserver(() => this.forget());
    this.eye.observe(document.documentElement, { attributes: true });
  }

  get ready() { return !this.lost && this.set === this.hands.length; }
  /** Whether there is no use in working out another frame yet. */
  get busy() {
    if (this.lost || this.flights.size < AHEAD) { this.waits = 0; return false; }
    if (++this.waits > LOST) { this.lost = true; return false; }
    return true;
  }

  /** The sheet, in the page's pixels. */
  fit(w: number, h: number) {
    const k = Math.min(window.devicePixelRatio || 1, 2);
    const [wide, tall] = [Math.ceil(w * k), Math.ceil((h * k) / this.hands.length)];
    this.size = { k, wide, tall };
    this.hands.forEach(({ leaves }, i) => leaves.forEach((c) => { c.width = wide; c.height = tall; c.style.top = `${(i * tall) / k}px`; c.style.width = `${wide / k}px`; c.style.height = `${tall / k}px`; }));
    this.drop();
    this.forget();
  }
  /** The inks are looked up again: another theme, or finer lines. */
  forget() { this.names.clear(); this.looks = []; }

  private look(name: string, word: boolean) {
    const key = `${word ? 'text' : 'path'} ${name}`;
    let i = this.names.get(key);
    if (i !== undefined) return i;
    const el = document.createElementNS(NS, word ? 'text' : 'path');
    el.setAttribute('class', `jn-${name}`);
    const { lite } = this.sheets[0].dataset;
    if (lite) this.probe.dataset.lite = lite;
    this.probe.append(el);
    const s = getComputedStyle(el);
    const wide = parseFloat(s.strokeWidth) || 0;
    i = this.looks.push({ fill: plain(s.fill), glow: lightOf(s.fill), line: wide ? plain(s.stroke) : '', wide, rule: s.fillRule === 'evenodd' ? 'evenodd' : 'nonzero', ...(word ? { font: `${s.fontWeight} 100px ${s.fontFamily}`, gap: s.letterSpacing === 'normal' ? '0px' : s.letterSpacing } : {}) }) - 1;
    el.remove();
    this.names.set(key, i);
    this.fresh = true;
    return i;
  }

  /** Sends a frame off: what is on each sheet, back to front, and what is to be done to the page when it is seen. */
  paint(sheets: Lot[][], acts: Act[]) {
    const { k, wide, tall } = this.size;
    const [n, deep, no] = [this.hands.length, tall / k, ++this.no];
    const jobs = this.hands.map((): Bit[][] => sheets.map(() => []));
    sheets.forEach((lots, s) => {
      for (const l of lots) {
        const bits: Bit[] = l.word ? [this.look(l.word.letter, true), l.o, l.word.text, l.word.m.slice(7, -1).split(' ').map(Number), RUNS[l.word.to]] : this.shape(l);
        for (let i = Math.max(0, Math.floor((l.y0 - SPILL) / deep)), last = Math.min(n - 1, Math.floor((l.y1 + SPILL) / deep)); i <= last; i++) jobs[i][s].push(...bits);
      }
    });
    this.flights.set(no, { left: n, out: [], acts });
    const looks = this.fresh ? this.looks : undefined;
    this.fresh = false;
    this.hands.forEach(({ worker }, i) => worker.postMessage({ no, w: wide, h: tall, top: i * deep, k, looks, sheets: jobs[i] } satisfies Job));
  }

  private shape(l: Lot): Bit[] {
    const i = this.look(l.ink, false);
    return this.looks[i].glow ? [i, l.o, l.d, [(l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2, (l.x1 - l.x0) / 2 - 1]] : [i, l.o, l.d];
  }

  private back(i: number, { no, out }: Done) {
    const f = this.flights.get(no);
    if (!f) { out.forEach((b) => b?.close()); return; }
    f.out[i] = out;
    if (--f.left) return;
    this.flights.delete(no);
    this.close(this.next);
    this.next = f;
  }
  private close(f: Flight | null) { f?.out.forEach((o) => o?.forEach((b) => b?.close())); }

  /** Puts the newest finished frame on the page, if there is one: at the start of a frame, when the page can still be moved with it. */
  show() {
    const f = this.next;
    if (!f) return;
    this.next = null;
    f.acts.forEach((a) => a());
    if (!this.on) { this.on = true; for (const s of this.sheets) s.style.display = 'none'; }
    this.hands.forEach(({ leaves, inks }, i) => leaves.forEach((c, s) => {
      const b = f.out[i][s];
      if (b) { inks[s].globalCompositeOperation = 'copy'; inks[s].drawImage(b, 0, 0); b.close(); }
      const seen = b ? 'visible' : 'hidden';
      if (c.style.visibility !== seen) c.style.visibility = seen;
    }));
  }
  /** Whatever is on its way is not wanted any more. */
  drop() { this.flights.clear(); this.close(this.next); this.next = null; }
  /** Back to the elements, which are to be drawn in the same go. */
  rest() {
    this.drop();
    if (!this.on) return;
    this.on = false;
    for (const s of this.sheets) s.style.display = '';
    for (const { leaves } of this.hands) for (const c of leaves) c.style.visibility = 'hidden';
  }
  stop() {
    this.rest();
    this.eye.disconnect();
    this.probe.remove();
    for (const { worker, leaves } of this.hands) { worker.terminate(); leaves.forEach((c) => c.remove()); }
  }
}
