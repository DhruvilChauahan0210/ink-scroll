/**
 * lucide-angular's API, drawing: `LucideAngularModule.pick({ … })` and
 * `<lucide-icon name="check">` (also `<lucide-angular>`, `<i-lucide>`,
 * `<span-lucide>`, and `[img]` for an icon given directly). The `<svg>` goes
 * inside the element, as lucide-angular puts it.
 */
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injectable,
  NgModule,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  viewChild,
  type ModuleWithProviders,
} from '@angular/core';
import { hasA11yProp, mergeClasses } from '../core/svg.js';
import type { DrawOptions, IconData, Trigger } from '../core/types.js';
import { DrawIconCore, type RenderedNode } from './base.js';
import { LUCIDE_CONFIG } from './config.js';
import { LUCIDE_ICONS, LucideIconProvider, findIcon, iconData, iconMap, iconsProvider, type LucideIconInput } from './icons.js';

/**
 * lucide-angular's defaults service: inject it and set its fields to change
 * every `<lucide-icon>`. It starts from `provideLucideConfig()`'s values, so
 * one setting covers both APIs. The draw options are here too.
 */
@Injectable({ providedIn: 'root' })
export class LucideIconConfig {
  private readonly base = inject(LUCIDE_CONFIG);
  color: string = this.base.color;
  size: number | string = this.base.size;
  strokeWidth: number | string = this.base.strokeWidth;
  absoluteStrokeWidth: boolean = this.base.absoluteStrokeWidth;
  trigger?: Trigger = this.base.trigger;
  duration?: number = this.base.duration;
  delay?: number = this.base.delay;
  stagger?: number = this.base.stagger;
  once?: boolean = this.base.once;
  easing?: DrawOptions['easing'] = this.base.easing;
  scrollStart?: string = this.base.scrollStart;
  scrollEnd?: string = this.base.scrollEnd;
  repeatDelay?: number = this.base.repeatDelay;
}

/** The legacy template: lucide-angular's `<svg>`, its attributes in Lucide's order, then the icon's elements. */
export const lucideLegacyTemplate = `<svg #svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" [attr.width]="computedSize()" [attr.height]="computedSize()" [attr.stroke]="computedColor()" [attr.stroke-width]="computedStrokeWidth()" [attr.class]="computedClass()" [attr.data-scroll-draw-pending]="computedPending()">@for (c of computedIconNode(); track c[2]) {@switch (c[0]) {@case ('path') {<svg:path [attr.d]="c[1]['d']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" />}@case ('circle') {<svg:circle [attr.cx]="c[1]['cx']" [attr.cy]="c[1]['cy']" [attr.r]="c[1]['r']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" />}@case ('rect') {<svg:rect [attr.x]="c[1]['x']" [attr.y]="c[1]['y']" [attr.width]="c[1]['width']" [attr.height]="c[1]['height']" [attr.rx]="c[1]['rx']" [attr.ry]="c[1]['ry']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" />}@case ('line') {<svg:line [attr.x1]="c[1]['x1']" [attr.y1]="c[1]['y1']" [attr.x2]="c[1]['x2']" [attr.y2]="c[1]['y2']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" />}@case ('polyline') {<svg:polyline [attr.points]="c[1]['points']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" />}@case ('polygon') {<svg:polygon [attr.points]="c[1]['points']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" />}@case ('ellipse') {<svg:ellipse [attr.cx]="c[1]['cx']" [attr.cy]="c[1]['cy']" [attr.rx]="c[1]['rx']" [attr.ry]="c[1]['ry']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" />}}}</svg>`;

/**
 * lucide-angular's component: `<lucide-icon name="check">`,
 * `<lucide-icon [img]="Check">`, with its inputs (name, img, class, color,
 * size, strokeWidth, absoluteStrokeWidth) and the draw's.
 */
@Component({
  selector: 'lucide-angular, lucide-icon, i-lucide, span-lucide',
  template: lucideLegacyTemplate,
  host: { '[attr.aria-hidden]': 'computedAriaHidden()' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LucideAngularComponent extends DrawIconCore {
  private readonly icons = inject(LUCIDE_ICONS, { optional: true });
  private readonly config = inject(LucideIconConfig);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly svg = viewChild<ElementRef<SVGSVGElement>>('svg');

  /** Classes for the `<svg>`, after `lucide lucide-<name>`. */
  readonly class = input<string | undefined>();
  /** The icon's name (`check`, `Check`, `circle-check`), as provided by `pick()` or registered; or the icon itself. */
  readonly name = input<LucideIconInput | undefined>();
  /** The icon itself: its data (`Check`) or its component (`LucideCheck`). */
  readonly img = input<LucideIconInput | undefined>();
  readonly color = input<string | undefined>();
  readonly size = input<string | number | undefined>();
  readonly strokeWidth = input<string | number | undefined>();
  readonly absoluteStrokeWidth = input<boolean, unknown>(false, { transform: booleanAttribute });

  protected readonly icon = computed((): IconData | null => {
    const v = this.img() ?? this.name();
    if (v == null || v === '') return null;
    const found = typeof v === 'string' ? findIcon(this.icons, v) : iconData(v);
    if (!found) throw new Error(`The "${String(v)}" icon has not been provided by any available icon providers.`);
    return found;
  });

  protected readonly computedIconNode = computed((): RenderedNode[] => {
    const icon = this.icon();
    return icon ? icon.node.map(([tag, a], i) => [tag, a, `${icon.name}-${i}`]) : [];
  });
  protected readonly computedSize = computed(() => this.size() ?? this.config.size);
  protected readonly computedColor = computed(() => this.color() ?? this.config.color);
  protected readonly computedStrokeWidth = computed(() => {
    const sw = this.strokeWidth() ?? this.config.strokeWidth;
    if (!(this.absoluteStrokeWidth() || this.config.absoluteStrokeWidth)) return sw;
    return String(parseFloat(((Number(sw) * 24) / Number(this.computedSize())).toFixed(3)));
  });
  protected readonly computedClass = computed(() => {
    const icon = this.icon();
    return mergeClasses('lucide', icon?.name ? `lucide-${icon.name}` : undefined, this.class());
  });

  protected computedAriaHidden(): string | null {
    const el = this.host.nativeElement;
    const names = typeof el.getAttributeNames === 'function' ? el.getAttributeNames().filter((n) => n !== 'aria-hidden') : [];
    return hasA11yProp(Object.fromEntries(names.map((n) => [n, true]))) ? null : 'true';
  }

  protected svgElement(): Element | undefined {
    return this.svg()?.nativeElement;
  }

  protected drawDefaults(): Partial<DrawOptions> {
    return this.config;
  }
}

/** @deprecated lucide-angular's old way to provide icons: use `LucideAngularModule.pick()` or `provideLucideIcons()`. */
export class Icons {
  constructor(readonly icons: object) {}
}

/**
 * lucide-angular's module. `pick()` provides the icons `<lucide-icon name>`
 * can name, merged with any provided above:
 *
 *   imports: [LucideAngularModule.pick({ Check, Menu })]
 *
 * In a standalone component, import `LucideAngularModule` and put
 * `provideLucideIcons({ Check, Menu })` in its providers.
 */
@NgModule({
  imports: [LucideAngularComponent],
  exports: [LucideAngularComponent],
})
export class LucideAngularModule {
  static pick(icons: Record<string, unknown>): ModuleWithProviders<LucideAngularModule> {
    return { ngModule: LucideAngularModule, providers: [iconsProvider(iconMap(icons))] };
  }
}

export { LucideIconProvider };
