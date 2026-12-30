// Dämmet, the weir between Mölndalsån and Gullbergsån by Ullevi: where its crest runs, and how far the water above it stands higher. Read off the city's aerial photo of 2025: docs/reference/dammet.md.
// Metres east and north. No three.js or ctx here: tests run this too.

/** The crest from the head of the fish pass in the west round to the quay in the east, always further east: the wall beside the fish pass, the bend the water falls over, and from GATES on the dam with its gates. */
export const CREST = [[1263.4, 44.4], [1264.2, 41.6], [1280, 44.75], [1300, 48.25], [1307.5, 49.25], [1315, 48.25], [1330, 47], [1337.5, 47], [1342.5, 48.25], [1347, 51.5], [1349.75, 57], [1351, 59.4], [1367.6, 53.5]];
export const GATES = 11;       // the corner of the crest where they begin
export const HEAD = 0.7;       // m the water stands higher above it. A guess: the photo shows no height
const FULL = 95, NONE = 275;   // m from the weir: the higher water ends in the level of the canals, too gently to be seen
const MIDDLE = [1345, 48];
const FROM = '12642,441', TO = '13743,690'; // the first and last corner of the shore below the weir, as in water.json

/** How far north the crest lies at a place east: what is further south lies above the weir. */
function crestAt(e) {
  if (e <= CREST[0][0]) return Infinity;
  const i = CREST.findIndex((p) => p[0] >= e);
  if (i < 0) return CREST.at(-1)[1];
  const [a, b] = [CREST[i - 1], CREST[i]];
  return a[1] + ((b[1] - a[1]) * (e - a[0])) / (b[0] - a[0]);
}

/** m that the low water stands higher here than the harbour. World x, z. (mx, mz): what tells on which side of the crest it lies. */
export function headAt(x, z, mx = x, mz = z) {
  const d = Math.hypot(x - MIDDLE[0], -z - MIDDLE[1]);
  if (d >= NONE || -mz >= crestAt(mx)) return 0;
  return HEAD * Math.min(1, (NONE - d) / (NONE - FULL));
}

/** The same for corner i of a mesh of triangles, x, y, z each: one on the crest belongs to the side its triangle lies on. */
export function headOf(p, i) {
  const t = i - (i % 9);
  return headAt(p[i], p[i + 2], (p[t] + p[t + 3] + p[t + 6]) / 3, (p[t + 2] + p[t + 5] + p[t + 8]) / 3);
}

/** The outlines of a water as they are drawn: the river of the weir in two, which meet under the crest. No gap: where nothing is drawn, terrain-grass.js grows grass. In decimetres, x east, y north. */
export function parted(w) {
  const r = w.r[0], find = (key) => { for (let i = 0; i < r.length; i += 2) if (`${r[i]},${r[i + 1]}` === key) return i; return -1; }, a = find(FROM), b = find(TO);
  if (a < 0 || b < a) return [w.r];
  const crest = CREST.map(([e, n]) => [e * 10, n * 10]);
  return [[[...r.slice(a, b + 2), ...crest.toReversed().flat()]], [[...r.slice(0, a), ...crest.flat(), ...r.slice(b + 2)]]];
}

/** The triangles of a drawn water, from `from` on in `pos` (world x, y, z), cut small where the level changes: it is set at their corners, and those of a river lie up to 800 m apart.
 * Each edge is judged by itself, so that neighbours are cut alike and no crack opens. */
const LONGEST = 15; // m: the surface is then within 1 cm of headAt
export function cutSmall(pos, from) {
  const size = (a, b) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], x = MIDDLE[0] - a[0], z = -MIDDLE[1] - a[1], long = Math.hypot(dx, dz), t = Math.max(0, Math.min(1, (x * dx + z * dz) / (long * long || 1)));
    return Math.hypot(x - dx * t, z - dz * t) < NONE ? long : 0;
  };
  const rest = pos.splice(from), y = rest[1], todo = [];
  for (let i = 0; i < rest.length; i += 9) todo.push([[rest[i], rest[i + 2]], [rest[i + 3], rest[i + 5]], [rest[i + 6], rest[i + 8]]]);
  while (todo.length) {
    const [a, b, c] = todo.pop(), [ab, bc, ca] = [size(a, b), size(b, c), size(c, a)], most = Math.max(ab, bc, ca);
    if (most <= LONGEST) { for (const p of [a, b, c]) pos.push(p[0], y, p[1]); continue; }
    const [p, q, r] = most === ab ? [a, b, c] : most === bc ? [b, c, a] : [c, a, b], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    todo.push([p, m, r], [m, q, r]);
  }
}
