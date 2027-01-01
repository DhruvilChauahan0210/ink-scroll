import { NIBS, type Nib } from './pen';
import { MAX_CHARS } from './layout';
import { SLUG } from './code';
import { BACKDROPS, type Backdrop } from '@/lib/animation-export';

/**
 * A link that writes a name when it is opened.
 *
 * What is written sits after the #, which a browser keeps to itself: it is
 * never sent to a server, and every link is the same page to a search engine.
 * Only typed text goes in a link. A signature drawn by hand stays on the
 * device, because a link can be passed on and a signature should not be.
 */

export type Shared = { text: string; nib: Nib; ink: string | null; paper: Backdrop };

const KEY = 'write';

export function linkFor(origin: string, s: Shared): string {
  const q = new URLSearchParams({ [KEY]: s.text, pen: s.nib, paper: s.paper });
  if (s.ink) q.set('ink', s.ink.replace('#', ''));
  return `${origin}/${SLUG}#${q}`;
}

/** What a link asks for, each part checked; null for any other #. */
export function readLink(hash: string): Shared | null {
  if (!hash.startsWith(`#${KEY}=`)) return null;
  const q = new URLSearchParams(hash.slice(1));
  const text = (q.get(KEY) ?? '').slice(0, MAX_CHARS);
  if (!text.trim()) return null;
  const ink = q.get('ink') ?? '';
  return {
    text,
    nib: NIBS.find(([k]) => k === q.get('pen'))?.[0] ?? 'fountain',
    ink: /^[0-9a-f]{6}$/i.test(ink) ? `#${ink.toLowerCase()}` : null,
    paper: BACKDROPS.find(([k]) => k === q.get('paper'))?.[0] ?? 'white',
  };
}
