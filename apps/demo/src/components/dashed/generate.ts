import type { ScrollDrawOptions } from 'svg-scroll-draw';
import { DRAWABLE, DRAWABLE_SELECTOR, EASINGS, fmt, round, serialize, type Easing, type Tree } from '@/components/linedraw/generate';
import { cdnModule, htmlFile, withSource } from '@/lib/tool-export';

/**
 * The dashed line generator's output, written from data.
 *
 * The usual line drawing uses the stroke's dash to draw it (one dash as long
 * as the line, pushed back), so a dashed line turns solid. Here the dashed
 * line is left alone and drawn through a mask: the mask holds a solid copy of
 * the line, the "pen", and only that copy is drawn.
 *
 * - One mask per shape, so a line that has drawn never uncovers one that has not.
 * - Every mask is maskUnits="userSpaceOnUse" with its region written out. The
 *   default region is a share of the shape's bounding box, which has no height
 *   for a horizontal line and no width for a vertical one: nothing shows.
 * - The pen is a little wider than the line and has its caps, so a round dot
 *   at either end is not cut in half.
 * - pathLength on the dashed line, where it is used, scales the dashes a
 *   little so that it ends on a whole one (or closes on a whole gap).
 * - pathLength="1" on the pen, and a dash of 1 2, are the line drawing
 *   generator's (components/linedraw/generate.ts), which has the reasons.
 *
 * No DOM here except measure(), which the tool calls in the browser.
 */

export const SLUG = 'svg-dashed-line-animation';
const NAME = 'dashed-line';

export const MOTIONS = [
  ['draw', 'draw'],
  ['flow', 'flow'],
  ['both', 'both'],
] as const;
export type Motion = (typeof MOTIONS)[number][0];
export const TRIGGERS = [
  ['load', 'on load'],
  ['loop', 'in a loop'],
  ['scroll', 'on scroll'],
] as const;
export type Trigger = (typeof TRIGGERS)[number][0];
export const LOOKS = [
  ['dashes', 'dashes'],
  ['rounded', 'rounded'],
  ['dots', 'dots'],
] as const;
export type Look = (typeof LOOKS)[number][0];
export const STROKES = [
  ['keep', 'keep'],
  ['current', 'currentColor'],
  ['custom', 'colour'],
] as const;
export type StrokeMode = (typeof STROKES)[number][0];
export { EASINGS, type Easing };

export type Settings = {
  motion: Motion;
  trigger: Trigger;
  look: Look;
  /** What you see of a dash and of the space after it, in the SVG's own units: round caps are inside the dash. */
  dash: number;
  gap: number;
  /** A stroke width for every line, or null to keep each its own. */
  width: number | null;
  stroke: StrokeMode;
  color: string;
  /** Seconds the whole drawing takes. */
  duration: number;
  easing: Easing;
  /** Seconds the drawn line stays before a loop starts again. */
  hold: number;
  /** Dashes that pass a point in a second, when they flow. */
  speed: number;
  /** Draw from the end, and flow towards the start. */
  backward: boolean;
  /** Several lines: one after another, or all at once. */
  together: boolean;
  /** Stretch the dashes a little so every line ends on a whole one. */
  fit: boolean;
};

export const DEFAULTS: Settings = {
  motion: 'draw',
  trigger: 'load',
  look: 'dashes',
  dash: 12,
  gap: 9,
  width: null,
  stroke: 'keep',
  color: '#e0533d',
  duration: 2.5,
  easing: 'ease-in-out',
  hold: 1,
  speed: 1.5,
  backward: false,
  together: false,
  fit: true,
};

/** On scroll: starts with the drawing's top this far down the window, and is drawn at the second. */
export const SCROLL_START = 85;
export const SCROLL_END = 40;
/** How many dashes go past over one pass of the scroll, for each dash per second. */
const SCROLL_FLOW = 8;

export type Box = { x: number; y: number; w: number; h: number };

/** What the tool measured of one shape in the browser. */
export type Measured = {
  /** getTotalLength(), in the shape's own units. */
  length: number;
  stroked: boolean;
  filled: boolean;
  /** Computed stroke width, in the shape's own units. */
  width: number;
  /** Its outline ends where it starts. */
  closed: boolean;
  /** Pieces in a path's data: one per M. */
  pieces: number;
  /** The longest piece. A dash starts again on each, so they draw together and this one takes the longest. */
  longest: number;
  /** Its bounding box (no stroke) in its parent's units, its own transform included. */
  box: Box;
  /** The most its own transform scales it by, for the stroke's reach. */
  scale: number;
};

export type Drawing = {
  shapes: Measured[];
  /** A viewBox, when the SVG had none. */
  viewBox: string | null;
  /** The larger side of the viewBox. */
  size: number;
  /** The stroke width given to a drawing with no strokes at all, or null. */
  restroked: number | null;
};

/** The longest piece of a path's data. Pieces after the first that start with a relative m are not told apart. */
function longestPiece(d: string, length: number): number {
  const pieces = d.match(/M[^M]*/g) ?? [];
  if (pieces.length < 2 || !length) return length;
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  return Math.max(...pieces.map((p) => {
    probe.setAttribute('d', p);
    return probe.getTotalLength();
  })) || length;
}

const PAINT = ['fill', 'stroke', 'stroke-width', 'stroke-opacity', 'fill-opacity'];

/**
 * Measure a sanitised drawing, which must be in the document. A drawing with
 * no stroke anywhere (a bare path, an icon of fills) is given one, and its
 * fills are dropped: there is no line to dash otherwise.
 */
export function measure(svg: SVGSVGElement): Drawing {
  const els = Array.from(svg.querySelectorAll<SVGGeometryElement>(DRAWABLE_SELECTOR));
  const stroked = (el: Element) => {
    const cs = getComputedStyle(el);
    return cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0 && cs.strokeOpacity !== '0';
  };
  let viewBox: string | null = null;
  let size = 0;
  const vb = svg.getAttribute('viewBox');
  if (vb) {
    const [, , w, h] = vb.split(/[\s,]+/).map(Number);
    size = Math.max(w || 0, h || 0);
  } else {
    const b = svg.getBBox();
    const pad = Math.max(b.width, b.height) * 0.06 + 2;
    viewBox = [b.x - pad, b.y - pad, b.width + pad * 2, b.height + pad * 2].map((n) => fmt(n, 2)).join(' ');
    size = Math.max(b.width, b.height) + pad * 2;
  }
  size = size || 100;
  const restroked = els.some(stroked) ? null : round(size / 120, 2);
  if (restroked !== null) {
    svg.querySelectorAll('*').forEach((el) => PAINT.forEach((a) => el.removeAttribute(a)));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', String(restroked));
    svg.removeAttribute('stroke-opacity');
  }
  const shapes = els.map((el): Measured => {
    const cs = getComputedStyle(el);
    const d = el.localName === 'path' ? el.getAttribute('d') ?? '' : '';
    let length = 0;
    let box: Box = { x: 0, y: 0, w: 0, h: 0 };
    let scale = 1;
    try {
      length = el.getTotalLength();
      const m = el.transform.baseVal.consolidate()?.matrix ?? null;
      const b = el.getBBox();
      const xs = [b.x, b.x + b.width].flatMap((x) => [b.y, b.y + b.height].map((y) => (m ? m.a * x + m.c * y + m.e : x)));
      const ys = [b.x, b.x + b.width].flatMap((x) => [b.y, b.y + b.height].map((y) => (m ? m.b * x + m.d * y + m.f : y)));
      const x = Math.min(...xs);
      const y = Math.min(...ys);
      box = { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
      if (m) scale = Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d));
    } catch { /* a shape with no geometry: length 0 */ }
    return {
      length,
      longest: longestPiece(d, length),
      stroked: stroked(el),
      filled: el.localName !== 'line' && cs.fill !== 'none' && cs.fillOpacity !== '0',
      width: parseFloat(cs.strokeWidth) || 1,
      closed: ['rect', 'circle', 'ellipse', 'polygon'].includes(el.localName) || /z\s*$/i.test(d),
      pieces: el.localName === 'path' ? (d.match(/m/gi) ?? []).length : 1,
      box,
      scale,
    };
  });
  return { shapes, viewBox, size, restroked };
}

/**
 * The lines that start out solid: anything under a third of the longest, so
 * an arrowhead or a pin at the end of a route is not cut into dashes.
 */
export function solidByDefault(shapes: readonly Measured[]): number[] {
  const longest = Math.max(0, ...shapes.map((s) => s.length));
  return shapes.flatMap((s, i) => (s.stroked && s.length < longest / 3 ? [i] : []));
}

// ── The dash ────────────────────────────────────────────────────────────────

export type Dash = {
  on: number;
  off: number;
  /** One dash and one gap: how far a flowing line moves before it looks the same again. */
  step: number;
  /** The line's length in dash units, or null to leave the dashes as set. */
  pathLength: number | null;
};

export function dashOf(m: Measured, s: Settings): Dash {
  const w = s.width ?? m.width;
  // A round cap adds half a stroke width to each end of a dash. It is taken
  // off here, so the dash and the gap you see are the ones you asked for.
  const on = s.look === 'dots' ? 0 : s.look === 'rounded' ? round(Math.max(0, s.dash - w)) : s.dash;
  const off = round(s.look === 'dashes' ? s.gap : s.gap + (s.look === 'dots' ? w : Math.min(w, s.dash)));
  const step = round(on + off);
  let pathLength: number | null = null;
  // Each piece of a path starts the dash again, so only a path of one piece can be fitted.
  if (s.fit && m.pieces === 1 && m.length > 0) {
    const n = Math.max(1, Math.round((m.length + (m.closed ? 0 : off)) / step));
    // The hair at the end of an open line keeps a dot that would land exactly on it.
    const total = m.closed ? n * step : n * step - off + step / 1000;
    if (total / m.length > 0.7 && total / m.length < 1.4) pathLength = round(total);
  }
  return { on, off, step, pathLength };
}

// ── When each line draws ────────────────────────────────────────────────────

/** A line's share of the drawing: where it starts and how much of it it takes, 0 to 1. */
export type Slot = { at: number; for: number };

/** One after another at one pen speed, so each gets time in proportion to its length; or all at once. */
export function plan(shapes: readonly Measured[], s: Settings): (Slot | null)[] {
  const lines = shapes.map((m) => (m.stroked && m.length > 0 ? m.longest : 0));
  const total = lines.reduce((a, b) => a + b, 0);
  let run = 0;
  return lines.map((len) => {
    if (!len) return null;
    if (s.together) return { at: 0, for: 1 };
    const at = round(run / total);
    run += len;
    return { at, for: round(run / total - at) };
  });
}

/** Whether the lines take turns, so each carries its own slot. */
const isStaged = (slots: readonly (Slot | null)[]) => slots.filter(Boolean).length > 1 && slots.some((x) => x !== null && x.at > 0);

// ── The CSS ─────────────────────────────────────────────────────────────────

const pct = (n: number) => `${fmt(n * 100, 2)}%`;
const indent = (lines: readonly string[]) => lines.map((l) => (l ? `  ${l}` : l));

/** `view` writes a share of the window's height; the tool's preview scrolls in a box instead. */
type View = (percent: number) => string;
const VH: View = (n) => `${fmt(n)}vh`;

function writeCss(id: string, slots: readonly (Slot | null)[], s: Settings, view: View, only: 'all' | 'flow' = 'all'): string {
  const draws = s.motion !== 'flow' && only === 'all';
  const flows = s.motion !== 'draw';
  const staged = isStaged(slots);
  const from = s.backward ? -1 : 1;
  const rules: string[] = [];
  const frames: string[] = [];

  if (draws && s.trigger === 'loop') {
    const period = s.duration + s.hold;
    const share = s.duration / period;
    rules.push(`.${id} .pen {`, '  stroke-dasharray: 1 2;', `  animation: ${staged ? '' : `${id}-draw `}${fmt(period)}s ${s.easing} infinite;`, '}');
    // Every line has its own keyframes over the whole loop, so they all clear together.
    const seen = staged ? slots : slots.slice(slots.findIndex(Boolean), slots.findIndex(Boolean) + 1);
    seen.forEach((slot, i) => {
      if (!slot) return;
      const a = pct(slot.at * share);
      const b = Math.min((slot.at + slot.for) * share, 0.9998);
      frames.push('',
        `@keyframes ${id}-draw${staged ? `-${i + 1}` : ''} {`,
        `  ${a === '0%' ? '0%' : `0%, ${a}`} { stroke-dashoffset: ${from}; }`,
        `  ${pct(b)} { stroke-dashoffset: 0; stroke-dasharray: 1 2; }`,
        `  ${pct(b + 0.0001)}, 100% { stroke-dashoffset: 0; stroke-dasharray: none; }`,
        '}');
    });
  } else if (draws) {
    const time = s.trigger === 'load';
    rules.push(`.${id} .pen {`, '  stroke-dasharray: 1 2;');
    if (time) {
      rules.push(`  animation: ${id}-draw ${fmt(s.duration)}s ${s.easing} both;`);
      if (staged) {
        rules.push(
          `  animation-duration: calc(var(--for) * ${fmt(s.duration)}s);`,
          `  animation-delay: calc(var(--at) * ${fmt(s.duration)}s);`,
        );
      }
    } else {
      const start = view(100 - SCROLL_START);
      const end = view(100 - SCROLL_END);
      const span = view(SCROLL_START - SCROLL_END);
      rules.push(
        `  animation: ${id}-draw ${s.easing} both;`,
        `  animation-timeline: --${id};`,
        `  /* from the drawing's top ${SCROLL_START}% down the window to ${SCROLL_END}% */`,
        staged
          ? `  animation-range: cover calc(${start} + var(--at) * ${span}) cover calc(${start} + (var(--at) + var(--for)) * ${span});`
          : `  animation-range: cover ${start} cover ${end};`,
      );
    }
    rules.push('}');
    frames.push('',
      `@keyframes ${id}-draw {`,
      `  from { stroke-dashoffset: ${from}; }`,
      '  99.9% { stroke-dasharray: 1 2; }',
      '  to { stroke-dashoffset: 0; stroke-dasharray: none; }',
      '}');
  }

  const scrolls = s.trigger === 'scroll' && only === 'all';
  const flowRules: string[] = [];
  if (flows) {
    const byScroll = scrolls && s.motion === 'flow';
    flowRules.push(`.${id} .dashes {`);
    if (byScroll) flowRules.push(`  animation: ${id}-flow linear both;`, `  animation-timeline: --${id};`);
    else flowRules.push(`  animation: ${id}-flow ${fmt(1 / s.speed)}s linear infinite;`);
    flowRules.push('}');
    const n = Math.max(1, Math.round(s.speed * SCROLL_FLOW));
    frames.push('',
      `@keyframes ${id}-flow {`,
      `  to { stroke-dashoffset: ${byScroll ? `calc(var(--step) * ${n})` : 'var(--step)'}; }`,
      '}');
    if (byScroll) rules.push(...flowRules);
  }

  const motion = '@media (prefers-reduced-motion: no-preference) {';
  const out: string[] = [];
  if (scrolls) {
    out.push(
      "/* Without scroll timelines, or with reduced motion: the whole dashed line, still. */",
      '@supports (animation-timeline: view()) {',
      `  ${motion}`,
      `    .${id} { view-timeline: --${id} block; }`,
      ...indent(indent(rules)),
      '  }',
      '}',
    );
    if (flows && s.motion === 'both') out.push(motion, ...indent(flowRules), '}');
  } else {
    out.push('/* With reduced motion: the whole dashed line, still. */', motion, ...indent([...rules, ...flowRules]), '}');
  }
  return [...out, ...frames].join('\n');
}

// ── The markup ──────────────────────────────────────────────────────────────

/** What a pen takes from its line: the geometry and how its corners join. */
const GEOMETRY = new Set([
  'd', 'points', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r',
  'transform', 'stroke-linejoin', 'stroke-miterlimit',
]);

type Attrs = [string, string][];

function set(attrs: Attrs, name: string, value: string): Attrs {
  const i = attrs.findIndex(([n]) => n === name);
  if (i < 0) return [...attrs, [name, value]];
  return attrs.map((a, k) => (k === i ? [name, value] : a));
}

type Ctx = {
  id: string;
  s: Settings;
  drawing: Drawing;
  solid: ReadonlySet<number>;
  slots: (Slot | null)[];
  /** The library draws the pens: it measures them itself, so no pathLength and no timing on them. */
  library: boolean;
};

function node(tag: string, attrs: Attrs, children: Tree[] = []): Tree {
  return { tag, attrs, children };
}

/** One shape, as the elements that take its place. */
function shape(src: Tree, i: number, ctx: Ctx): Tree[] {
  const { s, id, drawing } = ctx;
  const m = drawing.shapes[i];
  let attrs = src.attrs.filter(([n]) => n !== 'vector-effect' && !(drawing.restroked !== null && PAINT.includes(n)));
  if (!m.stroked || !m.length) return [node(src.tag, attrs)];

  const out: Tree[] = [];
  // A fill stays as it is, under the line: the mask is for the stroke alone.
  if (m.filled) {
    out.push(node(src.tag, set(attrs, 'stroke', 'none')));
    attrs = set(attrs, 'fill', 'none');
  }
  if (s.stroke === 'current') attrs = set(attrs, 'stroke', 'currentColor');
  if (s.stroke === 'custom' && /^#[0-9a-f]{6}$/i.test(s.color)) attrs = set(attrs, 'stroke', s.color.toLowerCase());
  if (s.width !== null) attrs = set(attrs, 'stroke-width', fmt(s.width));

  const draws = s.motion !== 'flow';
  const slot = ctx.slots[i];
  const pen = (to: Attrs): Attrs => {
    let a = set(to, 'class', 'pen');
    if (ctx.library) return a;
    // As long as the longest piece is 1: each piece is dashed on its own.
    a = set(a, 'pathLength', fmt(m.length / m.longest));
    if (!slot || !isStaged(ctx.slots)) return a;
    return set(a, 'style', s.trigger === 'loop' ? `animation-name:${id}-draw-${i + 1}` : `--at:${slot.at};--for:${slot.for}`);
  };

  if (ctx.solid.has(i)) {
    out.push(node(src.tag, draws ? pen(attrs) : attrs));
    return out;
  }

  const dash = dashOf(m, s);
  const cap = s.look === 'dashes' ? 'butt' : 'round';
  let dashed = set(set(attrs, 'stroke-linecap', cap), 'stroke-dasharray', `${fmt(dash.on)} ${fmt(dash.off)}`);
  if (dash.pathLength !== null) dashed = set(dashed, 'pathLength', fmt(dash.pathLength));
  if (s.motion !== 'draw') {
    dashed = set(dashed, 'class', 'dashes');
    dashed = set(dashed, 'style', `--step:${s.backward ? '' : '-'}${fmt(dash.step)}px`);
  }
  if (!draws) {
    out.push(node(src.tag, dashed));
    return out;
  }

  const w = (s.width ?? m.width) * 1.2;
  // Half the pen's width, and room for a mitred corner's point (4 times that at most).
  const pad = w * 2 * m.scale;
  const { x, y, w: bw, h: bh } = m.box;
  const maskId = `${id}-${i + 1}`;
  const solidCopy: Attrs = [
    ...attrs.filter(([n]) => GEOMETRY.has(n)),
    ['fill', 'none'],
    ['stroke', '#fff'],
    ['stroke-opacity', '1'],
    ['stroke-width', fmt(w)],
    ['stroke-linecap', cap],
  ];
  out.push(
    node('mask', [
      ['id', maskId],
      ['maskUnits', 'userSpaceOnUse'],
      ['x', fmt(x - pad, 2)], ['y', fmt(y - pad, 2)],
      ['width', fmt(bw + pad * 2, 2)], ['height', fmt(bh + pad * 2, 2)],
    ], [node(src.tag, pen(solidCopy))]),
    // The mask goes on a group: on the line itself, its own transform would move the region too.
    node('g', [['mask', `url(#${maskId})`]], [node(src.tag, dashed)]),
  );
  return out;
}

function build(src: Tree, ctx: Ctx): Tree {
  let k = 0;
  const { drawing } = ctx;
  const walk = (n: Tree, root: boolean): Tree[] => {
    if ((DRAWABLE as readonly string[]).includes(n.tag)) return shape(n, k++, ctx);
    let attrs = drawing.restroked === null ? n.attrs.slice() : n.attrs.filter(([a]) => !PAINT.includes(a));
    if (root) {
      if (drawing.viewBox && !attrs.some(([a]) => a === 'viewBox')) attrs.unshift(['viewBox', drawing.viewBox]);
      if (drawing.restroked !== null) {
        attrs.push(['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', fmt(drawing.restroked)]);
      }
      attrs = set(attrs, 'class', ctx.id);
    }
    return [node(n.tag, attrs, n.children.flatMap((c) => walk(c, false)))];
  };
  return walk(src, true)[0];
}

/** Five letters and digits that change with the drawing and every setting, so two of these can share a page. */
export function hash(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36).padStart(5, '0').slice(-5);
}

// ── The library version ─────────────────────────────────────────────────────

/** The library's named easing for each CSS keyword (its ease-in and ease-out are quadratics). */
const LIB_EASING: Record<Easing, ScrollDrawOptions['easing'] | null> = {
  linear: null, ease: 'ease-out', 'ease-in': 'ease-in', 'ease-out': 'ease-out', 'ease-in-out': 'ease-in-out',
};

export type LibraryVersion = {
  /** <style> when the dashes also flow, then the <svg>. */
  html: string;
  js: string;
  call: string;
  options: ScrollDrawOptions;
  tree: Tree;
};

function library(src: Tree, base: Omit<Ctx, 'library' | 'id'>, id: string): LibraryVersion {
  const { s, slots } = base;
  const tree = build(src, { ...base, id, library: true });
  const n = slots.filter(Boolean).length;
  const options: ScrollDrawOptions = { selector: '.pen' };
  const lines = ["  selector: '.pen', // the solid copies in the masks: the dashes are never touched"];
  const easing = LIB_EASING[s.easing];
  if (easing) {
    options.easing = easing;
    lines.push(`  easing: '${easing}',`);
  }
  const inTurn = n > 1 && !s.together;
  if (inTurn) {
    options.stagger = 1;
    lines.push('  stagger: 1, // one after another, each with the same stretch of scroll');
  }
  // scrollDraw gives each line the whole trigger window, so with n in turn it is cut to 1/n.
  const end = fmt(SCROLL_START - (SCROLL_START - SCROLL_END) / (inTurn ? n : 1), 1);
  options.trigger = { start: `top ${SCROLL_START}%`, end: `top ${end}%` };
  lines.push(`  trigger: { start: 'top ${SCROLL_START}%', end: 'top ${end}%' },`);
  const call = [
    ...(s.backward ? ['// Drawn from the start: scrollDraw has no option to draw from the end.'] : []),
    ...(base.drawing.shapes.some((m) => m.stroked && m.pieces > 1)
      ? ['// A path of several pieces draws them together and is done early: split it to even that out.'] : []),
    `scrollDraw('.${id}', {`,
    ...lines,
    '});',
  ].join('\n');
  const css = s.motion === 'both' ? `<style>\n${indent(writeCss(id, slots, s, VH, 'flow').split('\n')).join('\n')}\n</style>\n` : '';
  return {
    html: css + serialize(tree),
    js: withSource(`import { scrollDraw } from 'svg-scroll-draw';\n\n${call}`, SLUG, 'js'),
    call,
    options,
    tree,
  };
}

// ── Everything the tool hands out ───────────────────────────────────────────

export type Output = {
  id: string;
  /** <style> and <svg>, to paste into a page. */
  html: string;
  /** One .svg file with the style inside, or null on scroll: an image has no page to scroll. */
  file: string | null;
  /** The scroll version on scrollDraw, or null when nothing draws on scroll. */
  library: LibraryVersion | null;
  /** The SVG with its style inside, for the preview. */
  preview: Tree;
  /** `html` without the source line, for htmlPage(). */
  raw: string;
  /** How many lines are drawn or dashed. */
  count: number;
};

/** A flowing line has no start to repeat from, so on load and in a loop are the same thing. */
export function normalise(s: Settings): Settings {
  return s.motion === 'flow' && s.trigger === 'loop' ? { ...s, trigger: 'load' } : s;
}

export function buildOutput(
  src: Tree, drawing: Drawing, solid: Iterable<number>, settings: Settings, previewView: View = VH,
): Output {
  const s = normalise(settings);
  const solidSet = new Set(solid);
  const slots = plan(drawing.shapes, s);
  const id = `${NAME}-${hash(JSON.stringify([src, drawing, [...solidSet].sort(), s]))}`;
  const base = { s, drawing, solid: solidSet, slots };
  const tree = build(src, { ...base, id, library: false });
  const css = writeCss(id, slots, s, VH);
  const withStyle = (t: Tree, text: string): Tree => ({ ...t, children: [{ tag: 'style', attrs: [], children: [], text }, ...t.children] });
  const raw = `<style>\n${indent(css.split('\n')).join('\n')}\n</style>\n${serialize(tree)}`;
  const file = withStyle({ ...tree, attrs: [['xmlns', 'http://www.w3.org/2000/svg'], ...tree.attrs] }, css);
  return {
    id,
    html: withSource(raw, SLUG, 'html'),
    file: s.trigger === 'scroll' ? null : withSource(serialize(file), SLUG, 'svg'),
    library: s.trigger === 'scroll' && s.motion !== 'flow' ? library(src, base, `${id}-js`) : null,
    preview: withStyle(tree, writeCss(id, slots, s, previewView)),
    raw,
    count: slots.filter(Boolean).length,
  };
}

const PAGE_CSS = `:root { color-scheme: light dark; }
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; }
svg { display: block; width: min(100%, 640px); height: auto; max-height: 60vh; margin: 0 auto; }
p { margin: 0; padding: 0 16px; text-align: center; opacity: 0.7; }
.space { display: grid; place-items: center; min-height: 100vh; }`;

const pad = (text: string, n: number) => text.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n');

/** A complete page for the current settings; on scroll, the CSS version and then scrollDraw's. */
export function htmlPage(out: Output, version: string): string {
  const lib = out.library;
  if (out.file) {
    return htmlFile({ slug: SLUG, title: 'Dashed SVG line', css: PAGE_CSS, body: `<div class="space">\n${pad(out.raw, 2)}\n</div>` });
  }
  return htmlFile({
    slug: SLUG,
    title: 'Dashed SVG line on scroll',
    css: PAGE_CSS,
    body: [
      '<p class="space">Scroll down: the CSS version.</p>',
      out.raw,
      ...(lib ? ['<p class="space">Next: the same line, drawn by scrollDraw.</p>', lib.html] : []),
      '<div class="space"></div>',
    ].join('\n'),
    script: lib ? `import { scrollDraw } from '${cdnModule(version)}';\n\n${lib.call}` : undefined,
  });
}
