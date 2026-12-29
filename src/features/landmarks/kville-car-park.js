// The city's car park at Vågmästareplatsen: two decks and the roof, 6.5 m high. The south front follows the architect's drawing in a study of
// solar cells for car parks (2018): 55.5 m in bays of 4.6 m, brick ends with the ways in, sheet metal between slim posts in the middle, a band
// of brick along the top and a spiral stair of steel. The other sides are the same thing without gates; the colour of the brick is a guess.
// Its own frame: x east along the south front, z south, y = 0 at the pavement there.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect } from './facade.js';
import { LOUVRE, onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const BRICK = paint('#83695f', 'brick'), CONCRETE = paint('#a9a8a2', 'concrete'), SHEET = flat('#9aa3a4'), RIB = flat('#858e8f'), POST = flat('#c0c2be'), COPING = flat('#6d7271'), RAIL = flat('#7e8485'), ASPHALT = paint('#6f6e6a', 'roofing');
const CEIL = flat('#5b5a55'), VOID = flat('#292a29'), GLASS = flat('#2b3338'), TYRE = flat('#1f2021'), LAMP = paint('#e2dfd1', 'paneLit'), WHITE = flat('#dcdad2'), STEEL = flat('#8b9293'), TINTS = ['#6d7478', '#7f2f2a', '#c4c6c5', '#2d3b52', '#3a3d3e', '#7b7f80'].map(flat);

const RING = [[0, 0], [55.5, 0], [55.77, -34.5], [52.06, -51.76], [-1.36, -52.1]];
const DECK = 2.65, ROOF = 5.35, TOP = 6.5, DOOR = 2.55, IN = 5.4; // upper deck, parking roof, top of the brick, height of the ways in, how far one sees in
const STAIR = [37.05, -0.55, 1.5];
/** Per side: closed brick from both ends, bay width, ways in [from, to, shut], and where the stair stands. */
const SIDES = [
  { a: 11.3, b: 43.15, bays: [11.3, 15.9, 20.5, 25.1, 29.7, 34.3, 38.8, 43.15], ways: [[0.6, 6.25, false], [49.25, 54.9, true]], gap: [35.55, 38.55] },
  { a: 6.2, b: 28.3 }, { a: 17.7, b: 17.7 }, { a: 9.2, b: 44.2 }, { a: 6.2, b: 45.9 },
];

/** Low car body as three lumps, seen past a parapet or from the air. P(u, y, v): u across, v along it. */
export function car(f, P, seed) {
  const hex = TINTS[Math.floor(hash01(seed * 5.1) * TINTS.length)], van = hash01(seed * 2.3) < 0.2, h = van ? 1.75 : 1.42;
  const lump = (w0, a0, b0, w1, a1, b1, y0, y1, side, top) => {
    const L = [[-w0, a0], [w0, a0], [w0, b0], [-w0, b0]], H = [[-w1, a1], [w1, a1], [w1, b1], [-w1, b1]], O = P(0, 0, 0);
    L.forEach((v, i) => { const j = (i + 1) % 4, m = P((v[0] + L[j][0]) / 2, 0, (v[1] + L[j][1]) / 2 - (a0 + b0) / 2).map((q, k) => q - O[k]); f.quad(side, P(v[0], y0, v[1]), P(L[j][0], y0, L[j][1]), P(H[j][0], y1, H[j][1]), P(H[i][0], y1, H[i][1]), m); });
    f.quad(top, ...H.map((v) => P(v[0], y1, v[1])), UP);
  };
  lump(0.88, -2.15, 2.15, 0.86, -2.12, 2.12, 0.2, 0.88, hex, hex); lump(0.8, van ? -2 : -1.7, 1.15, 0.66, van ? -1.85 : -1.1, 0.35, 0.88, h, GLASS, hex); lump(0.8, -1.75, 1.75, 0.8, -1.75, 1.75, 0.01, 0.21, TYRE, TYRE);
}

function side(p, f, e, i) {
  const { a, b, bays = null, ways = [], gap = null } = SIDES[i], w = onWall(f, e, 0, 1401 + i), L = w.len;
  const foot = Math.min(-0.3, p.ground(...e.a), p.ground(...e.b)) - 0.6;
  // Closed ends, with the ways in
  for (const [s0, s1] of a < b ? [[0, a], [b, L]] : [[0, L]]) {
    let t = s0;
    for (const [g0, g1, shut] of ways.filter((g) => g[0] >= s0 && g[1] <= s1)) {
      w.quad(BRICK, t, g0, foot, TOP); w.quad(BRICK, g0, g1, DOOR, TOP); w.ledge(COPING, g0, g1, DOOR, -0.4, 0, DOWN);
      for (const [q, s] of [[g0, 1], [g1, -1]]) f.quad(BRICK, w.P(q, foot, 0), w.P(q, foot, -0.4), w.P(q, DOOR, -0.4), w.P(q, DOOR, 0), w.P(s, 0, 0).map((k, j) => k - w.P(0, 0, 0)[j]));
      if (shut) { w.quad(SHEET, g0, g1, foot, DOOR, -0.35); for (let y = 0.3; y < DOOR; y += 0.32) w.quad(LOUVRE, g0, g1, y, y + 0.035, -0.33); } else {
        w.quad(VOID, g0, g1, foot, DOOR, -7); w.ledge(ASPHALT, g0, g1, 0.03, -7, 0); w.quad(LAMP, g0 + 1.2, g1 - 1.2, DOOR - 0.12, DOOR - 0.05, -3);
        for (const q of [g0, g1]) f.quad(CONCRETE, w.P(q, foot, -7), w.P(q, foot, -0.4), w.P(q, DOOR, -0.4), w.P(q, DOOR, -7), w.P(q === g0 ? 1 : -1, 0, 0).map((k, j) => k - w.P(0, 0, 0)[j]));
        w.box(CONCRETE, (g0 + g1) / 2 - 0.12, (g0 + g1) / 2 + 0.12, 0, 1.05, -1.5, -1.2); w.box(TINTS[1], g0 + 0.2, (g0 + g1) / 2, 0.92, 1, -1.38, -1.33); // ticket post and bar
      }
      w.box(COPING, g0, g1, DOOR, DOOR + 0.14, 0, 0.04); t = g1;
    }
    w.quad(BRICK, t, s1, foot, TOP);
  }
  // The open middle: concrete foot, a rail, sheet metal, posts, and what one sees behind them
  if (a < b) {
    const at = bays ?? Array.from({ length: Math.round((b - a) / 4.6) + 1 }, (_, k, n = Math.round((b - a) / 4.6)) => a + ((b - a) * k) / n);
    const runs = gap ? [[a, gap[0]], [gap[1], b]] : [[a, b]];
    w.box(CONCRETE, a, b, foot, 0.45, -0.2, 0.02);
    w.quad(BRICK, a, b, ROOF - 0.05, TOP); w.ledge(BRICK, a, b, ROOF - 0.05, -0.3, 0, DOWN);
    for (const [r0, r1] of runs) {
      w.box(SHEET, r0, r1, DECK - 0.12, DECK + 1.15, -0.12, 0.03); for (let t = r0 + 0.15; t < r1; t += 0.3) w.quad(RIB, t, t + 0.11, DECK - 0.1, DECK + 1.13, 0.05);
      w.box(RAIL, r0, r1, 1.12, 1.26, -0.1, -0.02);
    }
    for (const t of at) w.box(POST, t - 0.13, t + 0.13, 0.45, ROOF - 0.05, -0.32, 0.01);
    for (const [y, hi] of [[0.03, DECK - 0.12], [DECK, ROOF - 0.05]]) {
      w.quad(VOID, a, b, y - 0.03, hi, -IN); w.ledge(CEIL, a, b, hi, -IN, 0, DOWN); w.ledge(ASPHALT, a, b, y, -IN, -0.1);
      for (const [q, s] of [[a, 1], [b, -1]]) f.quad(BRICK, w.P(q, y, 0), w.P(q, y, -IN), w.P(q, hi, -IN), w.P(q, hi, 0), w.P(s, 0, 0).map((k, j) => k - w.P(0, 0, 0)[j]));
    }
    at.slice(1).forEach((t1, k) => { const t0 = at[k]; for (const y of [0.03, DECK]) {
      w.quad(LAMP, (t0 + t1) / 2 - 0.6, (t0 + t1) / 2 + 0.6, y + 2.3, y + 2.36, -2.8);
      for (const o of [-1.12, 1.12]) { const s = k * 13 + i * 29 + y * 7 + o; if (hash01(s) < 0.62) car(f, (u, h, v) => w.P((t0 + t1) / 2 + o + u, y + h, -2.7 - v), s); }
    } });
  }
  w.box(COPING, 0, L, TOP, TOP + 0.07, -0.32, 0.04);
  f.quad(CONCRETE, w.P(0, ROOF, -0.3), w.P(L, ROOF, -0.3), w.P(L, TOP, -0.3), w.P(0, TOP, -0.3), [-e.n[0], 0, -e.n[1]]);
  if (i) f.drain(e, a < b ? a - 0.4 : L / 2, 0, TOP - 0.3, { out: 0.08, hex: RAIL });
}

/** Spiral stair: a pole, treads and a rail of upright bars, from the pavement to the roof. */
function stair(p, f, [x, z, r]) {
  const H = TOP + 1.35, n = 28, turn = 0.56, at = (q, d, y) => [x + Math.cos(q) * d, y, z + Math.sin(q) * d], F = f.fine;
  p.cyl(0.09, 0.09, H + 0.4, 8, STEEL, x, H / 2 - 0.2, z); p.cyl(r + 0.1, r + 0.1, 0.1, 18, CONCRETE, x, 0.02, z);
  for (let k = 0; k < n; k++) {
    const y = ((k + 1) * ROOF) / n, a = 1.9 + k * turn, b = a + turn * 1.08;
    for (const [d, o] of [[UP, 0], [DOWN, -0.04]]) f.quad(STEEL, at(a, 0.08, y + o), at(a, r, y + o), at(b, r, y + o), at(b, 0.08, y + o), d);
    F.quad(RAIL, at(a, 0.08, y - 0.04), at(a, r, y - 0.04), at(a, r, y), at(a, 0.08, y), [Math.sin(a), 0, -Math.cos(a)]);
    for (const q of [a, a + turn / 2]) rod(F, at(q, r, y), at(q, r, y + 1.02 + (q === a ? 0 : 0.1)), 0.013, RAIL);
    if (k + 1 < n) rod(F, at(a, r, y + 1.02), at(b, r, y + 1.02 + ROOF / n), 0.028, STEEL);
  }
  for (let k = 0; k < 10; k++) { const q = (k * Math.PI) / 5; rod(F, at(q, r + 0.06, 0), at(q, r + 0.06, H), 0.025, STEEL); rod(F, at(q, r + 0.06, H), at(q + Math.PI / 5, r + 0.06, H), 0.03, STEEL); }
}

function carPark(p, f) {
  edges(RING).forEach((e, i) => side(p, f, e, i));
  p.prism(p.grow(RING, -0.3), ROOF - 0.25, ROOF, CEIL, ASPHALT);
  const y = ROOF + 0.015;
  [-3, -14.4, -19.6, -31, -36.2, -47.6].forEach((z, r) => { // bays on the roof, lined in white, a third of them taken
    for (let x = 3.6, k = 0; x < 49; x += 2.5, k++) {
      if (r === 0 && Math.abs(x + 1.25 - STAIR[0]) < 3) continue;
      f.fine.quad(WHITE, [x - 0.05, y, z - 2.4], [x + 0.05, y, z - 2.4], [x + 0.05, y, z + 2.4], [x - 0.05, y, z + 2.4], UP);
      const s = r * 41 + k * 7 + 3, way = hash01(s * 1.7) < 0.5 ? 1 : -1; if (hash01(s) < 0.34) car(f, (u, h, v) => [x + 1.25 + u, y + h, z + v * way], s);
    }
  });
  for (const x of [12, 28, 44]) for (const z of [-17, -33.6]) { p.cyl(0.05, 0.07, 4, 8, POST, x, ROOF + 2, z); p.box(0.28, 0.1, 1.4, COPING, x, ROOF + 4, z); }
  stair(p, f, STAIR);
}

const [sx, sz, sr] = STAIR;
export default [
  { name: 'Car park, Vågmästareplatsen', at: [-1175, -1436], origin: [-1201.8, -1410.9], heading: -0.72, door: [28, 2], gates: false, fine: true, solids: [rect(sx - sr, sx + sr, 0, sz + sr)], build: carPark },
];
