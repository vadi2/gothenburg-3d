// The filling station by Munkebäcksmotet in Kålltorp: vans and trailers for hire along its edges, cars waiting by the car wash. Where each stands, how it is turned, and whether it is
// white or dark is read off the city's aerial photo of 2025 (CC0); the sort of car, and how high a trailer is, are guesses. See docs/reference/kalltorp.md.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';
import { GROUND_LIFT } from '../traffic/car-park-ground.js';

const NORTH = [0.4, 0.92], EAST = [0.95, -0.32], WASH = [0.97, -0.25]; // the way each row stands
// x, z of the middle
const VANS = [
  ...[[3465.9, -1830.3], [3468.5, -1831.6], [3473.2, -1835.4], [3482.7, -1839.8], [3485.7, -1840.9], [3489.1, -1842], [3492.3, -1843.1], [3494.7, -1844.8]].map((p) => [...p, NORTH]),
  ...[[3500.5, -1834.7], [3502, -1831.9], [3503.6, -1825.7], [3505.1, -1823.1], [3506.7, -1820.7], [3507.4, -1817.1]].map((p) => [...p, EAST]),
  [3468.1, -1813.4, [0.34, 0.94]], [3459.7, -1821, [0.62, -0.78]],
];
const WHITE = [[3453.6, -1760.5, [0.99, -0.1]], [3456, -1754.9, [0.86, -0.5]]];
const DARK = [
  ...[[3511.5, -1804.6], [3513, -1802.4], [3513.8, -1799.8], [3515.1, -1797.5], [3515.9, -1795.1], [3516.8, -1792.7], [3517.6, -1790.3], [3518.2, -1787.9], [3518.6, -1785.4], [3520, -1781.1], [3520.6, -1778.8], [3521.8, -1776.2], [3522.3, -1773.7]].map((p) => [...p, WASH]),
  [3462.9, -1828.4, NORTH], [3470.8, -1814, [0.1, 1]], [3473.3, -1814.5, [0.1, 1]], [3463.1, -1751.8, [0.1, 1]], [3471.3, -1779.1, [0.98, -0.2]],
];
const DARKS = ['#17191b', '#2a2e33', '#3c4247', '#1d2a3f', '#5b6165'];

const KERB = 1.4; // m: the map's asphalt ends that much further east than the photo's
// x, z, degrees that its drawbar points south of east
const BOXES = [[3453.2, -1819.1, 12], [3450.1, -1805.7, 28], [3450.9, -1797.6, 3], [3450.9, -1795, 2], [3449.8, -1792.3, 0], [3450.5, -1789.4, 0], [3450.9, -1786.4, -2], [3450.4, -1779.2, 1], [3451.1, -1776.4, 3], [3450.2, -1774, 1], [3450.3, -1771.3, 2]];
const TRAYS = [[3451.4, -1813.8, 22], [3450.9, -1811.2, 25], [3450.2, -1809.4, 26], [3450.5, -1802.4, 4], [3450.2, -1800.3, 3], [3450.2, -1784.6, 0]];
const WALL = '#e6e8e7', TRIM = '#a4a9ab', STEEL = '#7d8387', FLOOR = '#6d6458', TYRE = '#1b1c1d', LAMP = '#a3201c';
const AXLE = -0.15; // m from its middle

/** A trailer with one axle, x towards the car that pulls it: [long, high, wide, x, y, z, colour] of every part. */
const shared = (long, wide) => [
  [1.3, 0.07, 0.07, long / 2 + 0.6, 0.45, 0, STEEL], [0.18, 0.12, 0.14, long / 2 + 1.25, 0.47, 0, STEEL], [0.06, 0.45, 0.06, long / 2 + 0.95, 0.24, 0.08, STEEL],
  ...[-1, 1].flatMap((s) => [[0.62, 0.05, 0.24, AXLE, 0.66, s * (wide / 2 + 0.12), TYRE], [0.05, 0.1, 0.22, -long / 2 - 0.02, 0.52, s * (wide / 2 - 0.14), LAMP]]),
];
const BOX = [[3, 1.75, 1.5, 0, 1.4, 0, WALL], [3.04, 0.07, 1.54, 0, 2.28, 0, TRIM], [3.04, 0.09, 1.54, 0, 0.52, 0, TRIM], [0.03, 1.6, 0.03, -1.52, 1.4, 0, TRIM], ...shared(3, 1.5)];
const TRAY = [[2.6, 0.06, 1.3, 0, 0.53, 0, FLOOR], ...[-1, 1].flatMap((s) => [[2.6, 0.36, 0.04, 0, 0.72, s * 0.65, STEEL], [0.04, 0.36, 1.3, s * 1.3, 0.72, 0, STEEL]]), ...shared(2.6, 1.3)];

export default {
  name: 'filling-station',
  order: 61, // after the traffic
  init(ctx) {
    ctx.scene.add(trailers(ctx));
    ctx.parking?.push(function* (cars, pick, found) {
      const { Color } = ctx.THREE, white = new Color('#eceeed'), darks = DARKS.map((c) => new Color(c)), stats = { bays: 0, cars: 0 };
      const rows = [
        [VANS, 5.3, 2.4, (random) => ({ ...pick(random, 'van'), paint: white })],
        [WHITE, 5.1, 2.4, (random) => ({ ...pick(random), paint: white })],
        [DARK, 5.1, 2.35, (random) => ({ ...pick(random), paint: darks[Math.floor(random() * darks.length)] })],
      ];
      for (const [i, [places, long, wide, choose]] of rows.entries()) {
        const made = fillBays(ctx, { bays: places.map(([x, z, [ax, az]]) => ({ x, z, ax, az, long, wide, painted: true })), full: 1, on: () => false }, cars, choose, found, rng(6840 + i));
        stats.bays += made.bays; stats.cars += made.cars;
        yield;
      }
      ctx.stats.fillingStation = stats;
    });
  },
};

/** All trailers in one mesh. Nobody rides through them. */
function trailers(ctx) {
  const { THREE } = ctx, pieces = [];
  const part = (g, colour, tilt, turn, x, y, z) => {
    const c = new THREE.Color(colour).toArray(), n = g.attributes.position.count;
    g.deleteAttribute('uv');
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => c[i % 3]), 3));
    pieces.push(g.translate(-AXLE, 0, 0).rotateZ(tilt).translate(AXLE, 0, 0).rotateY(turn).translate(x, y, z));
  };
  for (const [places, parts, long, wide] of [[BOXES, BOX, 3, 1.5], [TRAYS, TRAY, 2.6, 1.3]]) {
    for (const [west, z, degrees] of places) {
      const x = west + KERB, turn = (-degrees * Math.PI) / 180, c = Math.cos(turn), s = Math.sin(turn);
      const high = (u) => ctx.heightAt(x + u * c, z - u * s) + GROUND_LIFT, foot = long / 2 + 0.95, y = high(AXLE), tilt = Math.atan((high(foot) - y) / (foot - AXLE)); // it stands on its wheels and on the foot of its drawbar
      for (const [l, h, w, u, up, v, colour] of parts) part(new THREE.BoxGeometry(l, h, w).translate(u, up, v), colour, tilt, turn, x, y, z);
      for (const side of [-1, 1]) for (const [r, thick, colour] of [[0.29, 0.17, TYRE], [0.17, 0.19, TRIM]]) part(new THREE.CylinderGeometry(r, r, thick, 14).rotateX(Math.PI / 2).translate(AXLE, 0.29, side * (wide / 2 + 0.12)), colour, tilt, turn, x, y, z);
      ctx.addCollider(Float64Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => { const u = (i * long) / 2, v = j * (wide / 2 + 0.2); return [x + u * c + v * s, z - u * s + v * c]; })), 'landmark');
    }
  }
  const mesh = new THREE.Mesh(mergeGeometries(pieces), new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.name = 'filling-station-trailers';
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  return mesh;
}
