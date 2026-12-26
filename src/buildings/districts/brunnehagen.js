// The middle of Tuve and Brunnehagen, beyond the city's own streets, from pipeline/far/brunnehagen.json (T73): slabs of the 1960s and 1970s, the blocks of the 2020s at Gunnestorpsvägen, Glöstorpsskolan, long terraces, linked villas.
// Outlines and eaves are the city's survey, roofs and what stands on them its aerial photo of 2025, which shops there are OpenStreetMap. No photo from the street was found: walls, doors and windows are guesses by the kind of
// house. docs/reference/brunnehagen.md. x east and z south, m.
import { DECKS } from '../../yards/far/brunnehagen.js';
import { floorsOf, pinDecks } from './backa.js';
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import DOORS from './brunnehagen-doors.js';
import { giveDoors } from './entrances.js';
import { tiledSlab } from './grinnekullen.js';
import { all, boxMiddle, keepDecks, settleHouses } from './settle.js';

const SLABS = [
  [[-2564.5, -5068.1], [-2544.2, -5120.4], [-2559.5, -5126.3]], [[-2525.1, -5088.3], [-2545.6, -5036.0], [-2530.3, -5030.0]], [[-2490.4, -5051.1], [-2511.0, -4998.9], [-2495.9, -4992.9]],
  [[-2591.4, -4920.2], [-2612.5, -4866.6], [-2597.2, -4860.6]], [[-2536.6, -4929.0], [-2557.8, -4875.5], [-2542.6, -4869.5]], [[-2483.2, -4934.8], [-2504.2, -4881.1], [-2488.9, -4875.1]],
];
/** A piece of roof from x0, z0 to x1, z1; its ridge, if it has one, along the longer side. */
const piece = (x0, z0, x1, z1, skin, more) => ({ at: x1 - x0 > z1 - z0 ? [x0, z0, x1, z0, x1, z1, x0, z1] : [x0, z0, x0, z1, x1, z1, x1, z0], skin, ...more });
const low = (skin, rise, ...at) => piece(...at, skin, { rise, walls: 0.05 }); // sheet that slopes a little to both sides
const box = (x, z) => piece(x - 1, z - 1.5, x + 1, z + 1.5, 'steel', { walls: 1.3 });

const ROOF = '#827c76'; // the tiles of all the hipped blocks
const WEST = [-1, 0], SOUTH = [0, -1];
const shop = { to: [WEST], h: 3, canopy: '#5a6166', portal: null, min: 20 }; // along Gunnestorpsvägen
const block = (wall, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], roof: 'flat', cap: '#c9cdcc', board: 0.25, stack: 0, noPlant: 1, balcony: { cols: ['#8b9194'], every: 3, court: 1 }, ...more });
const flat = (wall, deck, more) => ({ walls: [wall], roof: 'flat', deck: [deck], stack: 0, noPlant: 1, ...more });
const white = { deck: ['#dfe5e6'], cap: '#e6eaea' };

// Five villas by Gunnestorpsvägen with low rooms along three sides, each a house of its own in the data: middle of the villa, and one colour for all of it
const VILLAS = [[-2289.7, -4535.9, '#e9e6dc'], [-2272.6, -4556.1, '#e3d3a0'], [-2298.2, -4506.9, '#ece9e2'], [-2260.1, -4520.8, '#e6e2d6'], [-2295.1, -4480.9, '#dccb98']];

export const LOOKS = {
  ...Object.fromEntries(VILLAS.map(([, , wall], i) => [`brunneVilla${i}`, { style: WOOD, walls: [wall], roof: 'gabled' }])),
  ...Object.fromEntries(SLABS.map((s, i) => [`brunneSlab${i}`, tiledSlab([...s, 'tanTile'])])),
  brunneHip: { style: LAMELLA, felt: ROOF, walls: ['#cdbf9f', '#c6b594', '#d3c8ae'], plain: 1, roof: 'hipped', pitch: 0.24, tiles: 1, stack: 0, balcony: { cols: ['#d9d6cb'], every: 2, min: 40, to: [-0.3, -0.95] } },
  brunneLong: { style: LAMELLA, walls: ['#c6b594'], plain: 1, roof: 'hipped', pitch: 0.24, tiles: 1, stack: 0, balcony: { cols: ['#d9d6cb'], every: 2, min: 25, to: [0.93, -0.36] } },
  brunneGunne: { style: LAMELLA, ...flat('#d9d2c0', '#5f6b73', { plain: 1, cap: '#7d868b', board: 0.3, balcony: { cols: ['#e2e3df'], every: 2, min: 40, to: [1, 0] } }) },
  brunnePoint: { style: LAMELLA, ...flat('#cfc6b2', '#586670', { plain: 1, cap: '#6d777d', board: 0.3, balcony: { cols: ['#dcdcd6'], every: 2, min: 6, to: SOUTH } }) },
  brunneNorthYard: block('#ddd8cc', { ...white, shop, works: [low('white', 1.1, -2269, -4917.6, -2258.3, -4862.4), low('white', 1.2, -2269, -4917.6, -2234.2, -4905), low('white', 1.2, -2269, -4875, -2212, -4862.4)] }),
  brunneMidWest: block('#a98a78', { brick: 1, deck: ['#6b767d'], cap: '#6b767d', shop, works: [low('zinc', 1, -2267.7, -4840.8, -2254.6, -4777.6), low('zinc', 1, -2267.7, -4790, -2229.4, -4777.6)] }),
  brunneMidEast: block('#e0ddd4', { deck: ['#5e6970'], cap: '#6b767d', works: [
    piece(-2233, -4840, -2209.4, -4832.4, 'timber', { walls: 0.08 }), piece(-2217.4, -4832.4, -2209.4, -4806.5, 'timber', { walls: 0.08 }), piece(-2243, -4839.5, -2233.4, -4834.5, 'zinc', { walls: 2.6 }), piece(-2214.4, -4828, -2209.6, -4817, 'zinc', { walls: 2.6 }), // terraces, and rooms at them
  ] }),
  brunneTall: block('#8f7565', { brick: 1, deck: ['#59646b'], cap: '#6b767d', balcony: { cols: ['#a4a9ab'], every: 2, min: 30, to: SOUTH }, works: [piece(-2193.6, -4781.8, -2150.7, -4777.8, 'pale', { walls: 0.08 }), box(-2173, -4788)] }),
  brunneSouthYard: block('#d5cfc0', { ...white, shop, works: [low('white', 1.1, -2270.8, -4758.6, -2259.8, -4710), low('white', 1.1, -2262, -4711.4, -2207.9, -4701.4), low('white', 1.1, -2220.8, -4758.2, -2208, -4701.4)] }),
  brunneInner: block('#b9694c', { roof: 'gabled', pitch: 0.3, sheet: '#b0603f', solar: { to: SOUTH, over: [0.25, 0.75] }, balcony: { cols: ['#8b9194'], every: 2, min: 15, to: SOUTH } }),
  brunneSchool: { style: LAMELLA, fresh: 1, ...flat('#8d6f60', '#69634a', { brick: 1, plain: 1, cap: '#8b8f8c', board: 0.4, works: [
    piece(-2355, -5080.2, -2348.2, -5036.6, 'panel', { walls: 0.2 }), piece(-2348, -5075.8, -2341.4, -5041, 'panel', { walls: 0.2 }), piece(-2325.4, -5084, -2318, -5042.6, 'panel', { walls: 0.2 }), piece(-2317.8, -5084, -2310.8, -5038, 'panel', { walls: 0.2 }),
    piece(-2342.4, -5045.6, -2324.8, -5029.4, 'panel', { walls: 0.2 }), piece(-2333.6, -5104, -2323, -5090.5, 'moss', { walls: 2.2 }), box(-2337.6, -5065), box(-2329, -5065), box(-2339, -5055.5), box(-2329, -5055.5), box(-2333, -5112), box(-2330, -5111),
  ] }) },
  brunneHall: { style: INDUSTRY, walls: ['#b9c0c2'], hall: 1, roof: 'gabled', pitch: 0.07, sheet: '#8d9eac', stack: 0 },
  brunnePreschool: { style: WOOD, ...flat('#b5533c', '#7690a0', { plain: 1, cap: '#6f8594', board: 0.3 }) },
  brunneNursery: { style: WOOD, fresh: 1, ...flat('#a8835c', '#28323d', { plain: 1, cap: '#4c555b', board: 0.35 }) }, // the whole roof is solar panels
  brunneShop: { style: INDUSTRY, ...flat('#d3d2cb', '#6e7f86', { blind: 1, cap: '#59656b', board: 0.5, shop: { to: [WEST], h: 2.9, canopy: '#59656b', portal: null } }) },
  brunneDeck: { style: MODERN, ...flat('#b4b5b0', '#6f7072', { blind: 1, cap: '#c4c6c2' }) }, // cars stand on it: DECKS in yards/far/brunnehagen.js
  brunneSedum: { style: WOOD, ...flat('#8d7a66', '#665f48', { plain: 1, cap: '#777b78', board: 0.25 }) },
  brunnePale: { style: WOOD, walls: ['#e3e0d6', '#d5c79c', '#c9d0cc'], plain: 1, roof: 'gabled', pitch: 0.2, sheet: '#8ea6ae', stack: 0 },
  brunneRowA: { style: WOOD, walls: ['#b9b3a4'], plain: 1, roof: 'gabled', pitch: 0.09, sheet: '#6e7a80', stack: 0 },
  brunneRowB: { style: WOOD, walls: ['#a3563f'], plain: 1, roof: 'gabled', pitch: 0.09, sheet: '#6e7a80', stack: 0 },
  brunneLink: { style: WOOD, walls: ['#d9d2c0', '#b98f5e', '#c9c4b6'], plain: 1, roof: 'gabled', pitch: 0.5, tiles: 1, felt: '#c0694a', stack: 0 }, // Gunnestorps bygata: each home a step behind the next
  brunneOrange: { style: WOOD, walls: ['#d8cdb2'], plain: 1, roof: 'gabled', pitch: 0.38, tiles: 1, felt: '#c5764f', stack: 0 },
  brunneShed: { style: WOOD, ...flat('#8b7a66', '#5b656b', { blind: 1, cap: '#566067', board: 0.2 }) },
};

const HOUSES = [
  ...SLABS.map(([a, , c], i) => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, `brunneSlab${i}`]),
  ...all('brunneHip', [[-2449.2, -4801], [-2398.4, -4779.6], [-2472.7, -4722.6], [-2462.6, -4756.1], [-2408.4, -4746.1], [-2486.2, -4677.5], [-2432.1, -4667.6], [-2422, -4701.1], [-2509.8, -4599.1], [-2496.3, -4644], [-2445.6, -4622.6], [-2455.8, -4589]]),
  ...all('brunneGunne', [[-2142.8, -4957.1], [-2091.6, -4956.6], [-2040.4, -4956.1], [-2108.3, -4890.8], [-2070.9, -4835.7], [-2033.2, -4801.7]]),
  ...all('brunnePoint', [[-2238.4, -5121.6], [-2210.1, -5096.6], [-2168.2, -5096.9]]),
  [-2240.6, -4890, 'brunneNorthYard'], [-2248.5, -4809.1, 'brunneMidWest'], [-2228, -4809.1, 'brunneMidEast'], [-2172.2, -4785.9, 'brunneTall'], [-2239.4, -4730.1, 'brunneSouthYard'], [-2238.8, -4752.1, 'brunneInner'],
  [-2335.5, -5078.8, 'brunneSchool'], [-2336.7, -4960.1, 'brunneHall'], [-2261.2, -4970.2, 'brunneNursery'], [-2309.9, -4767.1, 'brunneShop'], [-2179.5, -4748.9, 'brunneDeck'], [-2389.6, -4342.4, 'brunneOrange'],
  ...all('brunnePreschool', [[-2410.5, -5013.4], [-2413.8, -4967.8], [-2381.8, -4964.9]]),
  ...all('brunneSedum', [[-2371.2, -5125.8], [-2199.9, -5020.3], [-2240, -4951.6], [-2240.6, -4805.3]]),
];

export const FLOORS = floorsOf(DECKS);

/** Comes before westernVillas, which gives all the others the shape of their roofs. */
export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  pinDecks(buildings, FLOORS);
  for (const b of buildings) {
    const x = b.r[0][0] / 10, z = -b.r[0][1] / 10;
    if (x < -2600 || x > -2000 || z < -5152 || z > -4250 || b.mh) continue;
    if (b.look === 'brunneNorthYard' && b.c === 'annexe') b.look = 'brunneShed'; // in the middle of the yard, so of the block as well
    if (!b.look && b.c === 'apartments' && b.words === 'Hip') { b.look = 'brunneLong'; b.rc = ROOF; found++; } // along the car park, in pieces
    if (!b.look && b.h > 24) {
      const [u, v] = boxMiddle(b.r[0]), villa = VILLAS.findIndex(([p, q]) => Math.hypot(u - p, v - q) < 10.5);
      if (villa >= 0) { b.look = `brunneVilla${villa}`; b.gables = b.words ?? ''; b.attic = 1; found++; }
    }
    if (b.look) b.rs = LOOKS[b.look]?.roof ?? b.rs;
    else if (b.c === 'terrace' && (z < -5000 || x < -2400)) { b.look = x > -2200 && z < -5000 ? 'brunnePale' : Math.round(z / 90) % 2 ? 'brunneRowA' : 'brunneRowB'; b.rs = 'gabled'; b.gables = b.words; found++; }
    else if (b.c === 'terrace') { b.look = 'brunneLink'; b.rs = 'gabled'; b.gables = 'V'; b.rc = LOOKS.brunneLink.felt; found++; }
    else if (b.c === 'annexe' && !b.words) { b.look = 'brunneShed'; b.rs = 'flat'; found++; }
  }
  keepDecks(buildings, LOOKS, /^brunne/);
  giveDoors(buildings, DOORS, 'pathDoors', { low: 26, short: 3 }); // as pipeline/far_doors.py chose them
  return found;
}
