// The oil depots of Rya between the refinery and the river, x -5712 to -5012, z 905 to 1800 (T61): some 200 tanks, the pipes from one to the other and to the quays, the places where lorries are filled.
// Place, radius and height of every tank are the city's survey (pipeline/far_tanks.py); pipes, walls and filling places are traced on its aerial photo of 2025 (CC0): docs/reference/rya.md. The houses are in src/buildings/districts/rya-depots.js, the ground in src/yards/far/rya-depots.js.
import { paint } from '../core/landmark-kit.js';
import { NOTHING, dice, frame, rectOf } from '../landmarks/plants.js';
import { TANKS as SURVEYED } from '../landmarks/tanks/rya-depots.js';
import { beam, lattice, worksBeyond } from '../landmarks/works-beyond.js';
import { strip } from './savenas-heat.js';

const BLUE = paint('#6d9bb8', 'smooth'), STEEL = paint('#7b8386', 'smooth'), GRATE = paint('#63696b', 'smooth'), YELLOW = paint('#c9a53c', 'smooth'), CONCRETE = paint('#b3ada0', 0), CREAM = paint('#cbbd91', 0), SHELL = paint('#c4c8c4', 'smooth');

/** Racks of pipes 6 m up, see works-beyond.js. */
const rack = (n, at, more) => ({ n, apart: 0.7, span: 13, straight: true, at: at.map(([x, z, y = 6]) => [x, z, y]), ...more });
/** One free span over a street or the railway: supports only where it begins and ends. */
const over = (n, a, b) => rack(n, [a, b], { span: 99 });
const BRIDGES = [
  over(3, [-5296, 1174, 7], [-5264, 1212, 7]), // over the street to the tanks by the railway
  over(3, [-5148.5, 1400.5, 7], [-5110, 1396, 7]), over(3, [-5169.5, 1199, 7], [-5127, 1198, 7]), // over the railway
];
const HIGH = [
  rack(7, [[-5702, 941], [-5698, 1100], [-5695, 1201]]), rack(6, [[-5703, 1205], [-5700, 1337], [-5645, 1355], [-5565, 1383], [-5500, 1403], [-5458, 1413], [-5452, 1426], [-5360, 1449], [-5302, 1466]]),
  rack(5, [[-5711, 1190], [-5710, 1350], [-5660, 1366], [-5600, 1387], [-5536, 1407], [-5498, 1412], [-5470, 1424], [-5446, 1441], [-5360, 1462], [-5305, 1478]]),
  rack(6, [[-5691, 1201.5], [-5684, 1201.3]]), over(6, [-5684, 1201.3], [-5657, 1200.6]), rack(6, [[-5657, 1200.6], [-5600, 1199], [-5500, 1195.5]]), rack(5, [[-5517, 1080], [-5504, 1080.5], [-5502, 1130], [-5499, 1191]]),
  over(6, [-5303, 1471], [-5281, 1469.4]), rack(6, [[-5281, 1469.4], [-5190, 1464], [-5110, 1452], [-5060, 1451], [-5016, 1445]]),
  // Down to the river on both sides of the street, to the pipes of the mole in rya-quay.js, along the big street, and along the quay
  rack(5, [[-5501, 1416], [-5512, 1450], [-5529, 1495], [-5543, 1540], [-5562, 1575], [-5580, 1606], [-5600, 1640], [-5594, 1672], [-5594.5, 1684], [-5598.5, 1697.8, 0.6]]), rack(5, [[-5448, 1447], [-5502, 1489], [-5512, 1525], [-5531, 1558], [-5551, 1600], [-5562, 1627], [-5578, 1655], [-5588, 1682], [-5594.8, 1697.8, 0.6]]),
  rack(8, [[-5303, 1482], [-5311, 1545], [-5318, 1620], [-5324, 1700], [-5329, 1742]]), rack(6, [[-5591, 1696, 0.6], [-5584, 1688, 5], [-5572, 1692, 5], [-5500, 1718, 5], [-5440, 1742, 5], [-5365, 1772, 5]]), rack(4, [[-5300, 1748, 5], [-5250, 1768, 5], [-5204, 1786, 5]]),
  // To the lorries
  rack(4, [[-5127, 1162], [-5127, 1224], [-5064, 1218]]), rack(3, [[-5235, 1590], [-5170, 1589.5], [-5118, 1589.5], [-5114, 1622]]), rack(5, [[-5168.5, 1592], [-5166, 1640], [-5160, 1704]]),
  rack(3, [[-5668, 1437, 5], [-5612, 1439, 5], [-5590, 1452, 5], [-5570, 1463, 5], [-5525, 1476, 5]]), rack(2, [[-5085.6, 1309, 5], [-5080, 1350, 5], [-5074.7, 1400, 5], [-5074.7, 1446, 5]]),
];
const LOW = [
  { n: 3, apart: 0.8, at: [[-5296, 1045, 0.8], [-5290, 1060, 0.8], [-5300, 1100, 0.8], [-5311, 1160, 0.8]] }, { n: 3, apart: 0.6, at: [[-5396.5, 1000, 0.8], [-5396.5, 1086, 0.8]] },
];
/** The great tank by the crossing has a dark grey roof on the photo: the colour measured there, #688090, comes out bright blue in the game. */
const TANKS = SURVEYED.map((tank) => (Math.hypot(tank[0] + 5477.4, tank[1] - 1096) < 1 ? [...tank.slice(0, 4), '#5c6469'] : tank));
/** Tanks that stand in a round wall of steel, which would hold their oil: the middle, by which they are found, m. The height of these walls is a guess. */
const WALLED = [[-5383.9, 1332.4], [-5396.2, 1370.5], [-5367.1, 1379.7], [-5355, 1341.6], [-5319.1, 1395], [-5315.9, 1364.6], [-5335.6, 1603.3], [-5332.8, 1577.4], [-5331.7, 1537.4], [-5326, 1518.1], [-5180.3, 1494.7], [-5180.1, 1170.3]], GAP = 2.4, SHARE = 0.55;
/** Low walls round the tanks: how high, colour, the bends. */
const WALLS = [
  [1.6, CONCRETE, [[-5500.5, 1092], [-5491, 1118.5], [-5404, 1118.5], [-5350, 1080]]],
  [2, CREAM, [[-5167, 1479], [-5162, 1532], [-5150, 1550], [-5138, 1553], [-5122, 1545], [-5119.5, 1480], [-5167, 1479]]],
];
/** Where lorries are filled: x0, x1, z of each platform. */
const FILLING = [...[1628, 1645, 1662, 1679, 1695].flatMap((z) => [[-5182, -5169.5, z], [-5160, -5147, z]]), ...[1172, 1184, 1196, 1208].map((z) => [-5078, -5056, z])];
const FRAMES = [[-5347, 1409, -5335, 1429, 9, STEEL], [-5357, 1721, -5339, 1738, 8, BLUE]];
const LYING = [{ from: [-5327.4, 1292], to: [-5315.6, 1292.9], n: 3, half: 15, r: 1.9, way: [0.04, 0.999] }];

const walled = TANKS.filter(([x, z]) => WALLED.some(([a, b]) => Math.hypot(x - a, z - b) < 2)).map(([x, z, r, h]) => [x, z, r + GAP, h * SHARE]);
const sidesOf = (at) => at.slice(1).map((b, i) => [at[i], b]);

export default {
  name: 'rya-depots',
  order: 13, // as rya-harbour.js
  init(ctx) {
    return worksBeyond(ctx, 'rya-depots', {
      tanks: TANKS, racks: [...BRIDGES, ...HIGH, ...LOW], lying: LYING, at: [-5360, 1350],
      stand(solid, circle) {
        for (const [x, z, r, h] of walled) solid([...circle(x, z, r, 24)], h);
        for (const [h, , at] of WALLS) for (const [a, b] of sidesOf(at)) solid(strip(a, b, 0.3).flat(), h);
        for (const one of FRAMES) solid(rectOf(one), one[4]);
        for (const [x0, x1, z] of FILLING) solid([x0, z - 0.8, x1, z - 0.8, x1, z + 0.8, x0, z + 0.8], 4);
      },
      draw(p, to, ground) {
        for (const one of BRIDGES) lattice(p, to, ground, one, BLUE);
        for (const [x, z, r, h] of walled) {
          const y = Math.min(...[0, 1, 2, 3].map((k) => ground(x + r * Math.cos(k * Math.PI / 2), z + r * Math.sin(k * Math.PI / 2))));
          p.lathe([[r, -0.5], [r, h], [r - 0.2, h], [r - 0.2, 0]], 40, SHELL, ...to(x, y, z));
          p.lathe([[r, h - 0.5], [r + 0.35, h - 0.45], [r + 0.35, h - 0.3], [r, h - 0.25]], 40, STEEL, ...to(x, y, z));
        }
        for (const [h, hex, at] of WALLS) for (const [a, b] of sidesOf(at)) {
          const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12), spot = (k) => { const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n; return to(x, ground(x, z) - 0.6, z); };
          for (let k = 0; k < n; k++) beam(p, spot(k), spot(k + 1), 0.35, h + 0.6, hex);
        }
        FRAMES.forEach((one, i) => frame(p, NOTHING, to, ground, one, dice(i * 7919 + 6007)));
        for (const one of FILLING) platform(p, to, ground, one);
      },
      fine(p, to, ground) {
        FRAMES.forEach((one, i) => frame(NOTHING, p, to, ground, one, dice(i * 7919 + 6007)));
        for (const one of FILLING) arms(p, to, ground, one);
      },
    });
  },
};

const FLOOR = 3.6;
const foot = (ground, [x0, x1, z]) => Math.max(ground(x0, z), ground(x1, z));
/** A narrow platform at the height of a lorry's roof, on posts, with a railing and pipes under a light roof. */
function platform(p, to, ground, one) {
  const [x0, x1, z] = one, y = foot(ground, one), n = Math.max(2, Math.round((x1 - x0) / 6));
  beam(p, to(x0, y + FLOOR, z), to(x1, y + FLOOR, z), 1.3, 0.15, GRATE);
  beam(p, to(x0 - 0.5, y + FLOOR + 2.6, z), to(x1 + 0.5, y + FLOOR + 2.6, z), 3.4, 0.14, STEEL);
  for (let k = 0; k <= n; k++) { const x = x0 + ((x1 - x0) * k) / n; p.limb(to(x, y - 0.4, z), to(x, y + FLOOR + 2.6, z), 0.11, 0.11, YELLOW, 4); }
}
/** The arms that swing out over a lorry, and the railings. */
function arms(p, to, ground, one) {
  const [x0, x1, z] = one, y = foot(ground, one), n = Math.max(2, Math.round((x1 - x0) / 3));
  for (const s of [-0.65, 0.65]) p.limb(to(x0, y + FLOOR + 1.1, z + s), to(x1, y + FLOOR + 1.1, z + s), 0.035, 0.035, YELLOW, 3);
  for (let k = 0; k < n; k++) {
    const x = x0 + ((x1 - x0) * (k + 0.5)) / n, s = k % 2 ? 1 : -1;
    p.limb(to(x, y + FLOOR, z), to(x, y + FLOOR + 1.6, z), 0.09, 0.09, STEEL, 5); p.limb(to(x, y + FLOOR + 1.6, z), to(x + 0.5, y + FLOOR + 1.9, z + s * 2), 0.07, 0.07, STEEL, 5); p.limb(to(x + 0.5, y + FLOOR + 1.9, z + s * 2), to(x + 0.5, y + FLOOR + 0.4, z + s * 2.1), 0.06, 0.06, STEEL, 5);
  }
}
