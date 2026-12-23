/**
 * How the opening hands on whoever travels. It stands at the near end of the
 * film's first scene: all the way it asks for what is past it, through its own
 * camera, and it leaves behind the shot it ended on, which is the first of the
 * film.
 */

import type { Opening } from './film';
import type { Lite, View } from './stage';
import type { Falling } from './star';

export const handover: {
  /** Draws the country past the opening. */
  beyond: ((v: View, o: {
    /** How far along the film's road the car is, in metres, and whether it is drawn there too. */
    s: number; car: boolean;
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
