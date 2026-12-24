// The canal beside Feskekörka: a restaurant on a barge along the quay, its sides clad in red-brown boards, with square parasols
// in a row down the middle and a bar at the gangway, and small boats between the south quay and four posts in the water.
// After two photos from August 2024, see docs/reference/rosenlund-canal.md. Shared with boats.js and shops/yard-cafes.js, so no three.js here.
import { DROP } from '../core/low-water.js';

/** The hall's frame: u along it to the east, v across it to the north (landmarks-river.js, FISH). */
const E = -535.1, N = -689.7, A = Math.atan2(-9.1, 39.1), COS = Math.cos(A), SIN = Math.sin(A);
export const world = (u, v) => [E + u * COS - v * SIN, N + u * SIN + v * COS];
const inFrame = (list, turn = 0) => list.map(([u, v, a = 0]) => { const [e, n] = world(u, v); return { e, n, turn: A + turn + a }; });

// The barge: three sections, their joints narrow at the top. Heights are above the water.
const CUTS = [-17.2, -5.4, 6.4, 18.2], FRONT = -25.7, BACK = -17, DECK = 0.5, RIM = 1.42, FOOT = -0.3;
/** The barge from above, in the hall's frame. */
export const HULL = { u0: CUTS[0], u1: CUTS[3], v0: FRONT, v1: BACK };
const BAR = { u0: -0.4, u1: 4.4, v0: -20, v1: -17.4 }, WALK = [-3.1, -1.7]; // the bar, and the gangway beside it
const PARASOLS = [[-14.6, 1.75], [-10.8, 1.75], [-7.1, 1.75], [6.9, 2.35], [10.7, 1.75], [13.6, 1.75], [16.3, 1.6]], MID = -21.7;

/** Tables of the restaurant: small ones along the open side, long ones with benches along the quay. */
export const TERRACE_TABLES = [
  ...inFrame([-15.6, -13.7, -11.6, -9.4, -7.2, -3.6, -1.4, 0.8, 3, 7.9, 10.1, 12.3, 14.4, 16.4].map((u) => [u, -24.5])).map((t) => ({ ...t, long: false })),
  ...inFrame([-15.6, -13.5, -11.4, -9.3, -7.2, 7.6, 9.7, 11.8, 13.9, 16].map((u) => [u, -18.6]), Math.PI / 2).map((t) => ({ ...t, long: true })),
].map((t) => ({ ...t, y: DECK - DROP }));

/** The south quay's edge, and what lies there bow first: [u, kind in boats.js, tone of its cover, how far askew]. */
const edge = (u) => -54.3 - 0.092 * u, OFF = 4.3;
export const CANAL_BOATS = [[-19.5, 0, 0.45, 0.1], [-23.2, 2, 0.6, -0.08], [-31, 1, 0.2, 0.12], [-47.5, 1, 0.5, 0.2]].map(([u, kind, tone, askew]) => {
  const [e, n] = world(u, edge(u) + OFF), [qe, qn] = world(u, edge(u));
  return { x: e, z: -n, kind, tone, heading: Math.atan2(qe - e, n - qn) + askew };
});
export const POSTS = [[-17.3, 12.2], [-25.4, 11.6], [-34, 11], [-45, 10.6]].map(([u, off]) => [u, edge(u) + off]).concat([[-21.8, -22.6]]);

/** The north quay's edge beside the hall, and the steps that go down from it (bridges/water-steps.js): from u0 to u1, treads `deep` m deep, each `rise` m lower. */
const quayEdge = (u) => -15.79 + 0.0128 * u;
export const STEPS = { u0: -24.26, u1: 22.66, treads: 3, deep: 0.28, rise: 0.36 }; // the ends: where two pieces of the quay wall meet (bridges.js)
/** Is this spot of the quay's edge at the head of the steps? */
export const atSteps = (x, z) => { const e = x - E, n = -z - N, u = e * COS + n * SIN, v = n * COS - e * SIN; return u > STEPS.u0 && u < STEPS.u1 && Math.abs(v - quayEdge(u)) < 1; };
/** Do guests walk here to the gangway? */
export const onGangway = (x, z) => { const u = (x - E) * COS + (-z - N) * SIN; return u > WALK[0] - 0.4 && u < WALK[1] + 0.4; };

const BOARD = '#80503a', BOARDS = ['#80503a', '#734431', '#8c5a42', '#794a36', '#86563f'], GAP = '#2c1b14';
const DECKING = ['#8f8272', '#857868', '#988b7b', '#8a7e70', '#7e7263'], SEAM = '#4d4238';
const CLOTH = '#d2ccbd', UNDER = { hex: '#bdb29c', g: 0.02, glow: 0.3 }, POLE = '#d8d5cc', BLACK = '#232426', STEEL = '#8d9294', PILE = '#3b2f27', GREEN = '#46583a', LEAF = '#5c6f45';

function terrace(s, ring, ground) {
  s.at(E, N, A);
  s.finish(BOARDS, 0.75); s.finish([STEEL], 0.45); s.finish([BLACK], 0.6);
  hull(s);
  PARASOLS.forEach(([u, r]) => parasol(s, u, MID, r));
  bar(s);
  gangway(s, ground);
  for (const u of [-12.6, -8.9, -5.9]) shrub(s, u, -20.6, DECK);

  // On the quay: two planters by the gangway, and the ladder with a lifebuoy.
  const solids = [], top = (u, v) => ground(...world(u, v));
  for (const u of [-0.6, 3.4]) {
    const v = -14.1, y = top(u, v);
    s.box(u - 0.8, u + 0.8, v - 0.4, v + 0.4, y - 0.2, y + 0.72, BOARDS[2], GREEN);
    for (const d of [-0.45, 0.05, 0.5]) bush(s, u + d, v, y + 0.68, 0.34);
    solids.push([[u - 0.8, v - 0.4], [u + 0.8, v - 0.4], [u + 0.8, v + 0.4], [u - 0.8, v + 0.4]]);
  }
  { const u = -20.6, v = -14.8, y = top(u, v), RED = '#b5463a', WHITE = '#e3e1da';
    for (const d of [-0.22, 0.22]) for (let i = 0; i < 6; i++) s.beam([u + d, v, y + i * 0.65], [u + d, v, y + (i + 1) * 0.65], 0.035, 0.035, i % 2 ? RED : WHITE, 6);
    for (let h = 0.35; h < 3.8; h += 0.32) s.beam([u - 0.22, v, y + h], [u + 0.22, v, y + h], 0.018, 0.018, WHITE, 4);
    for (let i = 0; i < 12; i++) { const p = (k) => [u + 0.33 * Math.cos((k * Math.PI) / 6), v - 0.12, y + 1.35 + 0.33 * Math.sin((k * Math.PI) / 6)]; s.beam(p(i), p(i + 1), 0.07, 0.07, i % 3 ? '#c9572f' : WHITE, 6); }
    solids.push([[u - 0.35, v - 0.2], [u + 0.35, v - 0.2], [u + 0.35, v + 0.1], [u - 0.35, v + 0.1]]);
  }

  // Posts in the water, and lines from the boats' sterns.
  for (const [u, v] of POSTS) { s.beam([u, v, -1.5], [u, v, 2.3], 0.15, 0.13, PILE, 9); s.beam([u, v, 2.3], [u, v, 2.42], 0.13, 0.04, PILE, 9); }
  CANAL_BOATS.forEach(({ x, z }, i) => {
    const de = x - E, dn = -z - N, u = de * COS + dn * SIN, v = dn * COS - de * SIN, [pu, pv] = POSTS[i], stern = [u, v + 2.6, 0.75];
    s.rope(stern, [pu, pv, 1.5]); s.rope([u, v - 2.6, 0.8], [u + 0.8, edge(u) - 0.4, DROP + 0.25]);
  });
  for (const u of [CUTS[0] + 0.4, CUTS[3] - 0.4]) s.rope([u, BACK, RIM], [u + Math.sign(u) * 3, -14.9, DROP + 0.2]);
  return solids.map((r) => r.map((p) => world(...p)));
}

/** An even spread of 0..1 for things counted by i and j. */
const mix = (i, j) => Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
const pick = (list, i, j) => list[Math.floor(mix(i, j) * list.length)];

/** Boards on all sides, a joint open like a wedge between the sections, and the deck. */
function hull(s) {
  const n = 13, h = (RIM - FOOT) / n, slant = (y) => 0.12 + 0.3 * (RIM - y) / (RIM - FOOT); // m from the middle of a joint
  s.box(CUTS[0] + 0.2, CUTS[3] - 0.2, FRONT + 0.25, BACK - 0.25, -0.5, DECK - 0.03, GAP);
  for (let k = 0; k < 3; k++) {
    const a = CUTS[k], b = CUTS[k + 1];
    for (let i = 0; i < n; i++) {
      const y0 = FOOT + i * h, y1 = y0 + h - 0.014, l0 = a + slant(y0), l1 = a + slant(y1), r0 = b - slant(y0), r1 = b - slant(y1);
      for (const [v, d] of [[FRONT, 1], [BACK, -1]]) {
        const out = v - d * 0.018, id = i + 20 * k + (d > 0 ? 0 : 70);
        const face = (p0, p1, q0, q1, c) => (d > 0 ? s.quad([p0, out, y0], [q0, out, y0], [q1, v, y1], [p1, v, y1], c) : s.quad([q0, out, y0], [p0, out, y0], [p1, v, y1], [q1, v, y1], c));
        // Three lengths of board, butted where it happens to fall; one joint goes all the way down in the middle.
        const m = (a + b) / 2, cut = m + (i % 2 ? 1 : -1) * (1.6 + 2.6 * mix(id, 5)), [p, q] = cut < m ? [cut, m] : [m, cut];
        face(l0, l1, p - 0.004, p - 0.004, pick(BOARDS, id, 1)); face(p + 0.004, p + 0.004, q - 0.004, q - 0.004, pick(BOARDS, id, 2)); face(q + 0.004, q + 0.004, r0, r1, pick(BOARDS, id, 3));
      }
      if (k === 0) s.quad([l0, BACK, y0], [l0, FRONT, y0], [l1, FRONT, y1], [l1, BACK, y1], pick(BOARDS, i, 7));
      if (k === 2) s.quad([r0, FRONT, y0], [r0, BACK, y0], [r1, BACK, y1], [r1, FRONT, y1], pick(BOARDS, i, 8));
    }
    // The inside of the walls, a rail on top, and dark behind the joints between the boards.
    const i0 = a + 0.42, i1 = b - 0.42;
    s.box(i0, i1, FRONT + 0.012, FRONT + 0.1, FOOT, RIM - 0.02, GAP); s.box(i0, i1, BACK - 0.1, BACK - 0.012, FOOT, RIM - 0.02, GAP);
    s.quad([i1, FRONT + 0.105, DECK], [i0, FRONT + 0.105, DECK], [i0, FRONT + 0.105, RIM - 0.03], [i1, FRONT + 0.105, RIM - 0.03], BOARD);
    s.quad([i0, BACK - 0.105, DECK], [i1, BACK - 0.105, DECK], [i1, BACK - 0.105, RIM - 0.03], [i0, BACK - 0.105, RIM - 0.03], BOARD);
    s.box(a + 0.12, b - 0.12, FRONT - 0.03, FRONT + 0.14, RIM - 0.02, RIM + 0.02, BOARDS[1]);
    if (k === 1) { s.box(WALK[1] + 0.05, b - 0.12, BACK - 0.14, BACK + 0.03, RIM - 0.02, RIM + 0.02, BOARDS[1]); s.box(a + 0.12, WALK[0] - 0.05, BACK - 0.14, BACK + 0.03, RIM - 0.02, RIM + 0.02, BOARDS[1]); }
    else s.box(a + 0.12, b - 0.12, BACK - 0.14, BACK + 0.03, RIM - 0.02, RIM + 0.02, BOARDS[1]);
  }
  for (const u of CUTS.slice(1, 3)) for (const v of [FRONT + 0.2, BACK - 0.3]) {
    s.box(u - 0.5, u + 0.5, v, v + 0.1, FOOT, RIM - 0.03, '#1c1310'); // dark in the joints, boards on the inside
    s.box(u - 0.5, u + 0.5, ...(v < MID ? [v + 0.1, v + 0.13] : [v - 0.03, v]), DECK, RIM - 0.03, BOARD);
  }
  for (const [u, d] of [[CUTS[0] + 0.12, 1], [CUTS[3] - 0.12, -1]]) {
    s.box(Math.min(u, u + d * 0.12), Math.max(u, u + d * 0.12), FRONT, BACK, RIM - 0.02, RIM + 0.02, BOARDS[1]);
    s.box(...[u + d * 0.31, u + d * 0.4].sort((p, q) => p - q), FRONT + 0.05, BACK - 0.05, FOOT, RIM - 0.02, BOARD);
  }
  // The deck: planks along the barge, their joints staggered, over a dark gap.
  const lay = (u0, u1, v0, v1, c, y = DECK) => s.quad([u0, v0, y], [u1, v0, y], [u1, v1, y], [u0, v1, y], c), W = 0.2;
  lay(CUTS[0] + 0.3, CUTS[3] - 0.3, FRONT + 0.25, BACK - 0.25, SEAM, DECK - 0.012);
  const rows = Math.floor((BACK - FRONT - 0.2) / W);
  for (let j = 0; j < rows; j++) {
    const v = FRONT + 0.1 + j * W, edge = j === 0 || j === rows - 1; // the outermost planks stop at the joints between the sections
    const stops = edge ? CUTS.slice(0, 4) : [CUTS[0] + 0.3, ...[0, 1, 2, 3, 4, 5, 6].map((i) => CUTS[0] + 1.5 + i * 4.8 + 3 * mix(j, i)), CUTS[3] - 0.3];
    for (let i = 1; i < stops.length; i++) lay(stops[i - 1] + (edge ? 0.42 : 0.004), stops[i] - (edge ? 0.42 : 0.004), v + 0.005, v + W - 0.005, pick(DECKING, j, i));
  }
}

/** Square parasol of pale cloth: four sides that sag a little, a hanging edge, ribs below and a warm bulb at the pole. */
function parasol(s, u, v, r) {
  const rim = DECK + 2.25, tip = rim + r * 0.42, c = [[-r, -r], [r, -r], [r, r], [-r, r]], at = ([a, b], k, y) => [u + a * k, v + b * k, y];
  const HEIGHTS = [[1, rim], [0.5, rim + (tip - rim) * 0.44], [0.09, tip]];
  for (let i = 0; i < 4; i++) {
    const p = c[i], q = c[(i + 1) % 4];
    for (let j = 0; j < 2; j++) {
      const [k0, y0] = HEIGHTS[j], [k1, y1] = HEIGHTS[j + 1];
      s.quad(at(p, k0, y0), at(q, k0, y0), at(q, k1, y1), at(p, k1, y1), CLOTH);
      s.quad(at(q, k0, y0 - 0.015), at(p, k0, y0 - 0.015), at(p, k1, y1 - 0.015), at(q, k1, y1 - 0.015), UNDER);
    }
    s.quad(at(p, 1, rim - 0.13), at(q, 1, rim - 0.13), at(q, 1, rim), at(p, 1, rim), CLOTH);
    s.quad(at(q, 0.995, rim - 0.13), at(p, 0.995, rim - 0.13), at(p, 0.995, rim), at(q, 0.995, rim), UNDER);
    s.beam(at(p, 0.97, rim - 0.04), at(p, 0.06, tip - 0.07), 0.014, 0.014, POLE, 3);
  }
  s.box(u - 0.09 * r, u + 0.09 * r, v - 0.09 * r, v + 0.09 * r, tip - 0.01, tip + 0.03, CLOTH);
  s.beam([u, v, DECK], [u, v, tip], 0.034, 0.034, POLE, 8);
  s.box(u - 0.32, u + 0.32, v - 0.32, v + 0.32, DECK, DECK + 0.08, STEEL);
  s.beam([u + 0.09, v, rim - 0.16], [u + 0.09, v, rim - 0.02], 0.05, 0.05, { hex: '#f6dfb0', g: 0.05, lit: 1.2 }, 6);
}

/** The bar: a counter towards the guests, shelves behind it, and a flat white roof with a deep black edge on four posts. */
function bar(s) {
  const { u0, u1, v0, v1 } = BAR, y = DECK, roof = y + 2.42;
  s.box(u0, u1, v0, v0 + 0.55, y, y + 1.04, BOARD); s.box(u0 - 0.06, u1 + 0.06, v0 - 0.12, v0 + 0.62, y + 1.04, y + 1.1, BOARDS[1]);
  for (let i = 1; i < 8; i++) s.box(u0, u1, v0 - 0.006, v0, y + i * 0.13, y + i * 0.13 + 0.012, GAP);
  s.box(u0, u1, v1 - 0.6, v1, y, y + 0.92, '#c9c6bd'); s.box(u0 + 0.2, u0 + 1, v1 - 0.55, v1 - 0.08, y + 0.92, y + 1.34, STEEL); // coffee machine
  for (let i = 0; i < 22; i++) { // glasses and bottles
    const u = u0 + 1.3 + i * 0.145, h = i % 5 ? 0.13 : 0.29;
    s.box(u, u + 0.065, v1 - 0.35 + 0.1 * (i % 2), v1 - 0.285 + 0.1 * (i % 2), y + 0.92, y + 0.92 + h, i % 5 ? '#c3cccb' : ['#39513a', '#5b3a24', '#8b8f86'][i % 3]);
  }
  for (let i = 0; i < 9; i++) s.box(u0 + 2.6 + i * 0.12, u0 + 2.67 + i * 0.12, v0 + 0.2, v0 + 0.27, y + 1.1, y + 1.23, '#c3cccb');
  for (const u of [u0 + 0.1, u1 - 0.1]) for (const v of [v0 + 0.45, v1 - 0.1]) s.box(u - 0.035, u + 0.035, v - 0.035, v + 0.035, y, roof, BLACK);
  s.box(u0 - 0.15, u1 + 0.15, v0 - 0.2, v1 + 0.15, roof, roof + 0.42, BLACK, '#cfcbc0');
  for (let i = 0; i < 4; i++) { const u = u0 + 0.7 + i * 1.13; s.box(u, u + 0.09, v0 + 0.8, v0 + 0.89, roof - 0.05, roof - 0.002, { hex: '#f6dfb0', g: 0.05, lit: 1.2 }); }
  s.lamp((u0 + u1) / 2, (v0 + v1) / 2, roof - 0.1, 0, -1, true);
}

/** A ramp of grating with hand rails, from the quay down to the deck. */
function gangway(s, ground) {
  const v1 = -14.7, v0 = -19.6, top = ground(...world(-2.4, v1)) + 0.06, y = (v) => DECK + 0.05 + ((top - DECK - 0.05) * (v - v0)) / (v1 - v0), [a, b] = WALK;
  s.quad([a, v0, y(v0)], [b, v0, y(v0)], [b, v1, y(v1)], [a, v1, y(v1)], STEEL); s.quad([b, v0, y(v0) - 0.1], [a, v0, y(v0) - 0.1], [a, v1, y(v1) - 0.1], [b, v1, y(v1) - 0.1], BLACK);
  for (let v = v0 + 0.2; v < v1; v += 0.3) s.quad([a, v - 0.02, y(v) + 0.012], [b, v - 0.02, y(v) + 0.012], [b, v + 0.02, y(v) + 0.012], [a, v + 0.02, y(v) + 0.012], BLACK);
  for (const u of WALK) {
    s.beam([u, v0, y(v0) - 0.05], [u, v1, y(v1) - 0.05], 0.05, 0.05, STEEL, 4);
    for (const h of [0.5, 1]) s.beam([u, v0, y(v0) + h], [u, v1, y(v1) + h], 0.02, 0.02, STEEL, 6);
    for (let i = 0; i <= 4; i++) { const v = v0 + ((v1 - v0) * i) / 4; s.beam([u, v, y(v) - 0.05], [u, v, y(v) + 1], 0.02, 0.02, STEEL, 6); }
  }
}

function shrub(s, u, v, y) {
  s.box(u - 0.27, u + 0.27, v - 0.27, v + 0.27, y, y + 0.45, '#4a4541', '#33291f');
  bush(s, u, v, y + 0.62, 0.42);
}
/** Clipped shrub: a ball with an uneven skin. */
function bush(s, u, v, y, r) {
  const rows = 5, n = 8, R = (i, j) => r * (0.88 + 0.24 * (Math.abs(Math.sin(i * 12.9 + (j % n) * 78.2 + u * 3) * 43758.5) % 1));
  const p = (i, j) => { const b = -Math.PI / 2 + (Math.PI * i) / rows, a = (2 * Math.PI * j) / n, q = R(i, i % rows ? j : 0); return [u + q * Math.cos(b) * Math.cos(a), v + q * Math.cos(b) * Math.sin(a), y + q * 0.85 * Math.sin(b)]; };
  for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) s.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), (i + j) % 3 ? GREEN : LEAF);
}

const [e, n] = world(0, -13); // on the quay: that height, less DROP, is the water
export const ROSENLUND_CANAL = { name: 'Feskekôrka, floating terrace', e, n, build: terrace, afloat: true };
