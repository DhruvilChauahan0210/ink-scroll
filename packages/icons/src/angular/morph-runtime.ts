/**
 * svg-scroll-draw-icons/angular/morph — the icons that come in morph pairs,
 * as Angular components that take `morphTo` and `active` (with
 * `[(active)]`) on top of every input the drawing icons take:
 *
 *   import { LucideMenu } from 'svg-scroll-draw-icons/angular/morph';
 *   <button (click)="open = !open"><svg lucideMenu morphTo="x" [active]="open"></svg></button>
 *
 * Its own entry, so an app that never morphs never bundles the morph code.
 */
export { LucideMorphIconBase } from './morph-base.js';
export type { IconData, MorphController, MorphOptions, MorphPair, Trigger } from '../core/types.js';
