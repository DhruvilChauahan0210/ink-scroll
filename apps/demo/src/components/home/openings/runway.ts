import { LINES, TURNED } from '../art/acts';
import { fieldOf, lead, length, look, planeAt, STAND, STRAIGHT, type Field } from '../art/runway';
import { FEET, flown } from '../journey/film';
import { SHORE_AIR } from '../journey/flown/shore';
import { garage } from '../journey/garage';
import { handover } from '../journey/link';
import { drawPlane, drawShade } from '../journey/plane';
import { wakeOf } from '../journey/props';
import type { Pose } from '../journey/solid';
import { Inker, lerp, part, soft, trace, view as lens, type P3 } from '../journey/stage';
import { besides, drawStrip } from '../journey/strip';
import { handOn, type Show } from './pinned';

/**
 * Chapter 00, by air — the runway. On load there is a plan of it on the page, no
 * more than pencilled in, and the plane comes in from the left under the
 * headline, turns on to it and stands: the line it leaves is the first of
 * thirty-two. The scroll paints the others, one after another, and while it does
 * the plan is tipped over, until it is a place with a horizon and you are behind
 * the plane. Then the lamps come on, and it goes.
 *
 * It is one place with the film: what is round the runway is the flight's first
 * scene, drawn through this camera from the start.
 */

/** The clock the air under a plane goes by, in units a second. */
const CRUISE = 5.5;
/** Where on the first line the note is, in metres before the plane. */
const NOTE = 43;

export const runway = (reduced: boolean) => (el: SVGSVGElement): Show => {
  const cloth = el.parentElement!.querySelector<HTMLElement>('.he-sky')!;
  const note = el.querySelector<SVGGElement>('.br-note')!;
  const layer = el.querySelector<SVGGElement>('.br-all')!;
  const pen = new Inker(layer);
  let field: Field;
  /** Somebody brought it from the showroom: then it does not come in by itself. */
  let brought = false;

  return {
    measure(room) {
      field = fieldOf(room);
      [pen.w, pen.h] = [room.w, room.h];
    },

    draw({ clock, intro, scrolled, turn, going, lean }) {
      const x = planeAt(scrolled);
      if (garage.lent) brought = true; else if (!intro) brought = false;
      // The intro: it comes in fast from past the edge of the page, and slows down into the turn.
      const far = field.cx / field.metre + 6;
      const all = length(far);
      const come = 1 - (1 - part(intro, 0.04, 0.96)) ** 2.3;
      /** Metres it still has to go. */
      const short = all * (1 - come);
      const { p: [px, pz], heading } = lead(brought ? 0 : short);
      const pose: Pose = x > STAND ? flown(SHORE_AIR, x, clock * CRUISE, reduced ? 0 : part(going, 0.6, 0.9) * (1 - part(going, 0.9, 1))) : { at: [px, FEET, pz], heading };
      const p = pose.at;
      const shot = look(field, turn, going, x > STAND ? [p[0], p[1] - (pose.bob ?? 0), p[2]] : [STAND, FEET, 0], lean);
      const v = lens(shot);
      const there = soft(part(intro, 0, 0.3));

      const hung = reduced ? Infinity : part(scrolled, 0.015, TURNED * 0.93) * (LINES - 1 + 0.6);
      pen.lite = handover.lite;
      if (pen.lite) layer.dataset.lite = `${pen.lite}`;
      pen.begin();
      const up = drawStrip(pen, v, {
        hung, there, pencil: 0.55, lit: reduced ? 0 : part(scrolled, TURNED * 0.86, TURNED * 1.06),
        under: field.under, type: field.under && scrolled < 0.13,
      });
      for (const i of besides(pen, v)) i.draw();

      // The first line, from the edge of the page to its wheels; and up after it, once those are off the ground.
      const wake = wakeOf(SHORE_AIR, Math.max(x, STAND), pose);
      const line: P3[] = [];
      const until = brought ? lerp(all, 0, soft(part(intro, 0.25, 0.95))) : short;
      if (x < STAND + 40) for (let d = all; d > until; d -= d > 14 ? 6 : 0.7) { const { p: [a, b] } = lead(d); if (d > STAND - STRAIGHT || x <= STAND) line.push([a, 0.03, b]); }
      if (x <= STAND) { const { p: [a, b] } = lead(until); line.push([a, 0.03, b]); } else {
        const long = x - STRAIGHT;
        for (let i = 0; i <= 24; i++) line.push(wake.at(lerp(long, wake.from, 1 - (1 - i / 24) ** 1.7)));
      }
      const drawn = trace(v, line);

      // On its wheels its shadow is beside it, and comes under it as it leaves. Somebody who is brought has theirs before they are here.
      const aside = 1 - part(going, 0.05, 0.5);
      const dark = lerp(0.95, 0.85, part(going, 0.4, 0.6)) * (1 - 0.5 * part(p[1], 2, 8)) * (brought ? part(intro, 0.42, 0.64) : 1);
      if (intro > 0) drawShade(pen, v, { ...pose, at: [p[0] - 1.1 * aside, p[1], p[2] + 1.5 * aside] }, 0.02, dark);
      pen.path(drawn, 'trail');
      if (intro > 0 && !garage.lent) drawPlane(pen, v, pose, clock);
      pen.end();

      const { p: [nx, nz] } = lead(Math.min(NOTE, all * 0.72));
      const [ax, ay] = v.flat(v.turn([nx, 0.03, nz]));
      note.setAttribute('transform', `translate(${ax.toFixed(1)} ${ay.toFixed(1)})`);

      // What is round it, and the shot the film is left with.
      handover.beyond?.(v, { s: x, car: going > 0.9, sky: part(going, 0, 1), open: part(intro, 0, 0.4) });
      cloth.style.visibility = handover.beyond ? 'hidden' : '';
      handOn(shot, pose);
      garage.landing = { shot, pose: x > STAND ? pose : { at: [STAND, FEET, 0], heading: 0 }, there: intro > 0.2 };
      return (until < 0.01 ? 1 : 0) + up;
    },
    busy: () => false,
    cursor: () => {},
    clear: () => layer.replaceChildren(),
  };
};
