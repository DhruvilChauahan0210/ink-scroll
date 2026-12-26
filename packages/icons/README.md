# svg-scroll-draw-icons

Lucide-compatible icons that draw themselves: as they come into view, on scroll, on hover, on click, on mount, or in a loop. 2,212 icons from Lucide 1.96, under the names and props of `lucide-react`, `lucide-solid` and `@lucide/angular`, so for named imports switching is a search-and-replace ([what is not here](#switching-from-lucide)). And 105 [morph pairs](#morph-pairs): `<Menu morphTo="x" />`, play into pause, sun into moon, copy into check, a spinner into a check, a checkbox ticking itself. Built on [svg-scroll-draw](https://www.npmjs.com/package/svg-scroll-draw). React, Vue, Svelte, Solid, Angular, plain JavaScript, a `<draw-icon>` web component, and a [script-tag build](#script-tag-no-build-step) that needs no bundler.

```diff
- import { Check, Menu, ArrowRight } from 'lucide-react';
+ import { Check, Menu, ArrowRight } from 'svg-scroll-draw-icons/react';
```

```diff
- import { Check, Menu, ArrowRight } from 'lucide-solid';
+ import { Check, Menu, ArrowRight } from 'svg-scroll-draw-icons/solid';

- import { LucideCheck, LucideMenu } from '@lucide/angular';
+ import { LucideCheck, LucideMenu } from 'svg-scroll-draw-icons/angular';
```

Your `<Check className="size-4" />` now draws itself once, as it comes into view. Lucide's markup is unchanged: with `trigger="none"` the server HTML is byte-for-byte what lucide-react renders.

- **No Motion (Framer Motion) needed.** The first icon is 6.0 kB gzip in React, runtime included (lucide-react's static one is 1.8), and each further one about 70–80 B ([Sizes](#sizes)).
- **Server rendering.** Icons are plain SVG in the server's HTML, and a React Server Component can render them ([more](#server-rendering)).
- **Drawn when the button, or the whole row or card, is hovered** ([hover hosts](#hover-a-row-or-a-card)).
- **What it is not:** the icons draw their strokes and morph in pairs. They do not each have a movement made for them, a bell that swings or a gear that turns. [lucide-animated](https://lucide-animated.com) is good for that; it uses Motion.

### Switching from Lucide

The package is ESM only. Three things of lucide-react's have no counterpart here: the `icons` object, `lucide-react/dynamic` (`DynamicIcon`, `dynamicIconImports`), and one-file imports such as `lucide-react/icons/check` (use the named import: each icon is its own module, so a bundle carries only those it imports). Icons that Lucide added after 1.94 are not here yet.

> **Lucide-compatible, not Lucide.** The icon shapes are [Lucide](https://lucide.dev)'s, used under its ISC licence (see [Licence](#licence)). This package is not affiliated with or endorsed by Lucide.

### Upgrading from 0.4

- A `view` icon draws once. For 0.4's draw on every return, give it `once={false}`; the same holds for a morph on `view`.
- A morph with `active` now calls `onActiveChange` (Vue `update:active`, Angular `activeChange`) on a click, which 0.4 did only with `trigger="click"`. If your button already changes the state in its own click handler, use one of the two, or `trigger="none"`: with both, one click changes it twice.
- `hover` and `click` also listen on options and on checkbox and radio menu items (and `<draw-icon>` on tabs and menu items), where they listened on the icon itself.
- `createIcon` and `<draw-icon>` with a `morphTo` the icon has no pair for draw the icon; they showed it still.
- Svelte's icon props are checked: a wrong `trigger`, say, is now a type error.

## Install

```sh
npm install svg-scroll-draw-icons
```

Optional, recommended with server rendering: import the no-flash stylesheet once. It hides an icon's strokes until the script has set its first frame, so an icon that draws in view, on scroll or on mount never shows whole and then jumps to empty. If the script has not come after four seconds, the icon shows whole.

```js
import 'svg-scroll-draw-icons/no-flash.css';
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

Icon components, those from `/react/morph` included, hold no hooks, so a React Server Component can render them (`<MorphIcon icon={…}>` used directly needs a `'use client'` file); the drawing part is a client component (`"use client"`), the same split lucide-react uses. Also exported: `Icon` (`<Icon iconNode={…} />`), `createLucideIcon(name, iconNode)` for your own icons (measured in the browser and drawn in element order), and the types `LucideIcon` and `LucideProps`.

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

For your own markup there is also the `draw` action, which takes the icon's data from the main entry: `import { Check } from 'svg-scroll-draw-icons'`, then `<svg use:draw={{ icon: Check, trigger: 'hover' }}>…</svg>`. The action only draws what is there: put the icon's paths inside the `<svg>` yourself (an empty one stays empty).

### Solid

```jsx
import { Check, Bell, LucideProvider } from 'svg-scroll-draw-icons/solid';

<Check size={32} />
<button><Bell trigger="hover" /> Alerts</button>
<LucideProvider size={20} trigger="hover">…</LucideProvider>
```

lucide-solid's names, props (`size`, `color`, `strokeWidth`, `absoluteStrokeWidth`, `nonScalingStroke`, `class`, `width`, `height`), classes (`lucide lucide-check lucide-icon`), `Icon` (`<Icon icon={…} />` or `iconNode`), `LucideProvider`, `LucideContext` and `icons`, plus the draw props and `onDrawComplete`. Solid 1.6 and later (Solid 2 is not supported yet, as by lucide-solid). The components are written with Solid's runtime functions, not JSX, so no compiler step is needed: `renderToString` writes Lucide's markup on the server (SolidStart included) and `hydrate` picks it up. One difference from lucide-solid: it also writes its data's `key` on each element as an attribute; these icons do not.

### Angular

Both of Lucide's Angular APIs, drawing. [@lucide/angular](https://www.npmjs.com/package/@lucide/angular)'s standalone components:

```ts
import { LucideCheck, LucideBell } from 'svg-scroll-draw-icons/angular';

@Component({
  imports: [LucideCheck, LucideBell],
  template: `
    <svg lucideCheck [size]="32"></svg>
    <button><svg lucideBell trigger="hover"></svg> Alerts</button>
  `,
})
```

Any icon by name: `<svg lucideIcon="check">` with `providers: [provideLucideIcons(LucideCheck)]` (or `[lucideIcon]="LucideCheck"`). Defaults for a subtree: `provideLucideConfig({ size: 20, trigger: 'hover' })`. Inputs: @lucide/angular's (`size`, `color`, `strokeWidth`, `absoluteStrokeWidth`, `nonScalingStroke`, `class`, `title`, `aria-hidden`) and the draw's; the `drawComplete` output; `play()`, `seek()` and `progress()` on a template reference.

And [lucide-angular](https://www.npmjs.com/package/lucide-angular)'s module, for apps that use it:

```ts
import { LucideAngularModule, Check, Menu } from 'svg-scroll-draw-icons/angular';

@NgModule({ imports: [LucideAngularModule.pick({ Check, Menu })] })
// <lucide-icon name="check" trigger="hover"></lucide-icon>, or [img]="Check"
```

Signal inputs, standalone, `OnPush`, zoneless-ready; Angular 17.3 and later (tested with 21). The package ships Angular's partial compilation, which your build links, as it does for any Angular library. Server rendering and hydration work: the server writes the icon (marked for the no-flash stylesheet when it starts empty) and the draw starts after hydration, in the browser only.

Differences from Lucide's Angular packages, all small:

- `LucideAngularModule.pick()` provides icons through the same token as `provideLucideIcons()`; in a standalone component, import `LucideAngularModule` and put `provideLucideIcons({ Check })` in its providers (lucide-angular's `{ provide: LUCIDE_ICONS, multi: true, useValue: new LucideIconProvider(…) }` works too).
- `<lucide-icon [img]>` gets the `lucide-<name>` class as well (lucide-angular adds it only with `name`), and an `[img]` bound to nothing renders an empty icon instead of throwing (an unknown `name` throws lucide-angular's error).
- With an `aria-label` or `title`, `aria-hidden` is left out rather than written `"false"`, as lucide-react does.
- A name in `<svg lucideIcon>` also finds icons registered with `registerIcons()` or `svg-scroll-draw-icons/all`.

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

### Script tag (no build step)

One file defines `<draw-icon>` with every icon registered (and the morph pairs), and sets `window.DrawIcons`. No bundler, no modules:

```html
<script src="https://unpkg.com/svg-scroll-draw-icons@0.5.1"></script>
<!-- or https://cdn.jsdelivr.net/npm/svg-scroll-draw-icons@0.5.1 -->

<draw-icon name="check"></draw-icon>
<button><draw-icon name="bell" trigger="hover"></draw-icon> Alerts</button>
<button type="button" aria-label="Menu"><draw-icon name="menu" morph-to="x"></draw-icon></button>

<!-- Lucide's own placeholders work too: -->
<i data-lucide="calendar" data-trigger="hover"></i>
<script>DrawIcons.createIcons();</script>
```

The bare URL serves `dist/cdn/draw-icons.global.js` (the package's `unpkg` and `jsdelivr` fields). It is every icon, so it is large ([Sizes](#sizes)); `dist/cdn/draw-icons.top200.global.js` has the 200 most-used icons and every icon that morphs (265 icons, 105 pairs), at under a third of the size:

```html
<script src="https://unpkg.com/svg-scroll-draw-icons@0.5.1/dist/cdn/draw-icons.top200.global.js"></script>
```

`window.DrawIcons` has the plain JavaScript API (`createIcon`, which takes `morphTo`; `createIcons`, `toSvg`, `registerIcons`, `drawIcon`), `icons` (the registered icons by PascalCase name) and `MORPH_PAIRS`.

### Server templates, Markdown, anywhere else

```js
import { toSvg, Check } from 'svg-scroll-draw-icons';
toSvg(Check, { size: 20 });                       // Lucide's SVG, as a string
toSvg(Check, { trigger: 'hover' });               // marked to draw: call createIcons() on the page
```

## Morph pairs

105 pairs of icons that morph into each other, stroke by stroke, in six groups:

- **Menus and panels** (12): menu ↔ x · plus ↔ minus · plus ↔ x · search ↔ x · menu ↔ arrow-left · chevron-down ↔ x · ellipsis ↔ ellipsis-vertical · ellipsis ↔ x · ellipsis-vertical ↔ x · panel-left-close ↔ panel-left-open · panel-right-close ↔ panel-right-open · log-in ↔ log-out
- **Arrows and chevrons** (11): chevron-down ↔ chevron-up · chevron-right ↔ chevron-down · chevron-left ↔ chevron-right · arrow-up ↔ arrow-down · arrow-left ↔ arrow-right · chevrons-up-down ↔ chevrons-down-up · chevrons-left ↔ chevrons-right · arrow-up-down ↔ arrow-up · arrow-up-down ↔ arrow-down · arrow-up-narrow-wide ↔ arrow-down-wide-narrow · trending-up ↔ trending-down
- **Media and calls** (15): play ↔ pause · volume-2 ↔ volume-x · mic ↔ mic-off · play ↔ square · circle-play ↔ circle-pause · circle ↔ square · repeat ↔ repeat-1 · volume ↔ volume-1 · volume-1 ↔ volume-2 · volume-1 ↔ volume-x · video ↔ video-off · camera ↔ camera-off · screen-share ↔ screen-share-off · phone ↔ phone-off · phone ↔ phone-call
- **Feedback and status** (33): check ↔ x · copy ↔ check · arrow-right ↔ check · check ↔ check-check · copy ↔ copy-check · clipboard ↔ clipboard-check · download ↔ check · upload ↔ check · cloud-upload ↔ cloud-check · send ↔ check · plus ↔ check · refresh-cw ↔ circle-check · loader-circle ↔ circle-check · loader-circle ↔ circle-x · circle-exclamation-point ↔ circle-check · circle-check ↔ circle-x · pencil ↔ check · bookmark ↔ bookmark-check · bookmark-plus ↔ bookmark-check · face-slightly-smiling ↔ face-slightly-frowning · user-plus ↔ user-check · user-plus ↔ user-minus · mail ↔ mail-open · mail ↔ mail-check · bell ↔ bell-ring · bell ↔ bell-dot · badge ↔ badge-check · shield ↔ shield-check · calendar ↔ calendar-check · file ↔ file-check · folder ↔ folder-open · circle-plus ↔ circle-minus · circle-plus ↔ circle-check
- **Toggles** (26): sun ↔ moon · eye ↔ eye-off · lock ↔ lock-open · bell ↔ bell-off · wifi ↔ wifi-off · eye ↔ eye-closed · lock-keyhole ↔ lock-keyhole-open · bluetooth ↔ bluetooth-off · cloud ↔ cloud-off · lightbulb ↔ lightbulb-off · power ↔ power-off · link ↔ link-broken · pin ↔ pin-off · image ↔ image-off · monitor ↔ monitor-off · heart ↔ heart-off · star ↔ star-off · funnel ↔ funnel-x · toggle-left ↔ toggle-right · square ↔ square-check · circle ↔ circle-check · circle ↔ circle-dot · square-check ↔ square-minus · square-plus ↔ square-minus · moon ↔ monitor · sun ↔ monitor
- **Layout and view** (8): maximize ↔ minimize · list ↔ layout-grid · layout-grid ↔ layout-list · rows-2 ↔ columns-2 · maximize-2 ↔ minimize-2 · zoom-in ↔ zoom-out · text-align-start ↔ text-align-center · text-align-center ↔ text-align-end

Names are Lucide's current ones; the old ones work too, as imports and as `morphTo` (`<Smile morphTo="frown" />` is face-slightly-smiling ↔ face-slightly-frowning; `circle-alert` is circle-exclamation-point, `unlink` is link-broken). [/morphing-icons](https://svg-scroll-draw.vercel.app/morphing-icons) shows each with what it is for.

Import the icon from a `/morph` entry and give it `morphTo`. With `active` it follows your state; without it, a click toggles it. The icon is `aria-hidden`, so put it in a real button with a label: the click then works from the keyboard too.

```jsx
import { ArrowRight, Menu, Copy, Play } from 'svg-scroll-draw-icons/react/morph';

const [open, setOpen] = useState(false);
<button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
  <Menu morphTo="x" active={open} />
</button>

// Copy feedback
<button type="button" aria-label={copied ? 'Copied' : 'Copy'} onClick={copy}>
  <Copy morphTo="check" active={copied} />
</button>

// Without `active`, a click on the button toggles the icon; onActiveChange tells you the state.
<button type="button" aria-label={playing ? 'Pause' : 'Play'}>
  <Play morphTo="pause" onActiveChange={setPlaying} />
</button>

// Morphs while the link is hovered or focused
<a href="/next">Next <ArrowRight morphTo="check" trigger="hover" /></a>
```

```vue
<script setup>
import { ref } from 'vue';
import { Menu } from 'svg-scroll-draw-icons/vue/morph';
const open = ref(false);
</script>

<template>
  <!-- a click on the button toggles the icon, and updates `open` -->
  <button type="button" :aria-label="open ? 'Close menu' : 'Open menu'" :aria-expanded="open">
    <Menu morph-to="x" trigger="click" v-model:active="open" />
  </button>
</template>
```

```svelte
<script>
  import { Menu } from 'svg-scroll-draw-icons/svelte/morph';
  let open = $state(false);
</script>

<button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onclick={() => (open = !open)}>
  <Menu morphTo="x" active={open} />
</button>
```

```js
// Plain JavaScript: the /morph entry's createIcon (the main entry's, plus morphTo).
// <button type="button" id="menu" aria-label="Menu" aria-expanded="false"></button>
import { createIcon, Menu } from 'svg-scroll-draw-icons/morph';
const button = document.querySelector('#menu');
const menu = createIcon(Menu, button, {
  morphTo: 'x',
  onActiveChange: (open) => button.setAttribute('aria-expanded', open),
});
// From your own code: menu.set(true) morphs to the x (and does not call onActiveChange); menu.active() is the state.
```

```jsx
// Solid: the same props as React.
import { Menu } from 'svg-scroll-draw-icons/solid/morph';
<button type="button" aria-label={open() ? 'Close menu' : 'Open menu'} aria-expanded={open()} onClick={() => setOpen(!open())}>
  <Menu morphTo="x" active={open()} />
</button>
```

```ts
// Angular: [active] follows your state. With [(active)] a click on the button changes it, so leave out your own (click).
import { LucideMenu } from 'svg-scroll-draw-icons/angular/morph';
// template:
//   <button type="button" [attr.aria-label]="open ? 'Close menu' : 'Open menu'" [attr.aria-expanded]="open" (click)="open = !open">
//     <svg lucideMenu morphTo="x" [active]="open"></svg>
//   </button>
```

```html
<!-- The element: register the icon from /morph. (The script-tag build has them registered already.) -->
<script type="module">
  import { registerIcons } from 'svg-scroll-draw-icons/element';
  import { Menu } from 'svg-scroll-draw-icons/morph';
  registerIcons({ Menu });
</script>
<button type="button" aria-label="Menu" aria-expanded="false"><draw-icon name="menu" morph-to="x"></draw-icon></button>
<script>
  const icon = document.querySelector('draw-icon[morph-to]');
  icon.addEventListener('activechange', (e) => icon.closest('button').setAttribute('aria-expanded', e.detail));
</script>
```

- **Props:** every prop of a drawing icon, plus `morphTo` (the other icon's name: `'x'`, `'arrow-left'` or `'ArrowLeft'`; an old Lucide name works too; an editor offers the icon's pairs, any string is accepted, and a name it has no pair for is a warning in the console and an icon that only draws), `active` (`true` shows the `morphTo` icon; given, the state is yours and a trigger only calls `onActiveChange`), and `onActiveChange(active)` (Vue: `update:active`, for `v-model:active`; Angular: the `activeChange` output, for `[(active)]`; the element: an `activechange` event, `detail` the state; setting or removing its `active` attribute morphs it). `duration` defaults to 400 for a morph.
- **Triggers:** `click` (the default) toggles, or with `active` only calls `onActiveChange`; `hover` morphs while the icon, or the button or link around it, is hovered or focused; `scroll` maps the morph to the scroll window (`scrollStart`, `scrollEnd`); `view` morphs the first time it is in view (`once={false}`: back while it is out of view, and again); `mount` morphs once; `loop` morphs there and back, holding `repeatDelay` at each end; `none` listens for nothing and waits for `active`.
- **Both ways:** each pair works from either icon: `<X morphTo="menu" />` runs menu ↔ x backwards.
- **At rest it is Lucide's SVG.** The server renders the state the icon is in (with `active`, the other icon: byte for byte lucide-react's). While it morphs, Lucide's elements are hidden and a `<g data-morph>` draws the in-between shapes over them; when it lands, that is gone and the elements are the new icon's, exactly.
- **Reduced motion:** a state change is instant; `scroll`, `view`, `mount` and `loop` show the end state at once.
- **Without `morphTo`** an icon from `/morph` draws like any other.

### Loading, then done

A spinner that turns into a check when a promise resolves. CSS turns the loader; once the work is done the current turn finishes, then the ring closes and the check draws.

```jsx
import { useState } from 'react';
import { LoaderCircle } from 'svg-scroll-draw-icons/react/morph';

export function SaveButton({ save }) {
  const [status, setStatus] = useState('');
  const [done, setDone] = useState(false);
  const saving = status === 'Saving…';

  async function onClick() {
    if (saving) return;
    setDone(false);
    setStatus('Saving…');
    try {
      await save();
      setStatus('Saved');
      // With reduced motion nothing turns, so there is no turn to wait for.
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) setDone(true);
    } catch {
      setStatus('Could not save');
    }
  }

  return (
    <>
      <button type="button" aria-disabled={saving} onClick={onClick}>
        Save
        {(saving || status === 'Saved') && (
          <LoaderCircle
            morphTo="circle-check"
            active={done}
            size={18}
            className={done ? undefined : 'icon-spin'}
            // Saved: let the turn finish, so the ring closes from where it started.
            onAnimationIteration={() => status === 'Saved' && setDone(true)}
          />
        )}
      </button>
      <span role="status">{status}</span>
    </>
  );
}
```

```css
.icon-spin { animation: icon-spin 0.8s linear infinite; }
@keyframes icon-spin { to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .icon-spin { animation: none; }
}
```

### How the strokes correspond

Each pair is written in [`data/morphs.mjs`](data/morphs.mjs). Most say only what moves and leave the rest to `auto: true`: a stroke drawn the same in both icons stays, one that has moved slides (the person in user-plus ↔ user-check, the knob of a toggle), strokes that lie along one stroke of the other icon share it out (eye-off's outline pieces, heart-off's), and every stroke left draws itself in along its length (a check, a slash, a bell's rings; a check from its short arm, as a hand writes it) or out the other way; a dot or a tiny circle grows from its centre. The rest are written out: which stroke becomes which (menu's top and bottom bars become the cross; its middle bar shrinks into the centre), which part of a stroke becomes which (eye's outline breaks where eye-off's slash crosses it, and the slash draws in from its end), which strokes turn on the way (plus turns 45° into x; chevron-right a quarter turn into chevron-down), and which grow from a point or shrink into one, fading as they go. At build time `scripts/lib/morph.mjs` turns every pair into strokes of matching cubics (and, for a stroke that draws in, its length for the dash) with svg-scroll-draw's morph engine (its path reader, its matching by arc length, its alignment of start and direction), so the browser only blends numbers: no path parsing, no matching. `npm run storyboard:morphs` renders every pair frame by frame.

## Triggers

| `trigger` | What draws it | Resting state |
|---|---|---|
| `'view'` (default) | `duration`, once a quarter of it is on screen. Once; with `once={false}`, again on each re-entry. | empty until seen |
| `'scroll'` | The scroll position, as the icon moves from 95% to 65% down the screen (`scrollStart`, `scrollEnd`). Scrolling back undraws it unless `once`. An icon the page ends before finishing is finished at the bottom. | follows the scroll |
| `'hover'` | `duration`, when the pointer enters its [host](#hover-a-row-or-a-card) (the button or link around it), or when that gets keyboard focus | whole |
| `'click'` | `duration`, on click (of the same element hover listens on) | whole |
| `'mount'` | `duration`, as soon as it is on the page | empty, then whole |
| `'loop'` | `duration`, then holds for `repeatDelay`, and again; paused while off screen | cycling |
| `'none'` | nothing: Lucide's static icon | whole |

With `prefers-reduced-motion: reduce`, every icon just shows, whole, and nothing listens.

### Hover a row or a card

A `hover` or `click` icon listens on the nearest element around it marked `data-draw-host`; without one, on the nearest button, link, `label`, `summary`, or `role` of button, tab, option or menu item; without that, on itself.

```jsx
<tr data-draw-host>
  <td>Invoice 42</td>
  <td><Download trigger="hover" /></td>   {/* draws when the row is hovered */}
</tr>
```

An icon that draws on `click` belongs in a real `<button>`, so a keyboard can press it.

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
| `once` | `true` for `view`, else `false` | draw only the first time; `once={false}` (Vue `:once="false"`, Angular `[once]="false"`, `<draw-icon once="false">`) draws a `view` icon each time it comes back |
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

The 200 most-used icons (the ones shadcn/ui and app UIs import most: check, x, chevrons, arrows, menu, search, user, settings, bell, calendar…) follow the same rules, except nine with a hand-written order (x, circle-x, loader-circle, log-in, trophy, trash, eye-off, power, gift). The list and the overrides are in [`data/`](data); `npm run storyboard` renders those 200 colour-coded by order and frozen at four points of its draw.

## Server rendering

- No DOM at import: every entry is safe to import on a server.
- The server renders the full static SVG. Icons that start empty (`view`, `scroll`, `mount`, `loop`) carry `data-scroll-draw-pending`; with `svg-scroll-draw-icons/no-flash.css` their strokes stay hidden until the script sets the first frame (four seconds at most), then the attribute goes. Without JavaScript the icon shows whole.
- A morph icon renders the state it is in, whole, with no marker.
- `hover`, `click` and `none` render exactly lucide-react's markup.
- Solid: `renderToString` writes the same, with Solid's hydration keys, and `hydrate` takes it over. Angular: `@angular/platform-server` writes it (the draw starts after the first render, which never runs on the server), and client hydration keeps it.

## Sizes

Measured with esbuild (minified, tree-shaken, frameworks external, production builds), Lucide 1.96.0. The Angular rows go through the Angular linker first, as your build links them; the script-tag rows are the files as they ship:

| Import | min | gzip | brotli |
|---|---|---|---|
| vanilla: `createIcon` + Check | 12.59 kB | 5.60 kB | 5.11 kB |
| vanilla: `createIcon` + 10 icons | 14.20 kB | 6.25 kB | 5.65 kB |
| React: `<Check />` | 13.36 kB | 5.95 kB | 5.44 kB |
| React: 10 icons | 15.08 kB | 6.66 kB | 6.02 kB |
| Vue: `<Check />` | 12.91 kB | 5.82 kB | 5.31 kB |
| Solid: `<Check />` | 13.15 kB | 5.90 kB | 5.41 kB |
| Solid: 10 icons | 14.86 kB | 6.60 kB | 5.97 kB |
| Angular: `<svg lucideCheck>` | 17.09 kB | 6.93 kB | 6.30 kB |
| Angular: 10 icons | 30.72 kB | 9.12 kB | 7.78 kB |
| Angular: `<lucide-icon name>` + `pick({ Check })` | 24.08 kB | 8.43 kB | 7.66 kB |
| `<draw-icon>` + Check registered | 14.00 kB | 6.05 kB | 5.51 kB |
| `svg-scroll-draw-icons/all` (every icon) | 643.38 kB | 143.44 kB | 115.20 kB |
| morph, vanilla: `createIcon` + Menu (menu ↔ x, menu ↔ arrow-left) | 18.85 kB | 7.97 kB | 7.27 kB |
| morph, React: `<Menu morphTo="x" />` | 21.10 kB | 8.86 kB | 8.05 kB |
| morph, React: `<Menu />` + `<Copy />` + `<Play />` | 25.88 kB | 10.53 kB | 9.37 kB |
| morph, Vue: `<Menu morph-to="x" />` | 20.60 kB | 8.72 kB | 7.96 kB |
| morph, Solid: `<Menu morphTo="x" />` | 20.75 kB | 8.80 kB | 8.03 kB |
| morph, Angular: `<svg lucideMenu morphTo="x">` | 26.13 kB | 9.96 kB | 9.06 kB |
| morph, `<draw-icon morph-to>` + Menu registered | 19.79 kB | 8.33 kB | 7.58 kB |
| script tag: `dist/cdn/draw-icons.global.js` (every icon, morphs included) | 748.74 kB | 180.97 kB | 145.53 kB |
| script tag: `dist/cdn/draw-icons.top200.global.js` (265 icons, morphs included) | 166.32 kB | 50.90 kB | 42.74 kB |

Lucide's static icons are smaller. Measured the same way, lucide-react 1.96.0 is 1.8 kB gzip for `<Check />` and 2.6 kB for the same ten icons, against 6.0 and 6.7 kB here, and 8.9 kB for a morph icon.

The shared runtime is about 5.6 kB gzip, 2.6 kB of which is svg-scroll-draw's scroll engine. Each further icon adds about 70–80 B gzip. One icon module is 359 B (median, 198 B gzip). In Solid a further icon costs the same as in React; in Angular about 0.24 kB gzip, since each icon is its own linked component with its elements in its template. Re-measure with `npm run size`.

Morph pairs cost nothing until you import from a `/morph` entry. The first morph icon adds about 2.9 kB gzip in React (the morph runtime, the component, and the pairs of that icon with the icons they morph into); a pair's own data is 141–1,281 B gzip (median 278 B; star ↔ star-off is the largest), and each icon from `/morph` brings every pair it is in, both ways, and no other: `<Menu />` brings menu's two, not all 105. An icon in many pairs costs more: in React they run from 8.7 kB gzip (minus) to 10.8 (check, in nine), median 9.0. Importing all of `/morph` (`import * as`) is 44 kB gzip. The icons from the main entries carry none of it: the morph code is only in the `/morph` modules.

## Not yet

- Solid 2 (lucide-solid is on Solid 1 too).
- Chains of three as one icon (sun → moon → monitor for a light/dark/system switch): today that is three pairs, and `morphTo` names one of them.
- Morphs between any two icons.
- A hand-drawn, plotted style.

## Develop

```sh
npm run build        # tsc, ngc (the Angular entry, partial compilation), then generate the 2,212 icon modules from Lucide, per framework, and the script-tag builds
npm test             # pipeline, rules, runtime, server rendering in each framework (vitest; the Angular tests need the build)
npm run test:e2e     # real browsers (Playwright): order on scroll and hover, reduced motion, geometry, Solid and Angular hydration, the script tag
npm run storyboard   # review sheets for the top 200
npm run storyboard:morphs   # every morph pair, frame by frame (storyboard/morphs.html)
npm run size
npm run rename -- <new-name>   # the package name lives in package.json; this rewrites every other mention
```

Lucide is pinned (`lucide-react`, `lucide-static`, `lucide-solid` and `@lucide/angular` 1.96.0, devDependencies); `scripts/generate.mjs` reads its icons at build time and the tests check every icon and every export name against them. To move to a new Lucide, bump both, rebuild, and run the storyboard for the top 200 and the morph storyboard (a pair whose icon changed fails the build if an element is left out of its tracks).

The Angular components are stamped, one per icon, out of `src/angular/sample/` as ngc compiled it (`scripts/lib/angular.mjs`): a change to the Angular base classes needs no change there.

Releases go out from CI with provenance: push a tag `icons-v<version>` (it must match `package.json`) and `.github/workflows/release-icons.yml` builds, runs the unit and browser tests (Chromium, Firefox, WebKit), publishes with npm's trusted publishing and creates the GitHub release. Its manual run is a dry run.

## Licence

The code is MIT ([LICENSE](LICENSE)). The icon shapes are Lucide's, under the ISC licence, and some derive from Feather (MIT); both notices are in [LICENSE-LUCIDE](LICENSE-LUCIDE), which ships in the package.
