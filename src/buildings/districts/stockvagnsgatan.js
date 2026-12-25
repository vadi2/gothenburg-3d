// The five rows of homes at Träringen and Stockvagnsgatan, 1953 to 1957, HSB's architects (T56): one storey towards the lane, two towards the garden, under one roof whose ridge
// lies nearer the garden and which runs on over the porches between the garages. Outlines and heights: base map of the city, chimneys: photo of 2025.
// The brick, the doors and the windows are a guess: docs/reference/kalltorp.md, "Träringen's rows".
import { LAMELLA } from '../styles.js';

const BRICK = '#cdb483', WHITE = '#eceae3', DOORS = ['#6b4a35', '#3f5a52', '#8a3b2e', '#4a5866'], SCREEN = '#8f7a62';
const pane = (win, u, w, y) => ({ win, u, w, y }), DOWN = [0.95, 2.2], UP = [3.3, 4.6];
const PORCH = 3.8; // m: half as wide as a porch, which has a double garage before it

/**
 * [x, z] of the garden wall's ends and of the other wall's, both in the way the walls run with the house on the left, and the middles of the four porches in metres along the second.
 * Two homes share a porch; between two porches the doors of their neighbours stand side by side.
 */
export const ROWS = [
  [5247.35, -670.65, [5221.7, -688.7], [5263.5, -646.6], [5270, -653.1], [5228.2, -695.1], [8.8, 22.7, 36.6, 50.5]],
  [5223.1, -643.35, [5201.1, -662.1], [5238, -618.7], [5245.1, -624.7], [5208.1, -668], [7.5, 21.5, 35.5, 49.5]],
  [5191.3, -625.2, [5173.1, -647.7], [5201.5, -598.2], [5209.5, -602.8], [5181.1, -652.2], [7.5, 21.5, 35.5, 49.5]],
  [5157.8, -606.9, [5140.7, -635.4], [5166.4, -574.8], [5174.9, -578.4], [5149.2, -639], [8.6, 24.8, 40.9, 57.1]],
  [5121.4, -598.65, [5107, -627.4], [5127, -567], [5135.8, -570], [5115.7, -630.3], [8.6, 24.8, 38.8, 55]],
];
/** Is this the middle of one of their double garages, before a porch? */
export const isTwin = (x, z) => ROWS.some(([, , , , f0, f1, porches]) => {
  const e = f1[0] - f0[0], s = f1[1] - f0[1], long = Math.hypot(e, s);
  return porches.some((u) => Math.hypot(x - f0[0] - e * u / long, z - f0[1] - s * u / long) < 5);
});
const line = ([x0, z0], [x1, z1]) => [x0, -z0, x1, -z1];
const door = (u, i) => ({ door: DOORS[i % 4], u, w: 0.95, over: 1 });

function row([x, z, b0, b1, f0, f1, porches], n) {
  const long = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]), last = porches.length - 1;
  const edges = [0, ...porches.flatMap((c, i) => (i < last ? [c, (c + porches[i + 1]) / 2] : [c])), long]; // the walls between the homes
  const pair = porches.slice(0, last).flatMap((c, i) => { const g = (c + porches[i + 1]) / 2; return [door(g - 1.35, i + n), door(g + 0.4, i + n + 1), pane(1, g - 2.6, 0.7, DOWN), pane(1, g + 1.9, 0.7, DOWN)]; });
  const [from, to] = [porches[0] - PORCH, porches[last] + PORCH];
  const front = [...pair, door(from - 1.4, n), pane(2, from - 3.3, 1.3, DOWN), door(to + 0.45, n + 2), pane(2, to + 2, 1.3, DOWN)];
  const garden = edges.slice(0, -1).flatMap((e, i) => {
    const a = long - edges[i + 1], w = edges[i + 1] - e; // the garden wall runs the other way
    return [pane(3, a + 0.7, 2.3, [0.6, 2.2]), { door: WHITE, u: a + 3.4, w: 0.9, glass: 1 }, pane(1, a + w - 1.8, 0.8, DOWN), pane(2, a + 0.9, 1.5, UP), pane(2, a + w - 2.6, 1.5, UP), ...(i ? [{ box: SCREEN, u: a + w - 0.05, w: 0.1, h: 1.8, deep: 3 }] : [])];
  });
  const gable = [pane(2, 1.6, 1.3, UP)];
  return [x, z, {
    style: LAMELLA, walls: [BRICK], brick: 1, blind: 1, gable: BRICK, plain: 1, street: 1, stack: 0, roof: 'gabled', tiles: 1, felt: '#c9714f', pitch: 0.78, steep: 1, higher: 2.8, eaves: 0.3,
    falls: [(f0[0] + f1[0]) / 2 + (f0[0] - b1[0]) * 99, -(f0[1] + f1[1]) / 2 - (f0[1] - b1[1]) * 99],
    chimneys: [{ at: edges.slice(0, -1).map((e) => 1 - (e + 0.8) / long), off: 0.6, size: [0.42, 0.34], up: 0.9, col: '#6a463c' }],
    terrace: { unit: long, white: WHITE, homes: [{ line: line(f0, f1), parts: front }, { line: line(b0, b1), parts: garden }, { line: line(b1, f0), parts: gable }] },
  }];
}

export const HOUSES = ROWS.map(row);
