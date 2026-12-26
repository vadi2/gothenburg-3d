// Ground in the quay park on Ringön (docs/reference/ringon-park.md); what stands there: src/features/landmarks/ringon-quay-park.js.
/** The outline of a strip along `list` of [x, z], `half` its width in m. */
export const strip = (list, half) => { const side = (s) => list.map(([x, z], i) => { const [a, b] = [list[Math.max(0, i - 1)], list[Math.min(list.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / l) * half * s, z + ((b[0] - a[0]) / l) * half * s]; }); return [...side(1), ...side(-1).reverse()]; };
/** Gravel paths from both ends of the park to the deck; where they lie exactly is a guess. */
export const PATHS = [[[477.2, -1559.6], [486.4, -1545.2], [490.4, -1545.2]], [[523.8, -1582.7], [531, -1570.8]]];
/** Boulders in a row at both small car parks: x, z. */
export const STONES = [...[0, 1.4, 2.9, 4.2, 5.7].map((t) => [479.4 + t * 0.85, -1560.7 - t * 0.53]), [520.6, -1584.2], [521.3, -1583], [521.9, -1581.8]];
/** With the lawn worn bare between the rails of the siding. For BESIDE in features/pitches.js. */
export const RINGON_GROUND = [...PATHS.map((l) => ['redgravel', strip(l, 0.75)]), ['mud', strip([[482, -1556], [524, -1581]], 0.6)]];

/** The wooden deck's front, on the quay's edge: where it begins, along the water, its length in metres. */
export const DECK = { from: [492.05, -1540.95], along: [0.8494, -0.5277], long: 50 };
/** Is x,z on the edge of the quay under that deck? The stones lie level with the lawn there, and have no bollards. */
export function byParkDeck(x, z) {
  const { from, along: [c, s], long } = DECK, dx = x - from[0], dz = z - from[1], t = dx * c + dz * s;
  return t > 0 && t < long && Math.abs(dz * c - dx * s) < 1;
}
