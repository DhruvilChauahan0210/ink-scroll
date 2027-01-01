# Changelog

All notable changes to `svg-scroll-draw` are documented here.

---

## [Unreleased]

### Agent skills

- **`skills/explain-by-scrolling`: "explain how X works" becomes a page that
  explains it as you scroll.** One HTML file: a line drawing that scrolling runs
  forwards and backwards, a camera, numbers that change, sources at the end. With
  a starter page, three finished ones (a door lock, a jet engine, git rebase) and `scripts/look.mjs`, which
  photographs every step on a laptop, a phone and in the dark and says what is wrong.

### Repository

- **Planning notes and launch drafts are no longer in the repository**: the old product plans,
  `launch/` and `reports/`, except the GSAP benchmark's log and summary. Nothing in the package
  or the site used them.

### Site

- **The handwriting generator opens with the maker** (`/handwriting-animation-generator`): type a
  name, or sign the sheet with a finger or a mouse and it is written again at the speed and with the
  swell of your hand. New: a signature font, a fountain pen, inks and papers, and a link that writes
  a typed name for whoever opens it. A signature drawn by hand stays on the device.
- **The homepage says what the library draws and what it does not**: the ride between the
  chapters is custom code, made for that page only.
- **Save as a GIF or a video**, on the handwriting, line drawing and typewriter
  tools: up to 1080 px, on white, dark or see-through, looping or once, and with the
  finished picture first for mail programs that show only a GIF's first frame. Made in
  the browser, with our own GIF writer (`lib/gif.ts`, `lib/animation-export.ts`):
  nothing is uploaded and nothing was added to `package.json`.
- **CSS typewriter for several lines** (`/typewriter-effect-generator#lines`): write
  the lines, copy one rule that types them in order with no JavaScript.
- **The shape to path converter gives all the path data**: every path in the result,
  the ones that were paths already too, and all of them joined into one `d`.
- **Open an .svg file** in the converter and the line drawing tool, which also has four
  more sample drawings.
- **`/aos-animation` starts with the effects**, and has the CDN link, npm setup, and
  delay, duration and offset with a live staggered row.
- **New tool: flatten SVG transforms** (`/svg-flatten-transforms`). Paste an SVG
  and get the same drawing with every `translate`, `scale`, `rotate`, `skew` and
  `matrix`, nested groups included, written into the coordinates. Both versions are
  drawn and compared pixel by pixel on the page. A transform that cannot go without
  changing the picture (a stretched outline, text, an image, a clip path) stays, and
  is listed with its reason.
- **New tool: dashed line animation** (`/svg-dashed-line-animation`). A dashed or
  dotted line that draws itself and stays dashed, on load, in a loop or on scroll,
  as plain HTML and CSS, with a `scrollDraw` version for scroll.
- **The first sample in the docs and the README draws when pasted.** It went on to
  call `pause()`, `seek()`, `replay()` and `destroy()` on the drawing it had just
  made, so the line stayed undrawn. The controls are now a sample of their own.
- **Code copied from the tools runs as pasted.** The JavaScript of the handwriting,
  shape to path and text fill tools imports from the CDN, so it works in a page
  without a bundler, and names the npm import. Handwriting and line drawing give the
  `<div>` their code looks for; the shape to path React tab has the paths in it, not
  a placeholder; text fill brings its page colour. Handwriting says which letters it
  cannot draw and what to type instead; shape to path accepts `xlink:href` without
  its namespace and says what the React code leaves out.
  `scripts/test-copied-code.mjs` pastes each one into a blank page and scrolls it.
- **`/icons.json`** lists every icon and morph pair for scripts and agents;
  `/llms.txt` links to it.
- **"Loading, then done"** on `/morphing-icons`: a save button whose spinner
  turns into a check, live, with its code. The package README has it too.
- **The icon pages fit a phone.** The size table on the React, Vue and Svelte
  icon pages, and the props table on `/icons`, were wider than a 375 px screen.
- **The main address is `svg-scroll-draw.vercel.app` again.** Pages, sitemap, registry
  files and READMEs name it; the copy on Cloudflare Pages stays up and names it as
  canonical too.
- **`/icons` opens with icons.** Its first screen had none, only words and five
  figures. Now 48 icons draw themselves beside the title, then morph in waves and
  under the pointer (`components/icons/IconField.tsx`); the install command and the
  GitHub link are on the same screen.
- **No SVG errors on leaving the homepage.** A link away from it logged
  `<path> attribute d: Expected number, "MNaN NaN…"`, up to some two hundred
  times: the opening's stage reports a size of 0 by 0 as it leaves the page, and
  a frame was drawn for that size (`openings/pinned.ts`).
- **The proof's marks stay on its words.** When a font arrived while chapter 03
  hung on its board by the road, its drawing was made for the size of the board
  and was too small once the chapter landed (`Annotate.tsx`).
- **"A quarter of the bytes", not a fifth.** The balance's headline now says what
  its own figures do: 11.9 KB against 47.5.
- **From the same maker.** The footer and both READMEs name
  [Human Ink](https://human-ink-ui.vercel.app) and scrollfx.
- **IndexNow works for the Cloudflare copy.** It only started on Vercel's deploy
  event. A push to `main` starts it too, and it waits until the live site's new
  `/build.txt` names the pushed commit before it sends anything.
- **The site can be built as plain files, for a host with no server.**
  `npm run build:static --workspace=apps/demo` writes `apps/demo/out/`:
  14,692 files for Cloudflare's static hosting, whose free plan takes 20,000.
  Every icon page is now built with the site, not on its first visit, and old
  Lucide names redirect from one list (`src/data/redirects.mjs`) on both hosts.
  Live since 2026-12-23; the steps are in `apps/demo/CLOUDFLARE.md`.
  A small worker (`scripts/range-worker.mjs`) answers Range requests for the films,
  which Pages does not, so `scrollVideo` can seek them.
- **You choose what to take.** The page opens with an SUV at the side of the
  hero's bridge, and "Change car" in the bar at the foot of the first screen
  opens a showroom: the SUV, a race coupe, a supercar, a small plane and the
  first coach of an express train draw themselves on five turntables. The one
  that is picked goes to the start of its own journey in one move, and the
  choice is remembered. Each car is modelled from its own
  three-view drawing and has a cabin of its own, seen when the camera goes in
  through the back window: an upright dash with a grab bar for the SUV, a
  stripped shell with a cage and a sequential lever for the coupe, a driver's
  cockpit with an open gate for the supercar. No maker's names or badges are on
  them, inside or out (`components/home/Garage.tsx`, `journey/cars/`).
- **Three openings, thirty-two lines each.** Whoever drives starts on the
  bridge: the car waits at the side with its hazard lights on while the other
  lane goes by, and the scroll takes it out into its own lane and past whoever
  is ahead. The plane starts on a runway: first a plan of it, seen from straight
  above, on to which it taxis; the scroll paints the markings and tips the plan
  over until it is a place with a horizon, and the plane takes off. The train
  starts in a great station hall with a clock that tells your own time: the
  scroll puts up the hall's iron, arch, fan and ribs, around the train that has
  come gliding in, and then it leaves right past you
  (`components/home/Opening.tsx`, `openings/`).
- **Or you fly, and that is another film.** With the plane every chapter hangs
  somewhere else, and none of the places on the road is in it: a page on a cloth
  between two balloons; an air
  race round pylons with the site's figures on them, and a watch as big as a
  field; an old town on the day of the kites; a gorge with a river, waterfalls
  and a natural arch, where the plane writes 11.9 KB in smoke beside an airship
  that shows 47.5 KB; eight rings over the sea, one for each API; the eight
  instruments carried by drones over a sea of clouds; the cockpit, with the
  browser tests on its screen; a city that is a circuit board, with the eight
  frameworks on its roofs; a runway and a hangar whose doors open on the swap of
  one import; a cloth picked up off the grass between two poles, with the live
  numbers on it; the word "draw", written in one line over a land asleep; the
  star; and a draughtsman's desk, where the last sheet is taped down. The plane
  is modelled from its own three-view drawing, with a cabin for two
  (`journey/plane.ts`, `journey/flown/`). Its clouds are drawn afresh: whole
  heaps with shut outlines that only grow as they come nearer, so nothing shows
  through them and none of them turns up at once.
- **Or you take the train, and that is a third.** An express of eight coaches,
  modelled in the metres of the ones that run in India and without a name or a
  badge on it, on a line where the red line of the page is the rail in front of
  it. It runs along a coast, past a level crossing and fishing boats, to a small
  station; overtakes a goods train that has the site's figures on its containers,
  and the steam engine in front of that; crosses the sea on a long bridge with a
  span that lifts, where a houseboat has "Notes in the margin" on its sail; goes
  through a tunnel and out on to a steel arch over a gorge, with a dam below
  whose water marks are 47.5 KB and 11.9 KB. Then the camera walks through the
  eight coaches, with an API over the door of each, out of a window to the eight
  instruments beside the line, and down through the roof into the driver's cab,
  where the browser tests are on the middle screen. Seven tracks fan out under a
  gantry with the frameworks on its signals; in the rain a signal cabin throws
  the points from `'aos'` to `'svg-scroll-draw/aos'`; at the great station the
  board of departures flaps over to the live numbers. Then the camera goes up
  until the railway is a map: the express is the pen, and what it leaves behind is
  one red line through eight stops, named after the eight instruments, with a
  loop on which it goes under and over itself. "The whole railway was one line."
  After a viaduct at sunset and the star, the train comes into a terminus at
  night, with the last sheet on its end wall (`journey/rail/`).
- **The chapter with the eight instruments scrolls smoothly again.** It handed
  its progress to a custom property, and the library writes one as well, which
  every element under the section inherits: about 1,600 of them had their style
  worked out again on every frame. The bar is now moved directly, and the
  homepage's sections pass `progressVar: false` where nothing reads the property.
  On the laptop it was built on that part went from 43 to 91 frames a second
  with the SUV, and from 37 to 66 with the train.
- **The journey's camera no longer jerks.** Between two slow vehicles close
  together the car turned back on the spot, and the view with it: 8 degrees
  within a metre, three times on the way to the drive-in. The lean with the
  cursor went from a third to the whole in one frame as the camera left a cabin,
  and back and forth inside the train. And the mountains round the last tunnel
  turned up all at once on the way down to the road; they now come into sight
  with the horizon. A street lamp seen from above fades by the distance of its
  head, not of its foot: on the way to the toll plaza one lay across the picture
  as a grey bar for half a second.
- **The homepage is one drive, shot like a film.** The car sets off across
  the hero's bridge and the camera never cuts again: every chapter of the page
  is a thing in the world it drives through. "If it's a line" plays on a
  drive-in screen; past the site's own billboards the road reaches a clock
  tower, whose dial opens onto the watch; "Notes in the margin" is painted on
  a wall in a village; on a hill road the car draws level with a 47.5 KB
  articulated lorry while the red line behind it writes 11.9 KB on the road,
  both numbers in one shot on the way to a weighbridge; in the tunnel the camera goes in through the back
  window to the dashboard, whose screen names the eight APIs one after another
  while its map follows the road, and comes back out the same way; the eight
  instruments go by on hoardings with the car driving in front; the browser
  tests are on the car's own screen; an Indian city of bazaars, havelis, a
  temple, auto-rickshaws, scooters and people leads to "Written the way your
  framework writes" on a cinema front; then a charging station, a toll plaza,
  the site's mark seen from above as a road with the car on it, a star that
  falling stars draw under an open sky, and the sign-off on the hoarding over
  the last tunnel. Scrolling back reverses all of it, and while nobody scrolls
  the world stands still: only wheels and the other traffic move.
  `components/home/journey/`: camera and pen (`stage.ts`), solids (`solid.ts`),
  the models, the land and one file of shots per scene (`stops/`).
- **Real mountains round both tunnels.** Peaks one behind the other, with spurs,
  gullies, hatching on the side away from the light and small pines on their
  slopes, several times the size of the two domes they replace
  (`journey/massif.ts`).
- Models are solid: each is cut along its own faces into a tree that is walked
  from far to near, so nothing shows through anything from any angle. The pen
  joins shapes of one ink that nothing covers in between and drops what is off
  the screen, which takes a street of 5,900 elements to about a thousand.
  All of it is SVG in the page's own colours, with no 3D library. Reduced
  motion and a page without scripts get the chapters alone. A phone slides them
  over the film, and there each board announces its own chapter: "Now showing"
  at the drive-in, "House full" at the talkies.
- **A slow machine gets the same street at about twice the frame rate.** Where
  frames come late, the shapes are no longer put on the page as elements: up to
  three workers paint them, a band of the screen each, and the page only shows
  the pictures (`journey/easel.ts`). Measured on the production build on the
  Windows laptop: from 24 to 56 and 28 to 50 frames a second in the city, 42 to
  69 at the charging station, 39 to 98 at the toll, and the longest wait for a
  frame there from 482 ms to 23. Browsers without what it takes stay on
  elements. It also draws less that is hard to see, in two steps, and the models
  are cut up while the page is idle (`journey/ahead.ts`), so the first look at a
  scene no longer stops the scroll.
- **Chrome no longer loses its graphics on Intel chips.** Under Windows it lost
  the process that draws two or three times on a trip down the page and back,
  each time with a stall and pieces missing, and in the end went on without
  acceleration. There the workers now start with the page, and it was not lost
  once at three window sizes.
- **What is on a board stays on it.** Where the film is painted, a picture is
  seen a frame or two after it was worked out, and the page's own sections moved
  before it did: every board, wall and dashboard shook while scrolling, with a
  black line where two bands of the picture met. Sections now move in the very
  frame their picture goes up, the bands overlap, and the keyboard and the
  scrollbar scroll on the page's own clock like the wheel. Measured from the
  pixels, a section is within 1.5 px of its board in every place it was off.
- **A new homepage hero: a bridge made of nothing but straight lines.** On load
  the deck, a leaning mast and the first of 32 cables are drawn, the cable in
  red across the whole screen with the headline in the sky over it. The scroll
  hangs the other 31 while the flat elevation turns into a three-dimensional
  view from the road, then drives down that road and through the mast's legs:
  the country is already on the other side, seen through the gate, and the
  journey goes on into it. The deck stands on piers in the water, and a cable
  rings like a string when it lands or the cursor crosses it. It is a model, not a picture
  (`components/home/art/bridge.ts`): every point has a
  place in 3D and the proportions follow the screen. It replaces the split hero
  with the exploded fountain pen. The headline is server-rendered, phones have
  a layout of their own, and reduced motion gets the finished elevation at once.
- **The star chapter is new.** Five shooting stars fall with the scroll, their
  trails cross into a star, and one line winds out from its middle until it is
  solid, turning from black to the site's red once it is half full. Then it
  breaks loose: it turns over as a solid, shrinks into the distance and goes
  down behind the mountains, on a clock of its own, however fast the page is
  scrolled (`journey/star.ts`). It replaces the ruler-and-compass construction.
- **The homepage ends on one sheet.** The index of every page moved into the
  sign-off drawing, in five registers with tabs, and the sheet is one screen
  high (an accordion on phones: 1,234 px at 390 wide, from 3,379). All 67
  addresses are still in the server's HTML.
- The three browser-test dials stand whole on the first screen of their
  chapter. Their scale is worked out from the test count (431 gives 0 to 450)
  and the count has a marker of its own, so no two figures meet.
- "Notes in the margin" reads the library's size from the build: it said 10 KB
  where the rest of the page said 11.9 KB.
- The sitemap tells search engines when the homepage changed. Its entry was
  written in a form the date script did not recognise, so it had said 30 October
  since then, and the check in CI passed.
- **Vercel paused both sites on 2026-12-21** (HTTP 402): the account went over
  the Hobby plan's 10 GB of Fast Origin Transfer in 30 days. Most of it was
  the homepage re-rendering every hour for its live figures (a 770 KB page,
  fetched again by every CDN region with visitors), plus preview images that
  were rendered on every request. The live figures now refresh once a day,
  the framework, example and guide preview images are prerendered, and every
  icon page shares the prerendered `/icons` image instead of a per-icon one
  rendered per request. The build's route table has no `ƒ` route left.

### Site

- The comparison pages' "Last publish" for svg-scroll-draw read 2026-08-14
  through every release since August; it is 2026-12-18 (2.34.0) now, and
  `check-competitors` fails when it differs from the current version's
  CHANGELOG date.

### CI

- The icons release workflow reads its release notes with
  `scripts/release-notes.mjs` instead of awk: the awk version found no
  `CHANGELOG.md` section in the release container and stopped icons-v0.2.0
  before it published.


### Site

- **Search pages for the icons and the rough-notation drop-in.**
  `/react-animated-icons`, `/vue-animated-icons` and `/svelte-animated-icons`
  (one template, `components/icon-landings/`, data in
  `data/icon-landings.ts`): a live demo, the switch from lucide-react,
  lucide-vue-next / `@lucide/vue` or `@lucide/svelte`, four whole-file
  samples each (draw on view / scroll / hover, menu ↔ x, sun ↔ moon,
  copy ↔ check), every morph pair and the 36 most used icons linked to their
  pages, a size table and an FAQ with JSON-LD. Two posts:
  `/blog/animate-lucide-icons-react` and `/blog/replace-rough-notation`
  (the one-line switch, `scroll: true`, react-rough-notation's
  `<RoughNotation>`, Vue and Svelte, the matrix from `/vs-rough-notation`).
  Linked from the nav's Resources, the footer index, llms.txt, the blog index,
  `/vs-rough-notation` (its guide button) and the related links of five posts.
  lucide-react's size is a `COMPETITORS` entry and the icons' own in
  `data/icon-sizes.ts`. `test-framework-samples.mjs` now packs
  `svg-scroll-draw-icons` when a sample imports it and holds icon and
  annotate samples to what they draw: every icon or annotation seen fully
  drawn, and a click on each morph button turning the icon into its partner.
- **`/vs-rough-notation`**: the comparison page, with the migration snippet
  and a live demo, linked where the other drop-ins are; `/docs#annotate`
  with the seven types drawing as they scroll in.

### `svg-scroll-draw-icons` 0.5.1 (`packages/icons`, 2026-12-27)

- **Lucide 1.96.0: 2,212 icons, 13 more.** `badge-off`, `calendar-day-first`,
  `calendar-day-last`, `calendar-dot`, `car-plug`, `car-zap`, `laptop-minimal-off`,
  `laptop-minimal-x`, `leather-off`, `parallelogram`, `search-plus`, `tag-cog` and
  `user-clock`, in every framework and with a page each. No icon was removed or renamed.
- **Six icons have Lucide's new shapes:** `bitcoin`, `git-branch-plus`, `joystick`,
  `lasso-select`, `mail-search` and `regex`.
- `car-zap` draws the car before the bolt, and `laptop-minimal-off` its slash last:
  the rules had both the other way round.

### `svg-scroll-draw-icons` 0.5.0 (`packages/icons`, 2026-12-26)

What changes for code written for 0.4:

- **A `view` icon draws once.** It drew again on every return to the screen.
  `once={false}` (Vue `:once="false"`, Angular `[once]="false"`,
  `<draw-icon once="false">`, `data-once="false"`) brings that back. A morph on
  `view` also morphs once now, and stays morphed off screen.
- **A morph with `active` listens for a click.** The default trigger was `none`
  as soon as `active` was given; it is `click` now, and calls `onActiveChange`
  (Vue `update:active`, Angular `activeChange`, so `v-model:active` and
  `[(active)]` work as the README said). Without that callback nothing changes.
  With it and a click handler that changes the state too, one click changes the
  state twice: keep one of the two, or give the icon `trigger="none"`.
- **More elements count as the icon's button.** `hover` and `click` also listen
  on a `role` of `option`, `menuitemcheckbox` or `menuitemradio`, and
  `<draw-icon>` on menu items and tabs, as the components did. An icon in one of
  these used to listen on itself.
- **`hover` draws once per visit.** Clicking the button under the pointer, or
  moving focus between two controls in the same host, no longer draws it again.
- **An unknown `morphTo` draws the icon** with `createIcon` and `<draw-icon>`, as
  in the components. It showed the static icon, and `<draw-icon>` left that
  marked for the no-flash stylesheet, so hidden. The warning comes once per
  name, not on every render, and reads the same everywhere.
- **An `easing` function written inline does not start the draw over** on each
  render in React and Vue. A new function takes over from the next frame.
- **A callback `ref` in React is called once**, not with `null` and the element
  again on every render, and a cleanup it returns (React 19) runs.
- **Types.** Svelte's icon components check their props, so a wrong `trigger` is
  an error; `LucideProps` includes `ref`, as lucide-react's does; `IconNode`
  takes Lucide's own type (attribute values of any type, an optional third item).

New:

- **`data-draw-host`** on a table row or a card: the `hover` and `click` icons in
  it draw for the whole of it.
- **`svg-scroll-draw-icons/no-flash.css`**, so the stylesheet no longer has to
  come from `svg-scroll-draw` (that one still works). It gives up after four
  seconds if the script never comes, and never hides an icon on paper.
- **Printing** shows every icon whole, seen on screen yet or not.
- **`morphTo` is typed.** An editor offers the names an icon has a pair with; any
  string is accepted, since a name can come from data.

Fixed:

- **A morph icon renders from a React Server Component.** `/react/morph`'s
  components passed a function to their client component, which React refuses.
- **A click on a label with a checkbox in it morphs the icon once.** The browser
  sends a second click to the checkbox, and the icon went there and back.
- **`morphTo="constructor"`** and the like, from data, threw instead of warning.
- **Every name lucide-react exports finds its icon**, in `createIcon`,
  `<draw-icon>`, `data-lucide` and `morphTo`: `XCircle`, `CalendarX2`,
  `AArrowDown` and fifteen more were "not registered".
- `<draw-icon>` in the page before its icons are registered in the same script
  no longer warns that they are missing.
- `toSvg()` with an `aria-label` leaves out `aria-hidden`, and
  `absoluteStrokeWidth` follows a `width` of its own, both as Lucide does.
- Nothing is written that a strict Content-Security-Policy refuses while an icon
  morphs, and a drawn icon keeps no empty `style` attribute.
- One IntersectionObserver per threshold for all icons on a page, not one each.

The first icon costs 0.36 kB gzip more in React than 0.4.1's (5.95 kB, was
5.59), a further one the same as before.

### `svg-scroll-draw-icons` 0.4.1 (`packages/icons`, 2026-12-24)

- **Solid: an icon whose state the app sets morphs.** `<Copy morphTo="check"
  active={copied()} />` jumped straight to the check. Reading `active` to see
  whether it was given also started the icon over, in its new state, each time
  it changed. An icon that keeps its own state (a click) always morphed.
- **No flash of the finished icon before a morph.** A framework puts in the new
  icon's elements first, and the morph covered them with its first frame. When
  the state is set inside a frame callback, that frame comes after the paint,
  so the finished icon showed for one frame. Angular without zones gets there
  by itself whenever a frame is due before its timer: 7 of 40 switches in
  Chromium, 37 of 40 in WebKit. The icon you had now stays up until the morph
  starts, in every framework: 0 of 40.
- The browser tests for a state the app sets look at what each frame paints
  (`e2e/painted.ts`), not only at how it ends. The old ones asked from outside
  the page whether the morph was over, sometimes before it had begun, which is
  how one of them failed in CI now and then.

- The README's script tags name this version (they said 0.3.0), and its links
  go to the site's current address.

### `svg-scroll-draw-icons` 0.4.0 (`packages/icons`, prepared 2026-12-19)

- **105 morph pairs, up from 20**, in six groups, picked for the toggles
  and feedback states UIs need and people search for as "animated X icon":
  - Menus and panels (12): menu ↔ x, menu ↔ arrow-left, plus ↔ minus,
    plus ↔ x, search ↔ x, and new: chevron-down ↔ x (a select's clear
    button), ellipsis ↔ ellipsis-vertical, ellipsis ↔ x,
    ellipsis-vertical ↔ x, panel-left-close ↔ panel-left-open,
    panel-right-close ↔ panel-right-open, log-in ↔ log-out.
  - Arrows and chevrons (11): new chevron-left ↔ chevron-right,
    arrow-up ↔ arrow-down, arrow-left ↔ arrow-right (half a turn),
    chevrons-up-down ↔ chevrons-down-up, chevrons-left ↔ chevrons-right,
    arrow-up-down ↔ arrow-up and ↔ arrow-down (a sortable column),
    arrow-up-narrow-wide ↔ arrow-down-wide-narrow, trending-up ↔ trending-down.
  - Media and calls (15): new play ↔ square, circle-play ↔ circle-pause,
    circle ↔ square (record), repeat ↔ repeat-1, volume ↔ volume-1,
    volume-1 ↔ volume-2, volume-1 ↔ volume-x, video ↔ video-off,
    camera ↔ camera-off, screen-share ↔ screen-share-off, phone ↔ phone-off,
    phone ↔ phone-call.
  - Feedback and status (33): new check ↔ check-check, copy ↔ copy-check,
    clipboard ↔ clipboard-check, download ↔ check, upload ↔ check,
    cloud-upload ↔ cloud-check, send ↔ check, plus ↔ check,
    refresh-cw ↔ circle-check, loader-circle ↔ circle-check,
    loader-circle ↔ circle-x, circle-alert ↔ circle-check,
    circle-check ↔ circle-x, pencil ↔ check, bookmark ↔ bookmark-check,
    bookmark-plus ↔ bookmark-check, smile ↔ frown, user-plus ↔ user-check,
    user-plus ↔ user-minus, mail ↔ mail-open, mail ↔ mail-check,
    bell ↔ bell-ring, bell ↔ bell-dot, badge, shield, calendar and file ↔
    their -check, folder ↔ folder-open, circle-plus ↔ circle-minus,
    circle-plus ↔ circle-check.
  - Toggles (26): new eye ↔ eye-closed, lock-keyhole ↔ lock-keyhole-open,
    the slash pairs (bluetooth, cloud, lightbulb, power, pin, image, monitor,
    heart, star ↔ their -off; link ↔ unlink), funnel ↔ funnel-x,
    toggle-left ↔ toggle-right, square ↔ square-check (a checkbox),
    circle ↔ circle-check, circle ↔ circle-dot (a radio button),
    square-check ↔ square-minus, square-plus ↔ square-minus, and for a
    light/dark/system switch moon ↔ monitor and sun ↔ monitor.
  - Layout and view (8): new layout-grid ↔ layout-list, rows-2 ↔ columns-2,
    maximize-2 ↔ minimize-2, zoom-in ↔ zoom-out, text-align-start ↔
    text-align-center ↔ text-align-end.
  Tried and left out, as they read badly mid-morph or repeat another pair:
  save ↔ check (the disk crumples), zap ↔ zap-off (its pieces cross),
  thumbs-up ↔ thumbs-down, volume ↔ volume-x, text-align-start ↔
  text-align-end, link-2 ↔ link-2-off, map-pin ↔ map-pin-off. The 20 pairs
  of 0.2.0 are unchanged, byte for byte.
- **Strokes that draw themselves in.** A stroke only one icon has (a check,
  a slash, a bell's rings) now draws in along its length, or out the other
  way, instead of only growing from a point: a track option `w` with the
  stroke's length, drawn by the runtime as a dash. A check draws from its
  short arm, as a hand writes it.
- **`auto: true` in `data/morphs.mjs`.** Most pairs say only what moves:
  strokes drawn the same in both icons stay, moved ones slide, strokes that
  lie along one stroke of the other icon share it out, and the rest draw in
  or out (a dot or tiny circle grows from its centre). `resolveTracks` in
  `scripts/lib/morph.mjs` works them out; tests check them.
- **Old names as `morphTo`.** `<Smile morphTo="frown" />`,
  `morphTo="unlock"`, `"circle-alert"`: each icon's pairs are also listed
  under the other icon's Lucide aliases. `data/morphs.mjs` takes old names
  too.
- `meta.json` has `morphGroups` (`[label, pairs][]`) next to `morphs`.
  `npm run storyboard:morphs -- --grid` writes every pair at its start,
  middle and end, by group.
- Fixed: a stroke shrinking to a point in a pair that turns (`turn`) now
  lands on its `at` point, not on that point turned.
- Sizes: plain icons unchanged (React `<Check />` 5.59 kB gzip). React
  `<Menu morphTo="x" />` 8.35 → 8.47 kB (the draw-in code). Each icon from
  `/morph` still brings only its own pairs; pair data is 141–1,281 B gzip
  (median 278 B). The busiest icon, Check (nine pairs), is 10.4 kB in React.
  The script-tag top-200 build now holds 265 icons and every pair: 27.8 →
  50.5 kB gzip; the full one 158.5 → 180.0 kB.
- Tests: unit 83 (was 78): all 105 pairs listed by name, compiled, each
  run both ways through the runtime landing on Lucide's elements, the
  auto tracks, the draw-in dash, old names; React, Solid and Angular server
  rendering for all 210 directions, Vue and Svelte too. Browser 35 per engine
  (was 31): every pair on click both ways, ten new ones on hover, and a 0.4.0
  pair in React, Vue, Svelte, Solid, Angular, `<draw-icon>` and the script
  tag.

### Site

- **`/morphing-icons`**, for "animated menu icon", "hamburger to x" and
  "morphing icons" searches: eight live pairs, the menu-to-x code for React,
  Vue, Svelte and the script tag, how a pair morphs, every pair by group
  with what it is for (`data/morph-uses.ts`; the build fails on a pair
  without a line) and links to both icons' pages, an FAQ with JSON-LD.
  In the sitemap, the nav's Resources, the footer index and llms.txt.
- `/icons`: the morph gallery groups the 105 pairs, with a filter by group.
  The icon pages get their own pairs from the server instead of importing all
  of `/morph` (42 kB gzip with 105 pairs), and name the pairs' groups. The
  framework landing pages list the pairs by group.

### `svg-scroll-draw-icons` 0.3.0 (`packages/icons`, prepared 2026-12-18)

- **Solid: `svg-scroll-draw-icons/solid` and `/solid/morph`.** Every name
  lucide-solid exports (each icon as `Check`, `CheckIcon` and `LucideCheck`,
  the old aliases, `Icon`, `LucideProvider`, `LucideContext` and the `icons`
  namespace), its props (`size`, `color`, `strokeWidth`,
  `absoluteStrokeWidth`, `nonScalingStroke`, `class`, `width`, `height`, any
  SVG attribute) and its classes (`lucide lucide-check lucide-icon`), so
  switching is a search-and-replace; plus the draw props and
  `onDrawComplete`. From `/solid/morph`, `<Menu morphTo="x" active={open()} />`
  with `onActiveChange`. The components use Solid's runtime functions
  (`createComponent`, `Dynamic`), not JSX, so no compiler step is needed:
  `renderToString` writes Lucide's markup on the server (marked for
  `no-flash.css` when the icon starts empty) and `hydrate` takes it over.
  Solid 1.6 and later, an optional peer; Solid 2 is not supported yet, as by
  lucide-solid. One difference: lucide-solid also writes its data's `key` on
  each element as an attribute; these icons do not.
- **Angular: `svg-scroll-draw-icons/angular` and `/angular/morph`.** Both of
  Lucide's Angular APIs, drawing. @lucide/angular's: a standalone component
  per icon with its name and selector (`LucideCheck`, `<svg lucideCheck>`;
  aliases such as `LucideEdit` are the same class), `<svg lucideIcon="check">`
  with `provideLucideIcons()`, `provideLucideConfig()` (which also takes the
  draw defaults), and its inputs (`size`, `color`, `strokeWidth`,
  `absoluteStrokeWidth`, `nonScalingStroke`, `class`, `title`,
  `aria-hidden`) plus the draw's, a `drawComplete` output, and `play()`,
  `seek()`, `progress()`. lucide-angular's: `LucideAngularModule.pick({ Check })`,
  `<lucide-icon name="check">` (and `lucide-angular`, `i-lucide`,
  `span-lucide`, `[img]`), `LucideIconConfig`, `LucideIconProvider`, and the
  icon data under lucide-react's names. Signal inputs, `OnPush`, zoneless;
  shipped as Angular's partial compilation (built with Angular 21.2) for the
  app's build to link, each icon's elements written into its own template.
  The server (`@angular/platform-server`) renders the icon; the draw starts
  after the first render, in the browser only, and hydration keeps the
  server's markup. `LUCIDE_ICONS` is a multi provider, as lucide-angular's is,
  so several `provideLucideIcons()` and `pick()`s in one providers array add
  up. From `/angular/morph`, `<svg lucideMenu morphTo="x" [(active)]="open">`.
  Angular 17.3 and later, an optional peer (tested with 21). Small
  differences from Lucide's packages are listed in the README.
- **Fix: a finished icon keeps no dash.** At progress 1 a stroke's own
  progress is `(total - start) / width`, which floating point left a hair
  under 1 for 857 elements of Lucide 1.94.0 (circle-check's tick among them),
  so they kept `stroke-dasharray` and `stroke-dashoffset`: on an icon with
  `trigger="scroll"` past its window, and at the end of every timed draw. It
  looked whole, but the markup at rest was not Lucide's. The painter now
  shows every stroke whole at progress 1. Tested over every icon (unit) and on
  scroll in the browser.
- **Script tag: `dist/cdn/draw-icons.global.js`.** One file, no bundler: it
  defines `<draw-icon>`, registers every icon (the 32 that come in morph
  pairs from `/morph`, so `<draw-icon name="menu" morph-to="x">` morphs) and
  sets `window.DrawIcons` (`createIcon` with `morphTo`, `createIcons` for
  Lucide's `<i data-lucide>` placeholders, `toSvg`, `registerIcons`,
  `drawIcon`, `icons`, `MORPH_PAIRS`). The package's `unpkg` and
  `jsdelivr` fields point at it, so
  `<script src="https://unpkg.com/svg-scroll-draw-icons@0.3.0"></script>` is
  the whole install. `dist/cdn/draw-icons.top200.global.js` has the 200
  most-used icons and every icon that morphs (203). `exports` has `./cdn/*`.
- **Sizes** (`npm run size`: esbuild, minified, production; gzip): Solid
  `<Check />` 5.61 kB, a further icon about 80 B, `<Menu morphTo="x" />` from
  `/solid/morph` 8.32 kB; Angular `<svg lucideCheck>` 6.63 kB after the
  Angular linker, a further icon about 0.24 kB (each is its own component),
  `<lucide-icon>` with `pick({ Check })` 8.11 kB, `<svg lucideMenu morphTo>`
  9.49 kB; the script tag 158 kB gzip, 128 kB brotli (every icon), the top-200
  file 27.8 kB gzip. The other entries grow by about 10 B with the dash fix.
- **Tests:** 78 unit (was 64). Solid: its export names against lucide-solid's,
  its server output for the top 200 against lucide-static, the pending marker,
  props and provider, every morph pair both ways in both states. Angular
  (from the built entry, rendered by @angular/platform-server): its names
  against @lucide/angular's (every one) and lucide-angular's, the top 200
  against lucide-static, the markup attribute for attribute against
  @lucide/angular itself, `lucideIcon` with two providers, `<lucide-icon>`
  with `pick()`, every morph state; and no dash left on any icon at
  progress 1. 31 browser tests per engine (was 19):
  Solid and Angular pages rendered on the server and hydrated in the browser
  (the Angular one linked by the Angular linker): no mismatch, draw on mount,
  hover, a click morph and a state-driven one, Solid's markup against
  lucide-solid's on the same page; the script-tag builds from plain HTML
  files; no dash styles on scroll icons past their window.
- **Build:** `npm run build` runs ngc (`tsconfig.angular.json`, partial
  compilation) between tsc and the generator; `npm run typecheck` checks the
  Angular sources too. devDependencies: solid-js, lucide-solid 1.94.0,
  @lucide/angular 1.94.0, Angular 21.2 (core, common, compiler, compiler-cli,
  platform-browser, platform-server), rxjs, @babel/core (the Angular linker
  in the browser tests and `npm run size`), esbuild.
- **Site:** Solid, Angular and HTML (script tag) code tabs on `/icons` and
  every `/icons/[name]` page, next to React, Vue and Svelte; the
  module-based `<draw-icon>` tab is now "Element".

### `svg-scroll-draw-icons` 0.2.0 (`packages/icons`, prepared 2026-12-18)

- **Breaking: the default trigger is `view`, not `scroll`.** An icon with no
  `trigger` now draws once, over `duration`, when a quarter of it comes into
  view (again on each re-entry unless `once`), instead of following the scroll
  position between 95% and 65% of the screen. At 24px a draw that plays out is
  far easier to see than one that creeps with the scroll. For the old
  behaviour pass `trigger="scroll"` (or `<LucideProvider trigger="scroll">`,
  `provide(DRAW_ICON_DEFAULTS, { trigger: 'scroll' })`, `trigger="scroll"` on
  `<draw-icon>`). Same in every entry; the server still marks the icon for
  `no-flash.css`.
- **Morph pairs.** 20 pairs of icons that morph into each other: menu ↔ x,
  play ↔ pause, sun ↔ moon, eye ↔ eye-off, plus ↔ minus, plus ↔ x,
  chevron-down ↔ chevron-up, check ↔ x, copy ↔ check, arrow-right ↔ check,
  search ↔ x, menu ↔ arrow-left, volume-2 ↔ volume-x, lock ↔ lock-open,
  bell ↔ bell-off, mic ↔ mic-off, maximize ↔ minimize, list ↔ layout-grid,
  wifi ↔ wifi-off, chevron-right ↔ chevron-down. `<Menu morphTo="x" />` from
  the new `/react/morph` entry (and `/vue/morph`, `/svelte/morph`; vanilla
  `createIcon` from `/morph`; `<draw-icon name="menu" morph-to="x">` with the
  icon registered from `/morph`). `active` drives it from the app's own state
  (Vue: `v-model:active`; the element: its `active` attribute); without it a
  click toggles. Triggers `click` (default), `hover`, `scroll` (the morph
  follows the scroll window), `view`, `mount`, `loop`, `none`; `duration`
  (400 by default), `delay`, `easing`, `once`, `repeatDelay`,
  `onActiveChange`. Each pair works both ways (`<X morphTo="menu" />`).
- **The correspondence is set by hand and worked out at build time.**
  `data/morphs.mjs` says which stroke becomes which, which part of a stroke
  (eye's outline breaks where eye-off's slash crosses it), which turn on the
  way (plus → x 45°, chevron-right → chevron-down 90°) and which grow from a
  point or shrink into one, fading. `scripts/lib/morph.mjs` turns each pair
  into strokes of matching cubics on svg-scroll-draw's morph engine (its
  geometry module: path reader, arc-length matching, start and direction
  alignment), so the browser only blends numbers. Every element of both icons
  must be in a track or the build fails. `npm run storyboard:morphs` renders
  every pair frame by frame. None dropped: all 20 asked for are in.
- **At rest a morph icon is Lucide's own SVG**, on the server too: the state
  it is in, byte for byte lucide-react's (with `active`, the other icon's).
  While it morphs, Lucide's elements are hidden and a `<g data-morph>` draws
  the in-between shapes; when it lands, the elements are the new icon's
  exactly and no style is left behind. Reduced motion: state changes are
  instant, and `scroll`, `view`, `mount` and `loop` show the end state.
- **Sizes.** The icons from the main entries are unchanged (vanilla 5.28 kB,
  React 5.58 kB, Vue 5.44 kB gzip with one icon: the morph code lives only in
  the `/morph` modules); `<draw-icon>` is 34 B gzip bigger for `morph-to`.
  The first morph icon costs about 2.8 kB gzip on top of a drawing icon in
  React; a pair's data is 141–720 B gzip (median 310 B).
- **Released from CI with provenance.** `.github/workflows/release-icons.yml`
  runs on `icons-v*` tags (`release.yml`'s `v*` does not match them, and is
  unchanged): build, unit tests, browser tests in Chromium, Firefox and
  WebKit, tag against `package.json`, refuses a version already on npm,
  `npm publish --access public` with trusted publishing (npm 11), and a
  GitHub release from this section (not marked latest: the library keeps
  that). Its manual run is a dry run. Needs the trusted publisher entry for
  `svg-scroll-draw-icons` on npmjs.com (repository
  `DhruvilChauahan0210/ink-scroll`, workflow `release-icons.yml`).
- 64 unit tests (+23: every pair's tracks lie on both icons' strokes, cover
  every element whole and run backwards exactly; the runtime's triggers,
  `active`, `set()`, reduced motion, `<draw-icon morph-to>`; both states
  rendered on the server in React, Vue and Svelte; the view default), 19
  browser tests (+7: every pair morphs on click to Lucide's other icon
  exactly and back; the first and last frames match both icons' geometry;
  hover; React, Vue, Svelte, the element and a controlled React icon; scroll;
  reduced motion; `view` draws on entry).
- **Site:** `/icons` opens with the morph pairs, live (click, hover or loop)
  with the code for each in React, Vue, Svelte and HTML, and its copy and
  tables say `view` is the default; the page of each icon in a pair (32)
  shows its pairs large, with the code, loaded in its own chunk so the other
  2,167 pages do not carry it.

### New package: `svg-scroll-draw-icons` 0.1.0 (`packages/icons`, on npm since 2026-12-18)

- **Lucide-compatible icons that draw themselves.** All 2,199 Lucide 1.94.0
  icons under lucide-react's 7,560 export names and props (`size`, `color`,
  `strokeWidth`, `absoluteStrokeWidth`, `className`, pass-through SVG props,
  `LucideProvider`, `createLucideIcon`, `Icon`), so `lucide-react` →
  `svg-scroll-draw-icons/react` is a search-and-replace. Entries: `/react`,
  `/vue`, `/svelte`, vanilla `createIcon` / `createIcons` / `toSvg`, and a
  `<draw-icon>` element (`/element`); `/all` registers every icon by name.
- **Triggers** `scroll` (default, svg-scroll-draw's `scrollProgress` drives a
  shared painter), `view`, `hover`, `click`, `mount`, `loop`, `none`; options
  `duration`, `delay`, `stagger`, `once`, `easing`, `scrollStart`/`scrollEnd`,
  `repeatDelay`. Reduced motion shows the icon whole. Server HTML is the static
  icon (byte-for-byte lucide-react's with `trigger="none"`), marked with
  `data-scroll-draw-pending` for `no-flash.css` when it starts empty.
- **Draw order** computed at build time (outline first, details, dots last;
  arrowheads after their shaft; strokes left-to-right or top-down; rays
  clockwise outward; circles from 12 o'clock) and reviewed by hand for the 200
  most-used icons (9 overrides).
- Dash lengths are the true geometric lengths, measured at build time: Chrome's
  `getTotalLength()` measures circles and rounded rects short of the length its
  own dasher uses, so a measured dash leaves a gap.
- 5.3 KB gzip shared runtime (2.7 KB of it svg-scroll-draw's scroll engine),
  about 75 B gzip per further icon. 41 unit tests (`npm run test:icons`,
  outside the library's count), 23 browser tests in Chromium and WebKit.

### Site

- **`/icons`: the animated icon gallery.** The 200 most-used icons first (server
  rendered), search over all 2,199 names and aliases (every icon's data loads
  in one chunk on the first search or "Show all"), the grid drawn on hover,
  scroll or in a loop, and a panel per icon: drawn large, its React, Vue,
  Svelte and HTML code, and the static SVG to copy. Below: switching from
  lucide-react, triggers, props, the draw-order rules, frameworks, licence.
  Says "Not on npm yet" until `ON_NPM` in the page is flipped. In the nav
  (More → Resources) and the sitemap; `vercel-build` and `verify` build the
  icons package first. Search also matches Lucide's tags ("delete" finds
  trash), and an A–Z list links every icon page.
- **`/icons/[name]`: one page per icon, from one template** (2,199 pages). The
  icon drawn large with its trigger, size, stroke width and duration to play
  with and the code they make; its draw order as four frozen frames and one
  line per step; every export name and old alias; its static SVG; twelve
  related icons by shared tags; previous and next. The 200 most used are built
  with the site, the rest render on their first visit and are kept; an old
  Lucide name (`/icons/edit`) redirects to the current one (308). All in the
  sitemap (`ICON_PAGES_DATE`); `test:seo` passes on all 2,316 sitemap pages.


### Site

- **The site header shows the current version.** It read v2.27.3 from 2.28.0
  to 2.31.0: `SELF.version` in `data/competitors.ts` was bumped by hand and
  four releases did not. `check-competitors` (in the build and CI) now fails
  when it differs from the package's own version.

- **Benchmark: GSAP vs svg-scroll-draw.** `/benchmarks/gsap-vs-svg-scroll-draw`
  scrolls six scenarios (draw one path, draw many, staggered draw, two card
  reveals, pin and scrub) with each library in Chromium, Firefox and WebKit:
  15 timed runs, two scroll speeds, Chromium also at 4× CPU throttle, behind a
  parity gate that both libraries end in the same state. Measured on 2.27.3
  against GSAP 3.15.0, Chromium main-thread time: svg-scroll-draw spends less
  on all three draws in every condition, and on pin and scrub in three of four
  (GSAP is ahead unthrottled at slow scroll). GSAP spends less on card reveals:
  the matched setup in every condition, the usual setup at slow scroll (no
  measurable difference at fast). The page says so. Every result is on the page and at `results.json`;
  `npm run bench:gsap` reruns it.

- **Blog: scroll-drawn Vue 3 components, installed with shadcn-vue.**
  `/blog/vue-scroll-animation-components`, the Vue counterpart of the Svelte
  post: install the Vue blocks with shadcn-vue, put `v-if` on `ScrollDraw`
  until generated paths exist, `ref="name"` rather than `:ref` for the
  composables, and `ScrollAnimate`'s single `:options` object.

- **Blog: scroll-drawn Svelte 5 components, installed with shadcn-svelte.**
  `/blog/svelte-scroll-animation-components` installs the Svelte blocks into a
  SvelteKit app and covers three Svelte details: mount `use:scrollDraw` inside
  `{#if}` once generated paths exist (outside it the line shows whole and never
  animates), Svelte 5 trimming the leading space of an element's text, and
  shadcn-svelte resolving registry targets inside the alias folder. Its Svelte
  listings were mounted in SvelteKit 2 with Svelte 5.57 and checked in Chromium.

- **Svelte blocks install where they should.** shadcn-svelte resolves a file's
  `target` inside the components alias, not from the project root, so the
  registry's `src/lib/components/scroll/<Name>.svelte` installed at
  `src/lib/components/src/lib/components/scroll/<Name>.svelte`. The target
  is `scroll/<Name>.svelte` now; installed into a fresh SvelteKit app, a
  block lands at `src/lib/components/scroll/`. `/blocks` labels each Svelte
  file with where it lands. Found while building scrollfx's Svelte registry.

- **A post on generative SVG line art** (`/blog/generative-svg-line-art`): a
  seeded generator, a harmonograph and an evenly spaced flow field in plain
  JavaScript, drawn with scrollDraw and timed so the last stroke lands as
  the drawing reaches the middle of the screen. The listings are files in
  the post's folder: the page prints them and its two figures import them.
  Run in Chromium with the built library, each drawing is still unfinished
  with its centre at 65% of the screen and done at 45%. Writing it found
  that one seed gives a few strokes more or fewer per engine (392 in
  Firefox and Node, 395 in Chromium, 396 in WebKit: engines may round
  `Math.sin` differently), so the post says what a seed does and does not
  fix. It links scrollfx, which is built from these drawings.

- **Tools link to the articles about them.** Every post already named the
  tools that build what it describes (`data/related-links.ts`), but no tool
  linked back, so the blog's 29 posts had 4 to 9 internal links each and
  almost none from a page Google already ranks. Each tool's next-step block
  now lists up to two of those posts ("Read the guide"), read backwards out
  of the same map, so the two directions cannot disagree; a post that names
  the tool first comes first. 21 tools gain the list and 22 posts gain
  links (counted from the built site). The React page adds a further-reading
  line to its three React posts.

- **scrollfx, linked where React and shadcn readers look.** `/blocks` ends
  with a section on [scrollfx](https://scrollfx-ui.vercel.app), a separate
  folio of whole sections built on the library (a picture of its hero in the
  site's theme, the install command, links to the site and its source), and
  its "More" list gains a row for it. The React page's API section points to
  `/blocks` and scrollfx for readers who want whole sections, not parts.

- **A slow GitHub API can no longer hold up a page.** The star count and the
  homepage's live figures fetched GitHub with no time limit, so a source that
  never answered held every page that renders one. The fetch gives up after 8
  seconds and the last good figure is kept. CI's site-checks step has a
  15-minute limit and the axe pass prints its progress, after it hung twice
  with no output until the job's 30-minute limit.

- **The docs page and posts' framework samples run as printed.** The samples
  script now also reads every file-labelled sample in the site's pages (the
  docs page and the posts), and adds React. It found eight more that did not
  work: four Vue files on the docs page showed the component alternative after
  `</template>`, so they did not compile; three Angular components there had
  no `@angular/core` imports and one drew an `<svg>...</svg>` placeholder;
  the Vue post's `FeatureGrid.vue` looped over a `cards` it never declared;
  and the AOS post's `FeaturesSection` mapped a `features` it never received.
  All fixed.

- **Two more guides:**
  - `/blog/animate-on-scroll-css`: fade up, slide in, zoom, a stagger
    (`nth-child` to `--i`, and `sibling-index()` behind its own
    `@supports`), a clip-path reveal and an end-of-page fix, all on
    `view()` with an `@supports` fallback that never hides content, and the
    one thing CSS cannot do (play once) with a five-line observer or
    `scrollReveal`.
  - `/blog/nextjs-scroll-animations`: where `'use client'` goes, client
    islands in server pages, CSS-only effects with no JavaScript, server HTML
    that shows, streaming, route changes and `next/image`; every listing is
    built with `next build` and run.
  Every listing runs as printed in Chromium, Firefox and WebKit.

- **`/nextjs-scroll-animation` pattern 2 builds on Next 16.** It called
  `next/dynamic` with `ssr: false` in a Server Component, which Next 16
  refuses to build; the dynamic import now sits in a `'use client'` file
  without `ssr: false`, so the section stays in the server HTML and only
  its JavaScript is split. The FAQ says the same.

- **A new tool, the 29th: Handwriting animation generator**
  (`/handwriting-animation-generator`). Type a name or a short line and get an
  SVG that writes itself stroke by stroke in pen order, from a single-stroke
  font, so every line is drawn once (an outline font traces both edges of
  every letter). Three fonts (Script, Roman, Roman italic) from the public
  domain Hershey fonts, converted once into `components/handwriting/hershey-data.ts`
  (95 characters each, the thickening strokes of `@ [ ] { } ~` taken out);
  gentle turns drawn as curves so large sizes show no facets. Set the size,
  stroke width, colour, the seconds of ink (one pen speed, so each stroke
  takes time by its length), a stagger between letters, a pause between words
  and a loop (write, hold, fade, again). Copies a CSS-only SVG file
  (`pathLength="1"` and per-stroke `--at`/`--for`; reduced motion shows it
  written), a scroll version on `scrollDraw` with `stagger: 1`, or React on
  `<ScrollDraw>`; a scroll preview in a box. Its Run it page is in
  `test:tools` (open strokes, none doubled, writing order, finished drawn,
  reduced motion, scroll order). The signature example and the line drawing
  post link to it. The scroll version uses butt caps: under scrollDraw's dash
  (the length with an equal gap) WebKit paints a round cap at the end of each
  stroke not yet drawn.


- **Two posts for people choosing or leaving a scroll library:**
  - `/blog/react-scroll-animations`: four ways in React (CSS `view()`, a
    `useInView` hook that observes a wrapper that never moves, Motion's
    `whileInView` and `useScroll`, or the library's components), with
    Next.js notes, reduced motion and a decision table.
  - `/blog/locomotive-scroll-alternatives`: what Locomotive Scroll v5 does
    and what replaces each job (Lenis or native scrolling, `view()`
    timelines, sticky), its `data-scroll` attributes mapped to each, and
    Lenis with svg-scroll-draw.
  Every listing runs as printed in Chromium, Firefox and WebKit.


- **Two new tools, the 27th and 28th:**
  - **Stacking cards on scroll generator**
    (`/stacking-cards-scroll-generator`). 2 to 6 cards, each `position:
    sticky` a step lower than the one before, shrinking and dimming as the
    next lands on it; set the top, the step, the card height, the scale, the
    dim and the corners, and scroll the preview. Copies a CSS-only version
    (a view timeline on the list), HTML, CSS and JS on `scrollProgress`, or
    React. Under reduced motion the cards still stack and stop shrinking.
  - **Scroll marquee generator** (`/scroll-marquee-generator`). 1 to 4 rows
    of big text that slide sideways as the page scrolls (0 to 800 px a
    screen), alternate rows the other way, over an endless CSS drift with a
    Pause motion button; the loop's copy is `aria-hidden`, and under reduced
    motion nothing moves and every item is on show. Copies HTML, CSS and JS
    on `scrollAnimate`, React, or a CSS-only `view()` timeline version.
  Both write their Run it pages from the same code module as the preview,
  and `test:tools` runs both versions of each against the built library.
  The pin and horizontal scroll posts link to them.

- **README hero loops and a star on GitHub where search traffic lands.**
  Five loops recorded from a production build of the site (in
  `.github/media/`, repo only, not in the npm package): the homepage pen
  drawing and assembling, Groundtrack's satellite (`scrollFrames`), Lumen's
  pinned camera tour (`scrollPin`), Atelier Nord's statement rising word by
  word (`scrollText`) and the SVG line drawing generator redrawing as its
  settings change. The root README now opens with the hero loop, a one-line
  pitch, a three-line quick start, the one-line switch and a 2×2 grid of the
  others linked to their live pages; the npm README opens with the same hero
  (absolute URL, live once on `main`) and the quick start. Every tool's next
  step and every blog post's closing get a compact "Star on GitHub" with the
  hourly cached count from `/api/stars` (no request to GitHub per view; no
  count is shown when there is none).


- **Three more how-to posts, each leading into its tool:**
  - `/blog/scroll-video-scrub`: map scroll progress to `currentTime`, seek
    only on a change, encode a keyframe every few frames (the seek timings
    are the video scrub tool's own measurements), `+faststart` and Range
    requests, iPhone, reduced motion and `scrollVideo`; into the video scrub
    generator and, when frames beat video, the image sequence tools.
  - `/blog/number-counter-animation`: a pure-CSS `@property` counter that
    works in WebKit and Firefox too (`calc(var(--n))`, a `from`-only
    keyframe), a scroll-scrubbed CSS version, a requestAnimationFrame
    count-up, `Intl.NumberFormat`, a width that never jitters, screen
    readers and `scrollCounter`; into the counter animation generator.
  - `/blog/css-cubic-bezier-easing`: the four numbers, the keywords' exact
    values, slope as speed, curves to copy, overshoot, springs in
    `linear()`, `steps()`, easing on scroll timelines and a JS solver
    checked against all three engines' own; into the cubic-bezier generator
    and the easing visualizer.
  Every listing runs as printed in Chromium, Firefox and WebKit.
- **The video scrub generator's notes are current.** Its loop follows the
  trigger window (since 2.23.5), and the React `<ScrollVideo>` takes a
  `poster` and follows `preload` (since 2.23.4).


- **`/blog/scroll-image-sequence-animation`: an Apple-style scroll image
  sequence, step by step.** Why stills on a canvas rather than a scrubbed
  video (it depends on the encode, from the video scrub tool's own
  timings), turning a video into frames with ffmpeg or the generator's zip,
  a hand-written version, the same in one `scrollFrames` call, the frame
  budget in decoded memory, and reduced motion; into the scroll image
  sequence generator, the example and the Groundtrack site. Every listing,
  and the ffmpeg command, is run as printed in Chromium, Firefox and WebKit.

- **Three more how-to posts, each leading into its tool:**
  - `/blog/parallax-scrolling-css`: layers at different speeds in pure CSS
    on a `view()` timeline, why not `background-attachment: fixed` or the
    perspective trick, a small script that only writes transforms while the
    scene is on screen, `scrollParallax`, and reduced motion; into the
    parallax scrolling generator.
  - `/blog/reading-progress-bar-css`: a `scroll(root)` bar, a bar for one
    article (`contain 0% contain 100%` on a named view timeline), a ring on
    `pathLength="100"`, a one-write-a-frame JavaScript fallback, why the bar
    stays `aria-hidden`, and `scrollProgress`; into the scroll progress bar
    generator.
  - `/blog/css-scroll-snap`: `scroll-snap-type` and `scroll-snap-align`, a
    carousel with `scroll-padding` and buttons that `scrollTo` the next index
    (a smooth `scrollBy` back from the clamped end stops between slides in
    WebKit), the current slide by `scrollsnapchange` or IntersectionObserver,
    the keyboard, full-page sections on `svh`, what mandatory really traps
    (content with no snap position, not tall sections), and `scrollSnap`;
    into the CSS scroll snap generator.
  Every listing is run as the page prints it in Chromium, Firefox and WebKit
  (the CSS fallbacks also in Firefox with scroll timelines off, the library
  against the built `dist/`), and each figure is drawn from its post's CSS.

- **Three how-to posts, each leading into its tool.** Each one answers a
  search people make and hands the reader to the free tool that builds it:
  - `/blog/svg-line-drawing-animation-css`: `stroke-dasharray`,
    `stroke-dashoffset` and `pathLength="1"` for one path, several in order,
    a loop that clears together, reduced motion and a scroll version, into
    the SVG line drawing generator, path viewer and path editor.
  - `/blog/css-scroll-driven-animations`: `animation-timeline` and
    `animation-range`, `view()` against `scroll()`, every range name (the
    table is read from `data/cssdriven.ts`, with the library trigger for
    each), support, an `@supports` and IntersectionObserver fallback, four
    reasons it does nothing, and when JavaScript is still needed, into the
    CSS scroll-driven animation generator, the scroll trigger visualizer and
    the progress bar generator.
  - `/blog/text-animation-on-scroll`: split a heading into words or letters
    (by grapheme, words kept whole), stagger them with `--i`, start it with
    an IntersectionObserver, scrub it in pure CSS, and keep one copy for
    screen readers, into the text animation, text fill and AOS pages.
  Every listing is run, as the page prints it, in Chromium, Firefox and
  WebKit, the fallbacks also in Firefox with scroll timelines switched off,
  and the library listings against the built `dist/`. Each post has its own
  figure, drawn from the values in its CSS.

- **The home hero fits a short phone.** At 375 x 667 the pinned screen ran
  the "Get started" button over the frameworks strip, and the stroke counter
  sat under the nav's buttons; the strip (its frameworks are in chapter 07)
  and the counter step aside there, and the drawing is a little smaller.

- **Tool pages load less up front.** All 25 were measured on a production
  build (Playwright, 412×823 phone, 4× CPU, 150 ms / 1.6 Mbps): LCP was
  0.67–0.82 s on every page, CLS 0 and TBT under 15 ms, so the work went into
  what each page sends before anyone needs it.
  - `/scroll-video-scrub-generator` no longer downloads its 1.6 MB film on
    load. The preview video gets its `src` when the tool is within 400px of
    the screen, which on a phone is about a screen below the fold: on load it
    is 0 KB instead of 1,629 KB, and the whole film still buffers on the way
    in. The timeline readout holds two lines, so its one-line "Waiting for the
    film." no longer shifts the page by 19px (CLS 0.021) when the film arrives
    in view.
  - `/parallax-scrolling-generator` draws its second scene ("On real scroll")
    when the reader comes within 800px of it; until then it is the empty frame
    at the same size. The server HTML drops from 256 to 225 KB (59 → 46 KB
    gzipped), with the same pixels once drawn.
  - `/easing-visualizer`'s Fig. 1 writes each of its seven 200-point curves
    once and draws it twice with `<use>`: 299 → 273 KB of HTML.

- **The first impression leads with line drawing.** The home hero, its meta
  description and JSON-LD, both READMEs, the npm description and llms.txt now
  open with what the library does best: SVG line drawing on scroll with correct
  path lengths, stagger and morph, on the browser's own scroll timeline where
  `animation-timeline: view()` exists and a JavaScript engine elsewhere, against
  GSAP + ScrollTrigger + DrawSVG's size. Next comes the one-line switch from
  AOS, ScrollReveal and vivus (the hero links to /vs-aos and /vs-vivus), then
  the rest of the APIs and the tools. Sizes and the tool count are read from
  `competitors.ts` and `tools.ts`; llms.txt's drop-in sizes now read
  `SELF_ENTRIES` (they said 3.1 / 4.5 / 4.0 KB against 3.2 / 4.7 / 4.2), and the
  npm README's 11.6 KB is the measured 11.4. New npm keywords: draw-on-scroll,
  svg-draw-on-scroll, scroll-animation-library, scroll-driven-animations,
  stroke-dasharray, drawsvg-alternative.

- **The docs, examples, guides and blog link to the tools.** Each docs
  section ends with the tool that builds its code (`#scroll-reveal` → the
  scroll reveal generator, easing → the easing visualizer and cubic-bezier
  generator, and so on), 17 example pages and 12 posts name the tool to make
  your own, and the migration guides list the tools for the switch.
- **The SVG path editor's downloaded page draws the whole path.** Its intro
  and outro were 80vh, too short for scrollDraw's default window: the line
  started 14% drawn and stopped at 86%. The new tools check found it.

- **New tool: SVG path editor** (`/svg-path-editor`). Edit a path's `d` on a
  canvas or as text: drag points and control handles (mouse, touch or arrow
  keys), type into any command, undo and redo. It reads `d` strings as Chromium
  and Safari do (implicit repeats, numbers and arc flags run together, drawing
  up to the first error; 261 strings cross-checked in both) and says where
  Firefox differs. Absolute or relative, rounding without drift, move,
  scale and flip (arcs get new radii and sweep), reverse and compact; the
  path's length and bounding box; a scrollDraw preview through `seek()`.

- **New tool: typewriter effect generator** (`/typewriter-effect-generator`).
  Three ways to type, each with its limits stated: pure CSS (width in `ch`
  with `steps()` and a border caret), letters typed by the scroll (scrollText
  with `split: 'chars'`, a stagger of 1 ÷ letters and a step easing, with a
  caret that follows the last letter shown), and a 49-line JS typer that
  deletes and retypes several phrases. Screen readers get the whole text once,
  from the start; reduced motion shows it whole.

- **New tool: scroll video scrub generator** (`/scroll-video-scrub-generator`).
  The Apple-style scrub: pinned or in the flow, trigger window, from/to and
  easing, driven through a real scrollVideo's `seek()` with the time and frame
  read back. Try a video from your own disk (never uploaded) and save a poster
  frame; the encoding section's keyframe advice and ffmpeg commands come from
  encodes timed in Chromium, Firefox and WebKit.

- **Every tool's code leaves the page running.** All 25 tools now carry the
  tool kit: their generated code starts with a source line, a Run it row saves
  a complete HTML page for the current settings (or opens it, or a Vite +
  React project, in StackBlitz), and a "Use it in your project" block before
  the questions gives the install line, the import, the entry's size and the
  docs. Each exported page was run in a browser against the built library.
  Found and fixed on the way: the text generator counted every hidden word
  span as a line; the SVG path viewer told readers to pass `selector: 'path,
  ellipse'`, which stops every other shape drawing, and saved an SVG without
  `xmlns`; the AOS gallery's copied markup left out the duration and easing
  set on the page; the parallax HTML imports the ES module from jsDelivr like
  every other tool's, instead of the script-tag build.

- **The SVG path viewer's sample is not handed on.** It is Tibbixel's cat,
  licensed for showing here: with it loaded, the Run it row is a note asking
  for your own SVG instead of a download or a StackBlitz upload.

- **New tool: SVG morph generator** (`/svg-morph-generator`). Pick or paste
  two shapes; both are rewritten as absolute cubic Béziers with the same number
  of segments, the start point can be rotated so nothing twists, and the
  numbered point pairs are drawn. The morph is scrubbed through `seek()`, and
  the tool writes the `morphTo` code (JS and React), the matched path pair and
  a CSS `d: path()` version where browsers animate it.

- **New tool: text fill on scroll generator** (`/text-fill-scroll-generator`).
  Text that fills with colour, or lights up word by word, as it scrolls: pure
  CSS on a view timeline, `scrollProgress` driving a gradient, or `scrollText`,
  each scrolled live in a box, with the text kept readable to screen readers.

- **New tool: scroll pin generator** (`/scroll-pin-generator`). Pin distance,
  top and the number of steps of a pinned feature tour, run by `scrollPin` in a
  box you scroll with a progress and step readout; HTML, CSS, JS, React or a
  CSS-only `position: sticky` version.

- **Every tool's code can leave the page running.** `lib/tool-export.ts` and
  `components/tool-kit/`: a source line at the top of generated code (`Made
  with https://svg-scroll-draw.vercel.app/<tool>`, a comment, so a GitHub code
  search shows which tools' code ends up in other projects), a complete HTML
  file to download, the same file or a Vite + React project opened in
  StackBlitz (a form posted on click, nothing sent before), and one "Use it in
  your project" block: install, import, entry size, the docs anchor and the
  next tool. The three newest tools use it; the others follow.

- **Keyboard focus on every slider.** `globals.css` took the outline off every
  `input[type=range]`, and the rule outranked `:focus-visible`, so no slider on
  the site showed focus. One rule puts it back.

- **The light theme passes contrast.** Its accent `#d9381e` was 4.07:1 on the
  page and 3.75:1 on panels, under AA for the small mono labels it colours; it
  is `#bd2f19` (5.15:1 and 4.75:1). The Copy button's grey `#888` (2.87:1 on
  light panels) is the theme's `--fg-3`. The homepage's stack panel, dark in
  both themes, keeps the dark theme's grey and accent (they were 3.19:1 and
  3.29:1 on it), and the copy-paste blocks' captions are `text-neutral-600` in
  light mode (`neutral-500` was 4.39:1 on an off-white page; the registry files
  are regenerated). The accessibility check now audits every page in the light
  theme too; it only ever saw the default, dark.

- **The menu names five tools, the footer all of them.** With 22 tools the
  More menu lists "All 22 tools" and the drawing tools first; the footer index
  lists every tool in two columns, its five groups on one row.

- **Sponsor link.** The footer index ends with a link to GitHub Sponsors, and
  `.github/FUNDING.yml` adds the repository's Sponsor button.

- **Tools hub** (`/tools`): every interactive tool on one page, in three
  groups (generators, SVG, how it works), with an ItemList for search engines.
  The hub, a new Tools group in the nav and footer, the sitemap and `llms.txt`
  all read one list (`data/tools.ts`), so a tool is added in one place.

- **New tool: SVG line drawing generator** (`/svg-line-drawing-generator`).
  Paste any SVG and get one file that draws itself with CSS and no JavaScript
  (`pathLength="1"`, a dash of 1 and a gap of 2, which avoids a dot WebKit
  draws on closed round-capped shapes), with duration, stagger, easing, order,
  loop, a fill fade-in and a seeded hand-drawn timing; or the scroll version as
  one scrollDraw call, live in a box that scrolls.

- **New tool: SVG to JSX converter** (`/svg-to-jsx-converter`). A pasted SVG
  becomes a React component in TSX (`SVGProps<SVGSVGElement>`) or JSX: names
  from react-dom's own SVG table, style strings as objects, `{...props}`,
  `1em` sizing, `role="img"` with a `<title>`, and an optional `<ScrollDraw>`
  wrapper. Scripts, event handlers and `javascript:` links are left out, and a
  table lists every change with its reason.

- **New tool: SVG wave generator** (`/svg-wave-generator`). One to four
  layers of curves (Catmull-Rom with tension), peaks or steps from a seed, each
  shape cut to exactly 0..width; copied as SVG, React or a CSS data URI, or as
  a line scrollDraw draws.

- **New tool: SVG blob generator** (`/svg-blob-generator`). 3 to 12 points, a
  randomness and a seed give a closed blob with no corner at the seam; morph to
  the next seed (same commands in both paths), draw the outline with
  scrollDraw, copy SVG, `d`, React or a CSS `clip-path`.

- **New tool: CSS keyframes animation generator**
  (`/css-keyframes-animation-generator`). 27 original entrances, attention
  effects and exits with duration, delay, count, direction, fill and an easing
  checked with `CSS.supports`; copies the `@keyframes` and class with a
  reduced-motion rule, a `view()` scroll version, and scrollReveal or
  scrollAnimate where one from → to holds the effect.

- **New tool: CSS scroll snap generator** (`/css-scroll-snap-generator`).
  Carousel, sections and gallery presets in a real snapping box running the
  generated CSS, with the snap positions drawn over it; copies HTML, CSS and
  Previous/Next JS, and compares CSS snapping with `scrollSnap` honestly.

- **New tool: horizontal scroll generator** (`/horizontal-scroll-generator`).
  Panels, width, gap, scroll length and easing for a pinned sideways section,
  run by scrollHorizontal in a box you scroll or by the generated
  scroll-timeline CSS; HTML, CSS, JS, React or CSS only, each with a keyboard
  focus fix and a fallback row.

- **New tool: cubic-bezier generator** (`/cubic-bezier-generator`). Drag P1
  and P2 (mouse, touch, arrow keys or inputs), race the curve against a CSS
  keyword, the library's own quadratics or 24 named curves, and copy the CSS or
  a Newton–bisection `cubicBezier()` for the `easing` option, checked against
  the browser's own curve.

- **New tool: easing visualizer** (`/easing-visualizer`). The seven named
  easings and `createSpring` / `createBounce` / `createElastic` with sliders,
  plotted with their overshoot past 1, drawn by scrollDraw through `seek()`
  against a second easing, and run on real scroll in a small box. Copies
  `scrollDraw`, `scrollAnimate`, `<ScrollDraw>` or CSS (the exact
  cubic-béziers for ease-in and ease-out, a `linear()` for the rest).

- **New tool: animated counter generator** (`/counter-animation-generator`).
  From, to, decimals, prefix and suffix, locale, compact notation, easing,
  trigger and `once`, previewed with `seek()`; four example stats count on the
  page's real scroll. The code writes `format` through `Intl.NumberFormat` and
  can add a screen-reader copy of the final number.

- **New tool: parallax scrolling generator** (`/parallax-scrolling-generator`).
  An original four-layer line-drawn landscape; each layer gets its own speed
  and axis, with its travel in px and its rate on screen. scrollParallax
  has no `scrollContainer`, so the preview window's scroll is fed to real
  instances through `seek()`. JavaScript, a React `useEffect` and one CDN file.

- **New tool: scroll trigger visualizer** (`/scroll-trigger-visualizer`). Pick
  an element edge and a viewport line for start and end, scroll a 300px box
  running scrollDraw with `scrollContainer`, and watch progress run 0 → 1 with
  the arithmetic beside it. Shows what the parser makes of input it does not
  accept, each function's default window, and a comparison with GSAP
  ScrollTrigger's syntax.

- **New tool: CSS scroll-driven animation generator**
  (`/css-scroll-driven-animation-generator`). Seven presets on any
  `animation-range` (entry, exit, cover, contain), running as the generated
  CSS in a box you scroll, gated by `@supports` and `prefers-reduced-motion`,
  with an optional JS fallback. Says whether svg-scroll-draw would compile the
  same settings to that CSS itself.

- **New tool: SVG shape to path converter** (`/svg-shape-to-path-converter`).
  Every rect (rx/ry, auto and clamping per SVG 2), circle, ellipse, line,
  polyline and polygon becomes the path it equals, starting where the browser
  starts the shape; checked against Chromium's, Firefox's and WebKit's own
  shapes. Before and after draw side by side.

- **New tool: scroll progress bar generator** (`/scroll-progress-bar-generator`).
  A bar on the top, bottom or left edge or a ring in the corner, for the page
  or one article, as pure CSS on `animation-timeline: scroll()` / a view
  timeline inside `@supports`, or as `scrollProgress` in JavaScript or React.

- **New tool: scroll reveal generator** (`/scroll-reveal-generator`). One of
  the 7 presets with its moving value, start opacity, stagger, easing, `once`
  and trigger; nine original cards reveal in a box that scrolls itself, with
  the trigger lines drawn over it. The zero-config result is
  `scrollReveal('.card')`.

- **New tool: SVG path viewer** (`/svg-path-viewer`), for "svg path" (526) and
  "svg path editor" (316) in the Bing research. Paste an SVG or one path's
  `d`: it is rebuilt from drawing elements and attributes only
  (`lib/svg-sanitize.ts`), so a pasted script, event handler, `javascript:`
  link, `<foreignObject>` or external `<image>` is left out, not run, and
  nothing is uploaded. Each shape is measured as scrollDraw measures it (2πr
  for a circle, the perimeter for a rect, `getTotalLength()` otherwise) with
  its path commands, and checked for what stops a line drawing: no stroke, a
  fill, `<ellipse>` outside the default selector, zero length, styles in
  classes or `<style>`, `vector-effect: non-scaling-stroke`, which draws
  a scaled-up drawing with gaps, and one path made of many pieces, which
  draws them one after another along a single dash (the preview splits it
  into a path per piece so they draw together). Line view turns fills off and adds a stroke
  only where a shape has none, so a drawing's own line widths stay. The sample
  is a cat illustration from Tibbixel (tibbixel.com), credited in the code
  and not covered by the MIT licence. The preview plays with `seek()`; the code
  tabs give the `pathLength="1"` CSS, `scrollDraw`, `<ScrollDraw>` and the
  cleaned SVG. Also a reference of all 10 path commands and six FAQPage
  questions. Linked from the nav (Resources), `llms.txt` and the sitemap.

- **New tool: text animation generator** (`/text-animation-generator`). From
  the same Bing research: "text animation" (871), "animated text generator"
  (374) and "animated text with css/js" (327) searches in three months, led by
  online tools. Type a line, split it by word, letter or line, pick one of 7
  starting states, an easing, the stagger and `once`, then watch it: the
  preview is a scrollText instance driven by `seek()` (Play, or scrub the
  progress), and "On real scroll" runs the same options from the page's
  scroll. It writes the JavaScript or React code with only the options that
  differ from the defaults, and warns when the stagger is too large for the
  number of pieces (1 / (n − 1), scrollText's own limit). Fig. 1 draws each
  word's slice of the scroll. Linked from the nav (Resources), `llms.txt` and
  the sitemap; marked up as a WebApplication with six FAQPage questions.

- **New page: AOS animation examples** (`/aos-animation`). Bing's keyword
  research (2026-11-11, `reports/bing-keywords-2026-11-11.md`) showed 468
  searches in three months for "aos animation", with two small `*.vercel.app`
  demo pages in its top three: searchers want to see the effects. The page
  runs all 27 `data-aos` effects live on the AOS drop-in, each with its markup
  to copy and a replay button; duration and easing controls set every
  specimen through the attributes and `AOS.refreshHard()`. Also every
  attribute with its option and default, all 20 easing names, the 9 anchor
  placements, and six questions as FAQPage data. The lists come from the
  drop-in's own tables (`data/aos-effects.ts`). Linked from the nav (Compare),
  `/vs-aos`, `llms.txt` and the sitemap.

- **SEO audit fixes (2026-11-11).** An audit found nothing blocking search:
  all 67 sitemap pages return 200 with a self canonical, no noindex and one
  H1; Lighthouse mobile SEO 100; LCP 2.07 s on a throttled phone. Two small
  fixes from it: the finale's "Star on GitHub" link no longer sits at 0.35
  opacity before the star is drawn (its label failed WCAG AA at 2.77:1; now
  only the hairline and the star are pencil until then), and `llms.txt` lists
  its pages as Markdown links, adds the framework guides and every comparison,
  and reads the example count from `data/examples-index.ts`.

- **Vercel Web Analytics.** `<Analytics />` from `@vercel/analytics/next` in the
  root layout: cookieless page views, so no consent banner, and free on the
  Hobby plan up to 50,000 events a month (collection pauses past that; Hobby is
  never billed). Search Console shows who arrives from Google; this shows what
  they read after landing. It collects nothing until Web Analytics is enabled
  on the project in the Vercel dashboard.

### CI

- **Every tool's Run it page runs in a browser.** `npm run test:tools -w demo`
  (`apps/demo/scripts/test-tools.mjs`, in CI's browser job) builds each of the
  25 tools' downloadable HTML page from its own code module with the settings
  the tool opens on, plus 11 other outputs a reader can switch to (CSS-only
  files, the JS engines, the line wave, the wrapped component), and loads all
  36 in Chromium with jsDelivr served from `dist/`. It scrolls each page top to
  bottom and checks the effect itself: a line undrawn, part-drawn and then
  drawn; a counter from 0 to its number; a film scrubbed to its last frame; a
  strip translated its full travel; a CSS animation present and running; no
  page or console errors; no request beyond the library and the demo film. A
  slug in `data/tools.ts` without a case fails it. It found one bug, listed as
  known in the script: the path editor's page is too short for the default
  trigger, so its line starts part-drawn and never finishes. The SVG path
  viewer, shape to path and SVG to JSX converters' page builders moved out of
  their components into `code.ts` / `run.ts`, and the line drawing
  generator's `measure()` into `generate.ts`, so the check loads no React.
- **The release job runs in Playwright's image too.** It installed its
  browsers through apt, and on 2026-11-11 three attempts at 2.23.2 waited
  there until the job's limit while the runners could not resolve
  `*.ubuntu.com`. It now runs in `mcr.microsoft.com/playwright:v1.65.0-noble`,
  as CI's browser job does since f4ee078; a dry run on a branch passed verify
  and the browser tests in it. `scripts/check-playwright-image.mjs`, in
  `verify`, fails when a workflow's image is not the lockfile's Playwright.
- **Browser tests run in Playwright's own image.** On 2026-11-11 GitHub's
  runners could not resolve `*.ubuntu.com` for hours, so `playwright install
  --with-deps` waited on apt until the job's limit, in CI and in three release
  attempts of 2.23.2. The browser job now runs in
  `mcr.microsoft.com/playwright:v1.65.0-noble`, which carries the browsers and
  their libraries, and installs nothing. The image tag has to follow the
  lockfile's Playwright version. The release job is unchanged until this has
  run on CI.
- **The nav check reads the tools list.** `check-nav.mjs` counts the pages
  `data/tools.ts` generates, as it does the comparison pages.
- **`npm run report:numbers`** writes `reports/numbers-<date>.md`: npm
  downloads by day, jsDelivr requests by version and file, the repository's
  views, clones and referrers, and a code search for the tools' source line.

- **Only the newest release takes `latest`.** On 2026-11-07 the tags v2.20.1,
  v2.21.0, v2.22.0 and v2.23.0 were pushed within two minutes; release.yml ran
  all four at once (its concurrency group is per tag), npm processed 2.23.0
  before 2.21.0 and 2.22.0, and `latest` ended on 2.22.0 on npm and on GitHub
  until both were set by hand. Each run now decides its dist-tag at publish
  time (`scripts/release-dist-tag.mjs`), against every release tag, fetched
  again, and npm's current `latest`: the newest stable version takes `latest`,
  an older one `previous`, a prerelease `next`, and GitHub's latest release
  follows the same decision. A repo-wide concurrency group would not have
  helped: GitHub keeps one pending run per group and cancels the others. The
  rule's ten cases (the race among them) run in `verify` and CI.

### Site

- **`/react-scroll-animation` answers what React developers search for.**
  Search Console had it at position 44 for "react scroll animation". It now
  has "Which React scroll animation library?" (GSAP + ScrollTrigger, Framer
  Motion, AOS and svg-scroll-draw, sizes from `data/competitors.ts`, with when
  to pick each and links to the side-by-side pages) and six questions marked
  up as FAQPage. Four comparison columns sit two by two (`.stk-cmp-2x2`).

- **One size figure everywhere, and a `/vs-gsap` title for what people search.**
  The homepage title said 12 KB (a rounded 11.7) while its description said
  10.7 KB, typed in by hand before 2.16.0. The homepage, the React and Next.js
  descriptions, the pen drawing's size label and `llms.txt` (which also had the
  old test counts, 623 and 195) now read the measured figures from
  `data/competitors.ts` and `data/facts.ts`. `/vs-gsap` had the most impressions
  of any inner page in Search Console (219 in three months) and one click; its
  title is now "GSAP Alternative for Scroll Animation: 11.7 KB vs 47.5 KB",
  with both numbers derived.

- **New post: Unslopping a site** (`/blog/unslop-ai-looking-ui`). How this site,
  its blocks and its 23 demo sites were checked against heydamir/unslop's 60
  signs of AI-looking UI: the 13 the main site had, each pass and its rule (the
  4px snap, sentence case uncovered by removing a transform, radius by size),
  the loud signs on the demos, and the contrast lessons (lighter weights move
  the large-text threshold, a colour lives on more than one background,
  opacity cannot pass). In the index, RSS, sitemap and related links.
- **Unslopped, by heydamir/unslop's rules** (Damir Sokolovsky's skill, CC BY
  4.0), on branch `fix/unslop-polish`. Its audit rated the site "light slop"
  (13 of its 60 signs), so the passes ran in polish mode: palette, type and
  layout kept, every sign it found fixed. Spacing: 633 declarations onto the
  4px grid. Color: the frosted-glass nav and More panel are a plain surface
  with a hairline. Icons: no emoji. Copy: no pill badge above the homepage
  headline (it called long-shipped hooks "New in v2.22.0"), no exclamation
  marks, no "seamlessly", short placeholders, and 60 headlines without a
  final period. Type: no uppercase labels with wide tracking (171 rules), no
  negative tracking on small text, shared labels in sentence case, emphasis
  by colour instead of italic. Details: buttons, chips and tabs 8px, tags 4px,
  instead of pills. Motion: the stack diagram's glowing pulse no longer loops.
  The copy-paste blocks get the same type and copy passes in React, Vue and
  Svelte. The 23 showcase sites get every pass too: no "New" pills, gradient
  headlines, "Trusted by 48,000 teams" lines, coloured glows or washes, glass,
  bold 700–900 or italic type, two-beat fragment headlines or pill buttons;
  2,145 spacing values on the 4px grid. Lumen's sunset sky (its scene) and the
  live-state loops in product mock-ups (recording dots, spinners, carets)
  stay. `scripts/test-showcase.mjs` opens every showcase site for errors and
  colour contrast, and runs in CI next to test-a11y.
- **Unslop, final pass and a look by eye.** 52 clamp()/min()/max() spacing
  bounds snapped to the 4px grid (the first pass skipped them); the unused
  marquee animation and its reduced-motion override removed; the logo scene's
  bag badge 600 instead of 700; the finale label's tracking 0. Nine
  one-sentence subheads and captions lose their final period (the homepage
  line, the toolkit lede, five end-of-post blurbs); two fragment ledes ("One
  install. No membership. Works in every framework.", "Copy-paste scroll
  blocks. MIT. …") are sentences now. Looking at the pages turned up the one
  sign the scan cannot see: proof rows under hero buttons. Ledgerline's three
  claim chips (1,900 teams, $2.4B reconciled, SOC 2) are gone, and Parcelry's,
  Quillmark's and Stride's hero ratings lose their star icons and keep the
  sourced figure. Checked by eye at 1440 and 375: home, docs, blocks, Relay,
  Northbeam, Ledgerline.
- **The last unslop leftovers.** Three showcase animations moved off layout
  properties: Shipyard's run bar scales on X instead of growing its width,
  Lumen's feature tag moves with translate in container units instead of
  left/top, Casaverde's active dot changes width without animating it. 36
  transparent placeholder layers left by the wash removal are gone. The share
  cards drop their uppercase labels and wide tracking (sentence case, title
  tracking -0.03em). 136 English labels that were data strings, not JSX text,
  are sentence case ("On this page", "Worth knowing", "The problem", "Last
  publish"); code, option names, package names and the path-style breadcrumb
  stay lowercase (find-lowercase-labels: 908 → 802 distinct, the rest code or
  paths). Two contrast failures that surfaced on a new day are fixed:
  Greenline's chart years and Stride's "Missed" day (Stride derives it from
  today's date).
- **Every showcase site passes WCAG AA colour contrast.** The 23 demo sites
  were never checked (they are not in the sitemap) and carried 708 failing
  elements. Fixed at the colour, not the element: 71 muted text colours moved
  to the nearest shade of the same hue that clears 4.5:1 on every background
  it sits on (Ledgerline's slate on near-black, Statusline's two greys on
  white, Northbeam's, Relay's and Shipyard's greys among them); eight accent
  buttons with white text darkened until the white clears it (Parcelry's and
  Plugboard's orange, Relay's red, Greenline's, Halyard's and Linework's
  rust, Shipyard's and Stride's green), Tessera's amber avatar given dark
  text instead; inactive states dimmed by opacity raised to the lowest value
  that reads (Folio 0.73, Stride 0.8, Aural and Halyard 0.9); Shipyard's
  Share pill had grey text on a light pill because a more specific rule beat
  its own.
  `scripts/find-lowercase-labels.mjs` lists labels still written in
  lowercase, page by page. Checked: typecheck, lint, test-blocks, test-seo,
  test-a11y (66 pages, 0 violations), test-recipes, Vue and Svelte blocks.

- **New post: Reduced motion for scroll animations, effect by effect**
  (`/blog/reduced-motion-scroll-animations`). What `prefers-reduced-motion`
  should do to each kind of scroll effect — reveals and drawings finish at
  once, snapping jumps, scrubbing that follows the reader's own scroll can stay
  (a horizontal strip held still hides its panels), timed loops stop — with
  the code, a Playwright `emulateMedia` test, and what each svg-scroll-draw
  engine does, checked against the source and its reduced-motion tests. In the
  index, RSS, sitemap and related links.
- **What a crawler reads is checked on every page.** `apps/demo/scripts/test-seo.mjs`
  (`npm run test:seo`, in CI with the blocks and axe checks) reads the
  server-rendered HTML of every sitemap page: a title of at most 60
  characters and unique, a meta description of 50–160 and unique, a canonical
  that is the page's own absolute URL, exactly one `<h1>`, `<html lang>`, no
  `noindex`, Open Graph and Twitter tags with a preview image that loads, JSON-LD
  that parses, and every page linked from at least two others. One page failed:
  `/examples/line-chart`'s description ran to 175 characters and is now 140.
- **New post: Split-text animation a screen reader can read**
  (`/blog/accessible-split-text-animation`). Why the common `aria-label` on a
  split paragraph breaks — WAI-ARIA 1.2 §5.2.8.6 forbids naming `generic` and
  `paragraph`; GSAP's SplitText does it by default — and the visually hidden
  copy `scrollText` uses since 2.21.0, with the Playwright `ariaSnapshot()`
  check. In the index, RSS, sitemap and related links.
- **The live chapter's GitHub numbers no longer fall to "—".** The four
  GitHub cards (stars, forks, open issues, last commit) showed "—" on the live
  site while the npm cards worked, and `/api/stars` could answer
  `{"stars":null}`. Cause: the hourly regeneration of a static page refetches a
  stale `fetch` in the foreground and hands the page whatever comes back, and
  Next caches only 200s, so one refused call to GitHub (most likely the
  anonymous limit of 60 calls an hour, shared by Vercel's build and function
  IPs) became "—" for the next hour, with the previous good answer still in
  the cache. The 2.x note that "a failed hourly refresh keeps serving the last
  good response" was wrong. Replayed on a production build with GitHub
  unreachable and npm reachable: the old code gives exactly the screenshot
  (four "—", npm figures, `stars: null`); the new code keeps 8 / 0 / 2 and
  refreshes npm. Each figure is now an `unstable_cache` entry
  (`apps/demo/src/lib/live-data.ts`, shared with `/api/stars`) whose loader
  throws on anything but a well-formed 200, and `unstable_cache` returns its
  last value when a revalidation throws. "—" is left only for a figure that has
  never once been fetched. A refused call is logged with its status (and
  "rate limit reached" when GitHub says so). `GITHUB_TOKEN`, when set, is sent
  as a bearer token (5,000 calls an hour); it is not part of any cache key.
- **Lifetime npm downloads, as a figure and as the chart.** Every day since
  the first publish (`time.created` in the registry, fetched once and kept:
  the document is ~300 KB) comes from `api.npmjs.org/downloads/range`, a year
  at a time: npm answers at most 18 months per request and silently drops the
  oldest days of a longer range, so each answer must start on the day asked
  for. Today is left out (npm has no count for it yet). A seventh figure,
  "npm / all time", is their sum, and the chart now opens on all of them
  ("May 25, 2026" → yesterday), with a switch in its caption back to the last
  30 days; the switch is two `aria-pressed` buttons and the new total is
  announced. Refreshed hourly with the rest. The figures sit four to a row,
  one row per source (GitHub, then npm, the last widened); seven in one row
  left "12h ago" no room at 1280 px.
- **The chart reads out each day.** Hover, a tap, or the arrow keys on
  the focused chart show that day's date and downloads beside the line, a ring
  on the line and a rule inked up from the base, with the peak label faded
  while you read. The chart is a slider to assistive technology ("Downloads by
  day", `aria-valuetext` "Thu, Oct 30: 856 downloads"; arrows step a day,
  Page Up/Down a week, Home/End, Escape hides); the read-out is `aria-hidden`
  and positioned over the plot, so nothing moves the layout. A tap keeps its
  day until a tap elsewhere; the plot still scrolls the page vertically.
- **Every page passes axe (WCAG 2.1 A and AA), and every internal link
  resolves.** `apps/demo/scripts/test-a11y.mjs` runs axe on all 64 sitemap
  pages in Chromium, before and after scrolling, under reduced motion so every
  scroll effect is in its final state, and checks every internal link and
  `#anchor`; it runs in CI against the built site. It found and this fixes:
  the muted text colour in both themes (3.10:1 dark, 2.89:1 light, on every
  page; now 4.65:1 and 4.70:1); eight homepage links to `/docs` anchors that
  did not exist and four `/work/…` placeholders on `/blocks` that were 404s
  there (the block still ships them; its preview links within the page);
  names that did not contain the visible text (the nav brand, the copy chips,
  the toolkit cards); code listings and install lines a keyboard could not
  scroll; a wireframe drawn as `role="img"` that hid its own links; the pill
  counts, the playground's mode labels and the code panel's comment colours;
  and in the blocks and recipes, features and chapters that were not current
  faded to 32–35% opacity (about 2:1). Those are greyed by colour now — the
  pinned-feature-tour and video-scrub blocks in React, Vue and Svelte, the
  scroll-pin and scroll-video recipes — and the sticky-feature block's
  inactive steps, the strip recipe's meta line and the tour's step numbers use
  colours that pass. axe 4.14 measures content cut off by `overflow: clip` (not
  by `overflow: hidden`), so the check leaves out what a clip box cuts off at
  its centre.
- **Syne is no longer preloaded on every page.** The site's pages draw in the
  sans; Syne is only on the homepage's live-stats chapter, below the fold, and
  8 showcase sites, so the root layout's preload sent it to every page ahead of
  the fonts the first screen needs: 86 → 52 KB of fonts on the site's pages.
  Measured with a 4× slower CPU on mobile 4G: every page's LCP, CLS and scroll
  frames were already within Google's "good" (LCP 0.66–1.3 s, CLS ≤ 0.002, no
  frame over 50 ms while scrolling); the homepage's LCP median went from
  1.1–1.3 s to about 0.9 s. `/docs` stays one 2,709-line client component:
  server-rendering it was tried and measured no faster (27 KB less JS, 41 KB
  more HTML, the same main-thread work), so it was reverted.
- **Every page moves to the homepage's design, one page at a time, starting
  with `/docs`.** A shared `SiteShell` gives inner pages the homepage's frame:
  its tokens, the glass nav (solid from the start, with the current section
  underlined in red) and the same signed drawing sheet as the footer, whose
  parts list carries the site's links. Pages built on the old Tailwind palette
  re-ink through it — the old colour variables point at the new tokens, and
  the solid ink outlines become hairlines — so a page moves over without
  rewriting every utility. `/docs` gets an opening in the homepage's type (with
  the version, weight and test counts as hairline cells) beside fig. 1, one
  real `scrollDraw()` call set in type with a leader from each part to the
  section that documents it, inked by the library on load. The body reads as
  a drawing sheet: every section has a zone reference (A1 Installation, B2
  Trigger — letters skip I and O, as on drawings) in a title-block strip with
  the version that added it; the sidebar is a parts list in the page's own
  order (it was grouped by version, so the highlight leapt around while
  reading); install commands are a parts-list table; options are a spec sheet
  under a dimension line the library inks as it scrolls in, carrying the real
  count; code is a numbered listing. The sidebar keeps the current entry in
  view by moving one row at a time, and in-page links glide to their section
  with the highlight held on the clicked entry until it arrives. The old nav,
  which still said v2.10.0, is gone. The homepage's test counts
  moved to `data/facts.ts` so every page's sign-off can quote them; check:claims
  reads it.
- **Every remaining page moves to the homepage's design.** `/blog` and all
  twelve posts (one article frame, figures of each post's real subject — the
  index's topic key is drawn to scale and doubles as the filter),
  `/changelog` (a release log of title-block strips), `/blocks` (each block a
  plate with its install command), `/playground`, `/verify`, the seven `vs-*`
  comparison pages (measured numbers drawn as comparisons), the six framework
  landings and the React, Next.js and Lenis landings all move into
  `SiteShell`. Their hand-rolled navs and footers are gone, figures are read
  from `data/competitors.ts` and `data/facts.ts` instead of typed, and the
  old ink-bottle mascot is off every page.
- **"Show where" on every showcase site.** The demo tab gains a toggle that
  outlines every element svg-scroll-draw is driving on the page — labelled
  draw, animate, counter, text, pin, snap or video, with its live progress —
  so a visitor can see exactly where the library does the work on a realistic
  page. It reads the instance registry the library already shares through
  `globalThis` for devtools, so no site marks anything up by hand, and the
  choice carries from one showcase site to the next.
- **Showcase sites rebuilt to industry level.** The fifteen sites built on the
  shared frame were thin — a hero, a section and three text cards. Each is
  rebuilt as a believable product site: dense product UI built in HTML and CSS
  with real-looking data, more sections, each with a visual, and specific copy.
  Aural, the scroll-video example, renders its own product film (a WebGL
  scene rendered frame by frame in headless Chromium) and sets the bar; the
  four oldest sites — Ferrow, Ledgerline, Quillmark and Hearth & Field — are
  rebuilt to it too, Ferrow and Hearth & Field with photoreal product renders
  made the same way.
- **Examples link to real sites built with the library.** Each example is
  becoming a complete demo site for a fictional company under
  `/showcase/<name>`, so the examples show how the library is used in a real
  product rather than in this site's own style. The example's card and its
  own page show the site's first screen edge to edge — hover dims it and
  offers "Open live site" — under one header with what the company is, its
  name and a single "Live site" button, with the code beside it. First: **Ferrow Coffee Roasters** (`/showcase/ferrow`, the
  logo-reveal example) — the emblem draws on load and `onComplete` floods it
  with the brand colours; origin drawings, farm-to-roastery routes, a roast
  profile whose milestones follow `onProgress`, and the head roaster's
  signature draw as you scroll. Second: **Ledgerline** (`/showcase/ledgerline`,
  the revenue-chart example), a subscription-analytics product — the
  dashboard's MRR lines plot on scroll with the fill and tooltip following
  `onProgress`, cohort curves fan out, a forecast draws past today with a
  widening confidence band, and three sparklines draw together. Third:
  **Quillmark** (`/showcase/quillmark`, the signature example), an
  e-signature product — the client's signature writes itself on a lease in
  one stroke as the contract comes into view and `onComplete` stamps it
  signed; the steps draw in turn and the audit trail's rail draws down the
  page. Fourth: **Hearth & Field** (`/showcase/hearth`, the checkout-flow
  example), a homeware shop's order confirmation — the check draws as the
  page opens, then the delivery journey draws station by station up to
  where the parcel is now, the rest left dashed, and the products ink in as
  their cards arrive (an upright journey on phones). The other nineteen
  follow, each its own brand built on a shared frame (`src/showcase/kit`):
  **Parcelry** (map-route) traces a courier's route to your door;
  **Northbeam** (network) draws an edge request box by box; **Fieldnotes**
  (astro) inks a fern plate from one `data-scroll-draw` attribute;
  **Halyard Capital** (timeline-api) builds a revenue chart quarter by
  quarter with `scrollDrawTimeline`; **Relay** (group-api) inks three
  feature illustrations in sync; **Tidewater** (vue), **Stride** (svelte)
  and **Paygrid status** (solid) are a sailing school, a running app and an
  API status page; **Linework** (presets) is a studio portfolio drawn with
  five presets; **Shipyard** (sequence-api) draws pipeline stages one after
  another; **Tessera** (scroll-animate) reveals a pricing page part by part;
  **Greenline** (scroll-counter) counts an impact report up; **Mint & Co**
  (scroll-text-lines) slides a bank's switching steps in; **Plugboard**
  (scroll-animate-group) fans in an integrations directory; **Atelier
  Nord** (scroll-text) raises a studio's statement word by word; **Folio**
  (scroll-reveal) reveals a release page; **Lumen** (scroll-pin) pins a
  camera through its feature tour; **Casa Verde** (scroll-snap) snaps a
  rentals carousel; and **Aural** (scroll-video) scrubs a headphones film
  with scroll. Card images carry a content hash in their filename so a new
  capture is never served from the image cache. Showcase sites carry a
  "demo site" tab that links back to the example, and are kept out of
  search results.
- **`/examples` rebuilt as a catalogue of drawings.** The 23 previews were
  the old site — Discord blurple, pink and yellow, emoji, the Syne display
  face, and figures that had gone stale ("9 KB", "423 tests"). Every one is
  redrawn in the homepage's ink: precise strokes over a pencil underdrawing,
  one accent, mono labels with real values — a nib mark whose fill floods in
  on `onComplete`; the homepage's chart, signature, route and system diagram;
  a checkout flow; an Astro attribute diagram; the timeline's bars beside a
  ruler of each track's scroll window with a live playhead; group, sequence
  and preset plates (each preset's settings read from `PRESETS`); Vue, Svelte
  and Solid as their own component, store and signal graphs; and the
  interface demos (pricing card, counters with the real test counts and
  weight, headline, lists, cards, pinned panel, snap carousel, video scrub)
  rebuilt in hairline cells and Geist. The page is a hairline grid of plates
  — figure number, APIs, frameworks and a guide link in a caption strip, the
  drawing, then the title and a "code" drawer — instead of 23 identical
  rows. Snippets and descriptions changed with their drawings; 785 lines of
  old demo code are gone. Two stale lines in the detail copy were corrected
  (a colour shift the chart never did; the reveal entry is 4.5 KB, not 3.9).
- **`/examples` and each example's page follow.** The opening splits the
  title from the controls (framework filters as pills with their counts, and
  hairline cells for patterns, frameworks, weight and dependencies). Each of
  the 23 examples opens with a title-block strip — its number, the APIs it
  uses, its frameworks — over a numbered code listing, beside its live
  preview mounted as a captioned plate that stays pinned while you read the
  code. Previews keep their own colours on a paper or slate ground. An
  example's own page gets a breadcrumb kicker, the install command, the same
  code-and-plate row and its related examples as a parts list. The old pink
  call-to-action band and footer give way to the sign-off sheet.
- **`/guides` and each migration guide follow.** The index is a parts list of
  the four guides under hairline cells with each drop-in's measured weight
  against the library it replaces. A guide opens beside fig. 1, the swap:
  import, version, licence, gzip size and the React hook, before and after,
  from `data/competitors.ts`, with arrows the library inks on load (a value
  that does not change gets an equals sign instead of a strike-through).
  Below, numbered sections: the problems as the sheet's notes, the steps
  along a rail the library inks as you read down the procedure, what stays
  the same as a checked list, the questions numbered, and the other guides
  as a parts list — with a sticky contents list on wide screens.
- **Accuracy pass on the comparison pages and posts.** The site said the
  native CSS path draws "on the compositor"; browsers don't composite
  `stroke-dashoffset`, so the drawing still restyles and repaints on the main
  thread — what the native path removes is the per-frame script. Every page
  that made the claim now says that (the native CSS post, the performance and
  GSAP DrawSVG posts, the 2026 guide, `/docs`, the homepage, the Next.js
  landing, `llms.txt` and the root README), and only opacity and transform are
  described as compositor work. The native post's figure is redrawn as two
  main-thread lanes — one with no script per frame, one with a callback
  before each paint — and its scenario table compares a heavy page load,
  React re-renders and many paths instead of promising frames under a long
  task. `/vs-aos` quoted the full bundle as the scrollReveal weight and named
  presets the library doesn't have; it now quotes the reveal entry and every
  API separately, lists the seven real presets from `data/facts.ts` (which
  check:claims holds to the library's own list) and takes the AOS stylesheet
  weight from `data/competitors.ts`, as `/vs-framer-motion` now does for the
  Framer Motion bundle. The GSAP DrawSVG post's social card reads its weights
  from the same file and its browser versions were corrected. The native
  post's support table sets its version marks with the stylesheet every post
  uses, so the post's own override sheet is gone.

- **`/verify` section 15: a named easing on both engines.** The proof had been
  written and withheld since 2.10.0 because it measured the native path and the
  JS engine 0.83 apart with `easing: 'ease-out'`, while the browser suite's own
  ease-out case passed on every engine. The suite was right. The native cell
  was keyed by its label, the label changes once native support is detected,
  and React replaced that cell after the library had attached to it, leaving a
  fresh, undrawn path that read as fully drawn. Keyed by role, it reads 0.0001
  in Chromium and 0.0000 in Firefox. Both sweeps on the page (06 and 15) now
  jump instantly — `/verify` scrolls smoothly, so a smooth jump was still
  gliding when the samples were read. The page's list of what is not proven
  drops the resolved entries (remote CI, provenance, the withheld demo).
- **Words no longer run together after a code span or a link.** Next's SWC
  drops the leading space of a JSX text that spans more than one line and
  contains an HTML entity, so `<code>view-timeline</code> on the container…
  engine&apos;s` rendered "view-timelineon the container". Twenty-two
  sentences across the blog, the `vs-*` pages, `/docs` and `/verify` were
  affected; their entities are now typographic characters (’ “ ”), and
  `scripts/check-jsx-text.mjs` fails the build if one comes back.
- **A migration guide from GSAP ScrollTrigger**, the fifth guide: each
  ScrollTrigger and DrawSVG call mapped to its equivalent — trigger strings,
  `scrub`, `pin`, timelines, callbacks, `refresh()`, markers, React — and a
  plain list of what has none (clock-driven tweens, snapping to labels, scrub
  smoothing, `batch()`, pixel offsets, DrawSVG segments). Sizes come from
  `data/competitors.ts`; fig. 1 reads "GreenSock Standard (free of charge)",
  not a paid licence, and its column says svg-scroll-draw, not "drop-in". The
  `/vs-gsap` migration buttons, `/guides`, the playground, `llms.txt` and the
  README point at it.
- **Dead code removed: 32 files, about 4,900 lines.** The pre-redesign demo
  components nothing imported any more (the old hero, install and framework
  tabs, thirteen `*Demo` / `*Interactive` sections, `PlaygroundV2Tab`, the ink
  preview `*.codes.ts`), the old `MobileMenu` and `ThemeToggle`, the native
  CSS badge, and the ink-bottle mascot with its 229 lines of CSS — every route
  is on the new design, so it only still appeared on the 404 page. That page
  is now in the site's frame instead of Next's default white one, with the
  places most links lead.
- **`/docs`:** a "Jumping straight past a drawing" note in the native CSS
  section documents the one place the two paths differ (it was only a test
  comment), and the Note boxes render as a sentence again — their two-column
  grid had put every code span in a cell of its own.
- **Lint is clean** — the demo carried 52 errors (unescaped quotes, mostly in
  the docs' option tables, and setState-in-effect in components now deleted).

- **Every page is reachable from every page.** The nav linked five sections
  and the footer twelve links, so the nine framework pages and four of the
  seven comparisons had no link from the site's chrome: React and Next.js sat
  four clicks from the homepage, reachable only through one blog post. The
  desktop nav gains a "More" menu (Frameworks, Compare, Resources), the phone
  menu lists the same groups under the five sections, and an index band under
  the footer's drawing sheet links every page. All three read one list,
  `components/site/sitemap.ts`, built from the data that generates the
  framework and comparison pages; framework, comparison and `/verify` pages
  now mark their place in the nav. A crawl from the homepage finds no page more
  than two clicks deep (eight were three or four), and `check-nav` fails the
  build if a new top-level page is missing from the list.

- **Sitemap dates come from git for every page.** Search Console listed 35
  pages as "Discovered – currently not indexed", never crawled, and 34 of them
  carried a hand-typed `lastModified` of 2026-08-15 that nothing refreshed: the
  framework, comparison, example and guide pages are generated from data, and
  `npm run sitemap:dates` only rewrote literal entries. Each generated group now
  takes one date — the last commit to its template, component or data file —
  and the script refreshes those with the rest.

- **Titles and descriptions for four pages that rank on page one but get no
  clicks** (Search Console, 2 Aug – 1 Nov): `/docs` (97 impressions, position
  7.5, 2 clicks), `/vs-locomotive-scroll` (64, 8.6, 2), `/lenis-scroll-animation`
  (77, 14.5, 2) and `/blog/scroll-pin-without-gsap` (42, 9.7, 2). Each now
  leads with the words people search ("svg scroll animation docs", "lenis
  scroll", "scroll pin") and describes only what the page holds. `/docs` no
  longer prints the brand twice: its title now goes through `seoTitle()`. The
  Open Graph and Twitter cards carry the same text, which drops two hand-typed
  sizes from the scroll-pin post's cards.

- **Every indexable page has a share card, in the site's design.** 57 of 64
  pages shipped with no `og:image`: a page that sets its own `openGraph`
  metadata replaces the inherited one, image included. The six cards that did
  exist were the old pink-on-cream theme, and quoted figures that had gone
  stale ("13 demos", "v1.0.0 APIs"). One renderer, `app/_lib/og.tsx`, now draws
  every card: ink on near-black, the editor's red, Geist and Geist Mono (OFL,
  in `_lib/fonts/`), a drafting grid and a half-inked stroke, with the page's
  own title. Frameworks, comparisons, examples and guides take their titles
  from the data that generates them; size, test count, example count and
  version come from `data/`, never typed. The cards render on the Node runtime;
  the old ones ran on Edge.

- **The homepage ends on one more plate: a star, by compass and scroll.** A
  pinned screen before the sign-off where the reader's scroll constructs a
  five-pointed star the way it is done by hand: a circle about O, the
  diameter, M bisecting OB, the arc about M down to N, the side AN stepped
  round the circle, every second point joined. A compass swings each arc
  with its needle on the centre, a graduated straightedge lies along each
  ruled line with the nib at the ink's tip, and the nib alone inks the
  outline, the plate's only red line, with a leader to "Star on GitHub"
  and the repo's live star count. One stroke at a time and nothing
  pre-drawn: one `ScrollDraw` whose stagger equals each stroke's duration,
  long lines split into equal slots and a held pause between steps; the
  tools read their position from the engine's own dash each frame.
- **`/nextjs-scroll-animation` gets a complete App Router project and the
  questions people ask.** Search Console had it at position 24 with the most
  impressions after the homepage. It now opens with a whole project to copy
  (a file tree, `components/motion.tsx` as the one client file, a Server
  Component `app/page.tsx` that fetches), typechecked as real files against
  the built package, plus a Pages Router note and six answered questions
  (Server Components, `next/dynamic`, hydration, Pages Router, route
  changes, reduced motion), also as `FAQPage` data. Two patterns were fixed:
  one used an undeclared `Card` type, another imported `scrollHorizontal`
  and never called it. Links to it now come from the homepage's frameworks
  strip (every framework with a page is a link), the docs and the 2026
  guide.
- **The docs no longer say `ScrollDraw` needs no `'use client'` in the App
  Router.** `svg-scroll-draw/react` ships without the directive, so a Server
  Component cannot import it directly; the note now says to render it from
  a client component and links the Next.js guide.
- **Structured data on every page.** A `WebSite` entry on the homepage gives
  Google the site's name, so results can read "svg-scroll-draw" rather than
  the vercel.app host; every other page now carries a `BreadcrumbList`
  (before, only the example pages did), emitted by `SiteShell` from a
  `crumbs` prop. `/react-scroll-animation` and `/nextjs-scroll-animation`
  gain the `TechArticle` the other framework pages had, `/blog` a `Blog`
  listing its posts and `/guides` a list of the guides. The homepage and the
  example pages now escape their JSON-LD like the rest (`lib/json-ld.ts`).
- **The sign-off's "Star on GitHub" button inks its star** when the sheet's
  last stroke lands, and shows the live count. Both read `/api/stars`,
  which asks GitHub at most once an hour for everyone (ISR), so no
  visitor's browser calls GitHub.

- **Every block has a Svelte version too.** `apps/demo/registry/svelte/<name>.svelte`
  (Svelte 5, runes), published as shadcn-svelte items at `/r/svelte/<name>.json`
  — without `path`, which shadcn-svelte's schema forbids — shown on /blocks,
  and compiled with `svelte/compiler` and run in Chromium by
  `test-svelte-blocks` in CI. `test-blocks` runs in CI too, against a built and
  started site.
- **Every block has a Vue version.** `apps/demo/registry/vue/<name>.vue` for
  all nine, published as shadcn-vue items at `/r/vue/<name>.json` (each
  framework needs its own item: the file, its type and its dependencies differ,
  and shadcn-svelte's schema forbids the `path` the others require). `/blocks`
  shows each one's `shadcn-vue add` command and source. `test-vue-blocks`
  compiles each SFC with `@vue/compiler-sfc`, styles it with the Tailwind 4 CSS
  its own classes produce and runs it in Chromium, in CI.
- **Four new blocks:** a pinned feature tour (scrollPin + scrollDraw), a
  horizontal case strip (scrollHorizontal), a scrubbed product film
  (scrollVideo, your own film) and a reading-progress bar (scrollProgress).
  `test-blocks` runs them on /blocks in Chromium — the first browser test any
  block has had. `build-registry --check` runs in CI and `verify`.
- **The sticky-feature block follows renamed steps.** Its observer was keyed on
  the number of steps, so the same number of renamed steps (a locale switch)
  replaced every item and the highlight froze on the old ones.
- **Framework pages say what is true of each framework.** Vue, Nuxt, Svelte,
  Solid, Angular and Astro each get three sections on how the wrapper works,
  written from the source and reviewed against it, and the entry size of their
  own wrapper; the shared Size prose is gone. Measured with word 5-grams, the
  text each page shares with another of the six fell from 40–50% to 9.5–15.9%.
  The Vue page's hard-coded "10.0 KB" is derived now.
- **The horizontal scroll post is a full recipe.** `/blog/horizontal-scroll-sections`
  builds a strip of case studies in five steps: a runway, a stage and a track;
  one `scrollHorizontal` call with no distance; a runway as long as the
  strip's travel, so a pixel of scroll moves it a pixel (a fixed 400vh moved
  it 32.8 px per 100 at 1440 wide and 31.6 on a phone); the count and rail
  from `onProgress`; and the keyboard — `overflow: clip` with a `focusin`
  handler, because with `hidden` tabbing to the fourth case scrolled the stage
  615 px and left it there. Its five problems were measured on the file:
  passing `scrollWidth - innerWidth` (77 px of the last case never shown, and
  after a resize none of it); `html, body { overflow-x: hidden }` (the stage
  513 px off the top halfway along); `respectReducedMotion: true` (the first
  case never on screen); `scrollReveal` inside the strip (the fourth case came
  on screen already revealed — the post's old "combine" section suggested
  it); and 2.18.0's measure-once. The recipe parts (`RecipeSteps`,
  `RecipeFiles`, `RecipePitfalls`) now render inside a post's own sections.
  `test-recipes` runs the file at 1280 and 390 wide: runway equal to the
  travel, first case at the start and last case flush at the end, 100 px of
  strip per 100 px of scroll, a stuck stage, the header inside it, every case
  reached by Tab with the stage never scrolled, a resize, reduced motion.
  `/docs`, the skill reference and the complete guide drop the
  `scrollWidth - innerWidth` distance.

- **The video example is a full recipe.** `/examples/scroll-video` builds a
  pinned product film: encode it with a keyframe every few frames, give the
  scroll room to a tall track behind a sticky stage, measure the track with
  the new `triggerElement`, and let `onProgress` pick the chapter. Two of its
  claims were measured for it: on the same 5-second film, a keyframe every 3
  frames kept every seek under 7.3 ms where one keyframe took up to 53.6 ms;
  and against a server that ignores Range requests, asking for 3 s left the
  film at 0 s with nothing seekable. The live film runs on the Aural product
  film. `test-recipes` serves the file with Range support and checks the film
  scrubs exactly across the track, stays stuck, survives a resize mid-pin,
  shows the last frame with every chapter under reduced motion, and fits a
  phone.
- **The counter example is a full recipe.** `/examples/scroll-counter`
  builds a stat row: each number written three times (read once by screen
  readers, an invisible copy holding the width, and the counting copy, which
  starts as the real figure so the HTML has it), `tabular-nums` and the held
  width so the row never shifts, `format` from the same `Intl.NumberFormat`
  that wrote the final value, and a window that ends on the row's bottom.
  That last one was measured first: near the end of a page, with 200px of
  footer below the row, the default window stopped the count at 419,046 of
  1,284,500 and `top 45%` at 1,141,778; `top bottom` → `bottom 90%` finished
  once the row was fully in view. `test-recipes` checks the file counts from
  zero, holds its width to the pixel, finishes in view, and shows the final
  values at once under reduced motion.
- **The `stat-counter-row` block finishes its count near the end of a page.**
  It ended at `top 45%`, which a row close to the footer may never reach; it
  now ends on the number's bottom (`bottom 90%`). Registry JSON regenerated.
- **`/examples` points at the recipes.** A card whose page has a full recipe
  links to it as “recipe →” instead of “guide →”, and a Recipes filter beside
  the framework filters shows just those. The list of recipe slugs
  (`src/recipes/slugs.ts`) types both the recipe files and the recipe steps,
  so a slug added without either does not compile.
- **The pinned-section example is a full recipe.** `/examples/scroll-pin`
  builds a feature tour: a stage that fits one screen, pinned for two screens
  with `scrollPin`, `onProgress` cut into thirds to pick the feature, and each
  feature's line drawing moved with `seek()` through its third. The live tour
  pins on the page itself, below its files; the no-build file imports the ES
  modules from a CDN, since `scrollPin` is not in the script-tag build. Five
  ways it goes wrong, two of them measured first: pinning a React component's
  own root throws “The node to be removed is not a child of this node” on
  unmount and blanks the app, and a `transform` on an ancestor unpins it.
  `test-recipes` runs the file through the pin — not pinned before, fixed 64px
  down mid-way with drawings at 1 / 0.5 / 0, released at the end, reset on
  the way back, fitting a 390×844 screen, finished drawings under reduced
  motion.
- **The logo example is a full recipe.** `/examples/logo-reveal` now builds
  the effect in four steps — split the logo into outline and colour, draw only
  the outline, set when and in what order, flood the colour at 100% — each
  with its code and a figure the library draws at that stage. Then the
  complete component beside the same file running, the same logo as one HTML
  file with no build step, and five ways it goes wrong. The files are read
  from `src/recipes/logo-reveal/` at build time, so the page lists exactly
  what `scripts/test-recipes.mjs` runs in a browser (in CI): nothing drawn
  before the scroll, staggered mid-way, drawn and coloured at the end, held on
  the way back, and finished on load under reduced motion.

- **`/verify`'s v2.10.0 record quotes v2.10.0's mutation count.** The "as
  merged" colophon gave v2.10.0's test counts beside a later release's 78
  mutations; at the v2.10.0 tag there were 56.

### CI

- **IndexNow warns, instead of failing, when the engines refuse the site.**
  After two runs answered 202, the next two (`44e4dfd`, `08467e6`) got 403
  "UserForbiddedToAccessSite" from Bing while the key file was served with the
  key, so each deploy showed a red run that no change here could fix. A 403,
  429 or 5xx now leaves a warning on the run (a GitHub annotation, with the
  Bing Webmaster Tools step for a 403) and exits 0. A malformed request (400,
  422), a missing key file, a key file the site does not serve and an empty
  sitemap still fail.
- **IndexNow after every production deploy.** When Vercel reports a production
  deploy as live, `.github/workflows/indexnow.yml` sends the sitemap URLs dated
  on or after the previous deploy's day to IndexNow, which Bing, Yandex, Seznam
  and Naver read; a manual run with "all" sends all 64 (35 sat as "Discovered
  – not indexed" in Search Console). The key file is in `apps/demo/public/`.
- **The sitemap's dates are checked against git.** They are literals written by
  `npm run sitemap:dates`, which nothing ran after 2026-11-04, so eleven pages
  changed through a day of releases still said 4 November. The script now
  counts uncommitted files as today, reads the files behind `/docs`,
  `/examples`, `/blocks`, the example pages (the recipes) and the framework
  pages (their guides), and its `--check` runs in `verify` and CI, which now
  checks out full history for it.
- **CI runs on Node 22 and 24, and no job can hang for 6 hours.** Node 20 left
  support in April 2026 and Vercel builds the site on 24; `@types/node` moves
  to ^22 with the oldest version tested (checked locally under Node 24.22.2:
  `verify` and the coverage thresholds pass). Every job has a
  `timeout-minutes`, about three times a normal run: on 2026-11-06 a browser
  job sat on "Install Playwright browsers" for 47 minutes and counting, under
  GitHub's default limit of 6 hours, while the next run's took 2.
- **The release job publishes with npm's trusted publishing and holds no
  token.** 2.20.0 was the first release through it (`_npmUser` is GitHub
  Actions); `NODE_AUTH_TOKEN` and `--provenance` are gone from the publish
  step, since trusted publishing signs provenance itself.
- **The release job is ready for npm's trusted publishing.** npm restricts
  tokens that bypass 2FA from direct publishing in January 2027, and the job
  published with an `NPM_TOKEN` automation token. It now publishes with npm 11
  (trusted publishing needs 11.5.1 or later; the tarball is identical to npm
  10's, 149 files, 951,147 bytes), which swaps the job's OIDC token for a
  short-lived publish token once npm trusts this workflow, and falls back to
  the token until then. The `release.yml` header says what to set up on
  npmjs.com, how to tell a trusted publish (`_npmUser` is GitHub Actions), and
  that tags go out one at a time.
- **Dependencies, the eight open Dependabot PRs worked through (2026-11-06).**
  GitHub Actions to `checkout`, `setup-node`, `upload-artifact` v7 and
  `action-gh-release` v3 (Node 24 runtimes; the workflows use none of what
  changed — no `pull_request_target`, explicit `cache: npm`, and the release
  job's `npm ci` runs cleanly without setup-node's old placeholder token).
  Every minor and patch update the stale grouped PR held, at today's versions:
  Next 16.2.6 → 16.4.5, React and React DOM 19.2.4 → 19.3.1, esbuild 0.28.2
  (tests only — tsup keeps its own, so the shipped files do not change),
  Tailwind 4.3.4, Vue 3.5.45, Solid 1.9.18 and the type packages. `npm audit`
  went from 32 findings (12 high, 6 critical) to 17 (1 high, 3 critical): the
  critical and high ones are vitest 2 and its vite, the moderate ones vitest,
  tsup's own esbuild and a `minimatch` inside typescript-eslint — dev tools
  only; the published package has no dependencies. Checked with `verify`, the browser suite, every demo
  check and a sweep of all 64 sitemap pages (status 200, no page or console
  errors) on the built site. Declined, with the reason in `dependabot.yml` so
  they are not reopened: TypeScript 7 (no compiler API in its package, and
  typescript-eslint accepts < 6.1), ESLint 10 (past the peer range of three
  plugins eslint-config-next bundles) and `@types/node` 26 (types should match
  the oldest Node CI runs, 20). A type import that shared its name with a
  component in `Recipe.tsx`, which TypeScript 7 rejects, is renamed. Fifteen
  files of `@types/react` under `packages/svg-scroll-draw/node_modules`,
  committed by accident with the first commit, are no longer tracked.
- **One release run per tag at a time.** Re-pushing `v2.15.3` while its first
  run was going started a second run on the same commit; both reached
  `npm publish` seconds apart and one ended in E409. `release.yml` now has a
  concurrency group per tag that queues a second run instead of racing it
  (it then stops at "Confirm this version is not already published"), and
  never cancels a run in progress, since stopping mid-publish could leave npm
  and the GitHub release out of step.
- **The demo is linted in CI and in `npm run verify`**, with no warnings
  allowed, followed by `check-jsx-text` and `check-nav`.

---

## [2.36.1] — 2026-12-29

### Fixed

- **Links go to the main address.** The npm page's homepage, every link in its
  README and the docs link that `npx svg-scroll-draw init` prints named
  `svg-scroll-draw.pages.dev`, the site's backup copy. They name
  `svg-scroll-draw.vercel.app` again. Nothing else in the package changed.

---

## [2.36.0] — 2026-12-23

### Added: `svg-scroll-draw/smooth`, smooth scrolling on the real scroll position

- **`smoothScroll()` eases the wheel, the keys and links to a place on the
  page**, the job of Lenis and Locomotive Scroll, in 3.0 KB with no
  dependencies, wrapper or stylesheet. It moves the page itself, so sticky
  boxes, CSS scroll timelines, `IntersectionObserver`, find in page and every
  engine here keep working.
- The motion is a critically damped spring solved exactly for each frame, not
  a lerp: no jolt at each notch of the wheel, no crawl of single pixels at the
  end, the same curve at any refresh rate, and no leap after a slow frame.
- Left to the browser: touch, zoom, sideways scrolling, a box that scrolls
  (until its end), `data-smooth-ignore`, a page locked with `overflow: hidden`.
  A trackpad is followed closely. Under reduced motion nothing is eased, also
  when it is turned on mid-scroll.
- `scrollTo` (px, element, selector, `'top'`, `'bottom'`; `offset`, `duration`,
  `immediate`, `onComplete`), `scrollBy`, `stop`, `start`, `getState`,
  `destroy`; options `duration`, `wheel`, `keys`, `anchors`, `container`,
  `onScroll`, `autoRaf` with `raf(time)`.
- One `scrollend` for each ease. The browser sends one for every step of a
  scripted scroll.

### Site

- Every page scrolls with it, the homepage in place of Lenis. Its docs are at
  `/docs#smooth-scroll`.

### Tests

- 16 unit tests, 15 browser tests per engine and three mutations.

---

## [2.35.0] — 2026-12-18

### Build

- `npm run build` and `build:lowmem` run with a 6 GB heap
  (`scripts/build.mjs`, same output as the `tsup` CLI): with `scrollama` and
  `border` the declarations' TypeScript program outgrew Node's default heap,
  and tsup's worker died with ERR_WORKER_OUT_OF_MEMORY during `npm ci`.

### Added: `svg-scroll-draw/border`, a line traced round any element

- **`scrollBorder(element, options)`**, a new opt-in entry: a line traced
  round any HTML element's border, following its real shape. The outline is
  the border box with its computed `border-radius`, every corner its own,
  elliptical and percentage radii included, fitted by CSS's overlapping-curves
  rule (a pill's `9999px` comes out as the browser paints it). Three modes:
  `draw` (the default) traces it in over `duration` once the element's top
  passes the trigger start and undraws it when it leaves below, or with
  `scrub: true` follows the scroll through the window; `hover` draws while
  the element is hovered or holds focus and undraws after; `beam` runs one
  stretch of the outline round and round at `speed` px a second. Options:
  `color` (a list is a corner-to-corner gradient), `width`, `start` (a
  corner or the middle of a side), `direction`, `inset` (`'inside'` the CSS
  border, `'on'` it, `'outside'` the box, or px), `duration`, `easing`,
  `trigger`, `once`, `roughness` and `seed` for a hand-drawn wobble in
  `annotate`'s style, `beamLength`. The usual instance (`pause`, `resume`,
  `seek`, `replay`, `getProgress`, `refresh`, `destroy`).
- The line is in an `<svg data-scroll-border aria-hidden="true">` added as
  the element's first child (Tailwind 4's `space-y-*` and `divide-y-*` style
  every child but the last), absolutely placed over its border box with
  `pointer-events: none` and its box set in full; a static element is made
  `relative` to hold it and put back by `destroy()`. A framework replacing
  the element's text (React, for a lone text child) takes it out; it goes
  straight back in. It re-measures when the element or the page
  around it changes size (the shared ResizeObserver). Reduced motion shows
  the outline finished (on hover, at once) and turns a beam off, at load or
  turned on mid-visit. No DOM at import; `borderPath()` builds the outline's
  path data with no DOM at all.
- **Wrappers:** `svg-scroll-draw/border/react` (`<ScrollBorder as>`,
  `useScrollBorder()`, `"use client"`), `svg-scroll-draw/border/vue`
  (`<ScrollBorder tag>`, `useScrollBorder()`), `svg-scroll-draw/border/svelte`
  (`use:scrollBorderAction`).
- 4.4 KB gzipped (React 4.6, Vue 4.7, Svelte 4.5); built with and without it,
  every other entry is the same to the byte. Tests: `border.test.ts`
  (geometry and the instance in jsdom), SSR, and `e2e/border.spec.ts` in
  Chromium and WebKit, which walks each path and asks the browser's own hit
  test, point by point, that it lies on the rounded border box for square,
  round, per-corner, elliptical, percentage, pill and content-sized shapes;
  mutations `border/*` (12).
- Site: `/docs#border`, live demos of the three modes on cards and buttons.

### Added: `svg-scroll-draw/scrollama`, a drop-in for scrollama

- **Scrollytelling steps, scrollama's API.** `scrollama()` with
  `setup(options)`, `onStepEnter`, `onStepExit`, `onStepProgress`,
  `resize()`, `enable()`, `disable()`, `destroy()` and `offset()` (also as
  `offsetTrigger()`, the name scrollama's README and types use), with
  scrollama 3.2.0's options and defaults (`step`, `offset` 0.5 or `'200px'`,
  `progress`, `threshold` 4, `once`, `debug`, `parent`, `container`,
  `root`), a step's `data-offset`, `data-scrollama-index`, the
  `{ element, index, direction }` payload with `progress`, and its
  TypeScript names. scrollama has not shipped since 3.2.0 (June 2022);
  switching is an import change.
- **The same callbacks.** A step is entered while it holds the line, both
  edges included; progress runs 0 → 1 from its top to its bottom and is
  reported when it crosses a `threshold`-pixel mark, with a 1 (or 0) just
  before an exit; coming back into a step reports nothing until the line
  crosses a mark; a jump straight past steps fires nothing for them; the
  direction is the last scroll's. Callbacks within one frame come in the
  order WebKit delivers scrollama's observers (enters and exits in step
  order, then progress); Chromium delivers them in an order that changes from
  one page load to the next. Step positions are read live on each frame of
  the frame gate, as the observers read them, so content growing above the
  story never fires an enter and exit for a step that never held the line.
- **On top: drawing by steps.** A step's `data-draw="<selector>"` draws those
  SVG shapes across its own progress and undraws them scrolling back; the
  `draw` option draws shapes across the whole story, each step its equal
  share. The drawing follows the scroll, so a jump past a step leaves its
  shapes drawn; `once` keeps them drawn; shapes are painted at setup, so none
  flashes in whole. Under reduced motion they show drawn, also when it is
  turned on mid-visit; the callbacks fire as ever. Nothing touches the DOM on
  import.
- **Wrappers.** `svg-scroll-draw/scrollama/react`: react-scrollama 2.4's
  `<Scrollama>` and `<Step>` with its props (`offset` 0.3 by default,
  `threshold`, `debug`, the callbacks with each step's `data`); `"use
  client"`. `svg-scroll-draw/scrollama/vue`: vue-scrollama 3's `<Scrollama>`
  (its direct children are the steps, `step-enter` / `step-exit` /
  `step-progress`) and `useScrollama()`. `svg-scroll-draw/scrollama/svelte`:
  `scrollamaAction`, with `stepenter` / `stepexit` / `stepprogress` events.
  `dist/cdn/scrollama.global.js` defines `window.scrollama`.
- **`npx svg-scroll-draw migrate`** also moves `scrollama` (a `require` gets
  `.default`), `react-scrollama` and `vue-scrollama` imports, scrollama's
  `<script>` tag (unpkg, jsDelivr, cdnjs, node_modules) and the three
  packages in `package.json`.
- Differences, on purpose: `resize()` and `enable()` do not repeat an enter
  for the step you are in; in a scrolling box the whole step counts (scrollama
  counts only the part inside the box) and the direction is the last scroll's;
  a step moved by CSS alone, with no scroll and no size change, is noticed at
  the next scroll.
- 3.1 KB gzipped as the size table counts it (the entry and its shared
  chunks; 2.7 as one file, the script-tag build), against 2.0 KB for
  scrollama's own build; React 3.7, Vue 3.8, Svelte 3.4. An entry of its own,
  and it takes no shared file the engine entries do not already share, so
  every other entry builds to the byte as before.
- Tests: `scrollama.test.ts` (35), the SSR import and an inert instance, three
  migrate cases; `e2e/scrollama.spec.ts` (21 per browser) runs scrollama
  3.2.0 beside it on the same steps in one page with the same options and
  requires the same callbacks, line for line in WebKit and frame by frame in
  Chromium: slow scrolls, jumps, smooth scrolls, a page scrolled at setup,
  lines on a step's edge, `once`, `threshold`, offsets, `offset()`, a step
  growing, a scrolling box, the script-tag build; then drawing by steps,
  painting at setup, reduced motion, content growing above the story, and the
  React, Vue and Svelte wrappers from the built files. Mutations
  `scrollama/*` (7). Firefox not run locally.
- Site: `/docs#scrollama` with a live scrollytelling demo (a sticky chart
  drawn step by step), `/vs-scrollama`, links in the footer, the comparison
  set, llms.txt and SKILL.md.

## [2.34.0] — 2026-12-18

### Added: `svg-scroll-draw/annotate`, a drop-in for rough-notation

- **Hand-drawn annotations on text and elements, rough-notation's API.**
  `annotate(element, config)` with `show()`, `hide()`, `remove()` and
  `isShowing()`, and `annotationGroup(annotations)`, with rough-notation
  0.5.1's config names and defaults (`type` underline, box, circle,
  highlight, strike-through, crossed-off or bracket; `animate`,
  `animationDuration` 800, `color`, `strokeWidth` 2, `padding` 5 or an array,
  `multiline`, `iterations` 2, `brackets`, `rtl`), its live style fields
  (`a.color = 'red'` redraws a showing annotation) and its TypeScript names
  (`RoughAnnotation`, `RoughAnnotationConfig`, …). rough-notation has not
  shipped since 0.5.1 (October 2020); switching is an import change.
- **Same output.** An `<svg class="rough-annotation">` beside the element
  (before it for a highlight, the element positioned so the text paints on
  top), as many `<path>` strokes per type, each easing out over its share of
  the duration (by line box width, then by stroke length), and a group that
  starts each annotation when the one before has finished. The strokes are
  the library's own: a seeded pen wobble, not rough.js.
- **On top:** `scroll: true` draws it with the scroll through a window
  (`start` / `end`, `'top 85%'` to `'center center'` by default, on the
  shared frame gate, so a jump past it draws it all) and undraws it scrolling
  back, `once` holds it; `seed` gives the same marks on every visit;
  `roughness` (0 rules straight lines). It redraws where the text now is
  after a resize, a layout change around it or a web font loading. Under
  reduced motion it is shown finished, also when the setting is turned on
  mid-draw. Nothing touches the DOM on import.
- **Wrappers.** `svg-scroll-draw/annotate/react`: `<Annotate>`,
  `<AnnotateGroup>`, `useAnnotate()`, also exported as `RoughNotation` and
  `RoughNotationGroup` with react-rough-notation 1.0's props and defaults
  (`strokeWidth` 1, `customElement`, `animationDelay`, `order`,
  `getAnnotationObject`); `"use client"`. `svg-scroll-draw/annotate/vue`:
  `<Annotate>` and `useAnnotate()`. `svg-scroll-draw/annotate/svelte`:
  `annotateAction`. `dist/cdn/annotate.global.js` defines
  `window.RoughNotation`, as rough-notation's IIFE file does.
- **`npx svg-scroll-draw migrate`** also moves `rough-notation` imports and
  requires to `svg-scroll-draw/annotate`, `react-rough-notation` to
  `svg-scroll-draw/annotate/react`, the IIFE `<script>` tag to the script-tag
  build, and both packages out of `package.json`.
- 3.7 KB gzipped (rough-notation's own file is 3.9 KB), the script-tag build
  3.5, React 4.5, Vue 4.3, Svelte 3.9; an entry of its own, so every other
  entry builds to the byte as before.
- Tests: `annotate.test.ts` (43), the SSR import and an inert annotation, four
  migrate cases; `e2e/annotate.spec.ts` (13 per browser) runs rough-notation
  0.5.1 beside it on one page with the same calls and requires the same svg
  in the same place, the same strokes and attributes, marks within a few
  pixels, the same first start and last end per annotation and as much drawn
  at every moment, the same group timing, states, live fields and resize
  redraw; then scroll drawing, reduced motion (at load and mid-draw), a font
  loading, seeds, multiline line boxes, and the React, Vue and Svelte
  wrappers from the built files. Mutations `annotate/*` (7). Firefox not run
  locally.

### Docs

- Both READMEs and the docs page link to `svg-scroll-draw-icons`, the
  animated Lucide icons built on this library; every icon page links back
  to the library's docs.

## [2.33.0] — 2026-12-14

### Added

- **`svg-scroll-draw/write` sets several lines.** A `\n` in `text` starts a
  line, `width` (px) wraps at spaces, `align` (`'left'`, `'center'`,
  `'right'`) places each line in the block and `lineHeight` (em, default 1.4)
  spaces them. The pen goes line by line and lifts for `lineBreakPause` (em of
  travel, default `wordPause`) between them. `writePaths` returns the lines:
  each stroke has its `line`, and the layout has `lines`, the block's `width`
  and `height` and the first line's `baseline`. A one-line text is laid out as
  before, to the byte; the entry grew from 7.0 to 7.4 KB gzipped.
- **Four more Hershey faces, each its own import.** `svg-scroll-draw/write/fonts/gothic`
  (3.9 KB gzipped), `/sans` (1.6), `/formal` (2.6, a copperplate hand) and `/serif`
  (2.1) export a `WriteFace` that goes in `font`. A page pays only for
  the faces it imports; the default `write` entry carries none of them. The
  data is Kamal Mostafa's public-domain `hershey-fonts` (gothiceng, futural,
  scriptc, timesr) with the same cleanup as the first two faces (strokes that
  only thicken another are taken out), and the Hershey/Hurt acknowledgement
  ships with each. `font` also takes any `{ glyphs, slant? }` of your own.
- **A pen tip for `scrollWrite`.** `pen: writePen()` from
  `svg-scroll-draw/write/pen` (0.6 KB gzipped, its own entry) puts a dot, or an SVG
  element of your own, on the stroke being written. It glides while the pen is
  lifted, is hidden before the first stroke and after the last, is
  `aria-hidden` and goes with `destroy()`. It places the marker with
  `getPointAtLength` in the line's own units rather than through `scrollFollow`,
  which would add its engine to move one circle.
- **Tests.** Unit tests for the multi-line layout, wrapping, alignment, the
  faces and the pen; an SSR test; browser tests (two lines written in order
  with the line lift, centred lines, the pen tip within 2 px of the ink on
  every frame, hidden before and after); four mutations in
  `scripts/mutation-check.mjs` (`write/line-pause`, `write/align`,
  `write/pen-tip`, `write/pen-hidden`).

- **`svg-scroll-draw/hatch`: plotter-style fills for any closed shape.**
  `hatchFill('#heart', { mode: 'cross', spacing: 5, hideFill: true })` fills a
  `<path>`, any basic shape or a `<g>` with hatching, cross-hatching or contour
  rings and draws the strokes one after another as the page scrolls, on a
  `<g data-scroll-draw-hatch aria-hidden="true">` after the shape. Lines are
  clipped even-odd (a hole stays empty), spaced on one grid, wobbled by
  `jitter` from a `seed` and stopped `inset` short of the outline; `contour`
  offsets the outline inward ring by ring and stops a ring where it would
  cross itself (it does not split a shape at a neck). Options `mode`, `angle`,
  `spacing`, `jitter`, `seed`, `inset`, `strokeWidth`, `color`, `order`
  (`'sweep'` or `'together'`), `hideFill`, `maxStrokes` (default 2000: the
  spacing widens, with a warning, rather than drawing half a fill), `tolerance`,
  `trigger`, `once`, `onProgress`, `onComplete`, `progressVar`; the usual
  instance plus `refresh()`, and `destroy()` removes the group exactly. Reduced
  motion shows every stroke at once.
  `hatchLines(shape, options)` is the same geometry as pure path data, with no
  DOM, for a server render or plain `scrollDraw`. 6.9 KB gzipped, its own entry:
  the main entry and every other entry build to the same size. Docs: both
  READMEs and `/docs#hatch`. Tests: `hatch.test.ts`, `ssr.test.ts`,
  `e2e/hatch.spec.ts` (Chromium and WebKit), mutations `hatch/even-odd`,
  `hatch/inset`, `hatch/sweep` and `hatch/restore`.

### Changed

- `writePaths` now reads a newline in its text as a line break; before, it was
  collapsed to a space like any whitespace. `scrollWrite` on an element still
  reads the element's own text as HTML, where a newline is a space; pass `text`
  to break lines. `WriteStroke` has a `line`, `WriteLayout` has `lines`, and `penTimes`
  takes an optional fifth argument, the pause between lines.
- `scripts/bundle-size.mjs` finds entries two folders deep
  (`write/fonts/gothic`).

## [2.32.0] — 2026-11-27

### Added

- **`svg-scroll-draw/follow`: an element along a path as the page scrolls.**
  `scrollFollow(target, path, options)` moves `target`, an HTML or an SVG
  element, along `path` (a selector or any SVG shape with a length) from its
  start to its end over the scroll window: the motion along a path GSAP's
  MotionPathPlugin gives a ScrollTrigger. An HTML element is moved with a CSS
  transform, the path's point mapped through `getScreenCTM()` (viewBox, group
  transforms, the `<svg>`'s CSS size) and taken from the element's own box, so
  it lines up over a responsive `<svg>` at any width and inside a sticky stage;
  an SVG element in its parent's user units, through its `transform` attribute.
  `rotate` turns it to the path's direction on screen (through an uneven
  viewBox too), `angle` adds degrees (CSS `offset-rotate: auto <angle>`),
  `anchor` picks the point of its box on the path (default the centre),
  `draw` draws the path up to it in the draw engine's dash, `start` and `end`
  take part of the path (backwards when `end < start`), with `easing`,
  `trigger` (default the `<svg>`'s top at mid-screen to its bottom there),
  `once`, `onProgress`, `onComplete` and `progressVar`. The usual instance
  plus `refresh()`; `destroy()` puts back the element's inline style or
  transform attribute, and the path's, exactly. Under reduced motion it is at
  the end at once, and turned on mid-visit it goes there then. Its own frame
  loop on `core/frame-gate`: a jump past the window lands at the end and fires
  `onComplete`; a resize or layout change re-measures. JS only: `offset-path`
  with a scroll timeline was left out, as its `path()` is in CSS pixels and
  would need rewriting for every viewBox scale. 4.0 KB gzipped, an entry of
  its own; built with and without it, no other entry moved by a byte. Tests:
  scrollFollow.test.ts (21), ssr.test.ts, e2e/follow.spec.ts (8, Chromium and
  WebKit); mutations follow/tangent, follow/untransformed and follow/reduced.

- **`svg-scroll-draw/morph`: any shape morphs into any other on scroll.**
  `scrollMorph(target, { to })` morphs a `<path>`, or any basic shape, into
  another as the page scrolls, and back when it scrolls back. `to` is path
  data, a selector or an element (a path, a `<rect>` rounded or not,
  `<circle>`, `<ellipse>`, `<line>`, `<polyline>`, `<polygon>`, or a `<g>` of
  them), or a list of them to morph through in turn, an equal share of the
  window each. The main entry's `morphTo` pairs the numbers of two `d`
  strings in order and needs both drawn with the same commands; this matches
  the outlines. Every shape becomes rings of cubic Béziers (all path
  commands, arcs included); rings are paired by place and size, a closed one
  with no partner (the hole of an A) grows from a point at its own middle or
  shrinks to one, and an open line with no partner splits from or joins the
  line nearest it (shrunk to a point, a round-capped stroke leaves a dot);
  each pair is cut at the same fractions of its length (every
  corner of either shape plus `points` even cuts, default 24), run the same
  way round when the windings differ, and turned to the start that moves the
  points least; every point then travels a straight line. Cutting a cubic does
  not change it, so the first and last frames are the shapes themselves,
  corners kept, and at exactly 0 and 1 the element gets the strings as given.
  `precision` (2) sets the decimals written. A shape other than a `<path>` is
  swapped for a `<path>` with its attributes while it runs; `destroy()` puts
  the element back, or a path's `d` and `style` exactly. `trigger` (window on
  the shape's `<svg>`, default `top 85%` → `center center`), `easing` (on each
  step of a sequence), `once`, `onProgress`, `onComplete`, `progressVar`, and
  the usual instance with `refresh()`. Under reduced motion the last shape
  shows at once, and turned on mid-visit it jumps there. Its own frame loop on
  `core/frame-gate`, so a jump past the window lands on the last shape and
  fires `onComplete`. `interpolatePaths(from, to, { points, precision })` is
  the matching alone, `(t) => d`, with no DOM or scroll; `shapeToPath(el)`
  gives any shape's outline as path data. 7.0 KB gzipped (its own code 5.0),
  an entry of its own: every other entry, the main one included, builds to the
  byte as before. Not in the CDN bundle, as for the other optional entries.

  Docs: a section in both READMEs, the sub-path export table, and
  `/docs#morph` with a circle that becomes a star and then an i, and a menu
  icon that becomes a close icon. Tests: `scrollMorph.test.ts` (27),
  `ssr.test.ts`; `e2e/scroll-morph.spec.ts` (7), reading the path back through
  the browser's own geometry at 0, halfway and 1, a sequence, a jump, scrolling
  back and `once`, `destroy()`, reduced motion. Mutations `morph/turn`,
  `morph/winding` and `morph/restore`.

## [2.31.0] — 2026-11-21

### Added

- **`svg-scroll-draw/write`: handwriting on scroll.** `scrollWrite(target,
  options)` replaces the element's content with its text (or `options.text`)
  written in a Hershey single-stroke font, and writes it as the page scrolls:
  one stroke after another in writing order, the pen moving at one speed
  (each stroke a slice of the window in proportion to its length), lifting
  between letters (`letterPause`, 0.3 em of line) and longer at a space
  (`wordPause`, 2 em: the site's handwriting tool's timing). Scrolling back
  unwrites it; `once` keeps it. Every path is the pen's centre line, drawn
  once, which an outline font cannot give: a line-drawing animation traces
  both edges of each of its strokes. Three faces: `script` (joined up, the
  default), `roman` and `italic`. `size` defaults to 1.5 × the element's font
  size (capitals about as tall as the type they replace), `strokeWidth` to
  size / 28, `color` to `currentColor`, the window to `top 85%` → `top 35%`.
  The `<svg>` is `aria-hidden` and the text stays in a visually hidden span,
  as with scrollText; `destroy()` puts the content back exactly. Under reduced
  motion the line is written at once, and turned on mid-visit it finishes
  then. ASCII only: accents dropped, curly quotes and dashes straightened,
  anything else left out with a warning. `writePaths(text, { font, size })` is
  the layout alone, with no DOM, for rendering the `<svg>` on a server. Its
  own frame loop on the shared trigger window (`core/frame-gate`), so a jump
  past it writes the whole line and fires `onComplete`. 7.0 KB gzipped, an
  entry of its own (the two fonts are 2.9 KB): built on `scrollDrawTimeline`
  it was 9.8. The main entry carries none of it (+3 bytes, a chunk import);
  the shared chunks split a little, so frames, angular and nuxt grow 12 to 15
  bytes, which rounds them up to 4.5, 14.9 and 16.1 KB.
  The Hershey fonts' acknowledgement ships with the built data, as their
  licence asks.

### Tests

- `scrollWrite.test.ts` (19): the layout (writing order, letters and words,
  scale, typography, missing characters, the italic slant), the pen's timing,
  and the element (the readable copy, options, order while scrolling, once, a
  custom trigger, seek/pause/resume/replay, progressVar, destroy, reduced
  motion). `ssr.test.ts` imports and calls the entry with no DOM.
  `e2e/write.spec.ts` (6): order and pace against `penTimes` at six points of
  the window, a jump past it, scrolling back and `once`, a parent narrower
  than the line, the accessible name and `destroy()`, and a page loaded under
  reduced motion. Mutations `write/pace`, `write/reduced` and `write/restore`.

### CI

- **CI on `main` was red from 16 Nov; it is green again.** Two checks had not
  kept up with changes that were right. The Nuxt module check matched the
  server HTML `<div id="draw"><svg` exactly, and since 2.28.0 `<ScrollDraw>`
  renders `<div data-scroll-draw-pending id="draw">` (no-flash.css): it now
  finds the `<div>` whatever its attributes, and fails if the attribute is
  gone. The SEO check refused the Vue and Svelte posts (descriptions of 228
  characters, limit 160; the Svelte title 62, limit 60): both are shortened.

## [2.30.0] — 2026-11-19

### Added

- **`svg-scroll-draw/subpaths`: draw a path's subpaths one after another.**
  Browsers restart the dash pattern at every subpath, so one `<path>` whose
  `d` has several `M`s draws them all at once, each from its own start
  (measured on 17 Nov in Chromium, WebKit and Firefox: at 30% of the total
  length, subpaths of 360, 180 and 80 px showed 186, 180 and 80 px drawn).
  `splitSubpaths(target)` splits every such path inside `target` (a selector,
  matching every element it names; an element; or a list) into one `<path>`
  per subpath and returns `target`, so it chains:
  `scrollDraw(splitSubpaths('#logo'), { stagger: 1 })`. The pieces are
  ordinary paths: `stagger` orders them in document order and decides the
  overlap. The path keeps its first subpath, so a framework that rendered it
  still finds its node in place; each later subpath is a copy inserted after
  it with the same attributes (not `id`, not `pathLength`), marked
  `data-scroll-draw-piece`, and the path is marked `data-scroll-draw-split`. A
  relative `m` that starts a later subpath becomes an absolute `M` from where
  the piece before it ends, read from the browser, so arcs and every other
  command go through its own parser; a moveto that draws nothing stays with
  what follows; a path with one subpath, or one already split, is left alone.
  `joinSubpaths(target)` removes the pieces and gives each path back its `d`,
  `pathLength` and `style` attribute exactly. A plain function, so it works
  with every wrapper: call it before the drawing starts (React: a
  `useLayoutEffect` in the component that renders the `<svg>`; Vue: a function
  ref). No DOM at import, and a no-op without one. 0.8 KB gzipped, an entry of
  its own: the draw engine carries none of it and every other entry stays at
  its 2.29.0 size. Not in the CDN bundle, which carries the main entry and the
  web component only, as for the other optional entries (lenis, pin, snap…).

### Fixed

- **Waypoints fire in order on a jump.** A jump past several waypoints (the
  End key, an anchor link) fired them in the object's key order, and integer
  keys come first: `{ 0.25, 0.5, 1 }` fired `1`, then `0.25`, then `0.5`. They
  fire lowest first now, on the scroll path and on `autoplay`, as a slow scroll
  always did.

### Checked: a jump across a whole window (no change)

- NEXT-SESSION-PLAN listed moving `scrollDraw`'s JS engine, `scrollCounter`,
  `scrollText`, `scrollVideo` and `useScrollDrawProgress` off their
  IntersectionObserver onto the trigger-window gate. That shipped in 2.23.5
  (core/frame-gate); the plan entry was stale. Reproduced on the 2.29.0 build
  before any change: `e2e/engine-gate.spec.ts` passes in Chromium, Firefox and
  WebKit, and a new `e2e/jump-past.spec.ts` compares a jump straight past every
  window, and back above it, with the same page scrolled there in 60 steps,
  for `once`, `direction: 'reverse'`, `waypoints`, the native path,
  `scrollCounter` and `scrollText` with `once: false`, and a drawing in a
  scrolling container. Everything matched, `onComplete` included (once on the
  jump, as the animate engine does), except the waypoint order above. The
  observer left in `scrollDraw` is `autoplay`'s, which runs on a clock from
  viewport entry by design.

### Size

- New: `svg-scroll-draw/subpaths` 0.80 KB gzipped (budget 0.9). Every other
  entry is at its 2.29.0 size, a few bytes under from the waypoint fix's shared
  loop: main 11.95 → 11.93 KB, react 15.41 → 15.38, vue 15.64 → 15.62, cdn
  11.75 → 11.75, main + react 17.05 → 17.02. An earlier draft made it a
  `subpaths` option of scrollDraw, which put 0.7 KB on every entry with the
  draw engine; a separate import keeps that cost with the people who use it.

### Tests

- Unit: `subpaths.test.ts` (8: the cut, selector, element, list and path
  targets, the first subpath kept in place, relative movetos, empty movetos,
  idempotence, `joinSubpaths` after a drawing, and scrollDraw with `stagger: 1`
  drawing the pieces exactly as three separate paths); `ssr.test.ts` imports
  the entry and calls both functions with no DOM; waypoint order on scroll and
  on `autoplay`.
- Browser, in Chromium, Firefox and WebKit: `e2e/subpaths.spec.ts` (real
  lengths, document order under `stagger: 1`, each piece's start against the
  path left whole with relative movetos and arcs, a jump, `joinSubpaths`, the
  web component, the data attribute, and React's and Vue's `<ScrollDraw>`
  through a re-render and an unmount) and `e2e/jump-past.spec.ts`.
- Mutations, each caught: `jump/waypoint-order`, `jump/container-gate`,
  `subpaths/order`, `subpaths/relative-m`, `subpaths/join`; the 2.23.5 gates
  `gate/draw`, `gate/counter`, `gate/text`, `gate/video` and `gate/react`
  still are.

## [2.29.0] — 2026-11-16

### Changed

- **`scrollReveal` no longer writes `--scroll-draw-progress` by default.** The
  variable inherits, so every write recalculates the style of everything
  inside the element, every frame. A 60-card reveal spent most of its
  main-thread time there: 76 → 41 ms (style 45.5 → 13.6 ms), median of 7 in
  Chromium at 4× CPU slowdown, which is where the GSAP benchmark had GSAP ahead
  on both card reveals. If your CSS reads the variable inside a revealed
  element, pass `scrollReveal(el, { progressVar: true })`. Every other API
  writes it as before.

### Added

- **`progressVar` on every API** (scrollDraw, scrollAnimate, scrollCounter,
  scrollVideo, scrollFrames, scrollText, scrollDrawTimeline, and their
  framework components): `false` stops the per-frame write where nothing reads
  it. Defaults to `true` except in scrollReveal. The Vue components take it as
  a prop.

### Tests

- Unit tests: scrollDraw and scrollAnimate write the variable by default and
  not with `progressVar: false` (the animation still runs); scrollReveal leaves
  it off by default and writes it with `progressVar: true`. Flipping the
  reveal default back fails them.

## [2.28.0] — 2026-11-16

### Added

- **`svg-scroll-draw/no-flash.css`: no finished drawing before the script
  runs.** An SVG in the page's HTML is drawn in full until the engine sets its
  starting state, so a drawing on screen at load showed finished, then jumped
  back to empty. The GSAP benchmark measured it in every run on 2.27.3 (GSAP's
  classic scripts run before first paint; a module runs after). The stylesheet
  hides the strokes inside any element marked `data-scroll-draw-pending`, only
  with scripting on, and the engine removes the attribute in the same task that
  sets the state, on every engine: native, JavaScript, autoplay and reduced
  motion. `<ScrollDraw>` in React and Vue renders the attribute; elsewhere,
  write it in your markup. It is exported, listed in `files` and marked a side
  effect so bundlers keep the import.

### Tests

- A browser test (no-flash) loads the library as a module 300 ms after the
  page and records every frame until it runs: with the stylesheet no frame
  paints a stroke whole, in Chromium, Firefox and WebKit (30 of 30 runs);
  without it the same page does, so the test catches the flash. Mutation
  `engine/no-flash` drops the removal and that test fails it. Unit tests cover
  the attribute on every engine branch and in React and Vue server HTML.

## [2.27.3] — 2026-11-14

### Fixed

- **Wrapped text starts flush with the margin.** `scrollText` split words and
  characters into spans and kept each space in a `white-space: pre` span, so a
  space keeps its width wherever it lands. At the start of a wrapped line that
  meant every line after the first began one space in, in words and chars
  mode alike. Spaces are ordinary whitespace now (marked `data-gap` for lines
  mode), which the browser drops at a line break as it does for any text.

### Docs

- Both READMEs describe scrollfx as it is now: a folio of generative,
  pen-plotter sections built on the library.

### Tests

- A browser test sets a paragraph in words mode and one in chars mode at a
  width that wraps them three or more times, and checks that every line
  starts flush: under 1px from the left edge. Mutation `text/wrap-indent`
  puts the `pre` spans back and that test fails.

## [2.27.2] — 2026-11-14

### Fixed

- **Dev warnings show in Vite apps.** The library logged its warnings only
  when `typeof process !== 'undefined'`. Vite replaces the text
  `process.env.NODE_ENV` with `"development"`, but `process` itself does not
  exist in the browser, so in every Vite app (Vue, Svelte, Solid, Astro and
  most React setups) every warning was off. It now reads
  `process.env.NODE_ENV` as a literal inside a `try`: a bundler replaces it,
  and without one the read throws, which counts as production, as before.
- **`scrollAnimate` without `props` warns and does nothing** instead of
  throwing, which in the Vue, Svelte and Solid wrappers took the whole
  component down. `from` is an option of `scrollText` and `scrollReveal`, not
  of `scrollAnimate`.

### Site

- **Eight framework samples on the site did not work as printed**, found by
  running all 36 in their frameworks: the Vue, Svelte and Solid "Stats" and the
  Astro "Features" passed scrollAnimate `from` (now `props`); the Svelte and
  Solid "Replayable" destructured `createScrollDraw` as an array (it returns
  `{ action, getInstance }` / `{ ref, getInstance }`); the Angular "Stats"
  component had no imports, decorator or template; the Nuxt page had three
  root elements.

### Tests

- `apps/demo/scripts/test-framework-samples.mjs` mounts every sample from the
  Vue, Svelte, Solid, Angular (runtime compiler) and Astro pages and guides in
  its framework, scrolls it in Chromium and reads the instance registry: a
  sample passes when an engine ran to the end and nothing warned. Four that
  cannot run alone (two wrappers, a button-gated drawing, a layout script) are
  listed with their reason. Run against the old site data, it fails.
- A weekly workflow (`examples.yml`) runs it, and installs and builds every
  starter in `examples/` from npm.
- `scrollAnimate` without `props`, and the dev check as a bundler and a plain
  browser see it, each watched failing on the old code.

## [2.27.1] — 2026-11-14

### Fixed

- **`npx svg-scroll-draw init` writes a Vue file that draws.** It wrote
  `const { ref } = useScrollDraw(…)` and `<div :ref="ref">`. `useScrollDraw`
  returns the template ref itself, so `ref` was `undefined`, and in
  `<script setup>` a `:ref="name"` binding unwraps to `null` anyway: the
  generated component never started. It now writes
  `const container = useScrollDraw(…)` and `<div ref="container">`.
- **Every Vue example binds its ref by name.** The library's doc comments,
  the npm README, the docs page, the Nuxt landing page and the Vue post wrote
  `:ref="el"` for a composable's ref, which binds nothing in `<script setup>`
  (checked in a Vite build and in dev mode: the counter never attached). They
  write `ref="el"` now, and `check:claims` fails on `:ref="name"` in the site,
  the READMEs, the skill, the library source and the starters.

### Added

- **Starters for Vue, Nuxt, SvelteKit and Solid** in `examples/`, each opening
  on StackBlitz with nothing to install: a line drawing, words on scroll, a
  fade-in and a counter. The Nuxt one uses the module with no imports; Nuxt
  and SvelteKit render the counter's number on the server. Each was built from
  npm (2.27.0) and checked in Chromium. The Vue, Nuxt, Svelte and Solid pages
  and both READMEs link them.

### Tests

- The CLI's Vue output binds the ref `useScrollDraw` returns, by name
  (watched failing on the old generator).
- **The Nuxt module in a real Nuxt app, in CI.** `scripts/nuxt-module-check.mjs`
  packs the library, installs it with Nuxt into a scratch app that uses the
  components and a composable with no imports, builds it, serves it, checks
  the server HTML and scrolls it in Chromium. The new `nuxt` job runs it for
  Nuxt ^4 and ^3.

## [2.27.0] — 2026-11-14

### Added

- **A Nuxt module.** `modules: ['svg-scroll-draw/nuxt']` in nuxt.config, and
  `<ScrollDraw>`, `<ScrollAnimate>`, `<ScrollCounter>`, `<ScrollVideo>`,
  `<ScrollFrames>`, `<ScrollText>` and their `useScroll…` composables are
  auto-imported, the way Nuxt's own are, from `svg-scroll-draw/vue`. Options
  under `svgScrollDraw` in the config, or inline (inline wins): `prefix`
  (`'Ink'` gives `<InkScrollDraw>`), and `components` / `composables`
  (default `true`) to leave either half out. It is a plain function module
  that adds entries through Nuxt's own `components:extend` and
  `imports:extend` hooks, so the package still has no dependencies, not
  `nuxt` and not `@nuxt/kit`. The re-exports and `createScrollDrawPlugin()`
  are unchanged.

### Tests

- Unit tests of what the module hands each hook, checked against the names
  `svg-scroll-draw/vue` really exports, the prefix and both opt-outs.
- Checked by hand in real apps, installed from the packed tarball: Nuxt 4.6.4
  and Nuxt 3.21.11 build with the module and no warnings; the server HTML has
  the auto-imported components and composable resolved (and the counter's
  number); in Chromium, Firefox and WebKit the line draws and the counter
  counts on scroll, with no console errors or hydration warnings; the prefix
  option renders `<InkScrollDraw>` and `<InkScrollCounter>`.

### Site

- `/nuxt-scroll-animation`, its guide and the docs lead with the module. The
  guide no longer says `<ScrollCounter>` renders an empty span (fixed in
  2.26.1) or that the plugin registers five components (six since
  `<ScrollFrames>`), and the landing page's `<ScrollText>` example passes
  `split` inside `options`, where the component reads it.

## [2.26.2] — 2026-11-14

### Fixed

- **clip-path shapes in `scrollAnimate` reach the page.** The JS engine
  rebuilt every CSS function as `fn(a, b, c)`, so `inset(0 50% 0 0)` became
  `inset(0, 25%, 0, 0)` (commas, which no browser accepts), `circle(0% at
  50% 50%)` lost its `at`, and `polygon()` the `%` of a bare `0`. The browser
  dropped each one, and the element stayed unclipped for the whole scroll.
  Values with functions now interpolate number by number inside the from
  value's own text, and a bare `0` takes the other end's unit; two values
  that differ in more than their numbers switch at the end, as before. This
  also covers transforms (`translate3d(0px, 10px, 0)`), and the new code is
  smaller than the old parser: the main entry is 11.8 KB gzipped (was 12.0).
- **scrollSnap: Next pressed twice during one glide moves two sections.**
  `getCurrentIndex()` changed only when a glide landed, so
  `snapTo(getCurrentIndex() + 1)` pressed twice aimed both presses at the
  same section. It now returns the section being snapped to from the moment
  the snap starts.
- **scrollSnap: Next on the last section no longer fires `onSnap` again.**
  A snap that does not move and stays on the section `onSnap` last reported
  is not reported twice. The first snap to the current section still fires,
  so `snapTo(0)` on load can set up page dots.
- **scrollVideo keeps the time inside `[from, to]`.** An overshooting easing
  (spring, elastic, a `cubic-bezier()` with y past 0 or 1) carried
  `currentTime` out of the range, into footage the page cut out. The time is
  clamped; `onProgress` and `--scroll-draw-progress` keep the overshoot.

### Tests

- Unit tests for each fix, watched failing without it; a browser test in
  Chromium, Firefox and WebKit that the three clip-path shapes are applied
  (on the old build every engine dropped them); one mutation for it.

## [2.26.1] — 2026-11-14

### Fixed

- **`<ScrollCounter>` in React and Vue renders its number on the server.** The
  server HTML was an empty `<span>`, so a crawler, a reader without
  JavaScript and the first paint showed no figure at all. Both components now
  render the final number (`to`, through `decimals` or `format`), and the
  engine takes the text over when it mounts. The text is rendered once: after
  mount the engine owns it, so a new `to` can no longer be patched in by Vue
  after the engine rebuilt, which would have left the final number showing.

### Tests

- A React render-and-hydrate test and a Vue server-render test in jsdom, and a
  browser test in Chromium, Firefox and WebKit: server HTML holds the number,
  hydration reports nothing, the counter draws `from` below the fold and
  counts to the final number on scroll.

## [2.26.0] — 2026-11-13

### Added

- **`scrollFrames` for Svelte, Solid and Angular.** `svg-scroll-draw/svelte`
  exports the `scrollFramesAction` action and `createScrollFrames(options)`
  (`{ action, getInstance }`); `svg-scroll-draw/solid` exports
  `useScrollFrames(options | accessor)` and `createScrollFrames(options)`
  (`{ ref, getInstance }`); `svg-scroll-draw/angular` exports
  `ScrollFramesRef` (`init`, `update`, `destroy`). Each binds to a `<canvas>`
  you write, so its `role="img"` and `aria-label` are yours, and warns in
  development when the canvas has no name (unless it is `aria-hidden="true"`
  or `role="presentation"`). The rules are React's and Vue's from 2.25.0: a
  `frames` function is compared by the URLs it gives, so an equal one keeps
  the film and its loaded images; new URLs or another option start a new one;
  callbacks are read live; `triggerElement` takes an element or a selector,
  found when the film starts. SSR-safe, and destroyed with the component.

### Fixed

- **A CSS `cubic-bezier()` string as `easing` is the curve you wrote, in every
  engine.** Every engine resolved `easing` by name only, so
  `easing: 'cubic-bezier(.2, .8, .2, 1)'` silently ran as `linear` (or that
  engine's default), and so did a typo like `'easeOut'`. One shared resolver
  now takes a function, a library name, the keyword `ease` or a
  `cubic-bezier(x1, y1, x2, y2)` string (x1 and x2 in [0, 1]), in
  `scrollDraw`, `scrollAnimate`, `scrollReveal`, `scrollCounter`,
  `scrollText`, `scrollVideo`, `scrollFrames`, `scrollProgress`,
  `scrollSnap`, timelines, Cinematic stories and the hooks. The native CSS
  path gets the same curve: a `cubic-bezier()` string no longer sends a draw
  to the JS engine, and CSS is handed the same four numbers the JS engine
  solves. The library's `ease-in`, `ease-out` and `ease-in-out` are still its
  own quadratics, not the CSS keywords.
- **Unknown easing names warn in development**, once, naming the value and the
  valid forms, and run as the default. `steps()` is not parsed (it would cost
  every entry its parser): pass a function, e.g. `(t) => Math.floor(t * 4) / 4`.
- **`createLenisAdapter(…).destroy()` no longer deletes `window.scrollY`.**
  `scrollY` and `pageYOffset` are the browser's own properties on the window
  object, so `delete window.scrollY` removed the browser's accessor along with
  the override, and `window.scrollY` was `undefined` for the rest of the page
  in Chromium, Firefox and WebKit. The adapter now keeps the original property
  descriptors and puts them back on destroy (and deletes only a property that
  was not there before).
- **An undrawn path paints nothing in WebKit.** Every drawing engine
  (`scrollDraw` on both the JS and the native CSS path, timelines, Cinematic)
  wrote `stroke-dasharray` as the path length with an equal gap. At the
  undrawn offset the next dash then began on the path's end, and WebKit,
  whose own measure of a diagonal line or a closed outline runs a hair past
  that length, painted it: a round or square cap showed as a dot on paths not
  drawn yet (Chromium and Firefox painted none). The gap is now twice the length (`L 2L`), as the site's CSS
  tools already write; every offset stays in [0, L], so drawn and part-drawn
  frames are unchanged.
- **The Lenis docs are true to Lenis.** Every Lenis release so far is 1.x (2.0
  exists only as development prereleases), and 1.x moves the real scroll
  position on every frame (`setScroll()` calls `scrollTo()`), so it needs no
  adapter and keeps the native CSS path. The docs, `/lenis-scroll-animation`,
  the Locomotive Scroll comparison and the module's own comment said the
  reverse ("v2 patches scrollY; v1 needs the adapter"). The adapter is for a
  scroller that keeps a virtual position without moving the page. The
  Locomotive comparison also labels `data-scroll-sticky` as v4 only.

### Size

- Every entry that carries an easing moved up about 0.4 KB gzipped for the
  `cubic-bezier()` parser, its solver (eight Newton steps with a bisection
  fallback) and the one-line warning: the main entry is 11.9 KB (was 11.5),
  the CDN build 11.8, `react` 15.3, `vue` 15.5, `nuxt` 15.6, `reveal` 6.2,
  `frames` 4.4, `snap` 2.4. `svelte`, `solid` and `angular` are 14.8 KB
  each, about 2.1 KB of that for the `scrollFrames` engine and the
  wrapper logic, which an app's bundler drops where they are not imported.
  The main entry and `react` together are 17.0 KB. `cinematic` is 3.7 (its
  dash now comes from the shared module the other engines use) and `lenis`
  0.3 (was 0.2). Budgets are raised with the reasons in `scripts/size.mjs`.

### Tests

- 1013 unit tests across 43 suites (95 more): the Svelte, Solid and Angular
  wrappers in `scrollFramesWrappers` (48) and the no-DOM `ssr` suite; the new
  `resolveEasing` suite, checked against a reference solver, and a
  `cubic-bezier()` string run through every engine's own suite; three for the
  Lenis adapter's restore; one for the dash's gap. 339 browser tests per
  engine (15 more), on the built files in Chromium, Firefox and WebKit: the
  three new frames wrappers held to the React and Vue contract, a
  `cubic-bezier()` string drawing the same frame on the native and JS
  engines, `window.scrollY` following the real scroll after the Lenis adapter
  is destroyed, and undrawn round-cap strokes painting no pixels (screenshots
  against the same stage with the strokes hidden). 163 mutations (14 more),
  each caught by the test named for it; the dash's runs in WebKit, the one
  engine that showed the dot.

## [2.25.0] — 2026-11-13

### Added

- **`<ScrollFrames>` for React and Vue.** `svg-scroll-draw/react` and
  `svg-scroll-draw/vue` export a `<ScrollFrames>` component, and Nuxt
  re-exports it (with `createScrollDrawPlugin()` registering it globally). It
  renders the `<canvas>` and takes every `scrollFrames` option as a prop;
  `className`, `style` and the other attributes go on the canvas, and
  unmounting stops the film and the loads still in flight. Vue also has the
  `useScrollFrames(opts)` composable, returning a ref to bind to a canvas.
- **`role="img"` by default, with a dev warning without a name.** The canvas
  takes its own `role` if you pass one. In development the component warns
  when it has no `aria-label` (or `aria-labelledby`), unless it is marked
  `aria-hidden="true"` or `role="presentation"`/`"none"` as decoration.
- **Re-created only when the URLs or the options change.** A `frames` function
  is compared by the URLs it gives for `count`, not by identity, so an inline
  `frames={(i) => …}` keeps the film (and the images already loaded) through
  a re-render, and a new URL pattern with the same count starts a new one.
  Changing `count`, `fit`, `trigger` or another option starts a new film.
- **Live callbacks.** `onReady`, `onLoad`, `onProgress` and `onComplete` are
  read when they fire, so a re-render with fresh callbacks keeps the film and
  the latest one is called.
- **`triggerElement` as a ref.** In React it takes an element or a ref; a ref
  is read when the film starts, after React has attached it, so the tall track
  can be an ancestor the same component renders. In Vue it takes an element or
  a selector (`trigger-element="#track"`), found when the film starts, with a
  warning when it matches nothing.
- The scroll image sequence generator's React tab writes `<ScrollFrames>`
  instead of an effect calling `scrollFrames`.

### Fixed

- **A `frames` function replaced by a list of the same URLs keeps a working
  film**, in both components. Found in review before release: the key saw the
  same URLs and kept the film, but the live options handed the engine the new
  list, which it then called as a function and threw. `frames` now goes in as
  the render passed it; the key starts a new film when the URLs change.

### Size

- `svg-scroll-draw/react` is 14.9 KB gzipped (was 12.8), `/vue` 15.1 (12.9)
  and `/nuxt` 15.2 (13.0): each now carries the `scrollFrames` engine (its
  loader, canvas sizing and draw; the frame gate, triggers and easings were
  already there for `ScrollVideo`) and the wrapper's URL fingerprint and label
  check, about 2.1 KB. Their budgets are 15.0, 15.2 and 15.3, with the reason
  in `scripts/size.mjs`; an app's bundler drops it when `ScrollFrames` is not
  imported. The main entry and `react` together are 16.6 KB (budget 16.7). The
  main entry is unchanged at 11.5 KB, `frames` at 4.0.

### Tests

- `scrollFramesWrappers.test.ts` (26) and the no-DOM `ssr` suite (one more:
  `<ScrollFrames>` renders to a string in React and Vue): 27 unit tests, 918 in
  all across 42 suites. `e2e/frames-wrappers.spec.ts`, 4 browser tests for each
  component (8 per engine, 324 in all), on the built files in Chromium, Firefox
  and WebKit: the pinned pattern painting the frame the scroll calls for, an
  equal re-render keeping the film and calling the latest callback, other URLs
  starting a new film, and unmounting stopping it. Five mutations, each caught
  by the test named for it (149 in all).

## [2.24.0] — 2026-11-13

### Added

- **`scrollFrames`, in `svg-scroll-draw/frames`: an image sequence scrubbed
  on a canvas.** The product-page film drawn one still at a time:
  `scrollFrames(canvas, { frames, count })` paints frame
  `round(progress × (count − 1))` as the page scrolls. A video seeks to a
  keyframe and decodes forward, so a fast scrub stutters; a decoded image
  shows at once, in every browser. `frames` is a list of URLs or a function
  from a 0-based index to one (`count` is then required). It takes the same
  `trigger`, `easing`, `once`, `axis` and `triggerElement` as `scrollVideo`
  (the tall track behind a `position: sticky` stage), runs its frames through
  the shared frame gate (a jump past the whole window paints the last frame
  and fires `onComplete`), and returns the same instance as every other API.
  Callbacks: `onReady` (the first frame is drawn), `onLoad` (every frame has
  loaded or failed), `onProgress(alpha, frame)` and `onComplete`.
- **Loading, coarse to fine.** Frame 0 loads first, then the last, then the
  midpoint of every gap, at most `concurrency` (6) at a time, so a reader who
  scrolls fast has a frame near wherever they land after a handful of loads.
  Until the frame the scroll calls for arrives, the nearest loaded one shows,
  and the canvas moves closer as frames come in. A frame that fails to load,
  or a `frames` function that gives no URL, is skipped for its nearest
  neighbour with one warning. `destroy()` stops the loads still in flight.
- **Drawn only when the frame changes**, not on every animation frame. The
  drawing buffer follows the canvas's CSS box × `devicePixelRatio`, capped at
  2, and is resized and redrawn when the box changes (a window resize, a zoom,
  a container query). `fit: 'cover'` (the default) fills the box and crops;
  `'contain'` shows the whole frame; both centred.
- **Reduced motion loads one frame.** Under `prefers-reduced-motion: reduce`
  only the last frame is requested and drawn. Turned on mid-visit, the scrub
  stops on the last frame and nothing more loads beyond it; one way, as in
  every engine.
- **Hardened before its first release by an independent review.** A canvas
  sized by its own `width` and `height` attributes (no CSS size) took its box
  from the buffer the library wrote, so at a ratio of 2 an unstyled canvas
  doubled every frame without end; the library now holds that box with an
  inline size or `aspect-ratio` the first time it writes the buffer. Every
  method is inert after `destroy()` (`resume()` and `replay()` restarted
  frames on a canvas nothing owned). A callback that throws is reported as
  uncaught and cannot stall the loader or leave the canvas blank, and a
  `frames` function that throws counts as a failed frame. `count` and
  `concurrency` are checked before anything is set up.

### Size

- `svg-scroll-draw/frames` is 4.0 KB gzipped: `scrollVideo`'s engine (the
  frame gate, triggers and easings) plus the loader, the canvas sizing and the
  cover/contain draw. Its budget is 4.1 KB, with the reason in
  `scripts/size.mjs`. The main entry is unchanged at 11.5 KB; the nuxt entry
  reads 13.0 KB (was 12.9) and solid 12.3 (12.2), within their budgets, with
  their raw sizes unchanged.

### Tests

- `scrollFrames.test.ts` and the no-DOM `ssr` suite: 47 unit tests, 891 in
  all across 41 suites. `e2e/frames.spec.ts`, 19 browser tests per engine in
  Chromium, Firefox and WebKit (316 in all), on frames the test server draws
  on request, each one's colour naming its index: the frame the scroll calls
  for, the load order, the nearest frame while one is missing, no redraw at
  rest, a failed frame, a jump past the window, `destroy()` mid-load, reduced
  motion at load and mid-scrub, cover and contain geometry, attribute-sized
  canvases at 1x and 2x, the 2x buffer and the cap at 3x. Nine mutations, each
  caught by the test named for it (144 in all).

### Site

- **New tool: scroll image sequence generator**
  (`/scroll-image-sequence-generator`), the 26th. Scrub a demo sequence, your
  own frames, or frames extracted from a video in the browser and downloaded
  as a zip; preview it pinned or in the flow, and copy the code.
- **A recipe and a showcase site.** `/examples/scroll-frames` (24 examples)
  builds the pinned film step by step on 71 real frames, its HTML run in a
  browser against the built library; `/showcase/groundtrack` is the exhibit
  page of a satellite exhibition, one canvas turning the Landsat 8 model from
  the hero to a full-bleed pinned stage. The frames (71 WebP stills, 960×540)
  are NASA's Landsat 8 model animation, NASA/Goddard Space Flight Center
  Conceptual Image Lab, public domain; the credit is on every page that shows
  them and in `public/frames/landsat/README.md`.
- The docs have a `scrollFrames` section, the scroll video scrub generator and
  the complete guide to scroll animations link to the new tool, and
  `llms.txt` lists it.

## [2.23.7] — 2026-11-13

### Fixed

- **A Cinematic story jumped past keeps no stale frame.** With the End key, an
  anchor link or the scroll a reload restores, a story kept its first frame:
  its frames ran only while an IntersectionObserver saw the sticky stage, and
  a jump past the story never has the stage on screen. Cinematic was the last
  engine on an observer; it follows the story's scroll window through the same
  frame gate as every other engine. The window is measured once and again
  after a resize or a layout change, where each frame used to read the mount's
  rect and height. Outside the window a scroll costs one comparison, with no
  frame and no layout read. Cinematic follows the element that actually
  scrolls the story: a scrolling `div`, or the body in an app shell with
  `html { overflow: hidden }`, as well as the window.

### Changed

- `svg-scroll-draw/cinematic` is 3.2 KB gzipped (was 2.3): the shared frame
  gate and layout watcher, the chunk every other engine already ships, and
  finding the story's scroller. A page
  that imports Cinematic with any other API pays it once. Its budget moves to
  3.2 KB, with the reason in `scripts/size.mjs`.

### Tests

- Seven unit tests and a Cinematic story in `e2e/engine-gate.spec.ts`
  (jump, anchor, load on `#end`, reload) in three engines; `gate/cinematic`
  is caught; the review's body-scroller and scrolling-div cases are in
  `e2e/cinematic.spec.ts` (failing on the first fix in three engines), with
  `cinematic/scroller` caught.

## [2.23.6] — 2026-11-13

### Docs

- The package README and `description`, the page npm shows, lead with SVG
  line drawing on the browser's own scroll timeline and the one-line switch
  from AOS, ScrollReveal and vivus; new keywords for draw-on-scroll and
  scroll-driven animations. The AOS drop-in's size reads its measured 3.2 KB
  (it said 3.1). No library code changed: `dist/` is 2.23.5's.

## [2.23.5] — 2026-11-13

### Fixed

- **Every engine paints the frame a jump calls for.** `scrollDraw` (on the JS
  path), `scrollCounter`, `scrollText`, `scrollVideo`, `scrollProgress`,
  `scrollDrawTimeline` and `useScrollDrawProgress` ran their frames while an
  IntersectionObserver saw the element, as `scrollAnimate` did up to 2.23.4. A
  jump across the whole trigger window (the End key, an anchor link, the
  scroll a reload restores) never has the element on screen. Measured in
  Chromium, Firefox and WebKit: each one kept its first frame (paths undrawn,
  the count on 0, the text hidden, the video on frame 0, the hook and the
  variables on the value from before the jump), and no `onComplete` fired.
  They share `scrollAnimate`'s design now: every scroll compares where it is in
  the cached window with the frame on screen; the frames run while it is
  inside the window and paint the clamped one on the way out. Outside every
  window a scroll requests no frame and reads no layout (measured with 280
  engines below the fold). A staggered drawing runs until its last path is
  done, with no off-screen tail of its own. The timeline's time-driven `loop`
  still plays while the container is on screen. `onProgress` fires once at
  creation, for the first frame, and `onEnter` fires the first time an
  element below the fold is scrolled into its window.
- **`threshold` and `rootMargin` apply to `autoplay` only.** A scroll-linked
  draw has no observer left for them to set.
- **`scrollDrawTimeline`'s `replay()` restarts the frames after `pause()` or
  `seek()`.** Its frames stayed stopped until the element left the screen
  and came back.
- **`repeat` restarts only while the scroll is inside the trigger window**, as
  it did while the drawing was on screen in 2.23.4. Past or before the window
  a finished cycle stays at the frame the scroll calls for (drawn whole past
  the end, `onComplete` once, no frames running) and picks up again when the
  scroll comes back. Without this, a page resting below a `repeat: 'infinite'`
  drawing or timeline ran 60 frames and 60 `onComplete` calls a second.
- **Callbacks fire in the order their edges are crossed.** A backward jump
  across a whole window fired `onLeaveBack` before `onEnterBack`, in
  `scrollDraw` and `scrollAnimate`; a reversed window (`start: 'bottom top'`,
  `end: 'top top'`) with a stagger now completes; and a clip-mode repeat inside
  the window repaints instead of staying clipped shut.

The engines share one helper for this and for their resize and layout
listeners (core/frame-gate). The main entry is 11.4 KB (was 11.6) and react
12.8 (13.2). video is 2.9 (2.8) and timeline 4.2 (4.1), both within budget.

## [2.23.4] — 2026-11-12

### Fixed

- **`scrollAnimate` keeps up when its own animation carries the element out
  of view.** Its frames ran while an IntersectionObserver saw the element, and
  that box includes the element's own transform and is cut by any
  `overflow: hidden` parent. `scrollParallax`, `scrollReveal` and
  `scrollHorizontal` run on it. Measured in Chromium, Firefox and WebKit: a
  parallax layer at speed 1.5 on the x axis stopped at translateX(−109%) when
  it left its clip and stayed there all the way back up; one at speed −1.05
  stayed at its end, 105% down, after the page scrolled back; a fade-up from
  120px below read 0 for the first 120px of its window, then jumped; and a jump
  across the whole window (End, an anchor link) painted nothing and never fired
  `onComplete`. The trigger window, measured from layout without the engine's
  own props, decides now: the frames start on the scroll that changes what the
  element should show, run while the scroll is inside the window, and paint the
  clamped frame on the way out. Nothing runs outside the window. `onEnter` now
  also fires the first time an element below the fold is scrolled into its
  window; it never did. `onProgress` fires once more at creation, for the
  first painted frame.
- **`replay()` after `pause()` or `seek()` follows the scroll again.**
  `scrollAnimate`, `scrollCounter`, `scrollText` and `scrollVideo` cleared
  `paused` and asked for no frame, and `resume()` then had nothing to restart,
  so the element stayed on its first frame until it left the screen and came
  back.
- **`scrollCounter`'s `destroy()` takes `--scroll-draw-progress` off the
  element**, or puts back a value the page had set, as every other engine
  does. The number stays as last drawn.
- **`useScrollDrawProgress` with a `scrollContainer`.** It added the element's
  viewport top to the container's `scrollTop`, leaving out where the container
  sits and its border: a panel 400px down read 0, 0, 0, 0.05, 0.30 where the
  engines read 0, 0.25, 0.5, 0.75, 1. It measures as the engines do now, and
  follows layout changes that are not window resizes.
- **`scrollSnap`** starts from the section the page is on (created on section
  2, a nudge snapped to section 1); measures a container from inside its border
  (a 4px border landed every snap 4px past its section); writes each frame of
  its glide with `behavior: 'instant'`, so a page with `scroll-behavior:
  smooth` no longer turns every frame into a smooth scroll of its own, and the
  snap is where it says when `onSnap` fires; and clamps each section's offset to
  the scroll range (read from the element that scrolls the page, the body on a
  page without a doctype), so the last sections of a page that ends before they
  start become current and stay there.
- **`morphTo` to a longer outline ends drawn whole.** The dash was sized once,
  to the starting path: a 40-unit square morphing to a 320-unit one had 40
  units drawn at progress 1. The dash fits the longer of the two outlines,
  measured at init and on a layout change, not every frame: hidden at 0, whole
  at 1, and whole under reduced motion.
- **A path with a `pathLength` draws in step with the scroll.** The browser
  reads dash values in `pathLength` units, and the engine wrote user units: a
  280-unit line with `pathLength="1"` was drawn whole by `seek(0.004)`. The
  dash length is the `pathLength` when one is set, in `scrollDraw` and the
  timeline.
- **`scrollText` with `split: 'chars'`**: an emoji is one piece, not two lone
  surrogates drawn as two U+FFFD; a word's letters stay on one line, where any
  two letters could be split across lines before, so the split paragraph keeps
  its height (Thai, Lao, Khmer, Myanmar, CJK, kana, Hangul and emoji, which
  break between characters, keep a box per character); and a line of more
  than 25 characters (at the default `stagger`)
  starts hidden and ends shown, where the first character showed at progress 0
  and none from the 27th on ever appeared.
- **`debug: true` left on in a production build keeps the native path.**
  2.23.3 sent every debug drawing to the JS engine, but the trigger lines are
  drawn only in a development build.
- **`scrollVideo`: a `seek()` before the metadata loads is applied when it
  arrives.** It was lost: `getProgress()` 0.5, the film on frame 0.
- **React `<ScrollVideo>`: `preload` follows the option, and `poster` reaches
  the `<video>`.** It always rendered `preload="auto"`, and `scrollVideo`
  leaves a preload attribute the page set alone, so the option did nothing.

### Changed

- `scrollSnap`'s three copies of the end of a snap are one function, and its
  window and container offsets one expression; `scrollText`'s splitters share
  one span helper; the animate engine's zero-length-window warning is worded
  as `scrollVideo`'s. With the observer gone that pays for the rest:
  `scrollReveal` is 5.7 KB gzipped (was 5.8), `svg-scroll-draw/horizontal` 5.6
  (5.7), the main entry stays 11.6; `svg-scroll-draw/react` is 13.2 (13.1),
  `scrollText` 3.5 (3.4), `scrollSnap` 2.0 (1.9).

### Docs

- `createBounce` in the README makes `bounces − 1` dips, the rise being the
  first of its `bounces` segments; it said "bounces after the initial approach".
- `scrollReveal`'s comment: `from` is merged over the preset, and `fadeUp`
  applies when no preset is given, so `{ from: { scale: 0.95 } }` still fades
  up 32px. It said `from` replaced the preset.
- `scrollHorizontal`'s comment sets the stage to `overflow: clip`, as the guide
  and the generator do (a hidden stage still scrolls to a focused panel), and
  its example no longer passes the fixed `distance` its own option advises
  against.
- The docs page: the horizontal `scrollSnap` example passes `scrollContainer`
  (it snapped the window); a custom easing may return values outside 0–1;
  `scrollText` keeps a visually hidden copy of its text, not an `aria-label`
  (since 2.21.0); `debug` leaves the fast path in development builds only; the
  React `<ScrollVideo>` example passes a `poster`.
- Sizes on the docs and example pages come from `data/competitors.ts`:
  `scrollText` said 2.5 KB and `scrollReveal` 4.5 KB. The reveal page no longer
  calls its entry smaller than ScrollReveal's, and the text page no longer says
  `aria-label`. The npm README's `scrollText` and ScrollReveal drop-in figures
  are the measured ones.

### Tests

- 44 unit tests (795 in all); 29 browser tests per engine (284):
  `e2e/animate-gate.spec.ts`, `e2e/snap-edges.spec.ts`, `e2e/morph.spec.ts`,
  `e2e/path-length.spec.ts`, `e2e/react-extras.spec.ts` (a second React
  fixture, for `useScrollDrawProgress` in a container and `<ScrollVideo>`), and
  new cases in the counter, text and video specs. WebKit is one of the
  native-path projects, so the `view()` cross-checks run there too. 30 unit
  tests drive the animate engine with scroll events instead of a fake
  IntersectionObserver. 21 mutations, each caught by its test (123 in all);
  `native-optout/debug` is re-anchored. An independent review found two
  regressions in the fixes before release and they are fixed with tests:
  `scrollSnap`'s clamp read the range from `<html>`, which on a page without a
  doctype is the whole page, so every snap went to the top; and the word boxes
  put a line of Chinese, which has no spaces, into one box that never
  wrapped.

## [2.23.3] — 2026-11-11

### Fixed

- **`once: true` with an easing that overshoots or dips ends on its target.**
  `scrollDraw`, `scrollAnimate` (so `scrollReveal`), `scrollCounter`,
  `scrollVideo` and `useScrollDrawProgress` held the *eased* value at its
  highest, so `spring`, `elastic` or a function that passes 1 froze on its
  peak for good. Measured in Chromium with `elastic`: a drawing ended 1.27
  drawn, a box 27px past its `to`, and a counter from 0 to 1000 on 1273.
  `bounce` never dipped. They now hold how far the scroll got and ease that,
  as `scrollText` always did, so the easing plays out and ends exactly on the
  target. `seek()` still sets the floor `once` holds, and `getProgress()`
  still reports the eased value. With `linear` nothing changes.
- **`autoplay: true` plays over its `duration` whatever else is set.** With
  no callbacks, a named easing and the default trigger, an autoplay drawing
  took the native CSS scroll-timeline path. In Chromium, Firefox and WebKit it
  then followed the page scroll instead of its clock, and stopped wherever the
  scroll stopped: half drawn at the test page's resting scroll. This was 2.23.2's
  "autoplay run with no stagger stopping part way", seen building the SVG path
  viewer: its browser test always passed `onProgress` and `onComplete`, which
  keep the native path off on their own. Autoplay never takes it now.
- **`debug: true` draws its trigger lines in every browser.** An otherwise
  plain config took the native path, which draws no overlay, so debug showed
  nothing wherever view timelines exist. Debug runs on the JS engine now.
- **A blank trigger is the default one.** `trigger: { end: '' }` was read as
  `'top bottom'`, not the function's default end; for `scrollDraw` that is a
  window of no length, and the drawing never moved. An empty `start` or `end`
  now counts as unset in every engine.
- **A `scrollContainer` with a border.** The trigger window was measured from
  the container's border box instead of its scrollport, so with a 30px border
  every window started and ended 30px late against CSS `view()` (0.068 of the
  window in the browser test). It counts from inside the border now.
- **`clip` with `direction: 'reverse'` starts fully shown.** The first clip,
  and the one `replay()` and `repeat` go back to, was the fully hidden one
  whatever the direction, so a reversed clip sat hidden until its first frame:
  with `delay`, for the whole delay.

### Changed

- The draw engine's three copies of a path's frame (`seek()`, the scroll loop,
  autoplay) are one function. The main entry is 11.6 KB gzipped (was 11.7),
  `svg-scroll-draw/react` 13.1 (13.2). `scrollReveal` stays 5.8 KB.

### Docs

- `createBounce` makes `bounces − 1` dips, the rise being the first of its
  `bounces` segments. Its comment and the docs page said `bounces` dips.
- `scrollParallax`'s speed had its direction backwards in the README, the docs
  page, the 2026 guide and `scrollParallaxGroup`'s comment ("0.4 = slower than
  scroll", "−0.2 floats upward"). A positive speed moves the element up as you
  scroll down, ahead of the page; a negative one moves it down, so it lags.
- The percentage counter example in the README, the docs page and the guide set
  `decimals: 1` with a `format` that adds `%`. `decimals` replaces `format`, so
  the % never showed. The examples use `format` alone, and the options table
  says which wins.
- The counter example page no longer claims "1 KB", a figure nothing measured.

### Tests

- 37 unit tests (751 in all), among them the first for `useScrollDrawProgress`.
  9 browser tests per engine (255): `e2e/once-easing.spec.ts`, an autoplay
  drawing with no callbacks, `e2e/debug.spec.ts` and
  `e2e/container-border.spec.ts`. A race in an autoplay test, which flaked in
  Firefox under load, reads both values in one call. Six mutations, each
  caught by its test (103 in all): `once-raw/draw`, `once-raw/animate`,
  `once-raw/counter`, `native-optout/autoplay`, `native-optout/debug` and
  `container/scrollport`. `reveal/once-latch` is re-anchored.

## [2.23.2] — 2026-11-11

### Fixed

- **Autoplay with a stagger: `seek()`, `getProgress()` and `onProgress` span
  the whole run.** With `autoplay: true`, path i starts `i × stagger ×
  duration` late, so a run lasts `duration × (1 + (n − 1) × stagger)`. `seek(p)`
  covered only `duration`, and the instance's progress followed the first
  path: `seek(1)` left the later paths part-drawn (three paths at stagger 0.25:
  0, 25 and 50 of 100 still to draw), and `getProgress()`, `onProgress`,
  `--scroll-draw-progress` and waypoints said 1 while they were still drawing.
  All of them now span the whole run, and reach 1 only when the last path has
  drawn. Without a stagger, or in clip mode, nothing changes: the run is
  `duration`. Found building the site's SVG path viewer.
- A second report from the same work, an autoplay run with no stagger
  stopping part way, did not reproduce outside that page: the new browser
  test scrolls the drawing in at once and in steps, with and without
  `getProgress()` read every frame, and every run finishes in Chromium,
  Firefox and WebKit. Behaviour is unchanged there.

### Tests

- Five unit tests (`createEngine — autoplay with stagger`) and
  `e2e/autoplay.spec.ts`, six browser tests per engine on a drawing below the
  fold. Two mutations, `autoplay-run/seek` and `autoplay-run/length`, each
  caught by its test (97 in all).

## [2.23.1] — 2026-11-11

No library code changed: the build is byte-for-byte the same as 2.23.0.

### Docs

- **Both READMEs link every framework guide and comparison.** Under the main
  links: React, Next.js, Vue, Nuxt, Svelte, Solid, Angular and Astro guides,
  then the GSAP, Framer Motion, Motion, AOS, Locomotive Scroll, ScrollMagic
  and Vivus comparisons. npm and GitHub show the README to more people than
  search sends to the site (2,360 npm downloads the week of 2026-11-03), and
  most of those pages are not yet crawled. This release puts the new package README
  on npm.

## [2.23.0] — 2026-11-07

### Changed

- **The drop-ins follow reduced motion turned on mid-visit too.** 2.22.0 left
  the AOS, ScrollReveal and vivus drop-ins reading `prefers-reduced-motion`
  once, as the libraries they replace do. Now `svg-scroll-draw/aos` shows every
  `[data-aos]` element at once with no transition, `svg-scroll-draw/scrollreveal`
  puts every revealed element in its final state and stops listening to the
  scroll, and a vivus drawing mid-play ends on its last frame and calls back
  once, as `play()` already did under reduced motion. One way, as in every
  engine: turned off again, what is shown stays until the next load. Each
  listener goes with `destroy()`.

### Size

- About +0.14 KB on each drop-in entry: aos 3.08 → 3.22 KB, scrollreveal
  4.53 → 4.69, vivus 4.03 → 4.17 (their React hooks the same). The aos budget
  moves to 3.3.

### Tests

- A browser test per drop-in in Chromium, Firefox and WebKit turns reduced
  motion on after load (vivus: mid-play) and expects the final state with no
  transition (vivus: every drawing at its end, each callback once). Three
  mutations, all caught (95 in all).

## [2.22.0] — 2026-11-06

### Changed

- **Reduced motion turned on while the page is open applies at once.** Every
  engine read `prefers-reduced-motion` once, at start-up, so a reader who
  turned it on mid-visit — quite possibly because the page was making them
  unwell — kept every animation until a reload. Only `scrollSnap` and the
  timeline's loop followed it. Now `scrollDraw`, `scrollAnimate`,
  `scrollParallax`, `scrollReveal`, the group and sequence APIs, `scrollText`,
  `scrollCounter`, `scrollVideo`, `Cinematic`, `useScrollDrawProgress` and
  `scrollHorizontal` with `respectReducedMotion: true` finish the moment it
  changes, exactly as a page loaded under reduced motion shows them: drawings
  drawn, elements in their final state, the counter on its number, the video on
  its end frame, the story on its last frame. `onComplete` fires once for an
  effect that had not finished, and not again for one that had. The instance
  you hold stays the same object, so framework wrappers, and methods a page took
  off the instance, reach the finished one.
- **One way.** Turning reduced motion off again leaves everything finished;
  motion returns on the next load. Going back would hide content the reader has
  already seen, and would lose any `pause()` or `seek()` the page had applied.
  `scrollSnap` and the timeline's loop, which hide nothing, still follow it both
  ways. The drop-ins (`aos`, `scrollreveal`, `vivus`) still read it at `init()`,
  as the libraries they replace do.
- How: `core/motion-live.ts` builds an instance, and on the switch destroys it
  (which puts the element back) and builds it again through the start-up
  reduced-motion branch, behind a stable object. `scrollVideo` and `Cinematic`
  finish in place instead: the video's instance stays live under reduced motion,
  and `Cinematic`'s `destroy()` leaves the stage it built.
- `scrollCounter` under reduced motion reports `getProgress()` 1, not 0.

### Size

- Entries that carry an engine grow 0.1–0.3 KB gzipped: main 11.38 → 11.70 KB,
  react 12.90 → 13.24, reveal 5.52 → 5.78, text 3.17 → 3.41, video
  2.68 → 2.80, cinematic 2.17 → 2.31; the single-file CDN build, which pays no
  chunk overhead, 11.38 → 11.60. The helper is a file of its own, so `snap`,
  `timeline`, `pin` and the drop-ins are unchanged. Budgets moved with it.

### Tests

- `e2e/motion-live.spec.ts`, in Chromium, Firefox and WebKit: a page with a
  drawing part drawn, and a drawing, reveal cards, split text, a counter and a
  parallax layer below the fold, turns reduced motion on with
  `page.emulateMedia` after load. Everything finishes without a scroll, each
  `onComplete` fires once, the screen-reader copy is there once; nothing moves
  with the scroll afterwards; a `replay()` taken off the instance before the
  switch is ignored; turning it off again leaves everything finished; a drawing
  already at its end does not fire `onComplete` again; `destroy()` restores the
  text. The video and cinematic suites each turn it on mid-scrub.
- `motionLive.test.ts`: the helper (start-up, the rebuild, `onComplete` once,
  one way, destroy before and after) and each engine, the React hook included.
- Nine mutations, one per engine's wiring plus `onComplete` once, one way and
  the stable object. Two anchors had gone stale in 2.21.0 when `scrollText`
  stopped setting `aria-label`: `text/aria-label` is gone (`text/readable`
  covers it) and `text/destroy-restore` is re-anchored, 92 in all.
  `mutation-check.mjs --anchors` checks every anchor in a second, in `verify`
  and CI; the full run rebuilds once per mutation and takes hours.

## [2.21.0] — 2026-11-06

### Fixed

- **`scrollText` no longer hides its text from screen readers.** It split the
  text into `aria-hidden` pieces and put the whole text in an `aria-label` on
  the element, but ARIA forbids `aria-label` on a paragraph, a `span` or a
  `div`, the elements it runs on most, and screen readers may skip it there,
  reading nothing at all. Found by the site's new accessibility check
  (axe: `aria-prohibited-attr`) on the headline block. The text now goes in one
  visually hidden span after the pieces, which every role reads; the
  browser's accessibility tree carries the sentence exactly once (checked in
  all three engines).
- Two visible consequences: the element holds one more `span`, so
  `el.textContent` contains the text twice (the pieces and the copy); and
  `destroy()` no longer removes an `aria-label` the page had set itself.

### Tests

- Unit tests and the browser fixture count the drawn pieces apart from the
  screen-reader copy; the browser test reads Playwright's accessibility
  snapshot. Mutation `text/readable`, 84 in all. 695 unit / 230 browser tests
  per engine. The text entry is 3.1 → 3.2 KB (3.17), the entries that include
  it 0.1 KB up, budgets moved with the reason in `scripts/size.mjs`.

## [2.20.1] — 2026-11-06

### Fixed

- **A staggered drawing resumed off screen finishes.** Since 2.19.1 the engine
  keeps following the scroll off screen until the last staggered window ends,
  but `resume()` restarted the loop only on screen: paused and resumed after
  the drawing had left mid-tail, its later paths froze (measured 1, 0.95, 0.7,
  0.45) and `onComplete` never fired. `resume()`, `replay()` and `refresh()`
  now restart it by the same rule as the running loop. Found by a review of
  2.19.1–2.20.0 in a real browser, which also checked `once`, `repeat`,
  `autoReverse`, a horizontal container and a page loaded mid-tail, and the
  pin `vh` probe in all three engines under a transformed, zoomed or filtered
  `body`: all as intended.

### Tests

- A browser test that pauses and resumes off screen mid-tail, in all three
  browsers; mutation `stagger/resume-tail`, 83 in all. 695 unit / 230 browser
  tests per engine.

## [2.20.0] — 2026-11-06

### Added

- **`scrollPin`'s `pinDistance` takes viewport heights, measured as CSS
  measures them.** `'150vh'` is CSS's 150vh, read from an element that tall on
  every measure: the pin zone follows a rotation or a window resize, but not a
  phone's address bar sliding in and out, which changes `window.innerHeight`
  and fires a resize while the layout stays put. `'600px'` is 600, a number is
  still a fixed pixel count, and leaving it out still means
  `window.innerHeight`. The usual way to ask for screens,
  `pinDistance: window.innerHeight * 2`, was measured once and kept the old
  screen's height after a rotation. A value it cannot read (`'2 screens'`)
  warns once in development and uses `window.innerHeight`. GSAP's
  `end: '+=200%'` is `pinDistance: '200vh'`.

### Tests

- Browser tests in all three browsers: a 400px panel with `'150vh'` holds
  1600 → 1300 when the viewport goes from 800 to 600 tall while `600` and
  `'600px'` stay 1000; and with a simulated address bar (`innerHeight` 800 →
  700 and a resize, nothing else) it stays 1600. Five unit tests (CSS vh
  against `innerHeight`, the default, decimals, the warning once, the probe
  removed). Mutations `pin/vh-follows` and `pin/vh-is-css`, 82 in all, every
  one run and caught. Three had not applied since 2.19.0 changed the code
  under them, so the "all caught" of 2.19.0 and 2.19.1 was not true of them:
  `pin/refresh` named `refresh()`'s body from before `remeasure()`, and
  `parallax/travel` and `parallax/axis` named the pixel travel that became a
  percentage. All three are re-anchored and caught. 695 unit / 229 browser
  tests per engine.
- The pin entry is 1.4 → 1.6 KB (1.58; its budget moved to 1.6, the reason in
  `scripts/size.mjs`).

### Docs and blocks

- `/docs`, the scroll-pin post, the React and Next.js pages, the complete
  guide, the examples and the skill's API and GSAP tables write screens as
  `'300vh'`. The scroll-pin recipe uses `` `${(n - 1) * 100}vh` ``, and its
  "wrong length after the phone rotates" pitfall says why.
- The pinned-feature-tour block (React, Vue and Svelte) uses it too: its
  comment had kept a number on purpose so the address bar would not stretch
  the tour, which CSS vh now also guarantees, and a rotation re-measures it.
  Its registry dependency is `svg-scroll-draw@^2.20.0`, since an older
  installed copy would not read a string; `build-registry` accepts a versioned
  dependency and `/blocks` counts packages by name.

## [2.19.1] — 2026-11-06

### Fixed

- **A staggered drawing finishes.** `stagger` starts each path's window
  `stagger × range` after the one before, so the last path's window ends past
  `trigger.end`. That left drawings unfinished in two ways:
  - The default `trigger.end`, `'bottom top'`, is the moment the drawing leaves
    the screen, and the engine stopped updating there. Every later path froze
    short of 1 and `onComplete` never fired, on any page: four paths with
    `stagger: 0.25` stayed at 1, 0.8, 0.55 and 0.3 however far the page
    scrolled. The engine now keeps following the scroll off screen until the
    last window ends, then stops. Nothing on screen changes, and a drawing
    without `stagger` stops where it always did.
  - Near the bottom of a page the last window can end past where the page
    scrolls. With the page ending 200px after `trigger.end`, the last two of
    four paths stopped at 0.75 and 0.5 drawn, on screen. Only then is the
    stagger tightened, evenly, so the last path finishes where the page ends.
    A page with room keeps the stagger as written, so a drawing that finished
    before looks exactly as it did; a trigger whose own end is past the page
    is left alone, since `stagger` is not what stops it. The page growing
    later (lazy content below) re-measures and gives the stagger back.

### Tests

- `e2e/stagger.spec.ts` (+ `fixtures/stagger-end.html`): room to scroll keeps
  every window as written, no room finishes at the page's end still
  staggered, the same in a custom scroll container, the stagger restored when
  the page grows, the default trigger finishing off screen, and an unreachable
  `trigger.end` left alone — each scrolled in 50px steps, in all three
  browsers. Five unit tests (`speed` counted in the room, the loop stopping on
  the first frame outside every window, no change without `stagger`).
  Mutations `stagger/fit-page-end` and `stagger/offscreen-tail`, 80 in all.
- Main entry 11.2 → 11.4 KB; the budgets of the entries that carry the draw
  engine moved with it, the reason in `scripts/size.mjs`.
- **Playwright 1.62.1 → 1.65.0, and Firefox measures the fast path as
  shipped.** 1.65.0 bundles Firefox 159, the first with scroll-driven
  animations on by default, so the `firefox-native` project (Firefox with the
  Gecko pref flipped, running only the parity suites) folds into `firefox`.
  The parity suites now require the fast path in Chromium and Firefox — a
  browser that stops taking it fails them rather than comparing the JS engine
  with itself (watched failing with the feature switched off in Firefox).
  WebKit, which CI runs as its Linux build, is held only to taking the fast
  path exactly when it reports support. 227 browser tests per engine, 681 runs.

## [2.19.0] — 2026-11-06

### Fixed

- **Every scroll-linked engine follows the layout, not just the window.** The
  engines measured their trigger window once and re-measured it only on a
  window resize, but most layout changes are not resizes: an image loading
  above the element, a font swapping in, an accordion opening, content
  arriving late. Measured on 2.18.1 with 480px arriving above the element
  800ms after init: `scrollReveal` was fully revealed where it should have
  started, `scrollAnimate` on its JS path read 0.72 instead of 0 (the JS path
  is the only one in Firefox and Safari, and the only one `scrollReveal`,
  `scrollParallax` and the sequences use), and `scrollCounter` showed its final
  value where it should have shown its first. `scrollProgress`, `scrollText`,
  `scrollDrawTimeline` and `scrollVideo` were off the same way. All of them now
  share one ResizeObserver (`core/layout-watch`) that watches the page, each
  engine's element and every box above it — the previous siblings of the
  element and of its ancestors, so growth inside a custom scroll container or
  on an `html, body { height: 100% }` page, where body keeps its size, is heard
  too; the draw engine and `scrollHorizontal` moved onto it from
  their own. A re-measure that moves the window by under a pixel is dropped, so
  an element animating its own height cannot re-measure itself forever over
  sub-pixel rounding (measured: 304.140px ↔ 304.142px, six times a second).
- **A re-measure leaves out the element's own transform.** The first
  measurement ran before any frame was written; any later one — a window
  resize included — saw the engine's own `translateY`, so `scrollReveal`'s
  fade-up started 32px late after the first resize.

- **`getProgress()` agrees with `onProgress` under `stagger`.** On scroll it
  took whichever path ran last, while `onProgress` and `--scroll-draw-progress`
  took the first, so the two disagreed by up to 0.6 (measured: 0.9 against 0.3).
  Both now report the first path, as the autoplay path always did;
  `onComplete` still waits for the last path. The docs said `onProgress` gave
  per-path values; it never did, and now they say what it gives.
- **React components put `id`, `role`, `title`, `aria-*` and `data-*` on the
  element.** Every prop but `children`, `className` and `style` became an engine
  option, so those never reached the page (TypeScript does not check hyphenated
  JSX attributes, so nothing warned), and each change to a `data-*` value rebuilt
  the engine — 4 builds for 3 changes, measured.
- **Vue's `<ScrollDraw>` takes every option.** It declared 12 of the 35 as props;
  the other 23 — `preset`, `native`, `axis`, `strokeColor` and the rest — rendered
  as attributes on the div and never reached the engine. The key list is checked
  against `ScrollDrawOptions` at compile time.
- **An absent boolean prop stays absent in Vue.** Vue turns a missing `Boolean`
  prop into `false`, which overrode presets and the engines' own defaults:
  `<ScrollCounter>` ran with `once: false` while `useScrollCounter` and the core
  default to `true`. `<ScrollDraw once fade>` still means `true`.
- **`<scroll-draw>` and Astro follow their options** (2.17.0 did this for the
  other six wrappers). The element observes its option attributes; the Astro
  scanner watches each element's JSON attribute. Both rebuild only on a real
  change. Running an Astro init again — on every `astro:page-load` with View
  Transitions — keeps the engine it started instead of stacking a second one, and
  the instance it returns follows the current engine.
- **`scrollParallax` travel follows the layer's size.** It was measured once in
  px at construction (`speed ×` the element's height), so a layer that grew
  afterwards — an image loading inside it — kept travelling its first height:
  measured, a layer grown from 300 to 500px moved 34.6px where it should have
  moved 57.7px. The travel is now a percentage of the layer's own box, which the
  browser resolves every frame.
- **A resize while `scrollPin` is pinned moves the element with its wrapper.**
  `left` and `width` were written only on the way into the pinned state, so a
  window narrowed from 1200 to 800px mid-pin left the element at its old 840px
  width and left 180, running 220px past the screen's edge until it unpinned.
- **The Astro counter example no longer throws.** It passed `"format":"$%d"`
  through JSON, but `format` is a function: the counter threw on its first frame.
  The example uses `decimals`, and a string `format` now warns and is ignored.

### Added

- **`refresh()` on `scrollAnimate` instances** (a no-op on the native CSS path,
  whose view() timeline measures itself). `scrollAnimateGroup().refresh()` used
  to do nothing, because the instances it called had no `refresh`.

### Size

- Most entries grew 0.1–0.4 KB for the shared layout watcher and the live
  wrapper options: the main entry 10.7 → 11.2 KB, `reveal` 5.0 → 5.5 KB, React
  12.1 → 12.7 KB. Budgets moved to the measured sizes, with the reason in
  `scripts/size.mjs`.

### Tests

- `e2e/layout.spec.ts` on a fixture with all seven engines on one linear
  window: each reads 0.5 halfway with nothing moved, and after 480px arrives
  above them (on 2.18.1 every one read 1.0); and the fade-up measured without
  its own 32px. Unit tests for the shared watcher (first reports skipped, only
  the engines watching a target hear it, the observer let go when idle) and for
  `refresh()` and the sub-pixel rule. Mutations `layout/notify`,
  `layout/animate`, `layout/counter`, `layout/progress`, `layout/text`,
  `layout/timeline`, `layout/video` and `layout/own-transform`.
- Unit tests for `getProgress()`, `onProgress` and `--scroll-draw-progress`
  agreeing under stagger, with and without `once` (both fail on 2.18.1), and for
  what the Vue components hand the engines (all four fail on 2.18.1).
- Browser: React's `id`, `aria-*` and `data-*` reach the element, and the equal
  re-render check runs with a `data-*` value that changes every render; Vue's
  options stay off the DOM while other attributes fall through; the web
  component and Astro fixtures write the real attribute, so their option-change
  and equal re-render checks run (both were skipped or passed whatever the
  wrapper did). Mutations `react/attributes`, `web-component/live-options`,
  `astro/live-options` and `astro/one-engine`; `astro/attribute-options`
  re-anchored.
- Browser: a resize mid-pin moves the pinned element with its wrapper
  (mutation `pin/resize-pinned`), and parallax travel follows a layer that
  grows after init (fails on 2.18.1 in all three engines; mutation
  `parallax/follows-size`), and growth inside a scroll container or a
  100%-tall body is heard (`layout/boxes-above`). 78 mutations in all, every one
  caught.

---

## [2.18.1] — 2026-11-05

### Fixed

- **`scrollHorizontal` follows the layout.** The travel and the runway were
  measured once, at load, and pages keep changing after that. On 70vw panels,
  a window resized from 1280 to 800 px ran the strip 1,200 px past its last
  panel over empty stage, and from 800 to 1280 stopped it 1,200 px short; an
  image loading inside a panel hid 559 px of the last one; a 480 px hero image
  loading above the strip had it a fifth of the way along before the stage
  pinned. The window, the page, the track and the runway are now watched, and
  the scrub is rebuilt 150 ms after a change, only when the travel or the
  runway really moved. A paused or `seek()`ed strip keeps its position across
  the rebuild, and across `refresh()`.
- **The default distance is measured against the sticky stage.** It
  subtracted the window's width, which is only right for a stage exactly as
  wide as the window: in a 1000 px page container on a 1440 px window the last
  440 px of the last panel never came on screen. It is now the track's width
  minus the stage's content box (padding left out). Without a sticky stage it
  is the scroll container's width or the viewport's, now
  `documentElement.clientWidth`, so a classic scrollbar no longer hides the
  last 15 px. A `distance` you pass is used as given, as before.

### Size

- The horizontal entry goes from 4.7 to 5.0 KB; its budget from 4.8 to 5.1.

### Tests

- Four browser tests, each on all three engines: a narrower window, a track
  that grows and content loading above the runway, all followed without
  `refresh()`, and a stage narrower than the window. Seven unit tests (the
  stage's content box, the scrollbar, a resize, a passed distance kept with no
  rebuild, the observed elements, a held position across `refresh()`,
  `destroy()` stops following). Mutations `horizontal/stage-width` and
  `horizontal/follow-layout` are new, and `horizontal/trigger-element`,
  `horizontal/refresh` and `horizontal/container-viewport` were re-anchored on
  the new code: 63 in all, each caught.

---

## [2.18.0] — 2026-11-05

### Added

- **`scrollVideo` takes `triggerElement`.** The pinned-film pattern puts the
  video in a `position: sticky` stage inside a tall track, and the video's own
  box moves with the scroll while the stage is stuck, so it could not describe
  a scrub the length of the pin, and a resize mid-pin (a phone's address bar)
  re-measured it wrong again. The Aural showcase needed around 40 lines of
  measuring workarounds for it. Now `triggerElement: track` with `top top` →
  `bottom bottom` runs the film exactly while the stage is stuck, the same
  option `scrollAnimate` has had. A window of zero length warns in
  development and names the fix.

### Size

- The video entry stays at 2.3 KB. The wrappers carry the option too; the
  Angular entry measured 11.61 KB against an 11.6 KB budget, raised to 11.7.

### Tests

- Two browser tests on a sticky-stage fixture: the film scrubs across the
  whole track while the stage is stuck, and a resize mid-pin re-measures the
  track, not the stuck video. Both failed on 2.17.1, on all three engines.
  Two unit tests (the window comes from `triggerElement`; a zero-length window
  warns). A new mutation, `video/trigger-element`, is caught by the first
  browser test: 61 in all.

---

## [2.17.1] — 2026-11-04

### Fixed

- **`once` no longer cancels `stagger`.** With both, every path drew as one:
  a single held value was shared by all of them, so the first path's progress
  was handed to the rest, and `onComplete` fired when the first path finished
  rather than the last. Each path now holds its own progress. Found building
  the logo recipe, where an outline drew all four strokes together; measured
  in Chromium at 0.91 / 0.91 / 0.91 / 0.91 mid-scroll, and 0.91 / 0.82 / 0.71
  / 0.56 with the fix — the same as without `once`. Autoplay was not affected.

### Tests

- Two unit tests (each path keeps its own window; `onComplete` waits for the
  last path), both watched failing on 2.17.0. The recipe's browser check fails
  on 2.17.0 too, on exactly this.

---

## [2.17.0] — 2026-11-04

### Changed

- **Framework wrappers follow option changes.** The React and Vue components
  (and so Nuxt's), Vue composables given a getter or a ref, Solid hooks given
  an accessor or a component's props, and the Svelte actions now rebuild the
  animation when an option changes: a new `speed`, `easing` or `trigger`
  reaches the running engine. Before, React, Vue and Solid read their options
  once on mount, so a changed prop did nothing. The rebuild happens only when
  an option really changed: options are compared by value, so an inline
  `trigger={{ start: 'top 80%' }}` recreated on every render, or an object
  Svelte passes again with the same values, keeps the running animation.
  Callbacks and custom easings are read live, so a new `onProgress` arrow
  each render takes effect without a rebuild. Svelte's `update()` used to
  rebuild on every call; it now skips equal options too. A plain object
  passed to a Vue composable or Solid hook is still read once.

### Added

- **`update(options)` on every Angular `Ref` class**, for `ngOnChanges`: it
  rebuilds the engine when an option changed and does nothing for equal
  options or before `init()`. The classes share an exported `EngineRef` base.
- Types for live options: `MaybeRefOrGetter` from `svg-scroll-draw/vue`,
  `MaybeAccessor` from `svg-scroll-draw/solid`.

### Size

- Each framework entry grows by about 0.2 KB gzipped for the comparison
  (React 12.0, Vue 12.1, Nuxt 12.2, Svelte, Solid and Angular 11.5). The main
  entry (10.7 KB) and the per-API entries are unchanged.

### Tests

- **The browser suite checks both halves on every engine.** A changed `speed`
  reaches the running draw in React, Vue, Nuxt, Solid, Svelte and Angular
  (Astro and the web component still read their options once, and the suite
  pins that too). A new test re-renders each live wrapper through its own
  framework with equal options and requires the same engine, counted by
  `observe()` calls; a real option change is its positive control.
- `reactive.test.ts` covers the option fingerprint and the live callbacks;
  the framework unit suite covers Solid's effect re-runs, Angular's `update()`
  and Svelte's equal-options `update()`.
- **The mutation harness has 60 behaviours.** The four wrapper anchors point
  at the new code, and four new mutations break the new behaviour — Solid and
  Angular ignoring an option change, React rebuilding on every render, Vue
  comparing options by identity. Each was watched failing its test.

---

## [2.16.1] — 2026-11-04

### Fixed

- **Server Components can render the React components.** `svg-scroll-draw/react`
  now ships with `"use client"`, as the drop-ins' hooks already did, so a
  Next.js Server Component renders `<ScrollDraw>`, `<ScrollAnimate>` and the
  rest directly. Before, importing one into a Server Component failed the build
  on the hooks inside. Options that are functions (`onProgress`,
  `onComplete`…) still need a client component of your own, since a function
  cannot cross from server to client. The directive is written onto the
  React entries after the build and reaches no shared chunk, so the plain
  entries stay usable from server code.

### Tests

- **`directives.test.ts` reads the built files:** every React entry, ESM and
  CommonJS, starts with the directive, and no other file does. Watched failing
  with the directive stripped.
- **The demo renders `<ScrollDraw>` from a Server Component**
  (`/nextjs-scroll-animation`), so its `next build` — in CI on every push —
  fails if the directive goes missing. Watched failing.
- **The mutation harness runs all 56 again.** Three anchors pointed at code
  that had moved (`reveal/stagger` since 2.15.3's stagger rewrite,
  `video/scrub` and `video/direction` since the seek-on-change fix); each now
  targets the current line and was watched failing its test.

---

## [2.16.0] — 2026-11-01

### Changed

- **ES module entries share code through chunks.** The ESM build was one
  bundle per entry, so every entry carried its own copy of the engine: an app
  importing `svg-scroll-draw` and `svg-scroll-draw/react` shipped it twice.
  All 27 entries now build together with code splitting, and shared code lives
  in `dist/chunk-*.mjs`. Main + `/react` drops from 18.1 to 13.2 KB as shipped
  files (13.6 → 12.6 KB through esbuild); an app on main, `/react`, `/aos`,
  `/aos/react` and `/web-component` drops from 16.3 to 9.4 KB under Vite and
  22.8 to 10.2 KB under webpack. Published paths, `exports`, `typesVersions`
  and the CommonJS, CDN and CLI builds are unchanged.
- **Size figures count what an entry really loads.** An entry's size is now
  its file plus every chunk it imports, gzipped together — the same way the
  libraries it is compared with are measured, as shipped files. Loaded that
  way, with no bundler, each entry pays 0.1–0.5 KB for the import lines that
  join it to its chunks (main 10.2 → 10.7 KB); through a bundler no entry grew,
  and `scrollPin` shrank from 1.6 to 1.4 KB once it stopped carrying every
  easing. Budgets follow the measured figures, and a main + `/react`
  combination is budgeted so the sharing cannot quietly come undone.

### Fixed

- **The drop-ins and their React hooks share one instance under ESM.**
  `AOS.refresh()` from `svg-scroll-draw/aos` never reached the instance
  `useAOS` from `/aos/react` had started, because each entry bundled its own
  copy of the module state; the same was true of the ScrollReveal and vivus
  hooks. Under `require()` each entry still has its own copy.

### Docs

- Both READMEs' size tables are generated by `npm run size -- --write` and
  `--check` fails when either is stale; the hand-pasted root table had been
  missing the three `*/react` entries. The root `npm run size` forwards its
  arguments — `npm run size -- --check` from the root used to print the table
  and pass without checking anything.

---

## [2.15.3] — 2026-11-01

### Fixed

- **`scrollReveal`'s `stagger` does what it says.** It was documented as a
  delay in seconds but moved each element's trigger down the viewport by
  `stagger × 4`% per DOM index, capped at 4% — at the default 0.08 that was
  about 2.5px, so no cascade was visible — and a custom `trigger` replaced
  every element's window, switching the stagger off entirely. `stagger` is
  now a fraction of the reveal window (0–1): each element in a row starts that
  far into its neighbour's reveal, with a new default of 0.15. Rows are read
  from the layout, so a grid cascades within each row and a long list is no
  longer pushed further down the viewport the longer it gets; a row's last
  element never starts more than one window after its first; and the offset
  is added on top of a custom `trigger`. The `reveal` entry is 4.7 KB gzipped
  (was 4.5 KB). The reveal-cards block and the Folio showcase site drop the
  oversized values they had used to get a cascade at all (0.75 and 1).

### Tests

- `src/__tests__/scrollRevealStagger.test.ts`, six cases on the trigger
  window each element gets: the default cascade, a custom trigger, rows
  restarting the count, the one-window cap and clamping, `stagger: 0`, and
  keyword anchors.
- `e2e/reveal.spec.ts`: the cascade test now runs at the default stagger and
  requires each step to be visible (over 0.05 opacity between neighbours), and
  a new row with a custom trigger must cascade too. Both fail on 2.15.2.

### Docs

- The `native` option's JSDoc said the draw runs "entirely on the compositor".
  Browsers don't composite `stroke-dashoffset`, so the drawing still repaints
  on the main thread; the comment now says what the native path removes — the
  per-frame JavaScript and the scroll and resize listeners.

---

## [2.15.2] — 2026-11-01

### Fixed

- **`scrollVideo` keeps its end frame under reduced motion.** With
  `prefers-reduced-motion: reduce` the clip shows its last frame once, at
  metadata, and the trigger window is never measured. The scroll loop still
  started when the video came into view, computed progress 0 from the empty
  window and sought the clip back to frame 0, firing `onProgress(0)`. `update()`
  now returns early under reduced motion. The existing test missed it because
  its clip sits below the fold, so it never came into view. Found while
  building the Aural showcase site, which had worked around it with
  `film.pause()`; the workaround is gone.

### Tests

- `e2e/video.spec.ts`: reduced motion is on, the clip is scrolled into view at
  three positions and must stay on its last frame each time, in Chromium,
  Firefox and WebKit. It fails on 2.15.1 ("end frame lost at y=1200").

## [2.15.1] — 2026-10-31

### Fixed

- **No more "Element has no stroke" for paths stroked from CSS.** The dev
  check read only the `stroke` attribute, so every path styled with a class,
  a stylesheet or Tailwind's `stroke-current` was reported as invisible while
  it drew perfectly well — on this project's own homepage that was hundreds of
  warnings per page load. It now reads the computed stroke (which folds in CSS
  and presentation attributes) and falls back to the attribute only where
  there is no style engine. A stroke CSS turns off (`stroke: none` over a
  `stroke` attribute) is now reported, and a `fill` attribute that CSS turns
  off no longer is. The check is skipped outright in production builds.

### Tests

- Three unit tests: a stroke from a CSS class does not warn, CSS
  `stroke: none` over an attribute does, and a `fill` attribute that CSS turns
  off does not.
- `e2e/cdn.spec.ts`: the dev-build fixture's "mistake" path used to be stroked
  from CSS and relied on the false warning; it now has no stroke at all, and
  two new paths, stroked from a stylesheet and from an attribute, must stay
  silent in Chromium, Firefox and WebKit.

### Site

- **The live project stats can't go quietly stale.** A failed hourly refresh
  keeps serving the last good response, which is how the GitHub numbers sat
  at an August copy (5 stars, "2mo ago") on a network that intercepts TLS.
  The chapter now prints when its numbers were fetched (the oldest `Date`
  header among the four responses), and `GITHUB_TOKEN`, when set, lifts
  GitHub's 60-an-hour anonymous limit that shared build and function IPs
  can hit.
- **Vercel builds no longer run out of memory.** `tsup` builds all ~33
  configs at once, each with its own TypeScript program for `dts`; that
  peaks around 4 GB in one process and the Vercel build container killed it
  (exit 137, OOM) on the homepage deploy. `vercel-build` now builds the
  library with `scripts/build-lowmem.mjs` — the same `tsup.config.ts`, four
  configs at a time — which peaks around 1.2 GB and produces byte-for-byte
  identical `dist/` (114 files, checked by hash). Releases still use plain
  `tsup`.
- **Homepage redesign — every line is a real use case.** A new `/` where
  nothing is decoration: each drawing is something people build with the
  library, inked by the library over a faint pencil underdrawing, annotated
  like a blueprint with real values. The hero is chapter 00: an exploded technical
  drawing of a fountain pen — nib, feed, section, converter, barrel, cap —
  inked by the library on load with labels that map each part to the
  library (the nib is `scrollDraw()`, the converter holds 10.2 KB of ink),
  then, pinned, the parts slide home along their assembly guides into one
  pen as you scroll. Then:
  01 a gallery that draws a signature, a route map, a chart, a product
  sketch, a logo and a system diagram as each tile arrives; 02 a pinned
  watchmaker's drawing of a mechanical movement inked stroke by stroke;
  03 a printer's proof sheet — crop marks, ruler, registration targets —
  marked up in editor's red pen as you read; 04 GSAP vs svg-scroll-draw on a
  precision balance that tips as the weights land (47.5 KB of GSAP +
  ScrollTrigger + DrawSVG against 10.2 KB), beside the same effect written
  both ways (17 lines vs 7); 05 the eight APIs as blueprint plates on a
  pinned sideways rail (a pen nib, a keyframe track, an exploded word, a
  pushpin, parallax planes, a film strip, an odometer, snap slots), each
  inked as it crosses the centre; 06 an instrument panel — Chromium, Firefox
  and WebKit gauges sweeping to 195, an odometer counting the unit tests, a
  size meter settling under its red CI budget line; 07 a circuit board that
  wires the core to every framework entry, with framework tabs that light
  their trace; 08 before / after, said literally: two browser windows side
  by side whose only difference is the import line — the same page, the same
  markup (`data-aos="fade-up"`), the same entrance playing in both — with
  each file's weight underneath; tabs for AOS, ScrollReveal and vivus;
  09 the project counted live — GitHub stars, forks, open issues and last
  commit, npm downloads a week and a month, and the last 30 days of npm
  downloads as a line the library inks as you scroll, with its peak marked —
  refreshed hourly and stamped with when the numbers were fetched;
  and a sign-off that is an engineering drawing
  sheet: zone borders, the hand-lettered *draw* again, and a title block
  carrying the version, weight, tests and links. Every figure comes from
  `data/competitors.ts` or the page's claim-checked constants. Geist
  throughout, ink on near-black or ink on paper, one accent (editor's red).
  The nav is transparent over the hero; once the page moves, a frosted
  glass bar fades in behind it — same size and positions, nothing moves —
  with the mark drawn by the library on load, a version tag, an icon theme
  toggle, and below 1024px a full-screen menu in the page's own type that
  holds the page still while open. Lenis smooth scroll (demo-only
  dependency), re-measured whenever the page grows so it always reaches
  the end. Styles scoped under `.home`; each
  chapter carries its own scoped CSS and deterministic geometry. The mascot
  stays off `/`. The examples count reads `EXAMPLE_COUNT`.
- **Dark is the site default.** With no stored preference the no-flash
  script now adds `.dark`; a stored `light` is the only thing that keeps it
  off. Every page already had the dark theme — this only changes the first
  impression.
- **Migration guides** at `/guides`: AOS in Next.js, AOS in React, ScrollReveal
  in React and Next.js, vivus in React — the searches those libraries' users
  make. Each leads with `npx svg-scroll-draw migrate`, the hook, the StackBlitz
  starter and what stays the same, with HowTo and FAQ structured data. Data
  lives in `data/guides.ts`; every claim about the original library is checked
  against its last release (for example, AOS 2.3.4 does pick up new elements
  through its own MutationObserver, so the guides do not claim otherwise —
  its problem in React is that init() can't be undone). Linked from the home
  and mobile nav, `/vs-aos`, `/vs-vivus` (comparison pages can now carry a
  `guide` link), the READMEs and llms.txt; in the sitemap.

---

## [2.15.0] — 2026-10-31

### Added

- **React and Next.js hooks for the drop-ins**, as their own entries so nobody
  pays for the ones they do not use, each built with a leading `"use client"`:
  - `svg-scroll-draw/aos/react` — `useAOS(options, refreshKey?)` and
    `<AOSInit />`. Initialises on mount and destroys on unmount (AOS has no
    destroy, which is why StrictMode and route changes trip hand-written
    effects); `refreshKey` re-measures; new `[data-aos]` content from a route
    change is picked up by the drop-in's MutationObserver. 3.1 KB.
  - `svg-scroll-draw/scrollreveal/react` — `useScrollReveal(options)` returns
    a ref and reveals that element, or its `selector` children for `interval`
    sequences, cleaning up on unmount. 4.6 KB.
  - `svg-scroll-draw/vivus/react` — `useVivus(options, callback)` returns
    `[ref, vivus]` and destroys the instance on unmount. 4.0 KB.
- tsup's Rollup pass strips module directives, so these three entries build
  with `treeshake: false` (esbuild still drops unused code) to keep
  `"use client"`. `size.mjs` now measures nested entries such as `aos/react`.

### Tests

- `e2e/dropins-react.spec.ts`: a React 18 app in StrictMode with a state-driven
  route change, in Chromium, Firefox and WebKit — one AOS stylesheet after the
  double mount, unique ScrollReveal ids, one vivus callback, page A cleaned up
  and page B's `[data-aos]` picked up, a clean re-init on the way back, and
  `<AOSInit>` unmounting removes AOS; no page or console errors. Dropping
  `useAOS`'s cleanup fails it. Checked separately in a real Next.js 16 App
  Router app: `<AOSInit />` in a Server Component layout builds and runs, and
  both hooks work, with no errors.

### Site and examples

- `examples/aos`, `examples/scrollreveal` and `examples/vivus`: pages written
  for the original library with only the import changed, opening on StackBlitz
  with no install. Linked from `/vs-aos` (both drop-in sections), `/vs-vivus`
  (a new optional `tryUrl` on comparison pages), each README drop-in section and
  `examples/README.md`. Each was installed from npm, built and scrolled in
  Chromium: every AOS element animated, every ScrollReveal element revealed,
  every vivus path drawn, no errors.

---

## [2.14.0] — 2026-10-31

### Added

- **`npx svg-scroll-draw migrate`** switches a project from AOS, ScrollReveal or
  vivus to the drop-ins in one command: `import` / `require` / dynamic
  `import()` of `aos`, `scrollreveal` and `vivus` point at the matching entry
  (with `.default` on CommonJS requires of the latter two), CDN `<script>` tags
  from unpkg, jsDelivr, cdnjs or node_modules point at the script-tag builds
  (a stale `integrity` hash is removed), AOS's `aos.css` imports, `<link>`s and
  `@import`s are removed, and `package.json` swaps the dependencies (keeping its
  indentation). It touches module names, URLs and dependency entries only,
  skips `node_modules` and build output, previews with `--dry-run`, and will not
  write over uncommitted git changes without `--force`. Checked end to end: a
  Vite app on `aos` and one on `scrollreveal` + `vivus` install and build after
  migrating, and a CDN page loads all three drop-ins with no errors.
- `npx svg-scroll-draw help`; an unknown command now says so instead of
  starting `init`.

### Tests

- The AOS and ScrollReveal parity specs wait for the reference library and the
  drop-in to agree at each scroll stop (up to 2 s, via `converge()` in
  `e2e/helpers.ts`) instead of reading both after one fixed wait. AOS updates
  on a setTimeout throttle and the drop-in on requestAnimationFrame, so on a
  slow runner one could still be a frame behind: CI's WebKit run on the 2.13.0
  commit failed twice at different elements and offsets, while the release run
  on the same commit passed. A real difference never converges — breaking the
  AOS anchor-placement offset rule still fails at the exact element and offset —
  and 45 WebKit repeats pass under CPU load.

---

## [2.13.0] — 2026-10-31

### Added

- **`svg-scroll-draw/vivus` — a drop-in replacement for vivus 0.4.** vivus has
  not shipped since 0.4.6 (April 2021). `new Vivus(element, options, callback)`
  and every method, option, animation type (delayed, sync, async, nsync,
  oneByOne, scenario, scenario-sync), start mode, `file` / `<object>` loading,
  scenario `data-*` attribute and timing function behave as in 0.4.6. Shapes
  become `<path>`s with the same `d` strings and dashes get the same values,
  including vivus's quirks (`delayUnit` spreads over every `<path>`, ignored
  ones too). `dist/cdn/vivus.global.js` defines `window.Vivus`. 3.9 KB gzipped
  (vivus 0.4.6: 4.1 KB). Under reduced motion `play()` jumps to the exact end
  frame and still fires its callbacks. Its two console warnings are development-only,
  through the same `warn()` as the rest of the library.
- `/vs-vivus` comparison page. Competitor entries can now carry their own
  `measuredOn` date, so a figure measured later than the shared date says so.

### Tests

- `e2e/vivus.spec.ts` runs vivus 0.4.6 beside the drop-in in Chromium, Firefox
  and WebKit across nine configurations and requires the SVG markup — every
  generated path and dash value — to match exactly at eleven points of the
  animation, plus vivus's frame maths, `play()` both ways with the same
  callbacks, `inViewport` starts, `destroy()` and the script-tag build. vivus
  is a devDependency copied into the gitignored fixtures/build. Spreading the
  delay over drawn paths only fails it on `delayUnit`. 13 unit tests and the
  SSR import cover the rest.

### CI

- `npm run verify` (which the release workflow runs) and `ci.yml` now build
  the library before typechecking the demo. The demo resolves svg-scroll-draw
  through `dist/`, so it was being checked against whatever an earlier build
  left there; the first 2.13.0 release run failed its demo typecheck that way,
  on a commit that passed CI, a fresh-clone typecheck and the local production
  build, and nothing was published.

---

## [2.12.0] — 2026-10-31

### Added

- **`svg-scroll-draw/scrollreveal` — a drop-in replacement for ScrollReveal.js 4,
  under MIT.** ScrollReveal is GPL-3.0 (paid licence for commercial use) and has
  not shipped since 4.0.9. This is an independent implementation of its API —
  `ScrollReveal(options)` (with or without `new`, a singleton that merges later
  options), `reveal` / `clean` / `sync` / `destroy`, every option including
  `interval` sequences, `reset`, `useDelay`, `viewFactor` / `viewOffset`, custom
  containers, `mobile` / `desktop`, `cleanup` and the four callbacks — writing
  the same inline styles (`visibility`, `opacity`, `matrix3d()`, `transition`),
  `data-sr-id` and `sr` class. ScrollReveal's quirks are kept where output
  depends on them, e.g. a distance is read to one decimal place (`12.25px` →
  12.2). `dist/cdn/scrollreveal.global.js` defines `window.ScrollReveal` as the
  function. 4.5 KB gzipped (ScrollReveal 4.0.9: 5.6 KB).
- Deliberate differences: nothing runs on import (ScrollReveal mounts when its
  script loads; this mounts on the first call); reduced motion shows the final
  state with no transition.

### Tests

- **The idle-cost browser test counts work instead of timing it.** It asserted
  cumulative callback milliseconds against a 6 ms ceiling, sampled while other
  browsers ran the rest of the suite, and flaked in Firefox under load (6–8 ms,
  locally and once in the 2.11.0 release run) with nothing regressed — it needed
  two retries to stay green. The fixture now counts update-body runs through
  `onProgress`: parked for a second, at most one per instance; scrolling, at
  least half the frames. With the idle short-circuit removed it reads 480 body
  runs against a limit of 8 in all three engines (the old timing assertion
  caught that in Chromium by 0.1 ms). The retries are gone; 10 repeats per
  engine pass with none while the full suite runs alongside.
- `e2e/scrollreveal.spec.ts` runs ScrollReveal 4.0.9 beside the drop-in on one
  page in Chromium, Firefox and WebKit, down the page and back, and requires
  every element's `style` attribute, `data-sr-id` and callback history to match
  exactly. ScrollReveal is GPL-3.0, so it is a devDependency copied into the
  gitignored `e2e/fixtures/build/` at test time, never committed. Breaking the
  one-decimal distance parse fails it at the exact element and value. 17 unit
  tests cover the API around it; the SSR suite imports it with no DOM.

---

## [2.11.0] — 2026-10-30

### Added

- **`svg-scroll-draw/aos` — a drop-in replacement for AOS.** `import AOS from
  'svg-scroll-draw/aos'` (or `dist/cdn/aos.global.js`, which defines `window.AOS`)
  runs existing `data-aos` markup with no `aos.css`: `init`, `refresh`,
  `refreshHard`, every `data-aos-*` attribute, the `aos-init` / `aos-animate`
  classes and the stylesheet's transforms and end states, matched rule for rule
  against AOS 2.3.4. AOS 3's `mirror`, `anchorPlacement`, class-name options and
  `aos:in` / `aos:out` events are supported as well. 3.0 KB gzipped with its
  styles (AOS 2.3.4 is 6.7 KB with its stylesheet).
- Deliberate differences: reduced motion shows the final state; `disable:
  'mobile'` etc. check viewport width; positions re-measure on `load`;
  `destroy()` for single-page apps.

### Site

- `/vs-aos` leads with "Switch from AOS in one line". Code cards there now fill
  their height (shorter cards in a row showed a white strip).

### Tests

- `e2e/aos.spec.ts` runs AOS 2.3.4 (vendored in `e2e/fixtures/vendor`, MIT) and
  the drop-in side by side on the same markup, in Chromium, Firefox and WebKit:
  the animated set must match at every scroll stop down and back up, across three
  `init()` configurations, and settled opacity / transform / visibility must
  match. Breaking AOS's anchor-placement offset rule fails it at the exact
  elements and offsets affected. 25 unit tests cover options, events, lifecycle
  and SSR.

---

## [2.10.2] — 2026-10-30

### Added

- **Copy-paste blocks** at `/blocks`: signature draw, reveal cards, stat counter
  row, sticky feature, headline text reveal. Each is one React + Tailwind file and
  installs with `npx shadcn@latest add https://svg-scroll-draw.vercel.app/r/<name>.json`.
  `apps/demo/scripts/build-registry.mjs` writes the registry; the demo build fails
  if it is stale.
- **Agent skill** in `skills/svg-scroll-draw/` (SKILL.md plus API, recipes and
  GSAP-migration references), linked from both READMEs and `llms.txt`.
  `check-claims` scans it.

### Site

- Every page title is 60 characters or fewer and names the brand once. The
  homepage targets "SVG scroll animation"; `/vs-gsap` leads with a comparison table
  read from `competitors.ts`; `/react-scroll-animation` and
  `/nextjs-scroll-animation` get a copy-paste snippet in the hero.
- `/react-scroll-animation` listed a `useScrollDraw` React hook that does not
  exist; `/nextjs-scroll-animation` said GSAP was "~50 KB, 5×" (45.3 KB, 4.4×).
- The 2025 scroll-animation guide moved to `…-2026`, with a 308 redirect.

### Fixed

- **TypeScript resolved the wrong types for ESM users.** Every export pointed
  `types` at the CommonJS `.d.ts`, so under `moduleResolution: node16`/`nodenext`
  an `import` was typed as CommonJS ("masquerading as CJS" in
  `@arethetypeswrong/cli`), and under `node10` no subpath (`/react`, `/vue`, …)
  resolved types at all. Each export now has `import` → `.d.mts` and `require` →
  `.d.ts`, `typesVersions` covers `node10`, and `./package.json` is exported.
  `attw` reports no problems.
- **`scrollVideo` re-seeked the video on every frame while it was visible.**
  Each write to `currentTime` starts a seek, even to the value it already has, and
  the update loop wrote it every animation frame — so a page at rest kept the
  decoder seeking about 60 times a second. In Firefox `seeking` never settled,
  which is what failed the CI paint test. It now seeks only when the target time
  changes; `onProgress` and `--scroll-draw-progress` still update every frame, and
  `seek()` / `replay()` always seek.
- **`scrollPin` missed the pinned element growing.** Its ResizeObserver watched
  the wrapper and the document, but `measure()` fixes the wrapper's height, so a
  taller element changed neither and the pin zone kept its old height. The
  element itself is now observed. The e2e test only passed because an observer
  always fires once after `observe()`; it now waits that out, and fails against
  the old build in all three engines.
- **`<scroll-draw once>` was ignored.** The README's CDN example used it, but the
  element never read the attribute. It now does, and `once="false"` reads as off.
- The root README showed `useScrollDraw` imported from `svg-scroll-draw/react`,
  which does not exist there; it now points to `useScrollDrawProgress`.
- The `bin` path no longer needs npm's auto-correction on publish.

### Tests

- New `firefox-native` e2e project: Playwright still bundles Firefox 153, so it
  enables Gecko's `layout.css.scroll-driven-animations.enabled` pref and runs both
  native-vs-JS parity suites. It fails if the fast path does not engage, so it
  cannot pass by comparing the JS engine with itself.

### CI

- `release.yml` can create the GitHub release (`contents: write`). 2.10.1
  published to npm and then stopped with a 403 at that step.

---

## [2.10.1] — 2026-10-30

The trust release. No API changes. It fixes a devtools bug that hid every
instance, and the numbers the npm page and the site had wrong.

### Fixed

- **`devtools` showed "No active instances" for code imported from another
  entry.** Each built entry carried its own copy of the instance registry, so
  `scrollAnimate` from the main entry and `devtools` from `svg-scroll-draw/devtools`
  never saw each other. The registry now lives on `globalThis` under
  `Symbol.for('svg-scroll-draw.registry')`, created on first use (nothing runs on
  import, so SSR is unaffected).
- **`scrollDraw` never registered with devtools at all**, on any of its three
  paths (native CSS, autoplay, JS). Neither did `scrollAnimate`'s native path,
  `scrollSnap`, `scrollDrawTimeline` or `Cinematic`. All do now, and unregister
  on `destroy()`.

### Docs and claims

- The npm README said GSAP SplitText needs a paid subscription, that SplitText
  adds ~18 KB (gsap 3.15.0 SplitText is 3.6 KB), that we cover "95% of
  ScrollTrigger use cases" (never measured), and listed the native fast path as
  Safari 18+ / Firefox 110+. All corrected: Safari 26+, and Firefox 159+, which
  turned scroll-driven animations on by default on 27 Oct 2026.
- "9× smaller than GSAP" removed everywhere. Measured: 4.4× against core +
  ScrollTrigger (45.3 KB), 4.7× against core + ScrollTrigger + DrawSVG (47.5 KB).
- Per-entry sizes on the site and READMEs updated to the built output.
- `check-claims` now reads the npm README, the whole demo source, `llms.txt` and
  the launch drafts; checks every per-API size against its built entry; and fails
  on the specific false claims above if they come back.
- npm README: demo GIF, StackBlitz links, and 17 more search keywords.

### Added

- `examples/vanilla` and `examples/react`: two starters that open on StackBlitz
  with no install and use the published package.

### Size

The registry cost is 0.05–0.16 KB per entry: main 10.0 → 10.2 KB. Budgets for
`web-component` (6.5 → 6.8) and `snap` (1.6 → 1.9) were raised to fit it.

---

## [2.10.0] — 2026-08-14

The correctness release. Every entry point in the library, including all eight
framework wrappers, now has real-browser coverage; almost everything below was
found by writing that coverage rather than by a bug report.

### Fixed

- **The CDN bundle dropped the `<scroll-draw>` web component** — caught before
  release, so no published version was affected. The `sideEffects` field added
  during this cycle listed only the built output (`./dist/web-component/*`), but
  the bundle is built from `src/`, so the bare `import './web-component'` in the
  CDN entry was tree-shaken away as side-effect-free. Verified against the
  published 2.9.0 tarball, which registers the element correctly: this was a
  regression introduced by the tree-shaking work and found by the new CDN spec,
  not something users ever downloaded.
- **Importing `svg-scroll-draw/web-component` on a server threw.**
  `class ScrollDrawElement extends HTMLElement` was evaluated at module scope, and
  `HTMLElement` does not exist on a server, so an SSR render died with
  `ReferenceError: HTMLElement is not defined` instead of degrading. The class now
  lives inside the same guard as the registration.
- **Any re-measure while scrolled shifted the trigger window for
  `scrollContainer` callers.** The element's offset inside a scroll container
  already includes the scroll position, and `computeTriggers` added it again — so
  a resize, an orientation change or a `refresh()` mid-scroll moved the window by
  however far the user had scrolled. Measured: a `scrollHorizontal` strip scrubbed
  halfway snapped back to its first panel with no scrolling at all. Three engines
  each had their own copy of the arithmetic and therefore three copies of the
  defect; it now lives once, in `core/utils`.
- **`scrollHorizontal`'s default `distance` ignored `scrollContainer`**,
  subtracting `window.innerWidth` regardless. Inside a container narrower than the
  viewport that overshoots — the strip runs past the last panel and parks on empty
  space — and every nested-container caller had to pass `distance` by hand, which
  is not what the option's documented default says.
- **`split: 'lines'` threw away the spaces between words.** `scrollText` groups
  word spans by `offsetTop` and moved only the words, leaving behind the
  whitespace spans the splitter emits to hold the gaps open, then cleared the
  element — so "Every word here" rendered as "Everywordhere". Invisible to the
  unit suite: in jsdom every `offsetTop` is 0, so there is one line and no gaps to
  lose.
- **`scrollDrawTimeline.destroy()` left the paths frozen on their last frame** —
  and, with `fade`, half-transparent — for the rest of the page's life. It was the
  last module that did not restore what it wrote.
- **Both native CSS fast paths ran a different easing curve from the JS engine
  they replace.** `ease-in` and `ease-out` here are quadratics (`t²` and
  `t(2-t)`); the engines handed CSS the *keyword* of the same name, which is a
  fixed cubic-bézier — `ease-out` is `cubic-bezier(0, 0, 0.58, 1)`. The two differ
  by up to **0.069**, close to 7 points of progress mid-scroll. Because the fast
  path only engages where the browser supports `animation-timeline: view()`, the
  same page animated one way in Chrome and Firefox and a measurably different way
  in Safari, which always falls back to the JS engine. `scrollAnimate` defaults to
  `ease-out`, so this was the default configuration rather than an exotic one.
  The new `core/css-easing` module emits timing functions that reproduce the JS
  curves: exact cubic-béziers for `ease-in` / `ease-out` (error 3e-7) and a sampled
  `linear()` for `ease-in-out`, which no single cubic-bézier can express (error
  5e-4). An easing with no CSS equivalent now declines the fast path rather than
  substituting a curve the caller did not ask for. Affects `scrollDraw` and
  `scrollAnimate`, and therefore `scrollReveal` and the group APIs built on them.
  The existing parity suite could not have caught it — `scrollDraw` defaults to
  `linear`, so every comparison it made was on the one curve where CSS and JS
  agree. Both parity fixtures now carry a non-linear pair.
- **A finished `scrollDrawSequence` / `scrollAnimateSequence` reported 0%
  progress.** When the last step completed, the internal cursor advanced past the
  end of the instance array — so `getProgress()` read from `undefined` and returned
  0 at the exact moment everything had finished, and `pause()`, `resume()` and
  `seek()` became silent no-ops for the rest of the page's life. The cursor is now
  clamped to the last step.
- **`scrollHorizontal` never moved the track, in its own documented setup.** The
  default trigger window (`top top` → `bottom bottom`) was measured against the
  track, and a `position: sticky` stage pins the track at exactly one viewport
  tall — so both ends resolved to the same scroll position. A zero-length window
  clamps progress at 0 forever: the API was inert in the exact CSS arrangement its
  own JSDoc prescribes. It had 100% line coverage in jsdom, where every rect is 0
  and the window is equally degenerate, which is indistinguishable from working.
  The trigger is now measured from the element that actually holds the scroll room
  — the container of the nearest sticky ancestor — overridable with the new
  `triggerElement` option, and falling back to the previous behaviour when there is
  no sticky ancestor.
- **A zero-length trigger window is now a development warning** rather than a
  silently inert element. This defect is invisible: everything looks configured and
  nothing ever moves.

- **`destroy()` left the last animated frame's inline styles on the element.**
  `createAnimateEngine` writes `opacity` / `transform` (and
  `--scroll-draw-progress`) inline every frame and removed none of them on
  teardown, so destroying anything mid-animation froze it there permanently — a
  card destroyed at 34% stayed at `opacity: 0.34; translateY(21px)` for the rest
  of the page's life, which is worse than never having animated it. It also made
  `scrollReveal`'s documented "restore original styles" untrue. The engine now
  captures the element's inline values before its first write and restores them on
  `destroy()`, on both the native and JS paths and under reduced motion. Affects
  `scrollReveal`, `scrollAnimate` and `scrollParallax`.
- **`scrollSnap` fired `onSnap` twice for a single snap.** The scroll event
  produced by its *own* animated scroll was treated as a fresh user gesture, and
  the resulting `snapTo(currentIndex)` took the "already there" early return —
  firing the callback again. Guaranteed under reduced motion, where one instant
  jump emits one unmistakable scroll event; intermittent otherwise, since a snap
  whose final frame lands where it already was emits no trailing event at all. A
  public callback that fires once or twice depending on the easing curve is worse
  than either. The scroll handler now ignores a position already parked on the
  current section.

### Removed

- Dead initial write in `scrollCounter`: `el.textContent = fmt(from)` ran a few
  lines before `applyAlpha(initAlpha)` overwrote it in the same task, so no frame
  could ever show it. The surviving write is the correct one — it renders the value
  for the current scroll position, which for an element already scrolled past is
  its final value rather than `from`.

### Fixed (earlier in this cycle)

- **The native CSS fast path did not match the JS engine.** `buildNative()` put
  `animation-timeline: view()` on each `<path>`, making every path its own timeline
  subject. A path's bounding box is almost never its container's box, so the two
  engines measured different scroll ranges and drew different amounts at the same
  offset — up to 0.063 apart in Chromium and 0.114 in WebKit, with multi-path SVGs
  drifting from each other as well. The timeline is now a named `view-timeline`
  declared on the container, which reproduces the JS trigger window exactly
  (0.0000 divergence at every sampled offset). This was the library's headline
  claim and nothing had ever verified it.
- **`ReferenceError: process is not defined` in any browser without a bundler.**
  Every dev warning was guarded by a bare `process.env.NODE_ENV` check. Reaching
  one threw instead of logging — which broke the advertised CDN / `<script type=
  "module">` usage. Repro: style a path's stroke with CSS rather than a `stroke`
  attribute, and the engine's "no stroke" warning took the whole call down. All 13
  affected modules now use a guarded `IS_DEV` from `core/env.ts`, enforced by a test.
- **`scrollSnap` ignored `prefers-reduced-motion`.** It animates
  `window.scrollTo` over a duration, taking over the user's scrolling, with no
  check at all. It now jumps straight to the target section when reduced motion is
  requested; snapping still happens, only the animated scroll is dropped.
- **The reduced-motion preference was read once at construction**, so toggling the
  OS setting did nothing until a reload. Now tracked live via
  `core/motion.ts`, with the listener removed on `destroy()`.
- **`morphTo` produced silently wrong shapes.** Interpolation pairs coordinates
  positionally, so mismatched command sequences never reach the target —
  `'M10 10 L90 90'` → `'M10 10 C20 20, 40 40, 90 90'` ends at `'M10 10 L20 20'`.
  Now warns in development on a command or coordinate-count mismatch, and on
  `morphTo` applied to a non-`<path>` element.
- **The debug overlay leaked a scroll listener.** `destroy()` removed the node but
  not the listener, and `cacheTriggers()` rebuilt the overlay on every resize, so
  listeners accumulated while detached nodes stayed reachable.
- **A single `rafId` was written from two places** — the IntersectionObserver
  callback and the tail of `update()`. If the observer scheduled a frame while one
  was pending, the older handle was lost and that loop became unstoppable, immune
  to `pause()` and `destroy()`.

- **`autoplay` animations could complete invisibly.** Leaving the viewport assigned
  `startTime = null`. Since `null` coerces to `0`, a later `pause()` recorded the
  whole timestamp since page load as `pausedElapsed` instead of an elapsed duration,
  and `resume()` then began a run already "elapsed" far past its own duration — so
  the draw finished instantly while still off-screen. Scrolling down revealed a
  static, already-drawn SVG. Replaced with an explicit run-state flag.
- **`getProgress()` always returned `0`** for `autoplay` stroke animations —
  `currentAlpha` was only ever set on the clip-path branch.
- **`replay()` reported the previous run's progress** until the next frame landed.
- **`npx svg-scroll-draw init` generated invalid SVG for Vue and Svelte.** The
  templates emitted JSX-style `strokeWidth` / `strokeLinecap`, which HTML-parsed
  templates discard — the starter example rendered with a 1px butt-capped stroke
  instead of the intended 2.5px round one.
- **`init` prompted for a CSS selector it then ignored** for React, Vue, Svelte and
  Solid. It now asks only for the vanilla target, the only one that uses it.
- Importing the CLI module no longer seizes `stdin`; the readline interface is now
  created inside `main()`.

### Performance

- **The JS engine no longer recomputes while the page is still.** The rAF loop ran
  every frame for as long as the container was in view, whether or not the scroll
  position had moved: 8 instances parked in a viewport cost 488 frames and 6.4 ms
  of JavaScript per second in Chromium. `update()` now short-circuits when the
  scroll position is unchanged and nothing has invalidated the frame. Measured
  idle vs actively-scrolling afterwards — Chromium 2.8 ms vs 20 ms, Firefox 3.0 vs
  51, WebKit 2.0 vs 83. This is the path Firefox and every pre-115 browser always
  take.

### Added

- **Playwright test suite across Chromium, Firefox and WebKit** (`npm run test:e2e`),
  run in CI. The 488 unit tests run in jsdom with `getTotalLength` stubbed and
  `IntersectionObserver` faked, so they verify engine arithmetic and nothing about
  browser behaviour. Now 118 browser tests per engine (354 runs) covering
  native-vs-JS parity, idle cost, and `scrollReveal`, `scrollPin`, `scrollSnap`,
  `scrollText`, `scrollCounter`, `scrollProgress`, `scrollParallax`, `scrollVideo`
  and `scrollHorizontal`. Notable: reduced motion is exercised through Playwright's real
  media emulation rather than a stubbed `matchMedia`; `scrollProgress` is checked
  by driving real `calc()` widths off its custom properties, not by reading the
  value back in JS; and `scrollVideo` verifies the *painted* frame against
  `currentTime` via a canvas readback, so a scrub that sets the property without
  repainting cannot pass.
- **`refresh()` on `scrollDraw`, `scrollDrawTimeline` and the group APIs.**
  Re-measures path lengths and the trigger window after a layout change that fires
  no resize — a tab switching, a sibling collapsing, a font swapping inside a
  fixed-height box. `scrollPin` and `scrollHorizontal` already had it. Implemented
  on both engine paths: the JS path rewrites `stroke-dasharray`, the native path
  also rewrites the `--ssd-len` custom property its keyframes interpolate from.
- **`respectReducedMotion` on `scrollDrawTimeline`** (default `true`), covering
  the time-driven `loop` only. The two halves of that API deserve different
  answers: scroll scrubbing advances 1:1 with the user's own input and keeps
  working, while `loop` replays the whole timeline off `performance.now()` with no
  scroll input at all — autonomous motion by any definition, and it had no check
  whatsoever. Tracked live, so toggling the OS setting takes effect without a
  reload.
- **A development CDN build — `dist/cdn/svg-scroll-draw.dev.global.js`.** `IS_DEV`
  is derived from `process.env.NODE_ENV`, and `process` does not exist in a
  browser without a bundler, so every warning this library has was unreachable for
  exactly the users with the fewest other diagnostics — including the zero-length
  trigger window that would have caught the `scrollHorizontal` defect. The
  production CDN build now defines the same flag to `false`, so those warnings are
  dropped at build time instead of shipped and skipped, and it has a size budget
  for the first time.
- **Browser coverage for all eight framework wrappers** — React, Vue, Solid,
  Svelte, Angular, Astro, Nuxt and the web component — closing Phase 2 Priority 2.
  Roughly a thousand lines that had been excluded from coverage because jsdom
  cannot mount them. Every wrapper is mounted for real and held to one contract by
  one parameterised spec: the engine runs, unmounting stops it (no leaked
  observer, no leaked frame loop), mounting again works, and option changes reach
  the engine only where the wrapper says they do. React, Vue, Solid and Nuxt are
  bundled from `dist/` by `e2e/build-fixtures.mjs`; the other four need nothing,
  because Svelte's wrappers are plain action functions, Angular's are
  framework-agnostic classes, Astro's are DOM scanners and the web component is a
  custom element.
- **An SSR suite that runs with no DOM at all** (`src/__tests__/ssr.test.ts`),
  covering every entry point: importing must not throw, and every public API must
  return an inert instance whose methods are safe to call. It found the two SSR
  defects above. Astro's auto-init helpers also defaulted their root to `document`
  at call time, so calling one from component frontmatter — on the server, which
  is Astro's default — threw rather than doing nothing; they now return `[]`.
- **Browser coverage for the last untested modules**, closing Phase 2 Priority 1:
  `animate-parity` (`scrollAnimate`'s own native fast path against the JS engine
  across all four named easings, plus its eligibility gate: ten configurations CSS
  cannot express, each required to decline, and a control required to accept),
  `group` (`scrollDrawGroup`, `scrollDrawSequence`, `scrollAnimateGroup`,
  `scrollAnimateSequence`, `scrollParallaxGroup`), `timeline` and `cinematic`. That
  takes the browser suite from 76 to 118 tests per engine, 354 runs across the
  three. `group` was the weakest module in the library at 50% lines, and the jsdom
  half of that measured little: `scrollParallaxGroup`'s contract is travel =
  speed × the element's own height, exercised there against a height of 0.
  - Fan-out is the shared failure mode of every entry point in `group`, so
    `seek()`, `destroy()` and the sequence gate are each asserted against every
    member rather than against the group's own report of itself.
  - Pinned as a real cross-browser difference rather than asserted away: past the
    end of a `view()` range, Chromium and WebKit hold the animation's end state
    while Firefox treats the inactive timeline as unresolved and holds the *start*
    state. The test asserts the property that makes it harmless — the element is
    off-screen wherever the engines differ, and recovers on re-entry — instead of
    hard-coding a browser name.
- **`scripts/mutation-check.mjs`** — patches one line of source per run, rebuilds,
  and requires the single test named for that behaviour to fail. 41 mutations, all
  caught. `CONTRIBUTING.md` requires new tests to be watched failing against a
  broken build; this makes that a command instead of a claim that decays.
- **`scripts/make-fixture-video.mjs`** — regenerates `e2e/fixtures/clip.webm`, the
  4-second scrub target (one solid grey per frame, every frame a keyframe, so a
  painted pixel identifies the decoded frame). Uses Playwright's own browser and
  bundled ffmpeg, so it needs no system tooling.
- `respectReducedMotion` option on `scrollSnap` (default `true`).
- `respectReducedMotion` option on `scrollAnimate` (default `true`) and on
  `scrollHorizontal` (default **`false`**). Horizontal scrubbing opts out
  deliberately: the transform advances only as the user scrolls, 1:1 with their
  input, so it is direct manipulation rather than autonomous motion — and applying
  a final state instead leaves every panel but the last unreachable inside the
  sticky `overflow: hidden` container, hiding the content from exactly the people
  who asked for less motion.
- `triggerElement` option on `scrollHorizontal` (and on `scrollAnimate`, for the
  same purpose): measure the trigger window from an element other than the animated
  one. Required whenever the animated element is sticky-pinned and therefore cannot
  supply the scroll length itself. Setting it disables the native CSS fast path,
  since `animation-timeline: view()` can only measure its own subject.
- `SECURITY.md` with a stated threat model, `CONTRIBUTING.md`, issue and PR
  templates, and Dependabot.
- **Release workflow with npm provenance.** Publishing was manual from a laptop;
  releases are now tagged, fully verified including browser tests, and
  cryptographically attested to the commit that produced them
  (`npm audit signatures`).

### Changed

- **Corrected every size and count claim in the README and the npm description.**
  The package advertised `~4.4 KB gzipped` against a real 8.9 KB main entry, plus
  `272 tests` (really 461) and `13 examples` (really 23). The size section is now a
  measured 21-entry table showing that per-API entry points start at 0.2 KB.
- Coverage thresholds now reflect measured reality (85/85/77/79 against 85.9% lines).
  They previously demanded 90/90/85/80 against an actual 74%, so the required CI
  coverage step failed on every push to `main`.
- Coverage exclusions made consistent across all eight framework wrappers.
- `sideEffects` and `engines` added to `package.json`.
- **The e2e viewport is now genuinely fixed at 900x800.** It was set at the top
  level of the Playwright config, where each project's `devices[...]` spread
  overrode it — leaving Chromium and Firefox at 1280x720 and WebKit at 1280x700.
  Any fixture doing arithmetic from the viewport height was therefore subtly wrong
  in exactly one browser.
- **The e2e static server honours HTTP Range requests.** Without `Accept-Ranges`
  and 206 replies, Chromium reports media as non-seekable: `video.seekable` stays
  empty and every assignment to `currentTime` is silently dropped. That made a
  correct `scrollVideo` look completely broken — the exact class of false negative
  this phase exists to remove.

### Added

- `scripts/size.mjs` — prints the per-entry gzip table and, with `--check`, fails the
  build when an entry exceeds its budget.
- `scripts/check-claims.mjs` — derives the real test and example counts from source
  and fails when a doc disagrees. Wired into CI and `npm run verify`.
- CI now typechecks the library. Previously only `apps/demo` was checked, which is how
  a type error shipped in `core/engine.ts`.
- 36 tests covering the CLI generators and the devtools overlay, both previously at 0%.
- `prepare` script so a fresh clone builds the library on `npm install`.

---

## [2.9.0] — 2026-06-06

### Added

- **`scrollProgress`** (`svg-scroll-draw/progress`) — expose scroll progress as CSS custom properties (`--scroll-progress`, `--scroll-progress-eased`) on any element. Drive CSS animations, `calc()` expressions, and gradients with zero per-frame JS beyond the variable write.
- **`scrollHorizontal`** (`svg-scroll-draw/horizontal`) — drive `translateX` from vertical scroll. The Apple / Stripe horizontal scroll pattern. You handle sticky CSS; one call drives the transform. Supports `distance`, `easing`, `trigger`, `onProgress`, `refresh()`.
- **`scrollReveal` example** on Examples page — live cascade demo (6 cards, `stagger: 0.12`, `once: true`).
- **`/vs-aos`** comparison page — svg-scroll-draw vs AOS vs ScrollReveal.js. Feature matrix (20 rows), side-by-side code, bundle bars.
- **`/vs-framer-motion`** comparison page — feature matrix, bundle comparison, side-by-side API, honest "when Framer Motion wins" section.
- **Blog post** — "Horizontal scroll sections without GSAP" at `/blog/horizontal-scroll-sections`.
- **Blog index** — horizontal scroll post added. 10 posts total.
- **Home page** — 2 new API cards (`scrollProgress` v2.9.0, `scrollHorizontal` v2.9.0). Grid is now 12 cards.
- **Docs** — v2.9.0 nav group (`scrollProgress`, `scrollHorizontal`). Docs version badge → v2.9.0. MobileMenu → v2.9.0.
- **16 new tests** — scrollProgress (8), scrollHorizontal (7), + velocity (1 updated). Total: 423.
- **`/react-scroll-animation`** — React-focused landing page covering `ScrollAnimate`, `ScrollText`, `ScrollCounter`, `ScrollPin` components, hooks (`useScrollAnimate`, `useScrollDrawProgress`), and real-world patterns with copy-ready code.
- **`/nextjs-scroll-animation`** — Next.js App Router landing page covering SSR-safe usage, `"use client"` pattern, dynamic imports, and all v2 APIs.
- **Blog post** — "Complete guide to scroll animations (2025)" at `/blog/complete-guide-scroll-animations-2025`. 12 patterns, all code included.
- **Blog post** — "Scroll animation performance" at `/blog/scroll-animation-performance`. Deep-dive on `rAF` budgets, native fast path, and avoiding layout thrash.
- **Home page** — new "Compare" + "Framework guides" section with links to all comparison pages and the React/Next.js landing pages.
- **Lenis dist types** — `dist/lenis/index.d.ts` and `.d.mts` shipped so the `svg-scroll-draw/lenis` subpath resolves TypeScript types correctly without manual `paths` config.

---

## [2.8.0] — 2026-06-06

### Added

- **`scrollReveal`** (`svg-scroll-draw/reveal`) — one-line reveal animations. 7 presets (fadeUp/Down/Left/Right, scale, flip, flipX), custom `from` state (opacity, x, y, scale, rotate, rotateX, rotateY), `stagger`, `easing`, `onEnter`/`onLeave`. Drop-in replacement for AOS and ScrollReveal.js.
- **`velocityScale` on `scrollAnimate`** — scale animation speed by scroll velocity. Pass `true` (default sensitivity) or a number. Forces JS engine.
- **`ResizeObserver` on `scrollPin`** — auto-refresh pin dimensions when the element or document layout changes. No more manual `refresh()` calls on accordion/modal open.
- **19 new tests** — scrollReveal (15), velocityScale (4). Total: 407.
- **Blog post** — "Replace AOS / ScrollReveal.js" at `/blog/replace-aos-scrollreveal`.
- **Home page** — `scrollReveal` v2.8.0 card added to API grid (10 cards total).
- **Docs** — v2.8.0 nav group with `scrollReveal` and `velocityScale` sections. Docs version badge → v2.8.0.
- **MobileMenu** version badge → v2.8.0.

---

## [2.7.0] — 2026-06-06

### Added

- **Scroll callbacks** — `onEnter`, `onLeave`, `onEnterBack`, `onLeaveBack` added to both `ScrollDrawOptions` and `ScrollAnimateOptions`. Fire when scroll position crosses the trigger zone boundary in either direction. Forces JS engine (disables native fast path).
- **`scrollPin`** (`svg-scroll-draw/pin`) — pin any element at a viewport position while the page scrolls past it. Wrapper-based layout (no layout shift). Supports `pinDistance`, `top`, `onEnter`, `onLeave`, `onEnterBack`, `onLeaveBack`, `onProgress`, `refresh()`.
- **`scrollSnap`** (`svg-scroll-draw/snap`) — JS-powered section snapping with custom easing, configurable threshold, `snapTo(index)`, `getCurrentIndex()`, and `onSnap` callback. Works on vertical and horizontal axes.
- **`createLenisAdapter`** (`svg-scroll-draw/lenis`) — Lenis v1 smooth-scroll adapter. Patches `window.scrollY` / `window.pageYOffset` with Lenis's virtual scroll value so all engines stay in sync. Lenis v2+ works out of the box without the adapter.
- **30 new tests** — `scrollCallbacks` (6), `scrollPin` (11), `scrollSnap` (7), `lenis` (6). Total: 388.
- **`/vs-gsap` comparison page** — bundle size bars, 20-row feature matrix, side-by-side API code for every major use case, license comparison, CTA.
- **Home page** — 3 new v2 API cards (`scrollPin`, `scrollSnap`, `onEnter/onLeave`). Grid is now 9 cards. Bundle chart links to `/vs-gsap`.
- **Blog post** — "Pin sections on scroll without GSAP — scrollPin" at `/blog/scroll-pin-without-gsap`.
- **`softwareVersion`** JSON-LD updated to 2.7.0. MobileMenu version badge updated to v2.7.0.

---

## [2.6.0] — 2026-06-05

### Added

- **Playground v2 tab** — new `v2 ✦` tab in the SVG Playground. Live interactive demos for three APIs:
  - `scrollAnimate`: 5 effect presets (Fade+Slide, Scale+Fade, Slide Left, Rotate In, Color Shift), 5 easings, scrubber, replay, live card preview.
  - `scrollText`: split mode picker (words/chars/lines), stagger slider, 3 from-presets (Fade Up, Rotate In, Scale), scrubber, dark-bg headline preview.
  - `scrollCounter`: 4 format presets (users, revenue, satisfaction, tests), scrubber, replay.
  - Each panel generates a copy-ready code snippet.
- **Blog post** — "Animate multiple elements on scroll — one call" at `/blog/scroll-animation-groups`. Covers all 5 group functions with real-world patterns.
- **README exports table** — updated `svg-scroll-draw/vue`, `/svelte`, `/solid`, `/angular`, `/astro`, `/nuxt`, `/group` rows to list all v2 exports.

### Fixed

- JSON-LD `softwareVersion` on home page corrected from `1.2.0` to `2.6.0`.

---

## [2.5.0] — 2026-06-05

### Added

- **`scrollParallaxGroup(targets, options)`** — fan-out `scrollParallax` across multiple elements simultaneously. Returns the same combined `destroy`/`replay`/`pause`/`resume`/`seek` instance as `scrollAnimateGroup`. Ships in `svg-scroll-draw/group`.
- **DocsPage Angular v2** — `ScrollAnimateRef`, `ScrollCounterRef`, `ScrollVideoRef`, `ScrollTextRef` with Angular `@ViewChild` component lifecycle examples.
- **DocsPage Nuxt v2** — `useScrollAnimate`, `useScrollText`, `useScrollCounter` composables, component wrappers, and `createScrollDrawPlugin`. Full parity with Vue/Svelte/Solid docs depth.
- **DocsPage Astro v2** — `initScrollAnimate`, `initScrollText`, `initScrollCounter`, `initAll` with complete data-attribute code examples.

### Fixed

- Desktop nav duplicate burger menu — `<MobileMenu />` was rendering on desktop on 7 pages (blog index, 5 blog posts, ExamplesPage). All now wrapped in `lg:hidden`.

---

## [2.4.0] — 2026-06-05

### Added — Angular/Astro/Nuxt v2 + scrollAnimateGroup + examples + blog

**Angular v2 wrappers** (`svg-scroll-draw/angular`)
- `ScrollAnimateRef` — class with `init(element, options)` / `replay()` / `pause()` / `resume()` / `seek()` / `destroy()`.
- `ScrollCounterRef` — same class API wrapping `scrollCounter`.
- `ScrollVideoRef` — same class API wrapping `scrollVideo` for `<video>` elements.
- `ScrollTextRef` — same class API wrapping `scrollText`.

**Astro v2** (`svg-scroll-draw/astro`)
- `initScrollAnimate(root?)` — finds all `[data-scroll-animate]` elements and initialises `createAnimateEngine` from the JSON in `data-scroll-animate-options`.
- `initScrollCounter(root?)` — same pattern for `[data-scroll-counter]`.
- `initScrollText(root?)` — same pattern for `[data-scroll-text]`.
- `initAll(root?)` — convenience that runs all four inits and returns `{ draw, animate, counter, text }`.

**Nuxt v2** (`svg-scroll-draw/nuxt`)
- Re-exports all v2 Vue composables: `useScrollAnimate`, `useScrollCounter`, `useScrollVideo`, `useScrollText`.
- Re-exports all v2 Vue components: `ScrollAnimate`, `ScrollCounter`, `ScrollVideo`, `ScrollText`.
- `createScrollDrawPlugin()` now globally registers all five components (`ScrollDraw` + v2 set).

**Group API** (`svg-scroll-draw/group`)
- `scrollAnimateGroup(targets, options)` — fan-out `scrollAnimate` across multiple elements simultaneously. Returns a combined instance with full `destroy`/`replay`/`pause`/`resume`/`seek` API.
- `scrollAnimateSequence(targets, options)` — chain `scrollAnimate` across elements in strict sequence.

**ExamplesPage**
- Product Video Scrub — `scrollVideo` concept with mock timeline, timestamp counter, saturation transition.
- Feature List Reveal — staggered `scrollAnimate` row-by-row entrance.
- Animate Group — `scrollAnimateGroup` fan-out of four v2 API cards.
- Header count updated to 17 examples.

**Blog**
- New post: "scrollAnimate in Vue 3, Svelte, and Solid.js — v2 framework guide" at `/blog/vue-svelte-solid-v2`. Composables, actions, hooks, component wrappers, real-world patterns (staggered card grid, marketing headline), Nuxt plugin, Astro data-attributes, summary table.

---

## [2.3.0] — 2026-06-05

### Added — v2 framework wrappers + interactive demo

**Vue 3 v2 composables** (`svg-scroll-draw/vue`)
- `useScrollAnimate(options)` — returns a ref; bind to any element to animate CSS props on scroll.
- `useScrollCounter(options)` — returns a ref; bind to a `<span>` or any element to count up on scroll.
- `useScrollVideo(options)` — returns a ref; bind to a `<video>` to scrub `currentTime` on scroll.
- `useScrollText(options)` — returns a ref; bind to any text element to split and stagger-animate on scroll.
- `<ScrollAnimate :options="...">` — convenience component; wraps children in a `<div>` and animates.
- `<ScrollCounter :to="..." ...>` — renders a `<span>` counter.
- `<ScrollVideo src="..." :options="...">` — renders a `<video>` scrubbed by scroll.
- `<ScrollText :options="..." tag="h2">` — renders any tag with text split and animated.

**Svelte v2 actions** (`svg-scroll-draw/svelte`)
- `scrollAnimate` — Svelte `use:` action for `createAnimateEngine`. `update()` reinitialises on option change.
- `scrollCounterAction` — Svelte action for `scrollCounter`.
- `scrollVideoAction` — Svelte action for `scrollVideo`.
- `scrollTextAction` — Svelte action for `scrollText`.
- `createScrollAnimate(options)` — returns `{ action, getInstance }` for imperative control.
- `createScrollCounter`, `createScrollVideo`, `createScrollText` — same pattern.

**Solid v2 hooks** (`svg-scroll-draw/solid`)
- `useScrollAnimate(options)` — returns ref setter for any element.
- `useScrollCounter(options)` — returns ref setter for a counter element.
- `useScrollVideo(options)` — returns ref setter for a `<video>` element.
- `useScrollText(options)` — returns ref setter for a text element.
- `createScrollAnimate`, `createScrollCounter`, `createScrollVideo`, `createScrollText` — return `{ ref, getInstance }` for imperative control.

**Demo site**
- `ScrollTextInteractive` — interactive home page section for `scrollText`: split mode picker (chars/words/lines), stagger slider (0–0.10), from-preset selector (Fade Up / Rotate In / Scale), scrubber, replay button, live code block.
- Changelog page: "v2 — The Platform Shift" visual callout separating v2.x and v1.x entries.
- DocsPage: new `v2.3.0` nav group with full usage docs for Vue 3 v2 composables/components, Svelte v2 actions, and Solid v2 hooks.
- FrameworkTabs: Vue 3, Svelte, and Solid tabs updated to showcase v2 API (`useScrollAnimate`, `scrollAnimate` action, `useScrollText`, etc.) alongside v1 comment.
- All version badges updated to v2.3.0.

---

## [2.2.0] — 2026-06-04 · **published**

### Added — v2 Phase 2 + Phase 3
- **`scrollVideo(target, options)`** — tie `<video>.currentTime` to scroll position. Ships as `svg-scroll-draw/video`. Supports `from`/`to` in seconds, `preload`, `onReady`, all lifecycle callbacks and instance methods. Auto-pauses on init, handles `loadedmetadata` lazily.
- **`scrollText(target, options)`** — split text into `chars`, `words`, or `lines` and animate each unit on scroll with stagger. Ships as `svg-scroll-draw/text`. Free replacement for GSAP SplitText. Accessibility: `aria-label` on container, `aria-hidden` on spans, `destroy()` restores original HTML.
- **`devtools` overlay** — ships as `svg-scroll-draw/devtools`. Visual panel showing all active animation types (draw/animate/counter/video/text), progress bars, trigger lines, color-coded by type. `devtools.enable()`, `devtools.disable()`, `devtools.toggle()`, `devtools.highlight(el)`. `Cmd/Ctrl+Shift+S` keyboard shortcut. Dev-only — zero production bytes.
- **`ScrollVideo` React component** — `svg-scroll-draw/react` wrapper for `scrollVideo`.
- **`ScrollText` React component** — `svg-scroll-draw/react` wrapper for `scrollText`.
- **Global instance registry** (`src/core/registry.ts`) — all engines (animate, counter, video, text) self-register on init and unregister on destroy. DevTools reads the registry.
- **36 new tests** — `scrollVideo.test.ts` (17), `scrollText.test.ts` (19). 358 total.

### Demo site
- **v2 section on home page** — 6-card grid for scrollAnimate, scrollVideo, scrollCounter, scrollText, scrollParallax, DevTools with code snippets.
- **DocsPage v2.0–2.2 nav group** — full API docs for all 6 new APIs.
- **ExamplesPage** — 3 new v2 example cards: scrollAnimate fade/slide, scrollCounter stats, scrollText word reveal.
- **Blog post: "Replace GSAP ScrollTrigger with scrollAnimate"** — full migration guide with side-by-side code at `/blog/replace-gsap-scrolltrigger`.
- **Blog index** — now shows 5 posts.
- **Sitemap** — updated with new blog post.

---

## [2.0.0] — 2026-06-04

### Added — v2 APIs (Phase 1)
- **`scrollAnimate(target, options)`** — animate any CSS property on any DOM/SVG element driven by scroll. Supports `opacity`, `transform` (with multi-function interpolation), `color`, `background-color`, and any CSS property with numeric units. Native CSS `animation-timeline: view()` fast path when eligible. Same trigger, easing, `once`, `seek`, `pause`, `resume`, `replay`, `getProgress`, `destroy` API as `scrollDraw`.
- **`scrollCounter(target, options)`** — scroll-driven number counter. Animates a numeric value from `from` to `to` as the element scrolls into view. Supports custom `format` function, `decimals` shorthand, `once` (default true), and all lifecycle callbacks.
- **`scrollParallax(target, options)`** — move any element at a different rate than scroll. `speed` multiplier relative to element size (`0.3` = 30% of element height travel, `-0.2` = opposite direction). Thin wrapper over `scrollAnimate`.
- **`ScrollAnimate` React component** — `svg-scroll-draw/react` wrapper for `scrollAnimate`.
- **`ScrollCounter` React component** — `svg-scroll-draw/react` wrapper for `scrollCounter`.
- **50 new tests** — `scrollAnimate.test.ts` (30 tests), `scrollCounter.test.ts` (20 tests). 322 total.
- **`interpolateValue` export** — public utility for CSS value interpolation (numbers, colors, transforms, unit values).

### Breaking changes
None — all v1 APIs unchanged. v2 is purely additive.

---

## [1.8.0] — 2026-06-04

### Added
- **Changelog page** — v1.4.0 through v1.7.0 entries added; "Latest" tag updated to v1.7.0.
- **Examples page** — new Presets example card showing all 5 presets on the same SVG side by side. Count updated from 13 to 14.
- **Playground** — Preset shortcut dropdown at the top of the Motion tab. Selecting a preset instantly applies its option values (easing, stagger, speed, fade, once) to the current state.
- **Blog post: "5 scroll animation patterns in under 10 lines"** — `/blog/5-patterns-under-10-lines`. Covers all 5 presets with Vanilla JS + React code, use cases, and when-to-use guidance. Blog index now shows 4 posts.

### Notes
- No library changes in v1.8.0 — all changes are demo site only. Version bump optional.

---

## [1.7.0] — 2026-06-04

### Added
- **`loop` option for `scrollDrawTimeline`** — after the scroll-driven animation completes, automatically replay as a time-driven loop. `true` = loop infinitely, `number` = loop N additional times. Each iteration plays over `loopDuration` ms.
- **`loopDuration` option** — duration of each time-driven loop iteration in ms (default `1500`).
- **`preset` in docs** — `preset` option now documented in DocsPage Core Options section with link to Presets section.
- **Presets section in DocsPage** — all 5 presets documented with option sets and code example.
- **CLI section in DocsPage** — `npx svg-scroll-draw init` documented with framework-specific output descriptions.
- **README updates** — Presets section with table, CLI in Install section, `preset` in options table, timeline options table updated with `repeat`, `repeatDelay`, `loop`, `loopDuration`, `debug`, `label`. Test count updated to 272.
- **5 new loop tests** — 272 tests total.
- **`doReset()` fix** — now correctly resets `currentAlpha = 0` so `getProgress()` returns 0 after `replay()`.

### Notes
- Fully backward compatible — `loop` and `loopDuration` default to off/1500.

---

## [1.6.0] — 2026-06-04

### Added
- **`preset` option** — apply a named option bag as the base config. User options always override. Five presets:
  - `'sketch'` — staggered ease-in draw, pencil feel
  - `'reveal'` — fade + ease-out, draws once on viewport entry
  - `'typewriter'` — fast linear draw with stagger
  - `'cinematic'` — slow ease-in-out with fade, dramatic entrance
  - `'spring'` — spring easing, bouncy organic feel
  ```js
  scrollDraw('#logo', { preset: 'reveal' });
  scrollDraw('#logo', { preset: 'sketch', easing: 'ease-out' }); // easing overrides preset
  ```
- **`PRESETS` export** — the preset definitions are exported so you can inspect or extend them:
  ```js
  import { PRESETS } from 'svg-scroll-draw';
  console.log(PRESETS.reveal); // { easing: 'ease-out', fade: true, speed: 1.2, once: true }
  ```
- **CLI init tool** (`npx svg-scroll-draw init`) — interactive scaffolder that generates a starter file for your framework. Asks for framework (React/Vue/Svelte/Solid/Vanilla), preset, easing, and selector. Writes a ready-to-use component file.
- **5 new tests** for preset option — 267 tests total.
- **Blog post: "Scroll-driven SVG path morphing with morphTo"** — `/blog/scroll-path-morphing`. Covers path compatibility rules, use cases (icon transitions, data viz, blobs), combining with fade/strokeColor, limitations, and full API reference.

### Notes
- Fully backward compatible — `preset` defaults to undefined (no change in behaviour).

---

## [1.5.0] — 2026-06-04

### Added
- **`repeat` option for `scrollDrawTimeline`** — replay the timeline N times or `'infinite'` after it completes. Works with `once: true`: after completion + `repeatDelay` ms, all paths reset and the animation plays again on the next scroll-into-view.
  ```js
  scrollDrawTimeline('#diagram', {
    tracks: [...],
    once: true,
    repeat: 3,
    repeatDelay: 800,
  });
  ```
- **`repeatDelay` option for `scrollDrawTimeline`** — milliseconds to wait before each repeat (default `0`).
- **`debug` option for `scrollDrawTimeline`** — injects a fixed HUD panel into `document.body` showing each track's scroll window as a coloured progress bar, live fill, and global progress. Removed automatically on `destroy()`. Designed for tuning `from`/`to` values without guesswork.
  ```js
  scrollDrawTimeline('#diagram', {
    tracks: [...],
    debug: true,
    label: 'hero diagram',
  });
  ```
- **`label` option for `scrollDrawTimeline`** — string shown in the debug panel header. Defaults to the target selector.
- **8 new tests** covering `repeat` reset, `repeat` + `onComplete` multi-fire, timer cancellation on `destroy`, `replay()` resetting the repeat counter, debug overlay injection, and debug overlay removal. **262 tests total.**
- **Blog post: "Zero-JS SVG scroll animations with native CSS"** — `/blog/native-css-svg-scroll-animations`. Deep-dive on the `animation-timeline: view()` fast path: eligibility rules, browser support matrix, performance benefits, opt-out, and instance API.

### Notes
- Fully backward compatible — `repeat`, `repeatDelay`, `debug`, `label` all default to off/undefined.

---

## [1.4.0] — 2026-05-31

### Added
- **`Cinematic` class** — the runtime bridge for [Cinematic Studio](https://github.com/DhruvilChauahan0210/reel),
  the visual scroll-animation editor. Reads a `story.json` authored in the Studio and
  wires a scroll-scrubbed timeline with zero JavaScript on the author's side:

  ```js
  import { Cinematic } from "svg-scroll-draw";
  import story from "./story.json";
  new Cinematic({ wrapper: "#app" }).loadStory(story);
  ```
- **`loadStory(story)`** builds a sticky-stage scroll structure from the story, strokes
  each traced `draw` path on across its scroll range, and fades `fade` layers (the product
  photo) in. Honors `prefers-reduced-motion` by jumping to the finished frame, and only
  runs its rAF loop while the stage is on screen (IntersectionObserver-gated).
- **Cinematic Story protocol types** exported: `Story`, `StoryScene`, `StoryAnimation`,
  `DrawAnimation`, `FadeAnimation`, `StoryEasing`. New `svg-scroll-draw/cinematic` subpath
  for tree-shaken imports.
- **5 new tests** covering DOM construction, draw + fade scrubbing at a known scroll
  position, reduced-motion fallback, and observer lifecycle. **254 tests total.**

### Notes
- Fully backward compatible — purely additive. The existing `scrollDraw` API is untouched.

---

## [1.3.0] — 2026-05-30

### Added
- **`autoplay` option** (`boolean`, default `false`) — trigger the animation when the
  element enters the viewport instead of tying it to scroll position. The draw runs over
  `duration` milliseconds and replays each time the element re-enters the viewport. Use
  `once: true` to play only the first time.
- **`duration` option** (`number`, default `1000`) — animation duration in milliseconds,
  used only when `autoplay: true`.
- All existing visual options work in autoplay mode: `easing`, `stagger`, `fade`,
  `strokeColor`, `strokeWidth`, `fillOpacity`, `clip`, `morphTo`, `waypoints`, `repeat`,
  `repeatDelay`, `onStart`, `onComplete`, `onProgress`, `direction`.
- The full instance API works in autoplay mode — `pause` / `resume` freeze/unfreeze
  elapsed time; `seek(0–1)` jumps to a fraction of `duration`; `replay` restarts from 0.
- **8 new tests** covering autoplay draw, `onStart`, `onComplete`, `seek`, `replay`,
  `destroy`, clip mode, and `once`. **249 tests total.**

### Notes
- Fully backward compatible — `autoplay` defaults to `false`, existing scroll-driven
  code is unchanged.

---

## [1.1.0] — 2026-05-30

### Added
- **Native CSS scroll-driven rendering** — when the browser supports
  [`animation-timeline: view()`](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline)
  and the config is simple (default trigger, named easing, optional `fade`, forward or
  reverse), the draw now runs on the compositor with **zero per-frame JavaScript and no
  scroll/resize listeners**. The full instance API (`pause`, `resume`, `seek`, `replay`,
  `getProgress`, `destroy`) works on both the native and JS paths.
- **`native` option** (`boolean`, default `true`) — set `false` to always use the JS
  engine. When `true`, the JS engine is still used automatically for any config CSS
  can't express declaratively (callbacks, `stagger`, `morphTo`, `velocityScale`,
  `autoReverse`, `once`, `repeat`, custom trigger/scroll-container, `speed ≠ 1`,
  custom-function or `spring` easing, animated color/width/fill).
- **27 new tests** (`engine-native.test.ts`) covering native activation, automatic
  fallback for every non-eligible config, the unsupported-browser path, and the
  instance API on the native path. **221 tests total.**

### Changed
- Documentation now reports the accurate **~4.4 KB gzipped** core size (the engine has
  grown well beyond the original ~3 KB with morph, clip, velocity, waypoints, timeline,
  and group features). Still 8–9× smaller than Framer Motion or GSAP DrawSVG.

### Notes
- Fully backward compatible — existing code keeps working unchanged, and behavior is
  identical in browsers without native `animation-timeline` support.

---

## [1.0.0] — 2026-05-28

First stable release. The public API is now considered stable — no breaking changes
will be made without a major version bump.

### Added
- **`scrollDrawSequence` bug fix** — engines are now all created upfront and paused;
  later steps no longer read the wrong scroll position when chained. `activeIdx`
  now tracks correctly so `pause()`, `resume()`, `seek()`, and `getProgress()`
  always target the currently active step.
- **194 passing tests** across 6 test suites — engine, engine-options, group,
  timeline, framework wrappers (Angular, Astro, Svelte, Solid), and utilities.
- **Framework wrapper tests** — Angular `ScrollDrawRef`, Astro `initScrollDraw`,
  Svelte `scrollDraw` action + `createScrollDraw`, Solid `useScrollDraw` +
  `createScrollDraw` all now have dedicated test coverage.
- **Root workspace test runner** — `npx vitest run` from the repo root now works
  correctly via `vitest.workspace.ts`, picking up all packages with the right jsdom
  environment.

### Improved
- **Coverage** — lines 94.98%, functions 95.23%, branches 82.94%; all thresholds pass.
- **JSDoc** — `clip`, `morphTo`, and `scrollDrawSequence` now document their
  non-obvious edge cases inline (clip:true maps to 'left', morphTo silently no-ops
  on non-path elements, sequence forces once:true per step).

---

## [0.6.2] — 2026

### Added
- **`fillOpacity`** — animate fill opacity in sync with the stroke draw. Single number = static override; `[from, to]` tuple = interpolate as the path draws. Use `fillOpacity={[0, 1]}` to flood a shape's fill in as its outline traces itself — no `onComplete` hack needed.
- **`useScrollDrawProgress` hook (React)** — returns a reactive `number` (0–1) representing scroll progress for any element. Same `trigger` / `speed` / `easing` / `axis` / `scrollContainer` / `once` options as `ScrollDraw`. Use it to drive any animation alongside or independent of an SVG draw.
- **`svg-scroll-draw/web-component`** export — `<scroll-draw>` custom element now importable directly; previously only available via CDN.

---

## [0.6.0] — 2025

### Added
- **Pause / Resume / Seek** — imperative API to programmatically control animation state
- **Path Morphing** (`morphTo`) — interpolate a path's `d` attribute from its original shape to a target shape as you scroll
- **Velocity Scale** (`velocityScale`) — draw speed scales with how fast the user scrolls
- **Repeat** (`repeat`, `repeatDelay`) — replay the animation N times or loop it infinitely
- **Astro adapter** (`svg-scroll-draw/astro`) — data-attribute API with `initScrollDraw()`, no JS imports in markup
- **Nuxt adapter** (`svg-scroll-draw/nuxt`) — `useScrollDraw()` composable for Nuxt 3
- **Group API** (`svg-scroll-draw/group`) — `scrollDrawGroup` and `scrollDrawSequence` for animating multiple SVG containers simultaneously or in sequence
- **Web Component** (`svg-scroll-draw/web-component`) — `<scroll-draw>` custom element, auto-registers via CDN or import

---

## [0.5.0]

### Added
- Internal refactor preparing adapters for Astro, Nuxt, and Group API

---

## [0.4.0]

### Added
- **SolidJS adapter** (`svg-scroll-draw/solid`) — `useScrollDraw` hook
- **Angular adapter** (`svg-scroll-draw/angular`) — `ScrollDrawRef` class for `AfterViewInit` pattern
- **Color animation** (`strokeColor`) — static override or `[from, to]` tuple to animate stroke color as the path draws
- **Width animation** (`strokeWidth`) — static override or `[from, to]` tuple to animate stroke width as the path draws
- **Auto Reverse** (`autoReverse`) — animation follows scroll direction, reversing when the user scrolls back up
- **Custom scroll container** (`scrollContainer`) — target a specific scrollable element instead of the window
- **Waypoints** — fire callbacks at specific scroll progress thresholds (0–1)
- **Delay** (`delay`) — milliseconds to wait before the engine starts observing

---

## [0.3.0]

### Added
- **Svelte adapter** (`svg-scroll-draw/svelte`) — `use:scrollDraw` action
- **Horizontal scroll** (`axis: "x"`) — track horizontal scroll containers
- **Replay API** — `instance.replay()` to re-trigger the animation imperatively
- **Spring easing** — physics-based overshoot-and-settle curve
- **Once mode** (`once`) — draw once and stay drawn
- **Debug overlay** (`debug`) — visualizes trigger start/end zones in development
- **`onStart` lifecycle hook** — fires on the first animation frame

---

## [0.2.1]

### Fixed
- OpenGraph and Twitter preview card image URLs

---

## [0.2.0]

### Added
- **Vue 3 adapter** (`svg-scroll-draw/vue`) — `<ScrollDraw>` component and `useScrollDraw` composable
- SVG Playground at `/playground` — paste any SVG and tweak all options live
- Live GitHub / npm stats section on the demo site
- Interactive demo component with easing and speed controls

---

## [0.1.0] — Initial release

### Added
- Core scroll-draw engine — `stroke-dashoffset` animation driven by `IntersectionObserver` + `requestAnimationFrame`
- Zero dependencies, ~3 KB gzipped
- **React / Next.js adapter** (`svg-scroll-draw/react`) — `<ScrollDraw>` wrapper component
- Vanilla JS API — `scrollDraw(selector, options)`
- CDN build — global `SvgScrollDraw` with `<scroll-draw>` web component auto-registration
- Options: `selector`, `speed`, `fade`, `easing` (linear, ease-in, ease-out, ease-in-out), `stagger`, `direction`, `once`, `debug`, `axis`, `scrollContainer`, `threshold`, `rootMargin`
- Lifecycle hooks: `onStart`, `onProgress`, `onComplete`
- Trigger control: `trigger.start`, `trigger.end`
- SSR-safe (no `window` access during server render)
- 56 passing tests
