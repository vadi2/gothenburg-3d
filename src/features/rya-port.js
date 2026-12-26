// The port west of the oil depots of Rya, x -6592 to -5712, z 905 to 2100 (T61): the containers and the new cars that wait there, tanks, pipes, wrapped timber, goods wagons and the high masts with lamps.
// Containers, cars and tanks are read one by one off the city's aerial photos and survey (pipeline/port_goods.py, far_tanks.py); pipes, timber, wagons and masts are traced on the photo of 2023 (CC0), their heights are a guess: docs/reference/rya.md.
// The houses are in src/buildings/districts/rya-depots.js, the cars themselves in rya-port-cars.js, the ground in src/yards/far/rya-port.js.
import { rng } from '../core/geo.js';
import { paint } from '../core/landmark-kit.js';
import { FLEETS, STACKS } from '../landmarks/goods/rya-port.js';
import { TALL, WIDE, containers, floorOver, footOf, longOf, spotsOf } from '../landmarks/port-goods.js';
import { TANKS } from '../landmarks/tanks/rya-port.js';
import { beam, worksBeyond } from '../landmarks/works-beyond.js';
import { COURTS } from '../yards/far/rya-port.js';

const FILM = paint('#cdd2d1', 'smooth'), LIME = paint('#b9d59a', 'smooth'), WAGON = paint('#5d5458', 0), OCHRE = paint('#7f7450', 0), FRAME = paint('#33383a', 'smooth'), MAST = paint('#9aa1a3', 'smooth'), LAMP = paint('#4d5456', 'smooth');

/** Racks of pipes 6 m up, see works-beyond.js. */
const rack = (n, at) => ({ n, apart: 0.7, span: 13, straight: true, at: at.map(([x, z, y = 6]) => [x, z, y]) });
const RACKS = [
  rack(7, [[-5702, 943], [-5800, 942], [-5898, 942], [-5966, 945], [-6050, 951], [-6108, 958]]), rack(6, [[-6108, 962], [-6190, 968], [-6278, 972], [-6279, 938], [-6280.5, 916]]),
  rack(6, [[-6108, 960], [-6105, 1080], [-6103, 1213], [-6050, 1231], [-6001, 1245], [-5945, 1242], [-5830, 1236], [-5712, 1229]]), rack(5, [[-5949, 1010], [-5946, 1130], [-5943, 1236]]),
  rack(6, [[-5822, 1015], [-5818, 1083], [-5798, 1157], [-5714, 1157], [-5712, 1225]]), rack(4, [[-5929, 1012], [-5870, 1018], [-5826, 1022]]),
];
/** Timber in white film: middle, length and width of the piles, m. */
const TIMBER = [
  [-6084, 1292, 18, 13], [-6029, 1282.5, 10, 11], [-6016, 1286, 6, 8], [-6004, 1288, 9, 10], [-5989, 1292.5, 7, 8], [-5980, 1295, 8, 8], [-5970, 1297.5, 8, 7], [-5957.5, 1304, 11, 10], [-5945, 1307.5, 11, 10],
  [-5927.5, 1311, 9, 6], [-5914.5, 1315.5, 14, 9], [-5900, 1320, 10, 6], [-5891, 1323, 9, 8], [-6046, 1300.5, 28, 7], [-6030, 1301, 6, 8], [-6037, 1310, 24, 7], [-6036, 1320, 28, 9], [-5992, 1323, 26, 14],
  [-5972, 1319, 17, 6, LIME], [-5921, 1336, 30, 18], [-5881, 1352.5, 14, 7], [-5864, 1353, 9, 14], [-5855, 1356, 6, 6], [-5844, 1354, 10, 20],
], SLANT = 15 * Math.PI / 180, BALE = [5.4, 1.15, 1.1]; // the way they lie; one bale, m
/** Goods wagons on the tracks of beyond-rails.json, bend by bend: the first one's end to the last one's. */
const TRAINS = [[WAGON, [[-6021.8, 1349.2], [-5995, 1351.7], [-5965, 1352.1], [-5940, 1353.3], [-5915, 1360.4], [-5880.3, 1371.8], [-5845.7, 1383.1]]], [OCHRE, [[-5937.2, 1369.7], [-5880.2, 1387.7], [-5830.4, 1403.7]]]], WAGONS = [14.6, 1, 2.8, 2.3]; // m: length, gap, width, height of the box
/** High masts with a ring of lamps. */
const MASTS = [
  [-6576, 1617], [-6434, 1620.5], [-6551, 1655], [-6406, 1656], [-6577, 1855], [-6551, 1888], [-6409, 1888], [-6268.5, 1890], [-6124, 1890.6], [-6133, 1871], [-6553, 2020], [-6409, 2020], [-6270, 2009.3], [-6126.6, 2010], [-6437, 1974], [-6152.5, 1977], [-6579, 1972.5],
  [-6172.5, 1229.5], [-6065, 1209.5], [-6180, 1312.5], [-6114, 1345], [-6030, 1358.7], [-6014, 1376], [-5945, 1390], [-5889, 1334], [-5796, 1359], [-5802.5, 1285], [-5820, 1262],
], HIGH = 30;

const wagonsOf = ([hex, at]) => at.slice(1).flatMap((b, i) => {
  const a = at[i], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / (WAGONS[0] + WAGONS[1]))), on = (t) => a.map((v, k) => v + (b[k] - v) * t), gap = WAGONS[1] / 2 / long;
  return Array.from({ length: n }, (_, k) => [hex, on(k / n + gap), on((k + 1) / n - gap)]);
});
const stripOf = (a, b, wide) => footOf((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, Math.hypot(b[0] - a[0], b[1] - a[1]), wide);

export default {
  name: 'rya-port',
  order: 13, // as rya-harbour.js
  init(ctx) {
    if (!ctx.outskirtsComing) return;
    ctx.later('rya-port-goods', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.beyond) return;
      await add(containers(STACKS, floorOver(ctx, COURTS)));
    }, { standard: true });
    return worksBeyond(ctx, 'rya-port', {
      tanks: TANKS, racks: RACKS, at: [-6100, 1300],
      stand(solid, circle) {
        for (const [x, z, way, pitch, tiers, word] of STACKS) solid(footOf(x, z, way, (word.length - 1) * pitch + longOf(word[0]), WIDE), tiers * TALL);
        for (const [x, z, turn, pitch, word] of FLEETS) {
          if (word[0] !== 'H') solid(footOf(x, z, turn, word.length * pitch - 0.6, 1.8), 1.5);
          else for (const s of spotsOf(x, z, turn, pitch, word)) solid(footOf(s.x, s.z, turn, 6, 2.3), 1); // parked.js stops a bike only at the cab
        }
        for (const [x, z, long, wide] of TIMBER) solid(footOf(x, z, 15, long, wide), 3);
        for (const [, a, b] of TRAINS.flatMap(wagonsOf)) solid(stripOf(a, b, WAGONS[2]), 3.5);
        for (const [x, z] of MASTS) solid([...circle(x, z, 0.6, 8)], HIGH);
      },
      draw(p, to, ground) {
        const lot = rng(6113);
        for (const one of TIMBER) pile(p, to, ground, one, lot);
        for (const one of TRAINS.flatMap(wagonsOf)) wagon(p, to, ground, one);
        for (const one of MASTS) mast(p, to, ground, one);
      },
    });
  },
};

/** Bales side by side and on top of each other, not all rows equally high and long. */
function pile(p, to, ground, [x, z, long, wide, hex = FILM], lot) {
  const cos = Math.cos(SLANT), sin = Math.sin(SLANT), [deep, broad, tall] = BALE, rows = Math.max(1, Math.round(wide / deep)), n = Math.max(1, Math.round(long / broad)), y = ground(x, z) + 0.1;
  for (let r = 0; r < rows; r++) for (let k = 0; k < n;) {
    const run = Math.min(n - k, 2 + Math.floor(lot() * 3)), h = tall * (2 + Math.floor(lot() * 2)), u = (k + run / 2) * broad - (n * broad) / 2, v = (r + 0.5) * (wide / rows) - wide / 2 + (lot() - 0.5) * 0.7, half = Math.min(deep, wide / rows - 0.3) / 2;
    const end = (s) => to(x + u * cos - (v + s) * sin, y, z + u * sin + (v + s) * cos);
    beam(p, end(-half), end(half), run * broad - 0.08, h, hex);
    k += run;
  }
}

const RAIL = 0.2; // m: its top above the ground
/** A closed goods wagon: the box on a dark frame with two bogies. */
function wagon(p, to, ground, [hex, a, b]) {
  const [, , wide, high] = WAGONS, spot = (t, y) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return to(x, ground(x, z) + y, z); };
  beam(p, spot(0, 1.2), spot(1, 1.2), wide, high, hex);
  beam(p, spot(0.01, 0.95), spot(0.99, 0.95), wide - 0.3, 0.26, FRAME);
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), u = -(b[1] - a[1]) / long, v = (b[0] - a[0]) / long;
  for (const t of [0.16, 0.84]) {
    beam(p, spot(t - 0.08, 0.45), spot(t + 0.08, 0.45), 2, 0.4, FRAME);
    for (const s of [-0.062, 0.062]) for (const side of [-0.8, 0.8]) { const [x, y, z] = spot(t + s, RAIL + 0.46); p.limb([x + u * side, y, z + v * side], [x + u * side * 1.18, y, z + v * side * 1.18], 0.46, 0.46, FRAME, 12); }
  }
}

function mast(p, to, ground, [x, z]) {
  const y = ground(x, z);
  p.limb(to(x, y - 0.3, z), to(x, y + HIGH, z), 0.42, 0.16, MAST, 8);
  p.limb(to(x, y - 0.3, z), to(x, y + 0.5, z), 0.8, 0.8, MAST, 8);
  p.limb(to(x, y + HIGH - 0.5, z), to(x, y + HIGH - 0.35, z), 1.25, 1.25, LAMP, 10);
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, u = Math.cos(a), v = Math.sin(a); p.limb(to(x + u * 1.2, y + HIGH - 0.45, z + v * 1.2), to(x + u * 1.75, y + HIGH - 0.7, z + v * 1.75), 0.22, 0.26, LAMP, 5); }
}
