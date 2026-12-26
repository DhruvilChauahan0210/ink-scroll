// Type-checked against the built dist/ by test/types.test.ts, never run. A line
// under @ts-expect-error must be refused, or the check fails.
import { createElement, createRef, type ComponentProps } from 'react';
import { h } from 'vue';
import type { Component, ComponentProps as SvelteProps } from 'svelte';
import type { IconNode as LucideNode } from 'lucide-react';
import { Check, Icon, type LucideIcon, type LucideProps } from '../../dist/react/index.js';
import { Menu, SquareCheck, type MorphIconComponent, type MorphIconProps } from '../../dist/react/morph/index.js';
import ReactMenu from '../../dist/react/morph/icons/menu.js';
import { Menu as VueMenu, type MorphVueComponent } from '../../dist/vue/morph/index.js';
import { Menu as SvelteMenu } from '../../dist/svelte/morph/index.js';
import { Check as SvelteCheck } from '../../dist/svelte/index.js';
import { Menu as SolidMenu, type MorphIconComponent as SolidMorph } from '../../dist/solid/morph/index.js';
import type { LucideMenu } from '../../dist/angular/morph/index.js';
import { Check as CheckData, createIcon as draw, type IconData } from '../../dist/index.js';
import { createIcon, Menu as MenuData, type MorphIconData } from '../../dist/morph/index.js';

const ref = createRef<SVGSVGElement>();

// lucide-react's names for its types, `ref` among an icon's props.
const props: LucideProps = { ref, size: 20 };
const callback: LucideProps = { ref: (el) => void el?.getBBox() };
const Wrapped = (p: LucideProps) => createElement(Check, p);
const icons: LucideIcon[] = [Check];
export const used = [createElement(Wrapped, { ...props, ...callback }), icons, createElement(Check, { ref, once: false })];

// Lucide's own icon nodes, and numbers in one written by hand.
declare const node: LucideNode;
export const nodes = [createElement(Icon, { iconNode: node }), createElement(Icon, { iconNode: [['circle', { cx: 12, cy: 12, r: 4 }]] })];

// morphTo: the names an icon has a pair with (test/types.test.ts: an editor offers them), or any string, which may come from data.
const to = Math.random() > 0.5 ? 'x' : 'arrow-left';
export const morphs = [createElement(Menu, { ref, morphTo: to }), createElement(Menu, { morphTo: 'ArrowLeft' }), createElement(ReactMenu, { morphTo: 'x' })];
declare const name: string;
// Icons kept in a list, and a component around one, as with 0.4.
export const anyMorph: MorphIconComponent[] = [Menu, SquareCheck];
export const nav = [{ icon: Menu, to: 'x' }, { icon: SquareCheck, to: 'square' }].map((n) => createElement(n.icon, { morphTo: n.to }));
export const Around = (p: MorphIconProps) => createElement(Menu, p);
export const solidAny: SolidMorph = SolidMenu;
export const vueAny: MorphVueComponent = VueMenu;
createElement(Menu, { morphTo: name });
// @ts-expect-error not a name
createElement(Menu, { morphTo: 1 });
export const square: ComponentProps<typeof SquareCheck>['morphTo'] = 'square';

h(VueMenu, { morphTo: 'x' });
h(VueMenu, { morphTo: name });

type PropsOf<C> = C extends Component<infer P> ? P : never;
export const svelte: PropsOf<typeof SvelteMenu> = { morphTo: 'x', class: 'a', 'data-id': 1 };
export const svelteAny: PropsOf<typeof SvelteMenu> = { morphTo: name };
// @ts-expect-error no such trigger
export const svelteTrigger: SvelteProps<typeof SvelteCheck> = { trigger: 'hovr' };

SolidMenu({ morphTo: 'x' });
SolidMenu({ morphTo: name });

export const angular: ReturnType<LucideMenu['morphTo']>[] = ['x', name];

createIcon(MenuData, null, { morphTo: 'x' });
createIcon(MenuData, null, { morphTo: name });
createIcon('menu', null, { morphTo: 'anything: the name is looked up when it runs' });
// A morph icon is an icon.
export const data: IconData[] = [CheckData, MenuData];
draw(MenuData);
createIcon(data[0], null, { morphTo: 'x' });
export type Data = MorphIconData<'x'>;
