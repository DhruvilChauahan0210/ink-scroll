/**
 * svg-scroll-draw-icons/angular — Lucide's icons as Angular components that
 * draw themselves. Both of Lucide's Angular APIs, drawing:
 *
 *   @lucide/angular (standalone components, signal inputs, zoneless):
 *     import { LucideCheck } from 'svg-scroll-draw-icons/angular';
 *     <svg lucideCheck trigger="hover"></svg>
 *     <svg lucideIcon="check"></svg>        with provideLucideIcons(LucideCheck)
 *
 *   lucide-angular (the module):
 *     imports: [LucideAngularModule.pick({ Check })]
 *     <lucide-icon name="check" trigger="hover"></lucide-icon>
 *
 * Built with Angular's partial compilation: your app's build links it.
 */
export { LUCIDE_CONFIG, lucideDefaultConfig, provideLucideConfig } from './config.js';
export type { LucideConfig } from './config.js';
export {
  LUCIDE_ICONS,
  LucideIconProvider,
  isLucideIconComponent,
  isLucideIconData,
  lucideLegacyIcon,
  lucideLegacyIconMap,
  provideLucideIcons,
} from './icons.js';
export type { LucideIcon, LucideIconData, LucideIconInput, LucideIconNode, LucideIcons } from './icons.js';
export { DrawIconCore, LucideIconBase } from './base.js';
export { LucideDynamicIcon, lucideIconTemplate } from './dynamic.js';
export { Icons, LucideAngularComponent, LucideAngularModule, LucideIconConfig, lucideLegacyTemplate } from './legacy.js';
export type { DrawController, DrawOptions, IconData, IconNode, Trigger } from '../core/types.js';

/** @lucide/angular's name for the optional-value type its inputs take. */
export type Nullable<T> = T | null | undefined;
