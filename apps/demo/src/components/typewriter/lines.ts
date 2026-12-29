import { escapeHtml, htmlFile, withSource } from '@/lib/tool-export';
import { MAX_PHRASES, SLUG, charCount, phrasesOf } from './model';

/**
 * A typewriter for several lines in CSS alone: each line is a block of its
 * own whose width grows from 0 to its letters, and waits for the letters
 * before it. One rule serves every line; the two numbers a line needs, its
 * letters (--n) and the letters before it (--at), are on the line itself.
 */

export const LINES_DEFAULT = {
  text: 'Three lines, typed in order.\nNo JavaScript anywhere.\nThe caret stays on the last.',
  speed: 70,
};
/** The wait between two lines, in letters. */
export const LINE_GAP = 5;

export const linesOf = (text: string): string[] => phrasesOf(text).slice(0, MAX_PHRASES);

export function linesTiming(lines: string[]): { n: number; at: number }[] {
  let at = 0;
  return lines.map((l) => {
    const n = charCount(l);
    const t = { n, at };
    at += n + LINE_GAP;
    return t;
  });
}

export function linesMarkup(lines: string[]): string {
  const t = linesTiming(lines);
  const spans = lines.map((l, i) => `  <span style="--n: ${t[i].n}; --at: ${t[i].at}">${escapeHtml(l)}</span>`);
  return withSource(
    ['<!-- --n: the letters in the line. --at: the letters before it, plus a short wait. -->', '<p class="typed-lines">', ...spans, '</p>'].join('\n'),
    SLUG, 'html',
  );
}

export function linesCss(lines: string[], speed: number, { scope = '', unit = 'vw', prefix = '' }: { scope?: string; unit?: string; prefix?: string } = {}): string {
  const longest = Math.max(...lines.map(charCount));
  const sel = `${scope}.typed-lines`;
  const css = `${sel} {
  --letter: ${speed}ms;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  /* Small enough for the longest line, ${longest} letters, to fit the screen. */
  font-size: min(1.75rem, ${+(145 / longest).toFixed(2)}${unit});
  line-height: 1.5;
  letter-spacing: 0;
}
${sel} span {
  display: block;
  box-sizing: content-box;
  width: 0;
  overflow: hidden;
  white-space: nowrap;
  border-right: 0.08em solid transparent;
  /* Type the line in --n steps, showing the caret only while it types. */
  animation:
    ${prefix}type calc(var(--n) * var(--letter)) steps(var(--n)) calc(var(--at) * var(--letter)) forwards,
    ${prefix}caret calc(var(--n) * var(--letter)) linear calc(var(--at) * var(--letter));
}
/* The last line keeps the caret, blinking. */
${sel} span:last-child {
  animation:
    ${prefix}type calc(var(--n) * var(--letter)) steps(var(--n)) calc(var(--at) * var(--letter)) forwards,
    ${prefix}caret calc(var(--n) * var(--letter)) linear calc(var(--at) * var(--letter)),
    ${prefix}blink 1s step-end calc((var(--at) + var(--n)) * var(--letter)) infinite;
}

@keyframes ${prefix}type {
  to { width: calc(var(--n) * 1ch); }
}
@keyframes ${prefix}caret {
  from, to { border-right-color: currentColor; }
}
@keyframes ${prefix}blink {
  from { border-right-color: currentColor; }
  50% { border-right-color: transparent; }
}

/* Less motion asked for: every line, still. */
@media (prefers-reduced-motion: reduce) {
  ${sel} span,
  ${sel} span:last-child {
    width: auto;
    animation: none;
  }
}`;
  return scope ? css : withSource(css, SLUG, 'css');
}

/** The page the browser test runs. */
export function linesHtml(text: string, speed: number): string {
  const lines = linesOf(text);
  return htmlFile({ slug: SLUG, title: 'Typewriter, several lines', css: linesCss(lines, speed), body: linesMarkup(lines) });
}
