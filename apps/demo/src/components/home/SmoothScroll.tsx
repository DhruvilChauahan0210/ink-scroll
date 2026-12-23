'use client';

import { useEffect } from 'react';
import { smoothScroll } from 'svg-scroll-draw/smooth';

/**
 * The site's smooth scroll is the library's own, `svg-scroll-draw/smooth`. It
 * moves the real scroll position, so window.scrollY, sticky and CSS scroll
 * timelines keep working, and it eases nothing for reduced-motion users.
 *
 * `journey`: on the homepage, what hangs in the drawn journey has to keep up
 * with the page in the same frame. There this runs the frames itself, scrolls
 * first, and then tells it (`home:scrolled`), with whether it was us that did.
 */
export function SmoothScroll({ journey = false }: { journey?: boolean }) {
  useEffect(() => {
    const scroll = smoothScroll({ autoRaf: !journey });
    let raf = 0;
    const loop = (t: number) => {
      const ours = scroll.getState().moving;
      scroll.raf(t);
      window.dispatchEvent(new CustomEvent('home:scrolled', { detail: ours }));
      raf = requestAnimationFrame(loop);
    };
    if (journey) raf = requestAnimationFrame(loop);
    // The nav's full-screen menu asks for the page to hold still behind it.
    const onHold = (e: Event) => ((e as CustomEvent<boolean>).detail ? scroll.stop() : scroll.start());
    window.addEventListener('home:hold-scroll', onHold);
    return () => {
      window.removeEventListener('home:hold-scroll', onHold);
      cancelAnimationFrame(raf);
      scroll.destroy();
    };
  }, [journey]);
  return null;
}
