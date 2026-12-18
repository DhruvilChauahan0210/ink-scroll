import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input } from '@angular/core';
import type { IconData } from '../core/types.js';
import { LucideIconBase } from './base.js';
import { LUCIDE_ICONS, findIcon, iconData, type LucideIconInput } from './icons.js';

/**
 * The template of the components that render any icon (`svg[lucideIcon]`,
 * `<lucide-icon>`): every element of the icon, keyed by icon. Each icon's own
 * component (`LucideCheck`) writes its elements out instead.
 */
export const lucideIconTemplate =
  `@if (title(); as t) {<svg:title>{{ t }}</svg:title>}<ng-content select="title" />@for (c of computedIconNode(); track c[2]) {@switch (c[0]) {@case ('path') {<svg:path [attr.d]="c[1]['d']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" [attr.vector-effect]="c[1]['vector-effect']" />}@case ('circle') {<svg:circle [attr.cx]="c[1]['cx']" [attr.cy]="c[1]['cy']" [attr.r]="c[1]['r']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" [attr.vector-effect]="c[1]['vector-effect']" />}@case ('rect') {<svg:rect [attr.x]="c[1]['x']" [attr.y]="c[1]['y']" [attr.width]="c[1]['width']" [attr.height]="c[1]['height']" [attr.rx]="c[1]['rx']" [attr.ry]="c[1]['ry']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" [attr.vector-effect]="c[1]['vector-effect']" />}@case ('line') {<svg:line [attr.x1]="c[1]['x1']" [attr.y1]="c[1]['y1']" [attr.x2]="c[1]['x2']" [attr.y2]="c[1]['y2']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" [attr.vector-effect]="c[1]['vector-effect']" />}@case ('polyline') {<svg:polyline [attr.points]="c[1]['points']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" [attr.vector-effect]="c[1]['vector-effect']" />}@case ('polygon') {<svg:polygon [attr.points]="c[1]['points']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" [attr.vector-effect]="c[1]['vector-effect']" />}@case ('ellipse') {<svg:ellipse [attr.cx]="c[1]['cx']" [attr.cy]="c[1]['cy']" [attr.rx]="c[1]['rx']" [attr.ry]="c[1]['ry']" [attr.class]="c[1]['class']" [attr.id]="c[1]['id']" [attr.opacity]="c[1]['opacity']" [attr.stroke]="c[1]['stroke']" [attr.stroke-opacity]="c[1]['stroke-opacity']" [attr.fill]="c[1]['fill']" [attr.fill-opacity]="c[1]['fill-opacity']" [attr.vector-effect]="c[1]['vector-effect']" />}}}<ng-content />`;

/**
 * Any icon, named or given: `<svg lucideIcon="check">` (an icon provided
 * with `provideLucideIcons()` or registered), `<svg [lucideIcon]="LucideCheck">`
 * or `<svg [lucideIcon]="myIconData">`. @lucide/angular's dynamic icon, drawing.
 */
@Component({
  selector: 'svg[lucideIcon]',
  template: lucideIconTemplate,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LucideDynamicIcon extends LucideIconBase {
  private readonly icons = inject(LUCIDE_ICONS, { optional: true });
  /** The icon: a name (provided or registered), a component class, or icon data. */
  readonly lucideIcon = input.required<LucideIconInput | null>();
  protected readonly icon = computed((): IconData | null => {
    const v = this.lucideIcon();
    if (v == null || v === '') return null;
    const found = typeof v === 'string' ? findIcon(this.icons, v) : iconData(v);
    if (!found && typeof console !== 'undefined') {
      console.warn(`[svg-scroll-draw-icons] <svg lucideIcon="${String(v)}">: no such icon. Provide it with provideLucideIcons(…) or register it.`);
    }
    return found;
  });
}
