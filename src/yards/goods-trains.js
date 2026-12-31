// The goods wagons that wait in the railway yard north of Ringön, track by track, as they stand on the city's aerial photo of 2025 (CC0). Drawn by features/goods-trains.js.
// Their places, lengths and roofs are the photo's; the kind of each was told from its outline and its shadow, the heights are those of common wagons. See docs/reference/ringon-works.md.

const RUST = ['#75493a', '#6b4336', '#7d5242', '#6f4a3d'], IRON = ['#55524e', '#5f5a53', '#4d4c4b'], YELLOW = ['#d2a92c', '#c9a02a', '#d8b340'], PALE = ['#b9b6ab', '#aaa79d'];
const HOPPERS = ['#d8d4cb', '#c9c5b8', '#a9aeb4', '#c4a49b', '#bd9f97', '#c3c8c6', '#c7aaa2', '#a7a4a0', '#b9a9b0', '#c6cac8', '#b99d97', '#cfc49f', '#cbbf98', '#c4b993', '#c9bd96', '#a9bccb'];
const GAP = 1.2; // m from one wagon's body to the next, over their buffers

/** [where the westernmost one ends, x and z, a metre or two beside its track; what stands there, from west to east: [kind, how many, length of a body in m, colours in turn]. */
export const ROWS = [
  [[4, -1897], [['flat', 1, 16, ['#c96a35']]]],
  [[25, -1905], [['flat', 5, 17.4, ['#4f5a68', ...IRON]]]],
  [[4.5, -1892.5], [['flat', 1, 16, ['#c4622f']]]],
  [[-33, -1873], [['ballast', 1, 13.2, ['#a5694c']], ['ballast', 1, 13.2, ['#cbb9a0']], ['ballast', 8, 13.2, YELLOW], ['van', 1, 19.4, ['#d9bf45']]]],
  [[-166, -1813.8], [['flat', 19, 17.4, IRON]]],
  [[100, -1910], [['van', 1, 10.4, ['#8f8c88']], ['van', 1, 10.4, ['#d9dad8']], ['van', 1, 16.6, ['#4a5a6c']]]],
  [[-159, -1790], [['hopper', 16, 15.6, HOPPERS]]],
  [[-36, -1835.5], [['open', 1, 18.3, RUST], ['low', 1, 17, PALE], ['open', 13, 18.3, RUST]]],
  [[100, -1882.5], [['gondola', 5, 14.4, RUST], ['van', 2, 12.7, ['#b08d80', '#a98a80']], ['van', 4, 12.7, ['#5b9dc0', '#5694b8']], ['van', 2, 12.7, ['#b39a8c', '#a88f84']]]],
  [[94, -1877], [['stakes', 4, 18.4, ['#6d7f93', '#66788c']]]],
  [[-113, -1779], [['low', 10, 17.4, PALE]]],
  [[80, -1855.5], [['flat', 6, 17, IRON], ['gondola', 1, 14.2, RUST], ['tank', 1, 13.2, ['#d5d6d3']], ['open', 1, 18.3, RUST], ['flat', 2, 17.4, ['#75726c', '#8a867c']]]],
  [[137, -1872], [['gondola', 2, 12.8, ['#7f7a76', '#746f70']]]],
];

const NEAR = 3, STAYS = 1.4; // m from its track to where a row begins; and from where the next wagon is looked for to the track it stays on

/** The tracks in `segments` (roads.json) near the rows, as lines [[x, z], ...] in m. */
export function tracksOf(segments) {
  const box = [-200, 300, -2000, -1740];
  return segments.filter((s) => s.t === 'rail' && s.c === 'standard_gauge' && !s.tu).map(({ p }) => Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i] / 10, -p[2 * i + 1] / 10]))
    .filter((l) => l.some(([x, z], i) => i && Math.max(x, l[i - 1][0]) > box[0] && Math.min(x, l[i - 1][0]) < box[1] && Math.max(z, l[i - 1][1]) > box[2] && Math.min(z, l[i - 1][1]) < box[3]));
}

/** The point of the tracks nearest to (x, z) within `reach` m and which way the track runs there, to the east: { x, z, dx, dz }, or null. */
function onTrack(tracks, x, z, reach) {
  let best = null;
  for (const line of tracks) for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], ux = line[i][0] - ax, uz = line[i][1] - az, l = Math.hypot(ux, uz), t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (l * l))), px = ax + ux * t, pz = az + uz * t, d = Math.hypot(px - x, pz - z);
    if (d < (best?.d ?? reach)) best = { d, x: px, z: pz, dx: (ux / l) * Math.sign(ux), dz: (uz / l) * Math.sign(ux) };
  }
  return best;
}

/** Every wagon: { kind, long, colour, a, b }, a and b being the points on the track under its two ends. */
export function wagons(segments, rows = ROWS) {
  const tracks = tracksOf(segments), out = [];
  for (const [[x, z], sets] of rows) {
    let at = onTrack(tracks, x, z, NEAR);
    const on = (far) => at && onTrack(tracks, at.x + at.dx * far, at.z + at.dz * far, STAYS);
    for (const [kind, n, long, colours] of sets) for (let i = 0; i < n && at; i++) {
      const end = on(long);
      if (!end) { at = null; break; }
      out.push({ kind, long, colour: colours[i % colours.length], a: [at.x, at.z], b: [end.x, end.z] });
      at = end;
      at = on(GAP);
    }
    if (!at) console.warn(`goods-trains: the row at ${x}, ${z} has no track to its end`);
  }
  return out;
}
