// The car park beside the tram loop at Sahlgrenska, with the hospital's helipad on its roof. Written: since about 2020 its fronts are an open screen of
// rust-red weathering steel with some bright steel, and a stair hangs outside (the city's parking company, docs/reference/sahlgrenska.md). Measured on
// the city's base map: the edge of the roof and the helipad's deck. Read off its photo of 2025: the deck, what is painted on it, the bays. Guessed: how
// the bars of the screen are spaced, the number of floors, the way in, the stair.
// Its own frame: x to the east-north-east, z to the south-south-east along the house, from its north-eastern corner; y = 0 at 40 m above the sea.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect } from './facade.js';
import { onWall, rod } from './on-wall.js';
import { car } from './kville-car-park.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const RUST = ['#8f6243', '#7f563b', '#9a6c4b', '#87593b'].map(flat), BRIGHT = flat('#b9bec0'), CONCRETE = paint('#a3a29c', 'concrete'), VOID = flat('#292a29'), CEIL = flat('#5b5a55'), LAMP = paint('#e2dfd1', 'paneLit');
const BAYS = paint('#a59f90', 'roofing'), WHITE = flat('#e4e5e1'), DECK = flat('#c3cac6'), UNDER = flat('#7b8387'), STEEL = flat('#868e92'), NET = flat('#69747a'), YELLOW = flat('#cdb544'), RED = flat('#a8322b'), HUT = flat('#59646b');

const W = 33.6, L = 69.1, RING = rect(-W, 0, 0, L);
const TOP = 13.1, ROOF = 12.2, PAD = 15.5, FLOORS = [0.1, 3.1, 6.1, 9.1]; // edge of the roof, its floor, the deck of the helipad, the floors below
const IN = 6; // m one sees in between the bars
const RIM = [[-15.2, -0.2], [-31.6, 6.6], [-39.6, 24.4], [-37.2, 38.3], [-26.2, 47.8], [-13.6, 47.4], [-4.8, 40], [-2.2, 26.5], [-5.2, 9.6]]; // the deck, overhanging the western front
const MIDDLE = [-20, 26.1];

function side(p, f, e, i) {
  const w = onWall(f, e, 0, 2020 + i), len = w.len, foot = Math.min(-0.3, p.ground(...e.a), p.ground(...e.b)) - 0.8;
  w.quad(CONCRETE, 0, len, foot, FLOORS[0]);
  FLOORS.forEach((y, k) => {
    const hi = (FLOORS[k + 1] ?? ROOF) - 0.35;
    w.quad(VOID, 0, len, y, hi, -IN); w.ledge(CEIL, 0, len, hi, -IN, 0, DOWN); w.ledge(BAYS, 0, len, y, -IN, 0);
    w.quad(CONCRETE, 0, len, hi, hi + 0.35, -0.02);
    for (let t = 4; t < len; t += 8) w.quad(LAMP, t - 0.7, t + 0.7, hi - 0.1, hi - 0.03, -3);
    for (let t = 2.4; t < len - 2; t += 2.5) if (hash01(t * 3.7 + k * 17 + i * 41) < 0.55) car(f.fine, (u, h, v) => w.P(t + u, y + h, -3 - v), t * 5 + k + i * 9);
  });
  // The screen: upright bars before every floor, closer and further apart, one in nine of bright steel.
  for (let t = 0.2, n = 0; t < len - 0.3; n++) {
    const h = hash01(n * 1.37 + i * 53), wide = 0.22 + 0.2 * h, low = i === 0 && t < 8 ? 3.2 : 0.35; // the way in is at the western end of the northern front
    w.box(hash01(n * 2.9 + i) < 0.11 ? BRIGHT : RUST[n % RUST.length], t, t + wide, low, TOP - (hash01(n * 4.1) < 0.3 ? 0.5 : 0), 0.32, 0.5);
    t += wide + 0.28 + 0.35 * hash01(n * 7.3 + i * 11);
  }
  for (const y of [...FLOORS.slice(1), ROOF]) w.box(RUST[1], 0, len, y - 0.3, y - 0.12, 0.05, 0.34);
  w.box(CONCRETE, 0, len, ROOF, ROOF + 0.9, -0.25, 0);
  f.quad(CONCRETE, w.P(0, ROOF, -0.25), w.P(len, ROOF, -0.25), w.P(len, ROOF + 0.9, -0.25), w.P(0, ROOF + 0.9, -0.25), [-e.n[0], 0, -e.n[1]]);
}

/** Flights zigzagging up the northern front, with a rail. */
function stair(p, f) {
  const x0 = -24, x1 = -13, out = -2.3, levels = [...FLOORS, ROOF];
  levels.slice(1).forEach((y1, k) => {
    const y0 = levels[k], [a, b] = k % 2 ? [x1, x0] : [x0, x1], n = 14;
    for (let s = 0; s < n; s++) { const t0 = a + ((b - a) * s) / n, t1 = a + ((b - a) * (s + 1)) / n, y = y0 + ((y1 - y0) * (s + 1)) / n; f.fine.quad(STEEL, [t0, y, out], [t1, y, out], [t1, y, -0.6], [t0, y, -0.6], UP); }
    for (const z of [out, -0.6]) { f.quad(RUST[k % 4], [a, y0 - 0.2, z], [b, y1 - 0.2, z], [b, y1 + 0.1, z], [a, y0 + 0.1, z], [0, 0, -1]); rod(f.fine, [a, y0 + 1.1, z], [b, y1 + 1.1, z], 0.03, STEEL); }
    p.block(b - 0.8, b + 0.8, y1 - 0.12, y1, out, 0, STEEL);
  });
  for (const x of [x0 - 0.8, x1 + 0.8]) p.block(x - 0.09, x + 0.09, p.ground(x, out) - 0.4, ROOF + 1.1, out - 0.09, out + 0.09, RUST[1]);
}

function helipad(p, f) {
  const under = PAD - 0.7;
  p.prism(RIM, under, PAD, UNDER, DECK);
  f.quad(UNDER, [-39, under - 0.01, 10], [-3, under - 0.01, 10], [-3, under - 0.01, 40], [-39, under - 0.01, 40], DOWN);
  const net = p.grow(RIM, 1.6), rim = edges(RIM);
  rim.forEach(({ a, b }, i) => { // the safety net round it, on brackets
    const c = net[(i + 1) % net.length], d = net[i];
    for (const [dir, o] of [[UP, 0], [DOWN, -0.03]]) f.quad(NET, [a[0], PAD - 0.25 + o, a[1]], [b[0], PAD - 0.25 + o, b[1]], [c[0], PAD - 0.1 + o, c[1]], [d[0], PAD - 0.1 + o, d[1]], dir);
  });
  for (const [x, z] of [[-31, 7], [-31, 21], [-31, 35], [-20, 3], [-20, 45], [-7, 10], [-4.5, 25], [-7, 39]]) { // struts, leaning outwards
    p.limb([x, ROOF, z], [x, under, z], 0.2, 0.2, STEEL, 6);
    p.limb([x, ROOF, z], [x + (x + 20) * 0.22, under, z + (z - 24) * 0.12], 0.13, 0.13, STEEL, 5);
  }
  const y = PAD + 0.012, [cx, cz] = MIDDLE;
  const hoop = (r0, r1, hex, at = y, n = 48) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, b = ((i + 1) / n) * 2 * Math.PI, P = (q, r) => [cx + Math.cos(q) * r, at, cz + Math.sin(q) * r]; f.quad(hex, P(a, r0), P(b, r0), P(b, r1), P(a, r1), UP); } };
  const box = (x0, x1, z0, z1, hex, at) => f.quad(hex, [cx + x0, at, cz + z0], [cx + x1, at, cz + z0], [cx + x1, at, cz + z1], [cx + x0, at, cz + z1], UP);
  hoop(13.5, 13.9, WHITE); hoop(0, 5.4, flat('#9ea6a3')); hoop(5.4, 6, YELLOW);
  box(-4.6, 4.6, -1.55, 1.55, WHITE, y + 0.01); box(-1.55, 1.55, -4.6, 4.6, WHITE, y + 0.012);
  for (const s of [-1, 1]) box(s * 0.8 - 0.2, s * 0.8 + 0.2, -1.3, 1.3, RED, y + 0.025);
  box(-0.8, 0.8, -0.2, 0.2, RED, y + 0.024);
}

function carPark(p, f) {
  edges(RING).forEach((e, i) => side(p, f, e, i));
  p.prism(p.grow(RING, -0.24), ROOF - 0.3, ROOF, CEIL, BAYS);
  // The open part of the roof: stair houses in two corners, and bays, a third of them taken.
  p.block(-32.5, -26.5, ROOF, ROOF + 2.9, 49, 66, HUT); p.block(-4.6, -0.5, ROOF, ROOF + 3.4, 62.6, 68.6, BRIGHT);
  const y = ROOF + 0.015;
  for (const [z, x0, x1] of [[53, -24, -2], [65.6, -24, -6]]) for (let x = x0, k = 0; x <= x1; x += 2.5, k++) {
    f.fine.quad(WHITE, [x - 0.05, y, z - 2.4], [x + 0.05, y, z - 2.4], [x + 0.05, y, z + 2.4], [x - 0.05, y, z + 2.4], UP);
    if (x + 2.5 <= x1 && hash01(z * 3 + k) < 0.35) car(f, (u, h, v) => [x + 1.25 + u, y + h, z + v], z + k * 7);
  }
  stair(p, f); helipad(p, f);
}

export default [
  { name: 'Car park with the helipad, Sahlgrenska', at: [-600, 2640], origin: [-596.3, 2595.8], heading: 21.84, door: [0.5, 0.5], sea: 40, gates: false, fine: true, build: carPark },
];
