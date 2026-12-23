import type { Model, Solid } from '../solid';
import type { P3 } from '../stage';

/** One of the cars to choose from, and what the film has to know of it. Metres. */
export type Ride = {
  id: 'suv' | 'coupe' | 'super' | 'plane' | 'train';
  name: string; says: string;
  /** Shut, for the road; its solids with the cabin in, for a screen of a shape; and as it is from above and small. */
  car: Model; open: (shape: number) => Solid[]; small: Model;
  /** How far under the film's own height its cabin is. */
  low: number;
  /** On the way in: how much higher the camera goes than the film's keys have it, by how far along the car it is. */
  way: [x: number, dy: number][];
  /** Where its back window is, and how far back its tail; its shadow's length and width; its height. */
  window: number; tail: number; long: number; wide: number; tall: number;
  /** On its right, where its body goes round the corner: a front lamp and a back one. */
  lamps?: [front: P3, back: P3];
  /** It flies: the journey it takes is another one. And where the screen in its dash is, when that is not where the cars have theirs. */
  flies?: boolean;
  /** It runs on rails, and is far longer than its first car: that, too, is a journey of its own. */
  rails?: boolean; screen?: (shape: number) => { at: P3; wide: number; high: number };
};
