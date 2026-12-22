'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Lenis smooth scroll for the homepage only. Lenis 1.x scrolls the real
 * window, so window.scrollY and CSS scroll timelines keep working and no
 * svg-scroll-draw adapter is needed. Off for reduced-motion users.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    let raf = 0;
    // Whatever has to keep up with the page does so in the same frame; it is told whether it was us that scrolled.
    const loop = (t: number) => { lenis.raf(t); window.dispatchEvent(new CustomEvent('home:scrolled', { detail: lenis.isScrolling === 'smooth' })); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    // Lenis re-measures when <html> resizes, but <html> is `h-full` here and
    // never changes size — while the pinned chapters set their stage heights
    // after mount and grow the page. Without this its scroll limit stays at
    // the first measurement and the page stops short of the end.
    const ro = new ResizeObserver(() => lenis.resize());
    ro.observe(document.body);
    // Keys go the same way as the wheel. The browser would scroll for them on
    // its own time, a frame ahead of everything that hangs in the journey.
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || lenis.isStopped) return;
      const t = e.target instanceof Element ? e.target : document.body;
      if (t.closest('input, textarea, select, dialog, [contenteditable], [role="menu"], [role="listbox"], [role="slider"], [role="tablist"], [role="dialog"]')) return;
      if (e.key === ' ' && t.closest('button, summary, a, [role="button"]')) return;
      for (let p: Element | null = t; p && p !== document.body; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return;
      const screen = window.innerHeight * 0.875;
      const by = ({ ArrowDown: 60, ArrowUp: -60, PageDown: screen, PageUp: -screen, ' ': e.shiftKey ? -screen : screen, Home: -Infinity, End: Infinity } as Record<string, number>)[e.key];
      if (!by) return;
      e.preventDefault();
      lenis.scrollTo(Math.min(lenis.limit, Math.max(0, lenis.targetScroll + by)));
    };
    window.addEventListener('keydown', onKey);
    // The nav's full-screen menu asks for the page to hold still behind it.
    const onHold = (e: Event) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start());
    window.addEventListener('home:hold-scroll', onHold);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('home:hold-scroll', onHold);
      ro.disconnect();
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}
