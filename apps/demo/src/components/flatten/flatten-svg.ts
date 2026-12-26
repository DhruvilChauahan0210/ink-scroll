import { MAX_SVG_CHARS } from '@/lib/svg-sanitize';
import { parsePath, writeD, type Seg } from '../pathedit/path-data';
import { GEOMETRY_ATTRS, SHAPE_TAGS, type ShapeTag } from '../shape2path/convert';
import { Cascade, type Inherited } from './cascade';
import { flattenPath, flattenShape, roundSize, type Places } from './flatten-path';
import {
  IDENTITY, isIdentity, isSingular, isTranslation, isUpright, multiply, parseTransform, uniformScale, writeTransform, type Matrix,
} from './matrix';

/**
 * Writes every transform in a pasted SVG into the coordinates, in the browser.
 *
 * The text is parsed into an inert XML document (nothing in it runs or loads)
 * and never inserted into the page. The walk carries one matrix down from each
 * group to the shapes in it. A shape that can take the matrix gets new
 * coordinates and no transform. One that cannot keeps the matrix as its own
 * transform, so the picture is the same either way, and the result lists it
 * with the reason. Everything else in the file stays as pasted.
 *
 * Browser-only (DOMParser, CSSStyleSheet, XMLSerializer): call it after mount.
 */

export type Row = {
  i: number;
  /** "<rect> #id" */
  label: string;
  /** Its own transform as pasted, or '' when only a group around it had one. */
  was: string;
  status: 'written' | 'passed' | 'kept';
  /** written: what it became. kept: why. */
  note: string;
};

export type Options = { places: Places; keepShapes: boolean };

export type Flattened =
  | {
    ok: true;
    output: string;
    /** Shapes pasted on their own, without an <svg> around them. */
    fragment: boolean;
    rows: Row[];
    /** transform attributes before, and after. */
    before: number;
    left: number;
    /** The furthest rounding moved any point, in the units of the drawing it is in. */
    shift: number;
    warnings: string[];
    /** Whole <svg> documents for the previews. */
    source: string;
    svg: string;
  }
  | { ok: false; error: string };

const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';
const CONTAINERS = ['svg', 'g', 'a', 'switch'];
/** Drawn only where something refers to them, in that thing's coordinates. */
const BY_REFERENCE = ['defs', 'symbol', 'clipPath', 'mask', 'pattern', 'marker', 'linearGradient', 'radialGradient', 'filter'];
const OTHER_DRAWN = ['text', 'image', 'use', 'foreignObject'];
const DRAWN = [...CONTAINERS, ...OTHER_DRAWN, 'path', ...SHAPE_TAGS];
/** CSS that moves an element by itself, on top of or instead of the attribute. */
const MOVING = ['transform', 'translate', 'rotate', 'scale', 'offset-path', 'transform-origin', 'transform-box'];
const GEOMETRY = ['d', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2', 'points'];
const NONE = /^(none|normal|auto|initial)$/i;

const WHY: Record<string, string> = {
  text: 'Text: its letters come from a font, so they have no coordinates to change.',
  image: 'An image: its pixels cannot be turned or skewed by x and y.',
  use: 'A <use>: it draws a shape that is defined elsewhere, and may be drawn elsewhere too.',
  foreignObject: 'A <foreignObject>: HTML has no coordinates to change.',
};

export function flattenSvg(input: string, options: Options): Flattened {
  const read = readMarkup(input);
  if (!read.ok) return read;
  const { doc, fragment, text } = read;
  const root = doc.documentElement;
  const source = serialize(doc);
  const css = new Cascade(doc);
  const all = Array.from(doc.getElementsByTagName('*')).filter((el) => el.namespaceURI === SVG_NS);
  const byId = new Map<string, Element>();
  for (const el of all) if (el.id && !byId.has(el.id)) byId.set(el.id, el);
  const smil = animatedBySmil(all, byId);
  /** Drawn a second time by something else, which would not see the groups around it. */
  const reused = new Set<Element>();
  for (const el of all) {
    if (!['use', 'textPath', 'mpath', 'feImage'].includes(el.localName)) continue;
    const target = byId.get(hrefOf(el).slice(1));
    if (target) reused.add(target);
  }

  const rows: Row[] = [];
  let shift = 0;
  const label = (el: Element) => `<${el.localName}>${el.id ? ` #${el.id}` : ''}`;
  const add = (el: Element, status: Row['status'], note: string, was = el.getAttribute('transform') ?? '') =>
    rows.push({ i: rows.length + 1, label: label(el), was, status, note });

  /** Every property an animation on this element changes; null when it cannot be told. */
  const animated = (el: Element): Set<string> | null => {
    const byCss = css.animates(el);
    return byCss && new Set([...byCss, ...(smil.get(el) ?? [])]);
  };

  /** Why this element cannot be given a transform attribute, or its own cannot be touched. */
  const fixed = (el: Element): string | null => {
    if (el.localName === 'svg') return 'A nested <svg>, which not every browser lets carry a transform.';
    if (reused.has(el)) return 'Something else draws it too (a <use>, a text path), without the groups around it.';
    const moves = animated(el);
    if (!moves) return 'A CSS animation here is named by a variable, so what it moves is not known.';
    if (['motion', ...MOVING, 'offset-distance'].some((p) => moves.has(p))) return 'An animation moves it, starting from its transform.';
    for (const p of MOVING) {
      const o = css.own(el, p, p === 'transform-origin' || p === 'transform-box');
      // transform: none turns the attribute off, so it is no more 'nothing' than any other.
      if (o.unsure || (o.known && (p === 'transform' || !NONE.test(o.known.value)))) return `CSS sets its ${p}, which the attribute cannot stand in for.`;
    }
    if (parseTransform(el.getAttribute('transform') ?? '') === null) return 'Its transform cannot be read, so browsers ignore it.';
    return null;
  };

  const writeMatrix = (el: Element, m: Matrix) => {
    if (isIdentity(m)) el.removeAttribute('transform');
    else el.setAttribute('transform', writeTransform(m));
  };

  /** Leaves the element drawn by a transform: its own as pasted, or its own and its groups' in one. */
  const keep = (el: Element, carried: Matrix, total: Matrix, why: string) => {
    const was = el.getAttribute('transform') ?? '';
    if (!isIdentity(carried)) writeMatrix(el, total);
    add(el, 'kept', isIdentity(carried) ? why : `${why} It now carries its group’s transform itself.`, was);
  };

  /** Children a group kept its transform for: each gets a line saying why. */
  const blockers = new Set<Element>();

  const listInside = (el: Element, why: string) => {
    for (const child of [el, ...Array.from(el.getElementsByTagName('*'))]) {
      if (child.namespaceURI === SVG_NS && child.hasAttribute('transform')) add(child, 'kept', why);
    }
  };

  function walk(el: Element, carried: Matrix): void {
    if (el.namespaceURI !== SVG_NS) return;
    const tag = el.localName;
    if (BY_REFERENCE.includes(tag)) {
      listInside(el, `In <${tag}>: drawn only where it is used, in that place’s own coordinates.`);
      return;
    }
    if (!DRAWN.includes(tag)) return;
    const children = Array.from(el.children);
    const has = el.hasAttribute('transform');

    const stuck = fixed(el);
    if (stuck) {
      // Its parent kept any matrix for itself, so nothing is carried to here.
      if (has || blockers.has(el) || MOVING.slice(0, 5).some((p) => css.own(el, p, false).values.length)) add(el, 'kept', stuck);
      if (reused.has(el)) children.forEach((c) => listInside(c, stuck));
      else {
        if (CONTAINERS.includes(tag)) children.forEach((c) => walk(c, IDENTITY));
      }
      return;
    }
    const own = parseTransform(el.getAttribute('transform') ?? '')!;
    const total = multiply(carried, own);

    if (CONTAINERS.includes(tag)) {
      const why = isIdentity(total) ? null : groupReason(el, children, total);
      if (why) {
        keep(el, carried, total, why);
        children.forEach((c) => walk(c, IDENTITY));
        return;
      }
      if (has) add(el, 'passed', children.length ? 'Passed on to what is in it.' : 'Empty, so removed.');
      el.removeAttribute('transform');
      children.forEach((c) => walk(c, total));
      return;
    }
    if (isIdentity(total)) {
      if (has) {
        add(el, 'written', 'It moved nothing, or undid its group’s, so it was removed.');
        el.removeAttribute('transform');
      }
      return;
    }
    if (OTHER_DRAWN.includes(tag)) {
      keep(el, carried, total, WHY[tag]);
      return;
    }
    const why = shapeReason(el, total) ?? bake(el, total);
    if (why) keep(el, carried, total, why);
  }

  /** Why a group has to keep its transform. */
  function groupReason(el: Element, children: Element[], m: Matrix): string | null {
    if (isSingular(m)) return 'Its scale is 0, so nothing in it is drawn.';
    const effect = effectOn(el);
    if (effect) return effect;
    const stuck = children.filter((c) => c.namespaceURI === SVG_NS && DRAWN.includes(c.localName) && fixed(c));
    stuck.forEach((c) => blockers.add(c));
    if (stuck.length) return `${label(stuck[0])} in it cannot take the transform over: see its own line.`;
    if (css.selectors.length || source.includes('mix-blend-mode')) {
      const blends = Array.from(el.getElementsByTagName('*')).some((c) => css.own(c, 'mix-blend-mode').values.some((v) => !NONE.test(v)));
      if (blends) return 'Something in it has a mix-blend-mode, which blends only as far as a group with a transform.';
    }
    return null;
  }

  /** A clip, mask or filter is sized in the element's own coordinates, which the transform sets. */
  function effectOn(el: Element): string | null {
    for (const [p, name] of [['clip-path', 'clip path'], ['mask', 'mask'], ['mask-image', 'mask'], ['filter', 'filter']]) {
      if (css.own(el, p).values.some((v) => !NONE.test(v))) return `Has a ${name}, which is measured in its own coordinates and would not move with it.`;
    }
    return null;
  }

  function shapeReason(el: Element, m: Matrix): string | null {
    if (isSingular(m)) return 'Its scale is 0, so it draws nothing.';
    const effect = effectOn(el);
    if (effect) return effect;
    const moves = animated(el)!;
    const size = GEOMETRY.find((p) => moves.has(p));
    if (size) return `An animation changes its ${size}, in the coordinates it has now.`;
    const sized = GEOMETRY.find((p) => css.own(el, p, false).values.length);
    if (sized) return `CSS sets its ${sized}, which would override new coordinates.`;
    return paintReason(css.inherited(el, 'fill'), 'fill', m);
  }

  /** Why a gradient or a pattern would not follow the shape to its new coordinates. */
  function paintReason(paint: Inherited, name: string, m: Matrix): string | null {
    for (const value of paint.values) {
      if (/var\(/.test(value) && /--[\w-]+\s*:[^;}]*url\(/.test(source)) return `Its ${name} may be a gradient, set through a CSS variable.`;
      const ref = /url\(\s*["']?([^"')]*)["']?\s*\)/.exec(value)?.[1];
      if (!ref) continue;
      if (!ref.startsWith('#')) return `Its ${name} comes from another file.`;
      const server = byId.get(ref.slice(1));
      if (!server) continue;
      if (server.localName === 'pattern') return `Its ${name} is a pattern, whose tiles are drawn in its own coordinates.`;
      if (attrThroughHref(server, 'gradientUnits') === 'userSpaceOnUse') {
        return `Its ${name} is a gradient placed in its own coordinates (userSpaceOnUse).`;
      }
      if (!isUpright(m)) return `Its ${name} is a gradient fitted to its box, which does not turn, mirror or skew with it.`;
    }
    return null;
  }

  function attrThroughHref(el: Element, name: string): string | null {
    const seen = new Set<Element>();
    for (let n: Element | undefined = el; n && !seen.has(n); n = byId.get(hrefOf(n).slice(1))) {
      if (n.hasAttribute(name)) return n.getAttribute(name);
      seen.add(n);
    }
    return null;
  }

  /** Writes the matrix into a path or a shape. Returns why not, when it cannot. */
  function bake(el: Element, m: Matrix): string | null {
    const tag = el.localName as ShapeTag | 'path';
    const s = uniformScale(m);
    const dash = css.inherited(el, 'stroke-dasharray');
    const changing = strokeAnimations(el);
    const dashed = changing.has('stroke-dasharray') || changing.has('stroke-dashoffset') || dash.unsure || (!!dash.known && !NONE.test(dash.known.value));

    // ── The stroke ──
    const sizes: { prop: string; value: string; at: Inherited }[] = [];
    const stroke = css.inherited(el, 'stroke');
    const width = css.inherited(el, 'stroke-width');
    const stroked = (changing.has('stroke') || stroke.values.some((v) => !/^(none|transparent)$/i.test(v)))
      && !(width.known && parseFloat(width.known.value) === 0 && !changing.has('stroke-width'));
    if (stroked) {
      const paint = paintReason(stroke, 'stroke', m);
      if (paint) return paint;
      const effect = css.own(el, 'vector-effect');
      const screen = effect.known?.value === 'non-scaling-stroke';
      if (effect.unsure || (effect.known && !screen && !NONE.test(effect.known.value))) return 'Its vector-effect ties it to the transform.';
      if (screen) {
        // Drawn in screen units after every transform, so the same width is still right.
        if (dashed && el.hasAttribute('pathLength')) return 'Its dashes mix pathLength with a non-scaling stroke, which browsers measure differently.';
      } else if (s === null) {
        return 'Its stroke is stretched: the transform makes it thicker one way than the other, which one stroke-width cannot say.';
      } else if (s !== 1) {
        const moving = ['stroke-width', 'stroke-dasharray', 'stroke-dashoffset'].find((p) => changing.has(p));
        if (moving) return `An animation changes its ${moving}, which would need scaling too.`;
        const props = ['stroke-width', ...(dashed && !el.hasAttribute('pathLength') ? ['stroke-dasharray', 'stroke-dashoffset'] : [])];
        for (const prop of props) {
          const at = css.inherited(el, prop);
          if (at.unsure) return `Its ${prop} depends on a CSS condition or variable, so the scaled one is not known.`;
          if (at.own && at.known?.important) return `CSS sets its ${prop} with !important.`;
          // Dashes repeat, so their rounding adds up along the line: two more decimals.
          const digits = prop === 'stroke-width' || options.places === 'exact' ? options.places : options.places + 2;
          const value = scaled(at.known?.value ?? (prop === 'stroke-width' ? '1' : '0'), s, digits);
          if (value === null) return `Its ${prop} is not a plain number.`;
          if (at.known || prop === 'stroke-width') sizes.push({ prop, value, at });
        }
      }
    }

    // ── The geometry ──
    const marked = ['marker-start', 'marker-mid', 'marker-end'].some((p) => css.inherited(el, p).values.some((v) => !NONE.test(v)));
    const holdsMarkers = tag === 'path' || tag === 'line' || tag === 'polyline' || tag === 'polygon';
    if (marked && holdsMarkers && !isTranslation(m)) return 'Has markers, which are sized and turned by the transform.';

    let segs: Seg[] | null = null;
    let attrs: Record<string, string> = {};
    let moved: number;
    if (tag === 'path') {
      const d = parsePath(el.getAttribute('d') ?? '');
      if (d.error && (el.getAttribute('d') ?? '').trim()) return `Its path data has an error: ${d.error.message}`;
      const flat = flattenPath(d.segs, m, options.places);
      [segs, moved] = [flat.segs, flat.shift];
    } else {
      const flat = flattenShape(tag, (n) => el.getAttribute(n), m, options.places, options.keepShapes, dashed);
      if (!flat.ok) return flat.reason;
      moved = flat.shift;
      if (flat.as === 'shape') attrs = flat.attrs;
      else {
        segs = flat.segs;
        if (marked && !holdsMarkers) return `Has a marker, which browsers draw on a path but not on a <${tag}>.`;
        const type = new RegExp(`(^|[\\s>+~(])(${tag}|path)(?![\\w-])|-of-type`, 'i');
        const named = css.selectors.find((x) => type.test(x));
        if (named) return `It would have to become a <path>, and the CSS rule “${named}” goes by element name.`;
      }
    }

    // ── Write it ──
    const was = el.getAttribute('transform') ?? '';
    let to = el;
    const geometry: readonly string[] = tag === 'path' ? ['d'] : GEOMETRY_ATTRS[tag];
    if (segs && tag !== 'path') {
      to = doc.createElementNS(SVG_NS, el.prefix ? `${el.prefix}:path` : 'path');
      let placed = false;
      for (const a of Array.from(el.attributes)) {
        if (!geometry.includes(a.name)) to.setAttributeNS(a.namespaceURI, a.name, a.value);
        else if (!placed) {
          to.setAttribute('d', writeD(segs));
          placed = true;
        }
      }
      if (!placed) to.setAttribute('d', writeD(segs));
    } else if (segs) {
      if (segs.length) to.setAttribute('d', writeD(segs));
    } else {
      for (const name of geometry) if (!(name in attrs)) to.removeAttribute(name);
      for (const [name, value] of Object.entries(attrs)) to.setAttribute(name, value);
    }
    to.removeAttribute('transform');
    for (const { prop, value, at } of sizes) setSize(to, prop, value, at);
    shift = Math.max(shift, moved);
    add(el, 'written', `${segs && tag !== 'path' ? `Now a <path>. ` : ''}${sizes.map((x) => `${x.prop} ${x.value}.`).join(' ')}`.trim(), was);
    if (to !== el) {
      while (el.firstChild) to.appendChild(el.firstChild);
      el.replaceWith(to);
    }
    return null;
  }

  /** Stroke properties animated here or on a group it inherits them from. */
  function strokeAnimations(el: Element): Set<string> {
    const out = new Set<string>();
    for (let n: Element | null = el; n; n = n.parentElement) {
      const moves = animated(n) ?? new Set(['stroke', 'stroke-width', 'stroke-dasharray', 'stroke-dashoffset']);
      moves.forEach((p) => { if (p.startsWith('stroke')) out.add(p); });
    }
    return out;
  }

  const counted = () => Array.from(doc.getElementsByTagName('*')).filter((el) => el.namespaceURI === SVG_NS && el.hasAttribute('transform')).length;
  const before = counted();
  if (root.hasAttribute('transform')) add(root, 'kept', 'On the outer <svg>, where a page’s CSS box sets what it turns about.');
  Array.from(root.children).forEach((c) => walk(c, IDENTITY));

  const warnings: string[] = [];
  if (all.some((el) => el.localName === 'script')) {
    warnings.push('It has a <script>, which was not run. If that script reads or sets a transform, check it against the result.');
  }
  if (css.outside) warnings.push('It asks for a stylesheet from another address, which was not loaded. A rule there about these shapes is not taken into account.');
  const byAttr = css.selectors.find((s) => new RegExp(`\\[\\s*(transform|style|stroke[\\w-]*|${GEOMETRY.join('|')})\\s*[\\]~|^$*=]`, 'i').test(s));
  if (byAttr && rows.some((r) => r.status !== 'kept')) {
    warnings.push(`The CSS rule “${byAttr}” goes by an attribute that flattening changes, so it may no longer match.`);
  }

  const decl = /^<\?xml[^>]*\?>/.exec(text)?.[0];
  const result = serialize(doc);
  const out = fragment ? fragmentOf(root) : result;
  return { ok: true, output: decl && !fragment ? `${decl}\n${out}` : out, fragment, rows, before, left: counted(), shift, warnings, source, svg: result };
}

// ── Reading and writing the markup ──────────────────────────────────────────

type Read = { ok: true; doc: Document; fragment: boolean; text: string } | { ok: false; error: string };

function readMarkup(input: string): Read {
  const text = input.replace(/^\uFEFF/, '').trim();
  const fail = (error: string): Read => ({ ok: false, error });
  if (!text) return fail('Paste an SVG, or drop an .svg file on the box.');
  if (text.length > MAX_SVG_CHARS) return fail(`That is over ${MAX_SVG_CHARS.toLocaleString('en')} characters. Paste a smaller SVG.`);
  if (!text.includes('<')) {
    return fail('That is not SVG markup. Paste the whole <svg>…</svg>, or one or more elements such as <rect … transform="rotate(45)"/>.');
  }
  const parse = (s: string) => new DOMParser().parseFromString(s, 'image/svg+xml');
  const broken = (d: Document) => d.getElementsByTagName('parsererror')[0];
  // An <svg> copied out of an HTML page may leave its namespaces out.
  const names = `${/\sxmlns\s*=/.test(text) ? '' : ` xmlns="${SVG_NS}"`}${/xlink:/.test(text) && !/xmlns:xlink/.test(text) ? ` xmlns:xlink="${XLINK_NS}"` : ''}`;
  const start = text.replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^[>]*(\[[\s\S]*?\]\s*)?>/gi, '').trim();
  const whole = /^<(?:[\w-]+:)?svg[\s>/]/.test(start);
  const parsed = whole ? text.replace(/<svg(?=[\s>/])/, `<svg${names}`) : `<svg xmlns="${SVG_NS}"${/xlink:/.test(text) ? ` xmlns:xlink="${XLINK_NS}"` : ''}>${text}</svg>`;
  const doc = parse(parsed);
  const error = broken(doc);
  if (error) {
    const said = /error on line (\d+) at column (\d+):\s*([^\n]*)/.exec(error.textContent ?? '');
    // What was added in front of the error, on its line, is not in the paste.
    const [line, at] = [Number(said?.[1]), Number(said?.[2])];
    const added = whole ? /<svg(?=[\s>/])/.exec(text)?.index ?? 0 : 0;
    const own = line === text.slice(0, added).split('\n').length ? parsed.length - text.length - (whole ? 0 : '</svg>'.length) : 0;
    const column = Math.max(1, at - own);
    return fail(`That is not well-formed SVG, so nothing was changed.${said ? ` Line ${said[1]}, column ${column}: ${said[3].replace(/Below is a rendering.*/, '').replace(/\{[^}]*\}/g, '').trim().slice(0, 140)}.` : ' Look for a tag that is not closed, or a quote that is missing.'}`);
  }
  const root = doc.documentElement;
  if (root.localName !== 'svg' || root.namespaceURI !== SVG_NS) return fail('That is not an SVG. Paste the whole <svg>…</svg>.');
  if (!Array.from(doc.getElementsByTagName('*')).some((el) => el !== root && el.namespaceURI === SVG_NS && DRAWN.includes(el.localName))) {
    return fail('There is nothing drawn in that SVG: no paths, shapes, text or images.');
  }
  return { ok: true, doc, fragment: !whole, text };
}

const serialize = (doc: Document) => {
  const s = new XMLSerializer();
  return Array.from(doc.childNodes).map((n) => s.serializeToString(n)).join('\n');
};

/** The pasted elements without the <svg> the parser needed, or the namespaces written on each. */
function fragmentOf(root: Element): string {
  const s = new XMLSerializer();
  return Array.from(root.childNodes)
    .map((n) => s.serializeToString(n).replace(/ xmlns(:xlink)?="http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)"/g, ''))
    .join('');
}

const hrefOf = (el: Element) => (el.getAttribute('href') ?? el.getAttributeNS(XLINK_NS, 'href') ?? '').trim();

/** What each element's SMIL animations change: attribute names, plus 'transform' and 'motion'. */
function animatedBySmil(all: Element[], byId: Map<string, Element>): Map<Element, string[]> {
  const out = new Map<Element, string[]>();
  for (const a of all) {
    if (!['animate', 'set', 'animateTransform', 'animateMotion'].includes(a.localName)) continue;
    const href = hrefOf(a);
    const target = href ? byId.get(href.slice(1)) : a.parentElement;
    const name = a.localName === 'animateMotion' ? 'motion' : a.localName === 'animateTransform' ? 'transform' : a.getAttribute('attributeName');
    if (target && name) out.set(target, [...(out.get(target) ?? []), name]);
  }
  return out;
}

/** Each number in a width or a dash list times s, with its unit; null when it holds anything else. */
function scaled(value: string, s: number, places: 'exact' | number): string | null {
  const parts = value.trim().split(/[\s,]+/);
  const out = parts.map((p) => {
    const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)([a-z]*|%)$/i.exec(p);
    return m ? `${roundSize(Number(m[1]) * s, places)}${m[2]}` : null;
  });
  return out.includes(null) ? null : out.join(' ');
}

/** Sets a size where it wins: over CSS in style="…", otherwise as an attribute. */
function setSize(el: Element, prop: string, value: string, at: Inherited): void {
  if (!at.own || at.known?.from === 'attr') {
    el.setAttribute(prop, value);
    return;
  }
  const style = el.getAttribute('style') ?? '';
  const line = new RegExp(`(^|;)(\\s*)${prop}\\s*:[^;]*`, 'i');
  el.setAttribute('style', line.test(style) ? style.replace(line, `$1$2${prop}:${value}`) : `${style.trim().replace(/;?$/, style.trim() ? ';' : '')}${prop}:${value}`);
}
