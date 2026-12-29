// The glazed bridges between the offices of Södra Porten in Mölndal: a passage from the northern house over the roof of the middle one to the southern, and from there a bridge over Flöjelbergsgatan.
// Lines are OpenStreetMap's and the city's aerial photo's (2021), which shows one white roof all the way; that it runs on the level of the middle roof, and its walls of glass, are guesses.
// The passage reaches into the bridge, and the bridge a little into the eastern house. See docs/reference/molndal-gaps.md.
import { paint } from '../../core/landmark-kit.js';
import { edges } from './facade.js';
import { piece } from './lyckholms.js';

const ROOF = paint('#c9c8c3', 0), DARK = paint('#4a4f52', 0), GLASS = paint('#8fa3ab', 0);
const LOW = 26.8, FLOOR = 27.4, HIGH = 30.3, EAVES = HIGH - 0.5, POST = 0.12; // m above the sea; the middle roof lies at 27.3
const ORIGIN = [2961, 4500], local = (ring) => ring.map(([x, z]) => [x - ORIGIN[0], z - ORIGIN[1]]);
const PASSAGE = local([[2955.1, 4475.1], [2958.1, 4474.6], [2966.4, 4524.9], [2963.4, 4525.4]]);
const BRIDGE = local([[2955.9, 4526.5], [3014.4, 4515.8], [3015, 4518.9], [2963.4, 4528], [2963.9, 4530.6], [2956.8, 4531.8]]);

export default [{
  name: 'Glazed bridges, Södra Porten', at: [2985, 4522], origin: ORIGIN, heading: 0, sea: 0, open: true, gates: false,
  roofs: [PASSAGE, BRIDGE].map((ring) => ({ ring, under: LOW, top: HIGH })), build,
}];

function build(p, f) {
  for (const ring of [PASSAGE, BRIDGE]) {
    p.prism(ring, LOW, FLOOR, DARK, DARK);
    f.walls(ring, FLOOR, EAVES, GLASS); p.prism(p.grow(ring, 0.12), EAVES, HIGH, ROOF, ROOF);
    for (const e of edges(ring)) {
      const n = Math.max(1, Math.round(e.len / 2));
      for (let i = 0; i <= n; i++) { const u = (i * (e.len - POST)) / n; piece(p, e, u, u + POST, FLOOR, EAVES, 0, 0.06, DARK); }
      piece(p, e, 0, e.len, FLOOR + 1, FLOOR + 1.06, 0, 0.05, DARK);
    }
  }
}
