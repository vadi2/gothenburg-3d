// S:t Lukas and S:t Markus kapell on Västra kyrkogården, 1966 (Sven Brolid): two tall boxes of white marble standing out of a low house under copper, a white wall round
// the bed before them, and the long low building in the west with the slab of the old crematorium's chimney.
// Outlines and the heights of the roofs: the city's survey. Roof lights, chimneys, hatches and the white wall: its aerial photo of 2025. The southern fronts, the rows of slits,
// the porch and the chimney: a photo in the city museum's conservation programme (looked at only). Nobody photographed the east: its narrow windows are described, their number is a guess.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';

const MARBLE = paint('#d9dad6', 'step'), WHITE = paint('#dcdbd5', 'ochre'), COPPER = paint('#7fb4a7', 'copper'), GREEN = paint('#6d9c90', 0), BROWN = paint('#988783', 'copper'), EDGE = paint('#3b3a38', 0), BLACK = paint('#1f2224', 0);
const GLASS = paint('#39444a', 'pane'), FLUE = paint('#6d5a50', 0), STONE = paint('#a9a8a3', 'granite'), OAK = paint('#6d5139', 'wood'), POST = paint('#e2e1dc', 0);

// x to the east, z to the south along the house, y = 0 at its floor.
const at = { origin: [-3037.6, 3055.2], heading: -10.08, sea: 28.45, fine: true };
const LONG = 53.65, WIDE = 22.6, LOW = 3.35, TALL = 9.75, DEEP = 15.6, SIDE = 8.45; // the house, the eaves of both roofs, the chapels
const EAST = [WIDE, 27.5, 30.5, 42.3], WEST = [-5.5, 0, 18.9, 31.4];
const WALL = [rect(32.3, 32.6, 8.7, 45.4), rect(26.2, 32.3, 8.7, 9), rect(26.2, 26.5, 9, 11.4), rect(29.4, 32.3, 45.1, 45.4)];
const SHED = [[-23.6, 11.6], [-23.6, 46.5], [-18, 46.5], [-17.6, -12.1], [-25, -12.1], [-25, 11.6]], CHIMNEY = rect(-22.45, -20.35, 31.25, 31.75);

export default [
  { ...at, name: 'S:t Lukas and S:t Markus kapell', at: [-3030, 3083], door: [WIDE, 4], open: true, solids: [rect(0, WIDE, 0, LONG), rect(...EAST), rect(...WEST), ...WALL], build: chapels },
  { ...at, name: 'Västra kyrkogården, long building', at: [-3061, 3080], door: [-17.6, 20], open: true, solids: [SHED, CHIMNEY], build: shed },
];

/** Edge of a flat roof round a ring: a strip of metal and the lid. */
function lid(p, ring, y, high, edge, top) { p.prism(p.grow(ring, 0.12), y - high, y, edge, top); }

function chapels(p, f, drop) {
  const foot = -drop - 1.5, house = [[DEEP, 0], [WIDE, 0], [WIDE, LONG], [DEEP, LONG], [DEEP, LONG - SIDE], [0, LONG - SIDE], [0, SIDE], [DEEP, SIDE]];
  f.walls(house, foot, 0.12, STONE); f.walls(house, 0.12, LOW - 0.2, WHITE); lid(p, house, LOW, 0.24, GREEN, COPPER);
  for (const [ring, y, edge, top] of [[rect(...EAST), LOW - 0.25, GREEN, COPPER], [rect(...WEST), LOW - 0.35, EDGE, BROWN]]) { f.walls(ring, foot, 0.12, STONE); f.walls(ring, 0.12, y - 0.2, WHITE); lid(p, ring, y, 0.24, edge, top); }
  chapel(p, f, 0, -1, foot); chapel(p, f, LONG, 1, foot);
  roof(p, f);

  const slim = { frame: WHITE, bar: EDGE, bars: [0, 1], fw: 0.04, out: 0.01, depth: 0.22, lit: 0.5 }, pane = { frame: EDGE, bar: EDGE, bars: [1, 0], fw: 0.06, out: 0.02, depth: 0.16, lit: 0.4 };
  const leaf = { frame: EDGE, glass: OAK, bar: OAK, bars: [1, 0], panes: true, fan: false, fw: 0.1, out: 0.03, depth: 0.25, lit: 0.6 };
  // Ways in, in the east, each in the middle of tall narrow windows
  for (const z of [4.4, 49.2]) { f.door(WIDE, z, 1, 0, 2.45, 1.9, leaf); for (const o of [-3.6, -2.9, -2.2, -1.5, 1.5, 2.2, 2.9, 3.6]) f.window(WIDE, z + o, 1, 0, 0.25, 0.42, 2.6, slim); }
  for (let z = 11.5; z < 29; z += 2.9) f.window(WIDE, z, 1, 0, 0.7, 1.9, 1.7, pane);
  for (const z of [33.4, 36.4, 39.4]) f.window(EAST[1], z, 1, 0, 0.7, 1.9, 1.6, pane);
  for (let i = 0; i < 8; i++) f.window(16.4 + i * 0.75, LONG, 0, 1, 0.25, 0.42, 2.6, slim); // beside S:t Lukas
  for (const z of [11.5, 14.7, 34.6, 37.8, 41]) f.window(0, z, -1, 0, 1.3, 1.9, 1.1, pane);
  f.door(WEST[0], 21, -1, 0, 2.3, 1.8, { ...leaf, panes: false }); for (const z of [25, 28.4]) f.window(WEST[0], z, -1, 0, 1.3, 1.9, 1.1, pane);
  for (const ring of WALL) { f.walls(ring, foot, 1.45, WHITE); p.prism(p.grow(ring, 0.03), 1.45, 1.52, POST, POST); }
}

/** One of the two boxes. Its outer long side, at `z` and looking towards `s`, is nothing but slits; the others are blank. */
function chapel(p, f, z, s, foot) {
  const n = 18, a = Math.min(z, z - s * SIDE), b = a + SIDE, ring = rect(0, DEEP, a, b), mid = (a + b) / 2, top = TALL + 0.85, out = 0.1;
  f.walls(p.grow(ring, 0.02), foot, TALL, MARBLE);
  for (const [x, m] of [[-0.02, -1], [DEEP + 0.02, 1]]) f.tri(MARBLE, [x, TALL, a], [x, TALL, b], [x, top - 0.1, mid], [m, 0, 0]);
  for (let i = 0; i < n; i++) f.window((DEEP * (i + 0.5)) / n, z + s * 0.02, 0, s, 0.06, 0.34, TALL - 0.3, { frame: MARBLE, bars: [0, 0], fw: 0.03, out: 0.01, depth: 0.2, lit: 0.7 });
  for (const [q, o] of [[a - out, -1], [b + out, 1]]) {
    f.quad(COPPER, [-out, TALL, q], [DEEP + out, TALL, q], [DEEP + out, top, mid], [-out, top, mid], [0, 1, o * 0.1]); f.block(DEEP / 2, q - o * out, 0, o, DEEP + 2 * out, TALL - 0.16, TALL + 0.01, out, GREEN);
    for (const [x, m] of [[-out, -1], [DEEP + out, 1]]) f.quad(GREEN, [x, TALL - 0.16, q], [x, TALL, q], [x, top, mid], [x, top - 0.16, mid], [m, 0, 0]);
  }
  p.block(4.7, 6.5, TALL + 0.5, top + 0.35, mid - 1.05, mid + 0.35, GREEN); p.block(4.85, 6.35, top + 0.35, top + 0.4, mid - 0.95, mid + 0.25, BLACK);
}

/** Three-sided roof lights in rows, flues, on the low roof. */
function roof(p, f) {
  for (const [x, z] of [[2.3, 21.2], [2.3, 25.6], [2.3, 30], [2.3, 34.4], [5.6, 15.6], [5.6, 18.6], [5.6, 21.2], [5.6, 25.8], [5.6, 30.2], [5.6, 34.5], [10.9, 12.9], [10.9, 21.7], [10.9, 25.9], [10.9, 30.4], [10.9, 34.7], [19.1, 14.8], [19.1, 19.4], [19.1, 23.9], [19.1, 28.3], [19.1, 33]]) {
    const c = [0, 1, 2].map((i) => { const a = Math.PI * (0.5 + (2 * i) / 3); return [x + 0.72 * Math.cos(a), LOW, z + 0.72 * Math.sin(a)]; }), tip = [x, LOW + 0.7, z];
    c.forEach((q, i) => { const r = c[(i + 1) % 3]; f.tri(i === 1 ? GLASS : GREEN, q, r, tip, [q[0] + r[0] - 2 * x, 1, q[2] + r[2] - 2 * z]); });
  }
  for (const [x, z, w, d, h, hex] of [[13.3, 15.7, 0.9, 1.8, 1, FLUE], [16, 20.6, 1.2, 1.3, 1.6, POST], [13.1, 26.6, 1.3, 2, 1.6, FLUE], [13.1, 31, 0.9, 2.2, 1, FLUE], [13.2, 35.8, 1, 1.4, 1.1, FLUE], [17.3, 34.1, 0.4, 0.8, 0.6, EDGE]]) { p.block(x - w / 2, x + w / 2, LOW - 0.1, LOW + h, z - d / 2, z + d / 2, hex); p.block(x - w / 2 + 0.1, x + w / 2 - 0.1, LOW + h, LOW + h + 0.03, z - d / 2 + 0.1, z + d / 2 - 0.1, BLACK); }
}

/** The long building: white, a band of small windows, one leaning roof of brown sheet, at its southern end an open porch. */
function shed(p, f, drop) {
  const foot = -drop - 1.5, high = (x) => 3.3 + (x + 17.8) * 0.13, end = 53.5; // the roof falls to the west
  f.walls(SHED, foot, 0.12, STONE);
  SHED.forEach((a, i) => { const b = SHED[(i + 1) % SHED.length], n = [b[1] - a[1], a[0] - b[0]]; f.quad(WHITE, [a[0], 0.12, a[1]], [b[0], 0.12, b[1]], [b[0], high(b[0]) - 0.1, b[1]], [a[0], high(a[0]) - 0.1, a[1]], [-n[0], 0, -n[1]]); });
  const slab = (x0, x1, z0, z1) => {
    const P = (x, z, d) => [x, high(x) - d, z], q = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    f.quad(BROWN, ...q.map(([x, z]) => P(x, z, 0)), [0, 1, 0]); f.quad(WHITE, ...q.map(([x, z]) => P(x, z, 0.26)), [0, -1, 0]);
    q.forEach((a, i) => { const b = q[(i + 1) % 4]; f.quad(POST, P(...a, 0.26), P(...b, 0.26), P(...b, 0), P(...a, 0), [b[1] - a[1], 0, a[0] - b[0]]); });
  };
  slab(-25.15, -17.45, -12.3, 11.6); slab(-23.75, -17.75, 11.6, end);
  for (const x of [-23.4, -18.1]) for (const z of [48.7, 51, 53.2]) p.box(0.09, high(x) - 0.2 + 1.5, 0.09, POST, x, (high(x) - 0.2 - 1.5) / 2, z);
  f.quad(STONE, [-23.6, 0.02, 46.5], [-18, 0.02, 46.5], [-18, 0.02, end], [-23.6, 0.02, end], [0, 1, 0]);
  const pane = { frame: EDGE, bar: EDGE, bars: [1, 0], fw: 0.06, out: 0.02, depth: 0.14, lit: 0.3 }, leaf = { frame: POST, glass: OAK, bar: OAK, bars: [1, 0], panes: false, fan: false, fw: 0.09, out: 0.03, depth: 0.15 };
  const east = (z) => -17.6 - ((z + 12.1) / 58.6) * 0.4, tilt = Math.hypot(1, 0.4 / 58.6), n = [1 / tilt, 0.4 / 58.6 / tilt];
  for (let z = -10.5; z < 45; z += 2.4) f.window(east(z), z, ...n, 1.75, 1.7, 0.75, pane);
  for (let z = 13; z < 45; z += 2.4) f.window(-23.6, z, -1, 0, 1.6, 1.7, 0.7, pane);
  for (let z = -10.5; z < 11; z += 2.4) f.window(-25, z, -1, 0, 1.5, 1.7, 0.6, pane);
  f.door(-20.8, 46.5, 0, 1, 2.2, 1, leaf);
  // The chimney of the old crematorium: a slab in green copper, white below, its head cut in three steps (a shape of our own)
  const [[x0, z0], , [x1, z1]] = CHIMNEY;
  p.block(x0, x1, foot, 4.2, z0, z1, WHITE); p.block(x0 - 0.06, x1 + 0.06, 4.2, 8.7, z0 - 0.06, z1 + 0.06, COPPER);
  for (const [a, b, y] of [[0, 0.6, 9.4], [0.72, 1.38, 10], [1.5, 2.1, 9.1]]) p.block(x0 + a, x0 + b, 8.7, y, z0, z1, COPPER);
}
