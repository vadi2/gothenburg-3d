// Nedre Johanneberg, 1924 to 1938: whole blocks of five to seven floors in dark red-brown hand-made brick on a foot of granite, under tiles. And the slabs in
// pale render of 1937 to 1939 east of them, and those of 1942 to 1944 between Engdahlsgatan and Eklandagatan. From the city museum's book, photos and the
// city's aerial picture of 2025, see docs/reference/johanneberg.md, which also says what is a guess.
import { LAMELLA, STONE } from '../styles.js';
import { settleHouses } from './settle.js';

// Terrassgatan and Kjellbergsgatan, 1924 to 1928: classical, a ground floor of granite and small dormers of red sheet.
const old = { style: STONE, brick: 1, tiles: 1, dormers: 1, walls: ['#6b4539', '#71493b', '#654036', '#774d3e'], seed: 125 };
// The three blocks after them, 1928 to 1937: plain walls of brick from the granite foot up.
const plain = { style: STONE, brick: 1, tiles: 1, walls: ['#6d4438', '#74493b', '#7a4c3c', '#66413a'], seed: 91, foot: [1, '#8b8782'] };
/** Slabs of pale render. */
const slab = (wall, balcony, more) => ({ style: LAMELLA, walls: [wall], balcony: { cols: [balcony], every: 3, min: 9 }, ...more });
const flat = { roof: 'flat', attic: 1 };

export const LOOKS = {
  njOld: old,
  njPlain: plain,
  njBays: { ...plain, iron: 1 },
  // Kvarteret Entitan, 1935 to 1938: functionalist, wide windows and balconies.
  njEntitan: { style: LAMELLA, brick: 1, tiles: 1, roof: 'gabled', walls: ['#74493b', '#7b4f40'], foot: [1, '#8b8782'], balcony: { cols: ['#5a4a42'], every: 4, min: 12 } },
  njCream: slab('#d9d0b8', '#d8d1be', flat), njWhite: slab('#dcd8cc', '#d8d3c5', flat), njSand: slab('#cdbfa0', '#d2c8ae', flat),
  njSaddle: slab('#dbd6c8', '#d8d3c5', { roof: 'gabled', tiles: 1 }), njSaddleWarm: slab('#d8cdb2', '#d8d1be', { roof: 'gabled', tiles: 1 }),
  // The three by Eklandagatan have a low roof of dark felt.
  njLow: slab('#d6d2c7', '#cfcbc0', { roof: 'gabled', pitch: 0.12, sheet: '#6a6e6d' }),
  njPlate: { style: LAMELLA, walls: ['#cfcfca'], roof: 'flat', cap: '#8d9192', plain: 1 },
  // The student home Viktor Rydberg, 1952.
  njStudents: { style: LAMELLA, brick: 1, tiles: 1, roof: 'gabled', walls: ['#a98c63'], plain: 1 },
};

const BLOCKS = [
  [560, 1440, 672, 1590, 'njOld'], [640, 1500, 762, 1702, 'njPlain'], [700, 1690, 806, 1768, 'njPlain'], [806, 1645, 898, 1760, 'njEntitan'],
]; // [x0, z0, x1, z1, look]: every block of flats whose middle lies there

const HOUSES = [
  [803, 1530, 'njCream', 0, 0, '#b97d78'], [832, 1557, 'njWhite', 0, 0, '#ba6458'], [862, 1584, 'njCream', 0, 0, '#cab3a8'], [830, 1604, 'njWhite', 0, 0, '#ac625b'],
  [770, 1551, 'njWhite', 0, 0, '#d2c0af'], [800, 1578, 'njSand', 0, 0, '#b78370'], [768, 1599, 'njCream', 0, 0, '#968980'], [796, 1625, 'njWhite', 0, 0, '#6e8488'],
  [781, 2304, 'njSaddle', 0, 0, '#ba937b'], [813, 2291, 'njSaddleWarm', 0, 0, '#ca9673'], [849, 2277, 'njSaddle', 0, 0, '#c18a68'], [801, 2367, 'njSaddleWarm', 0, 0, '#c19b85'], [838, 2358, 'njSaddle', 0, 0, '#bd8c70'],
  [883, 2263, 'njSaddleWarm', 0, 0, '#99816a'], [918, 2249, 'njSaddle', 0, 0, '#95806b'], [878, 2348, 'njLow'], [917, 2339, 'njLow'], [957, 2329, 'njLow'],
  [1186, 1920, 'njPlate', 0, 0, '#c2c5c6'], [961, 1874, 'njStudents', 0, 0, '#a06a58'], [963, 1843, 'njStudents', 0, 0, '#bd7d62'], [955, 1819, 'njStudents', 0, 0, '#b87a60'],
];

export function settle(buildings, chance) {
  let n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (b.look || b.mh || b.c !== 'apartments') continue;
    const r = b.r[0], xs = r.filter((_, i) => !(i % 2)), ys = r.filter((_, i) => i % 2);
    const x = (Math.min(...xs) + Math.max(...xs)) / 20, z = -(Math.min(...ys) + Math.max(...ys)) / 20, block = BLOCKS.find(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
    if (!block) continue;
    b.look = block[4] === 'njPlain' && (chance(b) * 173) % 1 < 0.35 ? 'njBays' : block[4];
    n++;
  }
  return n;
}
