/**
 * A small GIF writer, for the "Save it" row under the animation tools.
 *
 * Two parts, both pure (typed arrays in, bytes out):
 *
 * - buildPalette() picks up to 255 colours from a few sample frames. Colours
 *   are counted in 15-bit buckets; line art is two colours and the blends
 *   between them, so it nearly always fits whole, and anything richer is cut
 *   down by median cut.
 * - GifWriter takes frames as palette indices. A frame the same as the one
 *   before only makes that one last longer, and on a solid background only the
 *   rectangle that changed is written, so a line being drawn costs little.
 *
 * GIF89a: https://www.w3.org/Graphics/GIF/spec-gif89a.txt
 */

/** Below this alpha a pixel of a see-through GIF is see-through (GIF has no half-way). */
const ALPHA_CUT = 40;
const MAX_COLOURS = 255;

export type Palette = {
  /** r, g, b, r, g, b … */
  rgb: Uint8Array;
  size: number;
  /** The see-through entry, or -1. */
  transparent: number;
  /** One palette index per pixel. `matte` is what soft edges are blended onto. */
  index(rgba: Uint8ClampedArray): Uint8Array;
};

type Bucket = { key: number; n: number; r: number; g: number; b: number };

const keyOf = (r: number, g: number, b: number) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);

/** The colour of pixel i on a white page. */
function onWhite(px: Uint8ClampedArray, i: number, c: number): number {
  const a = px[i + 3];
  return a === 255 ? px[i + c] : Math.round((px[i + c] * a + 255 * (255 - a)) / 255);
}

export function buildPalette(samples: readonly Uint8ClampedArray[], seeThrough: boolean): Palette {
  const n = new Float64Array(32768);
  const sum = new Float64Array(32768 * 3);
  for (const px of samples) {
    for (let i = 0; i < px.length; i += 4) {
      if (seeThrough && px[i + 3] < ALPHA_CUT) continue;
      const r = onWhite(px, i, 0);
      const g = onWhite(px, i, 1);
      const b = onWhite(px, i, 2);
      const k = keyOf(r, g, b);
      n[k]++;
      sum[k * 3] += r;
      sum[k * 3 + 1] += g;
      sum[k * 3 + 2] += b;
    }
  }
  const buckets: Bucket[] = [];
  for (let k = 0; k < 32768; k++) {
    if (n[k]) buckets.push({ key: k, n: n[k], r: sum[k * 3] / n[k], g: sum[k * 3 + 1] / n[k], b: sum[k * 3 + 2] / n[k] });
  }
  const groups = medianCut(buckets, MAX_COLOURS);
  const size = groups.length + (seeThrough ? 1 : 0);
  const rgb = new Uint8Array(Math.max(size, 1) * 3);
  groups.forEach((g, i) => {
    const total = g.reduce((a, x) => a + x.n, 0);
    rgb[i * 3] = Math.round(g.reduce((a, x) => a + x.r * x.n, 0) / total);
    rgb[i * 3 + 1] = Math.round(g.reduce((a, x) => a + x.g * x.n, 0) / total);
    rgb[i * 3 + 2] = Math.round(g.reduce((a, x) => a + x.b * x.n, 0) / total);
  });
  const transparent = seeThrough ? groups.length : -1;

  // Bucket → index, filled as colours turn up; a colour no sample had takes the nearest.
  const lut = new Int16Array(32768).fill(-1);
  groups.forEach((g, i) => { for (const x of g) lut[x.key] = i; });
  const nearest = (k: number) => {
    const r = ((k >> 10) & 31) * 8 + 4;
    const g = ((k >> 5) & 31) * 8 + 4;
    const b = (k & 31) * 8 + 4;
    let best = 0;
    let dist = Infinity;
    for (let i = 0; i < groups.length; i++) {
      const d = (rgb[i * 3] - r) ** 2 + (rgb[i * 3 + 1] - g) ** 2 + (rgb[i * 3 + 2] - b) ** 2;
      if (d < dist) { dist = d; best = i; }
    }
    return best;
  };
  return {
    rgb,
    size: Math.max(size, 1),
    transparent,
    index(px) {
      const out = new Uint8Array(px.length / 4);
      for (let i = 0, p = 0; i < px.length; i += 4, p++) {
        if (seeThrough && px[i + 3] < ALPHA_CUT) { out[p] = transparent; continue; }
        const k = keyOf(onWhite(px, i, 0), onWhite(px, i, 1), onWhite(px, i, 2));
        if (lut[k] < 0) lut[k] = nearest(k);
        out[p] = lut[k];
      }
      return out;
    },
  };
}

/** Splits the buckets along their widest channel, at the middle of their pixels, until there are `max` groups. */
function medianCut(buckets: Bucket[], max: number): Bucket[][] {
  if (buckets.length <= max) return buckets.map((b) => [b]);
  const spread = (g: Bucket[], c: 'r' | 'g' | 'b') => Math.max(...g.map((x) => x[c])) - Math.min(...g.map((x) => x[c]));
  const groups = [buckets];
  while (groups.length < max) {
    let at = -1;
    let axis: 'r' | 'g' | 'b' = 'r';
    let widest = 0;
    groups.forEach((g, i) => {
      if (g.length < 2) return;
      for (const c of ['r', 'g', 'b'] as const) {
        const w = spread(g, c);
        if (w > widest) { widest = w; at = i; axis = c; }
      }
    });
    if (at < 0) break;
    const g = groups[at].slice().sort((a, b) => a[axis] - b[axis]);
    const half = g.reduce((a, x) => a + x.n, 0) / 2;
    let seen = 0;
    let cut = 1;
    for (let i = 0; i < g.length - 1; i++) {
      seen += g[i].n;
      cut = i + 1;
      if (seen >= half) break;
    }
    groups.splice(at, 1, g.slice(0, cut), g.slice(cut));
  }
  return groups;
}

type Rect = { x: number; y: number; w: number; h: number };
type Pending = { rect: Rect; px: Uint8Array; delay: number };

export class GifWriter {
  private out: number[] = [];
  private chunks: Uint8Array[] = [];
  private last: Uint8Array | null = null;
  private pending: Pending | null = null;
  private readonly bits: number;

  /** `loop` repeats for ever; without it the GIF plays once and stays on its last frame. */
  constructor(private readonly w: number, private readonly h: number, private readonly pal: Palette, loop: boolean) {
    this.bits = Math.max(1, Math.ceil(Math.log2(pal.size)));
    this.text('GIF89a');
    this.u16(w);
    this.u16(h);
    this.out.push(0x80 | 0x70 | (this.bits - 1), 0, 0);
    for (let i = 0; i < 3 * (1 << this.bits); i++) this.out.push(pal.rgb[i] ?? 0);
    if (loop) {
      this.out.push(0x21, 0xff, 11);
      this.text('NETSCAPE2.0');
      this.out.push(3, 1, 0, 0, 0);
    }
  }

  /** One frame, shown for `delay` hundredths of a second. */
  add(px: Uint8Array, delay: number): void {
    const rect = this.last ? this.changed(this.last, px) : { x: 0, y: 0, w: this.w, h: this.h };
    if (!rect && this.pending) {
      this.pending.delay += delay;
      return;
    }
    this.flush();
    // A see-through frame is cleared before the next, so every one is whole.
    const r = this.pal.transparent >= 0 || !rect ? { x: 0, y: 0, w: this.w, h: this.h } : rect;
    this.pending = { rect: r, px: crop(px, this.w, r), delay };
    this.last = px;
  }

  finish(): Blob {
    this.flush();
    this.out.push(0x3b);
    this.seal();
    return new Blob(this.chunks as BlobPart[], { type: 'image/gif' });
  }

  private changed(a: Uint8Array, b: Uint8Array): Rect | null {
    let x0 = this.w;
    let x1 = -1;
    let y0 = -1;
    let y1 = -1;
    for (let y = 0; y < this.h; y++) {
      const row = y * this.w;
      let l = 0;
      while (l < this.w && a[row + l] === b[row + l]) l++;
      if (l === this.w) continue;
      let r = this.w - 1;
      while (a[row + r] === b[row + r]) r--;
      if (y0 < 0) y0 = y;
      y1 = y;
      if (l < x0) x0 = l;
      if (r > x1) x1 = r;
    }
    return y0 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  private flush(): void {
    const f = this.pending;
    if (!f) return;
    this.pending = null;
    const see = this.pal.transparent >= 0;
    this.out.push(0x21, 0xf9, 4, see ? (2 << 2) | 1 : 1 << 2);
    this.u16(Math.min(65535, Math.max(2, Math.round(f.delay))));
    this.out.push(see ? this.pal.transparent : 0, 0);
    this.out.push(0x2c);
    this.u16(f.rect.x);
    this.u16(f.rect.y);
    this.u16(f.rect.w);
    this.u16(f.rect.h);
    this.out.push(0);
    const min = Math.max(2, this.bits);
    this.out.push(min);
    lzw(f.px, min, this.out);
    this.out.push(0);
    this.seal();
  }

  private seal(): void {
    this.chunks.push(Uint8Array.from(this.out));
    this.out = [];
  }

  private u16(n: number): void { this.out.push(n & 255, (n >> 8) & 255); }
  private text(s: string): void { for (const c of s) this.out.push(c.charCodeAt(0)); }
}

function crop(px: Uint8Array, w: number, r: Rect): Uint8Array {
  if (r.x === 0 && r.w === w) return px.slice(r.y * w, (r.y + r.h) * w);
  const out = new Uint8Array(r.w * r.h);
  for (let y = 0; y < r.h; y++) out.set(px.subarray((r.y + y) * w + r.x, (r.y + y) * w + r.x + r.w), y * r.w);
  return out;
}

const HASH = 16384;

/** GIF's LZW, in sub-blocks of up to 255 bytes. */
function lzw(px: Uint8Array, min: number, out: number[]): void {
  const clear = 1 << min;
  const end = clear + 1;
  const keys = new Int32Array(HASH);
  const codes = new Int16Array(HASH);
  let next = end + 1;
  let bits = min + 1;
  let acc = 0;
  let have = 0;
  const block: number[] = [];
  const byte = (b: number) => {
    block.push(b);
    if (block.length === 255) { out.push(255, ...block); block.length = 0; }
  };
  const emit = (code: number) => {
    acc |= code << have;
    have += bits;
    while (have >= 8) { byte(acc & 255); acc >>>= 8; have -= 8; }
  };
  const reset = () => { keys.fill(-1); next = end + 1; bits = min + 1; };
  reset();
  emit(clear);
  let prefix = px[0];
  for (let i = 1; i < px.length; i++) {
    const k = px[i];
    const key = (prefix << 8) | k;
    let at = (key ^ (key >> 7)) & (HASH - 1);
    while (keys[at] !== -1 && keys[at] !== key) at = (at + 1) & (HASH - 1);
    if (keys[at] === key) { prefix = codes[at]; continue; }
    emit(prefix);
    if (next < 4096) {
      keys[at] = key;
      codes[at] = next;
      if (next === 1 << bits && bits < 12) bits++;
      next++;
    } else {
      emit(clear);
      reset();
    }
    prefix = k;
  }
  emit(prefix);
  emit(end);
  if (have > 0) byte(acc & 255);
  if (block.length) out.push(block.length, ...block);
}
