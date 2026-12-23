/** The express, as one of the vehicles to choose from. */

import type { Ride } from '../cars/ride';
import { CAB } from './cab';
import { NOSE, PITCH, TALL } from './seat';
import { FIRST, SMALL } from './train';

export const TRAIN: Ride = {
  id: 'train', name: 'Express train', says: 'Eight coaches, its own line',
  car: FIRST, open: CAB.open, small: SMALL, low: 0, way: [[0, 0], [1, 0]], window: CAB.window, screen: CAB.screen,
  tail: 7 * PITCH + NOSE, long: 26, wide: 3.3, tall: TALL, rails: true,
};
