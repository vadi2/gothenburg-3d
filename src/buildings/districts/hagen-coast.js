// The large houses between Hagen and the sea, x -6000 to -5000, z 2500 to 4205 (pipeline/hagen-coast.json, by western_villas.py; in public/data/far-houses.json): homes on the shore under pale blue sheet, rows round a green under sheet and felt, the depot of the trams, workshops, shops round a square.
// Outlines and eaves are the city's survey; roofs were seen in the aerial photo of 2025. Walls, windows and doors are a guess, but for what shows of them there: white ends, pale walls by the square. The villas round them: western-villas.js. docs/reference/hagen.md
import { homeDoors } from './home-doors.js';
import { all, settleHouses } from './settle.js';
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';

const EDGE = '#d9d8d2';
const flat = (style, wall, more) => ({ style, walls: [wall], plain: 1, roof: 'flat', cap: EDGE, stack: 0, ...more });
const ridge = (style, wall, pitch, more) => ({ style, walls: [wall], plain: 1, roof: 'gabled', pitch, stack: 0, ...more });

export const LOOKS = {
  coastShore: ridge(LAMELLA, '#e3e0d6', 0.4, { fresh: 1 }),
  coastRow: flat(LAMELLA, '#d9d4c8', { cap: '#5a5f63' }), coastCourts: flat(LAMELLA, '#d9d4c8', { cap: '#a9ccba' }),
  coastCabins: flat(LAMELLA, '#c9c8c2'), coastBrown: flat(LAMELLA, '#b98f74', { cap: '#b99a83' }),
  coastTower: flat(LAMELLA, '#dedbd2', { fresh: 1, plain: 0 }), coastSquare: flat(MODERN, '#d6d2c8'),
  coastHall: flat(INDUSTRY, '#c4c5c2'), coastWorks: ridge(INDUSTRY, '#b9bbb8', 0.12), coastSchool: flat(LAMELLA, '#cfc7b8'),
};

const HOUSES = [ // x, z, look
  ...all('coastShore', [[-5146.4, 2510.6], [-5137.5, 2508.7], [-5128.7, 2508.3], [-5120.2, 2505], [-5106.4, 2504.5], [-5098.6, 2503], [-5090.2, 2504.2], [-5085.6, 2500.4], [-5069.6, 2501.8], [-5060.2, 2501.4], [-5050.7, 2501.2], [-5212.1, 2545.2], [-5210.9, 2536.3], [-5170.1, 2517.6], [-5215.4, 2554.7], [-5197.2, 2525.7]]),
  ...all('coastRow', [[-5653.9, 3237], [-5576.4, 3231.8], [-5535.1, 3280.7]]), ...all('coastCourts', [[-5622.3, 3274.3], [-5582.4, 3315.2]]),
  ...all('coastCabins', [[-5973.4, 3221.8], [-5958.8, 3231.7], [-5943.8, 3241], [-5929.2, 3250.9]]), [-5883.1, 3570.4, 'coastBrown'], [-5707.7, 4095.9, 'coastTower'],
  ...all('coastSquare', [[-5653.4, 4115.4], [-5660.2, 4157.2], [-5644.9, 4153.6]]), [-5689.2, 3055.2, 'coastSchool'],
  ...all('coastHall', [[-5665.2, 2865.1], [-5734.2, 2906.2], [-5715.4, 2899.1], [-5913.2, 3474.2], [-5837, 3791.6]]),
  ...all('coastWorks', [[-5529.6, 2991.9], [-5875.6, 3424.6], [-5793.4, 3626.7], [-5819.4, 3674.3], [-5726, 3709.1]]),
];

/** Sets their looks. Comes before western-villas.js, which has the villas. Returns how many houses it found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'coastRow' || b.look === 'coastCourts') b.doors = homeDoors(b.r[0]);
  return found;
}
