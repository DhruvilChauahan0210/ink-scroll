/**
 * The film. The page is one journey, and its chapters are places on the way:
 * each is read on something that stands in the world, a cinema screen, a clock,
 * a painted wall, the car's own dash, and the camera goes up to it, is let go
 * by it, and comes back down to the road.
 */

import type { Scene } from './film';
import { AIRFIELD, TOW } from './flown/airfield';
import { BOARD } from './flown/board';
import { CLOUDS } from './flown/clouds';
import { GORGE } from './flown/gorge';
import { KITES } from './flown/kites';
import { RACE } from './flown/race';
import { SHORE_AIR } from './flown/shore';
import { WORD } from './flown/word';
import { garage } from './garage';
import { BOARDS } from './stops/boards';
import { CHARGE } from './stops/charge';
import { DOWNTOWN } from './stops/downtown';
import { NIGHT } from './stops/night';
import { PASS } from './stops/pass';
import { SHORE } from './stops/shore';
import { HIGHWAY } from './stops/toll';
import { UNDER } from './stops/under';
import { VILLAGE } from './stops/village';

export * from './film';
const DRIVE = [SHORE, BOARDS, VILLAGE, PASS, UNDER, DOWNTOWN, CHARGE, HIGHWAY, NIGHT];
const FLIGHT: Scene[] = [SHORE_AIR, RACE, KITES, GORGE, CLOUDS, BOARD, AIRFIELD, TOW, WORD];
/** By road or by air: two films, and no place is in both. */
export const scenes = () => (garage.ride.flies ? FLIGHT : DRIVE);
