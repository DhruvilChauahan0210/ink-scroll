/** Code samples for one icon, shared by the gallery panel and the icon pages. */

export type Lang = 'react' | 'vue' | 'svelte' | 'html';
export const LANGS: Lang[] = ['react', 'vue', 'svelte', 'html'];
export const LANG_LABEL: Record<Lang, string> = { react: 'React', vue: 'Vue', svelte: 'Svelte', html: 'HTML' };
export const LANG_FILE: Record<Lang, string> = { react: 'App.jsx', vue: 'App.vue', svelte: 'App.svelte', html: 'index.html' };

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

/** JSX-style props: trigger="hover" size={32}. */
function jsx(p: SampleProps, vue = false): string {
  return changed(p)
    .map(([k, v]) => (typeof v === 'number' ? (vue ? ` :${kebab(k)}="${v}"` : ` ${k}={${v}}`) : ` ${vue ? kebab(k) : k}="${v}"`))
    .join('');
}

export function snippet(lang: Lang, name: string, pkg: string, props: SampleProps = { trigger: 'hover' }): string {
  const P = pascal(name);
  switch (lang) {
    case 'react':
      return `import { ${P} } from '${pkg}/react';\n\n<${P}${jsx(props)} />`;
    case 'vue':
      return `<script setup>\nimport { ${P} } from '${pkg}/vue';\n</script>\n\n<template>\n  <${P}${jsx(props, true)} />\n</template>`;
    case 'svelte':
      return `<script>\n  import { ${P} } from '${pkg}/svelte';\n</script>\n\n<${P}${jsx(props)} />`;
    case 'html': {
      const attrs = changed(props).map(([k, v]) => ` ${kebab(k)}="${v}"`).join('');
      return `<script type="module">\n  import { registerIcons } from '${pkg}/element';\n  import { ${P} } from '${pkg}';\n  registerIcons({ ${P} });\n</script>\n\n<draw-icon name="${name}"${attrs}></draw-icon>`;
    }
  }
}

/**
 * A morph pair in use: the icon in a button, morphing as `on` changes (the
 * state a menu, a player or a copy button keeps anyway). `a` is the icon
 * rendered, `b` the one it morphs to.
 */
export function morphSnippet(lang: Lang, a: string, b: string, pkg: string): string {
  const A = pascal(a);
  switch (lang) {
    case 'react':
      return `import { useState } from 'react';\nimport { ${A} } from '${pkg}/react/morph';\n\nconst [on, setOn] = useState(false);\n\n<button onClick={() => setOn(!on)} aria-pressed={on}>\n  <${A} morphTo="${b}" active={on} />\n</button>`;
    case 'vue':
      return `<script setup>\nimport { ref } from 'vue';\nimport { ${A} } from '${pkg}/vue/morph';\nconst on = ref(false);\n</script>\n\n<template>\n  <button @click="on = !on" :aria-pressed="on">\n    <${A} morph-to="${b}" :active="on" />\n  </button>\n</template>`;
    case 'svelte':
      return `<script>\n  import { ${A} } from '${pkg}/svelte/morph';\n  let on = $state(false);\n</script>\n\n<button onclick={() => (on = !on)} aria-pressed={on}>\n  <${A} morphTo="${b}" active={on} />\n</button>`;
    case 'html':
      return `<script type="module">\n  import { registerIcons } from '${pkg}/element';\n  import { ${A} } from '${pkg}/morph';\n  registerIcons({ ${A} });\n</script>\n\n<!-- Morphs on click; set or remove \`active\` to drive it yourself. -->\n<button><draw-icon name="${a}" morph-to="${b}"></draw-icon></button>`;
  }
}
