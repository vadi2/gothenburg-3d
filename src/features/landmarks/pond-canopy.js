// South of the restaurant by the big pond in Slottsskogen: the pale roof on posts over its open-air bar, where the map still has a grey hall that was gone by 2025, a strip of glass
// beside it, and the railing round the southern terrace. Places and colours are the city's aerial photo of 2025; heights, posts and the bar are guesses.
import { paint } from '../../core/landmark-kit.js';
import { at, beam, edges, lid } from './facade.js';
import { strip } from './botanical-yard.js';

const CANVAS = paint('#ddd9c6', 0), UNDER = paint('#b5b1a2', 0), GLASS = paint('#9fb2b8', 0), STEEL = paint('#3a3d3f', 0), BOARDS = paint('#75502f', 'wood'), TOP = paint('#4b4c4b', 0);
const FROM = [-1183, 2697], local = (ring) => ring.map(([x, z]) => [x - FROM[0], z - FROM[1]]);
const ROOF = local([[-1184.9, 2691.7], [-1178.4, 2694.4], [-1181.2, 2701.4], [-1187.3, 2698.8]]), HIGH = 3, SIDE = local([[-1178.3, 2694.5], [-1177.2, 2695], [-1180, 2701.9], [-1181.1, 2701.4]]);
const RAIL = local([[-1193.3, 2711.7], [-1185.6, 2710.3], [-1184, 2707.2], [-1181.2, 2703.6]]), BAR = local([[-1182.6, 2693.7], [-1179.8, 2694.9]]);
const legs = ROOF.map(([x, z]) => [x * 0.93, z * 0.93]), foot = ([x, z]) => [[x - 0.1, z - 0.1], [x + 0.1, z - 0.1], [x + 0.1, z + 0.1], [x - 0.1, z + 0.1]];
const runs = RAIL.slice(1).map((b, i) => [RAIL[i], b]);

export default [{
  name: 'Open-air bar by the big pond', at: [-1179.8, 2697.4], origin: FROM, heading: 0, door: [0, 0], open: true, unplanted: true,
  solids: [...legs.map(foot), strip(...BAR, 0.3)], fences: runs.map(([a, b]) => strip(a, b, 0.05)), roofs: [{ ring: ROOF, under: HIGH - 0.25, top: HIGH }], build,
}];

function build(p, f) {
  const UP = [0, 1, 0], mid = [0, 1].map((k) => ROOF.reduce((s, v) => s + v[k], 0) / 4);
  lid(f, ROOF, mid, HIGH, CANVAS);
  f.quad(UNDER, ...ROOF.map(([x, z]) => [x, HIGH - 0.02, z]), [0, -1, 0]);
  f.walls(ROOF, HIGH - 0.25, HIGH, CANVAS); f.walls(ROOF, HIGH - 0.25, HIGH, UNDER, true); // the hem that hangs down
  f.quad(GLASS, ...SIDE.map(([x, z]) => [x, HIGH - 0.3, z]), UP); f.quad(GLASS, ...SIDE.map(([x, z]) => [x, HIGH - 0.32, z]), [0, -1, 0]);
  for (const v of legs) p.limb([v[0], p.ground(...v) - 0.2, v[1]], [v[0], HIGH - 0.03, v[1]], 0.05, 0.05, STEEL, 6);
  legs.forEach(([x, z], i) => { const [q, r] = legs[(i + 1) % 4]; beam(p, [x, HIGH - 0.12, z], [q, HIGH - 0.12, r], 0.08, STEEL); });
  const y = p.ground(...BAR[0]);
  p.prism(strip(...BAR, 0.3), y - 0.2, y + 1.05, BOARDS, BOARDS); p.prism(strip(...BAR, 0.38), y + 1.05, y + 1.1, TOP, TOP);
  for (const ring of runs) { // railing: posts, a rail and thin bars
    const [e] = edges(ring), up = (t, h) => { const [x, z] = at(e, t); return [x, p.ground(x, z) + h, z]; }, n = Math.round(e.len / 1.5);
    for (let i = 0; i <= n; i++) p.limb(up((e.len * i) / n, -0.2), up((e.len * i) / n, 1), 0.03, 0.03, STEEL, 5);
    for (const h of [0.15, 0.4, 0.65, 0.98]) p.limb(up(0, h), up(e.len, h), h > 0.9 ? 0.025 : 0.01, h > 0.9 ? 0.025 : 0.01, STEEL, 4);
  }
}
