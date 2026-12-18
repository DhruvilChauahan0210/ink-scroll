# svg-scroll-draw-icons

Lucide-compatible icons that draw themselves: on scroll, on hover, on click, on mount, or in a loop. All 2,199 Lucide icons, with the same names and props as `lucide-react`, so switching is a search-and-replace. Built on [svg-scroll-draw](https://www.npmjs.com/package/svg-scroll-draw). React, Vue, Svelte, plain JavaScript and a `<draw-icon>` web component.

```diff
- import { Check, Menu, ArrowRight } from 'lucide-react';
+ import { Check, Menu, ArrowRight } from 'svg-scroll-draw-icons/react';
```

Your `<Check className="size-4" />` now draws itself as it scrolls into view. Lucide's markup is unchanged: with `trigger="none"` the server HTML is byte-for-byte what lucide-react renders.

> **Lucide-compatible, not Lucide.** The icon shapes are [Lucide](https://lucide.dev)'s, used under its ISC licence (see [Licence](#licence)). This package is not affiliated with or endorsed by Lucide.

## Install

```sh
npm install svg-scroll-draw-icons
```

Optional, recommended with server rendering: import the no-flash stylesheet once. It hides an icon's strokes until the script has set its first frame, so an icon that draws on scroll or mount never shows whole and then jumps to empty.

```js
import 'svg-scroll-draw/no-flash.css';
```

## Use it

### React (and Next.js)

```jsx
import { Check, Bell, LucideProvider } from 'svg-scroll-draw-icons/react';

<Check />                                  // draws as it scrolls into view
<button><Bell trigger="hover" /> Alerts</button>   // redraws when the button is hovered
<Check trigger="mount" duration={600} onDrawComplete={() => {}} />

// Defaults for a whole tree, like lucide-react's provider:
<LucideProvider size={20} strokeWidth={1.75} trigger="hover">…</LucideProvider>
```

Icon components hold no hooks, so a React Server Component can render them; the drawing part is a client component (`"use client"`), the same split lucide-react uses. Also exported: `Icon` (`<Icon iconNode={…} />`), `createLucideIcon(name, iconNode)` for your own icons (measured in the browser and drawn in element order), and the types `LucideIcon` and `LucideProps`.

### Vue

```vue
<script setup>
import { Check, Bell } from 'svg-scroll-draw-icons/vue';
</script>

<template>
  <Check :size="32" />
  <button><Bell trigger="hover" /> Alerts</button>
</template>
```

Defaults for a subtree: `provide(DRAW_ICON_DEFAULTS, { trigger: 'hover' })`. The component emits `drawComplete`.

### Svelte (5)

```svelte
<script>
  import { Check, Bell } from 'svg-scroll-draw-icons/svelte';
</script>

<Check size={32} />
<button><Bell trigger="hover" /> Alerts</button>
```

For your own markup there is also the `draw` action, which takes the icon's data from the main entry: `import { Check } from 'svg-scroll-draw-icons'`, then `<svg use:draw={{ icon: Check, trigger: 'hover' }}>…</svg>`.

### Plain JavaScript

```js
import { createIcon, createIcons, Check, Menu } from 'svg-scroll-draw-icons';

// One icon into an element:
const icon = createIcon(Check, document.querySelector('#done'), { trigger: 'hover', size: 20 });
icon.play();          // draw again from empty
icon.seek(0.5);       // show it half drawn
icon.destroy();       // stop, and show it whole

// Lucide's placeholders, as `lucide`'s own createIcons() reads them:
// <i data-lucide="menu" data-trigger="hover"></i>
createIcons({ icons: { Check, Menu } });
```

`createIcon('check', el)` works by name once the icon is registered: `registerIcons({ Check })`, or `import 'svg-scroll-draw-icons/all'` to register every icon (large: see [Sizes](#sizes)).

### Web component

```html
<script type="module">
  import { registerIcons } from 'svg-scroll-draw-icons/element';
  import { Check, Bell } from 'svg-scroll-draw-icons';
  registerIcons({ Check, Bell });
</script>

<draw-icon name="check"></draw-icon>
<button><draw-icon name="bell" trigger="hover"></draw-icon> Alerts</button>
```

Attributes: `name` (Lucide's name or an old alias, e.g. `edit`), `size`, `color`, `stroke-width`, `absolute-stroke-width`, `trigger`, `duration`, `delay`, `stagger`, `once`, `scroll-start`, `scroll-end`, `repeat-delay`. The `<svg>` goes in the light DOM, so CSS and `color` reach it as they reach a Lucide icon. It fires `drawcomplete`.

### Server templates, Markdown, anywhere else

```js
import { toSvg, Check } from 'svg-scroll-draw-icons';
toSvg(Check, { size: 20 });                       // Lucide's SVG, as a string
toSvg(Check, { trigger: 'hover' });               // marked to draw: call createIcons() on the page
```

## Triggers

| `trigger` | What draws it | Resting state |
|---|---|---|
| `'scroll'` (default) | The scroll position, as the icon moves from 95% to 65% down the screen (`scrollStart`, `scrollEnd`). Scrolling back undraws it unless `once`. An icon the page ends before finishing is finished at the bottom. | follows the scroll |
| `'view'` | `duration`, once a quarter of it is on screen. Again on each re-entry unless `once`. | empty until seen |
| `'hover'` | `duration`, when the pointer enters it or the button, link, label or summary around it, or when it gets keyboard focus | whole |
| `'click'` | `duration`, on click (of the same element hover listens on) | whole |
| `'mount'` | `duration`, as soon as it is on the page | empty, then whole |
| `'loop'` | `duration`, then holds for `repeatDelay`, and again; paused while off screen | cycling |
| `'none'` | nothing: Lucide's static icon | whole |

With `prefers-reduced-motion: reduce`, every icon just shows, whole, and nothing listens.

## Props

Lucide's props, unchanged:

| Prop | Default | |
|---|---|---|
| `size` | `24` | width and height |
| `color` | `currentColor` | stroke colour |
| `strokeWidth` | `2` | |
| `absoluteStrokeWidth` | `false` | keep the stroke width the same at any size |
| `className` / `class` | | added after `lucide lucide-<name>`, as Lucide does |
| any SVG attribute | | passed through to the `<svg>`; `aria-*`, `role` or `title` drop Lucide's `aria-hidden` |

The draw:

| Prop | Default | |
|---|---|---|
| `trigger` | `'scroll'` | see above |
| `duration` | `800` | ms for the whole icon (all triggers except scroll) |
| `delay` | `0` | ms before drawing |
| `stagger` | `0.85` | the next stroke starts when this fraction of the one before has drawn: `1` one after another, `0` all at once |
| `once` | `false` | draw only the first time |
| `easing` | `'ease-in-out'` (`'linear'` on scroll) | each stroke's easing: `'linear'`, `'ease-in'`, `'ease-out'`, `'ease-in-out'` or a function |
| `scrollStart` / `scrollEnd` | `'top 95%'` / `'top 65%'` | the scroll window, in svg-scroll-draw's `'<icon edge> <viewport edge>'` form |
| `repeatDelay` | `1200` | ms the loop holds the drawn icon |
| `onDrawComplete` | | called when a draw finishes (Vue: `@draw-complete`; element: `drawcomplete` event) |

## Draw order

Each icon draws in an order meant to look designed, not in Lucide's file order. The order is computed at build time and shipped with the icon:

1. **Outline first, details after, dots last.** A closed shape covering most of the icon (a circle, a document, a bell) draws first; strokes under a quarter of the longest one draw after the rest; Lucide's `h.01` dots land last. Inside each group, top to bottom, then left to right.
2. **Arrowheads after their shaft.** A two-segment stroke whose corner sits on the end of another stroke draws right after it, and the shaft runs into the corner. Two heads on one shaft draw together.
3. **Strokes go the way a hand writes them:** left to right when mostly horizontal, else top to bottom. So a check starts at its short stroke.
4. **Rays** (a sun, a loader) draw clockwise from 12 o'clock, each from the centre outward.
5. **Circles start at 12 o'clock and run clockwise.**

The 200 most-used icons (the ones shadcn/ui and app UIs import most: check, x, chevrons, arrows, menu, search, user, settings, bell, calendar…) were reviewed one by one; nine needed a hand-written order (x, circle-x, loader-circle, log-in, trophy, trash, eye-off, power, gift). The list and the overrides are in [`data/`](data); `npm run storyboard` renders every reviewed icon colour-coded by order and frozen at four points of its draw.

## Server rendering

- No DOM at import: every entry is safe to import on a server.
- The server renders the full static SVG. Icons that start empty (`scroll`, `view`, `mount`, `loop`) carry `data-scroll-draw-pending`; with `svg-scroll-draw/no-flash.css` their strokes stay hidden until the script sets the first frame, then the attribute goes. Without JavaScript the icon shows whole.
- `hover`, `click` and `none` render exactly lucide-react's markup.

## Sizes

Measured with esbuild (minified, tree-shaken, frameworks external), Lucide 1.94.0:

| Import | min | gzip | brotli |
|---|---|---|---|
| vanilla: `createIcon` + Check | 11.65 kB | 5.25 kB | 4.78 kB |
| vanilla: `createIcon` + 10 icons | 13.26 kB | 5.90 kB | 5.32 kB |
| React: `<Check />` | 12.34 kB | 5.56 kB | 5.06 kB |
| React: 10 icons | 14.05 kB | 6.25 kB | 5.64 kB |
| Vue: `<Check />` | 11.90 kB | 5.42 kB | 4.98 kB |
| `<draw-icon>` + Check registered | 12.98 kB | 5.65 kB | 5.14 kB |
| `svg-scroll-draw-icons/all` (every icon) | 639 kB | 143 kB | 115 kB |

The shared runtime is about 5.3 kB gzip, 2.7 kB of which is svg-scroll-draw's scroll engine. Each further icon adds about 70–80 B gzip. One icon module is 359 B (median, 198 B gzip). Re-measure with `npm run size`.

## Not yet

- Solid and Angular entries (the vanilla `createIcon` works in both today).
- Morph pairs (`menu` ↔ `x` and friends) with `svg-scroll-draw/morph`.
- A hand-drawn, plotted style.

## Develop

```sh
npm run build        # tsc, then generate the 2,199 icon modules from Lucide
npm test             # pipeline, rules, runtime, server rendering (vitest)
npm run test:e2e     # real browsers (Playwright): order on scroll and hover, reduced motion, geometry
npm run storyboard   # review sheets for the top 200
npm run size
npm run rename -- <new-name>   # the package name lives in package.json; this rewrites every other mention
```

Lucide is pinned (`lucide-react` and `lucide-static` 1.94.0, devDependencies); `scripts/generate.mjs` reads its icons at build time and the tests check every icon and every export name against it. To move to a new Lucide, bump both, rebuild, and run the storyboard for the top 200.

## Licence

The code is MIT ([LICENSE](LICENSE)). The icon shapes are Lucide's, under the ISC licence, and some derive from Feather (MIT); both notices are in [LICENSE-LUCIDE](LICENSE-LUCIDE), which ships in the package.
