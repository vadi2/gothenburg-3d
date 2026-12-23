// Chalmers' campus on Johanneberg, 1927 to 1975: red-brown brick under a green copper edge, three to five floors. The map gives most of
// the houses no height, and their class alone made them blocks of flats. From docs/reference/chalmers-and-guldheden.md.
// The entrance with its hall, the students' union and Kopparbunken are modelled in features/landmarks/chalmers.js.
import { LAMELLA, MODERN, STONE } from '../styles.js';

const COPPER = '#8ea896', BRICKS = ['#7b5243', '#73493c', '#805847'];

// Brick with MODERN: `seed` under 115 gives upright windows close together, to 190 square ones about every three metres.
export const LOOKS = {
  campusRows: { style: MODERN, walls: BRICKS, brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.9 },
  campusSquares: { style: MODERN, walls: BRICKS, brick: 1, seed: 140, roof: 'flat', cap: COPPER, board: 0.9 },
  // The administration: a white panel over every window and small grey awnings, half of them down.
  campusOffice: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.9, dress: { panel: '#d5d3cb', awning: '#74777a' } },
  // The school of architecture: three rows of square windows, a thin row under the copper, green slats before the ground floor.
  campusSchool: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 140, roof: 'flat', cap: COPPER, board: 0.9, dress: { high: 0.95, slats: '#75897a', min: 9 } },
  campusLibrary: { style: MODERN, walls: ['#9d9072'], brick: 1, seed: 141, roof: 'flat', cap: '#d8d8d2', board: 0.5 },
  // Beside the court: orange-red brick under dark tiles, as the first union house of 1952 (which of the houses that is, is assumed).
  darkGable: { style: LAMELLA, walls: ['#96604a'], brick: 1, roof: 'gabled' },
  // The oldest part in the north: pale yellow render under hipped copper roofs.
  copperRoofs: { style: STONE, walls: ['#cfbd95', '#d6c7a2'], roof: 'hipped', sheet: '#9fb9ab' },
};

const CAMPUS = [440, -2350, 870, -1760], NORTH = [400, -1760, 640, -1500]; // west, south, east, north in metres
const M = (floors, floor = 3.5) => Math.round((floors * floor + 0.8) * 10);

// By name on the map: look, height in decimetres (written: administration, school of architecture, library; the others read off an air photo).
const NAMED = {
  'CA-Huset': ['campusOffice', M(3, 3.3)],
  'SSPA': ['campusSchool', M(5, 3.2)],
  'Arkitektur-, Bygg- och Miljöteknik': ['campusSchool', M(5, 3.2)],
  'Chalmers Bibliotek Huvudbibliotek': ['campusLibrary', M(3, 3.2)],
  'Kemi och Bioteknik': ['campusSquares', M(4)],
  'Matematiska vetenskaper': ['campusSquares', M(4)],
  'Fysik': ['campusRows', M(4, 3.3)],
  'Maskinteknik': ['campusSquares', M(3, 3.8)],
};
const within = ([x0, y0, x1, y1], x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

/** Sets look and height of the campus houses. Returns how many were found. */
export function settle(buildings, chance) {
  let found = 0;
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const x = b.r[0][0] / 10, y = b.r[0][1] / 10, campus = within(CAMPUS, x, y), north = !campus && within(NORTH, x, y);
    if (Math.hypot(x - 477, y + 1998) < 25 && b.c == null) { b.look = 'darkGable'; b.h = 82; b.rc = '#4a4d55'; found++; continue; }
    if (b.g && b.c == null && Math.hypot(x - 398, y + 1981) < 9) { b.h = 28; continue; } // a hut before the assembly hall, not two floors
    const named = NAMED[b.n];
    if (!(named && within([400, -2400, 870, -1760], x, y)) && !((campus || north) && b.c === 'university' && b.g)) continue;
    const [look, h] = named ?? (north ? ['copperRoofs', M(3, 3.6)] : [chance(b) < 0.5 ? 'campusRows' : 'campusSquares', M(3 + Math.floor(chance(b) * 1.99))]);
    b.look = look; found++;
    if (b.g) b.h = h;
  }
  return found;
}
