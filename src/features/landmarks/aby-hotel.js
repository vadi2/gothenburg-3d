// The hotel by the race track in Åby, Mölndal, 2019: ten floors of rooms on three of offices on a tall ground floor, a white grid with ochre fields and one window in each, and low white rooms on the roof.
// Outline from the map. The front to the square is read off a photo (looked at only), scaled with its length; the ends and the back follow it. No signs.
// Beyond the city's height grid: `sea` is the ground before the front as the game draws it there. docs/reference/aby-east.md
import { paint } from '../../core/landmark-kit.js';
import { edges, lid, rect } from './facade.js';

const WHITE = paint('#d9d4c8', 'concrete'), OCHRE = paint('#c9aa6b', 0), FRAME = paint('#4a4844', 0), GOLD = paint('#a9843f', 0), ROOF = paint('#5d6468', 'roofing'), STEP = paint('#a9a69e', 'granite');

// +x out of the front, to the west; z along it, to the north.
export default [{ name: 'The hotel by the race track in Åby', at: [2184, 6456], origin: [2174.6, 6455.1], heading: 176.25, sea: 10.4, door: [2, 6], fine: true, tall: 52, build }];

const HALF = 27.5, BACK = -19.35, FOOT = -5, GROUND = 6.5, OFFICE = 3.6, ROOM = 3.05, ROOMS = GROUND + 3 * OFFICE, TOP = ROOMS + 10 * ROOM + 0.7;

/** A field of ochre on wall `e` round (u, y), and the window in it. */
function field(f, e, u, y, w, h, win, o) {
  const at = (s, v) => [e.a[0] + ((e.b[0] - e.a[0]) * s) / e.len + e.n[0] * 0.03, v, e.a[1] + ((e.b[1] - e.a[1]) * s) / e.len + e.n[1] * 0.03];
  f.quad(OCHRE, at(u - w / 2, y - h / 2), at(u + w / 2, y - h / 2), at(u + w / 2, y + h / 2), at(u - w / 2, y + h / 2), [e.n[0], 0, e.n[1]]);
  const m = at(u + (w - win) / 2, 0); f.window(m[0], m[2], ...e.n, y - 0.78, win, 1.56, { frame: FRAME, bar: FRAME, fw: 0.06, out: 0.05, depth: 0.1, bars: [0, 0], ...o });
}

function build(p, f) {
  const ring = rect(BACK, 0, -HALF, HALF);
  f.walls(ring, FOOT, TOP, WHITE); lid(f, ring, [BACK / 2, 0], TOP - 0.5, ROOF);
  for (const e of edges(ring)) {
    const front = e.n[0] > 0.9, back = e.n[0] < -0.9, bays = Math.round(e.len / 3.05), w = e.len / bays, pairs = Math.round(bays / 2), wide = e.len / pairs;
    for (let k = 0; k < 10; k++) for (let i = 0; i < bays; i++) field(f, e, (i + 0.5) * w, ROOMS + (k + 0.5) * ROOM, w - 0.75, ROOM - 0.75, 1.5, { lit: 0.3 });
    // The hall stands against the back, up to the second row of offices.
    for (let k = back ? 2 : 0; k < 3; k++) for (let i = 0; i < pairs; i++) field(f, e, (i + 0.5) * wide, GROUND + (k + 0.5) * OFFICE, wide - 0.8, OFFICE - 0.9, wide - 1.5, { bars: [2, 0], lit: 0.5 });
    if (front) for (let i = 0; i < 7; i++) { const z = 24 - i * 5.1; f.window(0, z, 1, 0, 0.4, 4.2, 5, { frame: GOLD, bar: FRAME, fw: 0.14, out: 0.05, depth: 0.2, bars: [2, 1], lit: 0.8 }); }
    if (e.n[1] > 0.9) for (const x of [-3.2, -8.3, -13.4]) f.window(x, HALF, 0, 1, 0.4, 4.2, 5, { frame: GOLD, bar: FRAME, fw: 0.14, out: 0.05, depth: 0.2, bars: [2, 1], lit: 0.8 }); // guessed: the glass goes round the corner
    if (front) for (const z of [-16, -20]) f.window(0, z, 1, 0, 3.6, 2.2, 1.1, { frame: FRAME, bar: FRAME, fw: 0.06, out: 0.04, depth: 0.1, bars: [0, 0], lit: 0.5 });
  }
  // Two entrances under canopies of gilded metal, and the step before them.
  for (const z of [13.8, -1.5]) { p.box(2.6, 0.35, 5.6, GOLD, 1.3, 3.5, z); for (const s of [-1, 1]) p.box(0.16, 3.4, 0.16, GOLD, 2.4, 1.7, z + s * 2.6); }
  p.box(3, 2, 40, STEP, 1.5, -0.95, 6); // the ground falls 1.5 m along it to the south
  // The rooms on the roof, higher at the south end.
  for (const [z0, z1, h] of [[-26.5, 9, 2.7], [-26.5, -13, 5.2]]) { const r = rect(BACK + 2.2, -2.2, z0, z1); f.walls(r, TOP - 0.5, TOP + h, WHITE); lid(f, r, [BACK / 2, (z0 + z1) / 2], TOP + h, ROOF); f.band(r, TOP + h - 1.7, TOP + h - 0.6, 0.03, FRAME); }
}
