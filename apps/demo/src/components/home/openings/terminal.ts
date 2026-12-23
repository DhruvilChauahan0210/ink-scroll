import { LINES, TURNED } from '../art/acts';
import { fieldOf, look, MOUTH, trainAt, type Field } from '../art/terminal';
import type { Ctx, Room } from '../journey/film';
import { garage } from '../journey/garage';
import { strides } from '../journey/land';
import { handover } from '../journey/link';
import { COAST } from '../journey/rail/coast';
import { CORNER, drawHall } from '../journey/rail/hall';
import { RAIL, seat } from '../journey/rail/seat';
import { GAUGE } from '../journey/rail/track';
import { drawCoach, rake, shadeOf } from '../journey/rail/train';
import { Inker, lerp, part, Relay, soft, trace, view as lens, type P2, type View } from '../journey/stage';
import { handOn, type Show } from './pinned';

/**
 * Chapter 00, by rail — the terminal. On load the hall is there in stone, its
 * iron no more than pencilled in, and the way out is set: the first of
 * thirty-two lines is the rail, red from the platform to the edge of the page.
 * The train comes gliding out over it and stands. The scroll puts up the arch,
 * the fan round the clock and rib after rib behind them, while you come round
 * until all of it is square before you; and then it goes, right past you, and
 * you turn after it.
 *
 * It is one place with the film: the country round the hall is the first scene
 * by rail, drawn through this camera from the start.
 */

/** From how far down the platform it comes as the page opens. */
const IN = 44;
/** On the rail, just past the corner of the building; and no nearer to the edge of the page than `least`, for the words to have room. */
function noteOn(v: View, least: number): P2 {
  const on = (x: number): P2 => { const [a, b] = v.flat(v.turn([x, RAIL, -GAUGE])); return [a, b]; };
  const goal = Math.max(least, v.flat(v.turn(CORNER))[0] + 12);
  let [near, far] = [v.eye[0] - 0.5, MOUTH];
  for (let i = 0; i < 14; i++) { const m = (near + far) / 2; if (on(m)[0] < goal) near = m; else far = m; }
  return on(far);
}
const NOTHING = { dial: null, facts: { examples: 0, tools: 0, morphs: 0, icons: 0, kb: 0, gsapKb: 0, apis: [], frameworks: [] }, q: 0, speed: 0, page: 0, far: '', stop: '', plates: null, lift: () => {}, front: () => {} };

export type Terminal = {
  room: Pick<Room, 'w' | 'h' | 'shape'>;
  intro: number; scrolled: number; going: number;
  /** Seconds, and the time of day. */
  clock: number; now: Date;
  reduced: boolean;
  /** See `noteOn`. */
  least?: number;
};
/** All of it but the country: the hall, the rail that is set, and the train on that. Says how many lines are up, where the note goes, and where the train is. */
export function paintTerminal(pen: Relay, v: View, o: Terminal): { up: number; note: P2; x: number } {
  const { room, intro, scrolled, going, clock, now, reduced } = o;
  // It slows down all the way in, and stops without a jerk.
  // Called back to the showroom, it stays where it is.
  const short = garage.open ? 0 : IN * (1 - part(intro, 0.06, 1)) ** 2.6;
  const x = trainAt(scrolled) - short;
  const { road } = COAST;
  const c: Ctx = { ...NOTHING, ...room, scene: COAST, road, pen, v, s: x, t: clock, car: seat(road, x) };
  /** How far the way is set. */
  const set = lerp(MOUTH - 30, x + 190, soft(part(intro, 0, 0.62)));
  const hung = reduced ? Infinity : part(scrolled, 0.015, TURNED * 0.93) * (LINES - 1 + 0.6);
  const up = drawHall(c, {
    hung, pencil: 0.6, now, wire: part(going, 0.03, 0.14),
    train: () => {
      shadeOf(pen, v, road, x, 8, 0.9);
      const red = strides(road, x - 260, set, Math.min(set, v.eye[0])).map((d) => road.side(d, -GAUGE, RAIL));
      pen.path(trace(v, red), 'trail');
      // From here only the first two are more than an outline.
      // The first is not among them while it is still on its way from the showroom.
      rake(road, x).map((t, i) => (i > 1 ? { ...t, m: t.far } : t)).slice(garage.lent ? 1 : 0).reverse().forEach((t) => drawCoach(pen, v, t));
    },
  });
  return { up: up + (intro > 0.62 ? 1 : 0), note: noteOn(v, o.least ?? 0), x };
}

export const terminal = (reduced: boolean) => (el: SVGSVGElement): Show => {
  const cloth = el.parentElement!.querySelector<HTMLElement>('.he-sky')!;
  const note = el.querySelector<SVGGElement>('.br-note')!;
  let least = 0;
  const layer = el.querySelector<SVGGElement>('.br-all')!;
  const ink = new Inker(layer);
  const pen = new Relay(ink);
  let field: Field;
  let room: Terminal['room'];

  return {
    measure(r) {
      field = fieldOf(r);
      room = { w: r.w, h: r.h, shape: r.w / r.h };
      [ink.w, ink.h] = [r.w, r.h];
      // The words stand in the open sky, over the horizon and clear of the headline; where the building leaves too little room for them, on two lines.
      const still = lens(look(field, 0, 0));
      const [far, foot] = [still.flat(still.turn([-4000, 0, 0]))[1], Math.max(...r.type.map((l) => l.y + l.h))];
      const [px, py] = noteOn(still, 0);
      const rise = far - 62 > foot ? Math.max(54, py - far + 14) : 54;
      const out = Math.round(rise * 0.44);
      const two = px < out + 192 + 28;
      const from = out + (two ? 116 : 192);
      least = from + 28;
      const [shelf, text, rest] = ['path', 'text', 'tspan'].map((t) => note.querySelector(t)!);
      shelf.setAttribute('d', `M0 0L${-out} ${-rise}H${-from}`);
      text.setAttribute('x', `${-from}`);
      text.setAttribute('y', `${-rise - (two ? 27 : 10)}`);
      if (two) { rest.setAttribute('x', `${-from}`); rest.setAttribute('dy', '17'); }
      else for (const a of ['x', 'dy']) rest.removeAttribute(a);
    },

    draw({ clock, intro, scrolled, turn, going, lean }) {
      const shot = look(field, turn, going, lean);
      const v = lens(shot);
      ink.lite = handover.lite;
      if (ink.lite) layer.dataset.lite = `${ink.lite}`;
      ink.begin();
      const { up, note: [nx, ny], x } = paintTerminal(pen, v, { room, intro, scrolled, going, clock, now: reduced ? new Date(2026, 0, 1, 10, 9, 36) : new Date(), reduced, least });
      ink.end();
      layer.style.opacity = part(intro, 0, garage.open ? 1 : 0.2).toFixed(3);
      note.setAttribute('transform', `translate(${nx.toFixed(1)} ${ny.toFixed(1)})`);

      // What is round it, and the shot the film is left with.
      handover.beyond?.(v, { s: x, car: going > 0.9, sky: part(going, 0, 0.6), open: part(intro, 0, 0.3) });
      cloth.style.visibility = handover.beyond ? 'hidden' : '';
      const pose = seat(COAST.road, x);
      handOn(shot, pose);
      // The coach from the showroom comes to the front of the others as they roll in.
      garage.landing = { shot, pose, there: intro > 0.2 };
      return up;
    },
    busy: () => false,
    cursor: () => {},
    clear: () => { layer.replaceChildren(); layer.style.opacity = ''; },
  };
};
