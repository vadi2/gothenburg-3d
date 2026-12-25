// The footbridge over Vörtgatan, from the stair by the car park to the roof terrace of the round hall south of it. Outline and height off the city's base map, its roof 13.3 m above the sea;
// that it has walls of glass between dark posts, and how thick floor and roof are, is a guess: docs/reference/krokslatt-north.md.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { piece } from './lyckholms.js';

const ROOF = paint('#8b8f90', 18), DARK = paint('#43484b', 0), GLASS = paint('#8fa3ab', 0);
const LONG = 16.3, HALF = 3.05, LOW = 9.4, FLOOR = 9.8, HIGH = 13.3; // m; heights above the sea

export default [{
  name: 'Footbridge, Vörtgatan', at: [1823, 1895], origin: [1820.4, 1887.1], heading: -69.5, sea: 0, open: true, gates: false, roofs: [{ ring: rect(0, LONG, -HALF, HALF), under: LOW, top: HIGH }], build,
}];

function build(p, f) {
  const ring = rect(0, LONG, -HALF, HALF);
  p.prism(ring, LOW, FLOOR, DARK, DARK); f.quad(DARK, ...ring.map(([x, z]) => [x, LOW, z]), [0, -1, 0]);
  f.walls(ring, FLOOR, HIGH - 0.45, GLASS); p.prism(p.grow(ring, 0.12), HIGH - 0.45, HIGH, DARK, ROOF);
  for (const e of edges(ring)) {
    const n = Math.round(e.len / 2);
    for (let i = 0; i <= n; i++) piece(p, e, (i * (e.len - 0.12)) / n, (i * (e.len - 0.12)) / n + 0.12, FLOOR, HIGH - 0.45, 0, 0.06, DARK);
    piece(p, e, 0, e.len, FLOOR + 1, FLOOR + 1.06, 0, 0.05, DARK);
  }
}
