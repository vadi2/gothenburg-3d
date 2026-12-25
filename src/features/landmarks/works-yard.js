// The works yard behind the sports halls by Slottsskogsvallen: two containers, stacks of steel fence and grating, skips and crates, and the small grey hut by the gate, which is the one house of the map here.
// Where they stand and their colours are the city's aerial photo of 2025; how high they are, and what lies in skips and crates, are guesses. The ground: "works yard behind the sports halls" in pipeline/asphalt_yards.py.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, edges } from './facade.js';

const SLATE = paint('#5f6d78', 0), GREEN = paint('#3e5a4c', 0), BLUE = paint('#4f7d92', 0), WHITE = paint('#d6d8d5', 0), YELLOW = paint('#d1b62e', 0), GREY = paint('#7b8083', 0), STEEL = paint('#8f9598', 0), PALLET = paint('#a98f68', 0), DARK = paint('#33383a', 0), HUT = paint('#8b8f8e', 'wood');
const FROM = [-1740, 3445], TILT = 0.29; // most of it stands along the lane, 17 degrees off north
const spot = (x, z, w, d, turn = TILT) => { const c = Math.cos(turn), s = -Math.sin(turn); return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x - FROM[0] + (u * c - v * s) / 2, z - FROM[1] + (u * s + v * c) / 2]); };
const CONTAINERS = [[spot(-1757.4, 3432.4, 2.5, 8), 2.6, SLATE], [spot(-1754.4, 3441, 2.5, 5), 2.5, GREEN]];
const SKIPS = [[spot(-1731.2, 3468.8, 4.2, 1.9, 0.1), 1.5, BLUE], [spot(-1726.8, 3467.4, 1.6, 2.4), 1.3, WHITE], [spot(-1722.6, 3467.4, 3.2, 1.7, 0.4), 1.4, YELLOW], [spot(-1719, 3466.4, 1.9, 4.2), 1.9, WHITE], [spot(-1718, 3472, 1.8, 2.2), 1.3, GREY], [spot(-1717, 3475.6, 1.8, 2), 1.5, WHITE]];
const STACKS = [[-1733.2, 3440.8, 0.7], [-1731.4, 3443.6, 0.5], [-1728.6, 3440.6, 1.2], [-1733.4, 3446, 0.4], [-1730.4, 3445.2, 0.6], [-1734.4, 3439.8, 0]].map(([x, z, a]) => spot(x, z, 3.4, 1.5, a));
const SMALL = [-1722.4, -1720.4].flatMap((x, i) => [3458.4, 3461.2, 3463].map((z, k) => [spot(x, z, 1.1, 1.1, i + k), 0.7 + 0.5 * hash01(i * 3 + k), [DARK, WHITE, GREY][(i + k) % 3]]));
const HOUSE = [[-1761.7, 3416.7], [-1758.6, 3415.8], [-1757.6, 3420.1], [-1760.8, 3421]].map(([x, z]) => [x - FROM[0], z - FROM[1]]);

export default [{ name: 'The works yard behind the sports halls', at: [-1760, 3418], origin: FROM, heading: 0, door: [8, -4], solids: [...CONTAINERS, ...SKIPS, ...SMALL].map(([r]) => r).concat(STACKS), build }];

function build(p, f) {
  const low = (r) => Math.min(...r.map((v) => p.ground(...v))), high = (r) => Math.max(...r.map((v) => p.ground(...v)));
  p.prism(HOUSE, low(HOUSE) - 0.4, high(HOUSE) + 2.2, HUT, HUT); p.prism(p.grow(HOUSE, 0.15), high(HOUSE) + 2.2, high(HOUSE) + 2.34, SLATE, SLATE);
  f.window(...at(edges(HOUSE)[1], 2.2), ...edges(HOUSE)[1].n, high(HOUSE) + 0.05, 0.95, 2, { frame: DARK, glass: DARK, fw: 0.06, bars: [0, 0] });
  for (const [r, tall, hex] of CONTAINERS) { // ribbed sides
    const y = high(r);
    p.prism(r, low(r) - 0.1, y + tall, hex, hex);
    for (const e of edges(r)) for (let t = 0.2; t < e.len - 0.1; t += 0.3) f.block(...at(e, t), ...e.n, 0.14, y + 0.15, y + tall - 0.12, 0.035, hex);
  }
  for (const [r, tall, hex] of SKIPS) {
    const y = high(r), inner = p.grow(r, -0.1);
    f.walls(r, low(r) - 0.1, y + tall, hex); f.walls(inner, y + tall - 0.35, y + tall, DARK, true);
    r.forEach((a, i) => { const k = (i + 1) % 4; f.quad(hex, [a[0], y + tall, a[1]], [r[k][0], y + tall, r[k][1]], [inner[k][0], y + tall, inner[k][1]], [inner[i][0], y + tall, inner[i][1]], [0, 1, 0]); });
    f.quad(GREY, ...inner.map(([x, z], i) => [x, y + tall - 0.3 + 0.2 * hash01(i + tall), z]), [0, 1, 0]);
  }
  for (const [r, tall, hex] of SMALL) p.prism(r, low(r) - 0.1, high(r) + tall, hex, hex);
  STACKS.forEach((r, i) => { // panels lying on beams
    const y = high(r), n = 4 + Math.floor(5 * hash01(i * 7 + 1));
    for (const [a, b] of [[r[0], r[3]], [r[1], r[2]]]) p.limb([a[0], y + 0.06, a[1]], [b[0], y + 0.06, b[1]], 0.06, 0.06, PALLET, 4);
    for (let k = 0; k < n; k++) p.prism(p.grow(r, -0.05 * hash01(i + k * 3)), y + 0.13 + k * 0.1, y + 0.19 + k * 0.1, STEEL, STEEL);
  });
}
