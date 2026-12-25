// The deck of the car park on Betongvägen (landmarks/campus-deck.js): the ground rises to it and to its ramp, so that one can ride up, and the cars stand where they stand on the city's aerial photo of 2025.
import { pointInRing, ringBounds, rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';
import { APRON, BAYS, DECK, FOOT, levelAt } from './landmarks/campus-deck.js';

const PARTS = [DECK, APRON, BAYS].map((ring) => { const flat = Float64Array.from(ring.flat()); return { flat, box: ringBounds(flat) }; });
const FLOOR = -0.08; // m: the deck itself, not the asphalt that parked.js lays elsewhere
const IN = [0.9163, -0.4005], ALONG = [0.4005, 0.9163]; // across the deck, eastwards, and along it, southwards
/** Rows of cars: the first and the last, how many, and which way one drives in. */
const ROWS = [
  [[706.9, 2306.7], [726.6, 2351.4], 19, IN], // along the ramp
  [[708.7, 2335.3], [718.6, 2358.4], 10, [-IN[0], -IN[1]]],
  [[699.3, 2315.2], [699.3, 2315.2], 1, [-IN[0], -IN[1]]], [[703.3, 2323.6], [703.3, 2323.6], 1, [-IN[0], -IN[1]]], [[706.1, 2330.5], [706.1, 2330.5], 1, [-IN[0], -IN[1]]],
  [[700.3, 2306], [702.8, 2304.9], 2, [-ALONG[0], -ALONG[1]]],
  [[729.9, 2369], [736.4, 2366.2], 3, ALONG],
  [[716.6, 2313.6], [718.7, 2318], 2, [-IN[0], -IN[1]]],
];

export default {
  name: 'campus-deck-cars',
  order: 10, // after landmarks-buildings
  init(ctx) {
    if (!ctx.terraceAt) return; // ?only=
    const partAt = (x, z) => PARTS.findIndex(({ flat, box }) => x > box.minx && x < box.maxx && z > box.minz && z < box.maxz && pointInRing(x, z, flat)), others = ctx.terraceAt;
    ctx.terraceAt = (x, z) => others(x, z) || partAt(x, z) >= 0; // nothing grows here
    ctx.onUpdate(function raise() {
      if (raise.done) return;
      raise.done = true;
      const lane = ctx.bareAt(...FOOT), box = { minx: Math.min(...PARTS.map((p) => p.box.minx)), maxx: Math.max(...PARTS.map((p) => p.box.maxx)), minz: Math.min(...PARTS.map((p) => p.box.minz)), maxz: Math.max(...PARTS.map((p) => p.box.maxz)) };
      ctx.raiseGround((x, z, h) => { const part = partAt(x, z); return part < 0 ? h : Math.max(h, lane + levelAt(part, x, z, h - lane)); }, box);
    });
    ctx.parking?.push(function* (cars, pick, found) {
      const bays = ROWS.flatMap(([a, b, n, [ax, az]]) => Array.from({ length: n }, (_, i) => { const t = n > 1 ? i / (n - 1) : 0; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, ax, az, long: 4.8, wide: 2.5 }; }));
      ctx.stats.campusDeck = fillBays(ctx, { bays, full: 1, on: (x, z) => partAt(x, z) >= 0, floor: FLOOR }, cars, pick, found, rng(515));
      yield;
    });
  },
};
