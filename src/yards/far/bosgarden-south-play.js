// The roof of the parking house and the front gardens of the rows south of Hagåkersgatan in Mölndal (T59). The other drives, paths, car parks, playgrounds and hedges there: bosgarden-south.js.
/** The parking house by Södra Ågatan: its corners, and the bays on its roof. Its walls start 1 m above the lowest ground, so the roof is a metre higher than they are. */
export const DECKS = [{ ring: [[2889.0, 5132.6], [2922.3, 5127.4], [2913.4, 5070.0], [2881.6, 5075.1], [2881.9, 5078.8], [2880.8, 5081.3], [2878.2, 5082.6], [2874.6, 5083.3], [2880.7, 5126.5], [2884.2, 5126.0], [2887.2, 5126.4], [2888.4, 5128.5]], high: 15, rows: [[2878.5, 5087.8, 2883.6, 5123.8, 15, 8.0, 40], [2888.9, 5081.3, 2894.7, 5122.5, 17, 8.0, 50], [2893.8, 5080.6, 2899.6, 5121.8, 17, 8.0, 35], [2904.3, 5075.1, 2910.9, 5121.4, 19, 8.0, 30]] }];

/** From every home of a row to its street: a path from the door and a drive from the garage, where `row` in buildings/districts/bosgarden-south.js puts them. The front from its left end to its right end as the house looks out, how many homes, metres to the street. */
const toStreet = ([x0, z0, x1, z1, homes, reach]) => {
  const L = Math.hypot(x1 - x0, z1 - z0), u = [(x1 - x0) / L, (z1 - z0) / L], w = L / homes, k = w / 11.3;
  const strip = (from, to) => [[from, 0], [to, 0], [to, reach], [from, reach]].map(([s, out]) => [x0 + u[0] * s - u[1] * out, z0 + u[1] * s + u[0] * out]);
  const each = (from, to) => Array.from({ length: homes }, (_, i) => (i % 2 ? strip(i * w + from * k, i * w + to * k) : strip((i + 1) * w - to * k, (i + 1) * w - from * k)));
  return { paths: each(0.4, 1.8), drives: each(3.6, 6.7) };
};
const FRONTS = [[2356.1, 5497.8, 2314.2, 5444.8, 6, 7.2], [2266.1, 5484.7, 2312.9, 5538.6, 6, 8], [2334.5, 5563.2, 2376.3, 5524.2, 5, 8]].map(toStreet);
export const PAVED = FRONTS.flatMap(({ paths }) => paths.map((ring) => ['#b3aea4', ring]));
export const YARDS = FRONTS.flatMap(({ drives }) => drives.map((ring) => [ring]));

/** A tree of far-trees.bin in the middle of such a drive. */
export const FELLED = [[2321.5, 5446.5]];
