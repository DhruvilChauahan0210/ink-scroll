import {
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
  type Signal,
} from '@angular/core';
import { drawIcon, startsHidden } from '../core/draw.js';
import { hasA11yProp, mergeClasses } from '../core/svg.js';
import type { DrawController, DrawOptions, IconData, Trigger } from '../core/types.js';
import { LUCIDE_CONFIG } from './config.js';

type Maybe<T> = T | null | undefined;

const num = (v: unknown): number | undefined => (v == null || v === '' ? undefined : Number(v));
const bool = (v: unknown): boolean | undefined => (v == null ? undefined : booleanAttribute(v));

/** One element as the templates render it: tag, attributes, and a key that changes with the icon. */
export type RenderedNode = [tag: string, attrs: Record<string, string>, key: string];

/**
 * The draw, for every component here: its inputs (trigger, duration, delay,
 * stagger, once, easing, scrollStart, scrollEnd, repeatDelay), the
 * `drawComplete` output, and starting it once the icon is rendered, in the
 * browser only. `play()`, `seek()` and `progress()` drive it from a
 * template reference.
 */
@Directive()
export abstract class DrawIconCore {
  /** The icon this component draws. */
  protected abstract readonly icon: Signal<Maybe<IconData>>;
  /** The rendered `<svg>`. */
  protected abstract svgElement(): Element | null | undefined;
  /** Defaults for the draw options the inputs leave out. */
  protected abstract drawDefaults(): Partial<DrawOptions>;

  private readonly injector = inject(Injector);
  protected controller: DrawController | null = null;
  private destroyed = false;

  /** What starts the draw: `view` (default), `scroll`, `hover`, `click`, `mount`, `loop` or `none`. */
  readonly trigger = input<Maybe<Trigger>>();
  /** Milliseconds the whole icon takes to draw (every trigger but scroll). Default 800. */
  readonly duration = input<number | undefined, unknown>(undefined, { transform: num });
  readonly delay = input<number | undefined, unknown>(undefined, { transform: num });
  /** The next stroke starts when this fraction of the one before has drawn. Default 0.85. */
  readonly stagger = input<number | undefined, unknown>(undefined, { transform: num });
  /** Draw only the first time. */
  readonly once = input<boolean | undefined, unknown>(undefined, { transform: bool });
  readonly easing = input<DrawOptions['easing']>();
  readonly scrollStart = input<Maybe<string>>();
  readonly scrollEnd = input<Maybe<string>>();
  readonly repeatDelay = input<number | undefined, unknown>(undefined, { transform: num });
  /** Fires each time a draw completes. */
  readonly drawComplete = output<void>();

  /** The trigger in force: the input, the provided default, else `view`. */
  protected readonly computedTrigger = computed((): Trigger => this.trigger() ?? this.drawDefaults().trigger ?? 'view');

  /** Whether the server should mark the icon pending: its first frame is not the whole icon. */
  protected startsEmpty(): boolean {
    return startsHidden(this.computedTrigger());
  }
  protected readonly computedPending = computed(() => (this.startsEmpty() ? '' : null));

  /** The draw options the inputs and the provided defaults give. */
  protected drawOptions(): DrawOptions {
    const c = this.drawDefaults();
    return {
      trigger: this.computedTrigger(),
      duration: this.duration() ?? c.duration,
      delay: this.delay() ?? c.delay,
      stagger: this.stagger() ?? c.stagger,
      once: this.once() ?? c.once,
      easing: this.easing() ?? c.easing,
      scrollStart: this.scrollStart() ?? c.scrollStart,
      scrollEnd: this.scrollEnd() ?? c.scrollEnd,
      repeatDelay: this.repeatDelay() ?? c.repeatDelay,
      onComplete: () => this.drawComplete.emit(),
    };
  }

  /** What restarts the draw when it changes. */
  protected restartKey(): unknown[] {
    return [this.icon(), JSON.stringify(this.drawOptions(), (_, v) => (typeof v === 'function' ? String(v) : v))];
  }

  /** (Re)start the draw on the rendered `<svg>`. */
  protected start(): void {
    this.controller?.destroy();
    this.controller = null;
    const icon = this.icon();
    const svg = this.svgElement();
    if (!icon || !svg || this.destroyed) return;
    this.controller = drawIcon(svg, icon, this.drawOptions());
  }

  /** Run after the next render, in the browser only: the DOM has caught up by then. */
  protected afterRender(fn: () => void): void {
    afterNextRender(() => {
      if (!this.destroyed) fn();
    }, { injector: this.injector });
  }

  constructor() {
    effect(() => {
      this.restartKey();
      untracked(() => this.afterRender(() => this.start()));
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.controller?.destroy();
      this.controller = null;
    });
  }

  /** Draw again from empty (a morph: toggle). */
  play(): void {
    this.controller?.play();
  }

  /** Show the drawing at progress 0–1. */
  seek(progress: number): void {
    this.controller?.seek(progress);
  }

  /** The draw's progress, 0–1. */
  progress(): number {
    return this.controller?.progress() ?? 0;
  }
}

/**
 * What every icon component shares: @lucide/angular's inputs (size, color,
 * strokeWidth, absoluteStrokeWidth, nonScalingStroke, class, title,
 * aria-hidden) and host bindings, plus the draw's inputs (trigger, duration,
 * delay, stagger, once, easing, scrollStart, scrollEnd, repeatDelay) and the
 * `drawComplete` output.
 *
 * The draw starts after the first render, so never on the server: there the
 * component renders Lucide's markup, marked `data-scroll-draw-pending` when
 * its first frame is empty (`svg-scroll-draw-icons/no-flash.css` hides it until
 * then).
 */
@Directive({
  host: {
    xmlns: 'http://www.w3.org/2000/svg',
    width: '24',
    height: '24',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    '[attr.class]': 'computedClass()',
    '[attr.width]': 'computedWidth()',
    '[attr.height]': 'computedHeight()',
    '[attr.stroke]': 'computedStroke()',
    '[attr.stroke-width]': 'computedStrokeWidth()',
    '[attr.aria-hidden]': 'computedAriaHidden()',
    '[attr.data-scroll-draw-pending]': 'computedPending()',
  },
})
export abstract class LucideIconBase extends DrawIconCore {
  protected readonly iconConfig = inject(LUCIDE_CONFIG);
  protected readonly elementRef = inject<ElementRef<SVGSVGElement>>(ElementRef);
  /** An accessible label, as an `<svg:title>`. Without it (or an aria-*, role or title attribute) the icon is `aria-hidden`. */
  readonly title = input<Maybe<string>>();
  /** Overrides the automatic `aria-hidden`. */
  readonly ariaHidden = input<Maybe<string | boolean>>(undefined, { alias: 'aria-hidden' });
  /** Classes, added after `lucide lucide-<name>`. */
  readonly class = input<Maybe<string>>();
  readonly size = input<string | number, Maybe<string | number>>(this.iconConfig.size, { transform: (v) => v ?? this.iconConfig.size });
  readonly width = input<Maybe<string | number>>();
  readonly height = input<Maybe<string | number>>();
  readonly color = input<string, Maybe<string>>(this.iconConfig.color, { transform: (v) => v ?? this.iconConfig.color });
  readonly strokeWidth = input<string | number, Maybe<string | number>>(this.iconConfig.strokeWidth, { transform: (v) => v ?? this.iconConfig.strokeWidth });
  readonly absoluteStrokeWidth = input<boolean, unknown>(this.iconConfig.absoluteStrokeWidth, { transform: (v) => bool(v) ?? this.iconConfig.absoluteStrokeWidth });
  readonly nonScalingStroke = input<boolean, unknown>(this.iconConfig.nonScalingStroke, { transform: (v) => bool(v) ?? this.iconConfig.nonScalingStroke });

  /** The icon on screen. A morph icon shows the state it is in. */
  protected display(): Maybe<IconData> {
    return this.icon();
  }

  protected readonly shownIcon = computed(() => this.display());

  /** The elements to render, keyed by icon so a new icon gets new elements. */
  protected readonly computedIconNode = computed((): RenderedNode[] => {
    const icon = this.shownIcon();
    if (!icon) return [];
    const ns = this.nonScalingStroke();
    return icon.node.map(([tag, a], i) => [tag, ns ? { 'vector-effect': 'non-scaling-stroke', ...a } : a, `${icon.name}-${i}`]);
  });

  /** For the per-icon templates, whose elements are written out: the non-scaling-stroke attribute, or none. */
  protected readonly computedVectorEffect = computed(() => (this.nonScalingStroke() ? 'non-scaling-stroke' : null));

  protected readonly computedClass = computed(() => {
    const icon = this.shownIcon();
    const names = icon?.name ? [`lucide-${icon.name}`, ...(icon.aliases ?? []).map((a) => `lucide-${a}`)] : [];
    return mergeClasses('lucide', ...names, this.class() ?? undefined);
  });
  protected readonly computedWidth = computed(() => this.width() ?? this.size());
  protected readonly computedHeight = computed(() => this.height() ?? this.size());
  protected readonly computedStroke = computed(() => this.color());
  protected readonly computedStrokeWidth = computed(() => {
    const sw = this.strokeWidth();
    if (!this.absoluteStrokeWidth()) return sw;
    const scaled = (Number(sw) * 24) / Number(this.computedWidth());
    return Number.isFinite(scaled) ? scaled : sw;
  });
  protected computedAriaHidden(): string | boolean | null {
    const own = this.ariaHidden();
    if (own != null) return own;
    if (this.title() != null) return null;
    const el = this.elementRef.nativeElement;
    const names = typeof el.getAttributeNames === 'function' ? el.getAttributeNames().filter((n) => n !== 'aria-hidden') : [];
    return hasA11yProp(Object.fromEntries(names.map((n) => [n, true]))) ? null : 'true';
  }

  protected svgElement(): Element {
    return this.elementRef.nativeElement;
  }

  protected drawDefaults(): Partial<DrawOptions> {
    return this.iconConfig;
  }
}
