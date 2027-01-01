# Next Session Plan — svg-scroll-draw

> Updated: 2026-12-23 (Windows laptop, day) — **the homepage's journey can go by train, and every way of travelling has an opening of its own** (branch `feat/journey-by-train`, after PR #47; the owner asked for its pull request and for the merge): the page opens with the SUV waiting on the bridge, "Change car" sits in the bar at the foot of the first screen, the plane starts on a runway (the laps under the bridge and the wind tunnel tried after them are gone: the owner did not like either), and the fifth choice is an express train with a station hall, nine stops and a driver's cab. The section below has the map of the code and the owner's rules. Before that, 2026-12-23 (night) — **the homepage is one drawn journey, driven or flown** (merged in PR #47): a hero that is a bridge of straight lines, a showroom, every chapter of the page a surface in the world it goes through, and a film of its own for the plane; the library is untouched. Both live sites are still paused by Vercel's transfer limit (HTTP 402 since 2026-12-21), so it is seen live only when Vercel lifts that. Next: record the README's hero loop again once it is live; look at it in Firefox, in real Safari and on a real phone. Before that, 2026-12-19 (Windows laptop, after midnight) — **svg-scroll-draw-icons 0.4.0** (merged in PR #45, on npm): 105 morph pairs, up from 20, in six groups, most from `auto: true` rules in `data/morphs.mjs`; strokes that appear draw themselves in (a check from its short arm); old Lucide names work as `morphTo`; `/morphing-icons` lists every pair with what it is for, `/icons` groups them, icon pages send only their own pairs. Next: chains of three (sun → moon → monitor), per-pair data for busy icons such as Check. Before that, 2026-12-18 (Windows laptop, night) — **svg-scroll-draw-icons 0.3.0 prepared on branch `claude/icons-0-3-0-16544a`** (committed, not pushed, no tag): Solid (`/solid`, `/solid/morph`, lucide-solid's names), Angular (`/angular`, `/angular/morph`: @lucide/angular's standalone components and lucide-angular's `LucideAngularModule.pick()`), and a script-tag build (`dist/cdn/draw-icons.global.js`, the package's `unpkg`/`jsdelivr` target). Owner: review, merge, then `git tag icons-v0.3.0 <sha> && git push origin icons-v0.3.0`. Before that, 2026-12-18 (Windows laptop, evening) — **2.34.0 prepared in PR #39** (`svg-scroll-draw/annotate`, a rough-notation drop-in that draws on scroll, 3.7 KB; `/docs#annotate`, `/vs-rough-notation`): version, CHANGELOG `[2.34.0]`, the site's /changelog and `SELF.version` are set; the owner tags `v2.34.0` on the merge commit and release.yml publishes. Icons 0.2.0 merged in PR #38; its first release run stopped at the release-notes step (awk in the CI image found no section), fixed in PR #40 by `scripts/release-notes.mjs`, then `icons-v0.2.0` moves to that merge. Before that, 2026-12-18 (Windows laptop, later) — **svg-scroll-draw-icons 0.2.0 prepared on branch `claude/icons-0-2-0-f85941`** (committed, not pushed): 20 morph pairs (`<Menu morphTo="x" active={open} />` from `/react/morph`, also `/vue/morph`, `/svelte/morph`, `createIcon` from `/morph`, `<draw-icon morph-to>`; correspondence in `packages/icons/data/morphs.mjs`, matched at build time on the library's morph geometry), the default trigger is now `view` (breaking), and `.github/workflows/release-icons.yml` releases `icons-v*` tags from CI with provenance (`release.yml` unchanged). `/icons` opens with the pairs; the 32 pair icons' pages show theirs. Owner, in this order: review and merge; on npmjs.com, svg-scroll-draw-icons → Settings → Trusted Publisher → GitHub Actions: organization or user `DhruvilChauahan0210`, repository `ink-scroll`, workflow filename `release-icons.yml`, environment empty; optionally run the workflow by hand (a dry run); then `git tag icons-v0.2.0 <sha> && git push origin icons-v0.2.0`. Next: more pairs, an animated-SVG export of a pair, the plotted style, Solid and Angular entries. Before that, 2026-12-18 (Windows laptop) — **svg-scroll-draw-icons 0.1.0 is on npm**: PR #34 merged the package, CI for it, `/icons` and the 2,199 per-icon pages; the owner published 0.1.0 by hand from this laptop (no provenance), and the `/icons` "Not on npm yet" note is gone. Next: add the package as a trusted publisher on npmjs.com and give `release.yml` a tag path for it; settle the default trigger (`scroll` or `view`) before 0.2.0; morph pairs, the plotted style, Solid and Angular entries. Before that, 2026-12-17 (Windows laptop) — **Icons v1 built on branch `feat/icons`** (worktree `.claude/worktrees/icons`, uncommitted until the owner approves): `packages/icons`, working name `svg-scroll-draw-icons`, Lucide-compatible icons that draw themselves (all 2,199, lucide-react's names and props, React/Vue/Svelte/vanilla/`<draw-icon>`, six triggers). Next: the owner picks the package name (`npm run rename -- <name>` in `packages/icons`), approves the commit; the `/icons` gallery is built on the same branch (it shows "Not on npm yet" until `ON_NPM` is flipped in `apps/demo/src/app/icons/page.tsx`); `/icons/[name]` (one page per icon, top 200 prebuilt) is built too; next, morph pairs, the plotted style, CI wiring (`npm run test:icons` needs the library built first). Before that, 2026-12-14 (Windows laptop) — **2.33.0 prepared on branch `release/2.33.0`** (PR open; the owner tags `v2.33.0` on the merge): `svg-scroll-draw/hatch` (`hatchFill`, `hatchLines`, 6.9 KB: plotter hatching, cross-hatching and contour fills inside any closed shape, drawn on scroll) and `scrollWrite` v2 (several lines, four opt-in faces as separate imports, a pen tip; default `write` entry 7.4 KB, was 7.0). Each was built in its own worktree session and merged (only CHANGELOG conflicted). Counts: 1179 unit tests in 52 suites, 384 browser tests per engine, 188 mutations. In scrollfx (separate repo, not yet merged): `ink-morph` (scrollMorph) built and checked; `ink-route` (scrollFollow) built, its full `npm run check` still has to pass on an idle machine; both edited `scripts/check.mjs` and `check-frameworks.mjs`, so expect a conflict. scrollfx PR #1 (blocks on components + ink-annotation) is merged and live; its CI timeouts are 20 min a step, 45 for the job, and `check` is required on its `main` with auto-merge allowed. Before that, 2026-11-27 — **2.32.0 prepared on branch `release/2.32.0`** (PR open; the owner tags `v2.32.0` on the merge): `svg-scroll-draw/follow` (`scrollFollow(el, path, { rotate, draw, anchor, start, end })`, 4.0 KB: an element along a path on scroll, mapped through `getScreenCTM` so it stays on a scaled `<svg>`; JS only) and `svg-scroll-draw/morph` (`scrollMorph(el, { to })`, `interpolatePaths()`, `shapeToPath()`, 7.0 KB: any shape into any other, outlines matched by length, winding and start, holes grown from a point; `morphTo` unchanged). Each was built in its own worktree session, then merged into the release branch (conflicts in the shared lists, both kept). The main entry is unchanged to the byte. Counts: 1127 unit tests in 51 suites, 374 browser tests per engine, 180 mutations. Same day in scrollfx: five blocks rebuilt on components (hatch-highlight, stats, pricing, logos, plotted-chart) and the `ink-annotation` component (handwritten margin notes via `scrollWrite`), one PR. Next (agreed 2026-11-26: grow the library and scrollfx together, SVG and scroll): `scrollWrite` v2, `svg-scroll-draw/hatch` plotter fills, a calligraphic pen, text on a path; scrollfx route map, morphing icon, hatched illustration and new blocks. X: the owner keeps posting by hand (`reports/x-reach-2026-11-26.md`); no CodePen/Reddit/HN for now. Before that, 2026-11-21 — **2.31.0 released**: merged in PR #26 (rebase, `main` at 2758e89), tagged `v2.31.0`, on npm as `latest` with provenance; `/docs#write` checked on the live site (each line writes stroke by stroke between its top at 85% and 35% of the screen). CI on `main` had been red since 16 Nov and is green again (Nuxt check vs 2.28.0's server HTML; Vue and Svelte post metadata over the SEO limits). `main` now requires the five CI checks (admins exempt) and the repository allows auto-merge, so a PR can merge itself when green. The site header showed v2.27.3 since 2.28.0; PR #28 sets 2.31.0 and check-competitors now fails on drift. The owner commits, pushes and merges from this laptop only when they say so. What 2.31.0 is: `svg-scroll-draw/write`, `scrollWrite('#signature')` writes the element's text in a Hershey single-stroke font (script, roman, italic) as the page scrolls, one stroke after another at one pen speed, with pen lifts between letters and at spaces; `writePaths()` is the layout alone, for the server. 7.0 KB, its own entry (fonts 2.9 KB); its own frame loop, since `scrollDrawTimeline` made it 9.8. The new entry splits shared chunks a little: frames, angular and nuxt grow 12–15 bytes and round up 0.1 KB (4.5, 14.9, 16.1), the main entry 3 bytes. Docs: both READMEs, `/docs#write` with a live demo, both changelogs. Checked on this laptop: unit tests and `e2e/write.spec.ts` in Chromium and WebKit; Firefox does not start here (Playwright's Firefox needs the Microsoft Visual C++ runtime: "side-by-side configuration is incorrect"). **This laptop (Windows) breaks four checks that pass on the Mac:** git checks files out with CRLF (`core.autocrlf=true`), so 59 multi-line mutation anchors no longer match; `directives.test.ts` compares `/` paths with Windows `` ones and fails; `check:claims` and `mutation-check.mjs` call `npx` through `execFileSync` without a shell, which Windows cannot find (`npx.cmd`). Next: the owner approves the X posts for 23–29 Nov (`reports/x-week2-plan.md`; a scrollWrite clip fits) and the AxialisSoftware reply; this laptop's setup (Node 24, the VC++ runtime, a line-endings decision; a small PR could fix `directives.test.ts` and the `npx` calls for Windows); the generator could build on `writePaths`, more than one line, framework components; the native-path first-frame flash (no repro yet). Before that, 2026-11-19 — **2.30.0, tagged and on npm (`latest`)**: `svg-scroll-draw/subpaths` (`splitSubpaths(target)` returns the target, so `scrollDraw(splitSubpaths('#logo'), { stagger: 1 })` draws a path's subpaths one after another; `joinSubpaths(target)` restores; 0.8 KB, every other entry at its 2.29.0 size), and waypoints fire in order on a jump. The site changelog page now covers 2.28.0–2.30.0. The plan item "move scrollDraw's JS engine, scrollCounter, scrollText, scrollVideo and useScrollDrawProgress to the trigger-window gate" was stale: it shipped in 2.23.5; `e2e/jump-past.spec.ts` now checks a jump against a slow scroll. The homepage gauge now reads against the main entry's CI budget, 12.0 KB (cd2c3b8). The GSAP benchmark re-run is paused by the owner (2026-11-17); the page keeps its 2.27.3 numbers. Before that, 2026-11-16 (evening) — **2.29.0:** `progressVar` on every API, scrollReveal off by default (60-card reveal 76 → 41 ms main thread); tag after `main`. **2.28.0** is tagged; its Vercel deploy failed on an OOM during `npm install` (the `prepare` hook's full tsup build), fixed in 4a696cf by skipping that build on Vercel. Next: rerun the GSAP benchmark on 2.29.0 overnight with no-flash.css in the setups. Before that, 2026-11-16 (later) — **2.28.0: `svg-scroll-draw/no-flash.css`** fixes the benchmark's flash finding (tag after `main`). **Card reveals:** the per-frame `--scroll-draw-progress` write recalculates each card's whole subtree; without it a 60-card reveal drops from 65.6 to 31.0 ms main thread (style 43 → 9) at 4× CPU. The variable is inherited by user CSS, so the fix needs a decision (register it typed, or an opt-out). Before that, 2026-11-16 — **GSAP benchmark published** at `/benchmarks/gsap-vs-svg-scroll-draw` (full run 2026-11-15 20:02 → 2026-11-16 05:44 IST, 160 cells, run notes in `src/data/bench-gsap-notes.ts`). Findings to act on: card reveals (C1/C2) cost more main-thread time than GSAP in Chromium; svg-scroll-draw shows the finished state before the first correct frame on load in every run (GSAP never). **Svelte and Vue posts published.** X: 14 posts scheduled Mon–Fri (`reports/x-posts.md`, plan in `reports/x-week-plan.md`). Before that, 2026-11-15 (evening) — **GSAP benchmark running now** (started 20:02 IST from `../ink-scroll-bench`, branch feat/gsap-bench at 2.27.3, parity 18/18; log `/tmp/bench-run.log`): about 14 min a round, 22 rounds a browser, three browsers, so about 15 h in all. When it ends: `node scripts/check-bench.mjs`, read the medians and CIs, then publish the page. **Branch `site/svelte-guide`**: post `/blog/svelte-scroll-animation-components` (install Svelte blocks with shadcn-svelte; `{#if}` before `use:scrollDraw` for generated paths; Svelte 5 trims leading space; registry targets inside the alias folder). Same branch: post `/blog/vue-scroll-animation-components` (draft, dated 2026-11-16): mount its listings in the Vite test app (vue-tsc, Chromium: v-if timing, :ref null) before publishing. Needs `verify` and `vercel-build` after the benchmark (held so the numbers stay clean), then fast-forward `main`. scrollfx branch `feat/team-newsletter`: team-plotted (fingerprints) and newsletter-plotted (starburst) in React, Vue and Svelte; still needs registry builds, check / check:vue / check:svelte, README images and gallery. scrollfx is verified in Search Console (sitemap submitted). Before that, **Internal links (branch `feat/internal-links`)**: Google refused manual indexing three days running (Quota Exceeded on the first request), so discovery rests on links. Crawling the build showed the tools, frameworks and comparisons are linked from every page (the menu); the blog's 29 posts were the weak pages (4–9 links, almost none from strong pages). Tool pages now list their posts; the React page links its React posts. The GSAP benchmark did not run overnight (the Mac slept through `sleep`); the job was stopped. Run it with the Mac kept awake. Directory PRs open: shadcn-ui/ui#12717 (@scrollfx), #12718 (@svg-scroll-draw), awesome-shadcn-ui#766. Before that, 2026-11-14 — **scrollfx is live at https://scrollfx-ui.vercel.app** (Vercel project `scrollfx`, Git-connected; not scrollfx.vercel.app, which is someone else's) and linked from `/blocks` and the React page (branch `feat/scrollfx-link`). 2.27.3 is tagged and on npm (`latest`). Owner: the scrollfx GitHub About box (description and website). Before that, **2.27.3 on branch `fix/text-wrap-indent`**: `scrollText` kept spaces in `white-space: pre` spans, so every wrapped line after the first began one space in (words and chars modes); spaces are plain whitespace marked `data-gap` now, with a browser test that every wrapped line starts flush and mutation `text/wrap-indent`. Both READMEs describe scrollfx as the plotter folio (scrollfx 2ff938c: six generative sections, owner still imports it on Vercel). After 2.27.3 reaches `main`: tag it (command in the PR). Before that, **branch `test/react-samples`** (from 2.27.2, site only, merged with 2.27.3): the samples script also reads every file-labelled sample in the site's pages (TypeScript parser over `<Code file>`/`<CodeBlock file>` and top-level listings) and runs React; 8 more broken samples fixed (four docs-page Vue SFCs with markup after `</template>`, three docs-page Angular components without `@angular/core` imports plus an `<svg>...</svg>` placeholder, the Vue post's FeatureGrid without `cards`, the AOS post's FeaturesSection without `features`). 2.27.2 is tagged and on npm (`latest`). Before that, 2.27.2: Running all 36 framework samples in their frameworks (`apps/demo/scripts/test-framework-samples.mjs`, weekly in `.github/workflows/examples.yml` with every starter's install and build) found 8 broken samples (scrollAnimate `from`, `createScrollDraw` destructured as an array, an Angular fragment, a three-root Nuxt page), and that the library's dev warnings were off in every Vite app (`typeof process` guard; `core/env` now reads `process.env.NODE_ENV` as a literal in a try). `scrollAnimate` without `props` warns instead of throwing. 2.27.1 is tagged and on npm; its PR (#16) had its browser job cancelled at the 30-minute limit in the site-checks step (rerun started). After 2.27.2 reaches `main`: `git tag v2.27.2 <sha> && git push origin v2.27.2`. Before that, 2.27.1. Starters for Vue, Nuxt, SvelteKit and Solid in `examples/` (StackBlitz links on the framework pages and both READMEs; built from npm 2.27.0 and checked in Chromium by hand). Writing them turned up a real bug: every Vue example, and the Vue file `npx svg-scroll-draw init` writes, bound a composable's ref with `:ref="name"`, which is null in `<script setup>`, so nothing ever started; all fixed to `ref="name"` and banned in `check:claims`. After 2.27.1 reaches `main`: `git tag v2.27.1 <sha> && git push origin v2.27.1`. Before that, 2.27.0: a Nuxt module. `modules: ['svg-scroll-draw/nuxt']` auto-imports the six components and six composables from `svg-scroll-draw/vue` (src/nuxt/module.ts: a plain function module through Nuxt's `components:extend` and `imports:extend` hooks, so still no dependencies); options `prefix`, `components`, `composables`. Checked by hand in Nuxt 4.6.4 and 3.21.11 apps (server HTML, three engines, the prefix), and in CI since 2026-11-14: job `nuxt` runs `scripts/nuxt-module-check.mjs` for Nuxt ^4 and ^3. 2.27.0 is tagged and on npm (`latest`), and `main` is at it. The nuxt.com/modules PR (nuxt/modules#1744) was closed by their bot as automated: they need PR text written by a person, so the owner reopens it in their own words. The Nuxt landing page, guide and docs lead with the module, and the guide's stale ScrollCounter and plugin claims are fixed. 2.26.1 and 2.26.2 are tagged and on npm (`latest` 2.26.2), and `main` is at 2.26.2. The GSAP benchmark's full run is scheduled for 01:00 IST 2026-11-15 from `../ink-scroll-bench` (branch feat/gsap-bench rebased on 2.26.2, smoke passing; results in `apps/demo/src/data/bench-gsap.json`, log `/tmp/bench-night.log`): review the numbers before publishing the page. Search Console (snapshot `reports/search-console-2026-11-13.md`): 21 pages indexed, 44 not; the sitemap was resubmitted 2026-11-14. List PRs open: awesome-shadcn-ui#762, awesome-web-components#166, awesome-ui-component-library#80, awesome-react-components#696 (+8 from 2026-11-11). Next: request indexing (~2 a day, queue in `reports/indexing-queue.md`); links (owner: directory submissions in `reports/link-submissions-2026-11-13.md`, a custom domain); shadcn directory listing (signed commits by the owner). Earlier history below. Before that, 2026-12-18 (Windows laptop, night) — **2.35.0** (merged in PR #44, tagged `v2.35.0`): `svg-scroll-draw/border` (4.4 KB: a line traced round any element's real border, drawn on scroll, on hover, or as a beam) and `svg-scroll-draw/scrollama` (3.1 KB: a scrollama 3.2.0 drop-in that draws SVG by steps; `/vs-scrollama`), each built in its own worktree session and merged here (conflicts only in the counts). Version, CHANGELOG `[2.35.0]`, the site's /changelog and `SELF.version` set; counts 1335 unit tests in 55 suites, 431 browser tests per engine, 215 mutations. The owner tags `v2.35.0` on the merge commit. Same evening: icons 0.3.0 (Solid, Angular, script tag) merged in PR #43 and tagged `icons-v0.3.0`, the SEO pages (PR #42) and scrollfx's features-annotated and navbar-morph blocks (scrollfx#3). Before that, 2026-12-18 (Windows laptop, evening) — **2.34.0 prepared in PR #39** (`svg-scroll-draw/annotate`, a rough-notation drop-in that draws on scroll, 3.7 KB; `/docs#annotate`, `/vs-rough-notation`): version, CHANGELOG `[2.34.0]`, the site's /changelog and `SELF.version` are set; the owner tags `v2.34.0` on the merge commit and release.yml publishes. Icons 0.2.0 merged in PR #38; its first release run stopped at the release-notes step (awk in the CI image found no section), fixed in PR #40 by `scripts/release-notes.mjs`, then `icons-v0.2.0` moves to that merge. Before that, 2026-12-18 (Windows laptop, later) — **svg-scroll-draw-icons 0.2.0 prepared on branch `claude/icons-0-2-0-f85941`** (committed, not pushed): 20 morph pairs (`<Menu morphTo="x" active={open} />` from `/react/morph`, also `/vue/morph`, `/svelte/morph`, `createIcon` from `/morph`, `<draw-icon morph-to>`; correspondence in `packages/icons/data/morphs.mjs`, matched at build time on the library's morph geometry), the default trigger is now `view` (breaking), and `.github/workflows/release-icons.yml` releases `icons-v*` tags from CI with provenance (`release.yml` unchanged). `/icons` opens with the pairs; the 32 pair icons' pages show theirs. Owner, in this order: review and merge; on npmjs.com, svg-scroll-draw-icons → Settings → Trusted Publisher → GitHub Actions: organization or user `DhruvilChauahan0210`, repository `ink-scroll`, workflow filename `release-icons.yml`, environment empty; optionally run the workflow by hand (a dry run); then `git tag icons-v0.2.0 <sha> && git push origin icons-v0.2.0`. Next: more pairs, an animated-SVG export of a pair, the plotted style, Solid and Angular entries. Before that, 2026-12-18 (Windows laptop) — **svg-scroll-draw-icons 0.1.0 is on npm**: PR #34 merged the package, CI for it, `/icons` and the 2,199 per-icon pages; the owner published 0.1.0 by hand from this laptop (no provenance), and the `/icons` "Not on npm yet" note is gone. Next: add the package as a trusted publisher on npmjs.com and give `release.yml` a tag path for it; settle the default trigger (`scroll` or `view`) before 0.2.0; morph pairs, the plotted style, Solid and Angular entries. Before that, 2026-12-17 (Windows laptop) — **Icons v1 built on branch `feat/icons`** (worktree `.claude/worktrees/icons`, uncommitted until the owner approves): `packages/icons`, working name `svg-scroll-draw-icons`, Lucide-compatible icons that draw themselves (all 2,199, lucide-react's names and props, React/Vue/Svelte/vanilla/`<draw-icon>`, six triggers). Next: the owner picks the package name (`npm run rename -- <name>` in `packages/icons`), approves the commit; the `/icons` gallery is built on the same branch (it shows "Not on npm yet" until `ON_NPM` is flipped in `apps/demo/src/app/icons/page.tsx`); `/icons/[name]` (one page per icon, top 200 prebuilt) is built too; next, morph pairs, the plotted style, CI wiring (`npm run test:icons` needs the library built first). Before that, 2026-12-14 (Windows laptop) — **2.33.0 prepared on branch `release/2.33.0`** (PR open; the owner tags `v2.33.0` on the merge): `svg-scroll-draw/hatch` (`hatchFill`, `hatchLines`, 6.9 KB: plotter hatching, cross-hatching and contour fills inside any closed shape, drawn on scroll) and `scrollWrite` v2 (several lines, four opt-in faces as separate imports, a pen tip; default `write` entry 7.4 KB, was 7.0). Each was built in its own worktree session and merged (only CHANGELOG conflicted). Counts: 1179 unit tests in 52 suites, 384 browser tests per engine, 188 mutations. In scrollfx (separate repo, not yet merged): `ink-morph` (scrollMorph) built and checked; `ink-route` (scrollFollow) built, its full `npm run check` still has to pass on an idle machine; both edited `scripts/check.mjs` and `check-frameworks.mjs`, so expect a conflict. scrollfx PR #1 (blocks on components + ink-annotation) is merged and live; its CI timeouts are 20 min a step, 45 for the job, and `check` is required on its `main` with auto-merge allowed. Before that, 2026-11-27 — **2.32.0 prepared on branch `release/2.32.0`** (PR open; the owner tags `v2.32.0` on the merge): `svg-scroll-draw/follow` (`scrollFollow(el, path, { rotate, draw, anchor, start, end })`, 4.0 KB: an element along a path on scroll, mapped through `getScreenCTM` so it stays on a scaled `<svg>`; JS only) and `svg-scroll-draw/morph` (`scrollMorph(el, { to })`, `interpolatePaths()`, `shapeToPath()`, 7.0 KB: any shape into any other, outlines matched by length, winding and start, holes grown from a point; `morphTo` unchanged). Each was built in its own worktree session, then merged into the release branch (conflicts in the shared lists, both kept). The main entry is unchanged to the byte. Counts: 1127 unit tests in 51 suites, 374 browser tests per engine, 180 mutations. Same day in scrollfx: five blocks rebuilt on components (hatch-highlight, stats, pricing, logos, plotted-chart) and the `ink-annotation` component (handwritten margin notes via `scrollWrite`), one PR. Next (agreed 2026-11-26: grow the library and scrollfx together, SVG and scroll): `scrollWrite` v2, `svg-scroll-draw/hatch` plotter fills, a calligraphic pen, text on a path; scrollfx route map, morphing icon, hatched illustration and new blocks. X: the owner keeps posting by hand (`reports/x-reach-2026-11-26.md`); no CodePen/Reddit/HN for now. Before that, 2026-11-21 — **2.31.0 released**: merged in PR #26 (rebase, `main` at 2758e89), tagged `v2.31.0`, on npm as `latest` with provenance; `/docs#write` checked on the live site (each line writes stroke by stroke between its top at 85% and 35% of the screen). CI on `main` had been red since 16 Nov and is green again (Nuxt check vs 2.28.0's server HTML; Vue and Svelte post metadata over the SEO limits). `main` now requires the five CI checks (admins exempt) and the repository allows auto-merge, so a PR can merge itself when green. The site header showed v2.27.3 since 2.28.0; PR #28 sets 2.31.0 and check-competitors now fails on drift. The owner commits, pushes and merges from this laptop only when they say so. What 2.31.0 is: `svg-scroll-draw/write`, `scrollWrite('#signature')` writes the element's text in a Hershey single-stroke font (script, roman, italic) as the page scrolls, one stroke after another at one pen speed, with pen lifts between letters and at spaces; `writePaths()` is the layout alone, for the server. 7.0 KB, its own entry (fonts 2.9 KB); its own frame loop, since `scrollDrawTimeline` made it 9.8. The new entry splits shared chunks a little: frames, angular and nuxt grow 12–15 bytes and round up 0.1 KB (4.5, 14.9, 16.1), the main entry 3 bytes. Docs: both READMEs, `/docs#write` with a live demo, both changelogs. Checked on this laptop: unit tests and `e2e/write.spec.ts` in Chromium and WebKit; Firefox does not start here (Playwright's Firefox needs the Microsoft Visual C++ runtime: "side-by-side configuration is incorrect"). **This laptop (Windows) breaks four checks that pass on the Mac:** git checks files out with CRLF (`core.autocrlf=true`), so 59 multi-line mutation anchors no longer match; `directives.test.ts` compares `/` paths with Windows `` ones and fails; `check:claims` and `mutation-check.mjs` call `npx` through `execFileSync` without a shell, which Windows cannot find (`npx.cmd`). Next: the owner approves the X posts for 23–29 Nov (`reports/x-week2-plan.md`; a scrollWrite clip fits) and the AxialisSoftware reply; this laptop's setup (Node 24, the VC++ runtime, a line-endings decision; a small PR could fix `directives.test.ts` and the `npx` calls for Windows); the generator could build on `writePaths`, more than one line, framework components; the native-path first-frame flash (no repro yet). Before that, 2026-11-19 — **2.30.0, tagged and on npm (`latest`)**: `svg-scroll-draw/subpaths` (`splitSubpaths(target)` returns the target, so `scrollDraw(splitSubpaths('#logo'), { stagger: 1 })` draws a path's subpaths one after another; `joinSubpaths(target)` restores; 0.8 KB, every other entry at its 2.29.0 size), and waypoints fire in order on a jump. The site changelog page now covers 2.28.0–2.30.0. The plan item "move scrollDraw's JS engine, scrollCounter, scrollText, scrollVideo and useScrollDrawProgress to the trigger-window gate" was stale: it shipped in 2.23.5; `e2e/jump-past.spec.ts` now checks a jump against a slow scroll. The homepage gauge now reads against the main entry's CI budget, 12.0 KB (cd2c3b8). The GSAP benchmark re-run is paused by the owner (2026-11-17); the page keeps its 2.27.3 numbers. Before that, 2026-11-16 (evening) — **2.29.0:** `progressVar` on every API, scrollReveal off by default (60-card reveal 76 → 41 ms main thread); tag after `main`. **2.28.0** is tagged; its Vercel deploy failed on an OOM during `npm install` (the `prepare` hook's full tsup build), fixed in 4a696cf by skipping that build on Vercel. Next: rerun the GSAP benchmark on 2.29.0 overnight with no-flash.css in the setups. Before that, 2026-11-16 (later) — **2.28.0: `svg-scroll-draw/no-flash.css`** fixes the benchmark's flash finding (tag after `main`). **Card reveals:** the per-frame `--scroll-draw-progress` write recalculates each card's whole subtree; without it a 60-card reveal drops from 65.6 to 31.0 ms main thread (style 43 → 9) at 4× CPU. The variable is inherited by user CSS, so the fix needs a decision (register it typed, or an opt-out). Before that, 2026-11-16 — **GSAP benchmark published** at `/benchmarks/gsap-vs-svg-scroll-draw` (full run 2026-11-15 20:02 → 2026-11-16 05:44 IST, 160 cells, run notes in `src/data/bench-gsap-notes.ts`). Findings to act on: card reveals (C1/C2) cost more main-thread time than GSAP in Chromium; svg-scroll-draw shows the finished state before the first correct frame on load in every run (GSAP never). **Svelte and Vue posts published.** X: 14 posts scheduled Mon–Fri (`reports/x-posts.md`, plan in `reports/x-week-plan.md`). Before that, 2026-11-15 (evening) — **GSAP benchmark running now** (started 20:02 IST from `../ink-scroll-bench`, branch feat/gsap-bench at 2.27.3, parity 18/18; log `/tmp/bench-run.log`): about 14 min a round, 22 rounds a browser, three browsers, so about 15 h in all. When it ends: `node scripts/check-bench.mjs`, read the medians and CIs, then publish the page. **Branch `site/svelte-guide`**: post `/blog/svelte-scroll-animation-components` (install Svelte blocks with shadcn-svelte; `{#if}` before `use:scrollDraw` for generated paths; Svelte 5 trims leading space; registry targets inside the alias folder). Same branch: post `/blog/vue-scroll-animation-components` (draft, dated 2026-11-16): mount its listings in the Vite test app (vue-tsc, Chromium: v-if timing, :ref null) before publishing. Needs `verify` and `vercel-build` after the benchmark (held so the numbers stay clean), then fast-forward `main`. scrollfx branch `feat/team-newsletter`: team-plotted (fingerprints) and newsletter-plotted (starburst) in React, Vue and Svelte; still needs registry builds, check / check:vue / check:svelte, README images and gallery. scrollfx is verified in Search Console (sitemap submitted). Before that, **Internal links (branch `feat/internal-links`)**: Google refused manual indexing three days running (Quota Exceeded on the first request), so discovery rests on links. Crawling the build showed the tools, frameworks and comparisons are linked from every page (the menu); the blog's 29 posts were the weak pages (4–9 links, almost none from strong pages). Tool pages now list their posts; the React page links its React posts. The GSAP benchmark did not run overnight (the Mac slept through `sleep`); the job was stopped. Run it with the Mac kept awake. Directory PRs open: shadcn-ui/ui#12717 (@scrollfx), #12718 (@svg-scroll-draw), awesome-shadcn-ui#766. Before that, 2026-11-14 — **scrollfx is live at https://scrollfx-ui.vercel.app** (Vercel project `scrollfx`, Git-connected; not scrollfx.vercel.app, which is someone else's) and linked from `/blocks` and the React page (branch `feat/scrollfx-link`). 2.27.3 is tagged and on npm (`latest`). Owner: the scrollfx GitHub About box (description and website). Before that, **2.27.3 on branch `fix/text-wrap-indent`**: `scrollText` kept spaces in `white-space: pre` spans, so every wrapped line after the first began one space in (words and chars modes); spaces are plain whitespace marked `data-gap` now, with a browser test that every wrapped line starts flush and mutation `text/wrap-indent`. Both READMEs describe scrollfx as the plotter folio (scrollfx 2ff938c: six generative sections, owner still imports it on Vercel). After 2.27.3 reaches `main`: tag it (command in the PR). Before that, **branch `test/react-samples`** (from 2.27.2, site only, merged with 2.27.3): the samples script also reads every file-labelled sample in the site's pages (TypeScript parser over `<Code file>`/`<CodeBlock file>` and top-level listings) and runs React; 8 more broken samples fixed (four docs-page Vue SFCs with markup after `</template>`, three docs-page Angular components without `@angular/core` imports plus an `<svg>...</svg>` placeholder, the Vue post's FeatureGrid without `cards`, the AOS post's FeaturesSection without `features`). 2.27.2 is tagged and on npm (`latest`). Before that, 2.27.2: Running all 36 framework samples in their frameworks (`apps/demo/scripts/test-framework-samples.mjs`, weekly in `.github/workflows/examples.yml` with every starter's install and build) found 8 broken samples (scrollAnimate `from`, `createScrollDraw` destructured as an array, an Angular fragment, a three-root Nuxt page), and that the library's dev warnings were off in every Vite app (`typeof process` guard; `core/env` now reads `process.env.NODE_ENV` as a literal in a try). `scrollAnimate` without `props` warns instead of throwing. 2.27.1 is tagged and on npm; its PR (#16) had its browser job cancelled at the 30-minute limit in the site-checks step (rerun started). After 2.27.2 reaches `main`: `git tag v2.27.2 <sha> && git push origin v2.27.2`. Before that, 2.27.1. Starters for Vue, Nuxt, SvelteKit and Solid in `examples/` (StackBlitz links on the framework pages and both READMEs; built from npm 2.27.0 and checked in Chromium by hand). Writing them turned up a real bug: every Vue example, and the Vue file `npx svg-scroll-draw init` writes, bound a composable's ref with `:ref="name"`, which is null in `<script setup>`, so nothing ever started; all fixed to `ref="name"` and banned in `check:claims`. After 2.27.1 reaches `main`: `git tag v2.27.1 <sha> && git push origin v2.27.1`. Before that, 2.27.0: a Nuxt module. `modules: ['svg-scroll-draw/nuxt']` auto-imports the six components and six composables from `svg-scroll-draw/vue` (src/nuxt/module.ts: a plain function module through Nuxt's `components:extend` and `imports:extend` hooks, so still no dependencies); options `prefix`, `components`, `composables`. Checked by hand in Nuxt 4.6.4 and 3.21.11 apps (server HTML, three engines, the prefix), and in CI since 2026-11-14: job `nuxt` runs `scripts/nuxt-module-check.mjs` for Nuxt ^4 and ^3. 2.27.0 is tagged and on npm (`latest`), and `main` is at it. The nuxt.com/modules PR (nuxt/modules#1744) was closed by their bot as automated: they need PR text written by a person, so the owner reopens it in their own words. The Nuxt landing page, guide and docs lead with the module, and the guide's stale ScrollCounter and plugin claims are fixed. 2.26.1 and 2.26.2 are tagged and on npm (`latest` 2.26.2), and `main` is at 2.26.2. The GSAP benchmark's full run is scheduled for 01:00 IST 2026-11-15 from `../ink-scroll-bench` (branch feat/gsap-bench rebased on 2.26.2, smoke passing; results in `apps/demo/src/data/bench-gsap.json`, log `/tmp/bench-night.log`): review the numbers before publishing the page. Search Console (snapshot `reports/search-console-2026-11-13.md`): 21 pages indexed, 44 not; the sitemap was resubmitted 2026-11-14. List PRs open: awesome-shadcn-ui#762, awesome-web-components#166, awesome-ui-component-library#80, awesome-react-components#696 (+8 from 2026-11-11). Next: request indexing (~2 a day, queue in `reports/indexing-queue.md`); links (owner: directory submissions in `reports/link-submissions-2026-11-13.md`, a custom domain); shadcn directory listing (signed commits by the owner). Earlier history below.

## 2.36.1, the links on npm (2026-12-29) — branch `release/2.36.1`

- 2.36.0 was published while the site's address was `svg-scroll-draw.pages.dev`, so its npm page kept 29 links and the homepage pointing at the backup copy. `main` had been right since 2026-12-26, but npm shows what the last version shipped: **after an address change, publish a version**.
- Release: merge, then tag `v2.36.1` on the merge commit.

## Five tool pages improved for search (2026-12-29) — branch `feat/tool-pages-search`

- Chosen from Search Console (30 Nov to 27 Dec): handwriting, shape to path, AOS, line drawing and typewriter already get impressions, at positions 20 to 35. What people type ("gif", "free", "cursive", "path data", "multiple lines", "cdn", "delay") is now on the pages, with a tool behind each word.
- January goes to one page, the signature maker (`/handwriting-animation-generator`, branch `feat/signature-maker`): no other new features until 31 January; count its visitors weekly.
- `components/tool-kit/SaveMotion.tsx` is the Save it row. A tool gives it a `FrameSource` (`lib/animation-export.ts`): `svgSource()` for an SVG animated by its own CSS, or a `draw(ctx, t)` of its own (`components/typewriter/frames.ts`). `checks()` in `scripts/tool-pages.ts` decodes the GIFs in `test:tools`.
- Next: compare the five pages in Search Console about four weeks after they are live.

## Two SVG tools and code that runs as copied (2026-12-26) — branch `feat/svg-tools-2`

- `/svg-flatten-transforms` (`components/flatten/`): `flatten-svg.ts` walks the pasted file, `cascade.ts` works out which CSS reaches a shape without putting it on the page, `compare.ts` draws both versions as images and counts the pixels that differ. When unsure it leaves the transform and says why: keep it that way.
- `/svg-dashed-line-animation` (`components/dashed/`): the dashes are never animated; a solid copy in a mask is.
- After changing what a tool hands out, run `test-copied-code.mjs` as well as `test:tools`: the first pastes the tabs, the second runs the whole page.
- Next: after the merge, ask Google to index both pages.

## The explain-by-scrolling skill (2026-12-24) — branch `feat/explain-skill`

- `skills/explain-by-scrolling`: the page is `template.html` with the parts marked YOURS changed. `draw(g, t)` must give the same picture for the same `g` and `t`: that is what makes scrolling back work, and `scripts/look.mjs` checks it.
- `look.mjs` opens each page in a window of its own: Chrome gives no frames to a tab behind another. `scripts/chrome.mjs` is shared by copy with scrollfx's `pen-draw`.
- Next: an MCP server for svg-scroll-draw, scrollfx and Human Ink on Cloudflare's free plan, "Copy for AI" on scrollfx's drawings, `llms.txt` there.

## Vercel is the main address again (2026-12-26) — branch `fix/vercel-main-address`

- PR #49 had made `svg-scroll-draw.pages.dev` the canonical address without asking the owner. This branch puts `https://svg-scroll-draw.vercel.app` back everywhere, and scrollfx's links on `scrollfx-ui.vercel.app` (same branch name in the scrollfx repo).
- **Order:** Vercel is paused until 2027-01-19, or until the owner upgrades. Its last good builds (`ed56293` here, `fbf6fcb` in scrollfx) already name the Vercel address, so it wakes up right. Merge this once Vercel answers again and **before any other push to `main`**: the next push is what Vercel builds. Merged earlier, every install command and link would point at a site that answers 402.
- Then: verify the Vercel property in Search Console again, resubmit its sitemap, ask for the pages with the most clicks, turn the daily indexing task back on for the Vercel address.
- Branches cut before this one still name `pages.dev` in new files: run `set-site-url.mjs` on them after merging `main` in.

## scrollfx moves to Cloudflare (2026-12-24)

- scrollfx-ui.vercel.app answers 402, which broke every scrollfx install. Its new address is `scrollfx.pages.dev` (branch `feat/cloudflare-pages` in the scrollfx repo), and this site's links name it: put scrollfx live there before this branch goes to `main`.

## svg-scroll-draw/smooth, smooth scrolling of our own (2026-12-23) — branch `feat/smooth-scroll`, 2.36.0

- The owner found the homepage's scroll not smooth enough and asked for our own instead of Lenis, on the site and on npm. Lenis's lerp starts every wheel notch at full speed: on the homepage the change in speed from frame to frame peaked at 539 px/s (99th percentile), with ours at 123, same page and wheel, both at 60 frames a second.
- `src/smooth/index.ts`: a critically damped spring solved exactly per frame. `components/home/SmoothScroll.tsx` runs it on every page through `SiteShell`; on the homepage (`journey`) it drives the frames itself, so what hangs in the journey moves in the same frame.
- To tune the feel: `duration` (800 ms). `lenis` is out of the site's dependencies; `svg-scroll-draw/lenis` stays.

## Site fixes after the smooth scroll (2026-12-24) — branch `fix/site-after-smooth`, not pushed

- A stage taken off the page is told as 0 by 0 to its `ResizeObserver` before React cleans the effect up: that was the NaN on leaving the homepage (`openings/pinned.ts` skips it).
- A chapter hung on its board is transformed, so whatever measures itself with `getBoundingClientRect` there gets the board's size. `Annotate.tsx` did when a font arrived late; it now measures with the chapter's transform off.
- IndexNow: the workflow starts on a push to `main` as well as on Vercel's event, and `indexnow.mjs` waits for `/build.txt` to name the commit. First real run: after the next push to `main`; look at it once in Actions.
- `scrollfx-ui.vercel.app` is still linked from eleven places on the site (blocks, three posts, `/react-scroll-animation`, the footer); it answers nothing while Vercel is blocked. Change them all once scrollfx has its new address.

## Hosting: Cloudflare and Vercel, both from `main` (2026-12-23)

- Vercel answers 402 since 2026-12-21. `apps/demo/CLOUDFLARE.md` has the steps for `svg-scroll-draw.pages.dev` on Cloudflare Pages, free. Live there since 2026-12-23; its production branch is `main` since PR #49. Next: the owner deletes the wrong first project `ink-scroll`.
- `STATIC_EXPORT=1` switches `next.config.ts` to `output: 'export'`; without it the Vercel build is as before. A route that needs a server breaks the export: share images and route handlers need `export const dynamic = 'force-static'`, dynamic routes `dynamicParams = false`.

## The journey: the homepage as one drive, one flight, or one train ride (2026-12-23)

- `components/home/journey/stage.ts`: `Shot` (what the camera looks at, from where, how big), `view()`, `trace()` / `face()` with near clipping, `laid()` (the matrix that puts a screen on a board) and `Inker`, the pen. The pen joins paths of one ink when nothing drawn between them touches, and skips what is off the screen: give it many small paths, it sorts them out.
- `solid.ts`: a `Solid` is flat faces with marks on them; `model()` cuts a list of them along their own faces into a tree (BSP) that is painted far to near. Metres, x forward, y up, z right.
- The cars (2026-12-23): `garage.ts` has the choice (`garage.ride`, `pick`, `reopen`, kept in `localStorage` as `ssd-car`) and is asked every frame, so nothing else knows which car it is. `cars/{suv,coupe,super}.ts` are the bodies, each with a shut model and one with its cabin (`open(shape)`), lofted by `cars/shell.ts` from the outlines of its three-view drawing; `cars/cabin.ts` has what cabins share (screens, dials, seats, wheels), `cars/inside/` the three interiors. `H/Garage.tsx` is the showroom. The closed model stands in for the open one for as long as the back window is opaque (`paint` in `props.ts`). Owner's rule we set: shapes follow the drawings and photos, but no badges, names or lettering of a maker.
- The plane (2026-12-23) is `garage.ride` with `flies`, and has a film of its own: `scenes()` in `scenes.ts` gives `FLIGHT` instead of `DRIVE`, nine scenes in `journey/flown/` on the same stretches of the page. **Owner's rule: nothing in it may be a place from the drive.** The model and its cabin are `plane.ts` (drawn by the owner's three-view drawing and cabin photo; `turnTo` turns the propeller), what it meets is `aloft.ts`, land from above `flown/below.ts`. A flown `Scene` has `high` (metres over the ground), `lean`, `sway` (how much of its swerving the camera takes part in), `shade`, `wake`; `flown()` in `film.ts` works out heading, pitch and roll from the way it goes. The red line behind it is `smoke` in `props.ts` (`gap` where the plane writes something itself: `HAND` in `gorge.ts`, `ribbon` in `word.ts`). `Key.fit` is for a phone: so many metres must fit across.
- The openings (2026-12-23): `Opening.tsx` picks `openings/{bridge,runway,terminal}.ts` by what is chosen (`flies`, `rails`), and `openings/pinned.ts` runs it: measure, intro, the turn while the lines are drawn (`TURNED` in `art/acts.ts`), the leaving (`LEAVE`), the headline, the "32 lines, one scroll" card, the showroom. Each opening is thirty-two lines and hands its last shot to the film (`handOn`), whose first scene is what is seen behind it from the start (`handover.beyond`). Geometry and camera are in `art/`. Both layers are elements, not painted: keep a frame under about 700 paths.
- Owner's rule for the bridge: the car is parked at the side, nobody else in its lane, only oncoming traffic; it pulls out with the scroll, overtakes, and drives on. Its lamps are `lamps` in each `Ride`.
- The clouds are `flown/heaps.ts`: shut outlines, cut by what is in front of them, that only grow. The owner saw the old ones flicker and appear all at once.
- The train (2026-12-23) is `garage.ride` with `rails`, and `scenes()` gives it `LINE`, nine scenes in `journey/rail/`. **Owner's rule again: nothing in it may be from the drive or the flight.** The kit: `seat.ts` (its sizes and where a coach sits on the line), `train.ts` (the coaches), `track.ts` (bed, rails, the red one ahead of the train, wires and masts), `haul.ts` (what is in front of which coach: a train is far too long to sort by depth), `station.ts` (platforms, canopies, benches, lamps, signals), `hall.ts` (the opening's hall), `cab.ts` (the driver's cab), `coach.ts` (inside the coaches). Metres along the line are those of the middle of the first coach. In the showroom it is one whole coach, which goes to the front of the other seven (the owner did not want only its nose there).
- **Every way of travelling needs its own "The whole … was one line" shot**, in the `night` scene before the star; the owner noticed at once that the train had none. The road: the library's mark, from above. The flight: "draw" written over a night land. The railway: `rail/chart.ts`, a map with eight stops and a loop where the line goes under and over itself. `mapped(road)` puts the map's way in front of an existing road, so its metres are less than 0; `grown` draws coaches and track broader than they are from so high up (`Pose.broad`); `Key.slim` and `slimAt` in `film.ts` give an upright screen a part of the map and move it along with the train.
- Speed: a `scrollDraw`/`scrollAnimate` on a big section sets `--scroll-draw-progress` on it, which is inherited, so everything inside is restyled on every frame. Pass `progressVar: false` unless some CSS reads it (only `usecases.css` does). For the same reason `openings/pinned.ts` tells `--gone` and `--past` to the headline, the row and the kicker, not to the stage.
- The slowest part left is the opening, scrolled at 1,500 px a second on the owner's laptop: 27 to 32 frames a second with the SUV (as it was before), 38 with the train, 67 with the plane; everything after it runs at 66 to 111. Behind the bridge the first scene is drawn as 1,100 to 1,200 elements a frame (`handover.beyond`), because the painter's picture comes a frame later than the bridge's and the two would swim apart. To make it quick, both have to be shown in the same frame.
- A trap: a paired assignment into an object that is a constant of the module (`[board.facts, board.time] = [a, b]`) works in dev and breaks `next build` ("Invalid destructuring assignment target"): the minifier puts the object's starting values in place of the names. Write two plain assignments.
- `massif.ts`: the mountains round both tunnels. `star.ts`: the star's fall, on its own clock (`WHEN`, `TAKES`); the owner has approved how it looks, so leave it.
- Models: `traffic.ts`, `truck.ts`, `street.ts` (two-wheelers, people, stalls), `built.ts` + `posters.ts` (what the chapters hang on), `city.ts` (nine Indian buildings, each with a far version), `pier.ts`. Everyone keeps left (`LANE` is negative). No maker's marks.
- The land: `land.ts` (road, earth, ridges, woods, clouds, the callout), `plants.ts`, `mountain.ts` (the hill road as one surface, rock to valley, painted far to near), `bore.ts` (tunnels), `sky.ts` (stars, the road as the mark).
- The shots: `film.ts` has the camera keys and types (`Scene`, `Ctx`, `shoot`, `drive`), `props.ts` what scenes share (traffic with `oncoming`, trees, lamps, `paint`), `stops/` one file per scene with its keys, `run` (where the car is by `q`) and `draw`; `scenes.ts` only lists them. `from` / `to` are the surfaces the chapters before and after hang on. `c.front()` puts what follows over the page's own plates (the car before the hoardings).
- `Journey.tsx`: one fixed SVG under the page and one over it. With a mouse the neighbouring chapters are laid on their surfaces; with a finger they slide over the scene, which stands still under them, and the boards have a few words of their own (`card` in `posters.ts`). `[data-live]` chapters (the toolkit, the star) have no ground: the film goes on behind them.
- `link.ts`: the bridge asks the first scene for the far bank, seen through the hero's own camera from its first frame, so the hero runs into it.
- Rules the owner set (2026-12-22): nothing of the world moves while nobody scrolls (`c.t` is for wheels, traffic, blinking lights); scrolling back is the exact reverse (a section off its board is put `away`, never left where the last frame had it); no low-poly traffic in sight; everything solid in both themes; no text on drawing.
- After a load or a resize nothing is hung until the library has measured the sections where they lie (`settled`, `frames` in `Journey.tsx`): measured on a board, a section's strokes stay out of step once it lands.
- Intel's graphics on Windows (Iris Xe, Chrome 159, driver 32.0.101.7088): over drawings as full as these Chrome loses its graphics process (`SharedContextState context lost via Skia` in its log), a stall of half a second with pieces missing, and after three times it goes on without graphics acceleration until it is restarted. Nothing done to the elements stops it (clipping, splitting or enlarging paths, crisp edges, half the shapes, a layer of its own). What does is not giving them to it: `frail()` in `easel.ts` knows the chip by its WebGL name, and there the painters start 0.9 s after the load. Whole page down and up at 1246x882, 1440x900 and 1904x985: lost 0 times, from 2 to 3. The hero and the toolkit's hoardings are still elements.
- A `<Stretch scene screens>` in `app/page.tsx` leaves room for a scene. Every figure on a sign comes from `FACTS` there.
- Speed: `Journey.tsx` watches the frame time and sets `lite` 0, 1 or 2 on both layers (`data-lite`: no hidden edges round the tones, 1 px lines, which the GPU draws at half the cost) and `EASE` in `solid.ts` draws things with the detail they would have further off. `PLAIN` in `props.ts` maps each model to its far version. `ruled()` in `stage.ts` is the hot path: model to screen, clipping and bounds in one go. At rest it draws every other frame.
- Speed, second part (2026-12-23): as elements the limit was Chrome's graphics process (about 40 ms a frame in the city), and its cost follows the number of corners, not the area. So the first time `lite` goes up, `easel.ts` takes over: `Inker.take()` hands it the frame's shapes, up to three `easel.worker.ts` paint a band of the screen each on the processor (`willReadFrequently`, quicker than the graphics card for this), and `show()` puts the pictures up at the start of a frame, together with whatever on the page hangs in them (`acts` in `Journey.tsx`; the star's passing from the page to the film is one of them). They go on 2D canvases that are the processor's too: as bitmaps handed over whole (`transferFromImageBitmap`) they took 915 MB of graphics memory against 143 on a bare page, 1.7 GB against 0.5 here. Frames that are tied to where the page is right now stay on elements: the hero and the hoardings of the toolkit. No `OffscreenCanvas`, no 4 cores, a worker that fails: elements as before. Inks are read from the stylesheet by a hidden probe, so `journey.css` stays the only place for colours. What is left is working the frame out, 12 to 22 ms on the page's thread. Production build, quiet laptop, elements against workers: city 24 to 56 and 28 to 50 frames a second, charge 42 to 69, toll 39 to 98.
- `ahead.ts` cuts models up in idle time, from the scene you are in onward; without it the first look at a scene cost up to 240 ms.
- The version before this one (the car in the margin) is in the sessions' notes folder, `old-drive-last`.
- Not tested: Firefox (does not start on this laptop), a real iPhone or Android phone, Safari's own `OffscreenCanvas` (Playwright's WebKit has none and stays on elements, without errors).
- Steady boards (2026-12-23): a painted picture is seen later than it was worked out, so `Journey.tsx` hands every change to the page's own sections to the painter as `acts`, done in the frame the picture goes up; `SmoothScroll.tsx` moves the page for the keyboard and tells the film in the same frame (`home:scrolled`). To check: compare a section's place with its board's in screen recordings, not in the DOM.
- The version before the plane had its own film is in the sessions' notes folder, `journey-own-cars`.
- A steady camera (2026-12-23): anything that moves the view has to change a little at a time with `q` or with metres, never by a `<` that flips. To check, without a browser: run `drive` and `shoot` over every scene and vehicle in steps of 1/2000 of `q` and compare each step with those round it (`camera-jerks` in the sessions' notes folder). It found the turn between two overtaken vehicles (`passing` in `props.ts`) and the cursor's lean near a cabin (`shootAt` in `Journey.tsx`). The lamps fade by their head for the same reason (`lamps` in `props.ts`).
- To look at a scene without a browser: bundle `journey/film.ts` with esbuild, run a scene's `draw` with `new Inker(null)`, and rasterise what `take()` gives with sharp; a contact sheet of twelve frames takes two seconds. The scripts are in the sessions' notes folder, `rail-tools`.
- Next: the README's hero-pen loop in `.github/media/` still shows the old hero and needs a new recording once this is live (both sites are paused by Vercel's transfer limit).

## Homepage hero: the bridge (2026-12-22)

- `components/home/art/bridge.ts`: the model (mast, deck, 32 cables; proportions from the stage) and `look()`, the camera from the side elevation (turn 0) to the road (turn 1) and on through the gate (drive 1).
- `components/home/openings/bridge.ts` (until 2026-12-23 `Bridge.tsx`): draws each frame, run by `openings/pinned.ts`. The intro (2.4 s) builds the elevation; `scrollAnimate` progress over the pinned `.he` stage hangs the cables, turns the camera and drives. Past the gate it draws the journey's first scene (`journey/link.ts`). One frame loop runs while the hero is on screen: traffic and ringing cables; the view itself stands still.
- Removed with it: `PenDrawing.tsx` and `art/pen-geometry.ts` (the exploded fountain pen; in git history).
- Tried before it and set aside by the owner: a ribbon-lettered "scroll", and a Fourier drawing machine ("too busy").
- The car of the journey (above) sets off on it; `journey/pier.ts` stands it in the water.



**Growth (branch `feat/growth`, from `main` at 2.24.0):** README loops in `.github/media/` (hero pen, Groundtrack, Lumen, Atelier Nord, the line drawing generator; recorded from a production build by CDP screencast and converted with ffmpeg palettegen/paletteuse, 720 px wide), both READMEs lead with the hero and a quick start (the npm README's absolute raw URL 404s until `main` has `.github/media/`; npm shows it from the next publish), and `components/site/GitHubStar.tsx` closes every tool and blog post with the hourly cached star count. Next: watch stars and weekly installs for 2–3 weeks before more growth work; re-record a loop whenever its page changes visibly.
## svg-scroll-draw/border, borders traced round any element (2026-12-18) — branch `claude/border-d77c7b`

Built in its own worktree session, in parallel with the `scrollama` drop-in; committed on the branch, not pushed. The library stays at 2.34.0 with the entry under `[Unreleased]` in CHANGELOG.md, for 2.35.0.

- What it is: `scrollBorder(el, { mode })` with `draw` (into view, or `scrub`), `hover` and `beam`; the computed `border-radius` per corner (elliptical, percentage, fitted as CSS fits overlapping radii), `inset` inside/on/outside, `start`, `direction`, gradient `color`, `roughness`/`seed`; React (`<ScrollBorder>`, `useScrollBorder`), Vue, Svelte wrappers. 4.4 KB (wrappers 4.5–4.7); no other entry moved.
- Site: `/docs#border` with live demos (`BorderDemo.tsx`); `SELF_ENTRIES.border`. It describes an entry that is not on npm until 2.35.0: merge the site part with the release.
- Merging beside `scrollama`: both edited tsup ENTRIES, package.json exports, size budgets, `mutation-check.mjs`, both READMEs, `DocsPage.tsx`, CHANGELOG `[Unreleased]` and the test counts. Each border edit is its own block (after `hatch`); the counts in README/STATUS/facts are not additive: re-run `check:claims` after the second merge and take its numbers.
- Next: CI runs Firefox and the full suite; the owner approves the push and the release; then the ideas under ROADMAP "After `svg-scroll-draw/border`".

## svg-scroll-draw-icons 0.5.1 (2026-12-27, Lucide 1.96.0) and 0.5.0 (2026-12-26): released for the launch

To follow a new Lucide: set the four `lucide` devDependencies in `packages/icons`, `npm run build` there, compare `icon-nodes.json`, look at the new icons with `npm run storyboard <names>` (an odd order goes in `data/overrides.mjs`), then the counts (`git grep` the old one) and `npm run size`.

Version in `packages/icons/package.json` and the lock file, script-tag URLs in its README, CHANGELOG section `` `svg-scroll-draw-icons` 0.5.0 `` with every case where 0.4 code behaves differently, "Upgrading from 0.4" in the package README.

- Names: `lookUp` in `src/core/registry.ts` finds every name lucide-react exports (`XCircle`, `CalendarX2`); `morphTo` and `getIcon` share it.
- `MorphName` in `src/core/types.ts` is a condition on purpose: as a plain union, TypeScript compares two icons' name lists and refuses `MorphIconComponent[]` and a component typed with `MorphIconProps`.
- `/icons.json` lists the icons and pairs for scripts and agents, linked from `/llms.txt`. `/morphing-icons` has the "Loading, then done" recipe: `SaveButton.tsx` and the printed `SAVE_REACT` must stay in step, and the README prints it too.
- `test/types.test.ts` type-checks `dist/`, so build before `npm run test:icons`.

## svg-scroll-draw-icons 0.4.0: 105 morph pairs (2026-12-19) — branch `claude/icons-0-4-0`

Built in its own worktree session; merged in PR #45 and on npm. Version 0.4.0 in `packages/icons/package.json`, CHANGELOG section `` `svg-scroll-draw-icons` 0.4.0 `` under `[Unreleased]` (what `scripts/release-notes.mjs` reads).

- Pairs: `packages/icons/data/morphs.mjs` (each with a `group`; `GROUPS` labels them). The 20 of 0.2.0 compile byte for byte as before. Left out after review: save ↔ check, zap ↔ zap-off (both read badly mid-morph), thumbs-up ↔ thumbs-down, volume ↔ volume-x, text-align-start ↔ text-align-end, link-2 ↔ link-2-off, map-pin ↔ map-pin-off.
- Compiler: `resolveTracks` (auto rules) and draw tracks (`w`, `l`) in `scripts/lib/morph.mjs`; runtime `trackDrawn` and the dash in `src/morph/runtime.ts`. Review: `npm run storyboard:morphs` (frames) and `-- --grid` (start, middle, end by group).
- Site: `/morphing-icons` (`data/morph-uses.ts` must have a line per pair or the build fails), grouped `MorphGallery`, `morphIconData()` for icon pages, grouped pair lists on the framework landings.
- Fixed in 0.4.1 (2026-12-24, tag `icons-v0.4.1`): Solid's controlled `active` jumped instead of morphing, and a morph started from inside a frame callback (Angular's own scheduler does that) showed the finished icon for a frame.
- Later: chains of three; per-pair data for icons in many pairs; multi-subpath tracks (captions-off, expand ↔ shrink).

## svg-scroll-draw-icons 0.3.0: Solid, Angular, script tag (2026-12-18) — branch `claude/icons-0-3-0-16544a`

Built in its own worktree session; committed on the branch, not pushed, no tag. Version 0.3.0 in `packages/icons/package.json`, CHANGELOG section `` `svg-scroll-draw-icons` 0.3.0 `` under `[Unreleased]` (what `scripts/release-notes.mjs` reads).

- Solid: `/solid` and `/solid/morph`, lucide-solid's names (all of them, checked against lucide-solid 1.94.0) and markup (checked in the browser against lucide-solid's own); written with `createComponent`/`Dynamic`, so Solid's server build renders it and the browser hydrates it (both tested).
- Angular: `/angular` and `/angular/morph`. @lucide/angular's API (`<svg lucideCheck>`, `<svg lucideIcon>`, `provideLucideIcons`, `provideLucideConfig`; names checked against @lucide/angular 1.94.0, server markup attribute for attribute) and lucide-angular's (`LucideAngularModule.pick`, `<lucide-icon name>`). ngc partial compilation with Angular 21.2 (TypeScript 5.9; Angular 22 wants TypeScript 6); `src/angular/sample/` is compiled once and stamped per icon by `scripts/lib/angular.mjs`. Browser tests link it with the Angular linker and hydrate a server render.
- Script tag: `dist/cdn/draw-icons.global.js` (every icon) and `draw-icons.top200.global.js`; `unpkg`/`jsdelivr` fields. `e2e/fixtures/cdn.html` is the demo page.
- Site: Solid, Angular and HTML (script tag) tabs on `/icons` and `/icons/[name]`; the module `<draw-icon>` tab is "Element".
- Fix (reported by the SEO session): a finished icon kept a dash on 857 elements (floating point left their stroke at 0.9999999999999998 at progress 1); `createPainter` now shows every stroke whole at 1, tested over every icon and on scroll in the browser.
- Next: owner reviews and merges, then tags `icons-v0.3.0`; after it is on npm, check `https://unpkg.com/svg-scroll-draw-icons@0.3.0` serves the global build. Later: Solid 2, Angular 17–20 in CI, more morph pairs.

## svg-scroll-draw/annotate, the rough-notation drop-in (2026-12-18) — branch `claude/annotate-1b4375`

Built in its own worktree session; committed on the branch, not pushed. The library stays at 2.33.0 with the entry under `[Unreleased]` in CHANGELOG.md; the release bump to 2.34.0 comes later.

- What it is: `annotate()` / `annotationGroup()` with rough-notation 0.5.1's API and output (svg, stroke counts, timing), `scroll: true` with `start`/`end`/`once`, `seed`, `roughness`; React (`<Annotate>`, `<AnnotateGroup>`, `useAnnotate`, `RoughNotation`/`RoughNotationGroup`), Vue, Svelte wrappers; `dist/cdn/annotate.global.js`; `migrate` handles rough-notation and react-rough-notation. 3.7 KB.
- Site: `/vs-rough-notation` (switch, live demo, matrix), `/docs#annotate`, links in the hero, footer, comparison set and llms.txt. These describe an entry that is not on npm until 2.34.0: merge the site part with the release.
- Next: CI runs Firefox and the full suite; owner approves the push and the 2.34.0 release; then a migration guide and a StackBlitz starter (see ROADMAP).

## Search pages for the icons and annotate (2026-12-18) — branch `claude/seo-icons-annotate-c0a20c`

Site only, committed on the branch, not pushed. Five pages for the two features of 2026-12-18:
`/react-animated-icons`, `/vue-animated-icons`, `/svelte-animated-icons` (searches: "animated icons react",
"animated lucide icons", "lucide react animation", "hamburger to x animation"; Vue and Svelte the same with
their names), `/blog/animate-lucide-icons-react` and `/blog/replace-rough-notation` (the walk-through
beside `/vs-rough-notation`, which now links to it). Why these three frameworks: lucide-react about 153M
installs a week, Lucide's Vue packages 3.1M, its Svelte packages 2.4M; Solid and Angular about 0.3M each,
and vanilla `lucide` 3.7M, which `/icons` covers.

- Owner: review, merge, then request indexing for the five pages (Search Console, a few a day).
- Next: link the three pages from `/icons` (its "React, Vue, Svelte, or none" section) after the icons
  Solid/Angular/CDN work merges, since that session edits `/icons`; a vanilla/CDN icons page if
  `/icons` does not cover "lucide animated icons cdn" well enough; Solid and Angular pages once their entries ship.
- `test-framework-samples.mjs` now packs `packages/icons` too, and builds it first when it has no `dist/`
  (`examples.yml` builds the library only).

---

## svg-scroll-draw/scrollama, the scrollama drop-in (2026-12-18) — branch `claude/scrollama-0d9a54`

Built in its own worktree session; committed on the branch, not pushed. The library stays at 2.34.0 with the entry under `[Unreleased]` in CHANGELOG.md, for 2.35.0. `svg-scroll-draw/border` was built at the same time in another session: the shared lists (tsup entries, exports, size budgets, mutations, READMEs, DocsPage, CHANGELOG) were edited in separate places, so the second merge is a rebase.

- What it is: `scrollama()` with scrollama 3.2.0's API, options, defaults, payloads and callback order (WebKit's observer order: enters and exits in step order, then progress), progress marks every `threshold` px with the 1 / 0 before an exit, plus `data-draw` on a step and `draw` across the story; React (`<Scrollama>`, `<Step>` with react-scrollama's props), Vue (vue-scrollama's `<Scrollama>`, `useScrollama`), Svelte (`scrollamaAction`), `dist/cdn/scrollama.global.js`, `migrate`. 3.1 KB gzipped, 2.7 as one file (scrollama 2.0); every other entry byte-identical (it takes the drawn share from `core/trigger` and writes dash and length itself, so no shared chunk splits).
- Learned: Chromium delivers IntersectionObserver callbacks from a hash set, in an order that changes per page load, so scrollama's own order within a frame varies there; WebKit uses creation order. In a scrolling box scrollama counts only the visible part of a step and reads the box's scroll only on step changes. The parity spec handles both (see `e2e/scrollama.spec.ts`).
- Next: owner approves the push and the 2.35.0 release (with border); CI runs Firefox; then a StackBlitz starter and a "scrollama in React" guide.

---

## Tool kit, three tools and 2.23.4 (2026-11-12) — branch `feat/tools-kit-and-fixes`

**Owner, in this order:**
1. After the branch reaches `main`: `git tag v2.23.4 <sha> && git push origin v2.23.4`.
   Until 2.23.4 is on npm, the tools' downloads and the recipe files point at a
   jsDelivr version that does not exist yet. The release job now runs in
   Playwright's image, so a mirror outage cannot hold it.
2. GitHub Sponsors profile, if not done yet (the footer links to it).
3. Request indexing for the three new tools: /svg-path-editor,
   /typewriter-effect-generator, /scroll-video-scrub-generator.

**Next work:**
- ~~Move scrollDraw's JS engine, scrollCounter, scrollText, scrollVideo and
  useScrollDrawProgress to the trigger-window gate~~ — shipped in 2.23.5;
  rechecked for 2.30.0 (`e2e/jump-past.spec.ts`).
- Measure before building more tools: `npm run report:numbers` weekly; Search
  Console per page after 2–3 weeks.

## 2.23.0 and the unslop post (2026-11-07) — published

- The drop-ins listen too: AOS in `init()` (module state), ScrollReveal in the
  factory (`motionReduced`, cleared by `destroy()`), vivus per instance
  (`endNow()`, shared with `play()`'s reduced branch). Browser tests and three
  mutations; aos budget 3.3.
- Post `/blog/unslop-ai-looking-ui` (unslop has 60 signs; earlier notes said
  59, corrected).
- Full mutation run (all 92 before this release's three) ran in a separate
  worktree with `E2E_PORT=4273` so it could not touch this checkout.
- Released 2026-11-07: v2.20.1, v2.21.0, v2.22.0, v2.23.0 (`bd31fe2`), all on
  npm. They were pushed within two minutes, npm processed 2.23.0 before
  2.21.0/2.22.0, and `latest` ended on 2.22.0; the owner ran `npm dist-tag add
  svg-scroll-draw@2.23.0 latest` (after `npm login`; the old token had expired,
  and dist-tag asks for a browser 2FA approval) and set v2.23.0 as GitHub's
  latest release. release.yml now decides the dist-tag itself
  (`scripts/release-dist-tag.mjs`), so tags pushed together are safe.
- Full mutation run: 92/92 caught, in a separate worktree on E2E_PORT=4273.

## Unslop (2026-11-07) — merged and deployed

- Rubric: heydamir/unslop (`skills/unslop/references/signs.md`, `SKILL.md`,
  `tokens.md`), read from GitHub; its scripts were not run (snapshot and
  story video are not needed with the code at hand). Audit: 13 of 60 signs on
  the site, "light slop", so polish mode.
- Done: spacing on the 4px grid, plain nav surface, no emoji, copy (badge,
  `!`, hype words, placeholders, headline periods), sentence-case labels at
  normal tracking, emphasis by colour, radius by size, the stack pulse runs
  once; blocks (eyebrows, weight 500, copy); showcase ("New" pills, gradient
  headlines, unverifiable "Trusted by" counts, coloured glows, caps).
- Final pass (branch `fix/unslop-final`): clamp() bounds, dead marquee CSS,
  caption periods, fragment ledes, hero proof rows; checked by eye.
- Showcase in full (second round, same branch): spacing, copy (144
  headlines), colour (gradients, washes, glass), type (weights, italics,
  tracking), radius and one easing, every site.
- Left on purpose: Lumen's sunset sky (its scene, a moment); the live-state
  loops in product mock-ups; lowercase labels that are code, option or
  package names, or the path-style breadcrumb (`find-lowercase-labels.mjs`
  lists 802 distinct, the English ones done).
- Stride's calendar derives "missed" days from today's date, so its content,
  and what test-showcase measures, changes from day to day.
- Showcase contrast: all 708 old failures fixed (text colours to the nearest
  passing shade of the same hue, white-on-accent buttons darkened, opacity
  dims raised); `test-showcase.mjs` runs in CI with 0 problems. Lesson: a
  colour changed site-wide must be checked on every background it is used on,
  not only where it failed (Shipyard's grey failed on one light pill and was
  darkened everywhere, breaking 68 dark-background uses until restored).
- Screens could not be screenshotted at the end (display asleep): look at
  /, /docs, a blog post, /blocks and two showcase sites on the Vercel preview
  before merging.

## 2.22.0 — reduced motion followed live (2026-11-06, pushed in `66af2b5`)

- `core/motion-live.ts` `finishWhenReduced(options, build)`: builds the
  instance; when reduced motion turns on it destroys it and builds it again
  through the start-up reduced branch, behind a stable object (methods taken
  off it keep reaching the live one), without `onComplete` if the old one had
  finished. Used by the draw engine, the animate engine (reveal, parallax,
  groups, horizontal with `respectReducedMotion: true`), text and counter.
  Video and `Cinematic` finish in place (`watchReducedMotion`); the React
  progress hook sets 1. Drop-ins untouched. A file of its own so snap and the
  timeline do not carry it (the chunked build shares whole files).
- One way, on purpose: turning it off leaves everything finished.
- Tests: `motionLive.test.ts` (14), `e2e/motion-live.spec.ts` (5) plus one
  each in video and cinematic, 9 mutations run and caught. Two mutation anchors
  had been stale since 2.21.0 (`text/aria-label` removed, `text/destroy-restore`
  re-anchored): `mutation-check.mjs --anchors` now runs in verify and CI.
- **The full mutation run takes hours** (a tsup build per mutation, about two
  minutes each). Run a subset by id (`node scripts/mutation-check.mjs
  reduced-live`); SIGINT cannot interrupt it between builds, so if you must stop
  it, kill it and `git diff` the one file the last mutation names.
- **Owner:** tags in order, each once npm shows the one before: `v2.20.1` on
  `975dce6`, `v2.21.0` on `140ae6c`, then `v2.22.0` on its release commit.

## IndexNow refusals warn (2026-11-06, not pushed)

- `indexnow.mjs`: a 403, 429 or 5xx from IndexNow leaves a GitHub warning and
  exits 0; 400/422, the key file and the sitemap still fail. Bing answered 202
  twice, then 403 "UserForbiddedToAccessSite" with the key file served.

## Reduced-motion post (2026-11-06) — pushed in `08467e6`

- `/blog/reduced-motion-scroll-animations`: effect by effect, built from what
  each engine does (`src/core/motion.ts`, `motion-watch.ts`, each engine's
  `prefersReduced` branch) and the 13 e2e specs that emulate reduced motion.
  Since 2.22.0 it also describes the live switch (on: finish at once; off:
  stay finished) and the library's behaviour since then.
- Port etiquette with other sessions: use your own port for `next start` and
  stop your own PID; `pkill -f "next start -p 3100"` once killed another
  session's server.

## SEO check and an accessibility post (2026-11-06) — pushed in `44e4dfd`

- `apps/demo/scripts/test-seo.mjs` reads every sitemap page's server HTML for
  what search results are built from (title, description, canonical, one h1,
  lang, noindex, OG/Twitter with a loading image, JSON-LD, inbound links). It
  runs in CI on the same server as test-blocks and test-a11y. One fix: the
  line-chart example's description.
- New post `/blog/accessible-split-text-animation` (claims checked against
  WAI-ARIA 1.2 §5.2.8.6 and GSAP's SplitText docs on 2026-11-06).

## The live chapter (2026-11-06, site-only, merged from `claude/funny-kowalevski-260099`)

- **Why the GitHub cards said "—":** the homepage is static with hourly ISR.
  When a regeneration finds a cached `fetch` stale, Next 16 refetches it in the
  foreground and returns whatever came back (`patch-fetch.js`, the
  `willConsumerServerCache` branch), and only 200s are cached. One refused
  GitHub call (the anonymous limit, 60 an hour, shared by Vercel's IPs, is the
  likely refusal; Vercel's logs were not readable from here) gave "—" for the
  hour, with the good answer still cached. `/api/stars` had the same flaw.
- **Now:** `apps/demo/src/lib/live-data.ts` keeps each figure in
  `unstable_cache`, whose loader throws on anything but a well-formed 200;
  `unstable_cache` returns the last value when a revalidation throws. A refusal
  is logged as `revalidating cache with key: …` with the status. Replay it with
  a production build: move `.next/server/app/index.*` and
  `.next/server/route-cache` aside, set the `.next/cache/fetch-cache` files' mtime
  2 h back and `next start` **without** `--use-system-ca` (on this laptop's
  network that fails GitHub only, npm still answers).
- **Lifetime downloads**: every day since the registry's `time.created`, a
  year at a time (npm drops the oldest days of a range over 18 months), up to
  yesterday. The card is their sum; the chart opens on them, with a "last 30
  days / all time" switch (`charts` in `LiveBoard`, built by `plot()` in
  `LiveStats`).
- **The chart** has a read-out per day (hover, tap, keys), built as a
  `role="slider"` pad over the plot (`Plot` in `components/home/LiveBoard.tsx`).
- **Owner:** set `GITHUB_TOKEN` on Vercel (fine-grained, read-only access to
  public repositories); without it a never-fetched figure can still show "—"
  on a fresh data cache.
- `apps/demo/src/components/LiveStats.tsx` is the May 2026 version of this
  chapter and nothing imports it.

## 2.21.0 and the site's accessibility (2026-11-06) — pushed in `140ae6c`, not tagged

- **Library:** `scrollText` keeps one visually hidden copy of the text for
  screen readers instead of an `aria-label` (forbidden on `<p>`/`<span>`/
  `<div>`, so a reader could get nothing); `readable()` in `src/text/index.ts`.
  `el.textContent` now has the text twice.
- **Site:** `apps/demo/scripts/test-a11y.mjs` (in CI after test-blocks): axe on
  all 64 pages under reduced motion plus every internal link — 0 violations,
  0 broken links after the fixes listed in CHANGELOG [Unreleased] → Site. The
  owner chose to grey non-current steps by colour, not opacity, in the
  pinned-feature-tour and video-scrub blocks and their recipes. axe 4.14 does
  not treat `overflow: clip` as hiding; the script excludes what a clip box
  cuts off at its centre.
- **Speed:** all pages were already "good"; Syne is no longer preloaded (fonts
  86 → 52 KB). `/docs` as a Server Component was tried 2026-11-06 and reverted: as a Server Component with a client sidebar it shipped 27 KB less JS but 41 KB more HTML (React's server payload repeats the content), and measured the same main-thread work (script 193 → 188 ms, all tasks 895 → 939 ms at CPU 4×, median of 7) with LCP the same or slightly worse. The script time is React, the router, the drawings and the copy buttons, not the content. Don't redo it without a new reason.
- Tagged and published 2026-11-07 (`v2.20.1` on `975dce6`, `v2.21.0` on `140ae6c`).

## IndexNow and true sitemap dates (2026-11-06, pushed in `975dce6`)

- After each production deploy Vercel reports to GitHub, `indexnow.yml` runs
  `apps/demo/scripts/indexnow.mjs`: the sitemap URLs dated on or after the
  previous production deploy's day go to api.indexnow.org (Bing, Yandex,
  Seznam, Naver…). Key `cff7b1aad337fe3f2e7de7398f3b57b9`, served from
  `apps/demo/public/`. `--dry-run` prints the request; `SITEMAP_URL` points it
  at a local `next start`; a manual run with "all" sends every URL.
- The sitemap's dates had sat at 2026-11-04 through a day of releases:
  `npm run sitemap:dates` was manual. It now counts uncommitted files as today,
  reads the component behind `/docs` and `/examples`, the registry behind
  `/blocks`, the recipes behind the example pages and the guides behind the
  framework pages, and `--check` runs in verify and CI (whose checkouts now
  fetch full history). CLAUDE.md says to run it before committing a page.
- **Bing refuses it for now:** runs on `975dce6` and `140ae6c` got 202; the
  runs on `44e4dfd` and `08467e6` got 403 "UserForbiddedToAccessSite", with the
  key file served correctly (checked with Bingbot's user agent too). A 403,
  429 or 5xx now warns (GitHub annotation) and exits 0; 400/422 and anything
  about the key file or the sitemap still fail.
- **Owner:** add the site to Bing Webmaster Tools and verify it first, then
  Actions → IndexNow → Run workflow, tick "all", once (the 35 unindexed
  pages); `gh workflow run` is blocked on this network.

## 2.20.0 (2026-11-06) — published, `v2.20.0` on `972d705`

- **Library:** `scrollPin`'s `pinDistance` takes `'150vh'`, measured from an
  element 100vh tall as CSS measures it (follows rotation and window resizes,
  not a phone's address bar, which moves `innerHeight` and fires a resize),
  and `'600px'`; a number is still fixed pixels; the default stays
  `window.innerHeight`; anything else warns once (`distance()` in
  `src/pin/index.ts`). Pin entry 1.6 KB (1.58), budget 1.6.
- **Tests:** `pin.spec.ts` resizes the viewport and simulates an address bar
  (`pin.html?distance=`), five unit tests in `scrollPin.test.ts`, mutations
  `pin/vh-follows` and `pin/vh-is-css`. A full run (about an hour) found three
  anchors stale since 2.19.0 — `pin/refresh`, `parallax/travel`,
  `parallax/axis` — re-anchored; all 82 caught. Run the full harness before
  claiming "all caught" again.
- **Docs and blocks:** examples write screens as `'300vh'`; the scroll-pin
  recipe and the pinned-feature-tour block (React, Vue, Svelte) use vh, and the
  block's registry dependency is `svg-scroll-draw@^2.20.0` (`build-registry`
  accepts a versioned one; `/blocks` counts packages by name). Until 2.20.0 is
  on npm, `shadcn add` for that block cannot resolve the version — push the
  tag soon after the commit.
- **Release:** the first through npm's trusted publisher: `npm view
  svg-scroll-draw@2.20.0 _npmUser` is GitHub Actions (`trustedPublisher:
  github`), with a SLSA provenance attestation.

## npm trusted publishing (2026-11-06)

npm restricts tokens that bypass 2FA from direct publishing in January 2027;
the release job used an `NPM_TOKEN` automation token. It now publishes with
npm 11 through npm's trusted publisher (npmjs.com → svg-scroll-draw → Settings
→ Trusted Publisher → GitHub Actions: `DhruvilChauahan0210` / `ink-scroll` /
`release.yml`, no environment, `npm publish` allowed).

1. ~~Trusted publisher added~~ — 2026-11-06.
2. ~~First release through it~~ — 2.20.0: `_npmUser` is GitHub Actions
   (2.19.1 shows the owner's account, `phantomcd0210`, published with the token).
3. `NODE_AUTH_TOKEN` and `--provenance` are out of `release.yml`, so there is no
   token fallback (not yet pushed when written). **Owner:** delete the
   `NPM_TOKEN` repository secret, revoke the automation token on npmjs.com,
   and set the package's Publishing access to "Require two-factor
   authentication and disallow bypass 2fa tokens".

## Dependencies (2026-11-06) — `660f363`, pushed; the Dependabot PRs closed

The eight open Dependabot PRs, worked locally rather than merged (main moves by
pushing `feat/homepage-redesign:main`, so merging a PR would make the two
diverge). Actions v7 / gh-release v3; Next 16.4.5, React 19.3.1, esbuild
0.28.2 and the other minor/patch updates; TypeScript 7, ESLint 10 and
`@types/node` 26 declined with the reason in `.github/dependabot.yml`. Checked:
`verify`, the browser suite, the demo checks and a sweep of all 64 sitemap
pages on the built site. PRs #1–#4 and #6–#9 are closed (#6–#8 by
Dependabot once the ignore rules landed); the work network blocks posting
GitHub comments, so the reasons are in `660f363`'s message and dependabot.yml. `npm audit`: 17 findings left, all in dev tools —
the 3 critical and 1 high are vitest 2 and its vite (vitest's major is a
deliberate step, ignored in dependabot.yml); the moderates are vitest, tsup's
own esbuild 0.27.7 and a `minimatch` inside typescript-eslint.

## 2.19.1 (2026-11-06) — published, `v2.19.1` on `2f7b711`

- **Library:** a staggered drawing finishes. With the default trigger the engine
  stopped as the drawing left the screen and every later path froze short of 1,
  so `onComplete` never fired on any page; it now follows the scroll off screen
  until the last window ends (`next()` / `inStaggerTail()` in `core/engine.ts`).
  Where the page ends before the last window, `fitStagger()` tightens the
  stagger evenly so the last path finishes at the bottom; a page with room
  keeps it exactly as written (the owner asked that existing drawings look the
  same).
- **Tests:** `e2e/stagger.spec.ts` + `fixtures/stagger-end.html`, five unit
  tests in `engine-options`, mutations `stagger/fit-page-end` and
  `stagger/offscreen-tail` (80). Main entry 11.4 KB.
- **Playwright 1.65.0** (Firefox 159): the `firefox-native` project is gone;
  `firefox` runs both parity suites on the real fast path, and
  `NATIVE_PROJECTS` in `e2e/helpers.ts` makes them fail if Chromium or Firefox
  stops taking it. 681 runs (227 per engine). After pulling, run
  `npx playwright install chromium firefox webkit` once.
- Released after 2.19.0. Both tags went out 22s apart and the runs raced:
  2.19.1 published first, so 2.19.0 took npm `latest` and GitHub's latest
  release; the owner moved both back (`npm dist-tag add svg-scroll-draw@2.19.1
  latest`, and "Set as the latest release" on GitHub). See the gotcha below.

## 2.19.0 (2026-11-06) — published, `v2.19.0` on `f131f9c`

The owner asked for four follow-ups, done overnight, then committed and pushed
on review.

- **Library:** one shared layout watcher (`src/core/layout-watch.ts`) for the
  animate, counter, progress, text, timeline and video engines (the draw engine
  and scrollHorizontal moved onto it); `refresh()` on scrollAnimate instances;
  measuring without the engine's own transform; stagger `getProgress()` = first
  path, as `onProgress`; React attributes on the element; Vue `<ScrollDraw>`
  takes every option and absent booleans stay absent; `<scroll-draw>`
  observedAttributes; Astro one live engine per element and kind; the Astro
  counter example fixed. Version 2.19.0 everywhere, sizes and claims updated,
  CHANGELOG and `/changelog` written.
- **Tests:** `e2e/layout.spec.ts` (+ `late-layout.html`), framework fixtures that
  write the real attribute, unit `layoutWatch` / `vueProps` / refresh / stagger;
  15 new mutations — all 78 caught; scrollPin resize mid-pin and scrollParallax travel fixed too.
- **Site:** framework pages with sections of their own
  (`apps/demo/src/data/framework-guides/`), measured shared text 40–50% → 9.5–15.9%;
  four new blocks with `npm run test:blocks --workspace=apps/demo` (needs the
  site running); `build-registry --check` in CI and `verify`.

- **Vue blocks (done):** `apps/demo/registry/vue/<name>.vue` for the nine blocks
  (written, browser-checked and reviewed for parity by a workflow); `build-registry.mjs`
  publishes them as shadcn-vue items at `/r/vue/<name>.json` (+ index) and
  `--check` covers them; `/blocks` shows each one's `shadcn-vue add` command and
  source; `node apps/demo/scripts/test-vue-blocks.mjs` compiles each SFC, styles
  it with its own Tailwind 4 CSS and runs it in Chromium (in CI after the
  recipes). The React sticky-feature block now re-observes when its steps are
  renamed — a reviewer found the highlight froze on a same-length rename.

- **Adversarial review before release (end of the night):** three reviewers on
  the library changes, each finding reproduced in a browser before it counted.
  Fixed: the layout watcher dropped a change landing before its first report
  (now compared with the box at observe time), stopped reporting for a second
  engine on the same element when one was destroyed (now counted), and threw in
  a document with no body; Vue `:trigger="null"` reached the engine; the
  `<scroll-draw>` key could not tell `once` added from absent; a second Astro
  kind on one element narrowed the MutationObserver filter, and an old Astro
  handle could destroy an engine a newer one used (handles are counted now);
  parallax on an SVG child resolved its percentage against the SVG viewport
  (`transform-box: fill-box`, restored on destroy); a re-measure measured the
  engine's own size props and fought a CSS transition (all of its props are
  put back, transitions off, while it measures). The scrollContainer /
  100%-tall-body gap it left open is closed too (see below).

### Done after the review (2026-11-06, the owner asked: "do them as well")
- The layout gap: the watcher also observes the boxes above each element, so
  growth inside a custom scrollContainer or on an `html, body { height: 100% }`
  page is heard (browser tests for both, mutation `layout/boxes-above`).
- Size: the watcher was compacted (543 → 473 B gzipped on its own); the main
  entry is 11.2 KB with every fix in.
- Svelte 5 versions of all nine blocks, published for shadcn-svelte without
  `path`, on /blocks, run by `test-svelte-blocks` in CI.
- `test:blocks` in CI: build the demo, `next start -p 3100`, run it (proven
  locally the same way).

### Found along the way
- A numeric scrollPin `pinDistance` is a fixed pixel count (a resize mid-pin is
  fixed in 2.19.0; the distance itself stays what you passed) — in "Next, in order".
- With `stagger`, the last path's window runs past `trigger.end` — fixed in 2.19.1.

## Background (2026-10-30, still true)

**2.10.1 is on npm** (`latest`, signed provenance via `release.yml`). It shipped
the shared devtools registry and the claims pass. The GitHub release page for
`v2.10.1` was not created (the job had `contents: read`, now `write`).

**2.10.2** shipped the day-2 work — see its CHANGELOG entry: `/blocks` + shadcn registry, agent skill, site-wide title fixes,
the ESM types fix, the `scrollVideo` re-seek fix, `<scroll-draw once>`, and the
`firefox-native` e2e project.

Numbers that set the priorities (Search Console and npm, 2026-10-30): 4,020
lifetime downloads, ~170 a month; 5 GitHub stars; 147 Google clicks in five
months, 81% to the homepage; `/vs-gsap` at position 11 with 425 impressions.

### Showcase sites (all 23 live from `main` since `32f3409`)
- Each example has a complete demo site for a fictional company under `/showcase/<slug>`,
  linked from its card and its page. The owner wants real products, not this site's ink
  style. Sites 5–23 are built on the shared frame in `src/showcase/kit` (`Site`, `Hero`,
  `Sec`, `Pricing`, `Quote`; brand variables on each site's root class, defaults in
  `:where(.sk)` so the site always wins).
- To change one: edit `src/showcase/<slug>/`; recapture its card image with Playwright
  at 1280×800 ×1.5, demo tab hidden and the nav made opaque, framed where the effect is
  drawn (not always the hero). Save it as `public/showcase/<slug>-<sha8>.webp` — the hash
  busts Next's image cache, a same-name file keeps serving the old picture — and point
  `SHOWCASE` in `src/showcase/index.ts` at it. Card copy and code live in
  `components/examples/scenes/data.ts`.
- The ink previews in `components/examples/ink/` are only used now for the `preview`
  field, which no card shows while a site exists (their `*.codes.ts` are deleted).
- Fictional brands only, no real logos; realistic copy; check desktop and 390px.

### Gotcha: intermittent Vercel production failures
- Twice on 2026-10-31 a production build failed (~3 min in) while the preview build of
  the same commit passed and local `vercel-build` passed; an identical re-run succeeded
  the first time. The logs need a Vercel login (the CLI isn't installed here). If it
  keeps happening, read the log in the dashboard before changing anything.

### Gotcha: bumping the version
- Replace only the pinned CDN URLs (`unpkg.com/svg-scroll-draw@x` and
  `cdn.jsdelivr.net/npm/svg-scroll-draw@x`), `package.json`, the lockfile and
  `SELF` in `competitors.ts`. A blanket `svg-scroll-draw@<old>` replace also
  rewrote history (an `npm dist-tag` command, an `_npmUser` check) and the
  blocks' `svg-scroll-draw@^x` minimum; fixed 2026-11-06.

### Gotcha: two releases at once
- npm makes whichever version publishes last `latest`, even a lower one, and
  only after it finishes processing (a few minutes after "+ pkg@x.y.z"); the
  release action marks each GitHub release latest when it creates it. So with
  two versions to release, push the second tag only after the first is on npm
  (`npm view svg-scroll-draw@<first> version` answers), or fix both afterwards:
  `npm dist-tag add svg-scroll-draw@<newest> latest` (needs `npm login` and a
  2FA approval in the browser) and "Set as the latest release" on GitHub.
- Tag each release on its own commit (`git tag vX.Y.Z <sha>`): the job fails
  when the tag disagrees with package.json at the tagged commit.

### Gotcha on this laptop
- The work network answers some `gh` writes with its own HTML page instead of
  passing them to GitHub ("invalid character '<'"): PR and issue comments (REST
  or GraphQL, so `gh pr close --comment` fails outright), release edits
  (`gh release edit`, or a PATCH with `make_latest`) and cancelling a run
  (`gh run cancel`, or the REST POST). Closing a PR works:
  `gh api -X PATCH repos/DhruvilChauahan0210/ink-scroll/pulls/<n> -f state=closed`.
  Put the reasons in the commit message instead (found 2026-11-06).
- The network intercepts TLS, and Node rejects api.github.com's certificate, so a
  plain `npm run dev` keeps serving a stale cached GitHub response. Run the dev server
  (and any local `vercel-build`) with `NODE_OPTIONS=--use-system-ca` (Node ≥ 22.15).
  Don't put that flag in package.json: it is for this laptop's network only
  (Node before 22.15 rejects it; CI runs 22 and 24 since 2026-11-06).
- Optional: a `GITHUB_TOKEN` env var on Vercel lifts GitHub's anonymous rate limit
  for the live stats chapter. Without one a refused refresh keeps the last good
  figures (`lib/live-data.ts`); "—" shows only before the first good answer.

### Adding a page (the redesign is done — every route uses `SiteShell`)
- Wrap the route in `components/site/SiteShell` (nav, tokens, sign-off footer), add
  it to `components/site/routes.ts` (keeps the mascot off it) and to
  `components/site/sitemap.ts` (`check-nav` fails otherwise), give it a `pg-head`
  opening and reuse the shared pieces: `CodeBox` listings, `Plate` previews, `tb`
  title strips, `pill`s, `StepRail`; comparison pages use the `VersusPage` template.

### Shipped since
- **Homepage redesign** (site-only, live from `main` at 760bfb6, 2026-10-31): every
  drawing a real use case, inked by the library over a pencil underdrawing — an
  exploded fountain-pen hero that assembles on scroll, the use-case gallery, the
  watch-movement chapter, a red-pen proof sheet, GSAP weighed on a balance, API
  blueprint plates, test gauges, a framework circuit board, before/after windows for
  the drop-ins, the project counted live (GitHub + npm, a 30-day download line, a
  "checked" timestamp) and an engineering-sheet footer; a glass nav that never moves;
  dark by default. Rejected along the way (don't revisit): SaaS cards, giant editorial type,
  generative ink, a torus knot, topo rings, railway/plug/camera metaphors for chapter 08.
- `/guides` — five migration guides, live from `main` (site-only).

- **2.15.1** — the "Element has no stroke" dev warning reads the computed stroke, so
  paths stroked from CSS (the whole homepage) stop flooding the console.
- **2.15.0** — React / Next.js hooks for the drop-ins: `useAOS` + `<AOSInit />`,
  `useScrollReveal`, `useVivus` (all `"use client"`). StackBlitz starters for each
  drop-in are live from `main`.
- **2.14.0** — `npx svg-scroll-draw migrate`: one command to switch from AOS,
  ScrollReveal or vivus.
- **2.13.0** — `svg-scroll-draw/vivus`, the vivus drop-in, with an exact
  SVG-markup parity suite against vivus 0.4.6, and the `/vs-vivus` page.
- **2.12.0** — `svg-scroll-draw/scrollreveal`, the MIT ScrollReveal drop-in, with a
  byte-for-byte inline-style parity suite against ScrollReveal 4.0.9.
- **2.11.0** — `svg-scroll-draw/aos`, the AOS drop-in, with a side-by-side parity
  suite against AOS 2.3.4. Watch npm weekly downloads for its effect.

### Next, in order
1. ~~Tag `v2.19.0` and `v2.19.1`~~ — both published 2026-11-06.
   2.20.0 published 2026-11-06 through npm's trusted publisher. The owner's
   last steps (delete `NPM_TOKEN`, revoke the token, disallow tokens) are in
   "npm trusted publishing" above.
2. ~~A staggered drawing that never finishes; Playwright 1.65.0 and folding
   `firefox-native` into `firefox`~~ — both done in 2.19.1 (2026-11-06).
3. **Owner:** create the `v2.10.1` GitHub release page by hand (its job lacked
   `contents: write`; from 2.10.2 the workflow creates it).
4. **Owner:** push the `v2.23.2` tag on its release commit (autoplay with a
   stagger: seek(1) finishes every path). 2.23.1 is out (2026-11-11).
5. **Owner, ~2026-11-18:** re-check Search Console for the new titles
   (`/vs-gsap` again on 2026-11-11, home, React, Next.js). Read on 2026-11-11:
   impressions halved the week of 2026-11-01, after the site-wide redesign,
   and position went from ~6 to ~12; 21 indexed, 42 "Discovered – not
   indexed", 8 external links. Leave ranking pages alone for 2–3 weeks; the
   lever is links from other sites: nine awesome-list PRs opened 2026-11-11
   (STATUS lists them); newsletter forms still to send. `/react-scroll-animation`
   got a comparison and FAQ the same day (was position 44) and Page indexing for the 35
   "Discovered – not indexed" pages (sitemap resubmitted 2026-11-04, 64
   discovered); request indexing ~10 a day (the daily quota). Compare CTR on
   `/docs`, `/vs-locomotive-scroll`, `/lenis-scroll-animation` and the
   scroll-pin post (titles changed 2026-11-04). Watch GitHub stars after the
   homepage finale (2026-11-04).
5. **Open, the owner's call:** the naming decision (see `ROADMAP.md`).
6. ~~A viewport-relative scrollPin `pinDistance`~~ — `'150vh'` in 2.20.0,
   measured as CSS's vh.

Recipes: all five planned are done — logo (`/examples/logo-reveal`), pinned
feature tour (`/examples/scroll-pin`), stat row (`/examples/scroll-counter`),
pinned film (`/examples/scroll-video`), case-study strip
(`/blog/horizontal-scroll-sections`). Pattern for another: `src/recipes/<slug>/`
files + `components/recipes/recipes.tsx` steps and pitfalls + a check in
`scripts/test-recipes.mjs`; a blog post uses `POST_RECIPE_SLUGS` and places
`RecipeSteps` / `RecipeFiles` / `RecipePitfalls` in its own sections, as
`components/recipes/StripRecipe.tsx` does.

---

## State at 2.10.0 (2026-08-14)

**2.10.0 is published (npm `latest`) and merged to `main`, tagged `v2.10.0`.
Phase 2 is complete — every priority, not just the coverage ones.**

Published by hand rather than through the release workflow, so this version has
no provenance attestation. Verified after the fact by unpacking the tarball from
the registry: both CDN builds present, `<scroll-draw>` registering in the
production one, and the corrected easing curves in `dist/index.mjs`.

Every entry point the package exports now has real-browser coverage in Chromium,
Firefox and WebKit, plus an SSR suite that runs with no DOM at all. The mutation
harness proves each new test fails against a deliberately broken build.

Ten defects came out of writing that coverage. The ones a user would have hit:

- **Both native fast paths ran the wrong easing curve** — the CSS keyword of the
  same name, which is a different curve, up to **0.069** apart. On
  `scrollAnimate`'s default easing, so Chrome and Safari rendered the same page
  differently.
- **The CDN bundle silently dropped `<scroll-draw>`** — `sideEffects` listed only
  the built output, so the bundler tree-shook the custom element out of the exact
  file the README tells CDN users to load.
- **Importing the web component on a server crashed the render** —
  `extends HTMLElement` at module scope, evaluated on import.
- **Re-measuring while scrolled moved the trigger window** for every
  `scrollContainer` caller: a `scrollHorizontal` strip scrubbed halfway snapped
  back to its first panel on a resize. Three engines, three copies of the same
  arithmetic.
- **`split: 'lines'` deleted the spaces between words** — "Every word here"
  rendered as "Everywordhere". Invisible in jsdom, where there is only ever one
  line.
- **A finished sequence reported 0% progress**, and its `pause`/`resume`/`seek`
  became silent no-ops.
- Plus: `scrollHorizontal`'s default distance ignoring `scrollContainer`,
  `scrollDrawTimeline.destroy()` leaving paths frozen mid-draw, its time-driven
  `loop` ignoring `prefers-reduced-motion`, and Astro's auto-init throwing in
  server frontmatter.

Unit coverage was ratcheted alongside: `group` 50→96%, `snap` 81→95%, `text`
80→96%, `devtools` 47→95%, overall 85→91%.

---

## What is left

### 1. Release follow-ups — done
- [x] `NPM_TOKEN` is in repo secrets: every release since 2.10.1 is a tag push,
      published by `release.yml` with signed provenance (latest: 2.15.3).
- [x] The workflow runs the browser suite remotely before publishing, on every
      release tag.
- [x] `release.yml` has a concurrency group per tag (2026-11-01): re-pushing a
      tag queues a second run instead of racing the first to `npm publish`.

### 2. Accuracy pass on the comparison pages — done
- [x] `CLAIMS-AUDIT.md` items: GSAP is described as free since 2025 everywhere
      (`/vs-gsap`, `data/competitors.ts`); AOS 6.7 KB and ScrollReveal 5.6 KB
      (GPL-3.0) are quoted as smaller than us.
- [x] 2026-11-01: the native CSS path is no longer called compositor work —
      `stroke-dashoffset` repaints on the main thread; what goes away is the
      per-frame script. Fixed on the native, performance and GSAP DrawSVG
      posts, the 2026 guide, `/docs`, the homepage, the Next.js landing,
      `llms.txt`, the root README and the `native` option's JSDoc. The native
      post's figure and scenario table are redrawn to match.
- [x] 2026-11-01: `/vs-aos` quotes the reveal entry (not the full bundle) and
      the seven real presets (`REVEAL_PRESETS` in `data/facts.ts`, held to the
      library by check:claims); AOS's stylesheet and Framer Motion's bundle
      come from `data/competitors.ts` (`cssKb`, `bundleKb`).

### 3. Site catch-up — `/verify` stops three fixes short
`/verify` is the page that shows each claim being true in a real browser, and it
still ends at the horizontal-scroll fix. Missing sections, in rough order of how
convincing they are:

- [x] A finished `scrollDrawSequence` reporting 100%. **Done (2026-08-15)** —
      section 13, `SequenceCompletionProof`. Measures 1.000 with `onComplete`
      fired, live.
- [x] `split: 'lines'` keeping its spaces. **Done (2026-08-15)** — section 14,
      `SplitLinesSpacingProof`. Counts whitespace before and after the split;
      currently 11 and 11.
- [x] Native-vs-JS easing parity — **section 15, live (2026-11-01).** The 0.83
      below was the page's harness: the native cell's React key was its label,
      which changes once support is detected, so React replaced the cell after the
      library attached. `e2e/parity.spec.ts` already had an ease-out case passing
      on every engine. Keyed by role it reads 0.0001. Kept below as the record.
      What follows is the original write-up, from when it was **built, withheld,
      and turned up a number that needed explaining before it shipped.**

      `EasingParityProof` in `apps/demo/src/components/VerifyPhase3.tsx` is
      written and works; it is deliberately not wired into `/verify`.

      What it measures, using the same deterministic sweep as
      `LiveParityProof` (step to 10 fixed offsets, wait four frames, read
      `strokeDashoffset` on both):

      | config | worst Δ mid-draw |
      |---|---|
      | `{ native: true }` vs `{ native: false }` — section 06's control | **0.0000** |
      | the same, plus `easing: 'ease-out'` on both | **0.8271** |

      One variable changed. Reproduce by wiring the component into `/verify`
      and pressing "Run the sweep" in a browser with
      `animation-timeline: view()` support.

      Why it is not published as a verdict:

      - 0.83 is far too large to be a timing-function difference. Two easing
        curves cannot be 0.83 apart at the same progress. That points at the
        **animation range**, not the curve — the native side appears to finish
        much earlier rather than follow a different shape.
      - `nativeEligible()` allows a named easing through (`cssTiming` is the
        only easing gate) and only the default trigger reaches `buildNative()`,
        so both sides should be walking the same `cover` range.
      - It is one new harness, on one browser, written in the same session. The
        first version of it reported a false 0.86 from compositor commit lag
        before the sweep was made deterministic, which is precisely the trap
        `VerifyPhase1` documents. It may still be measuring wrong.

      Next step is to settle it in the e2e suite rather than in the page:
      extend `e2e/parity.spec.ts` with an `ease-out` case. If it reproduces
      there, it is a real 2.10.x bug in `buildNative`'s range or keyframe
      emission and the fix is a release. If it does not, the harness is wrong
      and should be corrected before the section ships.

The docs page itself is done — it shipped with the release: a v2.10.0 group for
`refresh()`, the timeline's reduced-motion option and the dev CDN build, and the
native-CSS section now names the four easings the fast path accepts and says they
are emitted as this library's curves rather than the CSS keywords. What is
missing is the *demonstration*, which is what `/verify` is for.

### 4. Option reactivity across the wrappers — done (2.17.0)
Decided "re-create on change". React, Vue (+ Nuxt), Solid and Svelte rebuild the
engine when an option really changes and keep it for equal options; Angular has
`update()` for `ngOnChanges`. The comparison is `optionsKey` in
`src/core/reactive.ts` (values compared, functions present/absent, elements by
identity) and callbacks are read live (`liveFns`). The browser suite checks both
halves. Left: Astro and `<scroll-draw>` still read their options once.

### Known browser differences, pinned rather than fixed
- Past the end of a `view()` range, Chromium and WebKit hold the animation's end
  state while **Firefox** treats the now-inactive timeline as unresolved and holds
  the *start* state instead — the same card reads 1 in Chrome and 0 in Firefox.
  Not visible: the `cover` range spans exactly the offsets where any part of the
  element is in the scrollport, so the engines only disagree while it is off-screen,
  and it recovers on the frame it re-enters. `group.spec.ts` asserts that property
  rather than a browser name, so a Firefox fix will not fail the suite.
- The jump-scroll asymmetry from Phase 1 still stands (`parity.spec.ts`), and now
  bites the tests too: the JS engine only writes while the element is intersecting,
  so a spec that jumps *past* a target instead of scrolling through it sees an
  undrawn element. Walk the offsets.

### Conventions worth keeping

- New fixtures go through `e2e/helpers.ts` (deterministic sweep) and
  `e2e/fixtures/_probe.mjs` (parse in the page, assert on numbers in the spec).
- Add a mutation to `scripts/mutation-check.mjs` for every new behaviour asserted.
  A `MISSED` result means either the test is weak or the mutated code is dead — the
  counter's redundant initial write was found exactly that way. There is a third
  case now: a difference too small for a browser test to resolve. Substituting the
  CSS keyword for `ease-in-out` is wrong by 0.0119, inside the 0.02 the parity specs
  must allow for sub-frame timing, so that curve is pinned in
  `src/__tests__/css-easing.test.ts` (tolerance 1e-3) and the harness carries a
  comment saying why it has no browser mutation. Prefer that to loosening a
  tolerance or leaving a permanent MISSED.
- Anything time-driven cannot be checked with a sweep — the replay can start and
  finish between two `read()` calls. `timeline.html` instead has the page count the
  movement itself, every frame, and only counts changes that happen while
  `window.scrollY` did not move: that is the exact claim ("it animated without
  scroll input"), and it cannot be raced.
- Fixture arithmetic assumes the 900x800 viewport pinned per-project in
  `e2e/playwright.config.ts`. Assert the geometry in the first test of each spec so
  a layout drift fails loudly instead of silently sampling the wrong offsets.

---

## What shipped this session (v2.6.0 → v2.7.0)

### Library
- [x] **Scroll callbacks** — `onEnter`, `onLeave`, `onEnterBack`, `onLeaveBack` on `scrollAnimate` + `scrollDraw`
- [x] **`scrollPin`** (`svg-scroll-draw/pin`) — wrapper-based element pin with full lifecycle callbacks
- [x] **`scrollSnap`** (`svg-scroll-draw/snap`) — JS section snapping with `snapTo()` + `onSnap`
- [x] **`createLenisAdapter`** (`svg-scroll-draw/lenis`) — `window.scrollY` patcher for a scroller with a virtual position (Lenis 1.x needs none; `destroy()` restores the browser's property since 2.26.0)
- [x] 30 new tests → 388 total, build clean

### Demo site
- [x] **`/vs-gsap` page** — bundle bars, feature matrix (20 rows), side-by-side API code, license comparison, CTA
- [x] **Home page v2 grid** — 3 new cards: `scrollPin`, `scrollSnap`, `onEnter/onLeave`
- [x] **Blog post** — "Pin sections on scroll without GSAP" at `/blog/scroll-pin-without-gsap`
- [x] Blog index updated, bundle chart links to `/vs-gsap`, JSON-LD v2.7.0, MobileMenu v2.7.0

---

## What also shipped this session

- [x] Docs page v2.7.0 section — scrollPin, scrollSnap, Scroll Callbacks, Lenis Adapter (full option tables)
- [x] scrollAnimate docs table updated with onEnter/onLeave/onEnterBack/onLeaveBack
- [x] Docs version badge → v2.7.0
- [x] Examples page — scrollPin "Sticky Feature Panel" + scrollSnap "Horizontal Snap Carousel" live demos
- [x] v2.7.0 published to npm

## What also shipped (v2.8.0)

- [x] `scrollReveal` (`svg-scroll-draw/reveal`) — 7 presets, stagger, custom from state, onEnter/onLeave
- [x] `velocityScale` on `scrollAnimate` — speed scales with scroll velocity
- [x] `ResizeObserver` auto-refresh on `scrollPin`
- [x] 407 tests passing, build clean
- [x] Blog post: "Replace AOS / ScrollReveal.js" at `/blog/replace-aos-scrollreveal`
- [x] Home page grid: 10 API cards (added scrollReveal v2.8.0)
- [x] Docs: v2.8.0 nav group (scrollReveal + velocityScale), badge → v2.8.0

## What shipped (v2.9.0)

### Library
- [x] `scrollProgress` (`/progress`) — CSS custom property binding (`--scroll-progress`, `--scroll-progress-eased`)
- [x] `scrollHorizontal` (`/horizontal`) — Apple-style vertical→horizontal scroll sections
- [x] 478 tests passing, build + TS clean

### Demo site
- [x] scrollReveal example card on ExamplesPage (cascade demo)
- [x] `/vs-aos` — svg-scroll-draw vs AOS vs ScrollReveal.js comparison page
- [x] `/vs-framer-motion` — comparison page with side-by-side API + honest "when FM wins"
- [x] Blog: "Horizontal scroll sections without GSAP" at `/blog/horizontal-scroll-sections`
- [x] Home page: 12 API cards (added scrollProgress + scrollHorizontal v2.9.0)
- [x] Docs: v2.9.0 nav group + DocSections, badge → v2.9.0, MobileMenu → v2.9.0

## Track B distribution content shipped

- [x] **v2.9.0 published**
- [x] `/react-scroll-animation` — React landing page targeting "react scroll animation library"
- [x] `/nextjs-scroll-animation` — Next.js landing page targeting "next.js scroll animation"
- [x] `/vs-aos` — comparison vs AOS + ScrollReveal.js
- [x] `/vs-framer-motion` — comparison vs Framer Motion
- [x] Blog: "Complete guide to scroll animations in 2025" (cornerstone, 12 patterns)
- [x] Blog: "Scroll animation performance — native CSS vs JS"
- [x] Home page: Compare + Framework guides section (6 links)
- [x] Blog index: 14 posts total

## Remaining tasks

### What's left
See "What is left" at the top of this file. Phase 2 is closed; the queue after
publishing is Priorities 4–5 in `ROADMAP.md` — the naming decision, then the
migration guides and recipes.
- More blog posts targeting "GSAP alternative" searches

### TASK 2 — Distribution & growth
- Post to Reddit r/webdev, Product Hunt, dev.to
- Submit to "awesome scroll animation" GitHub lists
- Cross-post the `/vs-gsap` page in GSAP-related communities

---

## Guardrails
- **Don't publish without bumping version** — 2.10.0 is already staged in
  `package.json`, the changelog and every site badge, so the next publish after it
  is v2.11.0
- **Publish through the release workflow, not from a laptop** — the provenance
  attestation is the point of it
- **Don't post to external platforms** — user posts manually
- **Always update STATUS.md + ROADMAP.md + CHANGELOG.md + NEXT-SESSION-PLAN.md after any code change**
- Numbers are checked, not remembered: `node scripts/check-claims.mjs` reads the
  suites and fails if any doc disagrees. Run it rather than editing counts by hand.
