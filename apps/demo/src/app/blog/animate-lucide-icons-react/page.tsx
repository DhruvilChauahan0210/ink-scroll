import type { Metadata } from 'next';
import Link from 'next/link';
import pkg from 'svg-scroll-draw-icons/package.json';
import { seoTitle } from '../../_lib/seo';
import { BlogArticle, Section, Code, Callout, Table, Figure, Closing } from '@/components/blog/BlogArticle';
import { IconDemo } from '@/components/icon-landings/IconDemo';
import '@/components/icons/icons.css';
import '@/components/icon-landings/icon-landings.css';
import { COMPETITORS } from '@/data/competitors';
import { ICON_SIZES } from '@/data/icon-sizes';
import { ICON_COUNT, LUCIDE_VERSION, MORPH_PAIRS } from '@/data/icons';

// Searches this post is for: "animate lucide icons react", "lucide react
// animation", "animated lucide icons", "animated hamburger menu icon react",
// "hamburger to x animation", "theme toggle icon animation", "play pause icon
// animation react". Every whole-file listing below is mounted in React by
// scripts/test-framework-samples.mjs: it scrolls to it, checks every icon
// drew, and clicks each morph button to see the icon change.
const SLUG = 'animate-lucide-icons-react';
const TITLE = 'Animate Lucide Icons in React: Draw, Hover and Morph';
const DESCRIPTION =
  'Animate lucide-react icons by swapping one import: each draws on scroll, hover or click, menu morphs into x and sun into moon. Reduced motion and size too.';
const URL = `https://svg-scroll-draw.vercel.app/blog/${SLUG}`;
const SITE = 'https://svg-scroll-draw.vercel.app';
const COUNT = ICON_COUNT.toLocaleString('en-US');
const LUCIDE = COMPETITORS.lucideReact;

export const metadata: Metadata = {
  title: seoTitle(TITLE),
  description: DESCRIPTION,
  keywords: [
    'animate lucide icons react',
    'lucide react animation',
    'animated lucide icons',
    'lucide react animated icons',
    'animated hamburger menu icon react',
    'hamburger to x animation',
    'theme toggle icon animation',
    'play pause icon animation react',
    'react icon hover animation',
  ],
  alternates: { canonical: `/blog/${SLUG}` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

const articleJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  headline: 'Animate Lucide icons in React',
  description: DESCRIPTION,
  url: URL,
  datePublished: '2026-12-18',
  dateModified: '2026-12-18',
  author: { '@type': 'Person', name: 'Dhruvil Chauhan', url: 'https://github.com/DhruvilChauahan0210' },
  publisher: { '@type': 'Organization', name: 'svg-scroll-draw', url: SITE },
  image: `${URL}/opengraph-image`,
  mainEntityOfPage: { '@type': 'WebPage', '@id': URL },
};

const SWAP = `- import { Bell, Check, Menu } from 'lucide-react';
+ import { Bell, Check, Menu } from 'svg-scroll-draw-icons/react';`;

const TOOLBAR = `import { Bell, Download, LoaderCircle, Trash2 } from 'svg-scroll-draw-icons/react';

export default function Toolbar() {
  return (
    <div role="toolbar" aria-label="File">
      <button type="button"><Bell trigger="hover" size={18} /> Alerts</button>
      <button type="button"><Download trigger="click" size={18} /> Download</button>
      <button type="button" aria-label="Delete"><Trash2 trigger="hover" size={18} /></button>
      <LoaderCircle trigger="loop" size={18} aria-label="Loading" />
    </div>
  );
}`;

const STEPS = `import { MousePointerClick, PackageCheck, Rocket } from 'svg-scroll-draw-icons/react';

const STEPS = [
  { Icon: MousePointerClick, title: 'Pick a plan' },
  { Icon: PackageCheck, title: 'We ship it' },
  { Icon: Rocket, title: 'You launch' },
];

export default function Steps() {
  return (
    <ol>
      {STEPS.map(({ Icon, title }) => (
        <li key={title}>
          <Icon trigger="scroll" scrollStart="top 90%" scrollEnd="top 60%" size={40} strokeWidth={1.5} />
          {title}
        </li>
      ))}
    </ol>
  );
}`;

const NAV = `'use client';
import { useState } from 'react';
import { Menu } from 'svg-scroll-draw-icons/react/morph';

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  return (
    <nav>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen(!open)}
      >
        <Menu morphTo="x" active={open} />
      </button>
      <ul id="site-menu" hidden={!open}>
        <li><a href="/docs">Docs</a></li>
        <li><a href="/blog">Blog</a></li>
      </ul>
    </nav>
  );
}`;

const THEME = `'use client';
import { useEffect, useState } from 'react';
import { Sun } from 'svg-scroll-draw-icons/react/morph';

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <button
      type="button"
      aria-pressed={dark}
      aria-label="Dark mode"
      onClick={() => setDark((d) => !d)}
    >
      <Sun morphTo="moon" active={dark} size={20} />
    </button>
  );
}`;

const VIDEO = `'use client';
import { useRef, useState } from 'react';
import { Play } from 'svg-scroll-draw-icons/react/morph';

export default function VideoPlayer() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <figure>
      <video
        ref={video}
        src="/hero.mp4"
        muted
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        aria-label={playing ? 'Pause' : 'Play'}
        onClick={() => (playing ? video.current?.pause() : video.current?.play())}
      >
        <Play morphTo="pause" active={playing} />
      </button>
    </figure>
  );
}`;

const PAGE = `import { Check } from 'svg-scroll-draw-icons/react';

// A Server Component: no 'use client' needed to render an icon.
export default function Saved() {
  return <p><Check size={16} /> Saved</p>;
}`;

const LAYOUT = `// app/layout.tsx, once: icons that start empty stay hidden until their first frame.
import 'svg-scroll-draw-icons/no-flash.css';`;

const PROVIDER = `import { LucideProvider } from 'svg-scroll-draw-icons/react';

<LucideProvider size={18} strokeWidth={1.75} trigger="hover">
  <Sidebar />
</LucideProvider>`;

const TRIGGERS: [string, string, string][] = [
  ['view', 'the first time a quarter of it is on screen, over duration; once={false}: on each return', 'empty until seen'],
  ['scroll', 'the scroll position, from scrollStart (top 95%) to scrollEnd (top 65%); undraws scrolling back', 'follows the scroll'],
  ['hover', 'the pointer entering the icon or the button, link, label or summary around it, or keyboard focus', 'whole'],
  ['click', 'a click on the same element hover listens on', 'whole'],
  ['mount', 'being on the page, once', 'empty, then whole'],
  ['loop', 'draws, holds for repeatDelay, draws again; paused off screen', 'cycling'],
  ['none', 'nothing: lucide-react’s static icon', 'whole'],
];

export default function Page() {
  return (
    <BlogArticle
      slug={SLUG}
      jsonLd={articleJsonLd}
      tags={['React', 'Lucide', 'Icons', 'Next.js']}
      title={<>Animate Lucide icons <span className="ba-nw">in React</span></>}
      lede={
        <>
          lucide-react gives you clean, consistent icons that sit still. This post makes them move without giving up
          anything you have: change one import and each icon draws itself stroke by stroke as it comes into view, on
          hover or on click; import from <code>/morph</code> and a menu icon turns into an x, a sun into a moon, play into
          pause. Then the parts that decide whether it ships: Server Components, reduced motion, and what it costs.
        </>
      }
      facts={[
        { k: 'Icons', v: COUNT },
        { k: 'Morph pairs', v: MORPH_PAIRS.length },
        { k: 'Same props as', v: 'lucide-react' },
        { k: 'Package', v: `${pkg.name} ${pkg.version}` },
      ]}
      further={[
        { href: '/react-animated-icons', label: 'Animated icons for React', blurb: 'The quick start: copy-paste components, every morph pair, and the size table.' },
        { href: '/icons', label: `All ${COUNT} icons`, blurb: 'Search them, watch each one draw, copy its code.' },
        { href: '/icons/menu', label: 'The menu icon', blurb: 'Menu’s draw order and its two morphs, into x and into arrow-left.' },
      ]}
    >
      <Figure n={1} caption="the icons below are the components this post imports: switch the trigger, or click a pair to morph it">
        <IconDemo framework="React" />
      </Figure>

      <Section id="swap" k="one import" title="Swap the import, keep the JSX">
        <p>
          <code>{pkg.name}</code> has {COUNT} icons from Lucide {LUCIDE_VERSION} under the names lucide-react exports, the old aliases included
          (but no <code>icons</code> object, <code>lucide-react/dynamic</code> or one-file imports), and takes the same props: <code>size</code>, <code>color</code>, <code>strokeWidth</code>,{' '}
          <code>absoluteStrokeWidth</code>, <code>className</code> and any SVG attribute. So the switch is a
          search-and-replace on the module name:
        </p>
        <Code file="terminal">{`npm install ${pkg.name}`}</Code>
        <Code file="Nav.tsx">{SWAP}</Code>
        <p>
          The rendered <code>&lt;svg&gt;</code> keeps lucide-react’s <code>lucide lucide-bell</code> classes, so a
          Tailwind <code>className=&quot;size-4&quot;</code> or a stylesheet that targets <code>.lucide</code> still
          applies. What changes is the default: an icon now draws itself once it is on screen. Anywhere that is wrong,
          set <code>trigger=&quot;none&quot;</code> and the icon is lucide-react’s, byte for byte, server HTML included.
        </p>
      </Section>

      <Section id="triggers" k="trigger" title="Pick what starts the draw">
        <p>
          One prop, <code>trigger</code>, says what draws an icon. The default suits icons scattered through content;
          interface icons usually want <code>hover</code> or <code>click</code>, which show the icon whole until asked.
        </p>
        <Table
          head={['trigger', 'Draws on', 'At rest']}
          rows={TRIGGERS.map(([t, on, rest]) => [t, on, rest])}
          caption="duration (800 ms), delay, stagger and easing tune every trigger but scroll, which follows the page"
        />
        <p>
          A hover icon listens on the closest button, link, label or summary around it, so pointing anywhere on the
          button redraws it, and so does tabbing to it. You do not wire events:
        </p>
        <Code file="Toolbar.tsx">{TOOLBAR}</Code>
        <p>
          Giving an icon an <code>aria-label</code>, as the loader has, drops the <code>aria-hidden</code> it carries
          otherwise, the same rule lucide-react follows.
        </p>
      </Section>

      <Section id="scroll" k="scroll" title="Draw icons as the page scrolls">
        <p>
          On a landing page the icons beside each step or feature can draw in step with the reader.{' '}
          <code>trigger=&quot;scroll&quot;</code> maps each stroke to the scroll position: it starts when the icon’s top
          passes <code>scrollStart</code> and is whole by <code>scrollEnd</code>, written the way svg-scroll-draw writes
          every scroll window (icon edge, then viewport edge). Scrolling back undraws it unless <code>once</code> is set.
        </p>
        <Code file="Steps.tsx">{STEPS}</Code>
        <p>
          The order inside each icon is part of the package, not Lucide’s file order: outline first, details after, dots
          last, every stroke in the direction a hand would draw it.
        </p>
      </Section>

      <Section id="menu" k="menu ↔ x" title="Morph the hamburger menu into an X">
        <p>
          The animation everyone builds by hand with three rotated <code>div</code>s. Import <code>Menu</code> from{' '}
          <code>{pkg.name}/react/morph</code>, give it <code>morphTo=&quot;x&quot;</code>, and pass the state your
          button already keeps as <code>active</code>:
        </p>
        <Code file="SiteNav.tsx">{NAV}</Code>
        <p>
          The top and bottom bars swing into the cross while the middle one shrinks into the centre, in 400 ms. With{' '}
          <code>active</code> given, the state is yours and the icon only follows it; leave it out and a click on the
          button toggles it by itself, with <code>onActiveChange</code> telling you. Every pair runs both ways, so a
          close button that starts as an x is <code>&lt;X morphTo=&quot;menu&quot; /&gt;</code>.
        </p>
        <Callout k="at rest">
          Before and after the morph the icon is Lucide’s own SVG: the <code>menu</code> paths, then the{' '}
          <code>x</code> paths, with the matching <code>lucide-x</code> class. The in-between shapes exist only while it
          moves, and the server renders whichever state <code>active</code> says.
        </Callout>
      </Section>

      <Section id="theme" k="sun ↔ moon" title="A theme toggle that turns the sun into a moon">
        <p>
          The same shape of component for dark mode. The rays draw back into the sun, which swells into the crescent:
        </p>
        <Code file="ThemeToggle.tsx">{THEME}</Code>
        <p>
          If your theme comes from next-themes or a cookie, pass that instead of local state. With a theme known only in
          the browser, render the toggle after mount, as next-themes recommends for any theme-dependent markup, so the
          server and the first client render agree.
        </p>
        <p>And for media, play into pause, following the video rather than the click:</p>
        <Code file="VideoPlayer.tsx">{VIDEO}</Code>
        <p>
          There are {MORPH_PAIRS.length} pairs in all, among them copy into check for clipboard buttons, eye into eye-off
          for password fields, bell into bell-off and lock into lock-open. Each has its own page, with the code in four
          frameworks:{' '}
          {MORPH_PAIRS.slice(0, 6).map(([a, b], i) => (
            <span key={`${a}-${b}`}>
              {i ? ', ' : ''}
              <Link href={`/icons/${a}#morph`}>{a} ↔ {b}</Link>
            </span>
          ))}
          , and the rest on <Link href="/react-animated-icons#pairs">the React icons page</Link>.
        </p>
      </Section>

      <Section id="nextjs" k="server" title="Server Components and the Next.js App Router">
        <p>
          The icon components hold no hooks, so a Server Component renders them as it renders lucide-react’s; the part
          that draws is a client component inside the package. Only your own components with state, like the toggles
          above, need <code>&apos;use client&apos;</code>.
        </p>
        <Code file="app/saved/page.tsx">{PAGE}</Code>
        <p>
          An icon that draws in view starts empty, but the server HTML has it whole. Import the no-flash stylesheet once
          so its strokes stay hidden until the first frame, instead of showing and vanishing:
        </p>
        <Code file="app/layout.tsx">{LAYOUT}</Code>
        <p>
          Hover, click and static icons render exactly lucide-react’s markup, with no marker. For defaults across a
          tree, <code>LucideProvider</code> keeps its name and also takes the drawing props:
        </p>
        <Code file="Sidebar.tsx (excerpt)">{PROVIDER}</Code>
      </Section>

      <Section id="motion" k="access" title="Reduced motion, focus and labels">
        <p>
          With <code>prefers-reduced-motion: reduce</code> every icon is shown whole and nothing listens, and a morph
          changes state at once. Readers who never asked for movement get the icons they would have had from
          lucide-react.
        </p>
        <p>
          The rest is what any icon button needs. An icon is decoration, <code>aria-hidden</code> unless you label it, so
          the button carries the name (<code>aria-label</code> or visible text) and the state (
          <code>aria-expanded</code> for a menu, <code>aria-pressed</code> for a toggle). Hover icons also redraw on
          keyboard focus, so the movement is not for mouse users only.
        </p>
      </Section>

      <Section id="size" k="cost" title="What it costs, and when to keep lucide-react">
        <p>
          Drawing needs a runtime that static icons do not, and it is paid once: after the first icon, each further one
          adds well under a tenth of a kilobyte. Measured the same way for both packages:
        </p>
        <Table
          first="plain"
          head={['Import', 'KB gzipped']}
          rows={[
            [`${LUCIDE.label} ${LUCIDE.version}: <Check />`, LUCIDE.gzipKb.toFixed(1)],
            [`${pkg.name}: <Check />`, ICON_SIZES.reactOne.toFixed(1)],
            [`${pkg.name}: ten icons`, ICON_SIZES.reactTen.toFixed(1)],
            [`${pkg.name}: <Menu morphTo="x" />`, ICON_SIZES.reactMorph.toFixed(1)],
          ]}
          caption={`esbuild, minified and tree-shaken, React external, gzip level 9, measured ${ICON_SIZES.measuredOn}`}
        />
        <p>
          The morph code comes only with icons imported from <code>/morph</code>, about {ICON_SIZES.morphExtra} KB for
          the first. Keep lucide-react, or set <code>trigger=&quot;none&quot;</code>, where nothing should move: data
          tables, dense toolbars that are always on screen, and anywhere an animation would repeat on every render of a
          long list.
        </p>
      </Section>

      <Closing
        title="Make your icons draw"
        lede={<>Swap the import, pick a trigger, and morph the two or three icons that change state.</>}
        command={`npm i ${pkg.name}`}
        links={[
          { href: '/react-animated-icons', label: 'React quick start' },
          { href: '/icons', label: 'Browse the icons' },
        ]}
      />
    </BlogArticle>
  );
}
