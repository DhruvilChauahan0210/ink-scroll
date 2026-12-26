/** Code samples for one icon, shared by the gallery panel and the icon pages. */

/** `html` is the script-tag build (no bundler); `element` the `<draw-icon>` element from the package's modules. */
export type Lang = 'react' | 'vue' | 'svelte' | 'solid' | 'angular' | 'html' | 'element';
export const LANGS: Lang[] = ['react', 'vue', 'svelte', 'solid', 'angular', 'html', 'element'];
export const LANG_LABEL: Record<Lang, string> = { react: 'React', vue: 'Vue', svelte: 'Svelte', solid: 'Solid', angular: 'Angular', html: 'HTML', element: 'Element' };
export const LANG_FILE: Record<Lang, string> = { react: 'App.jsx', vue: 'App.vue', svelte: 'App.svelte', solid: 'App.jsx', angular: 'app.component.ts', html: 'index.html · script tag, no build', element: 'index.html · <draw-icon>' };

/** The script tag for the no-build build: the package's `unpkg` field points at it. */
export const cdnScript = (pkg: string) => `<script src="https://unpkg.com/${pkg}@latest"></script>`;

export const pascal = (s: string) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());
/** `circle-check` → `Circle Check`. */
export const titled = (s: string) => s.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
/** `circle-check` → `Circle check`. */
export const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ');

/** The props a sample shows; anything at its default is left out. */
export interface SampleProps {
  trigger?: string;
  size?: number;
  strokeWidth?: number;
  duration?: number;
  color?: string;
}

const DEFAULTS: Required<SampleProps> = { trigger: 'view', size: 24, strokeWidth: 2, duration: 800, color: '' };

function changed(p: SampleProps): [keyof SampleProps, string | number][] {
  return (Object.keys(DEFAULTS) as (keyof SampleProps)[])
    .filter((k) => p[k] != null && p[k] !== '' && p[k] !== DEFAULTS[k])
    .map((k) => [k, p[k]!]);
}

const kebab = (k: string) => k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Angular inputs: trigger="hover" [size]="32". */
function ng(p: SampleProps): string {
  return changed(p)
    .map(([k, v]) => (typeof v === 'number' ? ` [${k}]="${v}"` : ` ${k}="${v}"`))
    .join('');
}

/** JSX-style props: trigger="hover" size={32}. */
function jsx(p: SampleProps, vue = false): string {
  return changed(p)
    .map(([k, v]) => (typeof v === 'number' ? (vue ? ` :${kebab(k)}="${v}"` : ` ${k}={${v}}`) : ` ${vue ? kebab(k) : k}="${v}"`))
    .join('');
}

export function snippet(lang: Lang, name: string, pkg: string, props: SampleProps = { trigger: 'hover' }): string {
  const P = pascal(name);
  /** A click needs a button to press, by keyboard too; every other trigger is the icon alone. */
  const inButton = (icon: string, pad = '') =>
    props.trigger === 'click' ? `<button type="button" aria-label="${sentence(name)}">\n${pad}  ${icon}\n${pad}</button>` : icon;
  switch (lang) {
    case 'react':
      return `import { ${P} } from '${pkg}/react';\n\n${inButton(`<${P}${jsx(props)} />`)}`;
    case 'vue':
      return `<script setup>\nimport { ${P} } from '${pkg}/vue';\n</script>\n\n<template>\n  ${inButton(`<${P}${jsx(props, true)} />`, '  ')}\n</template>`;
    case 'svelte':
      return `<script>\n  import { ${P} } from '${pkg}/svelte';\n</script>\n\n${inButton(`<${P}${jsx(props)} />`)}`;
    case 'solid':
      return `import { ${P} } from '${pkg}/solid';\n\n${inButton(`<${P}${jsx(props)} />`)}`;
    case 'angular':
      return `import { Component } from '@angular/core';\nimport { Lucide${P} } from '${pkg}/angular';\n\n@Component({\n  selector: 'app-root',\n  imports: [Lucide${P}],\n  template: \`${inButton(`<svg lucide${P}${ng(props)}></svg>`, '  ')}\`,\n})\nexport class App {}`;
    case 'html': {
      const attrs = changed(props).map(([k, v]) => ` ${kebab(k)}="${v}"`).join('');
      return `${cdnScript(pkg)}\n\n${inButton(`<draw-icon name="${name}"${attrs}></draw-icon>`)}`;
    }
    case 'element': {
      const attrs = changed(props).map(([k, v]) => ` ${kebab(k)}="${v}"`).join('');
      return `<script type="module">\n  import { registerIcons } from '${pkg}/element';\n  import { ${P} } from '${pkg}';\n  registerIcons({ ${P} });\n</script>\n\n${inButton(`<draw-icon name="${name}"${attrs}></draw-icon>`)}`;
    }
  }
}

/**
 * What a button with the pair does, as its label in each state: [with the first
 * icon, with the second]. 'expanded': the second icon means something is open.
 * A pair not listed is an on/off button: one label and aria-pressed.
 */
type Action = [first: string, second: string, kind?: 'expanded'];
const ACTIONS: Record<string, Action> = {
  'menu--x': ['Open menu', 'Close menu', 'expanded'],
  'ellipsis--x': ['Show more', 'Show less', 'expanded'],
  'ellipsis-vertical--x': ['Show more', 'Show less', 'expanded'],
  'search--x': ['Open search', 'Close search', 'expanded'],
  'plus--minus': ['Show details', 'Hide details', 'expanded'],
  'chevron-down--x': ['Show details', 'Hide details', 'expanded'],
  'chevron-down--chevron-up': ['Show details', 'Hide details', 'expanded'],
  'chevron-right--chevron-down': ['Show details', 'Hide details', 'expanded'],
  'folder--folder-open': ['Open folder', 'Close folder', 'expanded'],
  'panel-left-close--panel-left-open': ['Close sidebar', 'Open sidebar'],
  'panel-right-close--panel-right-open': ['Close sidebar', 'Open sidebar'],
  'play--pause': ['Play', 'Pause'],
  'circle-play--circle-pause': ['Play', 'Pause'],
  'play--square': ['Play', 'Stop'],
  'volume-2--volume-x': ['Mute', 'Unmute'],
  'volume-1--volume-x': ['Mute', 'Unmute'],
  'mic--mic-off': ['Mute microphone', 'Unmute microphone'],
  'video--video-off': ['Turn camera off', 'Turn camera on'],
  'camera--camera-off': ['Turn camera off', 'Turn camera on'],
  'copy--check': ['Copy', 'Copied'],
  'copy--copy-check': ['Copy', 'Copied'],
  'clipboard--clipboard-check': ['Copy', 'Copied'],
  'download--check': ['Download', 'Downloaded'],
  'upload--check': ['Upload', 'Uploaded'],
  'cloud-upload--cloud-check': ['Upload', 'Uploaded'],
  'send--check': ['Send', 'Sent'],
  'plus--check': ['Add', 'Added'],
  'pencil--check': ['Edit', 'Save'],
  'refresh-cw--circle-check': ['Refresh', 'Refreshed'],
  'loader-circle--circle-check': ['Loading', 'Done'],
  'loader-circle--circle-x': ['Loading', 'Failed'],
  'eye--eye-off': ['Show password', 'Hide password'],
  'eye--eye-closed': ['Show password', 'Hide password'],
  'maximize--minimize': ['Enter full screen', 'Leave full screen'],
  'maximize-2--minimize-2': ['Enter full screen', 'Leave full screen'],
};
/** On/off buttons whose first icon's name does not say what is on. */
const PRESSED: Record<string, string> = {
  'sun--moon': 'Dark mode',
  'moon--sun': 'Light mode',
  'square--square-check': 'Select',
  'circle--circle-check': 'Select',
};

/** The pair's action as seen from `a`; `back`: listed the other way round, so `a` is the open or done end. */
function actionOf(a: string, b: string): { labels?: [string, string]; expanded: boolean; back: boolean } {
  const there = ACTIONS[`${a}--${b}`];
  if (there) return { labels: [there[0], there[1]], expanded: !!there[2], back: false };
  const back = ACTIONS[`${b}--${a}`];
  return back ? { labels: [back[1], back[0]], expanded: !!back[2], back: true } : { expanded: false, back: false };
}
const pressedLabel = (a: string, b: string) => PRESSED[`${a}--${b}`] ?? sentence(a);

/** A pair's button: its attributes, given how a framework binds one and reads the state. */
function buttonAttrs(a: string, b: string, bind: (name: string, value: string) => string, on: string): string {
  const { labels, expanded, back } = actionOf(a, b);
  if (!labels) return `aria-label="${pressedLabel(a, b)}" ${bind('aria-pressed', on)}`;
  const label = bind('aria-label', `${on} ? '${labels[1]}' : '${labels[0]}'`);
  return expanded ? `${label} ${bind('aria-expanded', back ? `!${on}` : on)}` : label;
}

/** The same with no framework: the button, and the script that keeps its label or state right. */
function pageMorph(a: string, b: string): string {
  const { labels, expanded, back } = actionOf(a, b);
  const attrs = labels
    ? `aria-label="${labels[0]}"${expanded ? ` aria-expanded="${back}"` : ''}`
    : `aria-label="${pressedLabel(a, b)}" aria-pressed="false"`;
  const update = labels
    ? [`button.setAttribute('aria-label', e.detail ? '${labels[1]}' : '${labels[0]}');`, ...(expanded ? [`button.setAttribute('aria-expanded', ${back ? '!' : ''}e.detail);`] : [])]
    : [`button.setAttribute('aria-pressed', e.detail);`];
  return `<button type="button" ${attrs}>\n  <draw-icon name="${a}" morph-to="${b}"></draw-icon>\n</button>\n\n<script>\n  // A click on the button morphs the icon; this tells screen readers.\n  const icon = document.querySelector('draw-icon');\n  const button = icon.closest('button');\n  icon.addEventListener('activechange', (e) => {\n    ${update.join('\n    ')}\n  });\n</script>`;
}

/**
 * A morph pair in use: the icon in a labelled button, morphing as `on` changes
 * (the state a menu, a player or a copy button keeps anyway). `a` is the icon
 * rendered, `b` the one it morphs to.
 */
export function morphSnippet(lang: Lang, a: string, b: string, pkg: string): string {
  const A = pascal(a);
  const jsxAttrs = (on: string) => buttonAttrs(a, b, (k, v) => `${k}={${v}}`, on);
  switch (lang) {
    case 'react':
      return `import { useState } from 'react';\nimport { ${A} } from '${pkg}/react/morph';\n\nexport default function ${A}Button() {\n  const [on, setOn] = useState(false);\n  return (\n    <button type="button" ${jsxAttrs('on')} onClick={() => setOn(!on)}>\n      <${A} morphTo="${b}" active={on} />\n    </button>\n  );\n}`;
    case 'vue':
      return `<script setup>\nimport { ref } from 'vue';\nimport { ${A} } from '${pkg}/vue/morph';\nconst on = ref(false);\n</script>\n\n<template>\n  <button type="button" ${buttonAttrs(a, b, (k, v) => `:${k}="${v}"`, 'on')} @click="on = !on">\n    <${A} morph-to="${b}" :active="on" />\n  </button>\n</template>`;
    case 'svelte':
      return `<script>\n  import { ${A} } from '${pkg}/svelte/morph';\n  let on = $state(false);\n</script>\n\n<button type="button" ${jsxAttrs('on')} onclick={() => (on = !on)}>\n  <${A} morphTo="${b}" active={on} />\n</button>`;
    case 'solid':
      return `import { createSignal } from 'solid-js';\nimport { ${A} } from '${pkg}/solid/morph';\n\nexport default function ${A}Button() {\n  const [on, setOn] = createSignal(false);\n  return (\n    <button type="button" ${jsxAttrs('on()')} onClick={() => setOn(!on())}>\n      <${A} morphTo="${b}" active={on()} />\n    </button>\n  );\n}`;
    case 'angular':
      return `import { Component, signal } from '@angular/core';\nimport { Lucide${A} } from '${pkg}/angular/morph';\n\n@Component({\n  selector: 'app-root',\n  imports: [Lucide${A}],\n  template: \`\n    <button type="button" ${buttonAttrs(a, b, (k, v) => `[attr.${k}]="${v}"`, 'on()')} (click)="on.set(!on())">\n      <svg lucide${A} morphTo="${b}" [active]="on()"></svg>\n    </button>\n  \`,\n})\nexport class App {\n  on = signal(false);\n}`;
    case 'html':
      return `${cdnScript(pkg)}\n\n${pageMorph(a, b)}`;
    case 'element':
      return `<script type="module">\n  import { registerIcons } from '${pkg}/element';\n  import { ${A} } from '${pkg}/morph';\n  registerIcons({ ${A} });\n</script>\n\n${pageMorph(a, b)}`;
  }
}
