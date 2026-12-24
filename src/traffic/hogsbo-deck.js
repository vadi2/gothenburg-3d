// The cars on the parking deck of Högsbohöjd: src/features/landmarks/hogsbo.js builds it and paints most of its bays, here are those that are taken on the city's
// aerial photo of 2025, read car by car: 39 of some 130. World metres; ALONG is how far the long side of the deck is turned.
import { fillBays } from './car-park.js';

const MIDDLE = [-3314.4, 3865.8], ALONG = 0.1752, BAY = 2.5, WIDE = 2.5, DEEP = 4.6; // as in hogsbo.js; DEEP: clear of the kerb and of the railing in the middle
const FLOOR = -0.08; // m: the cars stand on the deck itself, not on the asphalt that parked.js lays elsewhere
const ux = Math.cos(ALONG), uz = Math.sin(ALONG);
// The rows along the deck: how far south of its middle, which way one drives in (1: south), and the middles of the cars (x).
const ROWS = [
  [-14.2, -1, -3330.1, -3328, -3318.7, -3309.2, -3299.7, -3290.4, -3283.2],
  [-2.75, 1, -3351.4, -3349, -3337.5, -3332.2, -3316.2, -3310.9, -3306.5, -3301.9, -3297.1, -3290.2, -3287.5],
  [2.75, -1, -3349.7, -3347.2, -3344.7, -3325.7, -3323.5, -3298, -3293.2, -3290.9],
  [14.2, 1, -3344.9, -3339.7, -3335.4, -3332.9, -3323.5, -3314.1, -3311.5, -3293.1, -3288.2, -3285.9],
];
const FIRST = -42, LAST = 28; // m from the middle: the lines that hogsbo.js paints along the deck, one every BAY
const EAST = [41.2, -9, 3857.9, 3862.6, 3874.9]; // those across it, along the street: how far east of the middle, where its first line is, and the cars (z)

function bays() {
  const [mx, mz] = MIDDLE, out = [], at = (u, v, ax, az, painted) => out.push({ x: mx + u * ux - v * uz, z: mz + u * uz + v * ux, ax, az, long: DEEP, wide: WIDE, painted });
  /** The middle of the bay round d, when lines are painted from `first` on. */
  const bay = (d, first) => first + (Math.floor((d - first) / BAY) + 0.5) * BAY;
  for (const [v, way, ...cars] of ROWS) for (const x of cars) {
    const u = bay((x - mx + v * uz) / ux, FIRST);
    at(u, v, -uz * way, ux * way, u < LAST);
  }
  const [u, first, ...cars] = EAST;
  for (const z of cars) {
    const v = bay((z - mz - u * uz) / ux, first);
    at(u, v, ux, uz, v > first);
  }
  return out;
}

/** Adds the cars, and the lines that the deck lacks, to the lists of parked.js. */
export function fillHogsboDeck(ctx, cars, pick, found, random) {
  if (!ctx.terraceAt?.(...MIDDLE)) return; // no deck: the data changed, or ?only=
  ctx.stats.hogsboDeck = fillBays(ctx, { bays: bays(), full: 1, on: ctx.terraceAt, floor: FLOOR }, cars, pick, found, random);
}
