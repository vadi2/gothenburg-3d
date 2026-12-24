// Världskulturmuseet at Korsvägen, 2004: a block of bare concrete whose street side hangs over the pavement, and behind it a hall of glass from
// the ground to the roof, open to the hill. You look through the panes at the wide oak stairs, the exhibition bridge and the library.
// Plans: the architects' published drawings, laid on the map's outline (landmarks/culture-museum-plan.js). Heights and colours are read off
// photographs, all used as reference only; what the drawings do not show inside is simplified. No name or posters of the museum's own.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { curtain, edges, lid, posts, rect } from './facade.js';
import { slidingDoors } from './glass-doors.js';
import { BODY, CORE, CULTURE_MUSEUM, FLOOR, HALL_PANES, LOW } from '../../landmarks/culture-museum-plan.js';

const RAW = paint('#a8a9a7', 'ochre'), RAW_DARK = paint('#919291', 'ochre'), JOINT = paint('#57554f', 0), SOFFIT = paint('#86878a', 'ochre'), MESH = paint('#3b3937', 0), MESH_BAR = paint('#52504d', 0), LAMP = paint('#cfc7ae', 'paneLit');
const SHEET = paint('#5a5f64', 0), SHEET_LOW = paint('#4a4f53', 0), STEEL = paint('#4f6165', 0), WHITE = paint('#aab6b6', 0), RAIL = paint('#8d9293', 0), DARK = paint('#25292c', 0), ALU = paint('#7c8385', 0);
const GLASS = [paint('#34454d', 'pane'), paint('#3b4d55', 'paneRoom')], SHOP = [paint('#2a3337', 'pane'), paint('#303a3e', 'paneLit')], LEAF = paint('#b3b5b1', 0), BLIND = paint('#a7b3ad', 'pane');
const OAK = paint('#8a6a48', 'wood'), OAK_STEP = paint('#75583b', 'wood'), GLOW = paint('#d08a4a', 'paneLit'), SHELF = paint('#8b4a2c', 'paneLit'), CUBE = ['#a8504e', '#8f9a96', '#c9c4b8', '#8a5a6c'].map((h) => paint(h, 0));
const FELT = paint('#6b6d6b', 0), DECKING = paint('#7b6a57', 'wood'), SLAT = paint('#2f2a27', 0), PAVING = paint('#a19c93', 'step'), PLANT = paint('#3a3d40', 0);

const { x0, x1, z0, z1, y: TOP } = BODY, DOWN = -1.6; // walls go down below the street
const BEAM = 3.2, JOINTS = [8.9, 15.7, 18.7, 20.6], BACK = x0 + 5.1; // the street wall starts at BEAM; the shop window stands back
const TERRACE = [[4.5, -48.6], [19, -48.6], [19, LOW.z0], [4.5, LOW.z0]], STORE = [[2.5, 52.5], [-4.8, 51.9], [-3.7, 37.5], [3.7, 38.1]];

const { x, z, heading, door } = CULTURE_MUSEUM;
export default [
  { name: 'Världskulturmuseet', at: [x, z], origin: [x, z], heading, door, fine: true, open: true, deck: { ring: TERRACE, y: FLOOR }, build: museum,
    solids: [rect(BACK, x1, z0, z1), rect(x1, LOW.x1, z0, LOW.z1), rect(4.5, LOW.x1, LOW.z0, z0), rect(4.5, 4.8, -48.6, LOW.z0), rect(4.5, 16, -48.6, -48.3)] },
  { name: 'Världskulturmuseet, deliveries', at: [1375.9, 1434.7], origin: [x, z], heading, door: [-5, 44], build: store },
];

function museum(p, f, drop, ground) {
  const g = f.fine; // bars and rails cast no shadow
  const both = (k, hex, a, b, c, d, n) => { k.quad(hex, a, b, c, d, n); k.quad(hex, a, b, c, d, n.map((v) => -v)); };
  /** Upright strip on the wall line from a to b, `d` metres out along n. */
  const face = (hex, a, b, n, y0, y1, d = 0, k = f) => k.quad(hex, [a[0] + n[0] * d, y0, a[1] + n[1] * d], [b[0] + n[0] * d, y0, b[1] + n[1] * d], [b[0] + n[0] * d, y1, b[1] + n[1] * d], [a[0] + n[0] * d, y1, a[1] + n[1] * d], [n[0], 0, n[1]]);
  const level = (hex, r, y, up = 1, k = f) => k.quad(hex, ...r.map(([a, b]) => [a, y, b]), [0, up, 0]);
  const S = [0, 1], N = [0, -1], W = [-1, 0], E = [1, 0];

  // ---- the concrete block: smooth pours with open joints, two strips of office windows under the roof
  const concrete = (a, b, n, y0, y1, strips, uprights) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t) => [a[0] + ((b[0] - a[0]) * t) / len, a[1] + ((b[1] - a[1]) * t) / len];
    let y = y0;
    for (const [s0, s1, end] of strips) {
      face(RAW, a, b, n, y, s0);
      const A = at(0), B = at(end), e = { a: [A[0] - n[0] * 0.25, A[1] - n[1] * 0.25], b: [B[0] - n[0] * 0.25, B[1] - n[1] * 0.25], len: end, n };
      if (end < len) face(RAW, B, b, n, s0, s1);
      curtain(f, e, s0, s1, s1 - s0, 1.25, GLASS, DARK, { solid: 0, lit: 0.6, seed: s0 });
      posts(g, e, s0, s1, 1.25, 0.06, 0.08, ALU);
      f.quad(RAW_DARK, [A[0], s0, A[1]], [B[0], s0, B[1]], [e.b[0], s0, e.b[1]], [e.a[0], s0, e.a[1]], [0, 1, 0]); f.quad(RAW_DARK, [A[0], s1, A[1]], [B[0], s1, B[1]], [e.b[0], s1, e.b[1]], [e.a[0], s1, e.a[1]], [0, -1, 0]);
      f.quad(RAW_DARK, [B[0], s0, B[1]], [B[0], s1, B[1]], [e.b[0], s1, e.b[1]], [e.b[0], s0, e.b[1]], [a[0] - b[0], 0, a[1] - b[1]]);
      y = s1;
    }
    face(RAW, a, b, n, y, y1);
    for (const j of JOINTS) if (j > y0 && !strips.some(([s0, s1]) => j > s0 - 0.05 && j < s1 + 0.05)) face(JOINT, a, b, n, j - 0.035, j + 0.035, 0.012, g);
    for (const [t, j0, j1] of uprights) { const q = at(t), r = at(t + 0.03); face(JOINT, q, r, n, j0, j1, 0.012, g); }
  };
  const OFFICES = (len) => [[16.2, 18.4, len], [20.8, 22.5, len]];
  concrete([x0, z0], [x0, z1], W, BEAM, TOP, OFFICES(z1 - z0), [[14, BEAM, 8.9], [29, BEAM, 8.9], [9, 8.9, 15.7], [23, 8.9, 15.7], [34, 8.9, 15.7]]);
  concrete([x0, z0], [CORE, z0], N, BEAM, TOP, [[16.2, 18.8, 21], [20.8, 22.6, 24]], [[13, 8.9, 15.7]]);
  concrete([x0, z1], [CORE, z1], S, BEAM, TOP, [[16.2, 18.4, 20.4], [20.8, 22.5, 21.6]], [[13.5, BEAM, 8.9], [21.7, 18.7, TOP]]);
  // Ground floor: the shop window along the pavement, stair towers at both ends.
  face(RAW, [-20.8, z1], [CORE, z1], S, DOWN, BEAM); face(RAW, [BACK, z0], [-13, z0], N, DOWN, BEAM); face(JOINT, [-20.8, z1], [CORE, z1], S, BEAM - 0.035, BEAM + 0.035, 0.012, g);
  face(RAW_DARK, [-20.8, z1], [-20.8, z1 - 3], W, DOWN, BEAM);
  const shop = { a: [BACK, z0], b: [BACK, z1 - 3], len: z1 - 3 - z0, n: W }, corner = { a: [BACK, z1 - 3], b: [-20.8, z1 - 3], len: 4, n: S };
  for (const e of [shop, corner]) {
    curtain(f, e, DOWN, BEAM + 0.25, 6, 3.3, SHOP, DARK, { solid: 0, lit: 0.95 }); posts(g, e, DOWN, BEAM, 3.3, 0.05, 0.06, DARK);
    face(DARK, e.a, e.b, e.n, 2.75, BEAM + 0.25, 0.02);
  }
  // Under the overhang: dark mesh with round lamps, paving down to the kerb.
  level(MESH, rect(x0 + 0.6, BACK, z0, z1), BEAM + 0.25, -1); level(MESH, rect(BACK, -20.8, z1 - 3, z1), BEAM + 0.25, -1); level(SOFFIT, rect(x0, x0 + 0.6, z0, z1), BEAM, -1);
  f.quad(SOFFIT, [x0 + 0.6, BEAM, z0], [x0 + 0.6, BEAM, z1], [x0 + 0.6, BEAM + 0.25, z1], [x0 + 0.6, BEAM + 0.25, z0], [1, 0, 0]);
  for (const [zz, n] of [[z0, N], [z1, S]]) face(RAW, [x0, zz], [zz === z1 ? -20.8 : BACK, zz], n, BEAM, BEAM + 0.3);
  for (let v = z0 + 1.4; v < z1; v += 1.45) level(MESH_BAR, rect(x0 + 0.6, BACK, v, v + 0.05), BEAM + 0.235, -1, g);
  for (const u of [x0 + 2, x0 + 3.5]) level(MESH_BAR, rect(u, u + 0.05, z0, z1), BEAM + 0.23, -1, g);
  for (let v = z0 + 2.2; v < z1; v += 4.35) { const c = Array.from({ length: 8 }, (_, i) => [x0 + 2.7 + 0.16 * Math.cos((i * Math.PI) / 4), v + 0.16 * Math.sin((i * Math.PI) / 4)]); for (let i = 1; i < 7; i++) f.tri(LAMP, ...[c[0], c[i], c[i + 1]].map(([a, b]) => [a, BEAM + 0.22, b]), [0, -1, 0]); }
  const pave = (u0, u1, v0, v1) => { const n = Math.ceil((v1 - v0) / 3), Y = (a, b) => [a, ground(a, b) + 0.03, b]; for (let i = 0; i < n; i++) { const a = v0 + ((v1 - v0) * i) / n, b = v0 + ((v1 - v0) * (i + 1)) / n; f.quad(PAVING, Y(u0, a), Y(u1, a), Y(u1, b), Y(u0, b), [0, 1, 0]); } p.bare([u0, v0], [u1, v0], [u1, v1], [u0, v1]); };
  pave(x0, BACK, z0, z1); pave(BACK, -20.8, z1 - 3, z1); pave(LOW.x0, 4.5, LOW.z0, z0);
  // The dark glass box on the street wall.
  for (const e of edges(rect(x0 - 2.4, x0, -8.9, -4.9))) if (e.n[0] < 0.5) { face(GLASS[1], e.a, e.b, e.n, 4.7, 8.2); face(DARK, e.a, e.b, e.n, 4.4, 4.7); face(DARK, e.a, e.b, e.n, 8.2, 8.5); posts(g, e, 4.4, 8.5, 2, 0.06, 0.05, DARK); }
  level(DARK, rect(x0 - 2.4, x0, -8.9, -4.9), 4.4, -1); level(DARK, rect(x0 - 2.4, x0, -8.9, -4.9), 8.5);
  // Doors of pale sheet in the south wall.
  for (const [u, w] of [[-19, 1.5], [-5.4, 1.4]]) { f.block(u, z1, ...S, w + 0.16, ground(u, z1 + 0.3) - 0.3, 2.05, 0.03, RAW_DARK); face(LEAF, [u - w / 2, z1], [u + w / 2, z1], S, ground(u, z1 + 0.3), 1.95, 0.045); face(JOINT, [u - 0.012, z1], [u + 0.012, z1], S, ground(u, z1 + 0.3), 1.95, 0.05, g); g.block(u + 0.12, z1 + 0.045, ...S, 0.14, 0.62, 0.66, 0.06, DARK); }

  // ---- the box that hangs out of the south wall, with one deep window and a terrace on top
  const B = { x0, x1: -9.3, z: z1 + 6.3, y0: 8.9, y1: 15.7 }, O = { x0: x0 + 1.1, x1: -10.4, y0: 10.25, y1: 14.6 }, IN = B.z - 1.1;
  const P = (u, y, d = B.z) => [u, y, d];
  for (const [a, b, c, d] of [[B.x0, B.x1, B.y0, O.y0], [B.x0, B.x1, O.y1, B.y1], [B.x0, O.x0, O.y0, O.y1], [O.x1, B.x1, O.y0, O.y1]]) f.quad(RAW, P(a, c), P(b, c), P(b, d), P(a, d), [0, 0, 1]);
  f.quad(SOFFIT, P(O.x0, O.y1), P(O.x1, O.y1), P(O.x1, O.y1, IN), P(O.x0, O.y1, IN), [0, -1, 0]); f.quad(RAW, P(O.x0, O.y0), P(O.x1, O.y0), P(O.x1, O.y0, IN), P(O.x0, O.y0, IN), [0, 1, 0]);
  for (const [u, n] of [[O.x0, 1], [O.x1, -1]]) f.quad(RAW_DARK, P(u, O.y0), P(u, O.y1), P(u, O.y1, IN), P(u, O.y0, IN), [n, 0, 0]);
  for (let i = 0; i < 14; i++) { const w = (O.x1 - O.x0) / 14, u = O.x0 + w * i; face([1, 2, 8, 11].includes(i) ? BLIND : GLASS[1], [u, IN], [u + w, IN], S, O.y0, O.y1); g.block(u, IN, ...S, 0.07, O.y0, O.y1, 0.1, DARK); }
  face(RAW, [B.x0, z1], [B.x0, B.z], W, B.y0, B.y1); face(RAW, [B.x1, z1], [B.x1, B.z], E, B.y0, B.y1);
  level(SOFFIT, rect(B.x0, B.x1, z1, B.z), B.y0, -1); level(DECKING, rect(B.x0, B.x1, z1, B.z), B.y1 + 0.02);
  const rail = (a, b, y0, h = 1.05, bars = 5, hex = RAIL) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], N3 = [n[0], 0, n[1]], m = Math.max(1, Math.round(len / 1.6));
    for (let i = 1; i <= bars; i++) { const y = y0 + (h * i) / bars, t = i === bars ? 0.03 : 0.013; both(g, hex, [a[0], y - t, a[1]], [b[0], y - t, b[1]], [b[0], y + t, b[1]], [a[0], y + t, a[1]], N3); }
    for (let i = 0; i <= m; i++) { const u = a[0] + ((b[0] - a[0]) * i) / m, v = a[1] + ((b[1] - a[1]) * i) / m; g.block(u, v, ...n, 0.05, y0, y0 + h, 0.03, hex); }
  };
  rail([B.x0 + 0.1, z1], [B.x0 + 0.1, B.z - 0.1], B.y1); rail([B.x0 + 0.1, B.z - 0.1], [B.x1 - 0.1, B.z - 0.1], B.y1); rail([B.x1 - 0.1, B.z - 0.1], [B.x1 - 0.1, z1], B.y1);

  // ---- roof: felt behind a low edge, the sunk yard and terrace, and the dark library laid across block and hall
  const west = rect(x0, CORE, z0, z1), LIB = rect(-25, 6.3, -13, 1.2);
  level(FELT, west, TOP - 0.25); f.walls(rect(x0 + 0.3, CORE - 0.3, z0 + 0.3, z1 - 0.3), TOP - 0.25, TOP, RAW_DARK, true);
  for (const r of [rect(x0, CORE, z0, z0 + 0.3), rect(x0, CORE, z1 - 0.3, z1), rect(x0, x0 + 0.3, z0, z1), rect(CORE - 0.3, CORE, z0, z1)]) level(RAW_DARK, r, TOP);
  for (const [r, hex] of [[rect(-22.4, -8.5, 9.3, 21), DECKING], [rect(-10.7, -2.6, 1.6, 9), DARK]]) { f.walls(r, TOP - 0.25, TOP + 0.15, RAW_DARK); level(hex, r, TOP + 0.02); }
  f.walls(LIB, TOP - 0.5, TOP + 1, PLANT); level(FELT, LIB, TOP + 1); level(PLANT, LIB, TOP - 0.5, -1);
  for (let y = TOP + 0.1; y < TOP + 1; y += 0.22) for (const e of edges(LIB)) face(SLAT, e.a, e.b, e.n, y, y + 0.05, 0.02, g);

  // ---- the hall of glass: thin steel, white beams under the roof, and inside it what the drawings show
  const lattice = ([ax, az, bx, bz, y0, y1]) => {
    const len = Math.hypot(bx - ax, bz - az), n = [-(bz - az) / len, (bx - ax) / len], m = Math.round(len / 4.15), at = (t) => [ax + ((bx - ax) * t) / len, az + ((bz - az) * t) / len], N3 = [n[0], 0, n[1]];
    const bar = (t0, t1, a, b, hex = STEEL, d = 0.03) => { const A = at(t0), D = at(t1); both(g, hex, [A[0] + n[0] * d, a, A[1] + n[1] * d], [D[0] + n[0] * d, a, D[1] + n[1] * d], [D[0] + n[0] * d, b, D[1] + n[1] * d], [A[0] + n[0] * d, b, A[1] + n[1] * d], N3); };
    for (let i = 0; i <= m; i++) { const t = Math.min(len - 0.06, Math.max(0.06, (len * i) / m)); bar(t - 0.045, t + 0.045, y0, y1); if (i && i < m && i % 2 === 0) { const q = at(t); p.box(0.22, y1 - Math.max(0, y0), 0.22, WHITE, q[0] - n[0] * 0.75, (y1 + Math.max(0, y0)) / 2, q[1] - n[1] * 0.75); } }
    for (let y = TOP; y >= y0; y -= 2.12) { bar(0, len, y - 0.06, y); if (y < TOP) bar(0, len, y - 0.02, y + 0.03, WHITE, -0.7); }
  };
  HALL_PANES.forEach(lattice);
  for (let i = 0; i <= 10; i++) { const v = z0 + 0.15 + ((z1 - z0 - 0.3) * i) / 10; both(f, WHITE, [CORE, TOP - 0.75, v], [x1, TOP - 0.75, v], [x1, TOP - 0.1, v], [CORE, TOP - 0.1, v], [0, 0, 1]); }
  for (let i = 0; i <= 8; i++) { const u = CORE + ((x1 - CORE) * i) / 8; level(STEEL, rect(u - 0.04, u + 0.04, z0, z1), TOP + 0.02, 1, g); level(STEEL, rect(u - 0.04, u + 0.04, z0, z1), TOP - 0.02, -1, g); }
  for (let i = 1; i < 21; i++) { const v = z0 + ((z1 - z0) * i) / 21; level(STEEL, rect(CORE, x1, v - 0.03, v + 0.03), TOP + 0.02, 1, g); }
  for (const e of edges(rect(CORE, x1, z0, z1))) if (e.n[0] > -0.5) face(STEEL, e.a, e.b, e.n, TOP - 0.18, TOP + 0.12, 0.05);
  // The wall to the galleries, with the landings and the show case in it.
  face(RAW, [CORE, z0], [CORE, z1], E, DOWN, TOP - 0.3);
  face(SHOP[1], [CORE, -4], [CORE, 14], E, 16.4, 18.2, 0.02); face(DARK, [CORE, 2], [CORE, 9], E, 0, 2.6, 0.02);
  for (const y of [9, 15.8]) f.block(CORE, 9.5, ...E, 16, y - 0.35, y, 1.8, RAW_DARK);
  // Floor, and the broad oak stairs up to the gallery along the hill side.
  const S0 = 0.5, S1 = 9.4, SZ0 = -4, SZ1 = 14.5, STEPS = 11;
  const lay = (hex, u0, u1, v0, v1, d) => { // level, but never under the slope the house stands on
    const nu = Math.ceil((u1 - u0) / 2), nv = Math.ceil((v1 - v0) / 2), Q = (i, k) => { const a = u0 + ((u1 - u0) * i) / nu, b = v0 + ((v1 - v0) * k) / nv; return [a, Math.min(FLOOR, Math.max(0.02, ground(a, b) + 0.12)) + d, b]; };
    for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) f.quad(hex, Q(i, k), Q(i + 1, k), Q(i + 1, k + 1), Q(i, k + 1), [0, 1, 0]);
  };
  lay(PAVING, CORE, S1 + 0.4, z0, z1, 0); lay(OAK, CORE, S0, SZ0 - 6, SZ1, 0.02); p.bare([CORE, z0], [x1, z0], [x1, z1], [CORE, z1]);
  for (let i = 0; i < STEPS; i++) {
    const u = S0 + ((S1 - S0) * i) / STEPS, w = (S1 - S0) / STEPS, y = (FLOOR * (i + 1)) / STEPS, za = SZ0 + i * 0.35;
    f.quad(OAK_STEP, [u, y - FLOOR / STEPS, za], [u, y - FLOOR / STEPS, SZ1], [u, y, SZ1], [u, y, za], [-1, 0, 0]); level(OAK, rect(u, u + w, za, SZ1), y);
    for (const v of [SZ1, za]) both(f, OAK_STEP, [u, 0, v], [u + w, 0, v], [u + w, y, v], [u, y, v], [0, 0, 1]);
    for (let k = 0; k < 4; k++) if (hash01(i * 7 + k, 31) < 0.55) { const v = za + 1.5 + k * 4.2 + hash01(i, k) * 2; f.quad(GLOW, [u - 0.01, y - 0.2, v], [u - 0.01, y - 0.2, v + 1.7], [u - 0.01, y - 0.1, v + 1.7], [u - 0.01, y - 0.1, v], [-1, 0, 0]); }
  }
  for (const v of [SZ1 + 0.04, SZ0]) both(g, OAK, [S0, 0.95, v], [S1, FLOOR + 0.95, v], [S1, FLOOR + 1.07, v], [S0, 1.07, v], [0, 0, 1]);
  const GAL = rect(S1, x1, z0, z1);
  level(OAK, GAL, FLOOR); level(RAW_DARK, GAL, FLOOR - 0.4, -1); face(WHITE, [S1, z0], [S1, z1], W, FLOOR - 0.4, FLOOR); rail([S1, SZ1], [S1, z1 - 0.3], FLOOR, 1, 3, ALU);
  f.walls(rect(S1 + 0.4, x1, z0 + 0.4, z1 - 0.4), DOWN, FLOOR - 0.4, RAW_DARK);
  for (const [u, v, k] of [[4, 18.6, 0], [6.4, 19.8, 1], [1.2, 19.4, 2], [8, 18.2, 3], [2.6, 21, 1], [-0.6, 21.3, 0], [5, 21.6, 2]]) p.box(1, 0.5, 1, CUBE[k], u, 0.27, v); // seats
  // The exhibition bridge, slanting from the galleries to the hill, and over it the library.
  const BRIDGE = [[CORE, -13.8], [CORE, 0.8], [x1 - 0.9, 8.3], [x1 - 0.9, -5.9]];
  f.walls(BRIDGE, 8.6, 15.8, RAW); level(SOFFIT, BRIDGE, 8.6, -1); level(DECKING, BRIDGE, 15.8);
  for (const e of edges(BRIDGE)) if (e.n[0] > 0.9) { const a = [e.a[0], -4.6], b = [e.a[0], 7]; face(SHOP[1], a, b, E, 10, 14.4, 0.03); posts(g, { ...e, a, b, len: 11.6 }, 10, 14.4, 1.65, 0.06, 0.08, DARK); }
  p.box(1.1, 9, 1.1, RAW, 8.4, 4.2, -1.5); // the one thick column that carries it
  const READ = rect(CORE, 6.3, -13, 1.2);
  f.walls(READ, 18.2, 19, RAW_DARK); level(SOFFIT, READ, 18.2, -1); f.walls(READ, 19, 22.6, SHELF); f.walls(READ, 22.6, TOP - 0.4, PLANT);
  for (const e of edges(READ)) if (e.n[0] > -0.5) { posts(g, e, 19, 22.6, 1.55, 0.07, 0.09, DARK); for (const y of [19.7, 20.4, 21.1, 21.8]) face(SLAT, e.a, e.b, e.n, y, y + 0.05, 0.02, g); }

  // ---- the low wing: folded sheet with a band of windows, over the entrance and back into the hill
  const L = LOW, SILL = FLOOR + 1.1, HEAD = L.y - 1;
  const front = { a: [L.x0, L.z0], b: [L.x1, L.z0], len: L.x1 - L.x0, n: N }, end = { a: [L.x0, z0], b: [L.x0, L.z0], len: z0 - L.z0, n: W }, south = { a: [x1, L.z1], b: [L.x1, L.z1], len: L.x1 - x1, n: S }, hill = { a: [L.x1, L.z1], b: [L.x1, L.z0], len: L.z1 - L.z0, n: E };
  for (const e of [front, end, south, hill]) {
    const low = e === front || e === end ? BEAM : DOWN;
    face(SHEET, e.a, e.b, e.n, low, SILL); face(SHEET, e.a, e.b, e.n, HEAD, L.y);
    const back = { ...e, a: [e.a[0] - e.n[0] * 0.3, e.a[1] - e.n[1] * 0.3], b: [e.b[0] - e.n[0] * 0.3, e.b[1] - e.n[1] * 0.3] };
    if (e === hill) { face(SHEET, e.a, e.b, e.n, SILL, HEAD); continue; }
    curtain(f, back, SILL, HEAD, 3, 1.5, GLASS, DARK, { solid: 0, lit: 0.8, seed: e.len }); posts(g, back, SILL, HEAD, 1.5, 0.07, 0.12, DARK);
    f.quad(SHEET, [e.a[0], SILL, e.a[1]], [e.b[0], SILL, e.b[1]], [back.b[0], SILL, back.b[1]], [back.a[0], SILL, back.a[1]], [0, 1, 0]); f.quad(SHEET_LOW, [e.a[0], HEAD, e.a[1]], [e.b[0], HEAD, e.b[1]], [back.b[0], HEAD, back.b[1]], [back.a[0], HEAD, back.a[1]], [0, -1, 0]);
    for (let t = 3; t < e.len; t += 3) { const u = e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, v = e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len; for (const [a, b] of [[low, SILL], [HEAD, L.y]]) g.block(u, v, ...e.n, 0.025, a, b, 0.012, SHEET_LOW); }
  }
  level(SHEET_LOW, rect(L.x0, 4.5, L.z0, z0), BEAM, -1);
  level(SHEET, rect(L.x0, L.x1, L.z0, z0), L.y);
  // Its roof: two slopes that part along a ridge, with a long low window between them that looks up the hill.
  const R = 21, M = -1, H = L.y + 1.9;
  f.quad(SHEET, [x1, L.y, z0], [x1, L.y, L.z1], [R, L.y, L.z1], [R, L.y, z0], [0, 1, 0]); f.quad(SHEET, [R, L.y, z0], [R, L.y, L.z1], [L.x1, L.y, L.z1], [L.x1, L.y, z0], [0, 1, 0]);
  for (const v of [z0, L.z1]) f.tri(SHEET, [x1, L.y + 0.01, M], [R, H, M], [R, L.y + 0.01, v], [-0.3, 1, 0]);
  for (const v of [z0, L.z1]) f.tri(GLASS[1], [R + 0.01, L.y, M], [R + 0.01, H - 0.12, M], [R + 0.01, L.y, v], [1, 0, 0]);
  level(RAW, rect(x1, L.x1, L.z1, z1), FLOOR);
  // The entrance under it: dark glass, sliding doors, and a retaining wall that holds the terrace.
  const inner = { a: [-13, z0], b: [4.5, z0], len: 17.5, n: N };
  curtain(f, inner, DOWN, BEAM, 6, 2.2, SHOP, DARK, { solid: 0, lit: 1 }); posts(g, inner, DOWN, BEAM, 2.2, 0.06, 0.06, DARK);
  slidingDoors(f, p, door[0], z0, 0, -1, { sets: 2, h: 2.35, metal: DARK, canopy: 0 });
  for (let u = L.x0 + 1.5; u < 4; u += 2.4) level(LAMP, rect(u, u + 0.25, -21.9, -21.65), BEAM - 0.02, -1);
  face(RAW, [4.5, LOW.z0], [4.5, z0], W, DOWN, BEAM);

  // ---- the terrace on the north side, level with the restaurant
  f.walls(TERRACE, DOWN, FLOOR + 0.02, RAW); p.bare(...TERRACE); level(PAVING, TERRACE, FLOOR + 0.02);
  rail([4.6, LOW.z0], [4.6, -48.5], FLOOR, 1.1, 2); rail([4.6, -48.5], [18, -48.5], FLOOR, 1.1, 2);
  for (const [a, b] of [[[4.6, LOW.z0], [4.6, -48.5]], [[4.6, -48.5], [18, -48.5]]]) { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len]; for (let t = 0.13; t < len; t += 0.13) g.block(a[0] + ((b[0] - a[0]) * t) / len, a[1] + ((b[1] - a[1]) * t) / len, ...n, 0.02, FLOOR + 0.1, FLOOR + 1.08, 0.02, RAIL); }
}

/** The delivery house south of it: concrete above, dark timber slats below. */
function store(p, f, drop) {
  const mid = [-0.6, 45];
  f.walls(STORE, 2.7, 6, RAW); lid(f, STORE, mid, 5.9, FELT); f.band(STORE, 5.86, 6, 0.02, RAW_DARK);
  const inner = STORE.map(([a, b]) => [mid[0] + (a - mid[0]) * 0.97, mid[1] + (b - mid[1]) * 0.985]);
  f.walls(inner, -drop, 2.7, SLAT); edges(STORE).forEach((e, i) => { const q = edges(inner)[i]; f.quad(SOFFIT, [e.a[0], 2.7, e.a[1]], [e.b[0], 2.7, e.b[1]], [q.b[0], 2.7, q.b[1]], [q.a[0], 2.7, q.a[1]], [0, -1, 0]); });
  for (const e of edges(inner)) for (let y = -0.2; y < 2.6; y += 0.16) f.block((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, e.len, y, y + 0.09, 0.06, SLAT);
}
