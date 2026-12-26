// Trädgårdsföreningen's gate on Södra Vägen: Grindstugan, the gatekeeper's cottage of 1902 and now a café, the roof over its tables towards the moat, and south of the gate the ticket booth
// with eight sides and the house with the toilets beside it. Outlines and the heights of the eaves are the city's survey (Baskarta, CC0); shapes and colours are read off four photos in the
// county's care programme for the park. What is a guess is listed in docs/reference/tradgardsforeningen.md. The gate itself is src/yards/garden-gate.js.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, LIT, rect, wall } from './facade.js';
import { boarded } from './garden-entrance.js';
import { capitals } from './stroke-letters.js';

const BOARDS = paint('#cfae78', 0), LAP = paint('#8d7146', 0), PANEL = paint('#c9a86c', 'wood'), BROWN = paint('#49301f', 0), OAK = paint('#4a3222', 'wood'), WHITE = paint('#eceae2', 0);
const TILE = paint('#c4673c', 'tile'), CHIMNEY = paint('#a3563e', 'brick'), SHEET = paint('#7d7c78', 0), STONE = paint('#8e877b', 'rubble');
const YELLOW = paint('#e0c069', 0), CREAM = paint('#efe9d8', 0), STEEL = paint('#2b2f31', 0), SMOKED = paint('#39444b', 0), GRAVEL = paint('#a3978a', 'step');
const FOOT = 0.35, THICK = 0.12, EDGE = 0.1; // m

// Grindstugan. x runs along the house from the moat to the gate, z towards the street; the outlines are the roof's.
const LONG = 10.5, BACK = 0, FRONT = 5.65, OUT = 8.9, WING = [1.4, 7.9];
const EAVE = 3.2, EAVE_BACK = 2.4, BREAK = 4.95, RIDGE = 6.1, MID = 2.9, STEEP = 1.1; // STEEP: how wide the lower, steep part of the roof is
const wallAt = (x0, x1, z0, z1) => rect(x0 + 0.35, x1 - 0.35, z0 + 0.35, z1 - 0.35);
const MAIN = wallAt(0, LONG, BACK, FRONT), GABLE = rect(WING[0] + 0.35, WING[1] - 0.35, 5, OUT - 0.35), PORCH = rect(WING[1] - 0.36, LONG - 0.4, 5, OUT - 0.36), SHED = rect(0.35, WING[0] + 0.36, 5, OUT - 0.36);
const TABLES = { x: [-10.4, -1.4], z: [-2.2, 8.5] }; // the roof over them
const POSTS = [0, 1, 2].flatMap((i) => [0, 1, 2, 3].map((k) => [TABLES.x[0] + 0.3 + i * 4.2, TABLES.z[0] + 0.3 + k * 3.36]));
const SEATS = [-8.4, -4.2].flatMap((x) => [0, 3.3, 6.5].map((z) => [x, z]));

// South of the gate. x runs into the park's edge, z towards the street.
const TOILETS = rect(0, 5.6, 0, 9.2), BOOTH = [[-1.05, -1.5], [-1.1, -4.1], [0.1, -5.45], [2, -5.45], [3.1, -4.2], [3.1, -1.55], [2.05, -0.2], [0.15, -0.25]];

export default [
  { name: 'Trädgårdsföreningen, Grindstugan', at: [349.8, 428.3], origin: [349.1, 420.6], heading: -43.5, door: [LONG, 7], fine: true, open: true, unplanted: true, tall: 4, build: cottage, roofs: [{ ring: rect(...TABLES.x, ...TABLES.z), under: 2.4, top: 2.8 }],
    solids: [MAIN, rect(0.35, LONG - 0.4, FRONT - 0.7, OUT - 0.35), ...POSTS.map(([x, z]) => rect(x - 0.1, x + 0.1, z - 0.1, z + 0.1)), ...SEATS.map(([x, z]) => rect(x - 1, x + 1, z - 0.75, z + 0.75))] },
  { name: 'Trädgårdsföreningen, ticket booth and toilets', at: [360.8, 442.3], origin: [362.2, 436.5], heading: -41.4, door: [0, 4.6], fine: true, open: true, unplanted: true, build: booth,
    solids: [rect(0.4, 5.2, 0.4, 8.8), [[-0.7, -1.64], [-0.75, -3.97], [0.26, -5.1], [1.84, -5.1], [2.75, -4.07], [2.75, -1.67], [1.88, -0.55], [0.3, -0.6]]] },
];

/** A slab of roof through three or four points, tiles or `hex` above, `edge` below and along the sides. */
function sheet(f, pts, hex = TILE, edge = BROWN) {
  const lift = (d) => pts.map(([x, y, z]) => [x, y + d, z]), top = lift(THICK), low = lift(-EDGE), face = pts.length === 3 ? f.tri : f.quad;
  face(hex, ...top, [0, 1, 0]); face(edge, ...lift(0), [0, -1, 0]);
  const c = [0, 2].map((k) => pts.reduce((s, v) => s + v[k], 0) / pts.length);
  pts.forEach((a, i) => {
    const j = (i + 1) % pts.length, b = pts[j], n = [b[2] - a[2], a[0] - b[0]], s = n[0] * ((a[0] + b[0]) / 2 - c[0]) + n[1] * ((a[2] + b[2]) / 2 - c[1]) < 0 ? -1 : 1;
    f.quad(edge, low[i], low[j], top[j], top[i], [n[0] * s, 0, n[1] * s]);
  });
}
/** Ridge tiles along a line of points. */
const crest = (p, ...pts) => pts.slice(1).forEach((b, i) => p.limb([pts[i][0], pts[i][1] + THICK, pts[i][2]], [b[0], b[1] + THICK, b[2]], 0.1, 0.1, TILE, 6));

function cottage(p, f, drop) {
  const b = boarded(f, LAP), sash = { frame: BROWN, fw: 0.14, out: 0.07, bars: [1, 1], bar: WHITE, sill: 0.14, lit: 0.7, depth: 0.1 }, door = { ...sash, sill: 0, glass: OAK, bars: [1, 1], panes: true, bar: BROWN };
  const [north, gate, , moat] = edges(MAIN), [, wingGate, front, wingMoat] = edges(GABLE), [, porchSide, porchFront] = edges(PORCH), [, , shedFront, shedSide] = edges(SHED);
  // Walls of lying boards on a stone foot, brown at every corner.
  for (const r of [MAIN, GABLE, PORCH, SHED]) f.band(r, -drop, FOOT, 0.06, STONE);
  const low = 2.75, walls = [[north, low], [gate, 3], [moat, 3], [front, 3.1], [porchSide, low], [porchFront, low], [shedFront, low], [shedSide, low]];
  for (const [e, top] of walls) wall(f, e, FOOT, top, BOARDS);
  // Up to the sloping sheet of the low roofs, and between those and the eaves of the gable.
  wall(f, porchSide, low, (x, z) => 3.05 - ((z - FRONT + 0.3) * 0.3) / 3.55, BOARDS); wall(f, shedSide, low, (x, z) => 3 - ((z - FRONT + 0.3) * 0.2) / 3.55, BOARDS);
  for (const e of [wingGate, wingMoat]) wall(f, e, 2.6, 3.75, BOARDS);
  // The gables follow the two slopes of the roof up to the clipped end.
  const gableUp = (e, y0, left, right) => { // left, right: [distance and height at the wall, distance at the break]
    const P = (t, y) => { const [x, z] = at(e, t); return [x, y, z]; };
    f.quad(BOARDS, P(0, y0), P(e.len, y0), P(e.len, right[0]), P(0, left[0]), [e.n[0], 0, e.n[1]]);
    f.quad(BOARDS, P(0, left[0]), P(e.len, right[0]), P(right[1], BREAK), P(left[1], BREAK), [e.n[0], 0, e.n[1]]);
    return [(y) => Math.max(0, ((y - left[0]) / (BREAK - left[0])) * left[1]), (y) => e.len - Math.max(0, ((y - right[0]) / (BREAK - right[0])) * (e.len - right[1]))];
  };
  const back = 3.1, side = 3.72, inset = STEEP + 0.1 - 0.35;
  const spans = new Map([[gate, gableUp(gate, 3, [back, inset], [side, gate.len - inset + 0.1])], [moat, gableUp(moat, 3, [side, inset - 0.1], [back, moat.len - inset])], [front, gableUp(front, 3.1, [side, STEEP - 0.35], [side, front.len - STEEP + 0.35])]]);
  // Windows and doors.
  for (const t of [1.5, 4.9, 8.3]) b.open(north, t, 0.95, 1, 1.35, sash);
  for (const e of [gate, moat]) b.open(e, 2.5, 3.45, 0.85, 1.1, sash);
  b.open(gate, 2.5, 1, 1, 1.5, sash); b.open(moat, 2.5, 1, 1, 1.5, sash);
  for (const t of [1.45, 4.35]) b.open(front, t, 0.95, 1.05, 1.6, sash);
  b.open(front, front.len / 2, 3.5, 0.9, 1.15, sash);
  b.open(porchFront, porchFront.len / 2, 1, 1, 1.25, { ...sash, lit: 1 });
  b.open(porchSide, 1.15, 1, 0.8, 1.25, { ...sash, lit: 1 }); b.open(porchSide, 2.6, FOOT + 0.05, 0.95, 2.1, { ...door, glass: LIT }); p.steps(...at(porchSide, 2.6, 0.05), ...porchSide.n, 1.3, FOOT + 0.05, 0.6);
  b.open(shedSide, shedSide.len / 2 + 0.4, FOOT + 0.05, 0.9, 2, door); p.steps(...at(shedSide, shedSide.len / 2 + 0.4, 0.05), ...shedSide.n, 1.4, FOOT + 0.05, 0.5);
  for (const [e, top] of walls) {
    const [t0, t1] = spans.get(e) ?? [];
    b.laps(e, FOOT, spans.has(e) ? BREAK - 0.1 : top, { t0, t1, pitch: 0.17 });
    for (const t of [0.08, e.len - 0.08]) f.block(...at(e, t), ...e.n, 0.16, FOOT, top, 0.04, BROWN);
    if (spans.has(e)) f.block(...at(e, e.len / 2), ...e.n, e.len, 3.05, 3.17, 0.05, BROWN);
  }
  // Roof: steep below, flatter above, both ends and the gable to the street clipped.
  const zb = BACK + STEEP + 0.15, zf = FRONT - STEEP, [xa, xb] = WING, xm = (xa + xb) / 2, clip = 1.5;
  sheet(f, [[0, EAVE_BACK, BACK], [LONG, EAVE_BACK, BACK], [LONG, BREAK, zb], [0, BREAK, zb]]);
  sheet(f, [[0, EAVE, FRONT], [LONG, EAVE, FRONT], [LONG, BREAK, zf], [0, BREAK, zf]]);
  sheet(f, [[0, BREAK, zb], [LONG, BREAK, zb], [LONG - clip, RIDGE, MID], [clip, RIDGE, MID]]);
  sheet(f, [[0, BREAK, zf], [LONG, BREAK, zf], [LONG - clip, RIDGE, MID], [clip, RIDGE, MID]]);
  for (const [x, i] of [[0, clip], [LONG, LONG - clip]]) { sheet(f, [[x, BREAK, zb], [x, BREAK, zf], [i, RIDGE, MID]]); crest(p, [x, BREAK, zb], [i, RIDGE, MID], [x, BREAK, zf]); }
  for (const [x, q] of [[xa, 1], [xb, -1]]) {
    sheet(f, [[x, EAVE, zf], [x, EAVE, OUT], [x + q * STEEP, BREAK, OUT], [x + q * STEEP, BREAK, zf]]);
    sheet(f, [[x + q * STEEP, BREAK, zf - 0.6], [x + q * STEEP, BREAK, OUT], [xm, RIDGE, OUT - clip], [xm, RIDGE, MID]]);
    crest(p, [x + q * STEEP, BREAK, OUT], [xm, RIDGE, OUT - clip]);
  }
  sheet(f, [[xa + STEEP, BREAK, OUT], [xb - STEEP, BREAK, OUT], [xm, RIDGE, OUT - clip]]);
  crest(p, [clip, RIDGE, MID], [LONG - clip, RIDGE, MID]); crest(p, [xm, RIDGE, MID], [xm, RIDGE, OUT - clip]);
  f.chimney(xm + 0.1, 3.9, RIDGE - 0.6, RIDGE + 0.95, 0.75, 0.75, CHIMNEY);
  // Low roofs of sheet over the glass porch, closed in long ago, over the shed, and along the end towards the tables.
  sheet(f, [[xb - 0.35, 3.05, FRONT - 0.3], [LONG - 0.05, 3.05, FRONT - 0.3], [LONG - 0.05, 2.75, OUT], [xb - 0.35, 2.75, OUT]], SHEET);
  sheet(f, [[0, 3, FRONT - 0.3], [xa + 0.35, 3, FRONT - 0.3], [xa + 0.35, 2.8, OUT], [0, 2.8, OUT]], SHEET);
  sheet(f, [[0.4, 2.8, 0.05], [0.4, 2.8, 5.5], [-1.3, 2.5, 5.5], [-1.3, 2.5, 0.05]], SHEET);
  // Striped awnings over the two windows to the street, and what the house is, in place of its name.
  for (const t of [1.45, 4.35]) for (let i = 0; i < 9; i++) {
    const P = (u, y, d) => { const [x, z] = at(front, t - 0.63 + u * 0.14, d); return [x, y, z]; }, hex = i % 2 ? CREAM : YELLOW;
    for (const up of [1, -1]) f.quad(hex, P(i, 2.68, 0.1), P(i + 1, 2.68, 0.1), P(i + 1, 2.02, 0.75), P(i, 2.02, 0.75), [0, up, up * 0.9]);
    for (const s of [1, -1]) f.quad(hex, P(i, 2.02, 0.75), P(i + 1, 2.02, 0.75), P(i + 1, 1.87, 0.75), P(i, 1.87, 0.75), [0, 0, s]);
  }
  capitals(f, (u, v, d) => { const [x, z] = at(front, front.len / 2 - 1.35 - u, d); return [x, 3.55 + v, z]; }, 'CAFE', 0.05, 0.03, BROWN);
  // The roof over the tables: dark, on thin steel posts.
  const [x0, x1] = TABLES.x, [z0, z1] = TABLES.z, y = (x) => 2.5 + ((x - x0) / (x1 - x0)) * 0.15;
  sheet(f, [[x0, y(x0), z0], [x1, y(x1), z0], [x1, y(x1), z1], [x0, y(x0), z1]], SMOKED, STEEL);
  for (const [x, z] of POSTS) p.box(0.08, y(x) - p.ground(x, z), 0.08, STEEL, x, (y(x) + p.ground(x, z)) / 2, z);
  for (let z = z0; z < z1 + 0.1; z += (z1 - z0) / 9) p.limb([x0, y(x0) + THICK + 0.02, z], [x1, y(x1) + THICK + 0.02, z], 0.03, 0.03, STEEL, 4);
  p.bare(...rect(x0, x1, z0, z1));
  for (let i = 0; i < 9; i++) for (let k = 0; k < 10; k++) { // gravel under it, laid on the slope of the ground
    const P = (a, c) => { const x = x0 + ((x1 - x0) * a) / 9, z = z0 + ((z1 - z0) * c) / 10; return [x, p.ground(x, z) + 0.05, z]; };
    f.quad(GRAVEL, P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1), [0, 1, 0]);
  }
  for (const [x, z] of SEATS) {
    const g = p.ground(x, z);
    p.box(1.8, 0.05, 0.75, OAK, x, g + 0.73, z);
    for (const s of [-1, 1]) { p.box(0.07, 0.72, 0.6, STEEL, x + s * 0.7, g + 0.36, z); p.box(1.8, 0.05, 0.28, OAK, x, g + 0.45, z + s * 0.62); for (const q of [-1, 1]) p.box(0.05, 0.44, 0.24, STEEL, x + q * 0.7, g + 0.22, z + s * 0.62); }
  }
}

function booth(p, f, drop) {
  const house = p.grow(TOILETS, -0.4), eight = p.grow(BOOTH, -0.35), EAVES = 2.7, LOW = 2.4;
  const small = { frame: BROWN, fw: 0.12, out: 0.05, bars: [1, 1], bar: WHITE, sill: 0.1, lit: 0.6, depth: 0.1 }, door = { ...small, sill: 0, glass: OAK, planks: true };
  for (const [r, top] of [[house, EAVES], [eight, LOW]]) {
    f.band(r, -drop, 0.2, 0.04, STONE); f.walls(r, 0.2, top, PANEL);
    for (const e of edges(r)) { for (const t of [0.07, e.len - 0.07]) f.block(...at(e, t), ...e.n, 0.14, 0.2, top, 0.05, BROWN); f.block(...at(e, e.len / 2), ...e.n, e.len, top - 0.16, top, 0.04, BROWN); }
  }
  const [north, park, street, path] = edges(house), pathDoors = [2.6, 5.8];
  for (const t of [1.45, 4.2, 7]) f.window(...at(path, t), ...path.n, 1.7, 0.7, 0.55, small);
  for (const t of pathDoors) f.window(...at(path, t + 0.05), ...path.n, 0.15, 0.85, 2, door);
  f.window(...at(street, street.len / 2), ...street.n, 0.95, 2.2, 1.2, { ...small, bars: [3, 0], lit: 1 }); f.block(...at(street, street.len / 2), ...street.n, 2.5, 0.88, 0.95, 0.3, OAK);
  f.window(...at(park, 1.6), ...park.n, 0.15, 0.95, 2.05, door); for (const t of [3.6, 6.4]) f.window(...at(park, t), ...park.n, 1.7, 0.7, 0.55, small);
  f.window(...at(north, 4.1), ...north.n, 1.7, 0.6, 0.55, small);
  for (const e of edges(eight)) { // blank towards the house, a hatch to the path, small windows on the other six sides
    const m = at(e, e.len / 2), wide = e.len > 1.9;
    if (e.n[1] > 0.9) continue;
    if (e.n[0] < -0.9) { f.window(...m, ...e.n, 1, 1.5, 1, { ...small, bars: [2, 0], lit: 1 }); f.block(...m, ...e.n, 1.8, 0.93, 1, 0.28, OAK); } else f.window(...m, ...e.n, 1.35, wide ? 0.8 : 0.62, 0.62, small);
  }
  // Tiled hips; the booth's roof ends in a point.
  const H = 4.45, end = 2.8, a = [2.8, H, end], b = [2.8, H, 9.2 - end], c = TOILETS.map(([x, z]) => [x, EAVES, z]);
  sheet(f, [c[0], c[1], a]); sheet(f, [c[1], c[2], b, a]); sheet(f, [c[2], c[3], b]); sheet(f, [c[3], c[0], a, b]);
  crest(p, a, b); crest(p, c[0], a, c[1]); crest(p, c[3], b, c[2]);
  const tip = [1, 3.65, -2.85];
  BOOTH.forEach((a, i) => { const c = BOOTH[(i + 1) % 8]; sheet(f, [[a[0], LOW, a[1]], [c[0], LOW, c[1]], tip]); crest(p, [a[0], LOW, a[1]], tip); });
  p.ball(0.14, TILE, tip[0], tip[1] + 0.2, tip[2]);
}
