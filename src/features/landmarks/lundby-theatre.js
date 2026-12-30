// The open-air theatre below the hill at Sockenvägen: ten rows of plain wooden benches in three wedges round a stage under a roof that rises towards them.
// Where all of it lies and how wide it is: the city's aerial photo of 2025 (CC0); the heights of the roof, 4.7 m in front and 3.2 behind: the city's base map. docs/reference/lundby-school.md
// In the photo the rows are 0.97 m apart; here 0.9, and the middle wedge 2 degrees shorter, to leave the map's paths free.
// Guesses: the walls of the stage, how high its floor is, the shape of the benches.
// Local frame: x to the east, z to the south, origin in the middle that the rows bend round.
import { paint } from '../../core/landmark-kit.js';
import { DOWN, UP, board, range } from './boards.js';

const WOOD = paint('#a8937a', 0), EDGE = paint('#8a7762', 0), LEG = paint('#6b6d6c', 0);
const ROOF = paint('#5d6365', 18), TRIM = paint('#3c3f40', 0), CEILING = paint('#8d7a62', 'battens'), WALL = paint('#5a463a', 'battens'), INSIDE = paint('#75604e', 'battens'), FLOOR = paint('#8b7c69', 0), STONE = paint('#a3a19a', 'granite');
const ROWS = 10, INNER = 17.6, PITCH = 0.9, SEAT = 0.45, DEEP = 0.38, THICK = 0.07, PIECE = 1.6; // m
const WEDGES = [[134.5, 160.5], [165.5, 196], [203.3, 231.5]].map((w) => w.map((d) => (d * Math.PI) / 180));
const STAGE = [[-6.2, -8.4], [-7.3, 8.7], [2.1, 6.5], [2.9, -5.1]], TOPS = [4.7, 4.7, 3.2, 3.2], DECK = 0.6, SLAB = 0.22;

const on = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const between = ([a, b], t) => a + (b - a) * t;
/** The ground under one wedge, as a ring. */
const wedge = (w, r0, r1, n = 5) => [...range(n + 1).map((i) => on(r0, between(w, i / n))), ...range(n + 1).map((i) => on(r1, between(w, 1 - i / n)))];

export default [{
  name: 'Open-air theatre, Sockenvägen', at: [-2348, -1805], origin: [-2346, -1806.3], heading: 0, build,
  solids: [STAGE], fences: WEDGES.map((w) => wedge(w, INNER - 0.1, INNER + (ROWS - 1) * PITCH + DEEP + 0.1)),
}];

function build(p, f) {
  for (const w of WEDGES) for (const i of range(ROWS)) bench(p, f, w, INNER + i * PITCH);
  stage(p, f);
}

/** One row: a plank in straight pieces on short legs, each end as high as its own ground. */
function bench(p, f, w, r) {
  const n = Math.max(3, Math.round(((w[1] - w[0]) * r) / PIECE));
  const ends = range(n + 1).map((i) => { const a = between(w, i / n), m = on(r + DEEP / 2, a); return { a, y: p.ground(...m) + SEAT, m }; });
  const at = ({ a, y }, out, down) => { const [x, z] = on(r + out, a); return [x, y - down, z]; };
  ends.forEach((e, i) => {
    if (i % 2 === 0) p.box(0.1, SEAT + 0.15, 0.1, LEG, e.m[0], e.y - THICK - (SEAT + 0.15) / 2, e.m[1]);
    const to = ends[i + 1];
    if (!to) return;
    const c = [Math.cos((e.a + to.a) / 2), 0, Math.sin((e.a + to.a) / 2)];
    f.quad(WOOD, at(e, 0, 0), at(to, 0, 0), at(to, DEEP, 0), at(e, DEEP, 0), UP);
    f.quad(EDGE, at(e, 0, THICK), at(to, 0, THICK), at(to, 0, 0), at(e, 0, 0), c.map((v) => -v)); f.quad(EDGE, at(e, DEEP, THICK), at(to, DEEP, THICK), at(to, DEEP, 0), at(e, DEEP, 0), c);
  });
  for (const [e, s] of [[ends[0], -1], [ends[n], 1]]) f.quad(EDGE, at(e, 0, THICK), at(e, DEEP, THICK), at(e, DEEP, 0), at(e, 0, 0), [-Math.sin(e.a) * s, 0, Math.cos(e.a) * s]);
}

function stage(p, f) {
  const inner = p.grow(STAGE, -0.45), low = Math.min(...STAGE.map((v) => p.ground(...v))), deck = Math.max(...STAGE.map((v) => p.ground(...v)), low + DECK);
  const [A, B, C, D] = inner, top = (i) => TOPS[i] - SLAB;
  p.prism(inner, low - 0.5, deck, STONE, FLOOR);
  // the roof: a slab that falls to the back, dark at its edges
  const P = (i, down) => [STAGE[i][0], TOPS[i] - down, STAGE[i][1]];
  f.quad(ROOF, P(0, 0), P(1, 0), P(2, 0), P(3, 0), UP); f.quad(CEILING, P(0, SLAB), P(1, SLAB), P(2, SLAB), P(3, SLAB), DOWN);
  range(4).forEach((i) => { const k = (i + 1) % 4, [a, b] = [STAGE[i], STAGE[k]]; f.quad(TRIM, P(i, SLAB), P(k, SLAB), P(k, 0), P(i, 0), [a[1] - b[1], 0, b[0] - a[0]].map((v) => v * out(a, b))); });
  // closed behind and at the sides, open to the rows; a wall is seen from both sides
  for (const [a, b, i, k] of [[B, C, 1, 2], [C, D, 2, 3], [D, A, 3, 0]]) {
    const n = [a[1] - b[1], 0, b[0] - a[0]].map((v) => v * out(a, b)), l = Math.hypot(n[0], n[2]), at = ([x, z], y, s) => [x + (n[0] / l) * s, y, z + (n[2] / l) * s];
    f.quad(WALL, at(a, low - 0.2, 0.06), at(b, low - 0.2, 0.06), at(b, top(k), 0.06), at(a, top(i), 0.06), n); f.quad(INSIDE, at(a, deck, -0.06), at(b, deck, -0.06), at(b, top(k), -0.06), at(a, top(i), -0.06), n.map((v) => -v));
  }
  for (const t of [0, 1 / 3, 2 / 3, 1]) { const x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t; p.box(0.2, top(0) - deck, 0.2, TRIM, x, (top(0) + deck) / 2, z); }
  // two steps up along the middle of the front
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]), F = board(A, [(B[0] - A[0]) / len, (B[1] - A[1]) / len], [-(B[1] - A[1]) / len, (B[0] - A[0]) / len]), t = len / 2;
  for (const s of [1, 2]) { const h = deck - (s * (deck - low)) / 3, q = [[t - 1.6, 0], [t + 1.6, 0], [t + 1.6, 0.35 * s], [t - 1.6, 0.35 * s]].map(([u, d]) => F(u, 0, d)); p.prism(q.map(([x, , z]) => [x, z]), low - 0.4, h, STONE, STONE); }
}
/** 1 where the left of a to b, as [az - bz, bx - ax] has it, is away from the stage's middle; else -1. */
const out = (a, b) => (((a[0] + b[0]) / 2 + 2.1) * (a[1] - b[1]) + ((a[1] + b[1]) / 2 - 0.4) * (b[0] - a[0]) > 0 ? 1 : -1);
