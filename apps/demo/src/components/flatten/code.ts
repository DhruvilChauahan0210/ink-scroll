import { cdnModule, htmlFile } from '@/lib/tool-export';
import { DEFAULT_SELECTOR, GEOMETRY, markup, staggerFor, writeDrawings } from '../shape2path/code';
import type { Flattened } from './flatten-svg';
import { rounder } from './flatten-path';

/**
 * The flattener's code, apart from the component: its summary, the JavaScript
 * tab and the page under the code. React-free, so scripts/test-tools.mjs can
 * build the page the tool hands out and run it.
 */

export const SLUG = 'svg-flatten-transforms';
export const RUN_TITLE = 'Flattened SVG on scroll';

type Ok = Extract<Flattened, { ok: true }>;

export function summary(r: Ok): string {
  if (!r.before) return 'No transforms in it: nothing to flatten.';
  const n = (c: number) => `${c} ${c === 1 ? 'transform' : 'transforms'}`;
  return r.left ? `${n(r.before)} before · ${r.left} left, each with its reason below` : `${n(r.before)} before · 0 left`;
}

/** "0.0004", to two digits: the furthest rounding moved a point. */
export const shiftText = (shift: number) => (shift < 1e-9 ? '0' : String(rounder('exact')(Number(shift.toPrecision(2)))));

/** The drawing as the page and the JavaScript tab use it. */
export type Drawing = { svg: string; n: number; ellipse: boolean };

/** Reads a sanitised, flattened SVG that is in the document (it is measured), as lines to draw. */
export function drawingOf(svg: SVGSVGElement): Drawing {
  writeDrawings([svg], true);
  const ellipse = !!svg.querySelector('ellipse');
  return { svg: markup(svg, false), n: svg.querySelectorAll(ellipse ? GEOMETRY : DEFAULT_SELECTOR).length, ellipse };
}

function drawCall({ n, ellipse }: Drawing): string {
  const stagger = staggerFor(n);
  const opts = [ellipse ? `  selector: '${GEOMETRY}',` : '', stagger ? `  stagger: ${stagger},` : ''].filter(Boolean);
  return opts.length ? `scrollDraw('#drawing', {\n${opts.join('\n')}\n});` : `scrollDraw('#drawing');`;
}

export function jsCode(d: Drawing, version: string): string {
  return `// <div id="drawing"> + the flattened SVG + </div>

// Load this file with <script type="module">. With npm, import from 'svg-scroll-draw'.
import { scrollDraw } from '${cdnModule(version)}';

${drawCall(d)}`;
}

const RUN_CSS = `body {
  margin: 0;
  font: 16px/1.6 system-ui, sans-serif;
  color: #18181b;
  background: #fafafa;
}
.intro, .outro {
  display: grid;
  place-content: center;
  min-height: 100vh;
  padding: 0 24px;
  text-align: center;
}
.outro { min-height: 150vh; }
svg {
  display: block;
  width: min(100% - 48px, 560px);
  height: auto;
  max-height: 80vh;
  margin: 0 auto;
}`;

const indent = (s: string, n: number) => s.split('\n').map((l) => ' '.repeat(n) + l).join('\n');

/** The JavaScript tab as a page of its own. */
export function htmlPage(d: Drawing, version: string): string {
  return htmlFile({
    slug: SLUG,
    title: RUN_TITLE,
    css: RUN_CSS,
    body: [
      '<header class="intro">',
      `  <h1>${RUN_TITLE}</h1>`,
      '  <p>Scroll down: the flattened drawing draws as it passes through the window, and undraws as you scroll back up.</p>',
      '</header>',
      '<div id="drawing">',
      indent(d.svg, 2),
      '</div>',
      '<footer class="outro">',
      '  <p>That is scrollDraw’s default trigger: it starts as the drawing’s top comes into the bottom of the window and finishes as its bottom leaves the top.</p>',
      '</footer>',
    ].join('\n'),
    script: `import { scrollDraw } from '${cdnModule(version)}';\n\n${drawCall(d)}`,
  });
}
