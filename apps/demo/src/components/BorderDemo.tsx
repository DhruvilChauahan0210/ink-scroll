'use client';

import { useState } from 'react';
import { ScrollBorder } from 'svg-scroll-draw/border/react';

const ORANGE = 'var(--color-firecracker-orange)';

/**
 * The three modes of `svg-scroll-draw/border`, each on a card and a button:
 * `draw` traces the card in as it scrolls into view (or with the scroll, after
 * "scrub"), `hover` draws on hover or keyboard focus (one crisp, one
 * hand-drawn), `beam` runs a stretch of light round a card and a pill. Built
 * with the React wrapper, so the page dogfoods `<ScrollBorder>`.
 */
export function BorderDemo() {
  const [scrub, setScrub] = useState(false);
  const [run, setRun] = useState(0);

  const button = (on: boolean) =>
    `px-3 py-1.5 text-[12px] font-mono border border-graphite-border/40 ${on ? 'bg-pitch-black text-light-linen' : 'text-pitch-black'}`;
  const label = 'font-mono text-[11px] uppercase tracking-wider text-graphite-border m-0 mb-2';
  const card = 'rounded-2xl border border-graphite-border/25 bg-light-linen/60 p-4 min-h-[148px] flex flex-col';

  return (
    <figure className="border border-graphite-border/30 p-5 sm:p-7 m-0 mb-4 text-pitch-black">
      <div className="grid gap-5 sm:grid-cols-3">
        <ScrollBorder key={`draw-${scrub}-${run}`} className={card} color={ORANGE} scrub={scrub} duration={1400} data-demo="draw">
          <p className={label}>draw</p>
          <p className="text-sm leading-snug m-0">
            {scrub ? 'Follows the scroll: scroll back and it undraws.' : 'Traces itself in as the card scrolls into view.'}
          </p>
          <span className="mt-auto pt-3 font-mono text-[11px] text-graphite-border">{scrub ? '{ scrub: true }' : '{ }'}</span>
        </ScrollBorder>

        <div className={card} data-demo="hover">
          <p className={label}>hover</p>
          <p className="text-sm leading-snug m-0 mb-3">Draws on hover or focus, undraws after.</p>
          <div className="mt-auto flex flex-wrap gap-2">
            <ScrollBorder as="button" mode="hover" color={ORANGE} inset="on" className="rounded-full border border-graphite-border/40 px-4 py-2 text-sm text-pitch-black">
              Get started
            </ScrollBorder>
            <ScrollBorder as="button" mode="hover" roughness={1.4} seed={7} duration={600} className="rounded-md border border-transparent px-4 py-2 text-sm text-pitch-black">
              Hand-drawn
            </ScrollBorder>
          </div>
        </div>

        <ScrollBorder className={`${card} bg-pitch-black text-light-linen`} mode="beam" color={['#ff5a1f', '#ffd400', '#ff5a1f']} width={2} beamLength={0.25} speed={180} data-demo="beam">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-linen/60 m-0 mb-2">beam</p>
          <p className="text-sm leading-snug m-0 mb-3">A stretch of light runs round it, for as long as it is on the page.</p>
          <ScrollBorder as="button" mode="beam" beamLength={36} speed={120} className="mt-auto self-start rounded-full border border-light-linen/25 px-4 py-1.5 text-sm">
            Upgrade
          </ScrollBorder>
        </ScrollBorder>
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-graphite-border">
        <span className="mr-1">Draw</span>
        <button type="button" aria-pressed={!scrub} className={button(!scrub)} onClick={() => setScrub(false)}>
          into view
        </button>
        <button type="button" aria-pressed={scrub} className={button(scrub)} onClick={() => setScrub(true)}>
          scrub
        </button>
        <button type="button" className={button(false)} onClick={() => setRun((n) => n + 1)}>
          Replay
        </button>
        <span className="ml-auto">Hover or tab to the buttons; reduced motion shows the outlines finished and stops the beam.</span>
      </figcaption>
    </figure>
  );
}
