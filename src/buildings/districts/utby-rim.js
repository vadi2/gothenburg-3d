// Utby's last corner, x 4700 to 5000 north of z -4600 (T54): the looks of the low homes with walled courts in pipeline/far/utby-rim-houses.json; their courts are in src/yards/far/utby-rim.js.
// Outlines, roofs and the walls round the courts are measured or read off the city's aerial photo of 2025; brick, doors and windows are a guess: docs/reference/utby-rim.md.
import { LAMELLA } from '../styles.js';
import { boxMiddle } from './settle.js';
import { east, pane } from './utbynas.js';

const BRICK = '#d9d3c4', FRAME = '#e9e7df', DOOR = '#5b4a3c', BOARD = '#6b5a4b', EAVES = 30; // dm: the survey has 24 to 40, one storey all the same, for the courts and the slope
const WIDE = 9.1, LONG = 18.6, IN_LINE = 20.6; // m, of a home: its gable, its long side, and that of the three in the south
const glass = (...us) => us.flatMap((u) => [pane(3, u, 2.4, [0.5, 2.3]), { door: FRAME, u: u + 2.7, w: 0.95, glass: 1 }]), high = (...us) => us.map((u) => pane(1, u, 0.9, [1.6, 2.2]));
/** The door in the gable, at its eastern corner, where the passage behind the wall opens; what faces the court is glass, the back has small windows under the eaves, unless the court of the next home lies there. */
const gable = (u) => [{ door: DOOR, u, w: 0.95 }, { board: BOARD, u: u < 4 ? u + 1.1 : u - 1.5, w: 1.3, y: [0.1, 2.4] }, pane(2, 4, 1.3, [1.1, 2.2])];
const home = (...fronts) => ({ style: LAMELLA, walls: [BRICK], gable: BRICK, brick: 1, blind: 1, roof: 'flat', cap: '#e4e2da', noPlant: 1, stack: 0, terrace: { unit: LONG, white: FRAME, alike: 1, fronts: fronts.map(([to, unit, parts]) => ({ to: east(to), unit, parts })) } });
const NORTHERN = [90, WIDE, gable(0.7)], SOUTHERN = [-90, WIDE, gable(WIDE - 1.65)], COURT = [180, LONG, glass(1.5, 7.5, 13)], BACK = [0, LONG, high(2, 6.5, 11, 15.5)];
export const LOOKS = {
  utbyRimNorth: home(NORTHERN, COURT, BACK),
  utbyRimSouth: home(SOUTHERN, COURT, BACK),
  utbyRimNorthInner: home(NORTHERN, COURT),
  utbyRimSouthInner: home(SOUTHERN, COURT),
  utbyRimLine: home([90, IN_LINE, [{ door: DOOR, u: 1.2, w: 0.95 }, { board: BOARD, u: 2.3, w: 1.3, y: [0.1, 2.4] }, ...high(5, 9, 13, 17)]], [-90, IN_LINE, glass(2, 8.5, 15)]),
};
/** On the roof: the domes over what has no window, four where the back wall has none, and the flue. m east and south of the middle, the door in the south; in the north it is the other way round. */
const FOUR = [[2.7, -2.8], [2.7, 0.3], [2.7, 2.2], [2.7, 5.2]], ONE = [[2.5, 2]], FLUE = [1.1, 0.9];
// The middles of the homes, m, by the end where their passage is; 1: the court of the next home lies at its back
const NORTH = [[4972.9, -5104], [4964.7, -5062], [4938.6, -5022.1], [4962.6, -5004.9, 1], [4974.6, -5004.7, 1], [4986.6, -5004.5], [4934.1, -4979.6], [4958.1, -4962.3, 1], [4970.1, -4962.2, 1], [4982.1, -4962.1], [4933.6, -4937.1], [4962.7, -4919.8, 1], [4974.7, -4919.7], [4938.1, -4894.4], [4968.1, -4877.1, 1], [4980.2, -4877], [4943.8, -4851.7], [4972.7, -4834.4, 1], [4984.7, -4834.2], [4948.2, -4809]];
const SOUTH = [[4976.8, -5127.9], [4966.8, -5086.1], [4938.9, -5046.1], [4962.9, -5029, 1], [4974.8, -5028.8, 1], [4986.9, -5028.6], [4934.4, -5003.6], [4958.4, -4986.4, 1], [4970.4, -4986.1, 1], [4982.4, -4986], [4934.1, -4961.1], [4963, -4943.6, 1], [4974.9, -4943.6], [4938.5, -4918.4], [4968.4, -4901.1, 1], [4980.5, -4900.9], [4943.9, -4875.8], [4972.9, -4858.5, 1], [4984.9, -4858.3], [4948.5, -4833.1]];
const LINE = [[4965.9, -4801.2], [4986.4, -4795], [5007, -4788.8]];
export const settle = (buildings) => {
  let found = 0;
  for (const b of buildings) {
    if (b.c !== 'terrace') continue;
    const [x, z] = boxMiddle(b.r[0]), here = ([u, v]) => Math.hypot(u - x, v - z) < 2, north = NORTH.find(here), at = north ?? SOUTH.find(here);
    if (!at && !LINE.some(here)) continue;
    b.h = EAVES;
    b.look = at ? `utbyRim${north ? 'North' : 'South'}${at[2] ? 'Inner' : ''}` : 'utbyRimLine';
    if (at) {
      const put = ([e, s]) => [x + e, z + (north ? -s : s)];
      b.tops = [{ kind: 'pane', w: 0.9, d: 0.9, col: '#dfe6ea', way: [1, 0], at: (at[2] ? FOUR : ONE).flatMap(put) }, { kind: 'stack', w: 0.5, d: 0.5, up: 0.6, col: '#5d6468', way: [1, 0], at: put(FLUE) }];
    }
    found++;
  }
  return found;
};
