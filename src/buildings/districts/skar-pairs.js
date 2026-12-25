// Double houses in Skår and Bö whose halves are two houses on the map: one roof lies over both, its ridge running through the wall between them.
// By itself every half gets a ridge along its longer side, which is that wall. All of these were checked on the city's aerial photo of 2025; the pairs in the
// garden of Stora Gårda are not here, because there every home does have a ridge of its own. See docs/reference/skar.md.
import { boxMiddle } from './settle.js';

// The middles of the two halves, x east and z south in metres.
const PAIRS = [
  [1935, 1302, 1933, 1296], [1940, 1238, 1949, 1235], [1940, 1316, 1942, 1321], [1947, 1334, 1949, 1339], [2028, 1505, 2030, 1512], [2043, 1535, 2038, 1528], [2112, 1446, 2115, 1452], [2114, 1218, 2110, 1210],
  [2123, 1237, 2126, 1243], [2126, 1387, 2131, 1396], [2145, 1421, 2140, 1412], [2149, 1293, 2146, 1286], [2158, 1314, 2155, 1307], [2169, 1389, 2165, 1383], [2188, 1165, 2184, 1159], [2188, 1511, 2190, 1518],
  [2190, 1379, 2186, 1371], [2199, 1184, 2196, 1178], [2208, 1199, 2211, 1206], [2210, 1510, 2207, 1503], [2223, 1222, 2224, 1228], [2227, 1286, 2223, 1280], [2233, 1245, 2237, 1251], [2250, 1275, 2246, 1268],
  [2269, 1225, 2267, 1217], [2276, 1257, 2274, 1248], [2283, 898, 2275, 898], [2302, 1331, 2310, 1328], [2303, 1241, 2304, 1247], [2337, 1333, 2336, 1323], [2384, 1293, 2385, 1300], [2391, 1342, 2390, 1336],
  [2394, 1363, 2393, 1358], [2397, 1262, 2404, 1265], [2398, 1377, 2399, 1383], [2405, 1403, 2403, 1397], [2409, 1417, 2411, 1422], [2416, 1181, 2406, 1183], [2422, 1271, 2430, 1274], [2422, 1319, 2423, 1329],
  [2426, 1205, 2416, 1207], [2455, 1312, 2455, 1303], [2456, 1356, 2456, 1365], [2456, 1415, 2456, 1408], [2476, 1170, 2474, 1160], [2480, 1326, 2480, 1316], [2487, 1237, 2487, 1225], [2495, 1261, 2484, 1258],
  [2520, 1135, 2520, 1128], [2520, 1219, 2520, 1212], [2521, 972, 2521, 982], [2521, 1235, 2522, 1242], [2524, 1257, 2524, 1264], [2553, 1237, 2552, 1229], [2556, 970, 2556, 980], [2588, 926, 2579, 922],
  [2595, 960, 2586, 957],
];
/** Three of them, by their first half: their outer ends slope as well. */
const HIPPED = [[2114, 1218], [2123, 1237], [2126, 1387]];

export const LOOKS = {};

/** Turns the ridges and slopes the ends only: colours and walls come from the other tables. */
export function settle(buildings) {
  const west = Math.min(...PAIRS.map((p) => Math.min(p[0], p[2]))) - 25, east = Math.max(...PAIRS.map((p) => Math.max(p[0], p[2]))) + 25;
  for (const b of buildings) {
    const r = b.r[0], x = r[0] / 10;
    if (b.mh || x < west || x > east) continue;
    const [cx, cz] = boxMiddle(r), here = (hx, hz) => Math.abs(cx - hx) < 2 && Math.abs(cz - hz) < 2;
    const pair = PAIRS.find(([ax, az, bx, bz]) => here(ax, az) || here(bx, bz));
    if (!pair) continue;
    const [ax, az, bx, bz] = pair, long = Math.hypot(bx - ax, bz - az);
    b.way = [(bx - ax) / long, (az - bz) / long]; // east and north
    b.rx = 1;
    if (HIPPED.some(([x, z]) => x === ax && z === az)) b.hipAt = here(ax, az) ? [2 * ax - bx, az * -2 + bz] : [2 * bx - ax, bz * -2 + az]; // away from the other half, east and north
  }
  return 0;
}
