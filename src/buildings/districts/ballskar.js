// Between Litteraturgatan's quarters and the motorway, x 1000 to 1262, z -4440 to -3530 (T74): the pairs of houses round Legendgatan, the rows, villas and flats of Sonettgatan and Poetgatan, and three works on Rimmaregatan.
// Outlines, eaves and roofs: pipeline/far/ballskar.json, by western_villas.py. What is seen of the walls in the city's aerial photo of 2025, and what is a guess: docs/reference/ballskar.md.
import { LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { LOOKS as BACKA, NURSERY, STORE, WHITE } from './backa.js';
import { homeDoors } from './home-doors.js';
import { boxMiddle } from './settle.js';

const AREA = [1000, -4440, 1262, -3530]; // x0, z0, x1, z1, m
const WEST = 860; // x, m: what is built on to Backa's houses there has its look from here, for backa.js comes after grimmered-annexes.js, which takes every annexe that has none
const LEGEND = -3911; // z: south of the middle of Sonettgatan's garages stand the houses of 1973, north of it those of 1980
const E = [0.98, -0.17], W = [-0.98, 0.17], N = [0.17, 0.98], S = [-0.17, -0.98]; // the ways the walls look, [east, north]
const SHEET = '#434b52', CREAM = '#e6d4a4', NOWHERE = 99; // `balcony` only keeps the doors off the side `to`: the balconies are in `dress`

/** Two floors of cream plaster under dark sheet: stairs on one side, balconies on the other. */
const flats = (to) => ({ style: LAMELLA, walls: [CREAM], brick: 0, roof: 'gabled', pitch: 0.42, sheet: SHEET, eaves: 0.35, soffit: WHITE, stack: 0, sober: 1, lights: 0,
  balcony: { cols: [WHITE], from: NOWHERE, to }, dress: { stacks: [{ every: 9 }, { u: 0.5, min: 5, max: 11.4 }].map((where) => ({ to, w: 3.4, deep: 1.4, rail: WHITE, field: '#cdbf98', ...where })) } }); // `every` needs a wall of 11.4 m, and their fronts go in steps
const ROW = ['#ead9b4', '#e4dccb', '#dcb98f'];
const row = (wall) => ({ style: WOOD, walls: [wall], brick: 0, roof: 'gabled', pitch: 0.85, eaves: 0.35, soffit: WHITE, stack: 0, sober: 1, lights: 1 });
const pair = BACKA.backaPairSouth;

export const LOOKS = {
  ballskarFlatsE: flats(E), ballskarFlatsW: flats(W), ballskarFlatsS: flats(S),
  ballskarCommon: { style: LAMELLA, walls: [CREAM], brick: 0, roof: 'gabled', pitch: 0.42, sheet: SHEET, eaves: 0.5, soffit: WHITE, stack: 0, plain: 1, sober: 1, lights: 0 },
  ...Object.fromEntries(ROW.map((wall, i) => [`ballskarRow${i}`, row(wall)])),
  ballskarLong: { ...pair, balcony: { ...pair.balcony, to: W }, dress: { stacks: [{ to: W, every: 8.8, w: 2.6, deep: 1.2, rail: '#6b4a36' }] } },
  ballskarYard: { style: WOOD, walls: pair.walls, brick: 0, roof: 'flat', noPlant: 1, stack: 0, dress: { stacks: [N, S].map((to) => ({ to, panels: [{ from: 0, upto: 1, col: '#c9c5b9' }] })) } },
  ballskarStore: STORE,
  ballskarShed: { style: PLAIN, plain: 1, walls: ['#a4573f', '#e4d6b6'], roof: 'flat' },
  ballskarSchool: { ...NURSERY, wings: 1 },
  ballskarWorks: { style: MODERN, walls: ['#c9c6bd'], brick: 0, roof: 'flat', felt: '#7d8388', cap: '#d3d5d4' },
};

const VILLA = ['#ece4d0', '#e8d6a8', '#e3b99a', '#eceae4'];

/** Whether a house is longer from north to south than from east to west: by all of its walls, for the long fronts of the flats go in short steps. */
function runsNorth(r) {
  let east = 0, north = 0;
  for (let i = 0; i < r.length; i += 2) { const k = (i + 2) % r.length; east += Math.abs(r[k] - r[i]); north += Math.abs(r[k + 1] - r[i + 1]); }
  return north > east;
}

/** The colour of a row, by the line it stands on: the halves of a row cut in two for the slope (ballskar.json) have the same. */
function rowLook(x, z, upright) {
  const line = upright ? x + 0.17 * z : z - 0.17 * x;
  return `ballskarRow${Math.abs(Math.floor(line / 4)) % ROW.length}`;
}

/** Which look a house of the list has, by its kind, its height and where it stands. */
function lookOf(b, x, z) {
  const upright = runsNorth(b.r[0]);
  switch (b.c) {
    case 'apartments': return b.h < 40 ? 'ballskarCommon' : !upright ? 'ballskarFlatsS' : z < -4335 && x > 1090 || x + 0.17 * (z + 4270) > 1214 ? /* the five short ones in the north, and the eastern row */ 'ballskarFlatsE' : 'ballskarFlatsW';
    case 'terrace': return b.words === 'flat' ? 'ballskarLong' : rowLook(x, z, upright);
    case 'house': return upright ? 'backaPairWest' : 'backaPairSouth';
    case 'school': return 'ballskarSchool';
    case 'retail': return 'ballskarWorks';
    case 'annexe': return z > LEGEND ? 'ballskarStore' : 'ballskarShed';
    case 'detached': return b.words === 'flat' ? 'ballskarYard' : undefined; // a villa keeps what the map says
    default: return undefined; // a garage
  }
}

export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    if (b.look || b.words === undefined && b.c !== 'annexe') continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (x < (b.c === 'annexe' ? WEST : AREA[0]) || x > AREA[2] || z < AREA[1] || z > AREA[3]) continue;
    const look = lookOf(b, x, z);
    if (look) { b.look = look; found++; } else if (b.c === 'detached') b.fc = VILLA[Math.abs(Math.round(x * 3 + z)) % VILLA.length];
    if (b.words === 'flat') b.rs = 'flat';
    else if (look && b.words !== undefined) { b.rs = 'gabled'; b.gables = b.words; }
    if (b.c === 'terrace' || b.c === 'house') b.doors = homeDoors(b.r[0]);
  }
  return found;
}
