// Residensbron, where the main road crosses Stora Hamnkanalen, opened in 1963: nearly flat, its edge a plain band of concrete, and on it a
// dark green railing of close upright bars between posts (docs/reference/water-and-quays.md). Blixtbrickegatan leaves it over the south-western corner
// of the water, on a solid wall of stone with the same railing. Which decks are part of it: bommen-place.js.
import { lowWater } from '../core/low-water.js';
import { lineOf } from './stone.js';

export const GREEN = '#374a41';
const EDGE = 0.75, KERB = 0.12, WIDE = 0.35, SET = 0.15;     // m: the band of concrete, how far it stands up, how wide it is there, the railing from its edge
const BAY = 2, LOW = 0.24, TOP = 1.1;           // m: between two posts; the lower and the upper rail, above the deck
const BRANCH = 15;                              // m: a shorter edge belongs to the street that leaves the bridge

const inTo = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });

/** Draws it between its outer edges, [{ d, side, pts: [{ x, y, z }] }]; returns what draws the walls that stand in the water. */
export function drawResidens(sides, structure, bars, inWater) {
  const foot = lowWater(0.1) - 0.5;
  const edges = sides.map((e) => ({ ...e, line: lineOf(e.pts) })), main = edges.filter((e) => e.line.length > BRANCH);
  if (main.length !== 2) return () => {};
  /** The railing along a line; n: out over the water. */
  const railing = (line, n) => {
    const m = Math.max(1, Math.round(line.length / BAY)), at = (p, y, o = 0) => [p.x + n.x * (o - SET), p.y + y, p.z + n.z * (o - SET)];
    for (let i = 0; i <= m; i++) {
      const b = line.at(i / m);
      structure.beam(at(b, 0), at(b, TOP), 0.035, 0.035, 'residens');
      if (!i) continue;
      const a = line.at((i - 1) / m);
      bars.quad(...at(a, LOW), ...at(b, LOW), ...at(b, TOP - 0.03), ...at(a, TOP - 0.03), 'residens');
      structure.beam(at(a, LOW), at(b, LOW), 0.02, 0.025, 'residens');
      structure.beam(at(a, TOP), at(b, TOP), 0.045, 0.03, 'residens');
    }
  };
  const across = (a, b, away) => { // square to the line from a to b, away from that point
    const l = Math.hypot(b.x - a.x, b.z - a.z) || 1, x = (b.z - a.z) / l, z = (a.x - b.x) / l, s = Math.sign((a.x - away.x) * x + (a.z - away.z) * z) || 1;
    return { x: x * s, z: z * s };
  };
  /** The band along an edge, `deep` m down from the deck, and the kerb on top of it. */
  const band = (line, n, deep, colour) => {
    const m = Math.max(1, Math.round(line.length / BAY)), at = (p, o, y) => [p.x + n.x * o, p.y + y, p.z + n.z * o];
    for (let i = 0; i < m; i++) {
      const a = line.at(i / m), b = line.at((i + 1) / m);
      for (const [o, y, u, v] of [[0, -deep, 0, KERB], [0, KERB, -WIDE, KERB], [-WIDE, -0.05, -WIDE, KERB], [0, -deep, -WIDE, -deep]]) structure.quad(...at(a, o, y), ...at(b, o, y), ...at(b, u, v), ...at(a, u, v), colour);
    }
  };
  main.forEach(({ line }, k) => {
    const n = across(line.at(0), line.at(1), main[1 - k].line.at(0.5));
    band(line, n, EDGE, 'concrete');
    railing(line, n);
  });

  // The street that leaves it goes from the end of the western edge; tip: where the roadway beside it ends.
  const near = main[0].d.s.n ? main[0] : main[1], d = near.d, last = d.pts[d.pts.length - 1], end = near.pts[near.pts.length - 1];
  const o = near.side * Math.hypot(near.pts[0].x - d.pts[0].x, near.pts[0].z - d.pts[0].z), tip = { x: last.x + last.nx * o, y: near.pts[0].y, z: last.z + last.nz * o };
  const walls = [];
  for (const { line, pts } of edges) if (line.length <= BRANCH) {
    const from = pts[0], to = pts[pts.length - 1];
    if (Math.hypot(from.x - end.x, from.z - end.z) > 2) { // its other side: asphalt as far as the bridge, where the map has a slit of water
      const back = inTo(from, to, -2.5 / line.length); // in the notch between the two
      structure.quad(...[back, tip, to, to].flatMap((p) => [p.x, p.y, p.z]), 'asphalt');
      continue;
    }
    const edge = [end, ...pts.slice(1)], out = (p) => { // on from the last corner as far as the quay
      const l = Math.hypot(p.x - end.x, p.z - end.z) || 1, q = { x: p.x, y: p.y, z: p.z };
      for (let i = 0; i < 40 && inWater(q.x, q.z); i++) { q.x += ((p.x - end.x) / l) * 0.1; q.z += ((p.z - end.z) / l) * 0.1; }
      return q;
    };
    walls.push([...edge, out(to)], [end, out(tip)]);
    for (const p of [edge[1], tip]) structure.quad(...[end, p, from, from].flatMap((q) => [q.x, q.y - 0.01, q.z]), 'asphalt'); // the deck begins a little inside that corner
    const n = across(end, to, tip);
    band(lineOf(edge), n, 0.2, 'granite');
    railing(lineOf(edge), n);
  }
  return () => { // drawn after the bridge, with the quays: the water mirrors these as wide as the whole bridge otherwise (mirrored.js)
    for (const w of walls) for (let i = 1; i < w.length; i++) {
      const [p, q] = [w[i - 1], w[i]];
      structure.quad(p.x, foot, p.z, q.x, foot, q.z, q.x, q.y, q.z, p.x, p.y, p.z, 'granite');
    }
  };
}
