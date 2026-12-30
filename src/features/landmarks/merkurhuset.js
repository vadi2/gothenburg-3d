// Merkurhuset, the new part on Stora Badhusgatan by Rosenlund: offices by Olsson Lyckefors, 2022, Kasper Salin prize. A grid of long grey-beige bricks, windows that go round the corners,
// slanting glass between brick fins on top; at the ends the stairs and lifts in round brick towers without a window.
// Heights, axes and the towers from the architect's elevations, plan and section and from photographs of 2022 (docs/reference/merkurhuset-ekmansgatan.md), the outline from the city's base map, the roof from its aerial photo of 2025. The eight street trees are left out: the map has a path where they stand.
// Guesses: which panes of the ground floor are doors, the windows to the yard, which only the plan shows, and the gate to the slot beside the old house.
// Local frame: x along Stora Badhusgatan from Surbrunnsgatan to the north-east, z = 0.75 the front, the yard at z = -13.
import { paint } from '../../core/landmark-kit.js';
import { along, field, ledge, range, UP } from './boards.js';
import { at, edges, lid, ROOM, UNLIT } from './facade.js';
import { front } from './haga-corners.js';
import { hash01 } from '../../core/geo.js';

const BRICK = paint('#96938f', 'brick'), COPING = paint('#8f908c', 0), FRAME = paint('#2f3336', 0), OAK = paint('#a87244', 'wood'), PANEL = paint('#43474b', 0), MOSS = paint('#7d7a4a', 'step'), GRAVEL = paint('#8d8b85', 'paving'), PIPE = paint('#1f2224', 0), SKY = paint('#8fa6ad', 'pane');

const arc = (cx, cz, r, a0, a1, n = 9) => range(n + 1).map((i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
const X0 = 0.25, X1 = 55.75, Z0 = 0.75, YARD = -13, WEST = -2; // the glazed part ends at z = WEST towards Surbrunnsgatan, where the round towers begin
const RING = [[X0, Z0], [X1, Z0], [X1, -13.2],
  ...arc(54.6, -14.9, 1.5, 60, -90, 14), [42.9, -16.4], [42.9, YARD], [-0.2, YARD], [-0.2, -12.5], // the northern tower, the wall to the yard
  ...arc(-1.6, -11, 1.5, 270, 180), ...arc(-1.6, -8.35, 1.5, 180, 120, 6), // the stairs
  ...arc(-1.8, -5.5, 1.28, 243, 122, 12), ...arc(-1.8, -3.25, 1.25, 237, 90, 14), [X0, WEST]]; // a slit of glass, two lifts
const SIDES = edges(RING), [FRONT, EAST] = SIDES, SHORT = SIDES.at(-1), BACK = SIDES.find((e) => e.a[0] === 42.9 && e.b[0] === -0.2), SLIT = SIDES.find((e) => Math.abs(e.a[1] + 7.05) < 0.02 && Math.abs(e.b[1] + 6.64) < 0.02);
// Above the pavement: the glass of the ground floor ends at BASE, then bands and rows of windows in turns up to EDGE; the fins and towers end at TOP.
const BASE = 3.13, STOREY = 3.25, HIGH = 1.94, EDGE = 23.95, TOP = 27.15, DEEP = 0.28, PIER = 1.2, SLOPE = 3.1;
const GATE = [[-0.3, -12.4], [-0.3, -14.9], [-0.1, -14.9], [-0.1, -12.4]]; // shuts the narrow slot between this house and the old one (merkurhuset-old.js)
const GRID = [[FRONT, range(10).map((i) => 3.5 + 5.4 * i)], [EAST, [2.65, 7, 11.35]], [SHORT, []]]; // the middles of the piers

export default [{ name: 'Merkurhuset, the new part', at: [-686, 414.7], origin: [-690.5, 432.4], heading: 56, door: [10, 1.4], fine: true, open: true, solids: [RING, GATE], build }];

function build(p, f, drop) {
  const g = f.fine ?? f, wall = (e, y0, y1, hex = BRICK) => f.quad(hex, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]);
  for (const e of SIDES) if (![FRONT, EAST, SHORT, BACK].includes(e)) wall(e, -drop, TOP, e === SLIT ? UNLIT : BRICK);
  if (SLIT) { const P = along(SLIT); range(8).forEach((k) => ledge(g, P, FRAME, 0, SLIT.len, 1 + STOREY * k, 1.08 + STOREY * k, 0.03)); }
  GRID.forEach(([e, piers], k) => { grid(f, g, e, piers, k); street(p, f, e, piers, k, drop); });
  yard(p, f, drop); top(f, g);
}

/** Six rows of windows between bands of brick; the glass runs on behind the piers and round the corners. */
function grid(f, g, e, piers, side) {
  const P = along(e), ends = [0, ...piers, e.len], near = side === 1 ? DEEP : 0, far = side === 0 ? DEEP : 0; // where two walls of glass meet they stop at each other
  for (let k = 0; k <= 6; k++) { const y0 = BASE + STOREY * k; ledge(f, P, BRICK, 0, e.len, y0, k === 6 ? EDGE : y0 + STOREY - HIGH, 0.02, -DEEP - 0.02); }
  for (let k = 0; k < 6; k++) {
    const y0 = BASE + STOREY * k + STOREY - HIGH, y1 = y0 + HIGH;
    for (let i = 0; i + 1 < ends.length; i++) {
      const a = i ? ends[i] : side === 1 ? near : side === 2 ? 0 : DEEP, b = i + 2 < ends.length ? ends[i + 1] : side === 2 ? e.len - DEEP : e.len - far;
      field(f, P, hash01(side * 57 + k * 131 + i * 17) < 0.45 ? ROOM : UNLIT, a, b, y0, y1, -DEEP);
      const l = i ? a + PIER / 2 : a, r = i + 2 < ends.length ? b - PIER / 2 : b, bar = l + (r - l) * (i % 2 ? 0.29 : 0.71);
      if (r - l > 2.9) ledge(g, P, FRAME, bar - 0.035, bar + 0.035, y0, y1, -DEEP + 0.05, -DEEP);
      for (const [q0, q1] of [[y0, y0 + 0.07], [y1 - 0.07, y1]]) field(g, P, FRAME, l, r, q0, q1, -DEEP + 0.03);
      for (const [t, w] of [[l, 1], [r, -1]]) field(g, P, FRAME, Math.min(t, t + w * 0.07), Math.max(t, t + w * 0.07), y0, y1, -DEEP + 0.03);
    }
  }
  for (const t of piers) pier(f, P, t, BASE + 0.02, EDGE, -0.03);
  if (side) { const t = side === 1 ? e.len : 0; f.quad(BRICK, P(t, -1, 0), P(t, EDGE, 0), P(t, EDGE, -DEEP - 0.02), P(t, -1, -DEEP - 0.02), P.u.map((v) => (side === 1 ? -v : v))); } // the tower's wall behind the glass
}

/** A pier of brick with its two sides. */
function pier(f, P, t, y0, y1, d, hex = BRICK, back = -DEEP) {
  const [l, r] = [t - PIER / 2, t + PIER / 2]; field(f, P, hex, l, r, y0, y1, d);
  for (const [q, s] of [[l, -1], [r, 1]]) f.quad(hex, P(q, y0, d), P(q, y0, back), P(q, y1, back), P(q, y1, d), P.u.map((v) => v * s));
}

/** The ground floor: large panes in oak between dark panels, a dark foot; four bays have a door. */
function street(p, f, e, piers, side, drop) {
  const F = front(f, e), P = along(e), ends = [-PIER / 2, ...piers, e.len + PIER / 2], y = (t) => p.ground(...at(e, t, 0.4));
  f.quad(PANEL, P(0, -drop, -0.06), P(e.len, -drop, -0.06), P(e.len, BASE, -0.06), P(0, BASE, -0.06), P.n);
  for (let i = 0; i + 1 < ends.length; i++) {
    const l = ends[i] + PIER / 2 + 0.06, r = ends[i + 1] - PIER / 2 - 0.06, w = r - l, way = side === 0 && [0, 1, 4, 8].includes(i);
    if (side === 1 && i === 2) { F.door(l + 2, 2.3, 1, { frame: PANEL, bar: PANEL, glass: PANEL, door: true, fw: 0.06, out: 0.02, depth: 0.1 }); continue; }
    if (side === 1 && i === 3) continue; // no glass by the stairs
    const cut = way ? 1.15 : 0, a = l + cut, q = Math.max(y(a), y(r)) + 0.22, pane = { frame: OAK, bar: OAK, fw: 0.1, out: 0.02, depth: 0.14, lit: 0.8 };
    if (way) F.door(l + 0.55, BASE - 0.12, 0.98, { ...pane, glass: OAK, door: true, panes: true });
    F.window((a + r) / 2, q, r - a - 0.12, BASE - 0.12 - q, { ...pane, bars: [w > 3.5 && !way ? 1 : 0, 0] });
  }
}

/** The back: the plain wall beside the old house, then the rows of windows that look out over its roof, as in the plan; the ones below would face its wall at 1.8 m. */
function yard(p, f, drop) {
  const F = front(f, BACK), P = along(BACK); f.quad(BRICK, P(0, -drop, 0), P(BACK.len, -drop, 0), P(BACK.len, TOP, 0), P(0, TOP, 0), P.n);
  for (const k of [4, 5, 6]) range(8).forEach((i) => F.window(3 + 3.6 * i, BASE + STOREY * k + STOREY - HIGH, 2.4, HIGH, { frame: FRAME, bar: FRAME, bars: [1, 0], fw: 0.06, out: 0.01, depth: 0.15, lit: 0.35 }));
  const y = p.ground(-0.2, -13.6); p.box(0.08, 3, 2.3, PANEL, -0.2, y + 1, -13.63);
}

/** The top floor: glass that leans back between the fins, each with the end of a pipe near its top; a roof of stonecrop. */
function top(f, g) {
  const y1 = 25.2, y2 = TOP - 0.25, flat = (hex, x0, x1, z0, z1, y) => f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], UP);
  for (const [e, piers] of GRID.slice(0, 2)) {
    const P = along(e), stops = e === EAST ? [...piers, e.len + PIER / 2] : piers;
    for (const t of piers) {
      pier(f, P, t, EDGE - 0.02, TOP, -0.03, BRICK, -SLOPE - 0.3); f.quad(COPING, P(t - PIER / 2 - 0.03, TOP + 0.02, 0), P(t + PIER / 2 + 0.03, TOP + 0.02, 0), P(t + PIER / 2 + 0.03, TOP + 0.02, -SLOPE - 0.3), P(t - PIER / 2 - 0.03, TOP + 0.02, -SLOPE - 0.3), UP);
      const hole = (k, r, d) => P(t + Math.cos((k * Math.PI) / 6) * r, 25.95 + Math.sin((k * Math.PI) / 6) * r, d);
      range(12).forEach((k) => { f.tri(PIPE, P(t, 25.95, 0), hole(k, 0.26, 0), hole(k + 1, 0.26, 0), P.n); g.quad(COPING, hole(k, 0.24, 0.05), hole(k + 1, 0.24, 0.05), hole(k + 1, 0.31, 0.05), hole(k, 0.31, 0.05), P.n); });
    }
    for (let i = 0; i + 1 < stops.length; i++) {
      const l = stops[i] + PIER / 2, r = stops[i + 1] - PIER / 2, up = [P.n[0], 1.6, P.n[2]], S = (t, k, o = 0) => P(t, y1 + (y2 - y1) * k + o, -DEEP - (SLOPE - DEEP) * k);
      field(f, P, hash01(i * 31 + (e === EAST ? 7 : 0)) < 0.5 ? ROOM : UNLIT, l, r, EDGE, y1, -DEEP); f.quad(SKY, S(l, 0), S(r, 0), S(r, 1), S(l, 1), up);
      const bars = [l + 0.04, l + (r - l) * 0.29, l + (r - l) * 0.71, r - 0.04]; for (const t of bars) { g.quad(FRAME, S(t - 0.04, 0, 0.03), S(t + 0.04, 0, 0.03), S(t + 0.04, 1, 0.03), S(t - 0.04, 1, 0.03), up); field(g, P, FRAME, t - 0.03, t + 0.03, EDGE, y1, -DEEP + 0.03); }
      ledge(f, P, FRAME, l, r, y1 - 0.05, y1 + 0.05, -DEEP + 0.07, -DEEP - 0.05); ledge(f, P, COPING, l, r, y2 - 0.05, TOP, -SLOPE + 0.05, -SLOPE - 0.2);
    }
  }
  // The open corners, and the walls that stand back behind them.
  flat(GRAVEL, X0, 3.2, WEST, Z0, EDGE - 0.02); flat(GRAVEL, 52.9, X1, -1.4, Z0, EDGE - 0.02);
  for (const [x0, x1, z] of [[-0.2, 3.2, WEST], [X1 - SLOPE - 0.05, X1, -13.2]]) field(f, along({ a: [x0, z], b: [x1, z], len: x1 - x0, n: [0, 1] }), BRICK, 0, x1 - x0, EDGE - 0.02, TOP);
  // The roof, within a thin edge.
  const y = TOP - 0.1, z = Z0 - SLOPE - 0.05, x = X1 - SLOPE - 0.05; flat(MOSS, 0.2, x, YARD, z, y); flat(GRAVEL, 0.2, 3.2, z, WEST, y); lid(f, [[x, -13.2], ...RING.slice(2, 20), [x, YARD]], [54, -14], y, MOSS); lid(f, [...RING.slice(20, -1), [0.2, WEST], [0.2, YARD]], [-0.6, -7.5], y, GRAVEL);
  for (const e of SIDES.slice(2, -1)) ledge(f, along(e), COPING, 0, e.len, TOP - 0.02, TOP + 0.05, 0.04, -0.25);
}
