// The cars on the deck of the car park on Betongvägen (landmarks/campus-deck.js), where they stand on the city's aerial photo of 2025.
import { rng } from '../core/geo.js';
import { partAt } from './campus-deck-ramp.js';
import { fillBays } from '../traffic/car-park.js';

const FLOOR = -0.08; // m: the deck itself, not the asphalt that parked.js lays elsewhere
const IN = [0.9163, -0.4005], ALONG = [0.4005, 0.9163]; // across the deck, eastwards, and along it, southwards
/** Rows of cars: the first and the last, how many, and which way one drives in. */
const ROWS = [
  [[706.8, 2303.3], [725.7, 2346.6], 19, IN], // along the ramp
  [[707.2, 2333.8], [717.8, 2358.1], 11, [-IN[0], -IN[1]]],
  [[698.4, 2313.7], [698.4, 2313.7], 1, [-IN[0], -IN[1]]], [[702.3, 2322.5], [702.3, 2322.5], 1, [-IN[0], -IN[1]]], [[705.2, 2329.3], [705.2, 2329.3], 1, [-IN[0], -IN[1]]],
  [[699.3, 2305.7], [701.8, 2304.6], 2, [-ALONG[0], -ALONG[1]]],
  [[727.8, 2370.3], [734.9, 2367.2], 4, ALONG],
  [[716.6, 2313.6], [718.7, 2318], 2, [-IN[0], -IN[1]]],
];

export default {
  name: 'campus-deck-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      if (!ctx.terraceAt?.(...ROWS[0][0])) return; // no deck: ?only=
      // parked.js has bays of its own along the map's lane up here: out with their cars, lines and asphalt
      const here = (x, z) => partAt(x, z) >= 0, keep = (list, off) => { let n = 0; for (const o of list) if (!off(o)) list[n++] = o; list.length = n; };
      for (const list of [cars, found.lines]) keep(list, ({ x, z }) => here(x, z));
      for (const list of [found.rows, found.strips]) keep(list, (q) => here((q[0] + q[4]) / 2, (q[1] + q[5]) / 2)); // four corners each
      const bays = ROWS.flatMap(([a, b, n, [ax, az]]) => Array.from({ length: n }, (_, i) => { const t = n > 1 ? i / (n - 1) : 0; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, ax, az, long: 4.8, wide: 2.5 }; }));
      ctx.stats.campusDeck = fillBays(ctx, { bays, full: 1, on: ctx.terraceAt, floor: FLOOR }, cars, pick, found, rng(515));
      yield;
    });
  },
};
