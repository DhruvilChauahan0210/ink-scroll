'use client';

import { useEffect, useRef, useState } from 'react';
import scrollama from 'svg-scroll-draw/scrollama';

/** Four steps, each drawing one part of the chart with `data-draw`. */
const STEPS = [
  { title: 'The axes', text: 'Step one draws the frame as it scrolls past the line halfway down the window.', draw: '#sd-axes' },
  { title: 'The first series', text: 'Each step draws its own shapes across its own progress, and undraws them scrolling back.', draw: '#sd-a' },
  { title: 'The second series', text: 'onStepEnter, onStepExit and onStepProgress fire as scrollama fires them, in the same order.', draw: '#sd-b' },
  { title: 'The point', text: 'Jump past a step and its shapes are drawn anyway: the drawing follows the scroll, not the callbacks.', draw: '#sd-call' },
];

const A = 'M40 160 C80 150 100 120 140 118 S200 70 240 64 290 40 300 36';
const B = 'M40 170 C90 168 120 160 150 150 S220 140 250 120 290 110 300 104';

/**
 * Scrollytelling in the docs: a sticky chart beside four steps. Each step
 * draws its part of the chart (`data-draw`), the rail along the top is shared
 * by all four (`draw`), and the caption reports the callbacks.
 */
export function ScrollamaDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [said, setSaid] = useState('Scroll the steps past the middle of the window.');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = root.current!;
    const s = scrollama()
      .setup({ step: el.querySelectorAll('[data-sd-step]'), offset: 0.5, progress: true, draw: el.querySelector('#sd-rail')! })
      .onStepEnter(({ index, direction }) => {
        setActive(index);
        setSaid(`onStepEnter: step ${index + 1}, going ${direction ?? 'nowhere yet'}`);
      })
      .onStepExit(({ index, direction }) => {
        setActive((now) => (now === index ? null : now));
        setSaid(`onStepExit: step ${index + 1}, going ${direction}`);
      })
      .onStepProgress(({ progress: p }) => setProgress(p));
    return () => {
      s.destroy();
    };
  }, []);

  const ink = 'var(--color-firecracker-orange)';

  return (
    <figure ref={root} className="border border-graphite-border/30 m-0 mb-4 text-pitch-black">
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.15fr]">
        <div className="px-5 sm:px-6">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              data-sd-step=""
              data-draw={step.draw}
              className={`my-[30vh] first:mt-[22vh] last:mb-[28vh] border p-4 transition-colors duration-300 ${
                active === i ? 'border-firecracker-orange' : 'border-graphite-border/30'
              }`}
            >
              <p className="font-mono text-[11px] text-graphite-border m-0 mb-1">Step {i + 1}</p>
              <p className="text-[15px] font-semibold m-0 mb-1">{step.title}</p>
              <p className="text-[13px] leading-relaxed text-graphite-border m-0">{step.text}</p>
            </div>
          ))}
        </div>
        <div className="order-first sm:order-none sticky top-14 sm:top-20 self-start bg-light-linen border-b sm:border-b-0 sm:border-l border-graphite-border/30 p-4 sm:p-5 z-[1]">
          <svg viewBox="0 0 320 200" className="w-full h-auto block" role="img" aria-label="A line chart drawn step by step">
            <path id="sd-rail" d="M20 12H300" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
            <path id="sd-axes" d="M40 30V180H300M40 140H46M40 100H46M40 60H46M100 180V174M170 180V174M240 180V174" fill="none" stroke="currentColor" strokeWidth="2" />
            <path id="sd-a" d={A} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path id="sd-b" d={B} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
            <g id="sd-call" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round">
              <circle cx="240" cy="64" r="13" />
              <path d="M226 96L236 78" />
            </g>
          </svg>
          <figcaption className="mt-3 font-mono text-[11px] leading-relaxed text-graphite-border">
            <span className="block text-pitch-black" aria-live="polite">{said}</span>
            <span className="block">onStepProgress: {progress.toFixed(2)}</span>
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
