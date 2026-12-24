// Rangeltorpsgatan in the north of Skår, 1927 to 1930, by G. Ålander and R. Hall: rows of small wooden homes under one tiled roof with a dormer to each side
// of every home, and across the street pairs of lower ones under broken roofs with windows only in the gables. See docs/reference/skar.md, also for what is a guess.
import { WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

// The walls that show on the photo are white, pale grey and, twice, pale red.
const PALE = ['#e2e0d8', '#dcd8cb', '#d9d1ba', '#cfd1cd'], PINK = ['#d9b9ad'];
const row = (walls, more) => ({ style: WOOD, walls, roof: 'gabled', pitch: 0.62, tiles: 1, dormers: 1, ...more });
const pair = (walls, more) => ({ style: WOOD, walls, roof: 'gambrel', pitch: 0.85, tiles: 1, dormers: 'gables', ...more });

export const LOOKS = {
  rangelRow: row(PALE, { single: 1 }),
  rangelWhite: row(['#e2e0d8'], { single: 1 }),
  rangelTwo: row(PALE),
  rangelTwoWhite: row(['#e2e0d8']),
  rangelPair: pair(PALE),
  rangelPink: pair(PINK),
  rangelGreen: pair(PALE, { felt: '#5d7a68' }),
};

const all = (look, places) => places.map(([x, z]) => [x, z, look]);
const HOUSES = [
  // West of the street, from north to south.
  ...all('rangelRow', [[2328, 1193], [2330, 1200], [2332, 1206], [2334, 1213], [2336, 1220], [2338, 1226]]), [2340, 1233, 'rangelWhite'],
  ...all('rangelRow', [[2346, 1251], [2348, 1258], [2350, 1265], [2352, 1271]]), [2355, 1278, 'rangelWhite'],
  ...all('rangelRow', [[2358, 1295], [2359, 1302], [2360, 1309], [2361, 1316]]), [2362, 1323, 'rangelWhite'],
  ...all('rangelRow', [[2365, 1340], [2366, 1347], [2367, 1355], [2369, 1362]]), [2370, 1369, 'rangelWhite'],
  ...all('rangelRow', [[2373, 1385], [2375, 1391], [2377, 1397], [2379, 1403]]), [2380, 1410, 'rangelWhite'],
  ...all('rangelRow', [[2385, 1425], [2388, 1431], [2390, 1438], [2393, 1444], [2396, 1450]]),
  // The row across the north end, and the one behind the pairs, whose homes have two dormers to each side.
  ...all('rangelRow', [[2360, 1186], [2364, 1191], [2369, 1196], [2373, 1201], [2377, 1206], [2381, 1211], [2385, 1216]]),
  ...all('rangelTwo', [[2435, 1368], [2435, 1376], [2435, 1383], [2434, 1390], [2434, 1398]]), [2434, 1406, 'rangelTwoWhite'],
  // East of the street.
  ...all('rangelPair', [[2375, 1250], [2384, 1293], [2385, 1300], [2388, 1317], [2391, 1336], [2391, 1342], [2393, 1358], [2394, 1363], [2398, 1377], [2399, 1383], [2417, 1443]]),
  ...all('rangelPink', [[2403, 1397], [2405, 1403], [2409, 1417], [2411, 1422]]), [2379, 1275, 'rangelGreen'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
