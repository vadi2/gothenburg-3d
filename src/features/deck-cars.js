// The cars on open parking decks, where they stand on the city's aerial photo of 2025: the lower level of the one in Torpa (landmarks/torpa-deck.js; the upper one was empty)
// and the one on Marklandsgatan (landmarks/marklands-deck.js),
// and, as in 2021, on the one on Fredrikskulle (landmarks/fredrikskulle-deck.js).
import { rng } from '../core/geo.js';
import { CARS } from './landmarks/fredrikskulle-deck.js';
import { fillBays } from '../traffic/car-park.js';

const FLOOR = -0.08; // m: the deck itself, not the asphalt that parked.js lays elsewhere
// `at`: a place on the deck. A row: its middle (x at the z of `at`, and how far it moves to the east for a metre south), which way one drives in, and the cars (z).
// `painted`: the deck has lines for its bays, and the cars stand in the nearest one.
const DECKS = [
  { stat: 'torpaDeck', seed: 56, at: [4555, -1860], rows: [[4549.8, -0.08, -1, -1868.4, -1865.7, -1857, -1851.6, -1848.9], [4560.9, -0.08, 1, -1871.4, -1868.7, -1866, -1863.3, -1860.2, -1857.5]] },
  { stat: 'marklandsDeck', seed: 57, painted: true, at: [-2160, 4205], rows: [[-2166.2, 0, -1, 4192.35, 4199.85, 4207.35, 4214.85, 4217.35, 4219.85], [-2154.2, 0, 1, 4173.75, 4181.25, 4188.75, 4201.25, 4203.75, 4206.25, 4221.25, 4226.25]] },
  { stat: 'fredrikskulleDeck', seed: 63, painted: true, at: [1583, 3267], cars: CARS },
];

export default {
  name: 'deck-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      for (const { stat, seed, painted, at, rows, cars: given } of DECKS) {
        if (!ctx.terraceAt?.(...at)) continue; // no deck: the data changed, or ?only=
        const bays = given?.map((c) => ({ ...c, long: 4.8, wide: 2.6, painted })) ?? rows.flatMap(([x, lean, way, ...zs]) => zs.map((z) => ({ x: x + (z - at[1]) * lean, z, ax: way, az: -lean * way, long: 4.8, wide: 2.6, painted })));
        ctx.stats[stat] = fillBays(ctx, { bays, full: 1, on: ctx.terraceAt, floor: FLOOR }, cars, pick, found, rng(seed));
        yield;
      }
    });
  },
};
