import type { Metadata } from 'next';
import '@/components/guides.css';
import '@/components/icons/icons.css';
import meta from 'svg-scroll-draw-icons/meta.json';
import pkg from 'svg-scroll-draw-icons/package.json';
import { icons } from 'svg-scroll-draw-icons/all';
import type { IconData } from 'svg-scroll-draw-icons';
import { seoTitle } from '../_lib/seo';
import { SiteShell } from '@/components/site/SiteShell';
import { CodeBox } from '@/components/site/CodeBox';
import { IconGallery, type IndexRow } from '@/components/icons/IconGallery';
import { IconField } from '@/components/icons/IconField';
import { CopyCommand } from '@/components/home/CopyCommand';
import { GitHubStar } from '@/components/site/GitHubStar';
import { MorphGallery } from '@/components/icons/MorphGallery';
import Link from 'next/link';
import { jsonLd, SITE_URL } from '@/lib/json-ld';
import { HAND_ORDERED } from '@/data/icons';
import { COMPETITORS } from '@/data/competitors';
import { ICON_SIZES } from '@/data/icon-sizes';

const NAME = pkg.name;
const COUNT = meta.count.toLocaleString('en-US');
const TITLE = 'Animated Icons, Lucide-Compatible: React, Vue, Svelte';
/** `1.94`: Lucide adds icons in most releases, so the count belongs to a version. */
const LUCIDE = meta.lucide.split('.').slice(0, 2).join('.');
const MORPHS = (meta.morphs as [string, string][]).length;
const DESCRIPTION = `${COUNT} Lucide-compatible icons that draw themselves as they come into view, on hover or click, and ${MORPHS} morph pairs like menu to x. Same props as lucide-react.`;

export const metadata: Metadata = {
  title: seoTitle(TITLE),
  description: DESCRIPTION,
  keywords: [
    'animated icons', 'animated lucide icons', 'lucide react animated', 'animated svg icons',
    'icons draw on scroll', 'hover animated icons react', 'animated icons vue', 'animated icons svelte', 'animated icons solid', 'animated icons angular',
    'morphing icons', 'hamburger menu animation', 'menu to x animation', 'play pause icon animation', 'animated menu icon react',
  ],
  alternates: { canonical: '/icons' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}/icons` },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

type MetaIcon = { name: string; aliases: string[]; rank: number | null; tags: string[] };
const ALL = meta.icons as MetaIcon[];
const DATA = new Map(Object.values(icons as Record<string, IconData>).map((i) => [i.name, i]));

/** The 200 most used icons, most used first, with their data: the grid's first screen. */
const FEATURED: IconData[] = ALL.filter((i) => i.rank != null)
  .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
  .map((i) => DATA.get(i.name)!)
  .filter(Boolean);

/** Every icon's name and aliases, for search; the data loads on demand. */
const INDEX: IndexRow[] = ALL.map((i) => [i.name, i.aliases.join(' '), i.rank ?? 0, i.tags.join(' ')]);

/** Every icon by first letter, for the A–Z index (plain links search engines can follow). */
const AZ: [string, string[]][] = (() => {
  const groups = new Map<string, string[]>();
  for (const i of ALL) {
    const k = /[a-z]/.test(i.name[0]) ? i.name[0] : '#';
    groups.set(k, [...(groups.get(k) ?? []), i.name]);
  }
  return [...groups].sort((a, b) => (a[0] < b[0] ? -1 : 1));
})();

const MIGRATE = `- import { Check, Menu, ArrowRight } from 'lucide-react';
+ import { Check, Menu, ArrowRight } from '${NAME}/react';`;

const TRIGGERS: [string, string][] = [
  ['view', 'The default. Draws over duration the first time a quarter of it is on screen; with once={false}, every time it comes back.'],
  ['scroll', 'Draws as the icon moves up the screen, and undraws on the way back unless once is set.'],
  ['hover', 'Shown whole; redraws when the pointer enters it, or the button, link, label, tab, option or menu item around it, or when that gets keyboard focus. For a whole row or card, put data-draw-host on it.'],
  ['click', 'Shown whole; redraws on a click of the same element. Put it in a button, so a keyboard can press it.'],
  ['mount', 'Draws once, as soon as it is on the page.'],
  ['loop', 'Draws, holds, and draws again, only while on screen.'],
  ['none', 'Lucide’s static icon, byte for byte.'],
];

const PROPS: [string, string, string][] = [
  ['size', '24', 'Width and height, as in Lucide.'],
  ['color', 'currentColor', 'Stroke colour.'],
  ['strokeWidth', '2', 'Stroke width.'],
  ['absoluteStrokeWidth', 'false', 'Keep the stroke the same width at any size.'],
  ['trigger', "'view'", 'What starts the draw (above).'],
  ['duration', '800', 'Milliseconds for the whole icon, every trigger but scroll.'],
  ['delay', '0', 'Milliseconds before it starts.'],
  ['stagger', '0.85', 'The next stroke starts when this fraction of the one before has drawn: 1 one after another, 0 all at once.'],
  ['once', 'true for view, else false', 'Draw only the first time.'],
  ['scrollStart / scrollEnd', "'top 95%' / 'top 65%'", 'The scroll window, in svg-scroll-draw’s “icon edge, viewport edge” form.'],
  ['onDrawComplete', '—', 'Called when a draw finishes.'],
];

const RULES: [string, string][] = [
  ['Outline first, details after, dots last.', 'A closed shape covering most of the icon draws first; short strokes after the rest; Lucide’s single-point dots land last. Inside each group, top to bottom, then left to right.'],
  ['Arrowheads after their shaft.', 'The shaft runs into the head’s corner, then the head draws. Two heads on one shaft draw together.'],
  ['Strokes go the way a hand writes them.', 'Left to right when mostly flat, otherwise top to bottom, so a check starts at its short stroke.'],
  ['Rays turn clockwise.', 'A sun’s rays or a loader’s spokes draw clockwise from 12 o’clock, each from the centre outward.'],
  ['Circles start at 12 o’clock.', 'And run clockwise, as a clock hand does.'],
];

const FRAMEWORKS: [string, string][] = [
  ['App.jsx', `import { Check, Bell } from '${NAME}/react';\n\n<Check />\n<button><Bell trigger="hover" /> Alerts</button>`],
  ['App.vue', `<script setup>\nimport { Check, Bell } from '${NAME}/vue';\n</script>\n\n<template>\n  <Check />\n  <button><Bell trigger="hover" /> Alerts</button>\n</template>`],
  ['App.svelte', `<script>\n  import { Check, Bell } from '${NAME}/svelte';\n</script>\n\n<Check />\n<button><Bell trigger="hover" /> Alerts</button>`],
  ['App.jsx · Solid', `import { Check, Bell } from '${NAME}/solid';\n\n<Check />\n<button><Bell trigger="hover" /> Alerts</button>`],
  ['app.component.ts', `import { Component } from '@angular/core';\nimport { LucideCheck, LucideBell } from '${NAME}/angular';\n\n@Component({\n  selector: 'app-root',\n  imports: [LucideCheck, LucideBell],\n  template: \`\n    <svg lucideCheck></svg>\n    <button><svg lucideBell trigger="hover"></svg> Alerts</button>\n  \`,\n})\nexport class App {}`],
  ['index.html · no build', `<script src="https://unpkg.com/${NAME}@latest"></script>\n\n<draw-icon name="check"></draw-icon>\n<button><draw-icon name="bell" trigger="hover"></draw-icon> Alerts</button>`],
  ['main.js', `import { createIcon, createIcons, Check, Bell } from '${NAME}';\n\ncreateIcon(Check, document.querySelector('#done'), { trigger: 'mount' });\n\n// Lucide's placeholders work as they are: <i data-lucide="bell" data-trigger="hover"></i>\ncreateIcons({ icons: { Check, Bell } });`],
];

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Animated icons, Lucide-compatible',
  description: DESCRIPTION,
  url: `${SITE_URL}/icons`,
  isPartOf: { '@type': 'WebSite', name: 'svg-scroll-draw', url: SITE_URL },
};

export default function IconsPage() {
  return (
    <SiteShell active="/icons" crumbs={[['Icons', '/icons']]} kicker="icons / your turn">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(JSON_LD) }} />
      <div className="guide">
        <header className="pg-head ic-open">
          <div className="ic-open-l">
            <p className="pg-kicker">
              <span>React · Vue · Svelte · Solid · Angular · HTML</span>
            </p>
            <h1 className="pg-title">Icons that draw themselves</h1>
            <p className="pg-lede">
              {COUNT} icons from Lucide {LUCIDE}, drawn stroke by stroke, and <a href="#morph" className="underline">{MORPHS} pairs that morph</a>:
              menu into x, play into pause. Same names and props as lucide-react.
            </p>
            <div className="pg-actions">
              <CopyCommand command={`npm i ${NAME}`} />
              <GitHubStar />
            </div>
          </div>
          <IconField />
        </header>

        <div className="gd-body" style={{ display: 'block' }}>
          <IconGallery featured={FEATURED} index={INDEX} pkg={NAME} />
        </div>

        <div className="gd-body" style={{ display: 'block' }}>
          <section className="gd-sec" aria-labelledby="morph">
            <p className="pg-kicker"><span>01 / morph pairs</span><span>{MORPHS} in 0.4</span></p>
            <h2 className="gd-h2" id="morph">Icons that morph into each other</h2>
            <p className="gd-p">
              {MORPHS} pairs, each stroke matched to its partner when the package is built: strokes that stay stay, moved
              ones slide, the parts of a slashed stroke open apart, and new ones (a check, a slash, a ring) draw themselves
              in. Menus and panels, media and calls, feedback and status, toggles, layout. Give an icon <code>morphTo</code>, and
              <code> active</code> if your app keeps the state (an open menu, a playing video, a copied link); without it a
              click toggles. <code>trigger</code> also takes <code>hover</code>, <code>scroll</code>, <code>view</code> and
              <code> loop</code>. At rest the icon is Lucide’s own SVG, on the server too. Only the icons you import from
              {' '}<code>/morph</code> carry the morph code (about {ICON_SIZES.morphExtra} kB gzip on top of a drawing icon), and each carries
              only its own pairs; the rest stay the size they were. <Link href="/morphing-icons" className="underline">Every pair by group</Link>, with what each is for.
            </p>
            <MorphGallery groups={meta.morphGroups as [string, [string, string][]][]} pkg={NAME} />
          </section>
        </div>

        <div className="gd-body">
          <div className="gd-main">
            <section className="gd-sec" aria-labelledby="switch">
              <p className="pg-kicker"><span>02 / switch</span></p>
              <h2 className="gd-h2" id="switch">From lucide-react in one line</h2>
              <p className="gd-p">
                The same export names, aliases included (<code>Edit</code>, <code>Home</code>, <code>Loader2</code>), and
                the same props: <code>size</code>, <code>color</code>, <code>strokeWidth</code>,
                <code> absoluteStrokeWidth</code>, <code>className</code>, and any SVG attribute. With
                <code> trigger=&quot;none&quot;</code> the server HTML is exactly lucide-react’s. Three things have no
                counterpart here: the <code>icons</code> object, <code>lucide-react/dynamic</code> and one-file imports
                such as <code>lucide-react/icons/check</code>.
              </p>
              <p className="gd-p">
                Motion (Framer Motion) is not needed: the first icon is {ICON_SIZES.reactOne} KB gzipped in React, its
                runtime included, and ten are {ICON_SIZES.reactTen} KB. lucide-react’s static icons are smaller: {COMPETITORS.lucideReact.gzipKb} KB and {ICON_SIZES.lucideTen} KB. What you get is strokes that draw and pairs that morph, not a movement made for each
                icon, a bell that swings or a gear that turns. For those,{' '}
                <a href="https://lucide-animated.com" className="underline">lucide-animated</a> is good; it uses Motion.
              </p>
              <CodeBox file="App.tsx">{MIGRATE}</CodeBox>
              <CodeBox file="terminal">{`npm install ${NAME}`}</CodeBox>
            </section>

            <section className="gd-sec" aria-labelledby="triggers">
              <p className="pg-kicker"><span>03 / triggers</span></p>
              <h2 className="gd-h2" id="triggers">In view, scroll, hover, click, load or loop</h2>
              <table className="ig-table">
                <thead><tr><th scope="col">trigger</th><th scope="col">What happens</th></tr></thead>
                <tbody>
                  {TRIGGERS.map(([t, d]) => (
                    <tr key={t}><td><code>{t}</code></td><td>{d}</td></tr>
                  ))}
                </tbody>
              </table>
              <p className="gd-p" style={{ marginTop: 16 }}>
                Visitors who ask for reduced motion see every icon whole, and nothing listens.
              </p>
            </section>

            <section className="gd-sec" aria-labelledby="props">
              <p className="pg-kicker"><span>04 / props</span></p>
              <h2 className="gd-h2" id="props">Lucide’s props, plus the draw</h2>
              <table className="ig-table">
                <thead><tr><th scope="col">Prop</th><th scope="col">Default</th><th scope="col"></th></tr></thead>
                <tbody>
                  {PROPS.map(([p, d, n]) => (
                    <tr key={p}><td><code>{p}</code></td><td><code>{d}</code></td><td>{n}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="gd-sec" aria-labelledby="order">
              <p className="pg-kicker"><span>05 / draw order</span></p>
              <h2 className="gd-h2" id="order">An order that looks drawn, not loaded</h2>
              <p className="gd-p">
                Lucide’s files list strokes in whatever order they were made. Each icon here carries a draw order worked out
                when the package is built, from five rules; {HAND_ORDERED.length} icons where the rules drew it wrong have an order written by hand.
              </p>
              <ol className="gd-notes">
                {RULES.map(([h, d], i) => (
                  <li key={h}>
                    <span className="gd-notes-n">{String(i + 1).padStart(2, '0')}</span>
                    <span><strong>{h}</strong> {d}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="gd-sec" aria-labelledby="frameworks">
              <p className="pg-kicker"><span>06 / frameworks</span></p>
              <h2 className="gd-h2" id="frameworks">React, Vue, Svelte, Solid, Angular, or none</h2>
              <p className="gd-p">
                Each icon is its own module, so a bundle carries only the icons it imports. Icons render on the server as
                plain SVG; the ones that start empty are marked for <code>{NAME}/no-flash.css</code>, so they never
                flash whole before their first frame. A <code>&lt;draw-icon name=&quot;check&quot;&gt;</code> element covers
                any other page, and one <code>&lt;script&gt;</code> tag brings it with every icon, no build step needed.
              </p>
              {FRAMEWORKS.map(([file, code]) => (
                <CodeBox key={file} file={file}>{code}</CodeBox>
              ))}
            </section>

            <section className="gd-sec" aria-labelledby="every">
              <p className="pg-kicker"><span>07 / every icon</span></p>
              <h2 className="gd-h2" id="every">{COUNT} icons, A–Z</h2>
              <p className="gd-p">Each has its own page: drawn large, its draw order step by step, its code and its SVG.</p>
              {AZ.map(([letter, names]) => (
                <details key={letter} className="ic-az">
                  <summary>{letter.toUpperCase()} <span>{names.length}</span></summary>
                  <p>
                    {names.map((n) => (
                      <Link key={n} href={`/icons/${n}`}>{n}</Link>
                    ))}
                  </p>
                </details>
              ))}
            </section>

            <section className="gd-sec" aria-labelledby="licence">
              <p className="pg-kicker"><span>08 / licence</span></p>
              <h2 className="gd-h2" id="licence">Lucide’s shapes, MIT code</h2>
              <p className="gd-p">
                The icon shapes are Lucide’s ({meta.lucide}), used under its ISC licence, and some of them derive from Feather
                (MIT); both notices ship in the package. The drawing code is MIT. Lucide-compatible, not affiliated with or
                endorsed by Lucide.
              </p>
            </section>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
