import type { FrameSource } from '@/lib/animation-export';
import {
  cssLettersAt, cssTimes, firstLine, phrasesOf, scrollLetters, typerAt, typerLength, typerOptions, type Settings,
} from './model';

/**
 * The typewriter drawn on a canvas, for the GIF and the video. It runs on the
 * same schedule as the preview (model.ts): cssLettersAt() for the CSS way,
 * typerAt() for the typer. The scroll way has no clock, so it types at the
 * speed the preview's Replay scrolls.
 */

const SCROLL_S = 2.6;
/** The caret blinks on for half a second and off for half a second. */
const BLINK = 1000;
/** Typed once, the finished line stays this long with its caret blinking. */
const AFTER = 2000;

type Frame = { text: string; caret: boolean; last: number };

export function typewriterSource(s: Settings, { size, ink, mono, sans }: { size: number; ink: string; mono: string; sans: string }): FrameSource {
  const phrases = s.mode === 'typer' ? phrasesOf(s.text) : [firstLine(s)];
  const css = s.mode === 'css';
  const font = (px: number) => `${css ? 400 : 500} ${px}px ${css ? mono : sans}`;

  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) throw new Error('This browser gave no canvas to draw on.');
  probe.font = font(100);
  const widest = Math.max(...phrases.map((p) => probe.measureText(p).width));
  // The longest phrase fills most of the width, and a short one is not blown up.
  const px = Math.min((size * 0.84) / (widest / 100), size * 0.085);
  const left = (size - (widest / 100) * px) / 2;
  const height = Math.max(2, Math.round((px * 3.4) / 2) * 2);

  const { frame, seconds, loop } = schedule(s, phrases);
  return {
    width: size,
    height,
    seconds,
    loop,
    draw(ctx, t) {
      const f = frame(t * 1000);
      ctx.font = font(px);
      ctx.fillStyle = ink;
      ctx.textBaseline = 'alphabetic';
      const y = height / 2 + px * 0.34;
      let x = left;
      if (f.last < 1 && f.text) {
        const letters = Array.from(f.text);
        const end = letters.pop() ?? '';
        const before = letters.join('');
        ctx.fillText(before, left, y);
        ctx.globalAlpha = f.last;
        ctx.fillText(end, left + ctx.measureText(before).width, y);
        ctx.globalAlpha = 1;
      } else ctx.fillText(f.text, left, y);
      x += ctx.measureText(f.text).width;
      if (!f.caret) return;
      const gap = px * 0.04;
      if (s.caret === 'bar') ctx.fillRect(x + gap, y - px * 0.86, Math.max(1.5, px * 0.08), px * 1.1);
      if (s.caret === 'block') ctx.fillRect(x + gap, y - px * 0.86, px * 0.6, px * 1.1);
      if (s.caret === 'underscore') ctx.fillRect(x + gap, y + px * 0.1, px * 0.6, Math.max(1.5, px * 0.08));
    },
  };
}

function schedule(s: Settings, phrases: string[]): { frame: (ms: number) => Frame; seconds: number; loop: boolean } {
  const shows = s.caret !== 'none';
  const on = (ms: number) => shows && (!s.blink || ms % BLINK < BLINK / 2);

  if (s.mode === 'scroll') {
    const n = scrollLetters(phrases[0]);
    const units = Array.from(phrases[0]);
    return {
      seconds: SCROLL_S,
      loop: false,
      frame(ms) {
        const p = Math.min(1, ms / (SCROLL_S * 1000)) * n;
        const shown = Math.min(n, Math.ceil(p - 1e-9));
        let seen = 0;
        let end = 0;
        while (end < units.length && seen < shown) seen += units[end++] === ' ' ? 0 : units[end - 1].length;
        return { text: units.slice(0, end).join(''), caret: shows, last: s.appear === 'fade' && shown ? p - (shown - 1) : 1 };
      },
    };
  }

  if (s.mode === 'css') {
    const { type, total } = cssTimes(s);
    const letters = Array.from(phrases[0]);
    return {
      seconds: (s.loop ? total : total + AFTER) / 1000,
      loop: s.loop,
      frame: (ms) => ({
        text: letters.slice(0, cssLettersAt(s, ms)).join(''),
        caret: s.loop ? on(ms) : ms < type ? shows : on(ms - type),
        last: 1,
      }),
    };
  }

  const o = typerOptions(s);
  const len = typerLength(phrases, o);
  // Solid while letters come and go; in a pause it blinks from the pause's start.
  const longest = Math.max(o.hold, o.pause, AFTER) + 50;
  const idle = (ms: number) => {
    let back = 0;
    while (back < longest && ms - back > 0 && !typerAt(phrases, o, ms - back).busy) back += 20;
    return back;
  };
  return {
    seconds: (o.loop ? len : len + AFTER) / 1000,
    loop: o.loop,
    frame(ms) {
      const f = typerAt(phrases, o, ms);
      return { text: f.text, caret: f.busy ? shows : on(idle(ms)), last: 1 };
    },
  };
}
