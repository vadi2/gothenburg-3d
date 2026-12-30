// Lorries, and trailers without one, that wait on Masthuggskajen for the ferry, and what stands on the depots (src/traffic/depots.js, inner-depots.js, bus-depots-north.js, TRAILERS and LORRIES in src/yards/far/): where the city's aerial photo of 2025 has them.
// Placed by the generator given to ctx.parking; src/traffic/parked.js draws them with its own cars and makes them solid.
import { surface } from '../bike/ground.js';
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';
import { NORTHERN_BUSES } from '../traffic/bus-depots-north.js';
import * as DEPOTS from '../traffic/depots.js';
import { INNER_BUSES, INNER_CARS, INNER_LORRIES, INNER_VANS } from '../traffic/inner-depots.js';
import { LORRIES as CRANE_LORRIES, VANS as CRANE_VANS } from '../yards/brunnsbo-crane-yard.js';
import * as TERMINAL from '../yards/brunnsbo-terminal.js';
import { far, YARD } from '../yards/far.js';
import { FERRY_LORRIES, FERRY_TRACTORS } from '../yards/majorna-ferry.js';
import { FREIGHT_LORRIES, FREIGHT_TRAILERS } from '../yards/majorna-freight.js';
import * as RAILWAY from '../yards/railway-works-north.js';
import { SANDARNA_CARS } from '../yards/sandarna-yards.js';
import { COUPLED } from './cars/trailer.js';

const WHITE = '#e2e3e1', GREY = '#8f9598', YELLOW = '#d3a62c', SAND = '#cfc6b2', RED = '#8e1b1f', BLUE = '#1f3f6e', GREEN = '#24443f';
// x, z of the rear end and of the front; colour of the cab, and of the trailer. Without the second colour: a lorry in one piece, 10 m long.
const LORRIES = [
  [-1912.5, 757, -1895.6, 755.8, WHITE, WHITE], [-1882, 755, -1868.7, 754, WHITE], [-1861.3, 754.4, -1845, 753.4, WHITE, WHITE], [-1842.5, 753, -1826, 751.6, WHITE, SAND], [-1857.5, 762.4, -1841, 761, BLUE, SAND],
  [-1658.4, 723.4, -1644.4, 720, RED], [-1641, 719.7, -1626, 716.8, WHITE, GREY], [-1623, 715.8, -1606.8, 712.7, BLUE, WHITE], [-1605, 713, -1591, 710.2, RED], [-1589.5, 710.3, -1574, 707, RED, WHITE],
  [-1568.2, 709.9, -1552, 708, RED, SAND], [-1570, 706.4, -1554.5, 704.6, GREEN, GREY], [-1551.5, 704, -1535.1, 701.8, YELLOW, YELLOW], [-1548.8, 707.3, -1532.5, 704.8, WHITE, WHITE],
  [-1530, 700.2, -1513.3, 698.2, WHITE, SAND], [-1530.6, 704.6, -1514.2, 701.8, BLUE, WHITE], [-1511, 697.9, -1494.5, 695.6, WHITE, YELLOW], [-1512.4, 701.3, -1496, 699.1, GREY, WHITE],
  [-1492, 695.4, -1475.7, 693.4, WHITE, YELLOW], [-1493, 699.1, -1477, 696.8, WHITE, WHITE], [-1471.3, 692.6, -1455.7, 691, WHITE, GREY], [-1474.3, 696.4, -1458, 694.3, BLUE, WHITE],
];
// The same of the trailers in slanting bays at the edge of the quay.
const TRAILERS = [[-1586, 685, -1575.5, 679, '#2b6fae'], [-1541.5, 678, -1530, 671, WHITE], [-1682.5, 697, -1676, 688, GREY]];
const LIFT = 0.08, ASPHALT = 0.055; // m: what parked.js adds to y; how far the quay between the lanes lies above ctx.heightAt

const TRAIN = { lorry: 7, trailer: -5.15 }; // m: how far their middles lie before that of a lorry with a trailer
const noName = (i) => 0.0135 + i / 61.7; // as `looks`: the i-th van without a firm's name on its sides (cars/liveries.js), each with its own number plate
const CAR = [4.9, 2.6], VAN = [6.2, 2.7]; // m: how much room they have

export default {
  name: 'standing-lorries',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      const me = ctx.player.position, still = () => 0.5;
      const stand = (name, [x0, z0, x1, z1], along, colour, { farPaint, asphalt = 0 } = {}) => {
        const rot = Math.atan2(x1 - x0, z1 - z0), x = (x0 + x1) / 2 + Math.sin(rot) * along, z = (z0 + z1) / 2 + Math.cos(rot) * along;
        const { type } = pick(still, name), half = type.length / 2 - 1.3, front = ground(ctx, x + Math.sin(rot) * half, z + Math.cos(rot) * half, asphalt), back = ground(ctx, x - Math.sin(rot) * half, z - Math.cos(rot) * half, asphalt);
        return { x, z, y: (front + back) / 2 - LIFT, rot, pitch: -Math.atan2(front - back, half * 2), roll: 0, type, paint: new ctx.THREE.Color(colour), farPaint, looks: Math.abs(x * 0.137) % 1 };
      };
      const box = new ctx.THREE.Color(WHITE);
      const lorry = (at, asphalt) => (at[5] ? [stand('tractor', at, COUPLED.tractor, at[4], { asphalt }), stand('trailer', at, COUPLED.trailer, at[5], { asphalt })] : [stand('lorry', at, 0, at[4], { farPaint: box, asphalt })]);
      const groups = [
        ...LORRIES.map((at) => lorry(at, ASPHALT)), ...TRAILERS.map((at) => [stand('trailerAlone', at, 0, at[4], { asphalt: ASPHALT })]),
        ...DEPOTS.LORRIES.map((at) => lorry(at)), ...DEPOTS.TRAILERS.map((at) => [stand('trailerAlone', at, 0, at[4])]), ...DEPOTS.BUSES.map((at) => [stand('bus', at, 0, at[4])]),
        ...RAILWAY.LORRIES.map((at) => lorry(at)), ...RAILWAY.TRAILERS.map((at) => [stand('trailerAlone', at, 0, at[4])]), ...RAILWAY.BUSES.map((at) => [stand('bus', at, 0, at[4])]),
        ...CRANE_LORRIES.map((at) => [{ ...stand('lorry', at, 0, at[4]), always: true }]), ...CRANE_VANS.map((at, i) => [{ ...stand('van', at, 0, at[4]), looks: noName(i) }]),
        ...TERMINAL.LORRIES.map((at) => lorry(at)), ...TERMINAL.TRAILERS.map((at) => [stand('trailerAlone', at, 0, at[4])]), ...TERMINAL.VANS.map((at, i) => [{ ...stand('van', at, 0, at[4]), looks: noName(CRANE_VANS.length + i) }]),
        ...FERRY_LORRIES.map((at) => lorry(at)), ...FERRY_TRACTORS.map((at) => [stand('tractor', at, 0, at[4])]),
        ...FREIGHT_LORRIES.map((at) => lorry(at)), ...FREIGHT_TRAILERS.map((at) => [stand('trailerAlone', at, 0, at[4])]),
        ...far('LORRIES').map((at) => lorry(at, YARD)), ...far('TRAILERS').map((at) => [stand('trailerAlone', at, 0, at[4], { asphalt: YARD })]),
        ...NORTHERN_BUSES.map((at) => [stand('bus', at, 0, at[4], { asphalt: YARD })]),
        ...INNER_BUSES.map((at) => [stand('bus', at, 0, at[4])]), ...INNER_LORRIES.map((at) => lorry(at)),
        ...DEPOTS.ROAD_TRAINS.map((at) => [stand('lorry', at, TRAIN.lorry, at[4], { farPaint: box }), stand('trailerAlone', at, TRAIN.trailer, at[5])]),
      ];
      const bays = (list, [long, wide]) => list.flatMap(([[ax, az], at]) => at.map(([x, z]) => ({ x, z, ax, az, long, wide, painted: true }))), random = rng(1746);
      ctx.stats.depotCars = fillBays(ctx, { bays: bays(DEPOTS.CARS, CAR), full: 1, on: () => false }, cars, pick, found, random).cars
        + fillBays(ctx, { bays: bays(DEPOTS.VANS, VAN), full: 1, on: () => false }, cars, (r) => pick(r, 'van'), found, random).cars
        + fillBays(ctx, { bays: bays(TERMINAL.CARS, CAR), full: 1, on: () => false }, cars, pick, found, random).cars
        + fillBays(ctx, { bays: bays(INNER_CARS, CAR), full: 1, on: () => false }, cars, pick, found, random).cars
        + fillBays(ctx, { bays: bays(INNER_VANS, VAN), full: 1, on: () => false }, cars, (r) => pick(r, 'van'), found, random).cars
        + fillBays(ctx, { bays: bays(SANDARNA_CARS, CAR), full: 1, on: () => false }, cars, pick, found, random).cars;
      yield;
      const standing = groups.filter((group) => group.every((c) => free(ctx, c) && (c.always || Math.hypot(c.x - me.x, c.z - me.z) > 10))), all = standing.flat(); // not on top of the rider, but `always` where brunnsbo-loading.js draws a body
      const others = cars.filter((c) => !all.some((b) => Math.hypot(c.x - b.x, c.z - b.z) < 12 && touching(b, c))); // no cars where they stand
      cars.length = 0;
      for (const c of [...others, ...all]) cars.push(c);
      ctx.stats.standingLorries = standing.length;
      yield;
    });
  },
};

/** How high the ground is drawn there, what lies on it at least `asphalt` m thick. */
function ground(ctx, x, z, asphalt) {
  const y = (ctx.terrain?.drawnAt ?? ctx.heightAt)(x, z);
  return y + Math.max(asphalt, surface(ctx, x, y, z));
}

/** Does car c stand within half a metre of lorry b? By its middle, its corners and the middles of its sides. */
function touching(b, c) {
  const sin = Math.sin(b.rot), cos = Math.cos(b.rot), s = Math.sin(c.rot), k = Math.cos(c.rot);
  return [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => {
    const l = i * c.type.length / 2, w = j * c.type.width / 2, dx = c.x + l * s + w * k - b.x, dz = c.z + l * k - w * s - b.z;
    return Math.abs(dx * sin + dz * cos) < b.type.length / 2 + 0.5 && Math.abs(dx * cos - dz * sin) < b.type.width / 2 + 0.5;
  }));
}

/** Is there no house, lamp post or bollard where it would stand? */
function free(ctx, { x, z, rot, type }) {
  const s = Math.sin(rot), c = Math.cos(rot), half = type.length / 2;
  for (let d = -half; d <= half; d += 0.5) for (const w of [-1.1, 0, 1.1]) {
    const px = x + d * s + w * c, pz = z + d * c - w * s;
    if (ctx.blockedAt(px, pz) || ctx.postAt?.(px, pz, 0.3, 1, 0.01)) return false;
  }
  return true;
}
