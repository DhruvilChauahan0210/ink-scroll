'use client';

import { useEffect, useRef, useState } from 'react';
import { annotate, annotationGroup, type AnnotationConfig } from 'svg-scroll-draw/annotate';

/** The seven types, each on a word of the sentence below, in the order they are drawn. */
const MARKS: Array<{ word: string; config: AnnotationConfig }> = [
  { word: 'underline', config: { type: 'underline', color: 'var(--color-firecracker-orange)', padding: 3 } },
  { word: 'box', config: { type: 'box', padding: [2, 6] } },
  { word: 'circle', config: { type: 'circle', color: 'var(--color-firecracker-orange)', padding: [4, 10] } },
  { word: 'highlight', config: { type: 'highlight', color: 'rgba(255, 201, 0, 0.55)' } },
  { word: 'strike-through', config: { type: 'strike-through' } },
  { word: 'crossed-off', config: { type: 'crossed-off', color: 'var(--color-firecracker-orange)' } },
  { word: 'bracketed', config: { type: 'bracket', brackets: ['left', 'right'], padding: [2, 4] } },
];

/**
 * The seven annotation types on one sentence. "On scroll" hands each to the
 * scroll (`scroll: true`), every word a little later than the one before;
 * "On show()" plays them as an annotationGroup, as rough-notation would, and
 * Replay plays the group again.
 */
export function AnnotateDemo() {
  const words = useRef<Array<HTMLSpanElement | null>>([]);
  const [mode, setMode] = useState<'scroll' | 'show'>('scroll');
  const [run, setRun] = useState(0);

  useEffect(() => {
    const list = MARKS.map(({ config }, i) =>
      annotate(words.current[i]!, {
        ...config,
        seed: 11 + i,
        ...(mode === 'scroll'
          ? { scroll: true, start: `top ${96 - i * 4}%`, end: `top ${66 - i * 4}%` }
          : { animationDuration: 600 }),
      }),
    );
    if (mode === 'scroll') list.forEach((a) => a.show());
    else annotationGroup(list).show();
    return () => list.forEach((a) => a.remove());
  }, [mode, run]);

  const button = (on: boolean) =>
    `px-3 py-1.5 text-[12px] font-mono border border-graphite-border/40 ${on ? 'bg-pitch-black text-light-linen' : 'text-pitch-black'}`;

  return (
    <figure className="border border-graphite-border/30 p-5 sm:p-7 m-0 mb-4 text-pitch-black">
      <p className="relative text-lg sm:text-xl leading-[2.4] m-0">
        {MARKS.map(({ word }, i) => (
          <span key={word}>
            {i === 0 ? 'An ' : i === MARKS.length - 1 ? ' and a line ' : i === 1 ? ', a ' : ', a '}
            <span ref={(el) => { words.current[i] = el; }}>{word}</span>
            {i === MARKS.length - 1 ? '.' : ''}
          </span>
        ))}
      </p>
      <figcaption className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-graphite-border">
        <span className="mr-1">Drawn</span>
        <button type="button" aria-pressed={mode === 'scroll'} className={button(mode === 'scroll')} onClick={() => setMode('scroll')}>
          on scroll
        </button>
        <button type="button" aria-pressed={mode === 'show'} className={button(mode === 'show')} onClick={() => setMode('show')}>
          on show()
        </button>
        {mode === 'show' && (
          <button type="button" className={button(false)} onClick={() => setRun((n) => n + 1)}>
            Replay
          </button>
        )}
        <span className="ml-auto">
          {mode === 'scroll' ? 'scroll: true, each word a little later' : 'annotationGroup([...]).show()'}
        </span>
      </figcaption>
    </figure>
  );
}
