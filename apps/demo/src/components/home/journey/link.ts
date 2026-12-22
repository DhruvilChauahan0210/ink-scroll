/**
 * How the bridge hands the car on. The hero stands at the near end of the
 * film's first scene: all the way it asks for what is on the far bank, through
 * its own camera, and it leaves behind the shot it ended on, which is the
 * first of the film.
 */

import type { Fellow, Opening } from './film';
import type { Lite, View } from './stage';
import type { Falling } from './star';

export const handover: {
  /** Draws the country past the bridge. */
  beyond: ((v: View, o: {
    /** Metres from the mast for the car, and whether it is drawn there too. */
    s: number; car: boolean;
    /** Who else is on that road, going our way. */
    more: Fellow[];
    /** How much of the sky's own things there are: none behind the headline. */
    sky: number;
    /** 0 until the page has opened. */
    open: number;
  }) => void) | null;
  opening: Opening | null;
  /** The clock both are on, in seconds. */
  t: number;
  /** How much a slow machine is let off, wherever that was found out. */
  lite: Lite;
  /** The star of the open sky: the page's until it breaks loose, and the film's for as long as it falls. */
  star: Falling | null;
} = { beyond: null, opening: null, t: 0, lite: 0, star: null };
