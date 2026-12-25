// The cars on open parking decks, where they stand on the city's aerial photo of 2025: the lower level of the one in Torpa (landmarks/torpa-deck.js; the upper one was empty)
// and the one on Marklandsgatan (landmarks/marklands-deck.js).
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

const FLOOR = -0.08; // m: the deck itself, not the asphalt that parked.js lays elsewhere
// `at`: a place on the deck. A row: its middle (x at the z of `at`, and how far it moves to the east for a metre south), which way one drives in, and the cars (z).
const DECKS = [
  { stat: 'torpaDeck', seed: 56, at: [4555, -1860], rows: [[4549.8, -0.08, -1, -1868.4, -1865.7, -1857, -1851.6, -1848.9], [4560.9, -0.08, 1, -1871.4, -1868.7, -1866, -1863.3, -1860.2, -1857.5]] },
  { stat: 'marklandsDeck', seed: 57, at: [-2160, 4205], rows: [[-2166.2, 0, -1, 4192.5, 4200, 4206.5, 4213.8, 4216.3, 4218.8], [-2154.2, 0, 1, 4174, 4182, 4188.5, 4200, 4202.6, 4205.3, 4220.5, 4225.3]] },
];

export default {
  name: 'deck-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      for (const { stat, seed, at, rows } of DECKS) {
        if (!ctx.terraceAt?.(...at)) continue; // no deck: the data changed, or ?only=
        const bays = rows.flatMap(([x, lean, way, ...zs]) => zs.map((z) => ({ x: x + (z - at[1]) * lean, z, ax: way, az: -lean * way, long: 4.8, wide: 2.6 })));
        ctx.stats[stat] = fillBays(ctx, { bays, full: 1, on: ctx.terraceAt, floor: FLOOR }, cars, pick, found, rng(seed));
        yield;
      }
    });
  },
};
