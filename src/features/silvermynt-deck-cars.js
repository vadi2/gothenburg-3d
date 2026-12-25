// The cars on the parking deck behind Silvermyntsgatan (landmarks/silvermynt-deck.js), where they stand on the city's aerial photo of 2025: 37 in some 76 bays.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';
import { at } from './landmarks/facade.js';
import { DECK } from './landmarks/silvermynt-deck.js';

const FLOOR = -0.08; // m: the deck itself, not the asphalt that parked.js lays elsewhere
// The bays with a car, counted from where the lines of a row begin.
const TAKEN = { north: [0, 1, 2, 4, 5, 6, 7, 9, 15, 20, 21, 22], wood: [0, 3, 9, 11, 13, 15], bend: [0, 2, 3, 4, 5, 6, 7, 8, 9], south: [0, 2, 3, 10, 11, 12, 13, 17, 20, 21] };

export default {
  name: 'silvermynt-deck-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      const bays = Object.entries(TAKEN).flatMap(([name, taken]) => {
        const [side, first] = DECK.rows[name], [ax, az] = side.n;
        return taken.map((i) => {
          const [x, z] = at(side, first + (i + 0.5) * DECK.bay, -2.9); // the middle, as the lines are painted
          return { x: DECK.origin[0] + x, z: DECK.origin[1] + z, ax, az, long: 4.8, wide: DECK.bay, painted: true };
        });
      });
      if (!ctx.terraceAt?.(bays[0].x, bays[0].z)) return; // no deck: the data changed, or ?only=
      ctx.stats.silvermyntDeck = fillBays(ctx, { bays, full: 1, on: ctx.terraceAt, floor: FLOOR }, cars, pick, found, rng(57));
      yield;
    });
  },
};
