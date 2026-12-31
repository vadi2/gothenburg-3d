// Lejontrappan at Brunnsparken: the wide granite stair down to a low quay on Stora Hamnkanalen, a pedestal with a lion at either end. Places are read off the city's aerial photo of
// 2025, shapes and the number of steps off photos (docs/reference/lejontrappan-and-statues.md). The canal lies only 1.55 m below the streets here, in reality about 2.9 m: the twelve
// steps are lower than the real ones, and so is the quay. Guesses: all heights, the curved steps in the corner, the bins.
// Drawn with the sculptor of landmarks-river.js: u south along the water, v from the water towards the street, y up from DROP below the street. No three.js or ctx here: the workers for the ground run this too.

export const DROP = 1.6; // as in core/low-water.js, which reads HOLE from here
const X = 48.1, Z = 58, L = Math.hypot(7.6, 26.4), DX = 7.6 / L, DZ = 26.4 / L; // the edge of the canal in the map, from its corner in the north to the south
/** Where the sculptor stands: east, north, and the way u points. */
export const FRAME = [X, -Z, Math.atan2(-DZ, DX)];
/** World x, z to u, v and back. */
export const local = (x, z) => [(x - X) * DX + (z - Z) * DZ, (x - X) * DZ - (z - Z) * DX];
export const world = (u, v) => [X + u * DX + v * DZ, Z + u * DZ - v * DX];

const QUAY = 0.32, STREET = DROP + 0.02, STEPS = 12, TREAD = 0.37, FOOT = 2.3, RISE = (STREET - QUAY) / STEPS; // y of the quay; v where the stair begins
const FRONT = -0.8, WALL = FOOT + (STEPS - 1) * TREAD, BACK = WALL + 0.7, SOUTH = 22, NORTH = -4.2; // v of the quay's edge, of the wall below the street and of the back of its slabs; u of the two ends
/** m the low quay lies above the canal, whose water is at y 0.05. */
export const ABOVE_WATER = QUAY - 0.05;
const LOW = 4, PAST = 16.9, FLANK = FOOT + LOW * TREAD; // so many steps run on past the pedestals: round the northern one, and to this u beyond the southern one; v where the others begin
const PEDESTALS = [{ u: [1.1, 2.15], v: [FLANK, 7.1] }, { u: [14.8, 15.85], v: [FLANK, 7.3] }], HIGH = STREET + 1.25;
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** The rounded corner in the north-west, `inner` m further in, from the end of the northern side to the water front. */
const corner = (inner) => range(11).map((i) => { const a = (i / 10) * (Math.PI / 2); return [-0.6 - (3.6 - inner) * Math.cos(a), 3 - (3.8 - inner) * Math.sin(a)]; });
const LEDGE = 0.36; // depth of the curved steps down to the water
/** Outline of what one can stand on below the street, counter-clockwise in u, v, without the lowest curved step: out over the water in the map, as the real quay is broader than there. */
const FLOOR = [...corner(LEDGE), [SOUTH, FRONT], [SOUTH, WALL], [NORTH, WALL]];
/** What is cut out of the ground: [x, z, ...], up to below the slabs along the street. */
export const HOLE = [[NORTH - 0.6, FRONT - 0.6], [SOUTH + 0.3, FRONT - 0.6], [SOUTH + 0.3, BACK - 0.1], [NORTH - 0.6, BACK - 0.1]].flatMap(([u, v]) => world(u, v));
const near = (x, z) => x > 40 && x < 66 && z > 46 && z < 84;

const inside = (ring, u, v) => { let odd = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (ring[i][1] > v !== ring[j][1] > v && u < ((ring[j][0] - ring[i][0]) * (v - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) odd = !odd; return odd; };
/** How far below the street the ground lies at x, z: a slope where the steps are, so that a bike rolls down them; null outside. */
export function depthAt(x, z) {
  if (!near(x, z)) return null;
  const [u, v] = local(x, z);
  if (!inside(FLOOR, u, v)) return null;
  const up = ((v - FOOT) / (WALL - FOOT)) * STEPS, [n, s] = PEDESTALS;
  const step = u < n.u[0] ? Math.min(up, LOW, (u - n.u[0]) / TREAD + LOW + 1) : u > s.u[1] ? (u < PAST ? Math.min(up, LOW) : 0) : up;
  return STREET - QUAY - RISE * Math.max(0, Math.min(STEPS, step));
}

/** Leaves the walls that bridges.js draws along the shore out of this place, and cuts those that run into it. */
export function openShore(shore) {
  const low = (x, z) => { if (!near(x, z)) return false; const [u, v] = local(x, z); return u < SOUTH && v < WALL; };
  shore.edges = shore.edges.flatMap((e) => {
    const [a, b] = [low(e.ax, e.az), low(e.bx, e.bz)];
    if (!a && !b) return [e];
    if (a && b) return [];
    let [from, to] = [0, 1]; // the place on it where it comes out
    for (let i = 0; i < 20; i++) { const t = (from + to) / 2; if (low(e.ax + (e.bx - e.ax) * t, e.az + (e.bz - e.az) * t) === a) from = t; else to = t; }
    const at = [e.ax + (e.bx - e.ax) * to, e.az + (e.bz - e.az) * to], cut = a ? { ax: at[0], az: at[1] } : { bx: at[0], bz: at[1] }, next = { ax: e.ax, az: e.az, bx: e.bx, bz: e.bz, ...cut };
    return [Object.assign(e, next, { mx: (next.ax + next.bx) / 2, mz: (next.az + next.bz) / 2 })]; // in place: shore.edgesNear knows the same one
  });
}

/** The lions, on their pedestals: x, z, y above the street and the way they look, over the canal. */
export const LIONS = PEDESTALS.map(({ u, v }) => { const [x, z] = world((u[0] + u[1]) / 2, (v[0] + v[1]) / 2); return { x, z, y: HIGH - DROP, yaw: Math.atan2(-DZ, DX) }; });
/** What a bike runs into, [x, z, x, z] in the middle of each: the walls with their railing. */
export const WALLS = [[[NORTH, WALL + 0.2], [PEDESTALS[0].u[0], WALL + 0.2]], [[PEDESTALS[1].u[1], WALL + 0.2], [SOUTH + 0.2, WALL + 0.2]], [[SOUTH + 0.2, WALL + 0.2], [SOUTH + 0.2, FRONT]]].map(([a, b]) => [...world(...a), ...world(...b)]);
/** Bins of the map, which stand on the low quay: taken off it, and drawn here. */
export const BINS = [[1.2, 1.4], [18.3, 4.6]];
/** Mooring posts on the edge of the quay. */
export const BOLLARDS = [[3.4, -0.35], [10.2, -0.35]];
/** So close to the low quay that a pool of lamplight, 4 m to either side level with the ground, would tilt and hang in the air. */
export const byLowQuay = (x, z) => { const [u, v] = local(x, z); return u > NORTH - 4 && u < SOUTH + 4 && v > FRONT && v < WALL + 4; };
/** The map has a street lamp in the railing at the southern end: moves it over the coping, onto the street. `flat`: [east, north, ...] in decimetres. */
export function lampOffRailing(flat = []) {
  for (let i = 0; i + 1 < flat.length; i += 2) {
    if (!near(flat[i] / 10, -flat[i + 1] / 10)) continue;
    const [u, v] = local(flat[i] / 10, -flat[i + 1] / 10);
    if (u < SOUTH - 0.3 || u > SOUTH + 1 || v < FRONT || v > BACK) continue;
    const [x, z] = world(SOUTH + 1.1, v);
    [flat[i], flat[i + 1]] = [Math.round(x * 10), Math.round(-z * 10)];
  }
}

const SLAB = '#b3aea8', FACE = '#a19c96', TREADS = ['#b5b0aa', '#b0aba5', '#b9b4ad'], RISER = '#aaa59f', BLOCK = '#bdb5ae', WET = '#4f5148', RAIL = '#66756b', IRON = '#2f3432', GREEN = '#3f5a4a', BIN = '#5b6160';

export function lionSteps(s) {
  s.at(...FRAME);
  s.photo([SLAB, ...TREADS, RISER, BLOCK], 'granite-slabs'); s.photo([FACE], 'granite-blocks'); s.finish([RAIL, GREEN, BIN], 0.55); s.finish([IRON], 0.6);
  const flat = (u0, u1, v0, v1, y, k) => s.quad([u0, v0, y], [u1, v0, y], [u1, v1, y], [u0, v1, y], k);
  const west = (u0, u1, v, y0, y1, k) => s.quad([u0, v, y0], [u1, v, y0], [u1, v, y1], [u0, v, y1], k); // towards the water
  const north = (u, v0, v1, y0, y1, k) => s.quad([u, v1, y0], [u, v0, y0], [u, v0, y1], [u, v1, y1], k);
  const south = (u, v0, v1, y0, y1, k) => s.quad([u, v0, y0], [u, v1, y0], [u, v1, y1], [u, v0, y1], k);
  const y = (k) => QUAY + RISE * k, foot = (k) => FOOT + (k - 1) * TREAD, [N, S] = PEDESTALS;

  // The low quay, and three curved steps from its rounded corner down into the water.
  s.cap([...corner(2 * LEDGE), [-0.6, FRONT], [SOUTH, FRONT], [SOUTH, WALL], [NORTH, WALL], [NORTH, 3]], QUAY, SLAB);
  for (const j of range(3)) {
    const line = corner((2 - j) * LEDGE), top = QUAY - 0.12 * j, next = j < 2 && corner((1 - j) * LEDGE);
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]], low = j < 2 ? top - 0.12 : -0.45;
      s.quad([...a, low], [...b, low], [...b, top], [...a, top], j < 2 ? RISER : FACE);
      if (next) s.quad([...next[i - 1], low], [...next[i], low], [...b, low], [...a, low], TREADS[j]);
    }
  }
  north(-0.6, FRONT, FRONT + 2 * LEDGE, -0.45, QUAY, FACE); s.quad([NORTH, 3, -0.45], [NORTH + 2 * LEDGE, 3, -0.45], [NORTH + 2 * LEDGE, 3, QUAY], [NORTH, 3, QUAY], FACE);
  north(NORTH, 3, WALL, -0.45, QUAY, FACE);
  west(-0.6, SOUTH, FRONT, 0.12, QUAY, FACE); west(-0.6, SOUTH, FRONT, -0.45, 0.12, WET);
  for (const [u] of BOLLARDS) { s.beam([u, -0.35, QUAY], [u, -0.35, QUAY + 0.24], 0.1, 0.08, GREEN, 10, true); s.beam([u, -0.35, QUAY + 0.24], [u, -0.35, QUAY + 0.32], 0.17, 0.12, GREEN, 10, true); }

  // The stair. The lowest steps turn round the northern pedestal and end a little beyond the southern one.
  for (const k of range(STEPS).map((i) => i + 1)) {
    const wide = k <= LOW, a = wide ? N.u[0] - (LOW + 1 - k) * TREAD : N.u[1], b = wide ? PAST : S.u[0], tread = TREADS[k % 3], back = k === STEPS ? BACK : foot(k + 1);
    west(a, b, foot(k), y(k - 1), y(k), RISER); flat(a, b, foot(k), back, y(k), tread);
    if (!wide) continue;
    north(a, foot(k), WALL, y(k - 1), y(k), RISER); flat(a, a + TREAD, back, WALL, y(k), tread);
    south(PAST, foot(k), WALL, y(k - 1), y(k), RISER);
    if (k === LOW) flat(S.u[1], PAST, back, WALL, y(k), tread);
  }

  // The pedestals: smooth blocks, a plinth stone below the lion.
  // The side along the stair goes down to each step by itself: in one piece its shading, which goes by the corners, came out as a slanting stripe.
  for (const { u, v } of PEDESTALS) {
    const top = HIGH - 0.16, [stair, other, along, away] = u === N.u ? [south, north, u[1], u[0]] : [north, south, u[0], u[1]];
    west(...u, v[0], y(LOW), top, BLOCK); other(away, ...v, y(LOW), top, BLOCK); s.quad([u[1], v[1], STREET - 0.1], [u[0], v[1], STREET - 0.1], [u[0], v[1], top], [u[1], v[1], top], BLOCK);
    for (let k = LOW + 1; k <= STEPS; k++) stair(along, foot(k), k === STEPS ? v[1] : foot(k + 1), y(k), top, BLOCK);
    s.box(u[0] - 0.05, u[1] + 0.05, v[0] - 0.05, v[1] + 0.05, HIGH - 0.16, HIGH, BLOCK);
  }

  // The wall below the street, its coping, iron rings and railing; in the south it turns to the water and ends at a pillar.
  const TOP = STREET + 0.1, runs = [[NORTH, N.u[0]], [S.u[1], SOUTH]];
  for (const [a, b] of runs) {
    west(a, b, WALL, QUAY, TOP - 0.18, FACE); s.box(a, b, WALL - 0.06, BACK, TOP - 0.18, TOP, SLAB);
    for (let u = a + 1; u < b - 0.4; u += 2.6) { const c = [u, WALL - 0.06, 1.02]; for (const i of range(10)) { const p = (j) => [c[0] + 0.11 * Math.sin((j * Math.PI) / 5), c[1], c[2] + 0.11 * Math.cos((j * Math.PI) / 5)]; s.beam(p(i), p(i + 1), 0.016, 0.016, IRON, 5); } }
    fence(s, [a, WALL + 0.2], [b, WALL + 0.2], TOP);
  }
  north(SOUTH, FRONT, WALL, -0.45, TOP - 0.18, FACE); s.box(SOUTH - 0.06, SOUTH + 0.7, FRONT, BACK, TOP - 0.18, TOP, SLAB); west(SOUTH, SOUTH + 0.7, FRONT, -0.45, TOP - 0.18, FACE);
  south(SOUTH + 0.7, FRONT, 0.6, -0.45, TOP - 0.18, FACE);
  fence(s, [SOUTH + 0.2, WALL + 0.2], [SOUTH + 0.2, FRONT + 0.7], TOP);
  s.box(SOUTH - 0.1, SOUTH + 0.65, FRONT - 0.05, FRONT + 0.7, TOP, TOP + 1.15, BLOCK); s.box(SOUTH - 0.16, SOUTH + 0.71, FRONT - 0.11, FRONT + 0.76, TOP + 1.15, TOP + 1.27, BLOCK);

  // Behind the wall's northern end, which stands out over the water of the map; and the ends of the map's own quay walls, higher than this coping, where openShore cuts them.
  north(NORTH, WALL, BACK, -0.45, TOP - 0.18, FACE); s.quad([-2.9, BACK, -0.45], [NORTH, BACK, -0.45], [NORTH, BACK, TOP - 0.18], [-2.9, BACK, TOP - 0.18], FACE);
  north(SOUTH - 0.02, -0.13, 0.52, TOP, STREET + 0.34, FACE); west(-3.35, -2.55, WALL - 0.02, TOP, STREET + 0.34, FACE);

  for (const [u, v] of BINS) { const g = u > PAST || v < FOOT ? QUAY : y(LOW); s.beam([u, v, g], [u, v, g + 0.85], 0.24, 0.26, BIN, 14, true); s.beam([u, v, g + 0.85], [u, v, g + 0.93], 0.28, 0.2, IRON, 14, true); }
  return PEDESTALS.map(({ u, v }) => [[u[0], v[0]], [u[1], v[0]], [u[1], v[1]], [u[0], v[1]]].map((p) => { const [x, z] = world(...p); return [x, -z]; }));
}

/** The grey-green railing: posts, a round hand rail, and panels of crossed bars with a small square in the middle. */
function fence(s, a, b, y) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / 1.5)), at = (t, h) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, y + h];
  s.beam(at(0, 1.02), at(1, 1.02), 0.035, 0.035, RAIL, 8, true); s.beam(at(0, 0.86), at(1, 0.86), 0.018, 0.018, RAIL, 4); s.beam(at(0, 0.12), at(1, 0.12), 0.018, 0.018, RAIL, 4);
  for (const i of range(n + 1)) s.beam(at(i / n, 0), at(i / n, 1.02), 0.03, 0.03, RAIL, 6);
  for (const i of range(n)) {
    const p = (t, h) => at((i + t) / n, h), q = 0.17 / (long / n), m = 0.49;
    for (const [c, d] of [[[0, 0.12], [1, 0.86]], [[0, 0.86], [1, 0.12]]]) s.beam(p(...c), p(...d), 0.012, 0.012, RAIL, 4);
    const square = [[0.5 - q, m - 0.17], [0.5 + q, m - 0.17], [0.5 + q, m + 0.17], [0.5 - q, m + 0.17]];
    for (const j of range(4)) s.beam(p(...square[j]), p(...square[(j + 1) % 4]), 0.012, 0.012, RAIL, 4);
  }
}
