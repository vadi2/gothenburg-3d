// The cars on open parking decks, where they stand on the city's aerial photo of 2025: the lower level of the one in Torpa (landmarks/torpa-deck.js; the upper one was empty),
// the one on Marklandsgatan (landmarks/marklands-deck.js), the one by the hospital (landmarks/hospital-deck.js),
// and, as in 2021, on the one on Fredrikskulle (landmarks/fredrikskulle-deck.js), and, as in 2023, the one by Doktor Forselius backe (landmarks/forselius-deck.js).
import { rng } from '../core/geo.js';
import { CARS } from './landmarks/fredrikskulle-deck.js';
import { fillBays } from '../traffic/car-park.js';

const FLOOR = -0.08; // m: the deck itself, not the asphalt that parked.js lays elsewhere
// `at`: a place on the deck. A row: its middle (x at the z of `at`, and how far it moves to the east for a metre south), which way one drives in, and the cars (z).
// `across`: the same for rows from west to east: their z, 1 where one drives in to the south, and the cars (x).
// `painted`: the deck has lines for its bays, and the cars stand in the nearest one.
const DECKS = [
  { stat: 'torpaDeck', seed: 56, at: [4555, -1860], rows: [[4549.8, -0.08, -1, -1868.4, -1865.7, -1857, -1851.6, -1848.9], [4560.9, -0.08, 1, -1871.4, -1868.7, -1866, -1863.3, -1860.2, -1857.5]] },
  { stat: 'marklandsDeck', seed: 57, painted: true, at: [-2160, 4205], rows: [[-2166.2, 0, -1, 4192.35, 4199.85, 4207.35, 4214.85, 4217.35, 4219.85], [-2154.2, 0, 1, 4173.75, 4181.25, 4188.75, 4201.25, 4203.75, 4206.25, 4221.25, 4226.25]] },
  { stat: 'hospitalDeck', seed: 157, painted: true, at: [-2198, 4403], rows: [[-2205.5, 0, 1, 4389.85, 4392.35, 4399.85, 4402.35], [-2194.1, 0, 1, 4390.25, 4402.75], [-2176.3, 0, 1, 4381.85, 4384.35, 4386.85, 4389.35, 4396.85, 4399.35, 4401.85, 4404.35, 4411.85]],
    across: [[4421.35, 1, -2213.75, -2211.25, -2206.25, -2203.75, -2201.25, -2198.75, -2196.25, -2193.75, -2191.25, -2188.75, -2186.25, -2183.75, -2181.25, -2178.75, -2176.25]] },
  { stat: 'fredrikskulleDeck', seed: 63, painted: true, at: [1583, 3267], cars: CARS },
  { stat: 'forseliusDeck', seed: 52, painted: true, at: [990, 3200], cars: [{ x: 981.9, z: 3201.4, ax: -0.98, az: 0.2 }, { x: 994.2, z: 3205.3, ax: 0.98, az: -0.2 }] },
];

export default {
  name: 'deck-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      for (const { stat, seed, painted, at, rows, across = [], cars: given } of DECKS) {
        if (!ctx.terraceAt?.(...at)) continue; // no deck: the data changed, or ?only=
        const bay = (x, z, ax, az) => ({ x, z, ax, az, long: 4.8, wide: 2.6, painted });
        const bays = given?.map((c) => bay(c.x, c.z, c.ax, c.az)) ?? [...rows.flatMap(([x, lean, way, ...zs]) => zs.map((z) => bay(x + (z - at[1]) * lean, z, way, -lean * way))), ...across.flatMap(([z, way, ...xs]) => xs.map((x) => bay(x, z, 0, way)))];
        ctx.stats[stat] = fillBays(ctx, { bays, full: 1, on: ctx.terraceAt, floor: FLOOR }, cars, pick, found, rng(seed));
        yield;
      }
    });
  },
};
