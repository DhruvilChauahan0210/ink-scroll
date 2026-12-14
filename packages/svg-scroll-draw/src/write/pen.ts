/**
 * `svg-scroll-draw/write/pen`: a pen tip for `scrollWrite`.
 *
 *   import { scrollWrite } from 'svg-scroll-draw/write';
 *   import { writePen } from 'svg-scroll-draw/write/pen';
 *   scrollWrite('#title', { pen: writePen() });
 *
 * A small marker rides the stroke being written: it is in the line's own
 * <svg>, in its own units, so it is placed with `getPointAtLength` and needs
 * no screen maths. (scrollFollow would do the same through an engine of its
 * own and the matrices that put an HTML element on a path: about 4 KB, for
 * one more circle.) While the pen is lifted between letters, words and lines
 * it glides from where it left off to where it starts next. Before the first
 * stroke and after the last, nothing is being written, so the marker is hidden.
 *
 * An entry of its own: pages that do not ask for a pen do not load it.
 */
import type { WritePen } from './index';

export interface WritePenOptions {
  /**
   * What rides the pen: an SVG element, copied, with its (0, 0) at the tip, so
   * a nib is drawn pointing at the origin. Default a dot.
   */
  marker?: SVGElement;
  /** The built-in dot's radius, in px. Default 1.5 × the line's stroke width. */
  radius?: number;
  /** The built-in dot's colour. Default: the ink's. */
  color?: string;
}

export function writePen(options: WritePenOptions = {}): WritePen {
  return (svg, paths, spans) => {
    const tip = svg.appendChild(document.createElementNS(svg.namespaceURI, 'g'));
    tip.setAttribute('aria-hidden', 'true');
    tip.setAttribute('data-write-pen', '');
    tip.setAttribute('visibility', 'hidden');
    if (options.marker) tip.appendChild(options.marker.cloneNode(true));
    else {
      const dot = tip.appendChild(document.createElementNS(svg.namespaceURI, 'circle'));
      dot.setAttribute('r', String(options.radius ?? 1.5 * parseFloat(svg.getAttribute('stroke-width') || '2')));
      dot.setAttribute('fill', options.color ?? svg.getAttribute('stroke') ?? 'currentColor');
      dot.setAttribute('stroke', 'none');
    }
    const lengths = paths.map((p) => p.getTotalLength());
    const ends = paths.map((p, i) => [p.getPointAtLength(0), p.getPointAtLength(lengths[i])]);
    let placed = '';
    return {
      move(alpha) {
        // The last stroke the pen has reached.
        let i = spans.length;
        while (i-- && spans[i][0] > alpha);
        const writing = alpha > 0 && alpha < 1 && i >= 0;
        tip.setAttribute('visibility', writing ? 'visible' : 'hidden');
        if (!writing) return;
        const [from, to] = spans[i];
        let x: number;
        let y: number;
        if (alpha <= to) {
          ({ x, y } = paths[i].getPointAtLength((to > from ? (alpha - from) / (to - from) : 1) * lengths[i]));
        } else {
          // Lifted: on the way from this stroke's end to the next one's start.
          const a = ends[i][1];
          const b = ends[i + 1][0];
          const t = (alpha - to) / (spans[i + 1][0] - to);
          x = a.x + (b.x - a.x) * t;
          y = a.y + (b.y - a.y) * t;
        }
        const at = `translate(${Math.round(x * 100) / 100} ${Math.round(y * 100) / 100})`;
        if (at !== placed) tip.setAttribute('transform', (placed = at));
      },
      destroy: () => tip.remove(),
    };
  };
}
