// Nasirmoskén, Tolvskillingsgatan 1, 1976, enlarged 2001: yellow brick under red tiles, white bays that end in folded sheet-metal points on
// the roof, a small dome over the porch, a large one on the slanting east wing, and an eight-sided minaret standing free.
// Plan: the city's map. Ridges, domes and bays: its aerial photos of 2021 and 2025. Walls and heights: read off a photo from the south
// (2010), a metre or two either way. The fronts to the north, east and west are seen from above only: their windows are a guess.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, edges, wall } from './facade.js';

const BRICK = paint('#cbb083', 'brick'), TILE = paint('#a85a41', 'tile'), SHEET = paint('#adb5bc', 0), SEAM = paint('#8f969b', 0), WHITE = paint('#e4e2dc', 0), GREY = paint('#cfcfca', 'step');
const AT = [-3126.6, 3419.2], MINARET = [-3098.4 - AT[0], 3415.4 - AT[1]];
const L = (x, z) => [x - AT[0], z - AT[1]];
const EAVES = 5.2, RIDGE = 9.1;

export default [
  { name: 'Nasirmoskén', at: [-3130, 3412], also: [[-3098.4, 3415.4]], origin: AT, heading: 0, door: [0, 1.6], build,
    solids: [[[-1.7, -1], [1.7, -1], [1.7, 1.5], [-1.7, 1.5]]] }, // the porch,
];

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const up = ([x, z], y) => [x, y, z];

function build(p, f, drop) {
  const foot = -drop - 0.5;
  /** One slope: its eaves run from a to b along the wall, c and d are the ridge above b and a. */
  const slope = (a, b, c, d, y = RIDGE) => {
    f.quad(TILE, up(a, EAVES), up(b, EAVES), up(c, y), up(d, y), [0, 1, 0]);
  };
  /** Eaves over a wall: the tiles run on for a hand's breadth, with a white board and gutter below. */
  const eaves = (e) => { const m = lerp(e.a, e.b, 0.5); f.block(...m, ...e.n, e.len + 0.3, EAVES - 0.3, EAVES + 0.02, 0.35, WHITE); };
  /** [sill, height] of a window on the ground floor: the ground rises to the west. */
  const low = (x, z, nx, nz, sill, top) => { const y = Math.max(sill, p.ground(x + nx * 0.3, z + nz * 0.3) + 0.2); return [y, top - y]; };
  /** White bay in a wall at `t` of its length: a panel with a window on each floor, and a folded point that runs `back` metres up the roof. */
  const bay = (e, t, w = 1.7, back = 3.4, { pitch, top = SHEET, front = SHEET, tall = 1.5 } = {}) => {
    const [x, z] = lerp(e.a, e.b, t), [nx, nz] = e.n, P = (u, y, d) => [x + nz * u + nx * d, y, z - nx * u + nz * d], h = w / 2 + 0.15;
    f.block(x, z, nx, nz, w, 0.3, EAVES, 0.12, WHITE);
    for (const [y, tall] of [low(x, z, nx, nz, 0.55, 2.2), [3.2, 1.65]]) f.window(x, z, nx, nz, y, w - 0.45, tall, { frame: WHITE, fw: 0.07, out: 0.05, proud: 0.12, bars: [1, 0], depth: 0.02, lit: 0.35 });
    const A = P(-h, EAVES, 0.45), B = P(h, EAVES, 0.45), M = P(0, EAVES + tall, 0.1), K = P(0, EAVES + pitch * back + 0.03, -back);
    f.tri(front, A, B, M, [nx, 0.4, nz]);
    for (const [q, s] of [[A, -1], [B, 1]]) f.tri(top, q, M, K, [nz * s, 1, -nx * s]);
  };
  const windows = (e, n, o = {}) => { for (const [y, tall] of [low(...lerp(e.a, e.b, 0.5), ...e.n, 0.9, 2.25), [3.4, 1.35]]) f.row(e, n, y, 1.1, tall, { frame: WHITE, fw: 0.08, out: 0.04, bars: [1, 0], depth: 0.15, lit: 0.35, ...o }); };

  // The west wing: a plain gabled house, four bays to each side.
  const west = [L(-3154.6, 3410.2), L(-3141, 3410.6), L(-3141, 3420.8), L(-3154.6, 3420.4)], W = edges(west);
  const wr = [L(-3155.2, 3415.3), L(-3141, 3415.7)], WR = 8, wp = (WR - EAVES) / 5.1;
  for (const e of W) wall(f, e, foot, EAVES, BRICK);
  f.tri(BRICK, up(west[3], EAVES), up(west[0], EAVES), up(wr[0], WR), [-1, 0, 0]);
  f.tri(BRICK, up(west[2], EAVES), up(west[1], EAVES), up(wr[1], WR), [1, 0, 0]);
  slope(west[0], west[1], wr[1], wr[0], WR); slope(west[3], west[2], wr[1], wr[0], WR);
  for (const i of [0, 2]) { eaves(W[i]); for (let k = 0; k < 4; k++) bay(W[i], (k + 0.8) / 4.6, 1.6, 2.9, { pitch: wp }); }
  windows(W[3], 2);

  // The main house: a hipped roof whose south slope runs on to a gable in the east.
  const nw = L(-3141, 3396.4), ne = L(-3121, 3397.3), se = L(-3121, 3419), sw = L(-3141, 3419), main = [nw, ne, se, sw], H = edges(main), pitch = (RIDGE - EAVES) / 10;
  const r0 = L(-3131, 3406.6), r1 = L(-3131, 3409), r2 = L(-3121, 3409), v = L(-3121, 3399);
  for (const e of H) wall(f, e, foot, EAVES, BRICK);
  slope(sw, se, r2, r1); slope(nw, sw, r1, r0); slope(ne, v, r1, r0);
  f.tri(TILE, up(nw, EAVES), up(ne, EAVES), up(r0, RIDGE), [0, 1, 0]);
  f.tri(TILE, up(v, EAVES), up(r2, RIDGE), up(r1, RIDGE), [0, 1, 0]);
  f.tri(BRICK, up(v, EAVES), up(se, EAVES), up(r2, RIDGE), [1, 0, 0]);
  const [north, , south, back] = H;
  for (const e of [north, south, back]) eaves(e);
  const at = (e, x, z) => { const [u, w] = L(x, z); return Math.abs(e.n[1]) > 0.5 ? (u - e.a[0]) / (e.b[0] - e.a[0]) : (w - e.a[1]) / (e.b[1] - e.a[1]); };
  for (const x of [-3134, -3131.9, -3129.4]) bay(south, at(south, x, 3419), 1.35, 3.2, { pitch });
  for (const z of [3402.6, 3405.8, 3409]) bay(back, at(back, -3141, z), 1.6, 4, { pitch });
  for (const [x, w, b] of [[-3134.6, 2.8, 3.2], [-3129.6, 3.8, 4.8], [-3124.4, 2.8, 3.2]]) bay(north, at(north, x, 3397), w, b, { pitch, top: TILE, front: BRICK, tall: w * 0.45 });
  windows({ ...south, a: L(-3141, 3419), b: L(-3135, 3419), len: 6 }, 2); windows({ ...south, a: L(-3124.4, 3419), b: L(-3121.2, 3419), len: 3.2 }, 1);
  { const [x, z] = L(-3131, 3405); p.box(1.4, 1.5, 0.8, BRICK, x, RIDGE + 0.2, z); } // chimney

  // The porch: brick piers, a white front with a round-headed window over the doors, and the small dome.
  const PW = 3.4, PD = 1.5, PH = 6;
  p.block(-PW / 2, PW / 2, foot, PH, -1, PD, BRICK); p.block(-PW / 2 - 0.12, PW / 2 + 0.12, PH, PH + 0.22, -1.1, PD + 0.12, WHITE);
  f.block(0, PD, 0, 1, PW - 0.9, 0, 5, 0.06, WHITE);
  f.window(0, PD, 0, 1, 3.15, 2, 1.35, { frame: WHITE, arch: true, fw: 0.1, out: 0.05, proud: 0.06, bars: [3, 0], depth: 0.02, lit: 0.8 });
  f.window(0, PD, 0, 1, 0.05, 2, 2.35, { frame: SEAM, fw: 0.09, out: 0.05, proud: 0.06, bars: [1, 0], depth: 0.02, lit: 0.9 });
  dome(p, 0, PH + 0.22, 0.2, 1.4, 16);

  // The east wing slants away from the main house; the large dome rides on its ridge.
  const east = [L(-3118.6, 3400.6), L(-3107.5, 3414), L(-3103.7, 3418.7), L(-3107.1, 3425.3), L(-3112.9, 3427.7), L(-3121.6, 3419.1), L(-3121, 3408)], E = edges(east);
  const g0 = L(-3120.4, 3405), g1 = L(-3107.6, 3424.6), gm = lerp(g0, g1, 0.7), [a, b, c, end, d, s, q] = east;
  for (const e of E) wall(f, e, foot, EAVES, BRICK);
  slope(a, b, gm, g0); f.tri(TILE, up(b, EAVES), up(c, EAVES), up(gm, RIDGE), [0, 1, 0]); f.tri(TILE, up(c, EAVES), up(g1, RIDGE), up(gm, RIDGE), [0, 1, 0]);
  slope(s, d, g1, g0); f.tri(TILE, up(s, EAVES), up(g0, RIDGE), up(q, EAVES), [0, 1, 0]);
  f.tri(BRICK, up(a, EAVES), up(q, EAVES), up(g0, RIDGE), [-0.5, 0, -1]);
  const out = [0.5, 0, 0.85], ridge = up(g1, RIDGE);
  f.tri(BRICK, up(c, EAVES), up(end, EAVES), ridge, out); f.tri(BRICK, up(end, EAVES), up(d, EAVES), ridge, out);
  for (const corner of [c, d]) p.limb(up(corner, EAVES), ridge, 0.16, 0.16, WHITE, 4); // boards up the gable
  const [far, , , , near] = E;
  eaves(far); eaves(near);
  for (const t of [0.12, 0.38, 0.64]) bay(far, t, 1.7, 2.8, { pitch: 0.62 });
  for (const t of [0.14, 0.48, 0.82]) bay(near, t, 2, 3.4, { pitch: 0.56 });
  const [bx, bz] = L(-3110.3, 3420.5), turn = [0.546, 0.838], k = 3.25;
  const base = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => [bx + (turn[0] * u - turn[1] * w) * k, bz + (turn[1] * u + turn[0] * w) * k]);
  f.walls(base, EAVES + 0.4, RIDGE + 0.15, BRICK); f.band(base, RIDGE - 0.05, RIDGE + 0.2, 0.1, WHITE);
  f.quad(GREY, ...base.map((v2) => up(v2, RIDGE + 0.2)), [0, 1, 0]);
  dome(p, bx, RIDGE + 0.2, bz, 3.05, 24);
  minaret(p, ...MINARET);
}

/** Sheet-metal dome on a low drum, in gores, with a ball and a rod on top. */
function dome(p, x, y, z, r, sides) {
  p.cyl(r * 1.02, r * 1.02, 0.3, sides, SEAM, x, y + 0.15, z);
  p.lathe([0, 0.18, 0.36, 0.54, 0.72, 0.88, 1].map((t) => [r * Math.cos((t * Math.PI) / 2), r * 1.04 * Math.sin((t * Math.PI) / 2)]), sides, SHEET, x, y + 0.3, z);
  p.cyl(0.02, 0.04, r * 0.5, 6, SEAM, x, y + 0.3 + r * 1.25, z); p.ball(0.09, SHEET, x, y + 0.36 + r * 1.06, z);
}

function minaret(p, x, z) {
  const g = p.ground(x, z), R = 1.35, H = 9.3, T = 8;
  p.cyl(1.9, 1.9, 1.7, T, GREY, x, g - 0.35, z); // plinth
  p.cyl(R, R, H, T, WHITE, x, g + H / 2, z);
  for (const y of [3.6, 6.9]) { // two galleries on corbels
    p.cyl(1.85, R, 0.45, T, WHITE, x, g + y - 0.2, z); p.cyl(1.85, 1.85, 0.95, T, GREY, x, g + y + 0.5, z);
  }
  p.cyl(1.6, 1.5, 0.35, T, WHITE, x, g + H, z);
  for (let i = 0; i < T; i++) { // narrow openings on every side, wider ones in the lantern
    const a = (i / T) * Math.PI * 2, n = [Math.sin(a), Math.cos(a)], m = R * Math.cos(Math.PI / T) + 0.02;
    for (const [y, h, w] of [[5, 1.1, 0.3], [7.95, 1, 0.5]]) {
      const P = (u, v) => [x + n[0] * m + n[1] * u, g + y + v, z + n[1] * m - n[0] * u], q = [P(-w / 2, 0), P(w / 2, 0), P(w / 2, h), P(-w / 2, h)];
      p.tris([...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]], UNLIT);
    }
  }
  dome(p, x, g + H + 0.17, z, 1.3, 16);
}
