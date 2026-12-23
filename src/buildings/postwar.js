// The big houses of 1950 to 1980, one by one: how high they are and what they are clad in. The map gives most of them no height, and
// the guess stops at six floors. Floors and colours from docs/reference/post-war-buildings.md; 3 m a floor in homes, 3.6 m in offices.
import { LAMELLA, MODERN } from './styles.js';
import { inside } from './shapes.js';

const COPPER = '#8ea896';

// `seed` for MODERN: under 115 bands of windows, to 190 separate ones, above that glass from floor to floor.
export const POSTWAR = {
  police: { style: LAMELLA, plain: 1, tight: 1, walls: ['#4a3a36'], brick: 1, roof: 'flat', cap: COPPER, board: 0.8 },
  copperTower: { style: MODERN, walls: ['#55645b'], seed: 140, roof: 'flat', cap: '#7d9489', board: 0.6 },
  redBands: { style: MODERN, walls: ['#54302a'], seed: 60, roof: 'flat', cap: COPPER, board: 0.7 },
  redSlab: { style: LAMELLA, walls: ['#8c685c'], brick: 1, roof: 'flat', cap: '#aec3bf', board: 0.8 },
  enamel: { style: MODERN, walls: ['#6d6b74'], seed: 70, roof: 'flat', cap: '#4d525e' },
  marble: { style: MODERN, walls: ['#e2e6e8'], seed: 150, roof: 'flat', cap: '#e0e1dc' },
  glassBands: { style: MODERN, foot: [8.5, '#342d32'], walls: ['#c9cdd7'], seed: 40, roof: 'flat', cap: '#d4d8de' },
  travertine: { style: MODERN, walls: ['#978e7f'], seed: 130, roof: 'flat', cap: COPPER },
  whiteStone: { style: LAMELLA, plain: 1, tight: 1, foot: [3.2, '#2a2a26'], walls: ['#c2c3c0'], roof: 'flat', cap: COPPER },
  yellowFlat: { style: LAMELLA, walls: ['#a99b84'], brick: 1, roof: 'flat', cap: '#6f6a60' },
  pointBlock: { style: LAMELLA, walls: ['#a39678'], brick: 1, roof: 'flat', cap: '#5f6365', board: 0.7, rail: '#c3c8c4' },
  creamSlab: { style: LAMELLA, walls: ['#d5cebc'], rail: '#c98f7d', roof: 'flat', cap: '#8ea896', board: 0.7 },
  // Masthuggsterrassen: ribbed aluminium sheet, each house in its own colour.
  brownSheet: { style: LAMELLA, plain: 1, walls: ['#857560'], roof: 'flat', cap: '#6d6152' },
  yellowSheet: { style: LAMELLA, plain: 1, walls: ['#cdb272'], roof: 'flat', cap: '#a8a59b' },
  whiteSheet: { style: LAMELLA, plain: 1, walls: ['#d6d6d0'], roof: 'flat', cap: '#b3b5b2' },
  rawConcrete: { style: MODERN, walls: ['#4c5d53'], seed: 60, gable: '#84817e', ends: 0.8, roof: 'flat', cap: '#7b7975' },
  greenShades: { style: MODERN, walls: ['#4c5d53'], seed: 60, roof: 'flat', cap: '#7b7975' },
  lowPanels: { style: MODERN, walls: ['#7c5a4c'], seed: 140, roof: 'flat', cap: '#c9c8c2' },
  warmBrick: { style: MODERN, walls: ['#a5937f'], brick: 1, seed: 140, roof: 'flat', cap: '#8b8478' },
  school: {
    style: LAMELLA, plain: 1, walls: ['#6b4f47'], brick: 1, roof: 'flat', cap: '#8f918e',
    tower: { ground: 1, ring: [-245.6, -1077.4, -260.6, -1076.6, -264.3, -1118.2, -249.3, -1119.6], h: 30, style: MODERN, seed: 130, wall: '#8b9a92', gable: '#c0b8af', cap: '#b9b4ac' },
  },
  hospital: {
    style: LAMELLA, plain: 1, walls: ['#85595c'], roof: 'flat', cap: '#8ca2aa',
    tower: { ring: [-359.3, -2787.3, -309.8, -2824.6, -300.7, -2812.7, -350.2, -2775.4], h: 65, wall: '#bfa992', brick: 1, cap: '#8ca2aa' },
  },
};

// A point inside each house (metres east and north), its look, its height in metres.
const HOUSES = [
  [922, -142, 'police', 33],              // police headquarters: nine floors
  [-1186, -1855, 'copperTower', 34],      // Vegahemmet's tower: eleven
  [-2694, -1290, 'redBands', 22],         // Majviken 1 and 2: seven
  [-2769, -1330, 'redBands', 22],
  [-2836, -1374, 'redBands', 28],         // Majviken 3: nine
  [-2825, -1576, 'redSlab', 25],          // Chapmans torg: eight
  [-2839, -1505, 'redSlab', 25],
  [451, -592, 'enamel', 29],              // Södra vägen/Storgatan: eight
  [-586, -649, 'marble', 22],             // Rosenlundsgatan
  [-355, -395, 'travertine', 25],         // Ekelundsgatan: one outline for houses of ten, seven and six floors
  [-760, -836, 'glassBands'],             // Järntorget, south-east side: the map has its height
  [-6, 147, 'whiteStone'],                // Östra Hamngatan 7 and 9: the map has their heights
  [-12, 161, 'whiteStone'],
  [-335, -1175, 'school', 8],             // school of business: wings of two floors, a tower of eight at the corner (its place is a guess)
  [-317, -2588, 'yellowFlat', 17],        // medical library
  [-329, -2800, 'hospital', 17],          // Sahlgrenska: low wings around an eighteen-floor slab
  [-1497, 1459, 'pointBlock'], [-1470, 1417, 'pointBlock'], [-1444, 1447, 'pointBlock'],  // Vågmästareplatsen
  [-1871, 1619, 'creamSlab'], [-1970, 1621, 'creamSlab'], // Wieselgrensplatsen
  [-1590, -1125, 'brownSheet'],           // Masthuggsterrassen at Klingners plats; which of the others is yellow and which white is a guess
  [-1457, -1093, 'whiteSheet', 20], [-1460, -1190, 'yellowSheet'], [-1430, -1140, 'whiteSheet'],
  [-2872, -1967, 'rawConcrete'],          // Dalheimers hus: the tall part, then the low ones in front of it
  [-2886, -1949, 'greenShades'], [-2898, -1958, 'lowPanels'],
  [-120, 20, 'warmBrick'],                // Köpmansgatan 16 to 26: the map has the whole block as one house
];

/** Sets `look` and height of the houses in the list; the map's own height goes first unless a fifth value is set. Returns how many were found. */
export function settlePostwar(buildings, houses = HOUSES) {
  const near = 200, xs = houses.map((h) => h[0]), ys = houses.map((h) => h[1]); // m; no house is longer than that
  const west = (Math.min(...xs) - near) * 10, east = (Math.max(...xs) + near) * 10, south = (Math.min(...ys) - near) * 10, north = (Math.max(...ys) + near) * 10;
  const left = houses.slice();
  for (const b of buildings) {
    const o = b.r[0], x0 = o[0], y0 = o[1];
    if (x0 < west || x0 > east || y0 < south || y0 > north) continue;
    for (let i = left.length - 1; i >= 0; i--) {
      const [x, y, look, h, sure] = left[i];
      if (Math.abs(x0 - x * 10) >= near * 10 || Math.abs(y0 - y * 10) >= near * 10 || !inside(o, x * 10, y * 10)) continue;
      left.splice(i, 1);
      b.look = look;
      if (h && (b.g || sure)) b.h = h * 10;
    }
  }
  return houses.length - left.length;
}
