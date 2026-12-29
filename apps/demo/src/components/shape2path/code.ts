import { cdnModule, escapeHtml, htmlFile, withSource, type ReactProject } from '@/lib/tool-export';
import { fmt } from './convert';
import type { Conversion, PathItem, Row } from './convert-svg';

/**
 * The shape to path converter's code, apart from the component: the preview
 * written out, the code tabs and the page under the code. Client-safe and
 * React-free, so scripts/test-tools.mjs can build the page the tool hands out
 * and run it.
 */

export const SLUG = 'svg-shape-to-path-converter';

/** scrollDraw's default `selector` (packages/svg-scroll-draw/src/core/engine.ts). */
export const DEFAULT_SELECTOR = 'path, polyline, line, polygon, rect, circle';
const WITH_ELLIPSE = `${DEFAULT_SELECTOR}, ellipse`;
export const GEOMETRY = WITH_ELLIPSE;

/**
 * A stagger that keeps the whole run under about twice one path's duration:
 * 0.1 for up to 11 paths, less for more (scrollDraw's own `stagger` option).
 */
export function staggerFor(n: number): number {
  return n > 1 ? Math.max(0.01, Math.min(0.1, Math.floor(100 / (n - 1)) / 100)) : 0;
}

/** How many elements scrollDraw will draw in the converted SVG, with the selector the code passes. */
export function drawPlan(ok: Extract<Conversion, { ok: true }> | null): { n: number; ellipse: boolean } {
  if (!ok) return { n: 0, ellipse: false };
  // An ellipse left as one (switched off, or kept) needs the selector to say ellipse.
  const ellipse = ok.rows.some((r) => r.tag === 'ellipse' && r.status !== 'converted');
  const n = ok.paths + ok.rows.filter((r) => r.status === 'converted' || r.tag !== 'ellipse' || ellipse).length;
  return { n, ellipse };
}

/**
 * Frame and restyle the two previews, which must be in the document
 * (getBBox and getComputedStyle need them laid out): with no viewBox both are
 * framed from the pasted drawing's bounds, and with `lineView` every shape
 * is drawn as a line. Returns the viewBox it framed them with, or null.
 */
export function writeDrawings(svgs: SVGSVGElement[], lineView: boolean): string | null {
  // No viewBox: frame both from the pasted drawing's bounds, so they line up.
  let framed: string | null = null;
  if (!svgs[0].getAttribute('viewBox')) {
    try {
      const b = svgs[0].getBBox();
      const pad = Math.max(b.width, b.height) * 0.06 + 2;
      framed = [b.x - pad, b.y - pad, b.width + pad * 2, b.height + pad * 2].map((n) => fmt(n, 2)).join(' ');
      svgs.forEach((s) => s.setAttribute('viewBox', framed as string));
    } catch { /* nothing drawable */ }
  }

  // Line view: every shape as a line, fills off, a stroke where there is none.
  // Not vector-effect: non-scaling-stroke, which measures dashes in screen
  // pixels while the dash length is in SVG units.
  if (lineView) {
    for (const svg of svgs) {
      const vb = svg.viewBox.baseVal;
      const width = fmt(Math.max(vb?.width || 0, vb?.height || 0, 1) / 180, 2);
      for (const el of Array.from(svg.querySelectorAll<SVGElement>(GEOMETRY))) {
        const cs = getComputedStyle(el);
        const stroked = cs.stroke !== 'none' && cs.strokeWidth !== '0px' && cs.strokeOpacity !== '0';
        el.setAttribute('fill', 'none');
        el.removeAttribute('vector-effect');
        if (!stroked) {
          el.setAttribute('stroke', 'currentColor');
          el.setAttribute('stroke-width', width);
        }
      }
    }
  }
  return framed;
}

// ── The written-out results ─────────────────────────────────────────────────

export function summary(rows: Row[], paths: number): string {
  const n = (s: Row['status']) => rows.filter((r) => r.status === s).length;
  const parts = [
    [n('converted'), 'converted to a path', 'converted to paths'],
    [n('kept'), 'left as it is', 'left as they are'],
    [n('off'), 'switched off', 'switched off'],
  ] as const;
  const out = parts.filter(([c]) => c > 0).map(([c, one, many]) => `${c} ${c === 1 ? `shape ${one}` : `shapes ${many}`}`);
  if (paths) out.push(`${paths} ${paths === 1 ? 'path' : 'paths'} kept as written`);
  return out.join(' · ');
}

/**
 * The Path data tab: every path in the converted SVG as its d alone, the ones
 * that were paths already too, then all of them joined into one.
 */
export function pathData(all: readonly PathItem[]): string {
  if (!all.length) return '// There is no path in the result.';
  const each = all.map((p, i) => `// ${i + 1} · ${p.tag === 'path' ? '<path>, as pasted' : `from <${p.tag}>`}${p.id ? ` (id="${p.id}")` : ''}\n${p.d}`);
  const moved = all.some((p) => p.moved)
    ? ['// Some paths have a transform, on them or around them, which d does not hold.\n// Flatten it first: https://svg-scroll-draw.vercel.app/svg-flatten-transforms']
    : [];
  const one = all.length > 1 ? [`// All ${all.length} as one path: one colour, one d\n${joined(all)}`] : [];
  return [...moved, ...each, ...one].join('\n\n');
}

/**
 * Several d values as one. A d may open with a relative m, which counts as
 * absolute only at the very start, so each is made absolute first; pairs after
 * a relative m are relative lines, and stay so.
 */
export function joined(all: readonly PathItem[]): string {
  const NUM = '[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][-+]?\\d+)?';
  const lead = new RegExp(`^m\\s*(${NUM})[\\s,]*(${NUM})\\s*,?\\s*(?=(.?))`);
  return all.map(({ d }) => d.replace(lead, (_, x: string, y: string, next: string) => `M ${x} ${y} ${/[-+.\d]/.test(next) ? 'l ' : ''}`)).join(' ');
}

/** The comment over the JavaScript tab's call, which the page under the code runs as written. */
function drawNote(ellipse: boolean, allPaths: boolean): string {
  return `// ${ellipse ? 'An <ellipse> is left, so the selector adds it.'
    : allPaths ? 'Every shape is a <path> now: the default selector finds them all.'
      : 'The default selector finds the paths and the shapes left as they are.'}`;
}

function drawCall(stagger: number, ellipse: boolean): string {
  const opts = [
    ellipse ? `  selector: '${WITH_ELLIPSE}',` : '',
    stagger ? `  stagger: ${stagger},` : '',
  ].filter(Boolean);
  return opts.length ? `scrollDraw('#drawing', {\n${opts.join('\n')}\n});` : `scrollDraw('#drawing');`;
}

export function jsCode(stagger: number, ellipse: boolean, allPaths: boolean, version: string): string {
  return `// <div id="drawing"> + the converted SVG + </div>

// Load this file with <script type="module">. With npm, import from 'svg-scroll-draw'.
import { scrollDraw } from '${cdnModule(version)}';

${drawNote(ellipse, allPaths)}
${drawCall(stagger, ellipse)}`;
}

/** The React tab's component around `svg`, JSX lines already indented to sit in it. */
function drawingComponent(stagger: number, ellipse: boolean, svg: string): string {
  const props = [ellipse ? ` selector="${WITH_ELLIPSE}"` : '', stagger ? ` stagger={${stagger}}` : ''].join('');
  return `export function Drawing() {
  return (
    <ScrollDraw${props}>
${svg}
    </ScrollDraw>
  );
}`;
}

/** The React tab: the drawing the After preview shows, as `markup(…, true)` wrote it. */
export function reactCode(svgJsx: string, stagger: number, ellipse: boolean): string {
  return `import { ScrollDraw } from 'svg-scroll-draw/react';

${drawingComponent(stagger, ellipse, indent(svgJsx, 6))}`;
}

/**
 * What the React code and the page under the code leave out of the pasted
 * drawing, as a sentence, or '' when nothing. Both are written from the
 * preview, which sanitizeSvg rebuilt from plain shapes; the SVG tab keeps
 * everything as pasted.
 */
export function leftOut(removed: Record<string, number>, svg: string): string {
  const names = Object.keys(removed);
  const paint = /(?:fill|stroke)\s*=\s*["']\s*url\(/i.test(svg);
  if (!names.length && !paint) return '';
  return [
    names.length ? `The React code and the page below leave out ${names.join(', ')}.` : '',
    paint ? 'In the React code and the page below, a gradient or pattern fill or stroke becomes currentColor.' : '',
    'The SVG tab keeps them all.',
  ].filter(Boolean).join(' ');
}

/**
 * An element written out one to a line, as markup or as JSX (React's
 * attribute names). Used on the After preview, which sanitizeSvg rebuilt from
 * drawing elements and plain values only; the class the preview adds is left
 * out.
 */
export function markup(el: Element, jsx: boolean, depth = 0): string {
  const pad = '  '.repeat(depth);
  const attrs = Array.from(el.attributes)
    .filter((a) => a.name !== 'class' && a.name !== 'style')
    .map((a) => ` ${jsx ? jsxName(a.name) : a.name}="${escapeHtml(a.value)}"`);
  const open = `${pad}<${el.localName}${attrs.join('')}`;
  const kids = Array.from(el.children);
  if (!kids.length) return `${open} />`;
  return [`${open}>`, ...kids.map((k) => markup(k, jsx, depth + 1)), `${pad}</${el.localName}>`].join('\n');
}

const indent = (s: string, n: number) => s.split('\n').map((l) => ' '.repeat(n) + l).join('\n');

// ── The page under the code ─────────────────────────────────────────────────

export const RUN_TITLE = 'Converted SVG on scroll';
const RUN_INTRO = 'Scroll down: the converted drawing draws as it passes through the window, and undraws as you scroll back up.';
const runOutro = (stagger: number) =>
  `That is scrollDraw’s default trigger: the drawing starts as its top comes into the bottom of the window and finishes as its bottom leaves the top${stagger ? ', each shape a little after the one before' : ''}.`;
/**
 * A screen above the drawing, so it starts undrawn, and more than a screen
 * below: the default trigger ends when the drawing's bottom leaves the top of
 * the window, and with a stagger the later shapes end after that.
 */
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

/** The JavaScript tab as a page, around the drawing the After preview shows. */
export function htmlPage(svg: string, stagger: number, ellipse: boolean, allPaths: boolean, version: string): string {
  return htmlFile({
    slug: SLUG,
    title: RUN_TITLE,
    css: RUN_CSS,
    body: [
      '<header class="intro">',
      `  <h1>${RUN_TITLE}</h1>`,
      `  <p>${RUN_INTRO}</p>`,
      '</header>',
      '<div id="drawing">',
      indent(svg, 2),
      '</div>',
      '<footer class="outro">',
      `  <p>${runOutro(stagger)}</p>`,
      '</footer>',
    ].join('\n'),
    script: [
      `import { scrollDraw } from '${cdnModule(version)}';`,
      '',
      drawNote(ellipse, allPaths),
      drawCall(stagger, ellipse),
    ].join('\n'),
  });
}

/** The React tab's component with the drawing in it, as a Vite project. */
export function reactProject(svgJsx: string, stagger: number, ellipse: boolean, version: string): Omit<ReactProject, 'title'> {
  const app = [
    "import { ScrollDraw } from 'svg-scroll-draw/react';",
    '',
    drawingComponent(stagger, ellipse, indent(svgJsx, 6)),
    '',
    'export default function App() {',
    '  return (',
    '    <main>',
    '      <header className="intro">',
    `        <h1>${RUN_TITLE}</h1>`,
    `        <p>${RUN_INTRO}</p>`,
    '      </header>',
    '      <Drawing />',
    '      <footer className="outro">',
    `        <p>${runOutro(stagger)}</p>`,
    '      </footer>',
    '    </main>',
    '  );',
    '}',
  ].join('\n');
  return { slug: SLUG, app, css: withSource(RUN_CSS, SLUG, 'css'), version };
}

/** An SVG attribute's name in JSX: class is className, the rest camelCase (data-* and aria-* stay). */
function jsxName(name: string): string {
  if (name === 'class') return 'className';
  if (/^(data|aria)-/.test(name)) return name;
  return name.replace(/[-:]([a-z])/g, (_, c: string) => c.toUpperCase());
}
