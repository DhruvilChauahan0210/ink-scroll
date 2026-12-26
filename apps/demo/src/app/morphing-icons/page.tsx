import type { Metadata } from 'next';
import Link from 'next/link';
import '@/components/compare/compare.css';
import '@/components/framework.css';
import '@/components/icons/icons.css';
import '@/components/icon-landings/icon-landings.css';
import pkg from 'svg-scroll-draw-icons/package.json';
import { toSvg } from 'svg-scroll-draw-icons';
import { seoTitle } from '../_lib/seo';
import { SiteShell } from '@/components/site/SiteShell';
import { CodeBox } from '@/components/site/CodeBox';
import { CopyCommand } from '@/components/home/CopyCommand';
import { SaveButtonDemo } from '@/components/icons/SaveButton';
import { MorphShowcase } from '@/components/icons/MorphShowcase';
import { morphSnippet, pascal } from '@/components/icons/snippets';
import { ICON_COUNT, LUCIDE_VERSION, MORPH_GROUPS, MORPH_PAIRS, iconData } from '@/data/icons';
import { ICON_SIZES } from '@/data/icon-sizes';
import { morphUse } from '@/data/morph-uses';
import { jsonLd as serialiseJsonLd, SITE_URL } from '@/lib/json-ld';

/**
 * The page for "animated menu icon", "hamburger to x animation" and "morphing
 * icons" searches: what a morph pair is, the menu-to-x code, and every pair by
 * group with what it is for, each icon linked to its own page.
 */
const PAIRS = MORPH_PAIRS.length;
const COUNT = ICON_COUNT.toLocaleString('en-US');
const NAME = pkg.name;
const INSTALL = `npm install ${NAME}`;
const URL = `${SITE_URL}/morphing-icons`;
const TITLE = `Morphing Icons: ${PAIRS} Animated Icon Pairs (Menu to X)`;
const DESCRIPTION = `${PAIRS} Lucide icon pairs that morph stroke by stroke: hamburger menu to x, play to pause, sun to moon, copy to check. React, Vue, Svelte and HTML.`;

// Every pair needs its line in data/morph-uses.ts: a pair added to the package without one fails the build.
const missing = MORPH_PAIRS.filter(([a, b]) => !morphUse(a, b));
if (missing.length) throw new Error(`/morphing-icons: no line in data/morph-uses.ts for ${missing.map((p) => p.join(' ↔ ')).join(', ')}`);

export const metadata: Metadata = {
  title: seoTitle(TITLE),
  description: DESCRIPTION,
  keywords: [
    'morphing icons', 'animated menu icon', 'hamburger to x animation', 'animated hamburger icon', 'menu to close icon animation',
    'icon morph', 'play pause icon animation', 'theme toggle icon animation', 'copy to clipboard icon animation',
    'loading to check animation', 'animated checkbox icon', 'animated lucide icons', 'svg icon morph',
  ],
  alternates: { canonical: '/morphing-icons' },
  openGraph: { type: 'article', title: TITLE, description: DESCRIPTION, url: URL },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

const slug = (label: string) => label.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');
const pad = (n: number) => String(n).padStart(2, '0');
/** A pair's two ends as Lucide's static SVG, small. */
const thumb = (name: string) => toSvg(iconData(name)!, { size: 28, strokeWidth: 1.75, attributes: { 'aria-hidden': 'true' } });

const MENU_REACT = `import { useState } from 'react';
import { Menu } from '${NAME}/react/morph';

export function MenuButton() {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
      <Menu morphTo="x" active={open} />
    </button>
  );
}`;
const MENU_VUE = `<script setup>
import { ref } from 'vue';
import { Menu } from '${NAME}/vue/morph';
const open = ref(false);
</script>

<template>
  <button type="button" :aria-label="open ? 'Close menu' : 'Open menu'" :aria-expanded="open" @click="open = !open">
    <Menu morph-to="x" :active="open" />
  </button>
</template>`;
const MENU_SVELTE = `<script>
  import { Menu } from '${NAME}/svelte/morph';
  let open = $state(false);
</script>

<button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onclick={() => (open = !open)}>
  <Menu morphTo="x" active={open} />
</button>`;
const MENU_HTML = morphSnippet('html', 'menu', 'x', NAME);

/** The recipe SaveButtonDemo runs, as a reader copies it. */
const SAVE_REACT = `import { useState } from 'react';
import { LoaderCircle } from '${NAME}/react/morph';

export function SaveButton({ save }: { save: () => Promise<void> }) {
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
}`;
const SAVE_CSS = `.icon-spin { animation: icon-spin 0.8s linear infinite; }
@keyframes icon-spin { to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .icon-spin { animation: none; }
}`;

const FAQ: { q: string; a: string }[] = [
  {
    q: 'How do I animate a hamburger menu icon into an X?',
    a: `Import Menu from ${NAME}/react/morph (or /vue/morph, /svelte/morph, /solid/morph, /angular/morph) and render <Menu morphTo="x" active={open} />. The top and bottom bars swing into the cross while the middle one shrinks away; set active back to false and it runs the other way. Without active, a click on the button around it toggles it.`,
  },
  {
    q: 'Do I need React?',
    a: 'No. The same pairs ship for Vue, Svelte, Solid and Angular, as a createIcon() function for plain JavaScript, as a <draw-icon morph-to> web component, and as one script tag.',
  },
  {
    q: 'What does a morph pair cost?',
    a: `A React <Menu morphTo="x" /> is ${ICON_SIZES.reactMorph} KB gzipped with the runtime, about ${ICON_SIZES.morphExtra} KB more than a drawing icon. An icon imported from /morph carries only its own pairs; icons from the plain entries carry no morph code at all.`,
  },
  {
    q: 'Is the icon at rest still Lucide’s SVG?',
    a: 'Yes. At either end the icon is Lucide’s own elements, attribute for attribute, on the server too; only while it morphs does a temporary layer draw the in-between shapes.',
  },
  {
    q: 'What about reduced motion?',
    a: 'With prefers-reduced-motion set, a morph jumps straight to its end state.',
  },
];

export default function Page() {
  const toc: [string, string][] = [
    ['menu', 'Menu to X'],
    ['loading', 'Loading, then done'],
    ['how', 'How a pair morphs'],
    ...MORPH_GROUPS.map(([g, ps]): [string, string] => [slug(g), `${g} · ${ps.length}`]),
    ['faq', `Questions · ${FAQ.length}`],
  ];
  const n = (id: string) => pad(toc.findIndex(([t]) => t === id) + 1);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: TITLE,
        description: DESCRIPTION,
        url: URL,
        datePublished: '2026-12-19',
        dateModified: '2026-12-19',
        author: { '@type': 'Person', name: 'Dhruvil Chauhan', url: 'https://github.com/DhruvilChauahan0210' },
        publisher: { '@type': 'Organization', name: 'svg-scroll-draw', url: SITE_URL },
        image: `${URL}/opengraph-image`,
        mainEntityOfPage: { '@type': 'WebPage', '@id': URL },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQ.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
      },
    ],
  };

  return (
    <SiteShell active="/morphing-icons" crumbs={[['Icons', '/icons'], ['Morphing icons', '/morphing-icons']]} kicker="icons / morph">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(jsonLd) }} />
      <div className="cmp fw il">
        <header className="pg-head cmp-head">
          <div>
            <p className="pg-kicker">
              <span>icons / <b>morph</b></span>
              <span>React · Vue · Svelte · Solid · Angular · HTML</span>
            </p>
            <h1 className="pg-title cmp-title fw-title">
              Morphing icons. <span className="dim">{PAIRS} pairs, stroke by stroke.</span>
            </h1>
            <p className="pg-lede">
              Lucide icons that turn into each other: the hamburger menu into an x, play into pause, sun into moon, copy
              into a check, a spinner into a tick. Each stroke travels to its partner; a stroke the other icon does not
              have draws itself in or out. At rest the icon is Lucide’s own SVG, and every pair runs both ways.
            </p>
            <div className="pg-actions">
              <CopyCommand command={INSTALL} />
              <Link href="/icons#morph" className="btn" data-magnetic>Try every pair →</Link>
              <a href="#menu" className="btn" data-magnetic>Menu to X →</a>
            </div>
            <dl className="pg-facts">
              <div><dt>Morph pairs</dt><dd>{PAIRS}</dd></div>
              <div><dt>Groups</dt><dd>{MORPH_GROUPS.length}</dd></div>
              <div><dt>Icons</dt><dd>{COUNT}</dd></div>
              <div><dt>Lucide</dt><dd>{LUCIDE_VERSION}</dd></div>
            </dl>
          </div>
          <aside aria-label="Live: eight morph pairs">
            <MorphShowcase />
          </aside>
        </header>

        <div className="cmp-body">
          <nav className="cmp-toc" aria-label="On this page">
            <p className="cmp-toc-h">on this page</p>
            {toc.map(([id, label], i) => (
              <a key={id} href={`#${id}`} className="cmp-toc-a"><span>{pad(i + 1)}</span>{label}</a>
            ))}
          </nav>
          <div className="cmp-main">
            <section className="cmp-sec" aria-labelledby="menu">
              <div className="tb"><span className="tb-n">{n('menu')}</span><span>hamburger</span></div>
              <h2 id="menu" className="cmp-h2">The animated hamburger menu: menu to X</h2>
              <p className="cmp-p">
                The most asked-for morph. The top and bottom bars swing into the cross and the middle one shrinks into its
                centre; closing runs the same tracks backwards. Keep the open state in your component and pass it as
                {' '}<code className="fw-code">active</code>, so the icon follows the menu however it is closed.
              </p>
              <CodeBox file="MenuButton.tsx">{MENU_REACT}</CodeBox>
              <CodeBox file="MenuButton.vue">{MENU_VUE}</CodeBox>
              <CodeBox file="MenuButton.svelte">{MENU_SVELTE}</CodeBox>
              <CodeBox file="index.html">{MENU_HTML}</CodeBox>
              <p className="cmp-small">
                The pair drawn large, with Solid and Angular too: <Link href="/icons/menu#morph">menu ↔ x →</Link>. A menu
                can also become a <Link href="/icons/arrow-left#morph">back arrow</Link>.
              </p>
            </section>

            <section className="cmp-sec" aria-labelledby="loading">
              <div className="tb"><span className="tb-n">{n('loading')}</span><span>promise</span></div>
              <h2 id="loading" className="cmp-h2">Loading, then done</h2>
              <p className="cmp-p">
                A spinner that turns into a check when a promise resolves. CSS turns the loader; once the work is done the
                current turn finishes, then the ring closes and the check draws. The text beside it changes at once and is a
                {' '}<code className="fw-code">status</code>, so a screen reader hears it. With reduced motion the loader
                stands still and the check replaces it. If the promise fails, the icon goes and the text says so.
              </p>
              <SaveButtonDemo />
              <CodeBox file="SaveButton.tsx">{SAVE_REACT}</CodeBox>
              <CodeBox file="styles.css">{SAVE_CSS}</CodeBox>
            </section>

            <section className="cmp-sec" aria-labelledby="how">
              <div className="tb"><span className="tb-n">{n('how')}</span><span>how</span></div>
              <h2 id="how" className="cmp-h2">How a pair morphs</h2>
              <p className="cmp-p">
                Which stroke becomes which is worked out when the package is built, on svg-scroll-draw’s morph engine,
                so the browser only blends numbers. A stroke drawn the same in both icons stays; one that has moved slides
                (the knob of a switch, the person in user-plus); a stroke a slash breaks opens apart where it crosses (eye
                to eye-off); and a stroke only one icon has, such as a check, a slash or a bell’s rings, draws itself in
                along its length, short arm first for a check, as a hand writes it. A few pairs turn as they go: arrows
                half a turn, a spinner round into its circle.
              </p>
              <p className="cmp-p">
                Give an icon from a <code className="fw-code">/morph</code> entry <code className="fw-code">morphTo</code>.
                {' '}<code className="fw-code">active</code> drives it from your state; without it a click toggles, and
                {' '}<code className="fw-code">trigger</code> also takes <code className="fw-code">hover</code>,
                {' '}<code className="fw-code">scroll</code>, <code className="fw-code">view</code> and
                {' '}<code className="fw-code">loop</code>. Old Lucide names work as <code className="fw-code">morphTo</code>{' '}
                too (<code className="fw-code">{'<Smile morphTo="frown" />'}</code>).
              </p>
            </section>

            {MORPH_GROUPS.map(([g, ps]) => (
              <section key={g} className="cmp-sec" aria-labelledby={slug(g)}>
                <div className="tb"><span className="tb-n">{n(slug(g))}</span><span>{g.toLowerCase()}</span></div>
                <h2 id={slug(g)} className="cmp-h2">{g} <span className="dim">· {ps.length} pairs</span></h2>
                <ul className="mi-list">
                  {ps.map(([a, b]) => (
                    <li key={`${a}--${b}`} className="mi-row">
                      <span className="mi-ends" aria-hidden="true">
                        <span dangerouslySetInnerHTML={{ __html: thumb(a) }} />
                        <span className="mi-to">→</span>
                        <span dangerouslySetInnerHTML={{ __html: thumb(b) }} />
                      </span>
                      <span className="mi-text">
                        <span className="mi-names">
                          <Link href={`/icons/${a}#morph`}>{a}</Link> <span className="il-arrow">↔</span> <Link href={`/icons/${b}#morph`}>{b}</Link>
                        </span>
                        <span className="mi-use">{morphUse(a, b)}</span>
                        <code className="mi-code">{`<${pascal(a)} morphTo="${b}" />`}</code>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <section className="cmp-sec" aria-labelledby="faq">
              <div className="tb"><span className="tb-n">{n('faq')}</span><span>questions</span></div>
              <h2 id="faq" className="cmp-h2">Questions</h2>
              <div className="cmp-faq">
                {FAQ.map((item, i) => (
                  <div key={item.q} className="cmp-q">
                    <span className="cmp-q-n">Q{i + 1}</span>
                    <div>
                      <h3 className="cmp-q-t">{item.q}</h3>
                      <p className="cmp-p">{item.a}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="cmp-small">
                Keep going: <Link href="/icons">{COUNT} icons</Link>, <Link href="/react-animated-icons">animated icons for React</Link>,
                {' '}<Link href="/vue-animated-icons">for Vue</Link>, <Link href="/svelte-animated-icons">for Svelte</Link>, and
                {' '}<Link href="/blog/animate-lucide-icons-react">animating Lucide icons in React</Link>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
