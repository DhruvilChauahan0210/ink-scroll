'use client';
import { memo, useEffect, useRef, useState } from 'react';
import { MorphIcon } from 'svg-scroll-draw-icons/react/morph';
import * as M from 'svg-scroll-draw-icons/morph';
import type { IconData } from 'svg-scroll-draw-icons';
import { pascal } from './snippets';

/** Forty-eight pairs, no icon twice, in the order the field shows them. */
const PAIRS = `menu x|play pause|sun moon|copy check|bell bell-ring|lock lock-open|heart heart-off|eye eye-off
search x|volume-2 volume-x|mail mail-open|wifi wifi-off|star star-off|folder folder-open|mic mic-off|plus minus
loader-circle circle-check|camera camera-off|bookmark bookmark-check|cloud-upload cloud-check|maximize minimize|user-plus user-check|link link-broken|shield shield-check
list layout-grid|phone phone-call|calendar calendar-check|zoom-in zoom-out|lightbulb lightbulb-off|download check|face-slightly-smiling face-slightly-frowning|toggle-left toggle-right
panel-left-close panel-left-open|repeat repeat-1|send check|bluetooth bluetooth-off|image image-off|clipboard clipboard-check|trending-up trending-down|power power-off
video video-off|refresh-cw circle-check|file file-check|pin pin-off|screen-share screen-share-off|badge badge-check|funnel funnel-x|rows-2 columns-2`
  .split(/[|\n]/)
  .map((p) => p.trim().split(' ') as [string, string]);

const data = (name: string) => (M as unknown as Record<string, IconData>)[pascal(name)];

/** How long the first drawing takes, corner to corner; then the pairs start to morph. */
const STEP = 70;
const DRAW = 900;
const HOLD = 2600;

const Cell = memo(function Cell({ pair, delay, ready, on, hot }: { pair: [string, string]; delay: number; ready: boolean; on: boolean; hot: boolean }) {
  return (
    <span className={`if-cell${hot ? ' is-hot' : ''}`}>
      {ready ? (
        <MorphIcon icon={data(pair[0])} morphTo={pair[1]} active={on} duration={520} strokeWidth={1.5} />
      ) : (
        <MorphIcon icon={data(pair[0])} trigger="mount" duration={DRAW} delay={delay} strokeWidth={1.5} />
      )}
    </span>
  );
});

/**
 * The opening of /icons: a field of icons that draws itself from one corner,
 * then morphs in waves, and under the pointer. Decoration: the gallery below
 * has every icon as a button, so this is hidden from assistive technology.
 */
export function IconField() {
  const root = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(8);
  const [ready, setReady] = useState(false);
  const [on, setOn] = useState<boolean[]>(() => PAIRS.map(() => false));
  const [hot, setHot] = useState(-1);

  useEffect(() => {
    const el = root.current!;
    const size = () => setCols(getComputedStyle(el).gridTemplateColumns.split(' ').length);
    size();
    const watch = new ResizeObserver(size);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), DRAW + 13 * STEP + 200);
    return () => clearTimeout(t);
  }, []);

  // A wave: each diagonal turns a moment after the one before it. Only while it can be seen.
  useEffect(() => {
    if (!ready || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    let seen = false;
    let at = 0;
    const last = cols - 1 + Math.ceil(PAIRS.length / cols) - 1;
    const turn = () => {
      setOn((s) => s.map((v, i) => ((i % cols) + Math.floor(i / cols) === at ? !v : v)));
      at = at === last ? 0 : at + 1;
      timer = window.setTimeout(turn, at ? 110 : HOLD);
    };
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === seen) return;
      seen = e.isIntersecting;
      clearTimeout(timer);
      if (seen) timer = window.setTimeout(turn, 500);
    });
    watch.observe(root.current!);
    return () => {
      watch.disconnect();
      clearTimeout(timer);
    };
  }, [ready, cols]);

  const point = (e: React.PointerEvent) => {
    const cell = (e.target as Element).closest('.if-cell');
    const i = cell ? [...root.current!.children].indexOf(cell) : -1;
    if (i === hot) return;
    setHot(i);
    if (i >= 0 && ready) setOn((s) => s.map((v, k) => (k === i ? !v : v)));
  };

  return (
    <div ref={root} className="if" aria-hidden="true" onPointerOver={point} onPointerLeave={() => setHot(-1)}>
      {PAIRS.map((p, i) => (
        <Cell key={p[0]} pair={p} delay={((i % cols) + Math.floor(i / cols)) * STEP} ready={ready} on={on[i]} hot={i === hot} />
      ))}
    </div>
  );
}
