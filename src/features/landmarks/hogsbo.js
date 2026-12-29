// Högsbo, after photographs in the city museum's book on the modern city: the church of 1966 in raw concrete with its bell tower standing
// free, and the heating plant of 1960 on Marklandsgatan, saw-teeth edged in copper with a south end of glass, and a round brick chimney. And the parking
// deck of Högsbohöjd, after the aerial photo. Plans and most heights are the city's survey (Baskarta); the backs are guesses.
import { paint } from '../../core/landmark-kit.js';
import { LIT, edges, lid, rect, wall } from './facade.js';

const RAW = paint('#8f8c84', 'concrete'), RAW_EDGE = paint('#7c7870', 'concrete'), FELT = paint('#4a4e50', 'roofing'), PALE = paint('#bdc3c3', 'roofing'), SLAB = paint('#8e8c86', 'step'), ASPHALT = paint('#77777a', 'step'), PAINT = paint('#c9c9c4', 0), SHEET = paint('#8b9296', 0), GLASS = paint('#4c585d', 0), IRON = paint('#2b2e30', 0), DARK = paint('#17191b', 0), AWNING = paint('#8c2f33', 0);
const COPPER = paint('#8fa693', 'copper'), YELLOW = paint('#99896c', 'brick'), CHIMNEY = paint('#8b7162', 'brick'), BRONZE = paint('#5f6b58', 'bronze'), WHITE = paint('#dcdcd6', 0);

const CHURCH = [-2165, 3987], PLANT = [-1762, 3898.2], DECK = [-3314.4, 3865.8];
const from = ([ox, oz], list) => list.map(([x, z]) => [x - ox, z - oz]);
const middle = (r) => r.reduce(([x, z], v) => [x + v[0] / r.length, z + v[1] / r.length], [0, 0]);
const TOWER = [21.5, -18.2], BELL = [2.95, 1.7, 0.45, 0.95], STACK = [10.8, -6.4]; // BELL: half its width and depth, how thick the slabs are, half the slit
// The plant's walls, both from south to north, and the deck.
const OUTER = from(PLANT, [[-1759.3, 3911], [-1764, 3908.6], [-1767.9, 3904.6], [-1770.7, 3899.9], [-1772.1, 3894.6], [-1772.1, 3889.1], [-1770.3, 3883.7]]);
const INNER = from(PLANT, [[-1754.4, 3899.2], [-1756.1, 3898.1], [-1757.5, 3896.7], [-1758.6, 3894.8], [-1759.2, 3892.8], [-1759.3, 3890.8], [-1758.8, 3888.7]]);
const TEETH = OUTER.slice(1).map((b, i) => [OUTER[i], b, INNER[i + 1], INNER[i]]);
const FLOOR = 0.55, PARK = from(DECK, [[-3267.8, 3856.6], [-3273.9, 3890.3], [-3280.6, 3889.2], [-3360.7, 3875], [-3354.8, 3841.3], [-3279.2, 3854.6], [-3273.2, 3855.7]]); // FLOOR: over the ground at the way in, just clear of the hill in the west
const from2 = ([ox, oz], list) => list.map(([[x0, z0], [x1, z1], ...rest]) => [[x0 - ox, z0 - oz], [x1 - ox, z1 - oz], ...rest]);
const WINGS = [[[-1759.3, 3911], [-1731.9, 3922.6], [0.39, -0.921], true], [[-1770.3, 3883.7], [-1758.5, 3856.3], [0.918, 0.396], false]]; // from, to, the way they face, windows?
const MIDDLE = [[[-3357.7, 3858.2], [-3342.6, 3860.9]], [[-3339.9, 3861.4], [-3321.4, 3864.7]], [[-3318.6, 3865.2], [-3286.1, 3870.9]]]; // the railing between the stairs
const HUTS = [[[-3343.3, 3865.2], [-3342, 3858.2], [-3339.5, 3858.7], [-3340.7, 3865.7]], [[-3322.1, 3868.9], [-3320.7, 3860.6], [-3318.1, 3861], [-3319.5, 3869.4]], [[-3286.9, 3875.2], [-3285.3, 3866.8], [-3282.8, 3867.3], [-3284.3, 3875.7]]];
const WAY_IN = 5, railed = (e, i) => i !== WAY_IN; // the sides of the deck: the way in is in the north-east, from the car park beside it
const behind = ([[x0, z0], [x1, z1], [nx, nz]], front = 0) => [[x0 + nx * front, z0 + nz * front], [x1 + nx * front, z1 + nz * front], [x1 - nx * 0.35, z1 - nz * 0.35], [x0 - nx * 0.35, z0 - nz * 0.35]];

export default [
  { name: 'Högsbo church', at: CHURCH, also: [[-2163, 4029]], gone: [[-2165, 4007]], origin: CHURCH, heading: 0, door: [18.5, 6], build: church,
    solids: [rect(TOWER[0] - BELL[0], TOWER[0] - BELL[3], TOWER[1] - BELL[1], TOWER[1] + BELL[1]), rect(TOWER[0] + BELL[3], TOWER[0] + BELL[0], TOWER[1] - BELL[1], TOWER[1] + BELL[1])] },
  { name: 'Heating plant', at: PLANT, origin: PLANT, heading: 0, door: [4, -4], build: plant,
    solids: [rect(STACK[0] - 1.7, STACK[0] + 1.7, STACK[1] - 1.7, STACK[1] + 1.7), ...TEETH, ...from2(PLANT, WINGS).map((w) => behind(w, 0.2))] }, // 0.2: the same walls are in the survey, and surveyed-edges.js is to leave them to us
  { name: 'Parking deck', at: DECK, origin: DECK, heading: 0, door: [38.2, -12.5], build: deck, open: true, deck: { ring: PARK, y: FLOOR },
    solids: [...[...edges(PARK).filter(railed), ...MIDDLE.map((m) => edges(from(DECK, m))[0])].map((e) => behind([e.a, e.b, e.n])), ...HUTS.map((h) => from(DECK, h))] },
];

const mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
const lip = (f, ring, y) => f.band(ring, y - 0.28, y + 0.18, 0.05, RAW_EDGE);

function church(p, f, drop) {
  const outline = from(CHURCH, [[-2154.7, 3999.4], [-2175.1, 3999.9], [-2175, 3994.7], [-2179.8, 3994.8], [-2180, 3982.1], [-2182, 3982.1], [-2182.2, 3974.1], [-2178.1, 3974], [-2178, 3975.6], [-2149.6, 3975], [-2149.5, 3983.1], [-2147.4, 3983.1], [-2147.1, 4000.1], [-2154.7, 4000.3]]);
  const LOW = 9.4, HIGH = 14.6, foot = -drop - 0.5;
  // The church hall: a closed cube over lower blocks.
  for (const e of edges(outline)) wall(f, e, foot, LOW, RAW);
  lid(f, outline, middle(outline), LOW + 0.02, PALE); lip(f, outline, LOW);
  const cube = rect(-10.5, 15.6, -12.2, 10.6);
  for (const e of edges(cube)) wall(f, e, e.n[0] > 0.5 || e.n[1] < -0.5 ? foot : LOW, HIGH, RAW);
  lid(f, cube, middle(cube), HIGH + 0.02, PALE); lip(f, cube, HIGH);
  for (const e of edges(cube)) for (const y of [4.1, 7.6, 11.1]) f.block(...mid(e), ...e.n, e.len - 0.1, y, y + 0.035, 0.012, RAW_EDGE); // joints between the lifts of concrete
  // One opening at the ground, with panes set deep.
  f.window(17.7, 9.2, 1, 0, 0.5, 5.4, 2.9, { frame: IRON, fw: 0.08, out: 0.02, bars: [4, 0], bar: IRON, depth: 0.4, glass: LIT, lit: 0.6 });

  // The parish rooms run south from it: glass at the ground, a row of windows high up under red awnings.
  const PARISH = 7.6, hall = from(CHURCH, [[-2169.6, 4013], [-2156.8, 4012.7], [-2156.3, 4043.9], [-2169.1, 4044.1]]);
  for (const e of edges(hall)) {
    wall(f, e, foot, PARISH, RAW);
    if (Math.abs(e.n[0]) < 0.5) continue; // the long sides, east and west
    const n = Math.floor((e.len - 1) / 2.6), y0 = p.ground(...mid(e).map((v, i) => v + e.n[i] * 1.5));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = e.a[0] + (e.b[0] - e.a[0]) * t, z = e.a[1] + (e.b[1] - e.a[1]) * t;
      if (e.n[0] > 0) f.window(x, z, ...e.n, y0 + 0.5, 2.1, 2.1, { frame: IRON, fw: 0.08, out: 0.02, bars: [1, 0], bar: IRON, depth: 0.35, lit: 0.5 });
      if (PARISH - 1.9 > y0 + 3) f.window(x, z, ...e.n, PARISH - 1.9, 2.2, 1.05, { frame: IRON, fw: 0.06, out: 0.02, bars: [1, 0], bar: IRON, depth: 0.25, lit: 0.4 });
    }
    if (e.n[0] > 0) { const m = mid(e); f.block(m[0] + 0.02, m[1], ...e.n, e.len - 2, PARISH - 0.95, PARISH - 0.72, 0.75, AWNING); }
  }
  lid(f, hall, middle(hall), PARISH + 0.02, PALE); lip(f, hall, PARISH);
  // Between hall and church an open court; on its west side a canopy on posts under dark felt (surveyed).
  const cover = from(CHURCH, [[-2175.1, 3999.9], [-2170.1, 3999.8], [-2169.95, 4013.3], [-2174.9, 4013.4]]), under = p.ground(...middle(cover)) + 3.4;
  lid(f, cover, middle(cover), under + 0.24, FELT);
  p.block(cover[0][0], cover[1][0], under, under + 0.2, cover[0][1], cover[2][1], RAW_EDGE);
  for (const x of [cover[0][0] + 0.3, cover[1][0] - 0.3]) for (let k = 0; k < 4; k++) p.box(0.16, under + drop + 0.5, 0.16, IRON, x, (under - drop - 0.5) / 2, cover[0][1] + 0.8 + k * 4);
  for (const [x, z, a, h, roof] of [[2, 34, 2.4, 1.3, PARISH], [-14, 0, 2.2, 1.2, LOW]]) p.box(a, h, a * 0.8, RAW_EDGE, x, roof + h / 2, z);

  // The bell tower: two bent slabs of concrete with a slit right through between them, open at the top where the bells hang. Plan and height are surveyed (30 m).
  const [tx, tz] = TOWER, g = p.ground(tx, tz), H = g + 30.1, B = H - 5.5, [W, D, T, S] = BELL;
  const slab = (x0, x1, z0, z1, y0, y1, hex = RAW) => p.block(tx + x0, tx + x1, y0, y1, tz + z0, tz + z1, hex);
  const down = g - 1.5;
  for (const s of [-1, 1]) {
    const x = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    slab(...x(W - T, W), -D, D, down, H);
    for (const [z0, z1] of [[-D, -D + T], [D - T, D]]) slab(...x(S, W - T), z0, z1, down, H);
  }
  slab(-W, W, -D, D, H - 0.35, H + 0.05, PALE);
  for (const [y, r] of [[B + 3.2, 0.75], [B + 1.2, 0.55]]) { p.box((W - T) * 2 + 0.1, 0.14, 0.14, IRON, tx, y + r * 0.7, tz); p.cyl(r * 0.45, r, r * 1.25, 14, BRONZE, tx, y, tz); }
}

/**
 * Six saw-teeth in a fan round a lawn that lies 3 m below the road behind them. The roof's outline and its inner height are surveyed (Baskarta), the outer height
 * is read off the photo and the shadow in the aerial photo; the south end is the photo's, the other walls are guesses.
 */
function plant(p, f, drop) {
  const foot = -drop - 0.5, LAWN = p.ground(5, -4), RIM = LAWN + 7, EAVE = LAWN + 3.5, N = OUTER.length - 1, CUT = [1.15, 0.5], OVER = 0.55; // CUT: how far each tooth falls to the next one, at the rim and at the eave
  const out = ([x, z], [x1, z1], by) => { const l = Math.hypot(x - x1, z - z1); return [x + ((x - x1) / l) * by, z + ((z - z1) / l) * by]; };
  const V = ([x, z], y) => [x, y, z];
  for (let i = 0; i < N; i++) {
    const a = out(OUTER[i], INNER[i], OVER), b = out(OUTER[i + 1], INNER[i + 1], OVER), c = out(INNER[i + 1], OUTER[i + 1], OVER), d = out(INNER[i], OUTER[i], OVER);
    const low = [RIM - CUT[0], EAVE - CUT[1]], south = [(a[1] - d[1]) * -1, (a[0] - d[0])], l = Math.hypot(...south), n = [south[0] / -l, 0, south[1] / -l]; // n: across the ridge, to the south
    if (n[2] < 0) { n[0] = -n[0]; n[2] = -n[2]; }
    f.quad(FELT, V(a, RIM), V(b, low[0]), V(c, low[1]), V(d, EAVE), [0, 1, 0]);
    f.quad(FELT, V(a, RIM - 0.25), V(b, low[0] - 0.25), V(c, low[1] - 0.25), V(d, EAVE - 0.25), [0, -1, 0]);
    // The high edge: a broad board of copper with a narrow top, over the roof of the tooth before.
    const deep = i ? [CUT[0], CUT[1]] : [0.75, 0.75], A = [a[0] + n[0] * 0.12, a[1] + n[2] * 0.12], D = [d[0] + n[0] * 0.12, d[1] + n[2] * 0.12], B = [a[0] - n[0] * 0.2, a[1] - n[2] * 0.2], C = [d[0] - n[0] * 0.2, d[1] - n[2] * 0.2];
    for (const side of [n, n.map((v) => -v)]) f.quad(COPPER, V(A, RIM - deep[0]), V(D, EAVE - deep[1]), V(D, EAVE + 0.12), V(A, RIM + 0.12), side);
    f.quad(COPPER, V(A, RIM + 0.12), V(D, EAVE + 0.12), V(C, EAVE + 0.12), V(B, RIM + 0.12), [0, 1, 0]);
    // Copper along the rim and the eave as well.
    const boards = [[a, b, RIM, low[0], out(a, d, 1)], [d, c, EAVE, low[1], out(d, a, 1)]]; // from, to, their heights, a point outside
    if (i === N - 1) boards.push([[b[0], b[1] - 0.12], [c[0], c[1] - 0.12], low[0], low[1], [b[0], b[1] - 1]]); // clear of the wall under it
    for (const [P, Q, hp, hq, [x, z]] of boards) for (const side of [1, -1]) f.quad(COPPER, V(P, hp - 0.4), V(Q, hq - 0.4), V(Q, hq + 0.1), V(P, hp + 0.1), [(x - P[0]) * side, 0, (z - P[1]) * side]);
    const away = [OUTER[i][0] - INNER[i][0], OUTER[i][1] - INNER[i][1]];
    f.quad(YELLOW, V(OUTER[i], foot), V(OUTER[i + 1], foot), V(OUTER[i + 1], low[0] - 0.2), V(OUTER[i], RIM - 0.2), [away[0], 0, away[1]]);
    f.quad(YELLOW, V(INNER[i], foot), V(INNER[i + 1], foot), V(INNER[i + 1], low[1]), V(INNER[i], EAVE - 0.05), [-away[0], 0, -away[1]]);
  }
  f.quad(YELLOW, V(OUTER[N], foot), V(INNER[N], foot), V(INNER[N], EAVE - CUT[1]), V(OUTER[N], RIM - CUT[0] - 0.2), [0, 0, -1]);
  // The south end: glass from the ground to the roof between white bars.
  const o = OUTER[0], q = INNER[0], len = Math.hypot(o[0] - q[0], o[1] - q[1]), M = 14, at = (t) => [q[0] + (o[0] - q[0]) * t, q[1] + (o[1] - q[1]) * t], top = (t) => EAVE - 0.5 + (RIM - EAVE) * t, base = (t) => p.ground(...at(t)) + 0.3;
  const { n } = edges(TEETH[0])[3];
  for (let i = 0; i <= M; i++) {
    const t = i / M, u = (i + 1) / M;
    if (i < M) {
      f.quad(YELLOW, V(at(t), foot), V(at(u), foot), V(at(u), base(u)), V(at(t), base(t)), [n[0], 0, n[1]]);
      f.quad(LIT, V(at(t), base(t)), V(at(u), base(u)), V(at(u), top(u)), V(at(t), top(t)), [n[0], 0, n[1]]);
    }
    f.block(...at(t), ...n, 0.13, base(t), top(t), 0.12, WHITE);
  }
  for (const y of [2.3, 4.6]) { // across, at the height of the floors inside; only where there is glass
    const free = Array.from({ length: M }, (_, i) => (i + 0.5) / M).filter((t) => top(t) > LAWN + y + 0.2 && base(t) < LAWN + y - 0.2);
    for (const t of free) f.block(...at(t), ...n, len / M, LAWN + y, LAWN + y + 0.1, 0.1, WHITE);
  }
  // Doors and windows on the side of the lawn.
  for (let i = 1; i < N; i++) {
    const e = edges(TEETH[i])[2], m = mid(e), door = i === 3, y = p.ground(m[0] + e.n[0], m[1] + e.n[1]);
    f.window(...m, ...e.n, y + (door ? 0.05 : 1), 1.3, door ? 2.1 : 1.2, { frame: IRON, fw: 0.07, out: 0.02, bars: [1, 0], bar: IRON, lit: 0.4 });
  }
  // The walls that hold up the road behind, running out from both ends: brick, the southern one with a row of windows.
  for (const [[x0, z0], [x1, z1], face, windows] of from2(PLANT, WINGS)) {
    const w = Math.hypot(x1 - x0, z1 - z0), many = Math.ceil(w / 3), P = (t) => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t], h = (t) => Math.max(LAWN + 3.1 - 1.4 * t, p.ground(...P(t)) + 0.5);
    for (let i = 0; i < many; i++) {
      const a = P(i / many), b = P((i + 1) / many), ha = h(i / many), hb = h((i + 1) / many), t = 0.35, A = [a[0] - face[0] * t, a[1] - face[1] * t], B = [b[0] - face[0] * t, b[1] - face[1] * t];
      f.quad(YELLOW, V(a, foot), V(b, foot), V(b, hb), V(a, ha), [face[0], 0, face[1]]); f.quad(YELLOW, V(A, foot), V(B, foot), V(B, hb), V(A, ha), [-face[0], 0, -face[1]]);
      f.quad(COPPER, V(a, ha), V(b, hb), V(B, hb), V(A, ha), [0, 1, 0]);
      const m = P((i + 0.5) / many), y = p.ground(m[0] + face[0], m[1] + face[1]);
      if (windows && i < many * 0.6 && ha - y > 2.3) f.window(...m, ...face, y + 1.1, 1.2, 0.8, { frame: WHITE, fw: 0.07, out: 0.02, bars: [1, 0], bar: WHITE, lit: 0.3 });
    }
    for (const [x, z, t] of [[x0, z0, 0], [x1, z1, 1]]) { const back = [x - face[0] * 0.35, z - face[1] * 0.35], to = t ? 1 : -1; f.quad(YELLOW, V([x, z], foot), V(back, foot), V(back, h(t)), V([x, z], h(t)), [(x1 - x0) * to, 0, (z1 - z0) * to]); }
  }
  // The chimney: 3.5 m across at the foot and 39 m high, surveyed.
  const [cx, cz] = STACK, g = p.ground(cx, cz), H = g + 39;
  p.cyl(1.32, 1.75, H - g + 1, 28, CHIMNEY, cx, (H + g - 1) / 2, cz);
  for (const y of [H - 0.9, H - 0.25]) p.cyl(1.45, 1.45, 0.3, 28, y > H - 0.5 ? IRON : CHIMNEY, cx, y, cz);
  p.cyl(1.05, 1.05, 0.12, 20, DARK, cx, H - 0.06, cz);
}

/** Parking deck, -3314,3866: its top is surveyed level with the street in the east, and up to 3 m above the ground elsewhere (less in the game, whose hill is smoother). */
function deck(p, f, drop) {
  const Y = FLOOR, foot = -drop - 0.5, walls = edges(PARK);
  for (const e of walls) wall(f, e, foot, Y, SLAB);
  p.bare(PARK[0], PARK[1], PARK[3], PARK[4]); // no grass through the floor
  lid(f, PARK, [0, 0], Y, ASPHALT);
  const { a, b, n } = walls[WAY_IN], slope = ([x, z]) => [x + n[0] * 3, p.ground(x + n[0] * 3, z + n[1] * 3) + 0.02, z + n[1] * 3];
  f.quad(ASPHALT, [a[0], Y, a[1]], [b[0], Y, b[1]], slope(b), slope(a), [0, 1, 0]); // features/deck-ramps.js raises the ground under it
  // A kerb and a railing round it, and a railing along the middle between the stairs (all surveyed; what they look like is a guess).
  /** A bar between a and b, `off` metres to the side of them, seen from both sides. */
  const bar = (e, off, y0, y1, d, hex) => {
    const [x, z] = mid(e), [nx, nz] = e.n;
    f.block(x - nx * (off + d), z - nz * (off + d), nx, nz, e.len, Y + y0, Y + y1, d, hex); f.block(x - nx * off, z - nz * off, -nx, -nz, e.len, Y + y0, Y + y1, d, hex);
  };
  const railing = (e) => {
    bar(e, 0.1, 0.6, 0.64, 0.03, IRON); bar(e, 0.1, 1.02, 1.08, 0.05, IRON);
    const many = Math.round(e.len / 2.5);
    for (let i = 0; i <= many; i++) { const t = i / many; p.box(0.05, 1.05, 0.05, IRON, e.a[0] + (e.b[0] - e.a[0]) * t - e.n[0] * 0.12, Y + 0.52, e.a[1] + (e.b[1] - e.a[1]) * t - e.n[1] * 0.12); }
  };
  for (const e of walls.filter(railed)) { bar(e, 0, 0, 0.25, 0.3, SLAB); railing(e); }
  for (const line of MIDDLE) railing(edges(from(DECK, line))[0]);
  // Bays along the long sides, on both sides of the middle and along the street, as in the aerial photo.
  const along = [Math.cos(0.1752), Math.sin(0.1752)], across = [-along[1], along[0]], P = (u, v) => [u * along[0] - v * along[1], u * along[1] + v * along[0]]; // u: the long way, to the east
  const line = (u, v, side) => f.block(...P(u, v), ...side, 0.1, Y - 0.02, Y + 0.015, 4.9, PAINT);
  for (let u = -42; u <= 28; u += 2.5) for (const v of [-16.6, -4.9, 0, 11.7]) line(u, v, across);
  for (let v = -9; v <= 15; v += 2.5) line(39, v, along);
  // Three stairs down, each under a sloping roof of sheet.
  for (const h of HUTS) {
    const r = from(DECK, h), c = middle(r), brim = p.grow(r, 0.25), top = (x, z) => Y + 2.9 + ((c[1] - z) / 4.2) * 0.45, high = (x, z) => top(x, z) + 0.12;
    for (const e of edges(r)) wall(f, e, Y - 0.1, high, e.n[1] > 0.7 ? GLASS : SHEET);
    lid(f, brim, c, high, SHEET); f.quad(SHEET, ...brim.map(([x, z]) => [x, top(x, z), z]), [0, -1, 0]);
    for (const e of edges(brim)) wall(f, e, top, high, SHEET);
  }
}
