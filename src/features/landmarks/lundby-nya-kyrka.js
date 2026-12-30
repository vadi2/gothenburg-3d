// Lundby nya kyrka, 1996 (FFNS West): a long low church of orange-red brick after Italian ones of the Middle Ages, under pale sheet metal, with a square tower standing alone.
// The church of 1886 on this spot burned down in 1993.
// Outlines and the height of every edge of the roofs: the city's survey. Fronts to the north and the west, the tower's south side: two photos on the parish's page (looked at only).
// Roofs: the city's aerial photo of 2025. Nobody photographed the court between the wings, the way in from the south and the apse: doors and windows there are a guess.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const BRICK = paint('#a0675a', 'brick'), RED = paint('#93503f', 0), GRANITE = paint('#aca9a2', 'granite'), SHEET = paint('#a9b6ae', 'copper'), EDGE = paint('#34383a', 0), BLACK = paint('#202326', 0);
const SKY = paint('#a7b6bd', 'pane'), GLOW = paint('#d9b06a', 'paneLit'), OAK = paint('#7d5231', 'wood'), PAVING = paint('#a5a19a', 'paving'), STEP = paint('#b3afa7', 'step'), GOLD = paint('#d8ab45', 'gold'), DIAL = paint('#e9eaea', 0), BLUE = paint('#4f6c93', 0);

// x along the nave to the east, z to the south, y = 0 at the floor of the court. `s`: the northern (-1) or the southern half (1), which mirror each other.
const LONG = 27.6, HALF = 5.3, EAVE = 9.72, RIDGE = 12.8; // the nave
const AISLE = { end: 26.1, z: 8.5, y: 6.45 }, WING = { x: -14.2, z0: 4.4, z1: 11.7, y: 4.25, ridge: 5.2 }, OUT = { x0: -3.4, x1: 18.7, x2: 22.6, z: 15.2 };
const TOWER = rect(-19.35, -16, 4.65, 8.05), BRICKTOP = 17, STONE = -0.6; // STONE: up to here the foot is granite
const COURT = -16.4, RISE = 0.16, TREAD = 0.34, STEPS = 8, RUN = STEPS * TREAD, FOOT = -STEPS * RISE;
const lean = (z) => 3.16 + (OUT.z - z) * 0.177; // the low roofs along both sides
const half = (s, x0, x1, z0, z1) => rect(x0, x1, Math.min(s * z0, s * z1), Math.max(s * z0, s * z1));

export default [
  { name: 'Lundby nya kyrka', at: [-3073.8, 2.1], origin: [-3081.5, 0.8], heading: 4.15, sea: 19.4, door: [0, 0], fine: true, open: true,
    deck: {
      ring: rect(COURT, 0, -4.4, 4.4), y: 0,
      flight: { from: [COURT, 0], to: [COURT - RUN, 0], half: [[RUN, 4.4]], line: [[0, 0], [RUN, FOOT]] },
      ramps: [{ from: [-15.35, -4.4], to: [-15.35, -4.4 - RUN], half: [[RUN, 1.05]], line: [[0, 0], [RUN, FOOT]] }, { from: [-15.15, 4.4], to: [-15.15, 8.4], half: [[4, 0.85]], line: [[0, 0], [4, -0.7]] }],
    },
    solids: [rect(0, LONG, -AISLE.z, AISLE.z), apse(), TOWER, ...[-1, 1].flatMap((s) => [half(s, WING.x, 0, WING.z0, WING.z1), half(s, OUT.x0, OUT.x1, AISLE.z, OUT.z), half(s, OUT.x1, OUT.x2, AISLE.z, WING.z1), half(s, 7.9, 11.1, OUT.z, 16.5)])], build },
];

function apse() { return Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12 - 0.5); return [LONG + 3.4 * Math.cos(a), -0.2 + 3.4 * Math.sin(a)]; }); }

function build(p, f, drop) {
  const foot = -drop - 1;
  const dress = (ring, top, ...stripes) => { f.walls(ring, foot, STONE, GRANITE); f.walls(ring, STONE, top, BRICK); for (const y of stripes) f.band(ring, y, y + 0.1, 0.02, RED); };
  nave(p, f, dress, foot);
  for (const s of [-1, 1]) { side(p, f, s, dress); wing(p, f, s, dress); }
  court(p, f, foot); tower(p, f, dress);
}

const round = (p, x, y, z, nx, r) => { p.disc(r + 0.09, BLACK, x, y, z, nx, 0, 0.03); p.disc(r, SKY, x, y, z, nx, 0, 0.05); };

function nave(p, f, dress, foot) {
  const bands = [5.7, 6.9, 8.4], up = 0.22, tip = RIDGE + up;
  for (const [x, n] of [[0, -1], [LONG, 1]]) { // gables: brick, a little higher than the roof, with a coping of metal
    const back = x - n * 0.62;
    dress(rect(Math.min(x, back), Math.max(x, back), -HALF, HALF), EAVE + up, ...bands);
    for (const [q, m] of [[x, n], [back, -n]]) f.tri(BRICK, [q, EAVE + up, -HALF], [q, EAVE + up, HALF], [q, tip, 0], [m, 0, 0]);
    for (const s of [-1, 1]) {
      const a = Math.min(x, back) - 0.05, b = Math.max(x, back) + 0.05, z = s * (HALF + 0.06), y = EAVE + up + 0.03;
      f.quad(SHEET, [a, y, z], [b, y, z], [b, tip + 0.08, 0], [a, tip + 0.08, 0], [0, 1, s]);
      for (const [q, m] of [[a, -1], [b, 1]]) f.quad(EDGE, [q, y - 0.12, z], [q, y, z], [q, tip + 0.08, 0], [q, tip - 0.04, 0], [m, 0, 0]);
      f.block((a + b) / 2, s * HALF, 0, s, b - a, y - 0.12, y, 0.06, EDGE);
    }
  }
  round(p, 0, 8.3, 0, -1, 1.05);
  p.box(0.07, 1.5, 0.07, GOLD, -0.2, tip + 0.75, 0); p.box(0.07, 0.07, 0.8, GOLD, -0.2, tip + 1.05, 0);
  // One long black band of windows under each eave
  const a = 0.62, b = LONG - 0.62, n = 21, pitch = (b - a) / n, Z = HALF - 0.3, low = 6.9;
  for (const s of [-1, 1]) {
    f.quad(GRANITE, [AISLE.end, foot, s * Z], [b, foot, s * Z], [b, STONE, s * Z], [AISLE.end, STONE, s * Z], [0, 0, s]); f.quad(BRICK, [AISLE.end, STONE, s * Z], [b, STONE, s * Z], [b, low, s * Z], [AISLE.end, low, s * Z], [0, 0, s]);
    f.quad(BLACK, [a, low, s * Z], [b, low, s * Z], [b, EAVE, s * Z], [a, EAVE, s * Z], [0, 0, s]);
    for (let i = 0; i <= n; i++) { const x = a + i * pitch; if (i && i < n) f.block(x, s * Z, 0, s, 0.3, low, EAVE - 0.06, 0.24, BLACK); if (i < n) f.window(x + pitch / 2, s * Z, 0, s, 7.6, 0.62, 1.75, { frame: EDGE, bar: EDGE, bars: [0, 0], fw: 0.05, out: 0.03, depth: 0.05, lit: 0.8, glass: undefined }); }
    f.quad(SHEET, [a, EAVE, s * (HALF + 0.15)], [b, EAVE, s * (HALF + 0.15)], [b, RIDGE, 0], [a, RIDGE, 0], [0, 1, s]);
    f.block((a + b) / 2, s * (HALF - 0.05), 0, s, b - a, EAVE - 0.18, EAVE + 0.02, 0.24, EDGE); f.quad(EDGE, [a, EAVE - 0.18, s * Z], [b, EAVE - 0.18, s * Z], [b, EAVE - 0.18, s * HALF], [a, EAVE - 0.18, s * HALF], [0, -1, 0]);
  }
  p.block(a, b, RIDGE - 0.08, RIDGE + 0.09, -0.14, 0.14, EDGE);
  // The apse under half a cone
  const ring = apse(), high = EAVE + 0.02, lip = apse().map(([x, z]) => [LONG + (x - LONG) * 1.05, -0.2 + (z + 0.2) * 1.05]);
  dress(ring, high, ...bands); f.band(ring, high - 0.14, high + 0.02, 0.12, EDGE);
  for (let i = 0; i < 12; i++) f.tri(SHEET, [lip[i][0], high, lip[i][1]], [lip[i + 1][0], high, lip[i + 1][1]], [LONG, high + 1.25, -0.2], [lip[i][0] - LONG, 4, lip[i][1]]);
}

/** Aisle and the low rooms before it, on one side. */
function side(p, f, s, dress) {
  const { end, z, y } = AISLE, top = 7.05, roof = (x0, x1, inner, outer) => f.quad(SHEET, [x0, lean(outer + 0.25), s * (outer + 0.25)], [x1, lean(outer + 0.25), s * (outer + 0.25)], [x1, lean(inner), s * inner], [x0, lean(inner), s * inner], [0, 1, s * 0.2]);
  dress(half(s, 0, end, HALF - 0.4, z), y);
  f.quad(SHEET, [0.4, y + 0.02, s * (z + 0.15)], [end + 0.05, y + 0.02, s * (z + 0.15)], [end + 0.05, top, s * (HALF - 0.3)], [0.4, top, s * (HALF - 0.3)], [0, 1, s * 0.2]);
  f.block(end / 2 + 0.2, s * z, 0, s, end - 0.4, y - 0.14, y + 0.04, 0.2, EDGE);
  for (const [x, n, d] of [[0, -1, 0.5], [end, 1, 0]]) f.quad(BRICK, [x, y, s * z], [x, y + d, s * z], [x, top + d, s * (HALF - 0.3)], [x, y, s * (HALF - 0.3)], [n, 0, 0]);
  // The western end stands up like a shoulder beside the gable
  f.quad(BRICK, [0, y, s * z], [0.4, y, s * z], [0.4, y + 0.5, s * z], [0, y + 0.5, s * z], [0, 0, s]); f.quad(BRICK, [0.4, y, s * z], [0.4, y + 0.5, s * z], [0.4, top + 0.5, s * HALF], [0.4, y, s * HALF], [1, 0, 0]);
  f.quad(SHEET, [-0.05, y + 0.52, s * (z + 0.05)], [0.45, y + 0.52, s * (z + 0.05)], [0.45, top + 0.52, s * HALF], [-0.05, top + 0.52, s * HALF], [0, 1, s * 0.2]);
  for (let i = 0; i < 7; i++) f.window(2.4 + i * 3.45, s * z, 0, s, 5.05, 0.24, 0.62, { frame: BLACK, bars: [0, 0], fw: 0.03, out: 0.01, depth: 0.16, lit: 0.5 });

  const blocks = [[OUT.x0, 0, WING.z1, OUT.z - 0.3], [0, OUT.x1, z, OUT.z], [OUT.x1, OUT.x2, z, WING.z1]];
  for (const [i, [x0, x1, inner, outer]] of blocks.entries()) {
    const ring = half(s, x0, x1, inner, outer), eave = lean(outer);
    dress(ring, eave); roof(x0 - (i ? 0 : 0.12), x1 + (i ? 0.12 : 0), inner, outer);
    f.block((x0 + x1) / 2, s * outer, 0, s, x1 - x0 + 0.1, eave - 0.2, eave - 0.02, 0.27, EDGE);
    for (const [x, n] of [[x0, -1], [x1, 1]]) { f.tri(BRICK, [x, eave, s * outer], [x, eave, s * inner], [x, lean(inner), s * inner], [n, 0, 0]); if (i !== 1 || n > 0) f.quad(EDGE, [x + n * 0.13, lean(outer + 0.25) - 0.16, s * (outer + 0.25)], [x + n * 0.13, lean(outer + 0.25), s * (outer + 0.25)], [x + n * 0.13, lean(inner), s * inner], [x + n * 0.13, lean(inner) - 0.16, s * inner], [n, 0, 0]); }
  }
  const pane = { frame: OAK, bar: OAK, fw: 0.09, out: 0.02, depth: 0.16, sill: 0, lit: 0.4 };
  for (const x of [2.1, 5.4, 13.6, 16.9]) f.window(x, s * OUT.z, 0, s, 0.15, 1.9, 2.15, { ...pane, bars: [3, 1] });
  f.window(20.6, s * WING.z1, 0, s, 0.3, 1.5, 2.1, { ...pane, bars: [2, 1] });
  { const at = [OUT.x0, s * 13.2]; f.quad(BLACK, ...[[-0.6, 0.1], [0.6, 0.1], [0.6, 2.1], [-0.6, 2.1]].map(([u, y]) => [at[0] - 0.02, y, at[1] + u]), [-1, 0, 0]); for (let i = 0; i < 5; i++) f.block(at[0], at[1] - 0.6 + i * 0.3, -1, 0, 0.12, 0.1, 2.1, 0.05, BRICK); for (let i = 0; i < 7; i++) f.block(...at, -1, 0, 1.2, 0.1 + i * 0.32, 0.18 + i * 0.32, 0.05, BRICK); } // a lattice of bricks
  for (const [x, q] of [[OUT.x0 + 0.2, OUT.z - 0.3], [OUT.x1 - 0.2, OUT.z]]) p.limb([x, -2, s * (q + 0.08)], [x, lean(q) - 0.2, s * (q + 0.08)], 0.05, 0.05, EDGE, 6);
  bay(p, f, s, dress);
}

/** A bay of glass in frames of oak under a rounded lid: in the north a window from the floor to the roof, in the south the way in. */
function bay(p, f, s, dress) {
  const [x0, x1, z0, z1, y] = [7.9, 11.1, OUT.z, 16.5, 4.05], ring = half(s, x0, x1, z0, z1), door = s > 0;
  f.walls(ring, -3.5, STONE, GRANITE);
  for (const e of edges(ring)) {
    if (e.n[1] * s < -0.5) continue;
    const front = Math.abs(e.n[1]) > 0.5, at = (t, h) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, h, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len], n = [e.n[0], 0, e.n[1]], cols = front ? 4 : 2, rows = 5;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const [a, b, c, d] = [(e.len * i) / cols, (e.len * (i + 1)) / cols, STONE + ((y - STONE) * j) / rows, STONE + ((y - STONE) * (j + 1)) / rows]; f.quad(j > 2 || (i + j) % 3 ? SKY : GLOW, at(a, c), at(b, c), at(b, d), at(a, d), n); }
    f.grid(e, STONE, y, e.len / cols, rows, OAK, 0.09, 0.05);
  }
  if (door) f.door((x0 + x1) / 2, s * z1, 0, s, 1.75, 1.9, { frame: OAK, glass: OAK, bar: OAK, bars: [1, 0], panes: true, fan: false, fw: 0.12, out: 0.09, depth: 0.05, proud: 0.06, lit: 0.5 });
  const zs = [s * (AISLE.z + 0.02), s * (z1 + 0.25)].sort((a, b) => a - b);
  p.block(x0 - 0.05, x1 + 0.05, 2.9, y, ...[s * AISLE.z, s * z0].sort((a, b) => a - b), EDGE);
  f.barrel(x0 - 0.15, x1 + 0.15, ...zs, y, 0.45, SHEET, 'z', { end: EDGE }); f.band(ring, y - 0.1, y + 0.04, 0.16, EDGE);
}

/** One of the two arms to the west, with a gable of its own. */
function wing(p, f, s, dress) {
  const { x, z0, z1, y, ridge } = WING, ring = half(s, x, 0, z0, z1), mid = (z0 + z1) / 2, dz = 0.22, lip = y - dz * ((ridge - y) / (mid - z0));
  dress(ring, y);
  for (const [q, n] of [[x, -1], [0, 1]]) f.tri(BRICK, [q, y, s * z0], [q, y, s * z1], [q, ridge, s * mid], [n, 0, 0]);
  for (const [z, o] of [[z0 - dz, -1], [z1 + dz, 1]]) {
    f.quad(SHEET, [x - 0.14, lip + 0.05, s * z], [0, lip + 0.05, s * z], [0, ridge + 0.05, s * mid], [x - 0.14, ridge + 0.05, s * mid], [0, 1, s * o * 0.2]);
    f.quad(EDGE, [x - 0.14, lip - 0.12, s * z], [x - 0.14, lip + 0.05, s * z], [x - 0.14, ridge + 0.05, s * mid], [x - 0.14, ridge - 0.12, s * mid], [-1, 0, 0]); f.quad(EDGE, [x - 0.14, lip - 0.12, s * z], [x, lip - 0.12, s * z], [x, ridge - 0.12, s * mid], [x - 0.14, ridge - 0.12, s * mid], [0, -1, 0]);
    const wall = o < 0 ? z0 : z1; f.block(x / 2, s * wall, 0, s * o, -x, lip - 0.12, lip + 0.06, dz, EDGE);
  }
  p.block(x - 0.1, 0, ridge - 0.02, ridge + 0.13, s * mid - 0.12, s * mid + 0.12, EDGE);
  round(p, x, 3.3, s * mid, -1, 0.43);
  p.block(-3.7, -3, ridge - 0.9, ridge + 0.25, s * (mid + 1.6) - 0.35, s * (mid + 1.6) + 0.35, EDGE);
  p.limb([x + 0.12, -2, s * (z1 + 0.08)], [x + 0.12, y - 0.2, s * (z1 + 0.08)], 0.05, 0.05, EDGE, 6);
  const pane = { frame: OAK, bar: OAK, fw: 0.08, out: 0.02, depth: 0.16, lit: 0.4 };
  if (s < 0) for (const [t, w] of [[1.65, 0.5], [3.05, 0.95], [4.35, 0.5], [6.8, 0.5], [8.15, 0.95], [9.55, 0.5]]) f.window(x + t, s * z1, 0, s, -0.35, w, 2.6, { ...pane, bars: [w > 0.6 ? 1 : 0, 0] });
  else {
    for (const t of [1.9, 4.5, 7.1, 9.5]) f.window(x + t, s * z1, 0, s, 0.75, 0.85, 2, { ...pane, bars: [1, 0] });
    for (let i = 0; i < 5; i++) f.window(x, 6.35 + i * 0.85, -1, 0, 0.75, 0.15, 0.75, { frame: BLACK, bars: [0, 0], fw: 0.02, out: 0.01, depth: 0.16, lit: 0.3 });
  }
  for (const t of [2.4, 6.2, 10]) f.window(x + t, s * z0, 0, -s, 0.5, 2.4, 2.1, { ...pane, bars: [2, 0] }); // towards the court
}

/** The open court between the wings, a storey's foot above the graves, with steps to the west and the north and a slope to the south. */
function court(p, f, foot) {
  f.quad(PAVING, [COURT, 0, -4.4], [0, 0, -4.4], [0, 0, 4.4], [COURT, 0, 4.4], [0, 1, 0]);
  f.walls(rect(COURT, WING.x, -4.4, 4.4), foot, 0, STEP);
  for (let i = 0; i < STEPS; i++) {
    const y = -RISE * (i + 1), d = TREAD * i;
    p.block(COURT - d - TREAD, COURT - d, foot, y, -4.4, 4.4, STEP); p.block(COURT, WING.x - 0.1, foot, y, -4.4 - d - TREAD, -4.4 - d, STEP);
    p.block(COURT - d - TREAD, COURT - d, foot, y + 0.36, -4.7, -4.4, GRANITE); p.block(COURT - 0.3, COURT, foot, y + 0.36, -4.4 - d - TREAD, -4.4 - d, GRANITE); // cheeks where the two flights meet
  }
  f.quad(PAVING, [-16, 0.01, 4.4], [WING.x, 0.01, 4.4], [WING.x, -0.68, 8.4], [-16, -0.68, 8.4], [0, 1, 0]);
  // Blue gates, standing open
  for (const s of [-1, 1]) {
    for (const y of [0.15, 1.6]) p.block(WING.x + 0.1, WING.x + 1.9, y, y + 0.05, s * 4.2 - 0.02, s * 4.2 + 0.02, BLUE);
    for (let i = 0; i <= 12; i++) for (const n of [-1, 1]) f.fine.block(WING.x + 0.1 + i * 0.15, s * 4.2, 0, n, 0.028, 0.08, 1.65, 0.014, BLUE);
  }
  p.limb([COURT - 0.1, 0.9, 0], [COURT - RUN, FOOT + 0.9, 0], 0.025, 0.025, EDGE, 6); for (const t of [0, 0.5, 1]) p.limb([COURT - 0.1 - (RUN - 0.1) * t, FOOT * t - 0.1, 0], [COURT - 0.1 - (RUN - 0.1) * t, FOOT * t + 0.9, 0], 0.02, 0.02, EDGE, 6);
  f.window(0, 0, -1, 0, 0.03, 3.4, 2.5, { frame: EDGE, glass: OAK, bar: OAK, bars: [3, 0], door: true, panes: true, fan: false, fw: 0.14, out: 0.05, depth: 0.35, lit: 0.6 });
}

function tower(p, f, dress) {
  const [[x0, z0], , [x1, z1]] = TOWER, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  f.walls(TOWER, -4, BRICKTOP, BRICK);
  for (let i = -1; i < 10; i++) f.band(TOWER, 2.1 + i * 1.3, 2.24 + i * 1.3, 0.02, RED);
  for (const [x, z, nx, nz] of [[cx, z0, 0, -1], [x1, cz, 1, 0], [cx, z1, 0, 1], [x0, cz, -1, 0]]) {
    for (let i = 0; i < 4; i++) f.window(x, z, nx, nz, 5.35 + i * 2.6, 0.22, 0.75, { frame: BLACK, glass: BLACK, bars: [0, 0], fw: 0.03, out: 0.02, depth: 0.2 });
    clock(p, f, x, 15.5, z, nx, nz, 0.88);
  }
  // The lantern: posts and level louvres of black metal, a flat cap, a gilded cock
  const r = (d) => rect(x0 + d, x1 - d, z0 + d, z1 - d), top = BRICKTOP + 3.5;
  f.walls(r(-0.06), BRICKTOP - 0.05, BRICKTOP + 0.12, EDGE); f.slope(r(-0.06), r(0.3), BRICKTOP + 0.12, BRICKTOP + 0.2, EDGE);
  f.walls(r(0.42), BRICKTOP, top, BLACK); f.band(r(0.3), BRICKTOP + 0.1, BRICKTOP + 0.45, 0.02, EDGE); f.band(r(0.25), top - 0.5, top, 0.05, EDGE); f.quad(EDGE, ...r(0.2).map(([x, z]) => [x, top, z]), [0, 1, 0]);
  for (const x of [x0 + 0.42, x1 - 0.42]) for (const z of [z0 + 0.42, z1 - 0.42]) p.box(0.34, 3.4, 0.34, EDGE, x, BRICKTOP + 1.75, z);
  for (let i = 0; i < 10; i++) f.band(r(0.42), BRICKTOP + 0.55 + i * 0.25, BRICKTOP + 0.64 + i * 0.25, 0.12, EDGE);
  const at = (u, v) => [cx + u, top + v, cz], rod = (a, b, ra, rb) => p.limb(at(...a), at(...b), ra, rb, GOLD, 7);
  p.ball(0.13, GOLD, ...at(0, 0.12)); rod([0, 0.1], [0, 0.6], 0.04, 0.04);
  rod([-0.34, 0.95], [0.12, 0.78], 0.13, 0.27); rod([0.12, 0.78], [0.38, 1.05], 0.27, 0.17); rod([0.38, 1.05], [0.42, 1.5], 0.17, 0.1); p.ball(0.14, GOLD, ...at(0.45, 1.55)); rod([0.52, 1.55], [0.72, 1.5], 0.06, 0.01); rod([0.36, 1.7], [0.56, 1.76], 0.05, 0.05); rod([0.5, 1.42], [0.52, 1.28], 0.05, 0.03);
  for (const bend of [[[-0.3, 0.95], [-0.62, 1.35], [-0.5, 1.75], [-0.28, 1.8]], [[-0.3, 0.92], [-0.8, 1.2], [-0.78, 1.65], [-0.6, 1.78]], [[-0.3, 0.88], [-0.9, 1], [-1, 1.35], [-0.88, 1.5]]]) for (let i = 0; i < 3; i++) rod(bend[i], bend[i + 1], 0.1 - i * 0.02, 0.08 - i * 0.02);
}

/** A white dial without numerals: plain strokes for the hours. */
function clock(p, f, x, y, z, nx, nz, r) {
  p.disc(r + 0.05, BLACK, x, y, z, nx, nz, 0.03); p.disc(r, DIAL, x, y, z, nx, nz, 0.05);
  const stroke = (a, from, to, w) => { const c = Math.cos(a), n = Math.sin(a), P = (u, v) => [x + nz * (n * v + c * u) + nx * 0.07, y + c * v - n * u, z - nx * (n * v + c * u) + nz * 0.07]; f.quad(BLACK, P(-w, from), P(w, from), P(w, to), P(-w, to), [nx, 0, nz]); };
  for (let i = 0; i < 12; i++) stroke((i * Math.PI) / 6, r * 0.86, r * 0.97, 0.018);
  stroke(5.25, 0, r * 0.55, 0.04); stroke(1.05, 0, r * 0.82, 0.03);
}
