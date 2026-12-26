/**
 * The animated-icon landing pages: /react-animated-icons, /vue-animated-icons,
 * /svelte-animated-icons.
 *
 * Why these three: lucide-react is installed about 153M times a week, Lucide's
 * Vue packages (lucide-vue-next and @lucide/vue) about 3.1M, its Svelte ones
 * (lucide-svelte and @lucide/svelte) about 2.4M (npm, week to 2026-12-18).
 * Solid (0.34M) and Angular (0.30M) are smaller and get their own entries in a
 * later release; the vanilla `lucide` package is covered on /icons.
 *
 * Every sample is a whole file written against the exports of
 * svg-scroll-draw-icons 0.2.0 (packages/icons/src/<framework>), and
 * scripts/test-framework-samples.mjs mounts each one in its framework, scrolls
 * to it, checks every icon drew and clicks each morph button. If a prop
 * changes in the package, these change with it.
 */

import { ICON_SIZES } from './icon-sizes';

export type IconFramework = 'react' | 'vue' | 'svelte';

export type IconSample = {
  /** Section anchor. */
  id: string;
  /** Mono label in the section's title strip. */
  k: string;
  /** The section heading: what a searcher typed, near enough. */
  heading: string;
  /** Prose before the code; `backticks` become inline code. */
  body: string[];
  file: string;
  code: string;
  /** The morph pair this sample runs, when it runs one: its per-icon page is linked. */
  pair?: [string, string];
};

export type IconLanding = {
  slug: string;
  fw: IconFramework;
  /** Display name. */
  name: string;
  /** The framework's own colour, for its swatch only. */
  accent: string;
  /** The packages a reader is switching from, most installed first. */
  from: string[];
  entry: string;
  morphEntry: string;
  worksWith: string;
  title: string;
  description: string;
  keywords: string[];
  /** The h1's second line. */
  headline: string;
  intro: string;
  /** The switch, as a diff. */
  migrate: string;
  /** Under the diff: what changes and what does not. */
  migrateNote: string[];
  samples: IconSample[];
  /** One framework-specific thing worth knowing. */
  note: string;
  faq: { q: string; a: string }[];
};

const PKG = 'svg-scroll-draw-icons';

export const ICON_LANDINGS: IconLanding[] = [
  // ── React ──────────────────────────────────────────────────────────────────
  {
    slug: 'react-animated-icons',
    fw: 'react',
    name: 'React',
    accent: '#61dafb',
    from: ['lucide-react'],
    entry: `${PKG}/react`,
    morphEntry: `${PKG}/react/morph`,
    worksWith: 'React 17+ · Next.js App Router · Vite',
    title: 'Animated Icons for React: Lucide Icons That Draw',
    description:
      'Animated Lucide icons for React: 2,212 icons that draw themselves on scroll, hover or click, and a menu that morphs to x. lucide-react’s names and props.',
    keywords: [
      'animated icons react',
      'react animated icons',
      'animated lucide icons',
      'lucide react animation',
      'lucide react animated icons',
      'animated menu icon react',
      'hamburger to x animation react',
      'react icon hover animation',
      'react svg icon animation',
      'theme toggle icon animation react',
    ],
    headline: 'Lucide’s, drawn.',
    intro:
      '2,212 icons from Lucide 1.96, under lucide-react’s names and with its props, each drawing itself stroke by stroke: as it comes into view, as the page scrolls, when it is hovered or clicked. And pairs that morph into each other: the hamburger menu into an x, a sun into a moon, copy into a check. Change one import and your icons move. No Motion or Framer Motion needed.',
    migrate: `- import { Check, Menu, ArrowRight } from 'lucide-react';
+ import { Check, Menu, ArrowRight } from '${PKG}/react';`,
    migrateNote: [
      'The export names are lucide-react’s, the old aliases included (`Home`, `Edit`, `Loader2`), and so are the props: `size`, `color`, `strokeWidth`, `absoluteStrokeWidth`, `className` and any SVG attribute. The rendered `<svg>` carries the same `lucide lucide-<name>` classes, so CSS written for lucide-react still applies. Not here: the `icons` object, `lucide-react/dynamic` (`DynamicIcon`, `dynamicIconImports`) and one-file imports such as `lucide-react/icons/check`.',
      'What changes is that an icon now draws itself the first time it is on screen. Where that is wrong (a dense table, a toolbar that is always visible) give it `trigger="none"` and it is lucide-react’s static icon, byte for byte, server HTML included.',
    ],
    samples: [
      {
        id: 'draw',
        k: 'view · scroll · hover',
        heading: 'Icons that draw on scroll and on hover',
        body: [
          'With no props an icon draws the first time a quarter of it is on screen; `once={false}` draws it again each time it comes back. `trigger="scroll"` ties the stroke to the scroll position instead, so it draws as the icon moves up the page and undraws on the way back. `trigger="hover"` shows the icon whole and redraws it when the pointer enters it or the button, link or label around it, or when that gets keyboard focus. To draw it when a whole row or card is hovered, put `data-draw-host` on the row.',
        ],
        file: 'Features.tsx',
        code: `import { Bell, Check, Rocket } from '${PKG}/react';

export default function Features() {
  return (
    <section>
      <ul>
        <li><Check /> Draws itself the first time it is in view</li>
        <li><Rocket trigger="scroll" size={32} /> Draws as you scroll past it</li>
      </ul>
      <button type="button">
        <Bell trigger="hover" size={16} /> Notifications
      </button>
    </section>
  );
}`,
      },
      {
        id: 'menu',
        k: 'menu ↔ x',
        heading: 'Hamburger menu to X',
        body: [
          'Import the icon from `/react/morph` and give it `morphTo`. With `active` it follows your state, so the button that opens the menu keeps doing what it did and the icon follows: menu’s top and bottom bars swing into the cross while the middle one shrinks into the centre. The icon is `aria-hidden`, so the button carries the label.',
        ],
        file: 'MenuButton.tsx',
        pair: ['menu', 'x'],
        code: `'use client';
import { useState } from 'react';
import { Menu } from '${PKG}/react/morph';

export default function MenuButton() {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={open ? 'Close menu' : 'Open menu'}
      onClick={() => setOpen(!open)}
    >
      <Menu morphTo="x" active={open} />
    </button>
  );
}`,
      },
      {
        id: 'theme',
        k: 'sun ↔ moon',
        heading: 'A theme toggle: sun to moon',
        body: [
          'The same pattern for dark mode. The rays draw back into the sun as it becomes a crescent, and the other way when the theme goes light. The state is yours: here it toggles a `dark` class on `<html>`, but it can be next-themes or a cookie just as well.',
        ],
        file: 'ThemeToggle.tsx',
        pair: ['sun', 'moon'],
        code: `'use client';
import { useEffect, useState } from 'react';
import { Sun } from '${PKG}/react/morph';

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);
  return (
    <button type="button" aria-pressed={dark} aria-label="Dark mode" onClick={() => setDark(!dark)}>
      <Sun morphTo="moon" active={dark} />
    </button>
  );
}`,
      },
      {
        id: 'copy',
        k: 'copy ↔ check',
        heading: 'Copy to clipboard, then a check',
        body: [
          'Feedback that needs no toast: the copy icon becomes a check for a moment, then turns back. Without `active` a morph icon toggles itself on click; with it, as here, the timing is yours.',
        ],
        file: 'CopyButton.tsx',
        pair: ['copy', 'check'],
        code: `'use client';
import { useState } from 'react';
import { Copy } from '${PKG}/react/morph';

export default function CopyButton({ text = 'npm install ${PKG}' }: { text?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button type="button" aria-label={copied ? 'Copied' : 'Copy'} onClick={copy}>
      <Copy morphTo="check" active={copied} />
    </button>
  );
}`,
      },
    ],
    note:
      'Icon components hold no hooks, so a Server Component can render `<Check />` as it renders lucide-react’s; the drawing runs in a client component inside the package, the same split lucide-react uses. Only a component that keeps state, like the morph buttons above, needs `\'use client\'`. To avoid a flash of the whole icon before its first frame, import `svg-scroll-draw-icons/no-flash.css` once, in your root layout.',
    faq: [
      {
        q: 'Is this lucide-react with animation?',
        a: 'It is Lucide’s icons, the same names and props as lucide-react, drawn by svg-scroll-draw’s engine. The icon shapes are Lucide’s, used under its ISC licence; the package is MIT and not affiliated with Lucide. With trigger="none" an icon renders exactly what lucide-react renders.',
      },
      {
        q: 'How do I animate a hamburger menu icon into an X in React?',
        a: "Import Menu from 'svg-scroll-draw-icons/react/morph' and render <Menu morphTo=\"x\" active={open} /> inside the button that toggles open. Without active, a click on the button around it toggles it by itself.",
      },
      {
        q: 'Do I need Motion (Framer Motion)?',
        a: `No. The first icon is ${ICON_SIZES.reactOne} KB gzipped, its runtime included, and no animation library is installed with it. The icons draw their strokes and morph in pairs; they do not each have a movement of their own, such as a bell that swings. If that is what you want, lucide-animated is good for it, and uses Motion.`,
      },
      {
        q: 'Does it work with the Next.js App Router and server rendering?',
        a: 'Yes. Icons render on the server as plain SVG and need no "use client" of their own. Icons that start empty are marked for svg-scroll-draw-icons/no-flash.css, so they never show whole and then jump to empty; without JavaScript they show whole.',
      },
      {
        q: 'What about users who prefer reduced motion?',
        a: 'With prefers-reduced-motion: reduce every icon is shown whole and nothing listens; a morph changes state instantly.',
      },
      {
        q: 'Can I set defaults for every icon, like LucideProvider?',
        a: 'Yes, LucideProvider is exported under the same name and also takes the drawing props: <LucideProvider size={20} trigger="hover"> makes every icon inside it redraw on hover.',
      },
    ],
  },

  // ── Vue ────────────────────────────────────────────────────────────────────
  {
    slug: 'vue-animated-icons',
    fw: 'vue',
    name: 'Vue',
    accent: '#42b883',
    from: ['lucide-vue-next', '@lucide/vue'],
    entry: `${PKG}/vue`,
    morphEntry: `${PKG}/vue/morph`,
    worksWith: 'Vue 3 · Vite · Nuxt 3',
    title: 'Animated Icons for Vue 3: Lucide Icons That Draw',
    description:
      'Animated Lucide icons for Vue 3: swap lucide-vue-next for components that draw on scroll, hover or click, and morph a menu into an x. Same names and props.',
    keywords: [
      'animated icons vue',
      'vue animated icons',
      'lucide vue animated',
      'lucide-vue-next animation',
      'vue 3 icon animation',
      'animated menu icon vue',
      'hamburger to x animation vue',
      'vue svg icon animation',
      'nuxt animated icons',
    ],
    headline: 'Lucide’s, drawn.',
    intro:
      'Lucide’s icons as Vue 3 components that draw themselves: as they come into view, with the scroll, on hover or on click. Same component names as lucide-vue-next, same props, and a `/vue/morph` entry whose icons morph into each other, a menu into an x or a sun into a moon, bound to a ref you already have.',
    migrate: `- import { Check, Menu, ArrowRight } from 'lucide-vue-next'; // or '@lucide/vue'
+ import { Check, Menu, ArrowRight } from '${PKG}/vue';`,
    migrateNote: [
      'The components keep Lucide’s names and props: `size`, `color`, `stroke-width`, `absolute-stroke-width`, and `class` and any other attribute fall through to the `<svg>`, which carries the same `lucide lucide-<name>` classes. Templates do not change.',
      'Every icon now draws the first time it is on screen. Give the ones that should stay still `trigger="none"`. Defaults for a subtree go through `provide(DRAW_ICON_DEFAULTS, { trigger: \'hover\' })`, exported from the same entry.',
    ],
    samples: [
      {
        id: 'draw',
        k: 'view · scroll · hover',
        heading: 'Icons that draw on scroll and on hover',
        body: [
          'With no props an icon draws the first time a quarter of it is on screen; `:once="false"` draws it each time it comes back. `trigger="scroll"` maps the stroke to the scroll position, and `trigger="hover"` redraws the icon whenever the button around it, or a row or card marked `data-draw-host`, is hovered or focused. The component emits `drawComplete` when a draw finishes.',
        ],
        file: 'Features.vue',
        code: `<script setup>
import { Bell, Check, Rocket } from '${PKG}/vue';
</script>

<template>
  <section>
    <ul>
      <li><Check /> Draws itself the first time it is in view</li>
      <li><Rocket trigger="scroll" :size="32" /> Draws as you scroll past it</li>
    </ul>
    <button type="button">
      <Bell trigger="hover" :size="16" /> Notifications
    </button>
  </section>
</template>`,
      },
      {
        id: 'menu',
        k: 'menu ↔ x',
        heading: 'Hamburger menu to X',
        body: [
          'Import `Menu` from `/vue/morph`, give it `morph-to="x"`, and bind `:active` to the ref that says whether the menu is open. The button keeps its own click handler and label; the icon is decoration, marked `aria-hidden`.',
        ],
        file: 'MenuButton.vue',
        pair: ['menu', 'x'],
        code: `<script setup>
import { ref } from 'vue';
import { Menu } from '${PKG}/vue/morph';

const open = ref(false);
</script>

<template>
  <button
    type="button"
    :aria-expanded="open"
    :aria-label="open ? 'Close menu' : 'Open menu'"
    @click="open = !open"
  >
    <Menu morph-to="x" :active="open" />
  </button>
</template>`,
      },
      {
        id: 'theme',
        k: 'sun ↔ moon',
        heading: 'A theme toggle: sun to moon',
        body: [
          'A dark-mode switch with the same shape. `watch` runs only when the ref changes, in the browser, so the component is safe to render on a Nuxt server as it is.',
        ],
        file: 'ThemeToggle.vue',
        pair: ['sun', 'moon'],
        code: `<script setup>
import { ref, watch } from 'vue';
import { Sun } from '${PKG}/vue/morph';

const dark = ref(false);
watch(dark, (on) => document.documentElement.classList.toggle('dark', on));
</script>

<template>
  <button type="button" :aria-pressed="dark" aria-label="Dark mode" @click="dark = !dark">
    <Sun morph-to="moon" :active="dark" />
  </button>
</template>`,
      },
      {
        id: 'copy',
        k: 'copy ↔ check',
        heading: 'Copy to clipboard, then a check',
        body: [
          'The copy icon turns into a check while `copied` is true and back when the timer clears it. To let the icon change the ref itself, give it `trigger="click"` and `v-model:active`.',
        ],
        file: 'CopyButton.vue',
        pair: ['copy', 'check'],
        code: `<script setup>
import { ref } from 'vue';
import { Copy } from '${PKG}/vue/morph';

const props = defineProps({ text: { type: String, default: 'npm install ${PKG}' } });
const copied = ref(false);

async function copy() {
  await navigator.clipboard.writeText(props.text);
  copied.value = true;
  setTimeout(() => (copied.value = false), 1500);
}
</script>

<template>
  <button type="button" :aria-label="copied ? 'Copied' : 'Copy'" @click="copy">
    <Copy morph-to="check" :active="copied" />
  </button>
</template>`,
      },
    ],
    note:
      'In Nuxt, import the components where you use them (or register them in a plugin): they render on the server as plain SVG and start drawing once hydrated. Import `svg-scroll-draw-icons/no-flash.css` once, in `app.vue` or `nuxt.config`’s `css`, so an icon that draws in view never shows whole before its first frame.',
    faq: [
      {
        q: 'Is this a drop-in for lucide-vue-next?',
        a: "For named imports, yes: change 'lucide-vue-next' (or '@lucide/vue') to 'svg-scroll-draw-icons/vue' and keep the templates. The components take Lucide's props and render the same SVG, classes included; with trigger=\"none\" an icon does not animate at all.",
      },
      {
        q: 'How do I animate a hamburger menu icon into an X in Vue?',
        a: "Import Menu from 'svg-scroll-draw-icons/vue/morph' and render <Menu morph-to=\"x\" :active=\"open\" /> in the button that toggles open.",
      },
      {
        q: 'Does it work in Nuxt?',
        a: 'Yes. Nothing touches the DOM on import, the components render plain SVG on the server, and they draw once hydrated. Readers who ask for reduced motion see every icon whole.',
      },
      {
        q: 'Can I set the trigger for every icon at once?',
        a: "Yes: provide(DRAW_ICON_DEFAULTS, { trigger: 'hover', size: 20 }) in a parent component, with DRAW_ICON_DEFAULTS imported from 'svg-scroll-draw-icons/vue'.",
      },
    ],
  },

  // ── Svelte ─────────────────────────────────────────────────────────────────
  {
    slug: 'svelte-animated-icons',
    fw: 'svelte',
    name: 'Svelte',
    accent: '#ff3e00',
    from: ['@lucide/svelte', 'lucide-svelte'],
    entry: `${PKG}/svelte`,
    morphEntry: `${PKG}/svelte/morph`,
    worksWith: 'Svelte 5 · SvelteKit',
    title: 'Animated Icons for Svelte 5: Lucide Icons That Draw',
    description:
      'Animated Lucide icons for Svelte 5 and SvelteKit: components that draw on scroll, hover or click, and a menu icon that morphs into an x. Same names and props.',
    keywords: [
      'animated icons svelte',
      'svelte animated icons',
      'lucide svelte animated',
      '@lucide/svelte animation',
      'svelte 5 icon animation',
      'sveltekit animated icons',
      'animated menu icon svelte',
      'hamburger to x animation svelte',
      'svelte svg icon animation',
    ],
    headline: 'Lucide’s, drawn.',
    intro:
      'Lucide’s icons as Svelte 5 components that draw themselves: in view, with the scroll, on hover or on click, under the names @lucide/svelte uses. A `/svelte/morph` entry adds icons that morph into each other, menu into x, sun into moon, driven by a `$state` you already keep.',
    migrate: `- import { Check, Menu, ArrowRight } from '@lucide/svelte'; // or 'lucide-svelte'
+ import { Check, Menu, ArrowRight } from '${PKG}/svelte';`,
    migrateNote: [
      'The components take Lucide’s props (`size`, `color`, `strokeWidth`, `absoluteStrokeWidth`, `class`, and any other attribute, spread onto the `<svg>`) and render its classes, so markup and CSS stay as they are. They are Svelte 5 components, written with runes; on Svelte 4 keep lucide-svelte.',
      'If you import icons one file at a time (`@lucide/svelte/icons/check`), switch to the named import above: each icon is still its own module, and a bundle carries only the ones it imports.',
    ],
    samples: [
      {
        id: 'draw',
        k: 'view · scroll · hover',
        heading: 'Icons that draw on scroll and on hover',
        body: [
          'With no props an icon draws the first time a quarter of it is on screen; `once={false}` draws it each time it comes back. `trigger="scroll"` follows the scroll, and `trigger="hover"` redraws it when the button around it, or a row or card marked `data-draw-host`, is hovered or focused. `onDrawComplete` is called when a draw ends.',
        ],
        file: 'Features.svelte',
        code: `<script>
  import { Bell, Check, Rocket } from '${PKG}/svelte';
</script>

<section>
  <ul>
    <li><Check /> Draws itself the first time it is in view</li>
    <li><Rocket trigger="scroll" size={32} /> Draws as you scroll past it</li>
  </ul>
  <button type="button">
    <Bell trigger="hover" size={16} /> Notifications
  </button>
</section>`,
      },
      {
        id: 'menu',
        k: 'menu ↔ x',
        heading: 'Hamburger menu to X',
        body: [
          'Import `Menu` from `/svelte/morph`, give it `morphTo="x"`, and pass the `$state` that says whether the menu is open as `active`. The button does the toggling and carries the label.',
        ],
        file: 'MenuButton.svelte',
        pair: ['menu', 'x'],
        code: `<script>
  import { Menu } from '${PKG}/svelte/morph';

  let open = $state(false);
</script>

<button
  type="button"
  aria-expanded={open}
  aria-label={open ? 'Close menu' : 'Open menu'}
  onclick={() => (open = !open)}
>
  <Menu morphTo="x" active={open} />
</button>`,
      },
      {
        id: 'theme',
        k: 'sun ↔ moon',
        heading: 'A theme toggle: sun to moon',
        body: [
          'The effect runs in the browser only, so the component renders on a SvelteKit server unchanged. Swap the class toggle for whatever your app stores the theme in.',
        ],
        file: 'ThemeToggle.svelte',
        pair: ['sun', 'moon'],
        code: `<script>
  import { Sun } from '${PKG}/svelte/morph';

  let dark = $state(false);
  $effect(() => {
    document.documentElement.classList.toggle('dark', dark);
  });
</script>

<button type="button" aria-pressed={dark} aria-label="Dark mode" onclick={() => (dark = !dark)}>
  <Sun morphTo="moon" active={dark} />
</button>`,
      },
      {
        id: 'copy',
        k: 'copy ↔ check',
        heading: 'Copy to clipboard, then a check',
        body: [
          'The copy icon becomes a check while `copied` is true. Without `active` a morph icon toggles itself on click, and `onActiveChange` tells you when.',
        ],
        file: 'CopyButton.svelte',
        pair: ['copy', 'check'],
        code: `<script>
  import { Copy } from '${PKG}/svelte/morph';

  let { text = 'npm install ${PKG}' } = $props();
  let copied = $state(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }
</script>

<button type="button" aria-label={copied ? 'Copied' : 'Copy'} onclick={copy}>
  <Copy morphTo="check" active={copied} />
</button>`,
      },
    ],
    note:
      'For your own SVG there is also a `draw` action: `import { Check } from \'svg-scroll-draw-icons\'`, then `<svg use:draw={{ icon: Check, trigger: \'hover\' }}>` around the icon’s own paths, which you supply: the action draws what is there. In SvelteKit, import `svg-scroll-draw-icons/no-flash.css` once in the root `+layout.svelte`, so an icon that draws in view never shows whole before its first frame.',
    faq: [
      {
        q: 'Is this a drop-in for @lucide/svelte or lucide-svelte?',
        a: "For named imports in Svelte 5, yes: change the import to 'svg-scroll-draw-icons/svelte' and keep the markup. The components take Lucide's props and render the same SVG and classes. They use runes, so Svelte 4 projects should stay on lucide-svelte.",
      },
      {
        q: 'How do I animate a hamburger menu icon into an X in Svelte?',
        a: "Import Menu from 'svg-scroll-draw-icons/svelte/morph' and render <Menu morphTo=\"x\" active={open} /> in the button that toggles open, where open is a $state.",
      },
      {
        q: 'Does it work with SvelteKit server rendering?',
        a: 'Yes. Nothing touches the DOM on import; the server renders plain SVG and the icons draw once hydrated. Without JavaScript, and for readers who ask for reduced motion, every icon shows whole.',
      },
      {
        q: 'Can I keep importing one icon per file?',
        a: "Use the named imports from 'svg-scroll-draw-icons/svelte'. Each icon is its own module, so a bundle still carries only the icons you import.",
      },
    ],
  },
];

export const ICON_LANDING_SLUGS = ICON_LANDINGS.map((l) => l.slug);

export function iconLanding(slug: string): IconLanding {
  const l = ICON_LANDINGS.find((x) => x.slug === slug);
  if (!l) throw new Error(`No icon landing ${slug}`);
  return l;
}
