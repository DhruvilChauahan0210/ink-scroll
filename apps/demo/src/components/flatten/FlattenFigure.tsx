import { geometry, parsePath, writeD, type Pt } from '../pathedit/path-data';
import { flattenPath } from './flatten-path';
import { apply, parseTransform } from './matrix';

/**
 * What flattening does, drawn by the flattener itself: one square, its
 * transform, and the same square with the corners where the transform put them.
 */

const D = 'M0 0 H80 V80 H0 Z';
const TRANSFORM = 'translate(230 40) rotate(30)';
const m = parseTransform(TRANSFORM)!;
const from = parsePath(D).segs;
const to = flattenPath(from, m, 1).segs;
const corners = geometry(to).slice(0, 4).map((g) => g.end);
const after = writeD(to);
/** Where each corner's label sits, from the corner. */
const OFF: [number, number, 'start' | 'middle' | 'end'][] = [[0, -10, 'middle'], [10, 4, 'start'], [0, 20, 'middle'], [-10, 4, 'end']];
const pt = ([x, y]: Pt) => `${x} ${y}`;

export function FlattenFigure() {
  const mid = apply(m, [40, 40]);
  return (
    <figure className="stk-fig fltf">
      <svg viewBox="0 0 420 270" role="img" aria-label={`A square from 0 0 to 80 80 with transform ${TRANSFORM}, and the same square written as the path ${after}, with no transform.`}>
        <g transform="translate(24 34)">
          <g className="fltf-pencil" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M0 -10 V186 M-10 0 H380" />
            <path d={D} strokeDasharray="4 4" strokeWidth="1.5" />
            <path d={`M40 40 Q${mid[0] / 2 + 10} 20 ${mid[0]} ${mid[1]}`} strokeDasharray="2 4" />
          </g>
          <g className="fltf-ink">
            <path d={after} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            {corners.map((c) => <circle key={pt(c)} cx={c[0]} cy={c[1]} r="3" fill="currentColor" />)}
          </g>
          {corners.map((c, i) => (
            <text key={pt(c)} x={c[0] + OFF[i][0]} y={c[1] + OFF[i][1]} textAnchor={OFF[i][2]} className="is-strong">{pt(c)}</text>
          ))}
          <text x="5" y="-6">0 0</text>
          <text x="5" y="96">80 × 80</text>
          <text x="-14" y="212">d=&quot;{D}&quot; {TRANSFORM}</text>
          <text x="-14" y="230" className="is-strong">d=&quot;{after}&quot;</text>
        </g>
      </svg>
      <figcaption className="stk-cap">
        Fig. 1 — written by the flattener. Dashed: the square’s own numbers. Solid: where its transform draws it, and the
        numbers that say so without one. H and V became L, since those sides are no longer level.
      </figcaption>
    </figure>
  );
}
