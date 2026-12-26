/**
 * Fig. 1 — the same dashed line drawn both ways, stopped part way.
 *
 * Every row is live SVG, not a picture of one: the second row really has the
 * drawing's dash in place of its own, and the last really is masked by the
 * pen above it.
 */
const D = 'C 90 -34, 170 34, 250 0 S 380 -22, 408 0';
const at = (y: number) => `M20 ${y} ${D.replace(/(-?\d+) (-?\d+)/g, (_, x: string, dy: string) => `${x} ${y + Number(dy)}`)}`;
const DRAWN = 0.6;

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 5 } as const;
const pen = { pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: 1 - DRAWN } as const;

export function DashMaskFigure() {
  return (
    <figure className="stk-fig dshf">
      <svg
        viewBox="0 0 428 352"
        role="img"
        aria-label={`Four rows. A dashed line. The same line drawn to ${DRAWN * 100}% with stroke-dashoffset: it is solid. A solid white pen on black, drawn to ${DRAWN * 100}%. The dashed line masked by that pen: drawn to ${DRAWN * 100}%, and dashed.`}
      >
        <text className="dshf-k" x="8" y="14">the line, stroke-dasharray: 14 10</text>
        <path className="dshf-ink" d={at(48)} {...line} strokeDasharray="14 10" />

        <text className="dshf-k" x="8" y="104">drawn with its own dash</text>
        <text className="dshf-n" x="420" y="104" textAnchor="end">the dashes are gone</text>
        <path className="dshf-ink" d={at(138)} {...line} {...pen} />

        <text className="dshf-k" x="8" y="194">the pen, in a mask</text>
        <text className="dshf-n" x="420" y="194" textAnchor="end">a solid copy, drawn the same way</text>
        <rect className="dshf-mask" x="8" y="204" width="412" height="48" />
        <path d={at(228)} {...line} stroke="#fff" strokeWidth={6} {...pen} />

        <text className="dshf-k" x="8" y="284">the line, through that mask</text>
        <text className="dshf-n" x="420" y="284" textAnchor="end">drawn, and still dashed</text>
        <mask id="dshf-pen" maskUnits="userSpaceOnUse" x="8" y="290" width="412" height="60">
          <path d={at(318)} {...line} stroke="#fff" strokeWidth={6} {...pen} />
        </mask>
        <g mask="url(#dshf-pen)">
          <path className="dshf-ink" d={at(318)} {...line} strokeDasharray="14 10" />
        </g>
      </svg>
      <figcaption className="stk-cap">
        Fig. 1 — a line stopped at {DRAWN * 100}%. The usual trick needs the dash for the drawing, so the line’s own
        dashes are lost. Put a solid copy in a mask and draw that instead: the dashed line is only uncovered.
      </figcaption>
    </figure>
  );
}
