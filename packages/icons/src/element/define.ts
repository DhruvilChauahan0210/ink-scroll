/**
 * `<draw-icon name="check" trigger="hover">` — the icon as a custom element.
 *
 *   import { registerIcons } from 'svg-scroll-draw-icons/element';
 *   import { Check, Menu } from 'svg-scroll-draw-icons';
 *   registerIcons({ Check, Menu });
 *
 * or `import 'svg-scroll-draw-icons/all'` to register every icon (large).
 *
 * The `<svg>` goes in the light DOM, so `color`, CSS and `.lucide` selectors
 * reach it as they reach a Lucide icon. Attributes: name, size, color,
 * stroke-width, absolute-stroke-width, trigger, duration, delay, stagger,
 * once, scroll-start, scroll-end, repeat-delay.
 *
 * Morph pairs: register the icon from `svg-scroll-draw-icons/morph` and
 * `<draw-icon name="menu" morph-to="x">` morphs on click (or its `trigger`).
 * Setting or removing `active` morphs it; a trigger fires `activechange`
 * (`detail`: the new state).
 */
import { drawIcon, hostOf } from '../core/draw.js';
import { svgAttributes } from '../core/svg.js';
import { getIcon, registerIcons } from '../core/registry.js';
import type { DrawController, DrawOptions, Trigger } from '../core/types.js';

export { registerIcons, getIcon };

const SVG_NS = 'http://www.w3.org/2000/svg';
const ATTRS = ['name', 'size', 'color', 'stroke-width', 'absolute-stroke-width', 'trigger', 'duration', 'delay', 'stagger', 'once', 'scroll-start', 'scroll-end', 'repeat-delay', 'morph-to'];

const Base: typeof HTMLElement = typeof HTMLElement === 'undefined' ? (class {} as typeof HTMLElement) : HTMLElement;

export class DrawIconElement extends Base {
  static observedAttributes = ATTRS;
  private controller: DrawController | null = null;
  private scheduled = false;

  connectedCallback(): void {
    // Already in the page's HTML, it is defined before the script goes on to register its icons: look again after that.
    if (getIcon(this.getAttribute('name') ?? '')) this.render();
    else this.attributeChangedCallback();
  }

  disconnectedCallback(): void {
    this.controller?.destroy();
    this.controller = null;
  }

  attributeChangedCallback(): void {
    if (!this.isConnected || this.scheduled) return;
    // Several attributes set in a row re-render once.
    this.scheduled = true;
    queueMicrotask(() => {
      this.scheduled = false;
      if (this.isConnected) this.render();
    });
  }

  /** Draw again from empty (a morph: morph to the other icon). */
  play(): void {
    this.controller?.play();
  }

  private num(name: string): number | undefined {
    const v = this.getAttribute(name);
    return v == null || v === '' ? undefined : Number(v);
  }

  private render(): void {
    this.controller?.destroy();
    this.controller = null;
    const name = this.getAttribute('name') ?? '';
    const icon = getIcon(name);
    if (!icon) {
      this.replaceChildren();
      if (name) console.warn(`[svg-scroll-draw-icons] <draw-icon name="${name}">: not registered. Call registerIcons({ … }) or import 'svg-scroll-draw-icons/all'.`);
      return;
    }
    // Absent: each runtime's own default (a drawing icon's is view, a morph's click).
    const trigger = this.getAttribute('trigger') as Trigger;
    const svg = document.createElementNS(SVG_NS, 'svg');
    const attrs = svgAttributes(icon, {
      size: this.getAttribute('size') ?? undefined,
      color: this.getAttribute('color') ?? undefined,
      strokeWidth: this.getAttribute('stroke-width') ?? undefined,
      absoluteStrokeWidth: this.hasAttribute('absolute-stroke-width'),
      trigger,
      rest: { 'aria-label': this.getAttribute('aria-label') ?? undefined },
    });
    for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, String(v));
    for (const [tag, a] of icon.node) {
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(a)) el.setAttribute(k, v);
      svg.appendChild(el);
    }
    this.replaceChildren(svg);
    const opts: DrawOptions = {
      trigger,
      duration: this.num('duration'),
      delay: this.num('delay'),
      stagger: this.num('stagger'),
      // Absent: the trigger's own default (view draws once).
      once: this.hasAttribute('once') ? this.getAttribute('once') !== 'false' : undefined,
      scrollStart: this.getAttribute('scroll-start') ?? undefined,
      scrollEnd: this.getAttribute('scroll-end') ?? undefined,
      repeatDelay: this.num('repeat-delay'),
      target: hostOf(this),
      onComplete: () => this.dispatchEvent(new Event('drawcomplete')),
    };
    // An icon from svg-scroll-draw-icons/morph brings its own runtime: it reads morph-to, and `active` off this element.
    this.controller = (icon.morph ?? drawIcon)(svg, icon, { ...opts, morphTo: this.getAttribute('morph-to') ?? undefined, host: this });
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('draw-icon')) {
  customElements.define('draw-icon', DrawIconElement);
}
