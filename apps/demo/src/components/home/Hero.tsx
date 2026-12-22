import './hero.css';
import Link from 'next/link';
import { CopyCommand } from './CopyCommand';
import { Bridge, LINES } from './Bridge';
import { CarSwitch, Garage } from './Garage';
import { COMPETITORS } from '@/data/competitors';

type Props = { gzipKb: number; unitTests: number; browserTests: number };

/**
 * Chapter 00 — the hero. A bridge made of nothing but straight lines: the
 * first cable crosses the screen in red with the headline in the sky over it.
 * The scroll hangs the rest, comes round onto the road and drives through the
 * mast into the next chapter. A first visitor picks the car for it before any of
 * that: the bridge waits for the showroom. Type has ground of its own: the headline the sky,
 * the row a strip under the river, the last word a plate.
 */

export function Hero({ gzipKb, unitTests, browserTests }: Props) {
  return (
    <section aria-label="Introduction">
      <div className="he">
        <div className="he-pin">
          <Bridge stage=".he" gzipKb={gzipKb} />
          <p className="he-kicker">
            <span>00 / svg-scroll-draw, MIT</span>
            <span aria-hidden="true"><b data-count>0</b> / {LINES} lines</span>
            <CarSwitch />
          </p>
          <h1 className="he-title">
            SVG that draws <br />itself as <br />you scroll
          </h1>
          <Garage />
          {/* In the sky at the end, once the last cable is up. */}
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
