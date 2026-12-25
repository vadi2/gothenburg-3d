// The cars on open parking decks, where they stand on the city's aerial photo of 2025: the lower level of the one in Torpa (landmarks/torpa-deck.js; the upper one was empty),
// the one on Marklandsgatan (landmarks/marklands-deck.js) and the one behind Silvermyntsgatan (landmarks/silvermynt-deck.js).
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

const FLOOR = -0.08; // m: the deck itself, not the asphalt that parked.js lays elsewhere
// `at`: a place on the deck. A row: its middle (x at the z of `at`, and how far it moves to the east for a metre south), which way one drives in, and the cars (z).
// `painted`: the deck has lines for its bays, and the cars stand in the nearest one.
// `sides`: walls with bays along them, [from, to, first line (m from there), from the wall to the middle of a bay (m), the cars (x of each)], the deck to the right of the way from one end to the other.
const DECKS = [
  { stat: 'torpaDeck', seed: 56, at: [4555, -1860], rows: [[4549.8, -0.08, -1, -1868.4, -1865.7, -1857, -1851.6, -1848.9], [4560.9, -0.08, 1, -1871.4, -1868.7, -1866, -1863.3, -1860.2, -1857.5]] },
  { stat: 'marklandsDeck', seed: 57, painted: true, at: [-2160, 4205], rows: [[-2166.2, 0, -1, 4192.35, 4199.85, 4207.35, 4214.85, 4217.35, 4219.85], [-2154.2, 0, 1, 4173.75, 4181.25, 4188.75, 4201.25, 4203.75, 4206.25, 4221.25, 4226.25]] },
  { stat: 'silvermyntDeck', seed: 58, painted: true, at: [-2320, 3585], rows: [], sides: [
    [[-2363.9, 3574.4], [-2294.3, 3575], 1, 2.9, -2362, -2359, -2356.5, -2352, -2349.7, -2347.5, -2345.3, -2338.5, -2325, -2311.8, -2308.8, -2305.5],
    [[-2294.3, 3575], [-2254.6, 3620], 3, 2.9, -2288, -2277.7, -2275, -2270, -2267],
    [[-2281.9, 3615.7], [-2302.4, 3592.3], 3, 3.4, -2297, -2295.3, -2293.5, -2292, -2290, -2288, -2286.3, -2282],
    [[-2302.4, 3592.3], [-2364.1, 3591.7], 3, 3.4, -2359.8, -2355.5, -2348.7, -2339.7, -2337.4, -2333, -2330.5, -2314.9, -2312.5, -2306],
  ] }, // 3.4: clear of the lamps by the wall
];

const BAY = 2.5; // m from line to line
function* along([[ax, az], [bx, bz], first, deep, ...cars]) {
  const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, taken = new Set();
  for (const x of cars) {
    let bay = Math.floor(((x + uz * deep - ax) / ux - first) / BAY);
    while (taken.has(bay)) bay++;
    taken.add(bay);
    const t = first + (bay + 0.5) * BAY;
    yield { x: ax + ux * t - uz * deep, z: az + uz * t + ux * deep, ax: uz, az: -ux, long: 4.8, wide: 2.6 };
  }
}

export default {
  name: 'deck-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      for (const { stat, seed, painted, at, rows, sides = [] } of DECKS) {
        if (!ctx.terraceAt?.(...at)) continue; // no deck: the data changed, or ?only=
        const bays = rows.flatMap(([x, lean, way, ...zs]) => zs.map((z) => ({ x: x + (z - at[1]) * lean, z, ax: way, az: -lean * way, long: 4.8, wide: 2.6 }))).concat(sides.flatMap((side) => [...along(side)])).map((bay) => ({ ...bay, painted }));
        ctx.stats[stat] = fillBays(ctx, { bays, full: 1, on: ctx.terraceAt, floor: FLOOR }, cars, pick, found, rng(seed));
        yield;
      }
    });
  },
};
