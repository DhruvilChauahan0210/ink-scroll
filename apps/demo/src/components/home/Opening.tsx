'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { arrive, garage, listen, plate } from './journey/garage';
import { bridge } from './openings/bridge';
import { runPinned } from './openings/pinned';
import { runway } from './openings/runway';
import { terminal } from './openings/terminal';

/**
 * Chapter 00's drawing. Whoever goes by road starts on a bridge, whoever flies
 * on a runway, and the train at a terminal: three places that have nothing in
 * common but thirty-two lines, the first of which is there as the page opens.
 */

const RM = '(prefers-reduced-motion: reduce)';
const watchReduced = (cb: () => void) => {
  const mq = window.matchMedia(RM);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useReduced = () => useSyncExternalStore(watchReduced, () => window.matchMedia(RM).matches, () => false);
const WAYS = { road: bridge, air: runway, rail: terminal };
/** By road, by air or by rail; nothing until the page is alive and knows. */
const useWay = () => useSyncExternalStore<keyof typeof WAYS | ''>(listen, () => (garage.ride.flies ? 'air' : garage.ride.rails ? 'rail' : 'road'), () => '');

export function Opening({ stage, gzipKb }: { stage: string; gzipKb: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const reduced = useReduced();
  const way = useWay();

  useEffect(() => { plate.number = `${gzipKb}`; arrive(); }, [gzipKb]);
  useEffect(() => (svg.current && way ? runPinned(svg.current, stage, reduced, WAYS[way](reduced)) : undefined), [stage, reduced, way]);

  return (
    <>
      <div className="he-sky" aria-hidden="true" />
      <svg ref={svg} className="br" data-way={way || undefined} aria-hidden="true" focusable="false">
        <g className="br-land jn-svg" />
        <g className="br-all jn-svg" />
        <g key={way} className="br-note">
          <circle r="3.4" />
          <path d={way === 'air' ? 'M0 0L24 -54H222' : 'M0 0L-24 -54H-216'} />
          <text x={way === 'air' ? 26 : -216} y={-64}>Scroll to draw <tspan>the rest ↓</tspan></text>
        </g>
      </svg>
    </>
  );
}
