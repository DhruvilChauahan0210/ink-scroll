/**
 * The cars there are to choose from, and a plane, and the one this journey is made in.
 * Whatever draws the car or stands where it is asks here, every frame, so the
 * choice can change at any time. And where the showroom and the bridge meet:
 * the one opens the page for a first visitor, the other waits for it.
 */

import { show, type Dash } from './cars/cabin';
import { COUPE } from './cars/coupe';
import { plate } from './cars/shell';
import { COCKPIT } from './cars/cockpit';
import type { Ride } from './cars/ride';
import { SUV } from './cars/suv';
import { SUPER } from './cars/super';
import { handover } from './link';
import { drawPlane, FAR, NEAR, turnTo } from './plane';
import { drawModel, model, type Look, type Model, type Pose } from './solid';
import type { Pen, Shot, View } from './stage';

export { plate };
const PLANE: Ride = {
  id: 'plane', name: 'Small plane', says: 'Two seats, its own journey',
  car: NEAR, open: COCKPIT.open, small: FAR, low: 0, way: [[0, 0], [1, 0]], window: COCKPIT.window,
  tail: 5.05, long: 7.3, wide: 10.2, tall: 2.5, flies: true, screen: COCKPIT.screen,
};
export const RIDES: Ride[] = [SUV, COUPE, SUPER, PLANE];
/** Milliseconds from the showroom to the bridge. */
export const FLY = 1500;

export const garage: {
  ride: Ride;
  /** The showroom is open: the bridge is not drawn until somebody has picked. */
  open: boolean;
  /** The showroom has the car, or is bringing it: the bridge leaves it out. */
  lent: boolean;
  /** The bridge's side of it: how far the page is scrolled over it, its camera, where the car goes, and whether its road is in. */
  scrolled: number;
  landing: { shot: Shot; pose: Pose; there: boolean } | null;
} = { ride: SUV, open: false, lent: false, scrolled: 0, landing: null };

/* ── The choice, kept from visit to visit ──────────────────────────────── */

const KEY = 'ssd-car';
let picked = false;
const heard = new Set<() => void>();
const tell = () => heard.forEach((f) => f());
export const listen = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
/** What there is to know of it, as one word. */
export const state = () => `${garage.ride.id} ${garage.open ? 'open' : 'shut'}`;

/** On arrival: the car of last time, or the showroom for somebody who has none and is at the top of the page. */
export function arrive(still: boolean) {
  let last: string | null = null;
  try { last = localStorage.getItem(KEY); } catch { /* Private windows may have no storage: then it is asked again next time. */ }
  const mine = RIDES.find((r) => r.id === last);
  if (mine) garage.ride = mine;
  garage.open = garage.lent = !mine && !picked && !still && window.scrollY < window.innerHeight * 0.02;
  tell();
}
/** Takes a car. Only one somebody asked for is remembered. */
export function pick(ride: Ride, asked: boolean) {
  garage.ride = ride;
  garage.open = false;
  if (asked) {
    picked = true;
    try { localStorage.setItem(KEY, ride.id); } catch { /* As above. */ }
  }
  tell();
}
export function reopen() {
  garage.open = garage.lent = true;
  tell();
}

/* ── Drawn ─────────────────────────────────────────────────────────────── */

const cabins = new Map<string, Model>();
const open = (shape: number) => {
  const { ride } = garage;
  const key = `${ride.id} ${shape.toFixed(2)}`;
  let m = cabins.get(key);
  if (!m) cabins.set(key, (m = ride.flies ? model(() => ride.open(shape), 7.3, 0.2) : model(() => ride.open(shape), 4, ride.tall)));
  return m;
};
/** The picked car with its cabin, for a screen of this shape: it takes a moment to cut up, so that is better done before the camera gets there. */
export const cabinOf = (shape: number) => [garage.ride.car, open(shape)];
export const drawCar = (pen: Pen, v: View, pose: Pose, look: Look = {}) => (garage.ride.flies ? drawPlane(pen, v, pose, handover.t, look.opacity) : drawModel(pen, v, garage.ride.car, pose, look));
/** With its cabin: for a camera behind the back window or through it. `glass` is how much of that window is left. */
export function drawOpenCar(pen: Pen, v: View, pose: Pose, dashboard: Dash, glass: number) {
  show(dashboard);
  if (garage.ride.flies) turnTo(handover.t);
  drawModel(pen, v, open(dashboard.shape), pose, { show: (tag) => (tag === 'glass' ? glass : 1) });
}
