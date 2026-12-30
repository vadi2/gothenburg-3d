// The garden in the middle of Masthuggstorget (T39): a round of setts with "Masterna" on it, beds and benches round that, hedges outside them and a lawn on
// either side. Where: the city's aerial photo of 2025, to about half a metre. What it looks like: photos of 2007 to 2010 (docs/reference/masthuggstorget.md).
// The trees, the benches and the western hedge are on the map. features/pitches.js lays the ground, features/masthuggstorget.js builds and plants the rest.

/** The middle of the round and its two rings of pale stone, m. */
export const ROUND = { x: -1406.5, z: 915.5, outer: 8.1, inner: 3.8 };

export const BEDS = [
  [[-1416.6, 911.8], [-1414.3, 911.8], [-1414.6, 913.7], [-1414.7, 916.0], [-1414.3, 918.2], [-1413.3, 920.0], [-1412.1, 921.5], [-1410.8, 922.7], [-1411.2, 925.0], [-1412.0, 926.7], [-1414.0, 925.1], [-1415.2, 923.3], [-1416.0, 921.0], [-1416.5, 918.3], [-1416.7, 915.0]],
  [[-1400.3, 909.6], [-1398.5, 908.7], [-1397.2, 910.7], [-1396.4, 912.7], [-1395.9, 915.0], [-1395.6, 917.7], [-1395.7, 921.0], [-1396.7, 924.9], [-1398.2, 924.9], [-1400.6, 922.1], [-1399.4, 920.0], [-1398.7, 917.8], [-1398.3, 915.5], [-1398.5, 913.3], [-1399.2, 911.4]],
  [[-1408.7, 923.4], [-1406.5, 923.7], [-1404.3, 923.4], [-1401.5, 923.0], [-1400.0, 925.7], [-1398.5, 928.7], [-1399.8, 930.2], [-1402.0, 931.3], [-1404.3, 931.7], [-1406.7, 931.5], [-1408.7, 930.8]],
];
export const LAWNS = [
  [[-1424.7, 908.7], [-1422.0, 907.6], [-1419.3, 908.9], [-1420.0, 911.3], [-1420.5, 914.7], [-1420.4, 918.7], [-1419.9, 922.0], [-1418.5, 925.1], [-1416.5, 927.9], [-1413.9, 930.5], [-1414.8, 933.3], [-1416.3, 936.0], [-1420.1, 936.0], [-1422.0, 925.3], [-1423.7, 914.7]],
  [[-1395.2, 902.8], [-1390.0, 901.3], [-1388.2, 914.0], [-1386.3, 929.4], [-1392.7, 929.7], [-1392.0, 925.3], [-1391.6, 921.3], [-1391.6, 916.7], [-1392.3, 912.7], [-1393.7, 909.3], [-1395.8, 905.7]],
];
/** Clipped hedges along their middles; the one in the west is in the city's survey. The southern one has a rail of planks on its far side. */
export const HEDGES = [
  [[-1397.2, 905.5], [-1395.3, 908.3], [-1393.8, 911.2], [-1392.9, 914.3], [-1392.5, 918.0], [-1392.8, 921.7], [-1393.7, 924.8], [-1394.4, 926.9]],
  [[-1409.8, 934.0], [-1407.4, 934.8], [-1404.5, 935.1], [-1401.7, 934.8], [-1399.2, 933.6], [-1397.0, 932.0]],
];

/** Twelfths of a round, or of a ring of stone `wide` m across. */
const slice = (r, wide, i, n = 12) => {
  const at = (k, q) => { const a = (k / (3 * n)) * 2 * Math.PI; return [ROUND.x + q * Math.sin(a), ROUND.z + q * Math.cos(a)]; }, ks = [0, 1, 2, 3].map((k) => 3 * i + k);
  return [...ks.map((k) => at(k, r + wide / 2)), ...ks.reverse().map((k) => at(k, r - wide / 2))];
};
const ring = (r, wide) => Array.from({ length: 12 }, (_, i) => slice(r, wide, i));

/** For BESIDE in features/pitches.js: surface and outline, what comes later lies on top. */
export const MASTHUGG_GROUND = [
  ...LAWNS.map((l) => ['grass', l]), ...BEDS.map((b) => ['darkbark', b]),
  ...ring(ROUND.inner / 2, ROUND.inner).map((r) => ['cobbles', r]),
  ...[ROUND.inner, ROUND.outer].flatMap((r) => ring(r, 0.22)).map((r) => ['stone', r]),
];
/** Nobody sets up planters in here (KEPT there). */
export const MASTHUGG_GARDEN = [[-1424.7, 908.7], [-1422, 907.6], [-1410, 906.6], [-1395.2, 902.8], [-1390, 901.3], [-1386.3, 929.4], [-1392.7, 929.7], [-1397.6, 931.6], [-1404.7, 934.5], [-1410, 933.4], [-1416.3, 936], [-1420.1, 936]];
/** For a bench the map has at x,z in the garden: it looks at the round, with its back to the hedge or the lawn. Otherwise null. */
export const gardenBench = (x, z) => (Math.hypot(x - ROUND.x, z - ROUND.z) < 20 ? { x, z, rot: Math.atan2(ROUND.x - x, ROUND.z - z) } : null);
