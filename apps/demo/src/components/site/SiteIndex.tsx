import type { CSSProperties } from 'react';
import Link from 'next/link';
import { INDEX, type SiteLink } from './sitemap';

const SPONSOR = 'https://github.com/sponsors/DhruvilChauahan0210';

/** The project's places off this site: the sheet's parts list has them on every other page. */
const ELSEWHERE: SiteLink[] = [
  { href: 'https://github.com/DhruvilChauahan0210/ink-scroll', label: 'GitHub' },
  { href: 'https://www.npmjs.com/package/svg-scroll-draw', label: 'npm' },
  { href: 'https://scrollfx-ui.vercel.app', label: 'scrollfx' },
  { href: 'https://human-ink-ui.vercel.app', label: 'Human Ink' },
];

/** Columns each register rules its page into, so that its links fill it; never more than eight rows. */
const COLUMNS: Record<string, number> = { sections: 5, tools: 4, frameworks: 3, compare: 5, resources: 4 };
const MAX_ROWS = 8;

/**
 * The same index as registers of the homepage's drawing sheet (SignOff's
 * `index`): one open at a time, each a page of the same size ruled into as many
 * cells as it has links. The first link takes what is left over. Plain
 * `<details>`, so it opens without a script and by the browser's own find.
 */
function Registers() {
  return INDEX.map((g, i) => {
    const links = g.key === 'resources' ? [...g.links, ...ELSEWHERE] : g.links;
    const columns = Math.max(COLUMNS[g.key] ?? 4, Math.ceil(links.length / MAX_ROWS));
    const rows = Math.ceil(links.length / columns);
    const ruled = { '--c': columns, '--r': rows, '--first': rows * columns - links.length + 1 } as CSSProperties;
    return (
      <details key={g.key} name="site-index" open={i === 0} className={`so-ix-g so-ix-${g.key}`}>
        <summary className="so-ix-flag">
          {g.title} <span className="so-ix-n">{links.length}</span>
        </summary>
        <ul className="so-ix-page" style={ruled}>
          {links.map((l) => (
            <li key={l.href}>
              {l.href.startsWith('/') ? (
                <Link className="so-ix-a" href={l.href}>{l.label}</Link>
              ) : (
                <a className="so-ix-a" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} <span className="so-pl-ext" aria-hidden="true">↗</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </details>
    );
  });
}

/**
 * Every page, in one band under the drawing sheet. The sheet's parts list keeps
 * its twelve hand-ruled links; this is the plain index beside it, so any page is
 * one click from any other. On the homepage it is part of the sheet (`sheet`).
 * Server-rendered: no JavaScript ships for it.
 */
export function SiteIndex({ sheet }: { sheet?: boolean }) {
  if (sheet) return <Registers />;
  return (
    <nav className="site-index" aria-label="Site index">
      <p className="site-index-k">Index — every page</p>
      <div className="site-index-cols">
        {INDEX.map((g) => (
          <div key={g.key} className={`site-index-col site-index-${g.key}`}>
            <p className="site-index-h">{g.title}</p>
            <ul>
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="site-index-support">
        From the same maker:{' '}
        <a href="https://human-ink-ui.vercel.app" rel="noopener">Human Ink ↗</a>, hand-drawn circles, arrows and notes that
        draw on scroll, with a skill for coding agents (<a href="https://github.com/DhruvilChauahan0210/human-ink" rel="noopener">GitHub ↗</a>), and{' '}
        <a href="https://github.com/DhruvilChauahan0210/scrollfx" rel="noopener">scrollfx ↗</a>, sections for React built on this library.
      </p>
      <p className="site-index-support">
        Free and MIT. If it saves you time,{' '}
        <a href={SPONSOR} rel="noopener">sponsor it on GitHub ↗</a>
      </p>
    </nav>
  );
}
