'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent as Press, type ReactNode } from 'react';
import { strokeD } from './code';
import type { Point } from './layout';
import { pieceD, swell, type Hand, type HandStroke, type Nib } from './pen';

/**
 * A sheet to sign on, with a finger, a pen or a mouse.
 *
 * While the hand writes, the ink is drawn on a canvas by the same functions
 * that write the file (pen.ts), so nothing shifts when it is replayed. Once
 * the hand has been still for REST ms the signature is handed over and
 * `children`, the replay, shows in its place. Touching the sheet again brings
 * the ink back and adds to it, so an i can still be dotted.
 */
const REST = 1000;
/** Points closer than this, in px, say nothing new. */
const NEAR = 1.2;
const MOST = 5000;

export function SignPad({ hand, onHand, nib, width, ink, children }: {
  hand: Hand | null;
  onHand: (h: Hand | null) => void;
  nib: Nib;
  width: number;
  ink: string;
  children: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<HandStroke[]>([]);
  const now = useRef<HandStroke | null>(null);
  const t0 = useRef(0);
  const raf = useRef(0);
  const rest = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [writing, setWriting] = useState(false);

  const paint = useCallback(() => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(c.clientWidth * dpr);
    const h = Math.round(c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = ink;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of now.current ? [...strokes.current, now.current] : strokes.current) {
      const parts = nib === 'even'
        ? [{ d: strokeD(s.pts, 0, 0), width }]
        : swell(s.pts, width, 1.8, s.at).map((p) => ({ d: pieceD(p, 0, 0), width: p.width }));
      // A canvas draws nothing for a line of no length, where an SVG draws its round cap.
      const dot = s.pts.length === 1 ? 'l0.01 0' : '';
      for (const p of parts) {
        ctx.lineWidth = p.width;
        ctx.stroke(new Path2D(p.d + dot));
      }
    }
  }, [ink, nib, width]);

  useEffect(() => () => { clearTimeout(rest.current); cancelAnimationFrame(raf.current); }, []);

  const soon = () => { cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(paint); };
  const at = (e: { clientX: number; clientY: number; timeStamp: number }, box: DOMRect): [Point, number] =>
    [[e.clientX - box.left, e.clientY - box.top], (e.timeStamp - t0.current) / 1000];

  function down(e: Press<HTMLCanvasElement>) {
    if (e.button !== 0 || now.current) return;
    e.preventDefault();
    clearTimeout(rest.current);
    if (!writing) {
      // The sheet may have changed size since: the ink moves with it.
      const k = hand ? e.currentTarget.clientWidth / (hand.sheet || 1) : 1;
      strokes.current = (hand?.strokes ?? []).map((s) => (k === 1 ? s : { ...s, pts: s.pts.map(([x, y]): Point => [x * k, y * k]) }));
    }
    const prev = strokes.current[strokes.current.length - 1];
    // A new sitting carries the clock on from the last stroke, a short lift later.
    if (!writing) t0.current = e.timeStamp - (prev ? (prev.at[prev.at.length - 1] + 0.3) * 1000 : 0);
    const [p, t] = at(e, e.currentTarget.getBoundingClientRect());
    now.current = { pts: [p], at: [t] };
    e.currentTarget.setPointerCapture(e.pointerId);
    setWriting(true);
    soon();
  }

  function move(e: Press<HTMLCanvasElement>) {
    const s = now.current;
    if (!s) return;
    const box = e.currentTarget.getBoundingClientRect();
    const all = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const q of all.length ? all : [e.nativeEvent]) {
      const [p, t] = at(q, box);
      const last = s.pts[s.pts.length - 1];
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) < NEAR || s.pts.length > MOST) continue;
      s.pts.push(p);
      s.at.push(Math.max(t, s.at[s.at.length - 1] + 0.001));
    }
    soon();
  }

  function up(e: Press<HTMLCanvasElement>) {
    const s = now.current;
    if (!s) return;
    now.current = null;
    strokes.current = [...strokes.current, s];
    soon();
    const sheet = e.currentTarget.clientWidth;
    rest.current = setTimeout(() => {
      onHand({ strokes: strokes.current, sheet });
      setWriting(false);
    }, REST);
  }

  function undo() {
    clear((writing ? strokes.current : hand?.strokes ?? []).slice(0, -1), writing ? undefined : hand?.sheet);
  }

  function clear(left: HandStroke[] = [], sheet = canvas.current?.clientWidth ?? 0) {
    clearTimeout(rest.current);
    strokes.current = left;
    now.current = null;
    setWriting(false);
    onHand(left.length ? { strokes: left, sheet } : null);
  }

  const blank = !hand && !writing;
  return (
    <>
      {!writing && hand ? children : null}
      {blank ? (
        <p className="hwg-sign-hint" aria-hidden="true"><b>Sign here</b><span>with your finger or mouse</span></p>
      ) : null}
      <canvas
        ref={canvas} className={`hwg-pad${writing ? ' is-on' : ''}`}
        role="img" aria-label="A sheet to sign on with a finger, a pen or a mouse. To use the keyboard, choose Type your name."
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      />
      {blank ? null : (
        <span className="hwg-sign-tools">
          <button type="button" className="hwg-btn" onClick={undo}>Undo</button>
          <button type="button" className="hwg-btn" onClick={() => clear()}>Clear</button>
        </span>
      )}
    </>
  );
}
