import Link from 'next/link';

/** The frameworks strip: each one with a page of its own links to it. */
const STRIP: [name: string, href?: string][] = [
  ['React', '/react-scroll-animation'],
  ['Next.js', '/nextjs-scroll-animation'],
  ['Vue', '/vue-scroll-animation'],
  ['Nuxt', '/nuxt-scroll-animation'],
  ['Svelte', '/svelte-scroll-animation'],
  ['Solid', '/solid-scroll-animation'],
  ['Angular', '/angular-scroll-animation'],
  ['Astro', '/astro-scroll-animation'],
  ['Web Components'],
];

export const WorksWith = () => (
  <div className="he-foot" aria-label="Works with">
    <span className="he-foot-k">Works with</span>
    {STRIP.map(([n, href]) =>
      href ? (
        <Link key={n} href={href} className="he-foot-a">
          {n}
        </Link>
      ) : (
        <span key={n}>{n}</span>
      ),
    )}
  </div>
);
