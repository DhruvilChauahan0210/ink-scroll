import { GifWriter, buildPalette } from './gif';

/**
 * Turns an animation into a GIF or a video, in the visitor's browser.
 *
 * A FrameSource draws any moment of the animation onto a canvas. svgSource()
 * makes one from an SVG animated by its own CSS, as the line drawing and
 * handwriting generators write it: the SVG runs out of sight in a shadow root
 * (so its <style> touches nothing else), its animations are set to a time, and
 * what they computed is written onto a still copy, which is drawn as an image.
 *
 * - GIF: every frame is drawn in turn, as fast as the browser manages.
 * - Video: the canvas is recorded as it plays, so it takes as long as the
 *   animation: MP4 where the browser can write one, else WebM.
 *
 * Nothing is uploaded.
 */

export type FrameSource = {
  width: number;
  height: number;
  /** Seconds until the animation is done, or of one loop. */
  seconds: number;
  loop: boolean;
  draw(ctx: CanvasRenderingContext2D, t: number): void | Promise<void>;
  dispose?(): void;
};

export type Backdrop = 'white' | 'dark' | 'clear';
export const BACKDROPS: readonly (readonly [Backdrop, string])[] = [['white', 'white'], ['dark', 'dark'], ['clear', 'see-through']];
export const SIZES = [480, 720, 1080] as const;
export type Size = (typeof SIZES)[number];

/** The backdrop, and what currentColor is on it. */
export const PAINT: Record<Backdrop, { back: string | null; ink: string }> = {
  white: { back: '#ffffff', ink: '#111111' },
  dark: { back: '#111111', ink: '#f5f5f0' },
  clear: { back: null, ink: '#111111' },
};

const GIF_FPS = 25;
/** Longer animations are written at a lower rate, to keep the file and the wait small. */
const MAX_FRAMES = 300;
/** How long the finished picture stays, when the animation has no hold of its own. */
export const REST = 1.5;
/** How long the finished picture shows first, for mail programs that stop at the first frame. */
const LEAD = 1;

export class Cancelled extends Error {}

export type Progress = (share: number) => void;

function canvasFor(src: FrameSource): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = src.width;
  canvas.height = src.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('This browser gave no canvas to draw on.');
  return { canvas, ctx };
}

async function paint(src: FrameSource, ctx: CanvasRenderingContext2D, back: string | null, t: number): Promise<void> {
  // Drawn first, so an image still loading never leaves the canvas blank between two frames.
  const { width: w, height: h } = src;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (back) { ctx.fillStyle = back; ctx.fillRect(0, 0, w, h); } else ctx.clearRect(0, 0, w, h);
  await src.draw(ctx, t);
}

const breathe = () => new Promise<void>((done) => { setTimeout(done, 0); });

export async function toGif(
  src: FrameSource,
  { back, finishedFirst, repeat, onProgress, signal }: { back: string | null; finishedFirst: boolean; repeat: boolean; onProgress: Progress; signal: AbortSignal },
): Promise<Blob> {
  const { ctx } = canvasFor(src);
  const read = async (t: number) => {
    await paint(src, ctx, back, t);
    if (signal.aborted) throw new Cancelled();
    return ctx.getImageData(0, 0, src.width, src.height).data;
  };
  // A loop's last moment is its first again, so the finished picture is looked for before it.
  const looks = [0.35, 0.6, 0.85, 1].map((p) => p * src.seconds);
  const samples: Uint8ClampedArray[] = [];
  for (const t of looks) samples.push(await read(t));
  const pal = buildPalette(samples, back === null);
  const gif = new GifWriter(src.width, src.height, pal, repeat);

  const fps = Math.min(GIF_FPS, MAX_FRAMES / Math.max(src.seconds, 0.1));
  const count = Math.max(2, Math.round(src.seconds * fps));
  // Whole hundredths of a second, with the remainder carried so the length stays right.
  let spent = 0;
  const until = (share: number) => {
    const d = Math.max(2, Math.round(share * src.seconds * 100) - spent);
    spent += d;
    return d;
  };
  if (finishedFirst) gif.add(pal.index(samples[fullest(samples, pal)]), LEAD * 100);
  for (let i = 0; i < count; i++) {
    gif.add(pal.index(await read((i / count) * src.seconds)), until((i + 1) / count));
    onProgress((i + 1) / count);
    if (i % 4 === 3) await breathe();
  }
  if (!src.loop) gif.add(pal.index(await read(src.seconds)), REST * 100);
  return gif.finish();
}

/** The sample with the most ink: the finished picture, in a loop that clears itself at the end. */
function fullest(samples: readonly Uint8ClampedArray[], pal: ReturnType<typeof buildPalette>): number {
  let best = samples.length - 1;
  let most = -1;
  samples.forEach((px, i) => {
    const ix = pal.index(px);
    let n = 0;
    for (let p = 1; p < ix.length; p++) if (ix[p] !== ix[0]) n++;
    if (n >= most) { most = n; best = i; }
  });
  return best;
}

const VIDEO_TYPES = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/webm;codecs=vp9', 'video/webm'];

/** The video type this browser can record, or null. */
export function videoType(): string | null {
  if (typeof MediaRecorder === 'undefined' || !('captureStream' in HTMLCanvasElement.prototype)) return null;
  return VIDEO_TYPES.find((t) => MediaRecorder.isTypeSupported(t)) ?? null;
}

export async function toVideo(
  src: FrameSource,
  { back, onProgress, signal }: { back: string; onProgress: Progress; signal: AbortSignal },
): Promise<{ blob: Blob; ext: 'mp4' | 'webm' }> {
  const type = videoType();
  if (!type) throw new Error('This browser cannot record a video. The GIF works everywhere.');
  const { canvas, ctx } = canvasFor(src);
  // Each frame is drawn off to the side and shown whole, or the recorder can catch an empty one.
  const side = canvasFor(src);
  const show = async (t: number) => {
    await paint(src, side.ctx, back, t);
    ctx.drawImage(side.canvas, 0, 0);
  };
  await show(0);
  const stream = canvas.captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8_000_000 });
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const stopped = new Promise<void>((done, fail) => {
    rec.onstop = () => done();
    rec.onerror = () => fail(new Error('The browser stopped recording.'));
  });
  rec.start();
  const total = src.seconds + (src.loop ? 0 : REST);
  const t0 = performance.now();
  try {
    for (;;) {
      const t = (performance.now() - t0) / 1000;
      if (signal.aborted) throw new Cancelled();
      if (t >= total) break;
      await show(Math.min(t, src.loop ? src.seconds - 0.001 : src.seconds));
      onProgress(t / total);
      await new Promise((done) => { setTimeout(done, 1000 / 60); });
    }
  } finally {
    rec.stop();
    stream.getTracks().forEach((k) => k.stop());
  }
  await stopped;
  return { blob: new Blob(parts, { type: type.split(';')[0] }), ext: type.startsWith('video/mp4') ? 'mp4' : 'webm' };
}

/** Even, as H.264 needs, with the longest side `size`. */
export function fit(w: number, h: number, size: number): { width: number; height: number; scale: number } {
  const scale = size / Math.max(w, h);
  const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  return { width: even(w * scale), height: even(h * scale), scale };
}

/** Room left round an SVG, as a share of its longest side. */
const MARGIN = 0.05;
const BAKED = ['stroke-dashoffset', 'stroke-dasharray', 'fill-opacity', 'opacity'] as const;

/**
 * `svg` is an animated SVG built for this (it is moved out of sight and thrown
 * away). Its prefers-reduced-motion rule is taken off first: someone who asked
 * for a GIF of the animation wants the animation in it.
 */
export function svgSource(
  svg: SVGSVGElement,
  { size, ink, seconds, loop }: { size: number; ink: string; seconds: number; loop: boolean },
): FrameSource {
  const vb = svg.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number) ?? [];
  const [x, y, w, h] = vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0 ? vb : [0, 0, 300, 150];
  const m = Math.max(w, h) * MARGIN;
  const box = { x: x - m, y: y - m, w: w + m * 2, h: h + m * 2 };
  const { width, height } = fit(box.w, box.h, size);

  for (const st of svg.querySelectorAll('style')) {
    st.textContent = (st.textContent ?? '').replace(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\n\}/, '');
  }
  const still = svg.cloneNode(true) as SVGSVGElement;
  still.querySelectorAll('style').forEach((s) => s.remove());
  still.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  still.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`);
  still.setAttribute('width', String(width));
  still.setAttribute('height', String(height));
  still.setAttribute('style', `color:${ink}`);

  const holder = document.createElement('div');
  holder.setAttribute('aria-hidden', 'true');
  holder.style.cssText = 'position:fixed;left:-9999px;top:0;width:400px;opacity:0;pointer-events:none';
  holder.attachShadow({ mode: 'open' }).appendChild(svg);
  document.body.appendChild(holder);

  const live = [svg, ...svg.querySelectorAll<SVGElement>('*:not(style)')];
  const copies = [still, ...still.querySelectorAll<SVGElement>('*')];
  const anims = svg.getAnimations({ subtree: true });
  anims.forEach((a) => a.pause());
  const moving = new Set(anims.map((a) => (a.effect as KeyframeEffect | null)?.target));
  const pairs = live.flatMap((el, i) => (moving.has(el) ? [[el, copies[i]] as const] : []));
  for (const [, c] of pairs) if (c !== still) c.removeAttribute('style');
  const text = new XMLSerializer();

  return {
    width,
    height,
    seconds,
    loop,
    async draw(ctx, t) {
      for (const a of anims) a.currentTime = t * 1000;
      for (const [el, c] of pairs) {
        const cs = getComputedStyle(el);
        for (const p of BAKED) c.setAttribute(p, cs.getPropertyValue(p));
      }
      const img = new Image(width, height);
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text.serializeToString(still))}`;
      await img.decode();
      ctx.drawImage(img, 0, 0, width, height);
    },
    dispose: () => holder.remove(),
  };
}

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
