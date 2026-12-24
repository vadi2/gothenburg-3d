// Gråberget, house by house, from the city's heritage study for its 2011 planning programme (Antikvariskt planeringsunderlag, Gråberget),
// whose map sorts every house by kind: yellow plastered slabs of 1950 with point houses in turn yellow and red along Kabelgatan, slabs of
// the same age clad since in brick or slabs of pebbles, and the large yellow brick blocks of the 1960s and 70s at Blåsutgatan and
// Seglaregatan. Heights: slabs of 3 to 4 floors, point houses from 7 in the north down to 3 where Kabelgatan ends, and up to 7 in the large
// blocks; how the point houses step down between those two is a guess. The ones in the study's photos have the colours seen there.
import { LAMELLA, PLAIN } from '../styles.js';
import { settleHouses } from './settle.js';

const YELLOW = '#d9c48f', RED = '#96584a';
const point = (wall, rail) => ({ style: LAMELLA, walls: [wall], rail, roof: 'hipped', tiles: 1 });
export const LOOKS = {
  graYellow: point(YELLOW, RED), graRed: point(RED, YELLOW),
  graSlab: { style: LAMELLA, walls: [YELLOW, '#dccb9e'], rail: '#d8cfb4', roof: 'hipped', tiles: 1 },
  graClad: { style: LAMELLA, walls: ['#c0a093', '#cdb9a0', '#c9ae9f'], roof: 'gabled', tiles: 1 },                    // slabs of pink or beige pebbles
  graCladBrick: { style: LAMELLA, walls: ['#b0584a'], brick: 1, roof: 'gabled', tiles: 1 },                            // new red brick, Blåsutgatan
  graCladYellow: { style: LAMELLA, walls: ['#c39a55'], brick: 1, roof: 'gabled', tiles: 1 },
  blasut: { style: LAMELLA, walls: ['#b08d55'], brick: 1, roof: 'flat', cap: '#4a4038', rail: '#8f8a82', board: 0.7 }, // brown frames, fronts of grey pebbles
  seglare: { style: LAMELLA, walls: ['#bd9552'], brick: 1, roof: 'flat', cap: '#c9ccc9', rail: '#c9cbc4', board: 0.7 }, // white frames, pale sheet
  graLow: { style: LAMELLA, walls: ['#b08d55'], brick: 1, plain: 1, roof: 'hipped', tiles: 1 },                         // the nursery, one floor
  cistern: { style: PLAIN, walls: ['#8b8a83'], roof: 'flat', cap: '#77766f', board: 0.5 },                             // 1940: a tank of concrete above ground
};

const RED_TILES = ['#bd8a74', '#b07f6c', '#a87767', '#b8917f'];
const floors = (n) => n * 31 + 10; // dm, as the map has it where somebody has counted the floors
// Middle of each house on the map (x east, z south, metres), its look, its floors.
const HOUSES = [
  // Point houses, downhill to uphill along Kabelgatan
  [-2554, 1730, 'graYellow', 7], [-2531, 1787, 'graRed', 7], [-2509, 1842, 'graYellow', 6], [-2491, 1897, 'graRed', 6], [-2480, 1953, 'graYellow', 5],
  [-2471, 2012, 'graRed', 5], [-2465, 2059, 'graYellow', 4], [-2432, 2090, 'graRed', 4], [-2392, 2078, 'graYellow', 4],
  [-2375, 2028, 'graRed', 3], [-2369, 1978, 'graYellow', 3], [-2378, 1938, 'graRed', 3],
  // Slabs at Kabelgatan and Vantgatan
  [-2457, 1838, 'graSlab', 4], [-2396, 1807, 'graSlab', 4], [-2356, 1877, 'graSlab', 4], [-2432, 1977, 'graSlab', 4], [-2337, 2008, 'graSlab', 4], [-2359, 2093, 'graSlab', 4],
  [-2423, 2133, 'graSlab', 4],
  // Clad: Vantgatan's end, Ärlegatan, Märlspiksgatan, the three north of Blåsutgatan
  [-2454, 1770, 'graClad', 4], [-2708, 2014, 'graCladYellow', 4], [-2657, 2067, 'graCladYellow', 4], [-2630, 2129, 'graCladYellow', 4],
  [-2570, 2028, 'graClad', 4], [-2539, 1978, 'graClad', 4], [-2510, 2034, 'graClad', 4], [-2499, 2082, 'graClad', 4], [-2540, 2105, 'graClad', 4],
  [-2763, 1592, 'graClad', 4], [-2755, 1624, 'graClad', 4], [-2726, 1649, 'graCladBrick', 4],
  // Blåsutgatan: the gallery house round a yard, the slabs, the row along Kabelgatan (one outline with a wooden house of the 1930s in it)
  [-2671, 1603, 'blasut', 7], [-2654, 1678, 'blasut', 7], [-2694, 1686, 'blasut', 7], [-2733, 1694, 'blasut', 7], [-2770, 1707, 'blasut', 7], [-2594, 1730, 'blasut', 4],
  // Seglaregatan: three tall ones, two long low ones
  [-2768, 1809, 'seglare', 7], [-2822, 1858, 'seglare', 7], [-2791, 1915, 'seglare', 7], [-2843, 1815, 'seglare', 4], [-2871, 1910, 'seglare', 4],
  [-2394, 1894, 'graLow', 1],
  [-2665, 1859, 'cistern', 2],
];

export function settle(buildings, chance) {
  const found = settleHouses(buildings, HOUSES.map(([x, z, look, n]) => [x, z, look, floors(n), look === 'seglare' && n === 4 ? 0 : 1]), LOOKS);
  for (const b of buildings) if (LOOKS[b.look]?.tiles) b.rc = RED_TILES[Math.floor(((chance(b) * 577) % 1) * RED_TILES.length)];
  return found;
}
