// The hospital in Carlandersparken: the house of 1927 with its copper dome, a long wing under tiles and a low one across the court, and the
// two wings of 2019 on the other side of it, with a bridge of glass between. Outline and roofs off the city's aerial photo, walls off published
// photos, heights off the architects' published section; docs/reference/carlanderska.md says what is a guess.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { piece, slopes } from './lyckholms.js';
import { at } from './school-jarntorget.js';

const OLD = paint('#9a7a6d', 'brick'), NEW = paint('#a98071', 'brick'), RUBBLE = paint('#8d867c', 'granite'), STONE = paint('#cbbfa6', 'granite'), CREAM = paint('#ddd5c0', 0);
const TILE = paint('#bd7552', 'tile'), GREEN = paint('#86b3a0', 'copper'), BROWN = paint('#5f5450', 'copper'), DARK = paint('#4f4b4a', 0), BELL = paint('#5c6668', 'copper'), HIPS = paint('#686d71', 0), SLATE = paint('#414b53', 0), CLOTH = paint('#dcdad2', 0), TABLE = paint('#8b7a66', 0), IRON = paint('#2f3133', 0), LOUVRE = paint('#4d5f55', 0), PANE = paint('#7f979c', 0), RHOMB = paint('#6b7a7c', 0);
const CLINKER = paint('#b98a6e', 'step'), GRAVEL = paint('#a3968b', 0), BARK = paint('#4a3a32', 0), KERB = paint('#a9a69e', 'granite'), PAVED = paint('#aeaaa1', 'step'), LEAVES = paint('#66803c', 0), HEDGE = paint('#47582f', 0);

export default [
  { name: 'Carlanderska', at: [1328, 1685], origin: [1311, 1659], heading: 26.8, door: [35, 6], solids: [rect(4.4, 42.4, 56.2, 70.8), rect(42.4, 63.6, 55.4, 70)], build },
];

const white = { frame: CREAM, bar: CREAM, fw: 0.1, out: 0.04, depth: 0.12, bars: [1, 2], lit: 0.25 };
const dark = { frame: IRON, bar: IRON, fw: 0.08, out: 0.03, depth: 0.2, bars: [1, 0], lit: 0.3 };

function build(p, f, drop, ground) {
  modern(p, f, drop);
  longWing(p, f, drop);
  tower(p, f, drop);
  terrace(p, f, drop);
  north(p, f, drop);
  low(p, f, drop);
  bridge(p, f, ground);
  court(p, f, ground);
  cafe(p, f, ground);
}

/** Tall boxes with louvres that stand flush with the wall and cut the eaves. Behind each a flat roof runs back until the slope reaches it. */
function louvres(p, e, us, eave) {
  for (const u of us) {
    piece(p, e, u - 1.15, u + 1.15, eave - 0.9, eave + 1.8, 0.3, 0.04, BROWN); piece(p, e, u - 1.15, u + 1.15, eave - 0.1, eave + 1.86, 5.6, 0.06, SLATE);
    piece(p, e, u - 0.98, u + 0.98, eave - 1.05, eave + 1.72, 0, 0.09, LOUVRE);
    for (let y = eave - 0.95; y < eave + 1.7; y += 0.24) piece(p, e, u - 0.98, u + 0.98, y, y + 0.07, 0, 0.14, DARK);
  }
}

/** 2019: two wings at right angles, four floors of red brick, dark roofs that hardly show from below. */
function modern(p, f, drop) {
  const EAVE = 14, TOP = 17, ring = [[-3.6, -17.4], [29.4, -17.4], [29.4, 0], [18.2, 0], [18.2, 43], [-0.1, 43], [-0.1, 0], [-3.6, 0]], [nn, ee, , court, south, west, , ww] = edges(ring);
  f.walls(ring, -drop, EAVE, NEW); f.band(ring, EAVE - 0.05, EAVE + 0.12, 0.08, BROWN);
  slopes(f, p, -3.6, 29.4, -17.4, 0, EAVE + 0.1, TOP, 'x', SLATE, 0.05); slopes(f, p, -0.1, 18.2, -8.7, 43, EAVE + 0.1, TOP, 'z', SLATE, 0.05);
  p.box(0.8, 0.14, 51.5, BROWN, 9.05, TOP + 0.04, 17.25); // the ridge
  for (const [x, s] of [[-3.6, -1], [29.4, 1]]) f.tri(NEW, [x, EAVE, -17.4], [x, EAVE, 0], [x, TOP, -8.7], [s, 0, 0]);
  f.tri(NEW, [-0.1, EAVE, 43], [18.2, EAVE, 43], [9.05, TOP, 43], [0, 0, 1]);
  // Windows stand in rows, but not one above the other: every floor skips some of its own.
  const rows = (e, n, skips, foot) => {
    f.row(e, n, foot ? 0.15 : 0.9, foot ? 2 : 1.7, foot ? 2.9 : 1.9, { ...dark, bars: [1, 0], skip: (i) => skips[0].includes(i) });
    f.row(e, n, 4.2, 1.8, 1.9, { ...dark, skip: (i) => skips[1].includes(i) });
    f.row(e, n, 7.6, 1.7, 1.8, { ...dark, skip: (i) => skips[2].includes(i) });
  };
  rows(court, 12, [[], [3, 7, 8], [1, 2, 4, 6, 7, 9, 11]], true); rows(west, 12, [[2], [], [4, 8]], true); rows(nn, 8, [[0], [], []]);
  rows(ee, 4, [[0, 1, 2, 3], [0, 3], [0, 3]]); f.window(...at(ee, 8.7), ...ee.n, 11.6, 1.2, 1.6, dark);
  rows(edges(rect(18.2, 29.4, -17.4, 0))[2], 3, [[], [], []]);
  // Down the slope the western walls have a floor more: the restaurant, all glass.
  if (drop > 1) for (const e of [west, ww]) f.row(e, e === west ? 9 : 4, -2.9, 2.6, 2.4, { ...dark, bars: [2, 0], lit: 0.6 });
  f.row(ww, 4, 4.1, 2.1, 2.5, { ...dark, skip: (i) => i === 0 }); f.window(...at(ww, 8.7), ...ww.n, 7.8, 1.8, 2, dark); f.window(...at(ww, 8.7), ...ww.n, 11.4, 1.5, 1.7, dark);
  piece(p, ww, 3.4, 14, 3.7, 3.95, 0, 1.5, BROWN); piece(p, ww, 3.4, 14, 4.9, 4.97, -1.42, 1.5, IRON); for (let u = 3.4; u <= 14; u += 0.35) piece(p, ww, u - 0.015, u + 0.015, 3.95, 4.9, -1.44, 1.48, IRON);
  f.row(south, 4, 0.9, 1.6, 1.9, { ...dark, skip: (i) => i > 0 }); f.row(south, 4, 4.2, 1.7, 1.9, dark); f.row(south, 4, 7.6, 1.6, 1.8, { ...dark, skip: (i) => i === 2 });
  const boxes = [9.3, 14.7, 20.1, 25.5, 31, 36.4, 41.8]; // off the aerial photo, as all of them are
  louvres(p, court, boxes, EAVE); louvres(p, west, boxes.map((z) => 43 - z), EAVE); louvres(p, nn, [2.3, 6.5, 10.6, 14.5, 18.5, 22.6, 26.8], EAVE); louvres(p, edges(rect(18.2, 29.4, -17.4, 0))[2], [2.1, 6.1], EAVE);
}

/** 1927: four floors of brick under orange tiles, a row of small copper dormers on each side and copper along the ridge. */
function longWing(p, f, drop) {
  const x0 = 42.4, x1 = 56, z0 = -9, z1 = 58, EAVE = 11.6, TOP = 17.2, ring = rect(x0, x1, z0, z1), [, east, , west] = edges(ring), m = (x0 + x1) / 2;
  f.walls(ring, -drop, EAVE, OLD); piece(p, east, 0, east.len, -drop, 0.7, 0, 0.1, RUBBLE); piece(p, west, 0, west.len, -drop, -0.9, 0, 0.1, RUBBLE); f.band(ring, EAVE - 0.18, EAVE, 0.45, BROWN);
  f.hip(x0, x1, z0, z1, EAVE, TOP, TILE, { over: 0.5, end: 0, wall: OLD }); f.block(m, z1, 0, 1, 0.5, TOP - 0.1, TOP + 0.15, 0.01, GREEN);
  p.box(0.7, 0.16, z1 - z0, GREEN, m, TOP + 0.02, (z0 + z1) / 2);
  for (const [e, n] of [[west, 20], [east, 20]]) {
    f.row(e, n, 1.2, 1.05, 1.7, { ...white, arch: 0.25 });
    for (const y of [4.4, 7.2]) f.row(e, n, y, 1.1, 1.8, { ...white, skip: (i) => e === west && (i === 8 || i === 9) }); // there the bridge arrives
    f.row(e, n, 9.8, 1, 1.2, { ...white, bars: [1, 1] });
    if (e === east && drop > 3) f.row(e, n, -2.8, 1, 1.5, white);
  }
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) {
    const x = m + s * 4.6, z = -3.5 + i * 6.3, y = EAVE + ((x1 + 0.5 - m - 4.6) * (TOP - EAVE)) / (x1 + 0.5 - m) + 0.1;
    f.dormer(x, z, s, 0, y, 1.2, 1.15, 1.2, GREEN, GREEN, { rise: 0.6, frame: CREAM, bar: CREAM });
  }
}

/** The square tower under a bell of copper, a lantern with eight arched openings, a ball and a vane. */
function tower(p, f, drop) {
  const x0 = 43.6, x1 = 60.9, z0 = -26.4, z1 = -8.6, T = 16.6, ring = rect(x0, x1, z0, z1), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const oct = (h, cut) => [[-h + cut, -h], [h - cut, -h], [h, -h + cut], [h, h - cut], [h - cut, h], [-h + cut, h], [-h, h - cut], [-h, -h + cut]].map(([x, z]) => [cx + x, cz + z]);
  f.walls(ring, -drop, T, OLD); f.band(ring, -drop, 0.8, 0.12, RUBBLE); f.band(ring, T - 0.55, T - 0.1, 0.12, CREAM); f.band(ring, T - 0.1, T + 0.1, 0.5, BROWN);
  for (const e of edges(ring)) {
    f.row(e, 6, T - 2, 0.85, 1, { ...white, bars: [1, 1] });
    f.row(e, 5, 10.6, 0.35, 1.3, { ...white, bars: [0, 0], skip: (i) => i === 2 }); f.row(e, 4, 7.2, 0.5, 1.2, { ...white, bars: [0, 1] }); f.row(e, 4, 3.8, 1, 1.7, white); f.row(e, 4, 1, 1, 1.6, white);
  }
  const bell = [[9.3, 0.5, T + 0.1], [8.35, 1.2, 17.3], [8.1, 2.2, 18.8], [7.7, 2.8, 20.8], [6.9, 2.9, 22.7], [5.6, 2.5, 24.2], [4, 1.9, 25.2], [2.7, 1.1, 25.8]];
  for (let i = 1; i < bell.length; i++) f.slope(oct(bell[i - 1][0], bell[i - 1][1]), oct(bell[i][0], bell[i][1]), bell[i - 1][2], bell[i][2], BELL);
  // Standing seams, and a dormer with a round top on every side.
  for (let i = 1; i < bell.length; i++) for (const [ux, uz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = -4; k <= 4; k++) {
    const P = ([h, cut, y]) => { const w = (h - cut) * (k / 4.5); return [cx + ux * h - uz * w, y + 0.03, cz + uz * h + ux * w]; };
    p.limb(P(bell[i - 1]), P(bell[i]), 0.035, 0.035, BELL, 3);
  }
  for (const [ux, uz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) f.dormer(cx + ux * 8.2, cz + uz * 8.2, ux, uz, 18.2, 1.7, 2.1, 1.6, BELL, BELL, { rise: 0.8, frame: CREAM, bar: CREAM });
  const round = oct(2.35, 1.38), L = edges(round); f.walls(round, 25.7, 30.6, BELL); f.band(round, 25.8, 26.3, 0.3, BELL); f.band(round, 30.2, 30.6, 0.35, BELL);
  for (const e of L) f.window(...at(e, e.len / 2), ...e.n, 26.9, 0.85, 2.7, { ...white, frame: BELL, bar: BELL, arch: true, lit: 0 });
  const cap = [[2.6, 1.52, 30.6], [2.35, 1.38, 31.6], [1.8, 1.05, 32.6], [0.8, 0.47, 33.4], [0.25, 0.14, 34]];
  for (let i = 1; i < cap.length; i++) f.slope(oct(cap[i - 1][0], cap[i - 1][1]), oct(cap[i][0], cap[i][1]), cap[i - 1][2], cap[i][2], BELL);
  p.cyl(0.14, 0.2, 1, 8, BELL, cx, 34.3, cz); for (const [r, y] of [[0.35, 34.75], [0.6, 35.05], [0.6, 35.35]]) p.cyl(y > 35.2 ? 0.3 : r, r, 0.32, 10, BELL, cx, y, cz);
  p.cyl(0.05, 0.08, 4.4, 6, IRON, cx, 37.6, cz); p.box(1.1, 0.35, 0.05, IRON, cx + 0.5, 38.9, cz);
}

/** Between the tower and the new wing: a hall with arched doors behind a row of columns, a terrace with a balustrade on top. */
function terrace(p, f, drop) {
  const x0 = 29.4, x1 = 43.6, z0 = -14.4, z1 = -5.6, T = 4.6, hall = rect(x0, x1, z0, z1), deck = rect(x0, x1, z0 - 1.5, z1 + 1.5), E = edges(hall), D = edges(deck);
  f.walls(hall, -drop, T, OLD); p.prism(deck, T - 0.7, T, STONE, STONE); p.prism(p.grow(deck, -0.5), T, T + 0.03, CLINKER, CLINKER); f.band(deck, T - 0.05, T + 0.12, 0.18, STONE);
  for (const [e, d] of [[E[0], D[0]], [E[2], D[2]]]) {
    f.row(e, 4, 0, 2, 3.4, { ...dark, arch: true, bars: [2, 2], door: false, lit: 0.8, skip: (i) => i === (e === E[2] ? 3 : 0) });
    for (let i = 0; i < 5; i++) { const [x, z] = at(d, 0.5 + (i * (d.len - 1)) / 4), c = [x - d.n[0] * 0.4, z - d.n[1] * 0.4]; p.cyl(0.27, 0.32, T - 0.9, 12, STONE, c[0], (T - 0.9) / 2, c[1]); p.box(0.85, 0.22, 0.85, STONE, c[0], T - 0.8, c[1]); p.box(0.85, 0.25 + drop, 0.85, STONE, c[0], 0.1 - drop / 2, c[1]); }
    piece(p, d, 0, d.len, T + 0.95, T + 1.1, 0.3, 0, STONE);
    for (let u = 0.2; u < d.len; u += 0.42) { const [x, z] = at(d, u); p.cyl(0.05, 0.09, 0.85, 6, STONE, x - d.n[0] * 0.15, T + 0.53, z - d.n[1] * 0.15); }
  }
}

/** The house towards Korsvägen, dark hipped roof with a green finial, and the low part under green copper that joins it to the tower. */
function north(p, f, drop) {
  const main = rect(37, 59.8, -60.8, -43.2), link = rect(41, 58.6, -43.2, -26.4), E = edges(main), K = edges(link), T = 7.4, S = 6;
  f.walls(main, -drop, T, OLD); f.band(main, -drop, 0.9, 0.12, RUBBLE); f.band(main, T - 0.4, T, 0.5, DARK);
  const lip = p.grow(main, 0.5), brow = p.grow(main, -1.6), peak = p.grow(main, -6.6); // a steep foot with dormers, then flatter
  f.slope(lip, brow, T - 0.02, T + 2.8, HIPS); f.slope(brow, peak, T + 2.8, T + 4.4, HIPS); f.hip(43.6, 53.2, -54.2, -49.8, T + 4.4, T + 5.4, HIPS, { over: 0 });
  p.cyl(0.9, 1.1, 1, 8, GREEN, 48.4, T + 5.6, -52); p.cyl(0.25, 0.8, 0.9, 10, GREEN, 48.4, T + 6.5, -52); p.cyl(0.5, 0.25, 0.4, 10, GREEN, 48.4, T + 7.1, -52); p.cyl(0.06, 0.5, 0.5, 10, GREEN, 48.4, T + 7.5, -52); p.cyl(0.04, 0.05, 1.4, 6, GREEN, 48.4, T + 8.3, -52);
  E.forEach((e, i) => {
    const n = i % 2 ? 6 : 8; f.row(e, n, 4.2, 1.2, 2.1, { ...white, bars: [1, 3] }); f.row(e, n, 1, 1.1, 1.6, white);
    for (let k = 0; k < 4; k++) { const [x, z] = at(e, ((k + 0.5) * e.len) / 4); f.dormer(x - e.n[0] * 0.45, z - e.n[1] * 0.45, ...e.n, T + 0.9, 1.2, 1.2, 1.4, HIPS, HIPS, { rise: 0.55, frame: CREAM, bar: CREAM }); }
  });
  f.walls(link, -drop, S, OLD); f.band(link, -drop, 0.9, 0.12, RUBBLE); f.band(link, S - 0.2, S, 0.4, GREEN); slopes(f, p, 41, 58.6, -43.2, -26.4, S + 0.05, S + 2.4, 'z', GREEN, 0.4);
  for (const e of [K[1], K[3]]) { f.row(e, 6, 3.4, 1.1, 1.8, white); f.row(e, 6, 0.9, 1, 1.5, white); }
}

/** One floor under steep tiles across the southern end of the court, a short arm along the new wing, and a taller end under green copper. */
function low(p, f, drop) {
  const S = 3.3, R = 9.3, body = rect(4.4, 42.4, 56.2, 70.8), arm = rect(4.2, 13.5, 43, 58), end = rect(42.4, 63.6, 55.4, 70), B = edges(body), A = edges(arm), N = edges(end), T = 8.6;
  f.walls(body, -drop, S, OLD); f.band(body, -drop, 0.4, 0.08, RUBBLE); f.walls(arm, -drop, S, OLD); f.band(body, S - 0.12, S, 0.4, GREEN); f.band(arm, S - 0.12, S, 0.4, GREEN);
  f.hip(4.4, 42.4, 56.2, 70.8, S, R, TILE, { over: 0.45, end: 0, wall: OLD }); f.hip(4.2, 13.5, 43, 63.5, S, S + 4.4, TILE, { over: 0.45, end: 0, wall: OLD });
  const small = { ...white, bars: [2, 1] };
  f.row(B[0], 13, 1.1, 1.3, 1.2, { ...small, skip: (i) => i > 9 }); f.row(B[2], 13, 1.1, 1.3, 1.2, small); f.row(A[3], 5, 1.1, 1.2, 1.2, small); f.row(A[1], 4, 1.1, 1.2, 1.2, small); f.row(B[3], 4, 1.1, 1.2, 1.3, small);
  for (const x of [17, 26, 35]) { p.box(0.9, 1.5, 0.9, GREEN, x, R + 0.4, 63.5); p.box(1.1, 0.14, 1.1, GREEN, x, R + 1.2, 63.5); } // vents on the ridge
  f.dormer(22, 58.4, 0, -1, S + 1.9, 2.3, 2.1, 3.4, OLD, GREEN, { rise: 1.7, frame: CREAM, bar: CREAM }); f.dormer(22, 68.6, 0, 1, S + 1.9, 1.6, 1.4, 2, GREEN, GREEN, { frame: CREAM, bar: CREAM }); f.dormer(33, 58.6, 0, -1, S + 2.1, 1.2, 1.1, 1.5, GREEN, GREEN, { frame: CREAM, bar: CREAM });
  f.walls(end, -drop, T, OLD); f.band(end, -drop, 0.8, 0.12, RUBBLE); f.band(end, T - 0.2, T, 0.45, GREEN); f.hip(42.4, 63.6, 55.4, 70, T, T + 4.2, GREEN, { over: 0.5 });
  N.forEach((e, i) => { const n = i % 2 ? 4 : 6; f.row(e, n, 5.2, 1.1, 1.8, white); f.row(e, n, 1.6, 1.1, 1.8, white); });
}

/** The bridge across the court: glass with a pattern of rhombs, boards of copper below, one straight pillar and one like a V. */
function bridge(p, f, ground) {
  const x0 = 18.1, x1 = 42.5, z0 = 26.2, z1 = 30, Y = 5.1, T = 9, n = 14, step = (x1 - x0) / n;
  const slab = rect(x0, x1, z0 + 0.03, z1 - 0.03); p.prism(slab, Y, Y + 0.25, BROWN, BROWN); p.prism(slab, T - 0.2, T, DARK, DARK);
  for (const [z, s] of [[z0, -1], [z1, 1]]) {
    f.quad(PANE, [x0, Y + 0.2, z], [x1, Y + 0.2, z], [x1, T - 0.1, z], [x0, T - 0.1, z], [0, 0, s]);
    for (let i = 0; i <= n; i++) p.box(0.06, T - Y, 0.08, IRON, x0 + i * step, (Y + T) / 2, z + s * 0.02);
    for (const y of [Y + 0.7, Y + 1.7, T - 0.75]) p.box(x1 - x0, 0.05, 0.06, IRON, (x0 + x1) / 2, y, z + s * 0.02);
    for (let i = 0; i < n * 2; i++) for (const [k, y] of [[0, Y + 0.6], [1, Y + 1.75], [0, T - 0.95]]) { // rhombs printed on the glass
      if ((i * 7 + k * 3 + Math.round(y)) % 5 < 2) continue;
      const x = x0 + ((i + 0.5 + k * 0.5) * step) / 2, q = (u, v) => [x + u, y + v, z + s * 0.012];
      if (x > x0 + 0.9 && x < x1 - 0.9) f.quad(RHOMB, q(-0.8, 0), q(0, -0.36), q(0.8, 0), q(0, 0.36), [0, 0, s]);
    }
  }
  const foot = (x) => ground(x, 28.1) - 0.3;
  for (const s of [-1, 1]) p.limb([23, foot(23), 28.1], [23 + s * 0.9, Y + 0.05, 28.1 + s * 0.9], 0.13, 0.16, IRON, 4);
  p.limb([36.6, foot(36.6), 28.1], [36.6, Y + 0.05, 28.1], 0.14, 0.14, IRON, 4);
}

/** A thin layer over the ground, `up` metres above it. */
function spread(f, ground, x0, x1, z0, z1, hex, up) {
  const nx = Math.max(1, Math.round(x1 - x0)), nz = Math.max(1, Math.round(z1 - z0)), P = (i, k) => { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * k) / nz; return [x, ground(x, z) + up, z]; };
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) f.quad(hex, P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1), [0, 1, 0]);
}

/** Before the restaurant in the west: a paved terrace with rows of tables, two hedges and an awning of white cloth. What stands on it is a guess from above. */
function cafe(p, f, ground) {
  spread(f, ground, -15.5, -3.7, -16.8, -1.2, PAVED, 0.05); p.bare(...rect(-15.5, -3.7, -16.8, -1.2));
  const box = (w, h, d, hex, x, y, z) => p.box(w, h, d, hex, x, ground(x, z) + y, z);
  for (const x of [-4.8, -7.4]) for (const z of [-15.6, -13.8, -12, -6.8, -5, -3.2]) {
    box(0.8, 0.05, 0.8, TABLE, x, 0.74, z); box(0.08, 0.7, 0.08, IRON, x, 0.38, z);
    for (const s of [-1, 1]) { box(0.42, 0.05, 0.42, IRON, x, 0.46, z + s * 0.68); box(0.42, 0.42, 0.04, IRON, x, 0.7, z + s * 0.88); box(0.05, 0.42, 0.05, IRON, x, 0.24, z + s * 0.68); }
  }
  for (const x of [-9.3, -13]) for (const z of [-14.4, -4.6]) { box(0.5, 0.45, 4, KERB, x, 0.22, z); box(0.4, 0.5, 3.8, HEDGE, x, 0.68, z); }
  const y = ground(-11, -10) + 2.7; p.box(4.6, 0.08, 2.4, CLOTH, -11, y, -10);
  for (const x of [-13.1, -8.9]) for (const z of [-11, -9]) p.limb([x, ground(x, z), z], [x, y, z], 0.04, 0.04, IRON, 4);
}

/** The court between the wings: pale gravel, beds of bark, and two long strips of shrubs behind kerbs of granite. */
function court(p, f, ground) {
  const sheet = (...it) => spread(f, ground, ...it);
  const kerbs = (x0, x1, z0, z1, up = 0.12, w = 0.12) => { for (const [a, b, c, d] of [[x0, x1, z0, z0], [x0, x1, z1, z1], [x0, x0, z0, z1], [x1, x1, z0, z1]]) { const n = Math.ceil((b - a + d - c) / 2.5); for (let i = 0; i < n; i++) { const A = [a + ((b - a) * i) / n, c + ((d - c) * i) / n], B = [a + ((b - a) * (i + 1)) / n, c + ((d - c) * (i + 1)) / n]; p.limb([A[0], ground(...A) + up - w, A[1]], [B[0], ground(...B) + up - w, B[1]], w, w, KERB, 4); } } };
  sheet(18.4, 42.2, 0.2, 43, PAVED, 0.05); sheet(13.7, 42.2, 43, 56, PAVED, 0.05); sheet(25.6, 35.6, 3.5, 25, GRAVEL, 0.09); sheet(24, 37, 32, 54, GRAVEL, 0.09);
  sheet(39.4, 42.2, 1, 24, BARK, 0.1); // along the old wing
  for (const [a, b, c, d] of [[27, 34.2, 12.6, 21.5], [26.8, 34.4, 41, 49.5]]) { sheet(a, b, c, d, BARK, 0.15); kerbs(a, b, c, d); }
  for (const z of [5, 7, 9]) sheet(27.4, 33.8, z, z + 0.9, LEAVES, 0.15);
  for (const x of [24.4, 35.8]) {
    sheet(x, x + 1.1, 3.5, 36, BARK, 0.16); kerbs(x, x + 1.1, 3.5, 36, 0.26, 0.2);
    for (let i = 0; i < 40; i++) { const z = 4 + i * 0.8, r = 0.28 + 0.12 * Math.abs(Math.sin(i * 2.3 + x)); if (z < 26 || z > 30.4) p.cyl(r * 0.45, r, r * 2, 6, LEAVES, x + 0.55 + 0.15 * Math.sin(i * 1.7), ground(x + 0.55, z) + r, z); }
  }
}
