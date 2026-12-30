// Dämmet, the weir between Mölndalsån and Gullbergsån by Ullevi: where its crest runs, and how far the water above it stands higher. Read off the city's aerial photo of 2025: docs/reference/dammet.md.
// Metres east and north. No three.js or ctx here: tests run this too.

/** The crest from the head of the fish pass in the west round to the quay in the east, always further east: the wall beside the fish pass, the bend the water falls over, and from GATES on the dam with its gates. */
export const CREST = [[1263.4, 44.4], [1264.2, 41.6], [1280, 44.75], [1300, 48.25], [1307.5, 49.25], [1315, 48.25], [1330, 47], [1337.5, 47], [1342.5, 48.25], [1347, 51.5], [1349.75, 57], [1351, 59.4], [1367.6, 53.5]];
export const GATES = 11;       // the corner of the crest where they begin
export const HEAD = 0.7;       // m the water stands higher above it. A guess: the photo shows no height
const FULL = 95, NONE = 275;   // m from the weir: the higher water ends in the level of the canals, too gently to be seen
const MIDDLE = [1345, 48], GAP = 0.15;
const FROM = '12642,441', TO = '13743,690'; // the first and last corner of the shore below the weir, as in water.json

/** How far north the crest lies at a place east: what is further south lies above the weir. */
function crestAt(e) {
  if (e <= CREST[0][0]) return Infinity;
  const i = CREST.findIndex((p) => p[0] >= e);
  if (i < 0) return CREST.at(-1)[1];
  const [a, b] = [CREST[i - 1], CREST[i]];
  return a[1] + ((b[1] - a[1]) * (e - a[0])) / (b[0] - a[0]);
}

/** m that the low water stands higher here than the harbour. World x, z. */
export function headAt(x, z) {
  const d = Math.hypot(x - MIDDLE[0], -z - MIDDLE[1]);
  if (d >= NONE || -z >= crestAt(x)) return 0;
  return HEAD * Math.min(1, (NONE - d) / (NONE - FULL));
}

/** The outlines of a water as they are drawn: the river of the weir in two, with the crest in the gap between them. In decimetres, x east, y north. */
export function parted(w) {
  const r = w.r[0], find = (key) => { for (let i = 0; i < r.length; i += 2) if (`${r[i]},${r[i + 1]}` === key) return i; return -1; }, a = find(FROM), b = find(TO);
  if (a < 0 || b < a) return [w.r];
  const side = (d) => CREST.slice(1).map(([e, n]) => [e * 10, (n + d) * 10]), start = CREST[0].map((v) => v * 10 - 1);
  return [[[...r.slice(a, b + 2), ...side(GAP).reverse().flat()]], [[...r.slice(0, a), ...start, ...side(-GAP).flat(), ...r.slice(b + 2)]]];
}
