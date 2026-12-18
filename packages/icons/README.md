# svg-scroll-draw-icons

Lucide-compatible icons that draw themselves: as they come into view, on scroll, on hover, on click, on mount, or in a loop. All 2,199 Lucide icons, with the same names and props as `lucide-react`, so switching is a search-and-replace. And 20 [morph pairs](#morph-pairs): `<Menu morphTo="x" />`, play into pause, sun into moon, copy into check. Built on [svg-scroll-draw](https://www.npmjs.com/package/svg-scroll-draw). React, Vue, Svelte, plain JavaScript and a `<draw-icon>` web component.

```diff
- import { Check, Menu, ArrowRight } from 'lucide-react';
+ import { Check, Menu, ArrowRight } from 'svg-scroll-draw-icons/react';
```

Your `<Check className="size-4" />` now draws itself once, as it comes into view. Lucide's markup is unchanged: with `trigger="none"` the server HTML is byte-for-byte what lucide-react renders.

> **Lucide-compatible, not Lucide.** The icon shapes are [Lucide](https://lucide.dev)'s, used under its ISC licence (see [Licence](#licence)). This package is not affiliated with or endorsed by Lucide.

## Install

```sh
npm install svg-scroll-draw-icons
```

Optional, recommended with server rendering: import the no-flash stylesheet once. It hides an icon's strokes until the script has set its first frame, so an icon that draws in view, on scroll or on mount never shows whole and then jumps to empty.

```js
import 'svg-scroll-draw/no-flash.css';
```

## Use it

### React (and Next.js)

```jsx
import { Check, Bell, LucideProvider } from 'svg-scroll-draw-icons/react';

<Check />                                  // draws once as it comes into view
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

## Morph pairs

Twenty pairs of icons that morph into each other, stroke by stroke:

| | | | |
|---|---|---|---|
| menu ↔ x | play ↔ pause | sun ↔ moon | eye ↔ eye-off |
| plus ↔ minus | plus ↔ x | chevron-down ↔ chevron-up | check ↔ x |
| copy ↔ check | arrow-right ↔ check | search ↔ x | menu ↔ arrow-left |
| volume-2 ↔ volume-x | lock ↔ lock-open | bell ↔ bell-off | mic ↔ mic-off |
| maximize ↔ minimize | list ↔ layout-grid | wifi ↔ wifi-off | chevron-right ↔ chevron-down |

Import the icon from a `/morph` entry and give it `morphTo`. With `active` it follows your state; without it, a click toggles it.

```jsx
import { Menu, Copy, Play } from 'svg-scroll-draw-icons/react/morph';

const [open, setOpen] = useState(false);
<button onClick={() => setOpen(!open)} aria-expanded={open}>
  <Menu morphTo="x" active={open} />
</button>

<Copy morphTo="check" active={copied} />      // copy feedback
<Play morphTo="pause" />                      // uncontrolled: a click toggles
<Menu morphTo="x" trigger="hover" />          // morphs while hovered
```

```vue
<script setup>
import { ref } from 'vue';
import { Menu } from 'svg-scroll-draw-icons/vue/morph';
const open = ref(false);
</script>

<template>
  <Menu morph-to="x" v-model:active="open" />   <!-- a click toggles, and updates `open` -->
</template>
```

```svelte
<script>
  import { Menu } from 'svg-scroll-draw-icons/svelte/morph';
  let open = $state(false);
</script>

<button onclick={() => (open = !open)}><Menu morphTo="x" active={open} /></button>
```

```js
// Plain JavaScript: the /morph entry's createIcon (the main entry's, plus morphTo).
import { createIcon, Menu } from 'svg-scroll-draw-icons/morph';
const menu = createIcon(Menu, button, { morphTo: 'x' });
menu.set(true);    // morph to the x;  menu.active() → true
```

```html
<!-- The element: register the icon from /morph. -->
<script type="module">
  import { registerIcons } from 'svg-scroll-draw-icons/element';
  import { Menu } from 'svg-scroll-draw-icons/morph';
  registerIcons({ Menu });
</script>
<button><draw-icon name="menu" morph-to="x"></draw-icon></button>
```

- **Props:** every prop of a drawing icon, plus `morphTo` (the other icon's name: `'x'`, `'arrow-left'` or `'ArrowLeft'`), `active` (`true` shows the `morphTo` icon; given, the state is yours and a trigger only calls `onActiveChange`), and `onActiveChange(active)` (Vue: `update:active`, so `v-model:active` works; the element: an `activechange` event, `detail` the state; setting or removing its `active` attribute morphs it). `duration` defaults to 400 for a morph.
- **Triggers:** `click` (the default without `active`) toggles; `hover` morphs while the icon, or the button or link around it, is hovered or focused; `scroll` maps the morph to the scroll window (`scrollStart`, `scrollEnd`); `view` morphs once it is in view (back while it is out of view, unless `once`); `mount` morphs once; `loop` morphs there and back, holding `repeatDelay` at each end; `none` (the default with `active`) waits for `active`.
- **Both ways:** each pair works from either icon: `<X morphTo="menu" />` runs menu ↔ x backwards.
- **At rest it is Lucide's SVG.** The server renders the state the icon is in (with `active`, the other icon: byte for byte lucide-react's). While it morphs, Lucide's elements are hidden and a `<g data-morph>` draws the in-between shapes over them; when it lands, that is gone and the elements are the new icon's, exactly.
- **Reduced motion:** a state change is instant; `scroll`, `view`, `mount` and `loop` show the end state at once.
- **Without `morphTo`** an icon from `/morph` draws like any other.

**How the strokes correspond.** Each pair is written by hand in [`data/morphs.mjs`](data/morphs.mjs): which stroke becomes which (menu's top and bottom bars become the cross; its middle bar shrinks into the centre), which part of a stroke becomes which (eye's outline breaks where eye-off's slash crosses it, and the slash draws in from its end), which strokes turn on the way (plus turns 45° into x; chevron-right a quarter turn into chevron-down), and which grow from a point or shrink into one, fading as they go. At build time `scripts/lib/morph.mjs` turns every pair into strokes of matching cubics with svg-scroll-draw's morph engine (its path reader, its matching by arc length, its alignment of start and direction), so the browser only blends numbers: no path parsing, no matching. `npm run storyboard:morphs` renders every pair frame by frame.

## Triggers

| `trigger` | What draws it | Resting state |
|---|---|---|
| `'view'` (default) | `duration`, once a quarter of it is on screen. Again on each re-entry unless `once`. | empty until seen |
| `'scroll'` | The scroll position, as the icon moves from 95% to 65% down the screen (`scrollStart`, `scrollEnd`). Scrolling back undraws it unless `once`. An icon the page ends before finishing is finished at the bottom. | follows the scroll |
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
| `trigger` | `'view'` | see above |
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
- The server renders the full static SVG. Icons that start empty (`view`, `scroll`, `mount`, `loop`) carry `data-scroll-draw-pending`; with `svg-scroll-draw/no-flash.css` their strokes stay hidden until the script sets the first frame, then the attribute goes. Without JavaScript the icon shows whole.
- A morph icon renders the state it is in, whole, with no marker.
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
| morph, vanilla: `createIcon` + Menu (menu ↔ x, menu ↔ arrow-left) | 17.64 kB | 7.50 kB | 6.85 kB |
| morph, React: `<Menu morphTo="x" />` | 20.09 kB | 8.35 kB | 7.58 kB |
| morph, React: `<Menu />` + `<Copy />` + `<Play />` | 23.23 kB | 9.51 kB | 8.52 kB |
| morph, Vue: `<Menu morph-to="x" />` | 19.21 kB | 8.16 kB | 7.45 kB |
| morph, `<draw-icon morph-to>` + Menu registered | 18.57 kB | 7.84 kB | 7.13 kB |

The shared runtime is about 5.3 kB gzip, 2.7 kB of which is svg-scroll-draw's scroll engine. Each further icon adds about 70–80 B gzip. One icon module is 359 B (median, 198 B gzip). Re-measure with `npm run size`.

Morph pairs cost nothing until you import from a `/morph` entry. The first morph icon adds about 2.8 kB gzip in React (the morph runtime, the component, and the pairs of that icon with the icons they morph into); a pair's own data is 141–720 B gzip (median 310 B), and each icon from `/morph` brings every pair it is in, both ways. The icons from the main entries are the size they were: the morph code is only in the `/morph` modules.

## Not yet

- Solid and Angular entries (the vanilla `createIcon` works in both today).
- More morph pairs, and morphs between any two icons.
- A hand-drawn, plotted style.

## Develop

```sh
npm run build        # tsc, then generate the 2,199 icon modules from Lucide
npm test             # pipeline, rules, runtime, server rendering (vitest)
npm run test:e2e     # real browsers (Playwright): order on scroll and hover, reduced motion, geometry
npm run storyboard   # review sheets for the top 200
npm run storyboard:morphs   # every morph pair, frame by frame (storyboard/morphs.html)
npm run size
npm run rename -- <new-name>   # the package name lives in package.json; this rewrites every other mention
```

Lucide is pinned (`lucide-react` and `lucide-static` 1.94.0, devDependencies); `scripts/generate.mjs` reads its icons at build time and the tests check every icon and every export name against it. To move to a new Lucide, bump both, rebuild, and run the storyboard for the top 200 and the morph storyboard (a pair whose icon changed fails the build if an element is left out of its tracks).

Releases go out from CI with provenance: push a tag `icons-v<version>` (it must match `package.json`) and `.github/workflows/release-icons.yml` builds, runs the unit and browser tests (Chromium, Firefox, WebKit), publishes with npm's trusted publishing and creates the GitHub release. Its manual run is a dry run.

## Licence

The code is MIT ([LICENSE](LICENSE)). The icon shapes are Lucide's, under the ISC licence, and some derive from Feather (MIT); both notices are in [LICENSE-LUCIDE](LICENSE-LUCIDE), which ships in the package.
