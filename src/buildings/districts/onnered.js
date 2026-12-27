// Önnered, x -6000 to -4500, z 5168 to 6760 (pipeline/onnered-north.json and onnered-south.json, by western_villas.py; in public/data/far-houses.json): 190 rows of homes, their schools, a few blocks of flats and the heating plant.
// Outlines and eaves are the city's survey; roofs and their dormers were seen in its aerial photo of 2025. Walls, windows and doors are a guess, but for the white gables that show there. The villas between them: western-villas.js. docs/reference/onnered.md
import { homeDoors, longest } from './home-doors.js';
import { all, boxMiddle, settleHouses } from './settle.js';
import { INDUSTRY, LAMELLA } from '../styles.js';

const WHITE = '#e6e3da';
const home = (more) => ({ style: LAMELLA, walls: [WHITE], plain: 1, stack: 0, ...more });
const flat = (more) => home({ roof: 'flat', cap: '#dcdad4', ...more });
const ridge = (pitch, more) => home({ roof: 'gabled', pitch, ...more });

/** A wall 1 m high from one end to the other, for `works`. */
function wall([x0, z0, x1, z1]) {
  const l = Math.hypot(x1 - x0, z1 - z0) / 0.12, dx = (x1 - x0) / l, dz = (z1 - z0) / l;
  return { at: [x0 + dz, z0 - dx, x1 + dz, z1 - dx, x1 - dz, z1 + dx, x0 - dz, z0 + dx], skin: 'concrete', walls: 1 };
}

export const LOOKS = {
  // The rows. Flat: one long roof of sheet or felt. Dormers: one storey under a steep roof of tiles, two boxes for every home. Courts: homes round small gardens, wing by wing. High: two storeys under a low ridge.
  onneredFlat: flat(), onneredDormers: ridge(0.85, { tiles: 1, steep: 1, boxes: { every: 8, sill: 0.7 } }), onneredCourts: ridge(0.35), onneredHigh: ridge(0.3),
  onneredBlock: flat({ plain: 0 }), onneredBlockRidge: ridge(0.4, { plain: 0, tiles: 1 }), onneredTiles: ridge(0.35, { tiles: 1 }), onneredManor: home({ roof: 'hipped', pitch: 0.5 }),
  onneredSchool: ridge(0.3), onneredSchoolFlat: flat({ walls: ['#d5cfc2'] }), onneredHall: flat({ style: INDUSTRY, walls: ['#c4c5c2'] }), onneredHeat: flat({ style: INDUSTRY, walls: ['#b5613f'] }),
  // A deck of cars, level with the lane in the west and dug in there; low walls between the bays, as on the photo. The cars: DECKS in yards/far/hagen-to-the-sea.js.
  onneredDeck: flat({ style: INDUSTRY, walls: ['#b9b7b0'], cap: '#c6c9c8', blind: 1, board: 0.7, noPlant: 1, paved: 1, street: 1, shut: 1, works: [[-5969.5, 5639.5, -5972.6, 5648.7], [-5977.6, 5647.7, -5967.6, 5650.6], [-5979, 5652.4, -5969.4, 5655.2], [-5974.4, 5653.9, -5977.6, 5663.2]].map(wall) }),
};

const HOUSES = [ // x, z, look
  [-5973.2, 5651.7, 'onneredDeck', 62],
  ...all('onneredBlock', [[-5960.7, 5549], [-5958.4, 5593.8], [-5998.4, 5685.4]]), ...all('onneredBlockRidge', [[-4520.1, 6268.9], [-5447.4, 6660.4]]), [-4779, 5790.6, 'onneredManor'],
  ...all('onneredTiles', [[-5262.1, 5787.2], [-5698.9, 5948.8], [-5402.1, 6123.1], [-5364.6, 6127.2], [-5438.3, 6263.4], [-4594.5, 6344.6]]),
  ...all('onneredSchool', [[-5025.1, 5756.7], [-4622.9, 5769.1], [-5549.1, 5929.7], [-4585.1, 6426.4], [-5335.6, 6524.6], [-5750.1, 6548.2], [-4547.9, 6721.2]]),
  ...all('onneredSchoolFlat', [[-5587.5, 5195.9], [-5729.8, 5834.9], [-5718.2, 5835.1], [-5859.7, 6005.6], [-5897.8, 6031.6], [-5860.6, 6035.6], [-5425.5, 6554.7]]),
  ...all('onneredHall', [[-5947.4, 5182.2], [-5372.3, 5715.1], [-4564, 6482.3], [-4532.7, 6497.8]]), ...all('onneredHeat', [[-4551.4, 6462.1], [-4559.4, 6468.1]]),
];

const COURTS = 0.7; // a row that fills less than this part of the box round it stands round courts
const LOW = 37; // dm, eaves of one storey

function row(b) {
  if (b.words === 'flat') return 'onneredFlat';
  if (b.h >= LOW) return 'onneredHigh';
  return b.words === 'W' && fills(b.r[0]) < COURTS ? 'onneredCourts' : 'onneredDormers';
}

/** The part of the smallest box round the ring `r`, along its longest wall, that it fills. */
function fills(r) {
  const n = r.length, [dx, dy] = longest(r);
  let area = 0;
  for (let i = 0; i < n; i += 2) area += (r[i] * r[(i + 3) % n] - r[(i + 2) % n] * r[i + 1]) / 2;
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (let i = 0; i < n; i += 2) { const u = r[i] * dx + r[i + 1] * dy, v = r[i + 1] * dx - r[i] * dy; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  return Math.abs(area) / ((u1 - u0) * (v1 - v0));
}

/** Sets their looks. Comes before western-villas.js, which has the villas. Returns how many houses it found. */
export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (b.c !== 'terrace' || b.words === undefined || b.look || boxMiddle(b.r[0])[1] < 5168) continue;
    b.look = row(b);
    b.gables = b.words;
    b.doors = homeDoors(b.r[0]);
    found++;
  }
  return found;
}
