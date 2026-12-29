// Park49, Parkgatan 49 (731,236), an office house of 2016: a low body of dark green glass behind white wavy sun screens, and out of it a tall
// one of pale glass whose pointed end hangs out over the low roof towards the north. Before (in gamla-ullevi.js) the whole house had the tall part's height.
// Outlines, heights and what lies on the roofs: the city's base map (CC0) and its aerial photo of 2025; the walls: the builder's photographs
// (looked at only, see docs/reference/park49.md). Guesses: the screens' waves metre by metre, the sides towards the north, the east stairs' steps.
// Local frame: x east, z south, y = 0 at the ground floor; the origin is the world's (730, 236).
import { paint } from '../../core/landmark-kit.js';
import { curtain, lid, rect } from './facade.js';
import { slidingDoors } from './glass-doors.js';
import { UP, DOWN, along, field, ledge, range } from './boards.js';
import { hash01 } from '../../core/geo.js';

const GREEN = paint('#2c4a47', 'pane'), GREEN_LIT = paint('#2d4b48', 'paneRoom'), BAR = paint('#1d2725', 0), COLUMN = paint('#4f7f6c', 0), PLINTH = paint('#6d6f6c', 'granite');
const SCREEN = paint('#e3e6e4', 0), MESH = paint('#aebab6', 0), FROST = paint('#c3cccb', 0), ICE = paint('#93a5a7', 'pane'), ICE_DARK = paint('#74878a', 'pane'), ICE_LIT = paint('#94a6a8', 'paneLit'), SEAM = paint('#98a5a5', 0), RIM = paint('#dfe3e2', 0);
const SEDUM = paint('#77663f', 'roofing'), DECK = paint('#9a948a', 'wood'), FELT = paint('#6a6d70', 'roofing'), PLANT = paint('#4d5458', 0), TUB = paint('#5d6164', 0), LEAF = paint('#5b6b3c', 0), DOOR = paint('#9da19f', 0), STEEL = paint('#a9afb1', 0);

const LOW = 19.6, TOP = 37.6, GROUND = 3.75, BAND = 1.8; // the roofs' edges, the ground floor's height, a band of the tall part: half a storey
const at = (x, z) => [x - 730, z - 236];
const side = (a, b, n) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, n, len }; };
const SLANT = [-26.3, -17.4].map((v) => v / Math.hypot(26.3, 17.4)); // out of the tall part's north-western wall

const [A, B, C, D, E, F] = [at(723.9, 239), at(723.9, 267.2), at(741.8, 267.2), at(741.3, 205), at(723.6, 205), at(723.6, 214.5)]; // round the low body
const [G, H] = [at(718.2, 222.7), at(718.2, 239)], TIP = at(735.7, 196.3), BACK = at(735.7, 239), CROSS = at(729.95, 205), INNER = at(735.7, 205); // the tall one
const GLASS = [side(A, B, [-1, 0]), side(B, C, [0, 1]), side(C, D, [1, 0]), side(D, E, [0, -1]), side(E, F, [-1, 0])];
const STARTS = GLASS.map((_, i) => GLASS.slice(0, i).reduce((s, e) => s + e.len, 0));

// The screens, from the lowest up: 14 levels round the low body. Where one is broken off: [from, to] in metres along the walls from the inner corner A.
const LEVELS = 14, SOUTH = STARTS[1], EAST = STARTS[2];
const GAPS = { 3: [[EAST + 27, EAST + 31]], 5: [[0, 12], [EAST + 8, EAST + 11.5]], 6: [[0, 9], [EAST + 9, EAST + 13.5]], 8: [[SOUTH - 2.6, SOUTH + 5.2]], 9: [[SOUTH - 4, SOUTH + 5], [EAST + 34, EAST + 38]], 10: [[SOUTH - 5.6, SOUTH + 3.4]], 11: [[SOUTH - 4.4, SOUTH + 1.7]] };
const reach = (s, k) => 0.32 + 0.42 * (1 + Math.sin((s * 2 * Math.PI) / 16.5 + k * 0.42 + 1.2 * Math.sin(k * 0.55))) * (0.75 + 0.25 * Math.sin(s / 9 + k));

/** Points along the low body's walls: [distance, x, z, nx, nz], three more round each corner. */
function path() {
  const out = [];
  GLASS.forEach((e, i) => {
    const n = Math.max(2, Math.round(e.len / 1.5));
    for (const j of range(n + 1)) { const t = j / n; out.push([STARTS[i] + e.len * t, e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t, ...e.n]); }
    const next = GLASS[i + 1];
    if (next) for (const t of [0.25, 0.5, 0.75]) { const x = e.n[0] * (1 - t) + next.n[0] * t, z = e.n[1] * (1 - t) + next.n[1] * t, l = Math.hypot(x, z); out.push([STARTS[i] + e.len, ...e.b, x / l, z / l]); }
  });
  return out;
}

function screens(f, q) {
  const line = path();
  for (const k of range(LEVELS)) {
    const y = GROUND + (k * (LOW - 0.2 - GROUND)) / (LEVELS - 1), y0 = y - 0.12, y1 = y + 0.15;
    const open = (s) => (GAPS[k] ?? []).some(([a, b]) => s > a && s < b);
    const point = ([s, x, z, nx, nz], h, near) => { const d = near ?? reach(s, k); return [x + nx * d, h, z + nz * d]; };
    for (let i = 1; i < line.length; i++) {
      const u = line[i - 1], v = line[i], n = [u[3] + v[3], 0, u[4] + v[4]];
      if (open((u[0] + v[0]) / 2)) continue;
      f.quad(SCREEN, point(u, y0), point(v, y0), point(v, y1), point(u, y1), n);
      q.quad(SCREEN, point(u, y0), point(v, y0), point(v, y1), point(u, y1), n.map((c) => -c));
      for (const [h, way] of [[y + 0.02, UP], [y, DOWN]]) q.quad(MESH, point(u, h, 0.02), point(v, h, 0.02), point(v, h), point(u, h), way);
      for (const [w, other, s] of [[u, line[i - 2], -1], [v, line[i + 1], 1]]) { // the end of a screen that is broken off
        if (other && !open((w[0] + other[0]) / 2)) continue;
        q.quad(SCREEN, point(w, y0, 0.02), point(w, y0), point(w, y1), point(w, y1, 0.02), [(v[1] - u[1]) * s, 0, (v[2] - u[2]) * s]);
      }
    }
  }
}

/** A wall of the tall part from y0 up: bands of frosted panels and bands of windows in turn, all in one plane. */
function pale(f, q, e, y0, seed) {
  const P = along(e), n = Math.max(1, Math.round(e.len / 1.47)), w = e.len / n, rows = Math.round((TOP - y0) / BAND);
  field(f, P, FROST, 0, e.len, y0, TOP);
  for (const k of range(rows)) {
    const y = TOP - (k + 1) * BAND;
    if (k % 2) for (const i of range(n)) { const luck = hash01(seed * 91 + k * 17 + i * 5.3); field(f, P, luck < 0.12 ? ICE_DARK : luck < 0.4 ? ICE_LIT : ICE, i * w, (i + 1) * w, Math.max(y, y0), y + BAND, 0.02); }
    field(q, P, SEAM, 0, e.len, y - 0.025, y + 0.025, 0.04);
  }
  for (const i of range(n + 1)) field(q, P, SEAM, Math.max(0, i * w - 0.025), Math.min(e.len, i * w + 0.025), y0, TOP, 0.04);
}

function build(p, f, drop) {
  const q = f.fine;
  // The low body: glass from the ground to the roof between thin dark bars.
  for (const [i, e] of GLASS.entries()) {
    const P = along(e);
    field(f, P, PLINTH, 0, e.len, -drop, 0.06);
    curtain(f, e, 0.06, GROUND, 3.7, 1.36, [GREEN, GREEN_LIT], BAR, { solid: 0, lit: 0.6, seed: 40 + i });
    curtain(f, e, GROUND, LOW, 3.96, 1.36, [GREEN, GREEN_LIT], BAR, { solid: 0, lit: 0.4, seed: i });
    q.grid(e, 0.06, GROUND, 2.72, 1, BAR, 0.05, 0.03); q.grid(e, GROUND, LOW, 1.36, 8, BAR, 0.055, 0.03);
    // The roof's edge.
    f.quad(RIM, P(0, LOW, 0), P(e.len, LOW, 0), P(e.len, LOW, -0.3), P(0, LOW, -0.3), UP);
    f.quad(RIM, P(0, LOW - 0.4, -0.3), P(e.len, LOW - 0.4, -0.3), P(e.len, LOW, -0.3), P(0, LOW, -0.3), P.n.map((v) => -v));
  }
  for (const t of [4.8, 8.9, 13]) field(q, along(GLASS[1]), COLUMN, t - 0.17, t + 0.17, 0.06, GROUND - 0.15, 0.02); // columns behind the glass
  const front = along(GLASS[1]);
  ledge(q, front, DOOR, 1.5, 2.75, 0.06, 2.55, 0.06); field(q, front, GREEN_LIT, 1.63, 2.62, 0.2, 2.42, 0.08);
  screens(f, q);

  // The tall one: to the ground in the west, above the low roof on the other sides.
  const ground = [side(F, G, SLANT), side(G, H, [-1, 0]), side(H, A, [0, 1])];
  ground.forEach((e, i) => {
    field(f, along(e), PLINTH, 0, e.len, -drop, 0.06);
    curtain(f, e, 0.06, GROUND, 3.7, 1.47, [ICE, ICE_LIT], FROST, { solid: 0.12, lit: 0.6, seed: 60 + i }); q.grid(e, 0.06, GROUND, 1.47, 1, SEAM, 0.06, 0.03);
  });
  pale(f, q, side(TIP, F, SLANT), LOW - 0.4, 1); pale(f, q, side(F, G, SLANT), GROUND, 2); pale(f, q, ground[1], GROUND, 3);
  pale(f, q, side(H, A, [0, 1]), GROUND, 4); pale(f, q, side(A, BACK, [0, 1]), LOW - 0.4, 5); pale(f, q, side(BACK, TIP, [1, 0]), LOW - 0.4, 6);
  f.tri(FROST, ...[CROSS, TIP, INNER].map(([x, z]) => [x, LOW - 0.4, z]), DOWN);
  slidingDoors(f, p, (H[0] + A[0]) / 2, A[1], 0, 1, { metal: STEEL, canopy: 0 });

  // Its roof: a white edge, sedum along it, felt, a dark sunk plant room and a white one.
  const ring = [TIP, G, H, BACK], inner = p.grow(ring, -0.35), mid = at(730, 226), y = TOP - 0.4;
  lid(f, ring, mid, y, SEDUM);
  ring.forEach((a, i) => {
    const j = (i + 1) % ring.length, b = ring[j], c = inner[j], d = inner[i], h = ([x, z], v) => [x, v, z];
    f.quad(RIM, h(a, TOP), h(b, TOP), h(c, TOP), h(d, TOP), UP); f.quad(RIM, h(d, y), h(c, y), h(c, TOP), h(d, TOP), [mid[0] - (c[0] + d[0]) / 2, 0, mid[1] - (c[1] + d[1]) / 2]);
  });
  const flat = (hex, x0, x1, z0, z1, h) => { const r = [at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1)]; lid(f, r, at((x0 + x1) / 2, (z0 + z1) / 2), h, hex); };
  const box = (hex, x0, x1, z0, z1, h0, h1, top = hex) => { f.walls([at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1)], h0, h1, hex); flat(top, x0, x1, z0, z1, h1); };
  f.quad(FELT, ...[[735.2, 197.8], [735.2, 226.5], [721.4, 226.5], [721.4, 220.8]].map((v) => { const [x, z] = at(...v); return [x, y + 0.03, z]; }), UP);
  box(PLANT, 730.8, 735.3, 215.4, 226, y, y + 2.6); box(RIM, 723.8, 730.2, 215.6, 225, y, y + 3);

  // The low roof: sedum round a terrace with tubs, and a white box with the way up.
  const r = LOW - 0.4;
  flat(SEDUM, 723.9, 741.7, 239, 267.2, r); flat(SEDUM, 735.7, 741.4, 205, 239, r);
  f.tri(SEDUM, ...[E, CROSS, F].map(([x, z]) => [x, r, z]), UP);
  flat(DECK, 727.5, 737.5, 239.05, 260.5, r + 0.05); flat(DECK, 737.5, 739.8, 225, 239.2, r + 0.05); flat(DECK, 737.5, 741.2, 244, 255.5, r + 0.05);
  box(RIM, 736.2, 740.2, 247, 252.8, r, r + 2.8);
  for (const [x, z, w, l] of [[729.3, 239.8, 3, 0.9], [735, 239.8, 2.4, 0.9], [731.5, 249.8, 6, 0.9], [729.5, 258.5, 3.2, 1.6], [734, 258.5, 3.2, 1.6], [735.6, 245, 1.6, 1.2]]) {
    const [a, b, c, d] = [x - w / 2, x + w / 2, z - l / 2, z + l / 2];
    box(TUB, a, b, c, d, r, r + 0.7); box(LEAF, a + 0.15, b - 0.15, c + 0.12, d - 0.12, r + 0.7, r + 1.3 + 0.4 * hash01(x));
  }

  // A door in the east wall, with a landing and steps down both ways: the ground lies lower there.
  const wall = along(GLASS[2]), z = -6.05;
  ledge(q, wall, DOOR, 36.4, 38, 0.06, 2.6, 0.08); field(q, wall, GREEN_LIT, 36.55, 37.85, 0.2, 2.45, 0.1);
  p.box(2.8, 0.06 + drop, 8.5, PLINTH, 12.9, (0.06 - drop) / 2, z);
  p.steps(12.4, z - 4.25, 0, -1, 1.7, 0.06, 0.31); p.steps(12.4, z + 4.25, 0, 1, 1.7, 0.06, 0.31);
  const rail = (a, b) => { for (const h of [0.55, 1]) p.limb([a[0], h, a[1]], [b[0], h, b[1]], 0.03, 0.03, STEEL, 5); };
  rail([14.2, z - 4.2], [14.2, z + 4.2]); for (const s of [-4.2, 4.2]) rail([13.3, z + s], [14.2, z + s]);
  for (const t of [-4.2, -2.1, 0, 2.1, 4.2]) p.limb([14.2, 0, z + t], [14.2, 1, z + t], 0.03, 0.03, STEEL, 5);

  // Tubs with shrubs where the two streets meet. The real middle one of three would stand on the map's footway.
  for (const [x, zz] of TUBS) p.box(1.7, 0.75 + drop, 1.3, TUB, x, (0.62 - drop) / 2, zz);
}
const TUBS = [[720, 266.9], [714.4, 267]].map(([x, z]) => at(x, z)), LANDING = rect(11.5, 14.3, -10.3, -1.8);

export default [{
  name: 'Park49', at: [730.75, 236.45], origin: [730, 236], heading: 0, sea: 3.25, gates: false, fine: true, open: true, unplanted: true, build,
  solids: [[A, B, C, D, E, F], [F, G, H, A], LANDING, ...TUBS.map(([x, z]) => rect(x - 0.85, x + 0.85, z - 0.65, z + 0.65))],
  hedges: TUBS.map(([x, z], i) => ({ x, z, rot: i, len: 0, kind: 'bush', luck: 0.3 + i * 0.2, h: 1.9, wide: 1.25 })),
}];
