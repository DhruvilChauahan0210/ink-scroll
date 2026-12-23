import './hero.css';
import Link from 'next/link';
import { CopyCommand } from './CopyCommand';
import { LINES } from './art/acts';
import { CarSwitch, Garage } from './Garage';
import { Opening } from './Opening';
import { COMPETITORS } from '@/data/competitors';

type Props = { gzipKb: number; unitTests: number; browserTests: number };

/**
 * Chapter 00 — the hero. For whoever drives, a bridge made of nothing but
 * straight lines; for whoever flies, a runway, and what is painted on it; and for
 * the train, the iron of a terminal. The first line crosses the screen in red
 * under the headline; the scroll draws the rest, comes round to whoever travels,
 * and goes out after them into the next chapter. What the journey is made in can be changed from the bar at the foot of
 * the screen, which opens the showroom. Type has ground of its own: the headline
 * the sky, the row a strip under the river, the last word a plate.
 */

export function Hero({ gzipKb, unitTests, browserTests }: Props) {
  return (
    <section aria-label="Introduction">
      <div className="he">
        <div className="he-pin">
          <Opening stage=".he" gzipKb={gzipKb} />
          <p className="he-kicker">
            <span>00 / svg-scroll-draw, MIT</span>
            <span aria-hidden="true"><b data-count>0</b> / {LINES} lines</span>
          </p>
          <h1 className="he-title">
            SVG that draws <br />itself as <br />you scroll
          </h1>
          <Garage />
          {/* Where the headline was, once the last line is up. */}
          <div className="he-end">
            <p>{LINES} lines, <br />one scroll</p>
            <CopyCommand />
          </div>

          <div className="he-row">
            <p className="he-hint" aria-hidden="true">Scroll to draw the rest</p>
            <p className="he-sub">
              SVG line drawing on scroll, with correct path lengths, stagger and morph. GSAP with
              ScrollTrigger and DrawSVG is {COMPETITORS.gsapStack.gzipKb} KB for the same job.
            </p>
            <div className="he-cta">
              <CarSwitch />
              <CopyCommand />
              <Link href="/docs" className="btn btn-solid" data-magnetic>Get started</Link>
            </div>
            <dl className="he-stats">
              <div><dt>Gzipped</dt><dd>{gzipKb}<small> KB</small></dd></div>
              <div><dt>Dependencies</dt><dd>0</dd></div>
              <div><dt>Unit tests</dt><dd>{unitTests}</dd></div>
              <div><dt>Browser tests</dt><dd>{browserTests}<small> ×3</small></dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
