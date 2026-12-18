// Compiled by ngc (partial compilation), then stamped out once per icon by
// scripts/generate.mjs: the class name, its selector, its data import and its
// template (the icon's elements, written out) are replaced. Not shipped.
import { ChangeDetectionStrategy, Component, ViewEncapsulation, signal } from '@angular/core';
import { LucideIconBase } from '../base.js';
import icon from './data.js';

@Component({
  selector: 'svg[lucideSample]',
  template: '@if (title(); as t) {<svg:title>{{ t }}</svg:title>}<ng-content select="title" /><svg:g data-sample-template=""></svg:g><ng-content />',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LucideSample extends LucideIconBase {
  static readonly icon = icon;
  protected readonly icon = signal(icon);
}
