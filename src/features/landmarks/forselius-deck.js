// The parking deck at the northern end of the slab with solar panels by Doktor Forselius backe in Guldheden: one open floor of pale concrete, level with the street in the west, where
// one drives in by the corner of the slab, and a storey over the slope to the wood in the east. Outline, floor (72.7 m above the sea, its walls 3.1 m high; here 0.8 m over the ground at the
// way in) and the railing are the city's survey (Baskarta), the bays its aerial photos of 2019 to 2025. The face towards the slope is a guess. The cars: ../deck-cars.js.
// In the west the game's ground is up to 1.5 m lower than the real one: there a low wall shows that isn't there.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, wall } from './facade.js';

const WALL = paint('#8d8a82', 'concrete'), EDGE = paint('#b5b2aa', 'concrete'), FLOOR = paint('#a6a295', 'concrete'), LINE = paint('#cbc7bb', 0), RUST = paint('#9a4a2c', 0), IRON = paint('#4a4d4c', 0);
const AT = [988, 3202], from = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]);
export const WAY_IN = [[980.6, 3212.1], [980, 3207.5]], OUT = 3.5; // on the edge of the deck, and how far the slope there reaches out; m
const RING = from([[977.8, 3196], [982.5, 3192.2], [994.2, 3189.7], [998.8, 3212.4], [984, 3212.7], ...WAY_IN, [978.6, 3199.9]]);
const Y = 0.78, SLAB = 0.32, KERB = 0.15, HIGH = 1, THICK = 0.25; // m: the floor over the ground at the way in; thickness; kerb; railing; kerb and railing across
const [corner, north, east, south, step, gate, west, short] = edges(RING), railed = [corner, north, east, west, short]; // the others: along the slab, 2 m beside it, and the way in
const thick = (e) => [e.a, e.b, at(e, e.len, -THICK), at(e, 0, -THICK)];

export default [{
  name: 'Doktor Forselius backe, parking deck', at: [992, 3202], origin: AT, heading: 0, door: at(gate, gate.len / 2, OUT), open: true, deck: { ring: RING, y: Y }, solids: railed.map(thick), build,
}];

function build(p, f, drop) {
  const foot = -drop - 0.5;
  p.bare(...RING);
  lid(f, RING, [0, 0], Y, FLOOR);
  for (const e of railed) {
    wall(f, e, foot, Y - SLAB, WALL);
    for (let t = 5; t < e.len - 2; t += 5) f.block(...at(e, t, 0), ...e.n, 0.35, foot, Y - SLAB, 0.06, EDGE); // where its frames stand
    f.block(...at(e, e.len / 2, -THICK), ...e.n, e.len, Y - SLAB, Y + KERB, THICK + 0.04, EDGE);
    const spot = (t, y) => { const [x, z] = at(e, t, -THICK / 2); return [x, Y + y, z]; }, many = Math.max(1, Math.round(e.len / 2.5)), hex = e === east ? IRON : RUST;
    for (const y of [0.4, 0.7, HIGH]) p.limb(spot(0, y), spot(e.len, y), 0.03, 0.03, hex, 4);
    for (let i = 0; i <= many; i++) p.box(0.06, HIGH - KERB, 0.06, hex, ...spot((e.len * i) / many, (HIGH + KERB) / 2));
  }
  for (const [e, first, last] of [[east, 1.5, 19.5], [west, 1.9, 7], [short, 1.7, 2]]) for (let t = first; t < last; t += 2.5) f.block(...at(e, t, -2.9), e.n[1], -e.n[0], 5, Y - 0.02, Y + 0.012, 0.09, LINE);
  const out = (t) => { const [x, z] = at(gate, t, OUT); return [x, p.ground(x, z) + 0.03, z]; };
  for (const e of [south, step, gate]) wall(f, e, foot, Y, WALL);
  f.quad(FLOOR, [gate.a[0], Y, gate.a[1]], [gate.b[0], Y, gate.b[1]], out(gate.len), out(0), [0, 1, 0]);
  for (const [t, side] of [[0, -1], [gate.len, 1]]) { // the sides of the slope
    const [x, z] = at(gate, t), o = out(t), n = [side * (gate.b[0] - gate.a[0]), 0, side * (gate.b[1] - gate.a[1])];
    f.quad(WALL, [x, foot, z], [x, Y, z], o, [o[0], foot, o[2]], n);
  }
}
