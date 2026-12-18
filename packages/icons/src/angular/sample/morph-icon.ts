// As sample/icon.ts, for the icons of svg-scroll-draw-icons/angular/morph:
// stamped out once per icon that comes in morph pairs. Not shipped.
import { ChangeDetectionStrategy, Component, ViewEncapsulation, signal } from '@angular/core';
import { LucideMorphIconBase } from '../morph-base.js';
import icon from './data.js';

@Component({
  selector: 'svg[lucideMorphSample]',
  template: '@if (title(); as t) {<svg:title>{{ t }}</svg:title>}<ng-content select="title" /><svg:g data-sample-template=""></svg:g><ng-content />',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LucideMorphSample extends LucideMorphIconBase {
  static readonly icon = icon;
  protected readonly icon = signal(icon);
}
