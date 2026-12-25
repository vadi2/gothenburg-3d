// The three houses of lecture halls along Hörsalsvägen on the campus, and Idéläran at its southern end. Yellow brick with hardly a window: the halls have none. Between the blocks lie sunken entrances
// with large panes. On the northern and the southern house (rebuilt 1993) the middle block has a pale clerestory between black brackets under broad eaves; the one between them keeps its plain blocks.
// Outlines and heights: the city's survey. Walls, windows, eaves, doors on the side of the lane: the owner's photographs. Roofs: the aerial photo of 2025.
// Guesses: the sides away from the lane, and Idéläran's long walls. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at, edges, lid, wall } from './facade.js';

const BRICK = paint('#b39a68', 'brick'), CONCRETE = paint('#aaa69c', 'step'), FASCIA = paint('#cfcfc9', 'step'), FELT = paint('#4c5154', 'roofing'), BLACK = paint('#22262a', 0), PALE = paint('#d9d8d0', 0), PINE = paint('#a9814f', 'wood');
const WOOD = paint('#7d5233', 'wood'), BLUE = paint('#26314a', 0), DUCT = paint('#a9adad', 0), PANEL = paint('#cbcac3', 'step');

/** Outlines in metres of the world, `top` the eaves in metres above the sea, `foot` a spot on the lane and its height. By their number in the outline: `glass` walls of the sunken entrances, `middle` the front of the middle block, `gone` closed sheds of the map that are none: the canopy of the northern hall, drawn here with its door, and one on the lane, where the aerial photo has asphalt. */
const HALLS = [
  { name: 'Lecture halls, Hörsalsvägen 4', at: [712, 1972], gone: [[703.7, 1977]], top: 60.9, foot: [699, 1988, 55.8], glass: [9, 5], middle: [7], back: [1, 13, 15, 17, 19],
    ring: [[727.7, 1981.9], [725.6, 1982.9], [732.3, 1996.4], [715.8, 2004.6], [709.2, 1991.1], [713.8, 1988.9], [709.6, 1980.5], [707, 1981.8], [701.6, 1970.9], [704.2, 1969.6], [699.8, 1960.6], [694, 1963.4], [687.1, 1949.3], [704.6, 1940.6], [711.5, 1954.7], [713.7, 1953.6], [718.1, 1962.6], [716, 1963.7], [721.4, 1974.6], [723.6, 1973.6]] },
  { name: 'Lecture halls, Hörsalsvägen 10', at: [747, 2054], gone: [[717, 2033]], top: 62.2, foot: [727, 2056, 57.4], glass: [10, 18], middle: [], doors: true, back: [0, 2, 4, 24, 26],
    ring: [[754.4, 2050.6], [760.3, 2062.8], [762.1, 2061.9], [766.5, 2070.8], [764.7, 2071.7], [770.1, 2083], [765.7, 2085.4], [758.2, 2090.8], [753.7, 2093], [747.5, 2080.2], [756.3, 2075.9], [752, 2066.9], [743.4, 2071.1], [737.5, 2059], [739, 2058.2], [734.6, 2049.3], [733.1, 2050.1], [727.1, 2037.9], [735.9, 2033.6], [731.5, 2024.8], [722.8, 2029.1], [716.5, 2016.3], [733.4, 2008], [744.9, 2029], [744, 2029.6], [750, 2041.7], [751.8, 2040.8], [756.2, 2049.8]] },
  { name: 'Lecture halls, Hörsalsvägen 14', at: [779, 2125], top: 63.6, foot: [762, 2128, 59], glass: [15, 21], middle: [18], back: [1, 3, 9, 11, 26],
    ring: [[777.4, 2108.3], [780.2, 2106.9], [784.4, 2115.7], [782.1, 2116.8], [784.1, 2120.9], [786.3, 2119.9], [787.7, 2122.9], [785.8, 2123.8], [787.5, 2127.4], [789.3, 2126.5], [793.6, 2135.3], [791.7, 2136.2], [797.9, 2149.1], [781.3, 2157.1], [775.1, 2144.1], [780.6, 2140.6], [776.5, 2132], [774.5, 2133], [772.4, 2134.8], [767.2, 2123.8], [769.2, 2122], [771.2, 2121], [767.3, 2113], [765.3, 2113.9], [762.9, 2116], [757.3, 2104.4], [772.1, 2097.3]] },
];
const IDEA = { name: 'Idéläran', at: [708, 2219], foot: [708, 2239], ring: [[694.9, 2207.5], [708.5, 2201.3], [720.6, 2227.9], [718, 2229.1], [718.9, 2231.2], [717, 2233.7], [713.2, 2235.5], [710.7, 2235], [709.7, 2232.9], [707.1, 2234.1]] };

export default [
  ...HALLS.map((h) => ({ name: h.name, at: h.at, gone: h.gone ?? [], origin: h.at, heading: 0, door: from(h, h.foot), hall: true, build: (p, f, drop) => halls(p, f, drop, h) })),
  { name: IDEA.name, at: IDEA.at, origin: IDEA.at, heading: 0, door: from(IDEA, IDEA.foot), build: idea },
];
function from(h, [x, z]) { return [x - h.at[0], z - h.at[1]]; }

const PANES = { frame: WOOD, fw: 0.07, thick: 0.05 };
/** Ground along a wall: the highest point of it. */
const lie = (p, e) => Math.max(...[0.05, 0.35, 0.65, 0.95].map((t) => p.ground(...at(e, e.len * t, 0.4))));

/** Ground before a door `w` wide at `t` along a wall: the highest point of it. */
const sill = (p, e, t, w) => Math.max(...[-0.5, 0, 0.5].map((s) => p.ground(...at(e, t + s * w, 0.4))));
/** f.block() with a back, for what stands free of its wall. */
function box(f, x, z, nx, nz, w, y0, y1, d, hex) { f.block(x, z, nx, nz, w, y0, y1, d, hex); f.back(x, z, nx, nz, w, y0, y1, hex); }

/** Concrete along the foot of a wall, `high` m over the ground, in steps where that falls. */
function plinth(p, f, e, foot, high) {
  const n = Math.max(1, Math.round(e.len / 3)), l = e.len / n;
  for (let k = 0; k < n; k++) f.block(...at(e, (k + 0.5) * l), ...e.n, l + 0.05, foot, Math.max(p.ground(...at(e, (k + 0.1) * l, 0.4)), p.ground(...at(e, (k + 0.9) * l, 0.4))) + high, 0.05, CONCRETE);
}

function halls(p, f, drop, h) {
  const ring = h.ring.map((v) => from(h, v)), all = edges(ring), top = p.ground(...from(h, h.foot)) - h.foot[2] + h.top, foot = -drop - 0.5;
  p.prism(ring, foot, top - 0.05, BRICK, FELT); p.bare(...ring);
  all.forEach((e, i) => {
    const y = lie(p, e), long = e.len, middle = h.middle.includes(i);
    plinth(p, f, e, foot, 0.55);
    if (h.glass.includes(i)) { // a sunken entrance: panes from wall to wall under a band of boards and a small roof
      const high = Math.min(3.8, top - y - 1.7);
      const pane = (from, to, y0, y1, across = 1) => f.window(...at(e, (from + to) / 2), ...e.n, y0, to - from, y1 - y0, { ...PANES, glass: ROOM, bars: [Math.max(0, Math.round((to - from) / 1.7) - 1), across] });
      if (h.doors) { // panes on both sides of the door and above it
        const t = long * 0.62, side = 1.3 + 0.18, y0 = entrance(e, t, 2.6, false);
        pane(0.25, t - side, y + 0.6, y + 0.6 + high); pane(t + side, long - 0.25, y + 0.6, y + 0.6 + high); pane(t - side + 0.16, t + side - 0.16, y0 + 2.7, y + 0.6 + high, 0);
      } else pane(0.25, long - 0.25, y + 0.6, y + 0.6 + high);
      f.block(...at(e, long / 2), ...e.n, long, y + 0.75 + high, top - 0.35, 0.12, WOOD); box(f, ...at(e, long / 2), ...e.n, long, top - 0.35, top + 0.1, 0.9, BLACK);
      return;
    }
    if (middle) { // a row of low panes between black brackets, under eaves of pine boards
      f.block(...at(e, long / 2), ...e.n, long + 0.1, top - 1.45, top, 0.06, PALE); box(f, ...at(e, long / 2), ...e.n, long + 1.6, top, top + 0.2, 1.4, BLACK); box(f, ...at(e, long / 2), ...e.n, long + 1.5, top - 0.06, top, 1.35, PINE);
      const n = Math.round(long / 1.25); for (let k = 0; k <= n; k++) { const t = (k * long) / n; f.block(...at(e, t), ...e.n, 0.08, top - 1.45, top, 0.12, BLACK); const [x0, z0] = at(e, t, 0.1), [x1, z1] = at(e, t, 1.25); p.limb([x0, top - 0.75, z0], [x1, top - 0.08, z1], 0.035, 0.035, BLACK, 4); }
      for (const t of [1.6, long - 1.6]) f.window(...at(e, t), ...e.n, y + 1, 1, Math.min(2.4, top - y - 2.7), { ...PANES, glass: UNLIT, bars: [0, 1] });
      entrance(e, long * 0.55, 2.8);
      return;
    }
    f.block(...at(e, long / 2), ...e.n, long + 0.1, top - 1.15, top + 0.04, 0.05, FASCIA); box(f, ...at(e, long / 2), ...e.n, long + 0.16, top + 0.04, top + 0.12, 0.09, BLACK); // concrete along the top under a dark rim
    if (h.back.includes(i) && long > 3.5 && top - y > 5.2) { const n = Math.round((long - 1) / 2.6); for (let k = 0; k < n; k++) f.window(...at(e, ((k + 0.5) * long) / n), ...e.n, y + 1.3, 1.5, 1.4, { ...PANES, bars: [1, 0] }); } // where the hill falls away there are rooms below the halls
  });
  // on the roof: hatches, vents, and the machinery by the entrances
  for (const i of h.glass) { const e = all[i]; if (e.len > 6) { const [x, z] = at(e, e.len / 2, -2); f.block(x, z, ...e.n, 5, top - 0.1, top + 1.1, 1.3, DUCT); f.block(x, z, -e.n[0], -e.n[1], 5, top - 0.1, top + 1.1, 0.05, DUCT); p.cyl(0.4, 0.4, 1.9, 10, DUCT, ...((v) => [v[0], top + 0.9, v[1]])(at(e, e.len * 0.3, -3.4))); } }
  for (const i of h.back.slice(0, 4)) { const [x, z] = at(all[i], all[i].len / 2, -5); p.cyl(0.28, 0.28, 0.9, 8, DUCT, x, top + 0.4, z); }

  /** Doors under a flat canopy, with steps where the ground before them falls, and a lamp on each side. Returns the height of the sill. */
  function entrance(e, t, w, lamps = true) {
    const y = sill(p, e, t, w) + 0.08;
    f.window(...at(e, t), ...e.n, y, w, 2.5, { frame: BLUE, fw: 0.09, bars: [1, 1], glass: BLUE, door: true, panes: true });
    f.block(...at(e, t), ...e.n, w + 1.4, y + 2.87, y + 3.04, 1.9, BLACK); p.steps(...at(e, t), ...e.n, w, y, 1.2);
    if (lamps) for (const s of [-1, 1]) f.window(...at(e, t + s * (w / 2 + 0.45)), ...e.n, y + 2, 0.3, 0.3, { frame: PALE, fw: 0.05, bars: [0, 0], glass: PALE });
    return y;
  }
}

function idea(p, f, drop) {
  const ring = IDEA.ring.map((v) => from(IDEA, v)), all = edges(ring), up = p.ground(...from(IDEA, IDEA.foot)) - 58.1, foot = -drop - 0.5, main = up + 67.8, low = up + 66.7;
  const body = [0, 1, 2, 9].map((i) => ring[i]), bay = [3, 4, 5, 6, 7, 8].map((i) => ring[i]), c = [(body[0][0] + body[2][0]) / 2, (body[0][1] + body[2][1]) / 2];
  p.bare(...ring); f.walls(body, foot, main, BRICK); f.walls(bay, foot, low, BRICK);
  // the roof: shallow, hipped at both ends, dark sheet with a sharp edge that stands out all round
  const eave = p.grow(body, 0.55), way = [body[3][0] - body[0][0], body[3][1] - body[0][1]], l = Math.hypot(...way), u = [way[0] / l, way[1] / l], R = [-6, 6].map((s) => [c[0] + u[0] * s, main + 1.5, c[1] + u[1] * s]), E = eave.map(([x, z]) => [x, main + 0.15, z]);
  f.band(body, main - 0.15, main + 0.15, 0.55, BLACK);
  f.tri(FELT, E[0], E[1], R[0], [0, 1, 0]); f.quad(FELT, E[1], E[2], R[1], R[0], [0, 1, 0]); f.tri(FELT, E[2], E[3], R[1], [0, 1, 0]); f.quad(FELT, E[3], E[0], R[0], R[1], [0, 1, 0]);
  const brow = p.grow(bay, 0.5); f.band(bay, low - 0.12, low + 0.12, 0.5, BLACK); lid(f, brow, [(bay[0][0] + bay[5][0]) / 2, (bay[0][1] + bay[5][1]) / 2], (x, z) => low + 0.12 + (brow.some(([a, b]) => a === x && b === z) ? 0 : 0.8), FELT);
  all.forEach((e, i) => {
    if (i < 2 || i === 9) { // the long walls and the north end: pale slabs, two rows of windows
      wall(f, { ...e, a: at(e, 0, 0.06), b: at(e, e.len, 0.06) }, foot, main - 0.15, PANEL);
      const n = Math.round(e.len / 3); for (let k = 0; k < n; k++) for (const h of [1.1, 4.5]) f.window(...at(e, ((k + 0.5) * e.len) / n, 0.06), ...e.n, up + 60 + h, 1.7, 1.5, { frame: BLACK, fw: 0.06, bars: [1, 0], thick: 0.04 });
      for (let k = 0; k <= n; k++) f.block(...at(e, (k * e.len) / n, 0.06), ...e.n, 0.35, foot, main - 0.15, 0.12, PANEL);
    } else plinth(p, f, e, foot, 0.3);
  });
  for (const v of [body[2], body[3]]) { const e = edges(body)[2], near = v === e.a; f.block(...at(e, near ? 0.35 : e.len - 0.35), ...e.n, 0.75, foot, main - 0.15, 0.2, PANEL); } // the slabs end round the corner
  { // in the bay a wall of dark glass, with a door in its lower part
    const e = all[5], y = sill(p, e, e.len / 2, e.len - 0.5) + 0.05; f.window(...at(e, e.len / 2), ...e.n, y + 2.75, e.len - 0.5, low - y - 3.1, { frame: BLACK, fw: 0.08, bars: [1, 3], glass: UNLIT }); f.window(...at(e, e.len / 2), ...e.n, y, e.len - 0.5, 2.6, { frame: BLACK, fw: 0.08, bars: [2, 0], glass: BLACK, door: true, panes: true }); p.steps(...at(e, e.len / 2), ...e.n, e.len - 0.5, y, 1.2);
  }
  { const [x, z] = c; box(f, x, z, ...edges(body)[0].n, 1.5, main + 1, main + 2.1, 1.1, DUCT); }
}
