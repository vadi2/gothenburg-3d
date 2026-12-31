// The yacht harbour in Lindholmen's basin: sailing yachts and motor cruisers of 7 to 20 m, square to the four jetties between Y-shaped steel booms, and three along the eastern quay.
// Places, lengths, headings and the colours seen from above: the city's aerial photo of April 2025 (CC0; docs/reference/lindholmen-from-above.md). Guesses: all heights, the rigs, the hulls'
// sides, the booms' height over the water. No names on the boats. Boats and booms are drawn as those at Lilla Bommen (bommen-marina.js).
import { BIG, LOW, MIDDLE, big, boom, ropes } from './bommen-marina.js';
import { placed } from './eriksberg-ships.js';
import { day, fleet, laidUp, motor, sailer } from './eriksberg-pier.js';

const NAVY = '#27476e', BLUE = '#2f6fb0', RED = '#8f3f3c', SEA = '#3f8f8c', TARP = '#6f7f88', PALE = '#d3d6d2', SAND = '#c9b48c', DARK = '#33424c', STEEL = '#8d979b';

/** What the map's own boats have here gives way: x, z. */
export const inYachtHarbour = (x, z) => x > -1482 && x < -1340 && z > 62 && z < 262;

/** Bow and stern [x, z], beam, what stands on deck; the rest as in eriksberg-pier.js. */
export const YACHTS = [
  // along the western jetty, from the north
  { bow: [-1460.2, 120.9], stern: [-1474.7, 126.9], beam: 4.2, build: big, cloth: BLUE, spec: BIG },
  { bow: [-1466.4, 143.2], stern: [-1457.2, 138.1], beam: 3.3, build: sailer, high: 13, hood: PALE },
  { bow: [-1461.9, 151.6], stern: [-1453.8, 147.9], beam: 2.7, build: sailer, high: 10, spec: LOW },
  { bow: [-1450.3, 151.1], stern: [-1460.8, 156.1], beam: 3.2, build: motor, cloth: PALE, spec: MIDDLE },
  { bow: [-1441, 167.5], stern: [-1452.5, 174.6], beam: 4, build: big, spec: BIG },
  { bow: [-1435.8, 181.4], stern: [-1447.1, 187.1], beam: 3.6, build: big, spec: MIDDLE },
  { bow: [-1443.3, 196], stern: [-1435.4, 192.3], beam: 2.8, build: day, cloth: PALE, spec: LOW },
  { bow: [-1436.1, 213.3], stern: [-1426.7, 209.2], beam: 3, build: sailer, high: 12 },
  { bow: [-1430.8, 226.1], stern: [-1417.1, 221], beam: 4, build: sailer, high: 17, spec: { deck: 1.2 } },
  { bow: [-1419, 248.2], stern: [-1407.1, 241.5], beam: 4, build: sailer, high: 17, sail: NAVY, spec: { deck: 1.2 } },
  // along the eastern quay
  { bow: [-1402.8, 73.1], stern: [-1394.7, 91.7], beam: 4.8, quay: 0.8, build: big, spec: { ...BIG, deck: 2, bow: 1.2 } },
  { bow: [-1383, 119], stern: [-1375.8, 136], beam: 4.2, quay: 1.3, build: sailer, high: 18, sail: TARP, spec: { deck: 1.2, floor: SAND } },
  { bow: [-1358.7, 176.4], stern: [-1362.8, 164.6], beam: 3.8, quay: -1.7, build: motor, cloth: BLUE, spec: { ...MIDDLE, floor: SAND } },
  // the northern jetty, both sides
  { bow: [-1419.6, 120.8], stern: [-1425, 107.3], beam: 3.8, build: laidUp, cloth: PALE },
  { bow: [-1417.5, 101.6], stern: [-1412.4, 116.4], beam: 3.7, build: sailer, high: 16, spec: { deck: 1.2 } },
  { bow: [-1407.5, 115], stern: [-1410.8, 102.8], beam: 3.4, build: sailer, high: 14, sail: BLUE },
  { bow: [-1406.8, 99.6], stern: [-1401.9, 112.5], beam: 3.8, build: sailer, high: 15, hood: TARP },
  { bow: [-1402.9, 96.8], stern: [-1395.8, 109.4], beam: 3.9, build: sailer, high: 16, spec: { deck: 1.2 } },
  { bow: [-1424.1, 126.4], stern: [-1419.1, 137.8], beam: 3.7, build: sailer, high: 14, hood: SEA },
  { bow: [-1409.2, 132.4], stern: [-1413.6, 121.9], beam: 3.2, build: sailer, high: 12, hood: TARP },
  { bow: [-1401.7, 117.3], stern: [-1398.1, 126.4], beam: 2.6, build: sailer, high: 11, sail: SEA },
  { bow: [-1390, 112.8], stern: [-1385.4, 123.6], beam: 3.2, build: sailer, high: 12 },
  // the middle one
  { bow: [-1411.9, 153.9], stern: [-1407.5, 164.1], beam: 3.2, build: sailer, high: 12 },
  { bow: [-1393.6, 157.9], stern: [-1397.9, 146.7], beam: 3.5, build: sailer, high: 13, hood: TARP },
  { bow: [-1390.2, 139.4], stern: [-1384.3, 153.3], beam: 4, build: sailer, high: 16, hood: NAVY, spec: { deck: 1.2 } },
  { bow: [-1378.1, 150.4], stern: [-1382.5, 140.7], beam: 3.5, build: motor, cloth: PALE, spec: MIDDLE },
  { bow: [-1374.6, 148.1], stern: [-1378.3, 140], beam: 2.7, build: motor, cloth: NAVY, spec: MIDDLE },
  { bow: [-1391.2, 173.9], stern: [-1395.4, 164.2], beam: 3, build: sailer, high: 12, sail: RED },
  { bow: [-1382.7, 170.2], stern: [-1387.5, 160.4], beam: 3, build: sailer, high: 12, hood: BLUE },
  { bow: [-1375.8, 165.7], stern: [-1380.4, 156.2], beam: 3.7, build: motor, cloth: SEA, spec: { ...MIDDLE, hull: DARK } },
  // the southern one
  { bow: [-1383.1, 194.2], stern: [-1386, 187.5], beam: 2.8, build: day, cloth: PALE, spec: LOW },
  { bow: [-1383.6, 180], stern: [-1379.6, 192.1], beam: 3.6, build: sailer, high: 14, hood: NAVY },
  { bow: [-1374, 177.5], stern: [-1370.7, 188.8], beam: 3.4, build: sailer, high: 14, hood: NAVY },
].map((b) => placed({ ...b, fast: false }));

/** The jetties of the map, in the middle, [x, z, x, z]; the narrow ones across the ends of two of them stand where the photo has broad booms.
 * Two begin 1 m further in, so that a rope round their ends is made fast on them. */
const JETTIES = [[-1383.3, 106.9, -1429.4, 126.4], [-1432.7, 115.1, -1428.3, 125.9], [-1428.3, 125.9, -1423.2, 139.6], [-1474.2, 131, -1420.3, 254.8], [-1365.9, 148.1, -1411.4, 167.9],
  [-1415.3, 157.3, -1410.3, 167.4], [-1410.3, 167.4, -1405, 179.3], [-1350.8, 182.6, -1394.2, 201], [-1425.2, 255.8, -1383.5, 238.1]];
/** The booms: foot at the jetty and end [x, z], off the photo. */
export const YACHT_BOOMS = [
  [-1471.2, 131.2, -1462.9, 126.5], [-1469.6, 135.8, -1460.4, 132.3], [-1465.8, 144.6, -1456.8, 141.4], [-1462, 153.2, -1453.2, 149.8], [-1458.3, 162.5, -1449.4, 158.6], [-1454.2, 171.5, -1445.8, 167.9], [-1450.8, 180, -1441.8, 176.5], [-1447.1, 189.2, -1438.1, 185.4], [-1443.3, 197.5, -1434.3, 193.8], [-1439.2, 206.2, -1430.4, 202.5], [-1435.8, 215.4, -1426.8, 211.7], [-1432.1, 224.2, -1423.3, 220.4], [-1427.9, 232.9, -1419, 229.2], [-1424.2, 241.7, -1415.2, 237.9],
  [-1416.9, 119.8, -1421.9, 109.5], [-1408.7, 115.6, -1413.2, 106.1], [-1399.2, 111.4, -1403.9, 101.7], [-1388.3, 107.5, -1393.1, 96.7], [-1419.4, 124.4, -1415.8, 133.2], [-1411.7, 121.4, -1408.1, 130.1], [-1403.9, 117.8, -1400, 126.7], [-1395.8, 114.7, -1392.1, 123.5], [-1388.1, 111.1, -1384.2, 120],
  [-1402.9, 162.5, -1407.2, 153.9], [-1395, 158.8, -1399.6, 150.2], [-1387.5, 155, -1391.9, 146.7], [-1380, 151.2, -1384.2, 143.1], [-1372.1, 148.3, -1376.2, 139.3], [-1401.7, 166.2, -1397.7, 175], [-1393.8, 162.5, -1389.8, 171.2], [-1385.8, 159.2, -1382.1, 167.5], [-1378.1, 155.4, -1374.3, 164], [-1370.8, 152.1, -1366.7, 160.6],
  [-1393.8, 198, -1398.3, 188.9], [-1384.9, 194.7, -1389.7, 185.6], [-1375.8, 190.9, -1380.4, 180.8], [-1367.5, 187.1, -1371.7, 178.8], [-1358.8, 183.8, -1362.5, 175.4],
];

/** Its middle is in the water, where the ground of the map is as high as the quay. */
export const LINDHOLMEN_YACHTS = { name: 'Yacht harbour, Lindholmen', e: -1420, n: -190, afloat: true, build(s) {
  s.finish([STEEL, BLUE, RED, SEA, TARP, DARK], 0.45);
  const solids = fleet(s, YACHTS);
  for (const b of YACHTS) ropes(s, JETTIES, b);
  s.at(0, 0, 0);
  for (const b of YACHT_BOOMS) boom(s, JETTIES, b);
  return solids;
} };
