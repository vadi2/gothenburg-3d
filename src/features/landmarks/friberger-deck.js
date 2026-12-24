// Däckshuset in Kallebäck (Erik Friberger, 1960): three concrete decks, one above the other, and on each six wooden houses that were built, painted and rebuilt one by one.
// Outline of the top roof, the three stairs and all heights off the city's survey; parapets, screens, garage doors and which colours there are off photos.
// Which house has which colour, and the fronts on the two lower decks, are guesses. See docs/reference/kalleback.md.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const PARAPET = paint('#dad9d4', 0), CONCRETE = paint('#a7a59d', 'ochre'), SCREEN = paint('#8b8e8e', 0), SCREEN_DARK = paint('#737778', 0), RAIL = paint('#3a3d3e', 0), FELT = paint('#7f7b75', 'roofing'), FASCIA = paint('#d2d0ca', 0);
const BOARDS = paint('#40352f', 'wood'), GATE = paint('#2f2b29', 0), GATE_SEAM = paint('#4a4441', 0), DOOR = paint('#54351f', 'wood');
const BLACK = paint('#35312f', 'wood'), YELLOW = paint('#b58a2f', 'wood'), RED = paint('#7c3a30', 'wood'), PALE = paint('#c3c2ba', 'wood'), BROWN = paint('#5d4636', 'wood'), GREY = paint('#83857f', 'wood'), GREEN = paint('#4f6150', 'wood');
const COLOURS = [ // by deck from below, from the north end to the south end
  [BROWN, RED, GREY, YELLOW, BLACK, PALE],
  [GREY, BLACK, RED, YELLOW, BROWN, BLACK],
  [BLACK, PALE, BROWN, GREEN, RED, PALE],
];

// Local metres: x to the south along the house, z to the west, y = 0 on the ground at the garages.
const DECK = [-41.5, 40.5, -4.9, 8.8], FLOORS = [3.7, 7, 10.3], TOP = 13.6, SLAB = 0.35;
const STAIRS = [-28.4, -0.6, 27.3], WELL = 1.55, DEEP = 0.6; // their middles; half as wide; how far in they go, z
const LOTS = [[-40.3, STAIRS[0]], [STAIRS[0], -14.5], [-14.5, STAIRS[1]], [STAIRS[1], 13.4], [13.4, STAIRS[2]], [STAIRS[2], 38.3]];
const GROUND = [-38.5, 38.3, -2.9, 6.3], PASSAGE = 1.3;
const ROOF = [[-30, -3], [-40.7, -3], [-40.7, 7.2], [-34.8, 7.2], [-34.8, 5.7], [-31.5, 5.7], [-31.5, 7.3], [-23, 7.3], [-23, 8.8], [-16.3, 8.8], [-16.3, 7.2], [-14.6, 7.2], [-14.6, 7.8], [-8.5, 7.8], [-8.5, 8.8], [6.3, 8.8], [6.3, 7.3],
  [27.3, 7.3], [27.3, 8.7], [32.2, 8.7], [32.2, 7.2], [38.7, 7.2], [38.7, -2.9], [28.9, -2.9], [28.9, -4.8], [25.8, -4.8], [25.8, -3.4], [13.4, -3.4], [13.4, -2.9], [1, -2.9], [1, -4.8], [-2.1, -4.8], [-2.1, -3.9], [-15.3, -3.9], [-15.3, -3.4], [-26.9, -3.4], [-26.9, -4.7], [-30, -4.7]];
const GLASS = { frame: PARAPET, fw: 0.09, out: 0.04, depth: 0.12, lit: 0.5 };

export default [{
  name: 'Däckshuset, Smörgatan', at: [3023, 3048], origin: [3023.1, 3047.8], heading: 249.66, door: [0, 9.5], fine: true, open: true, tall: 14,
  solids: [GROUND[0], ...STAIRS.flatMap((x) => [x - PASSAGE, x + PASSAGE]), GROUND[1]].reduce((r, x, i, all) => (i % 2 ? [...r, rect(all[i - 1], x, GROUND[2], GROUND[3])] : r), []),
  build,
}];

/** One wooden house: stepped to the west, with a corner left out for the stairs. Returns its outline. */
function outline([x0, x1], deck, i) {
  const well = i % 2 ? x0 : x1, side = i % 2 ? 1 : -1, a = i % 2 ? well + WELL : x0, b = i % 2 ? x1 : well - WELL; // where the back wall runs
  const step = x0 + (x1 - x0) * [0.38, 0.6, 0.5][(i + deck) % 3], near = [6.6, 6.2, 6.7][(i * 2 + deck) % 3], far = near - (deck === 2 ? 0.9 : 1.7), first = (i + deck) % 2;
  const front = [[x1, first ? near : far], [step, first ? near : far], [step, first ? far : near], [x0, first ? far : near]], back = -2.6;
  return side > 0 ? [...front, [x0, DEEP], [a, DEEP], [a, back], [x1, back]] : [...front, [x0, back], [b, back], [b, DEEP], [x1, DEEP]];
}

function build(p, f, drop) {
  const foot = -drop - 0.6, [x0, x1, z0, z1] = DECK;

  // The garages: dark boards, and a way through to the back at each of the stairs.
  const cuts = [GROUND[0], ...STAIRS.flatMap((x) => [x - PASSAGE, x + PASSAGE]), GROUND[1]], under = FLOORS[0] - SLAB;
  for (let k = 0; k < cuts.length; k += 2) {
    const ring = rect(cuts[k], cuts[k + 1], GROUND[2], GROUND[3]), [back, , front] = edges(ring);
    f.walls(ring, foot, under, BOARDS); f.band(ring, foot, 0.12, 0.03, CONCRETE);
    const south = k === cuts.length - 2, gates = south ? 0 : Math.floor((front.len - 1) / 3);
    if (south) f.row(front, 5, 1.5, 1.55, 1, { ...GLASS, frame: GATE, bars: [0, 0], margin: 0.6 }); // the common rooms
    for (let q = 0; q < gates; q++) {
      const x = cuts[k] + front.len / 2 + (q - (gates - 1) / 2) * 3;
      f.block(x, GROUND[3], 0, 1, 2.6, 0.05, 2.35, 0.05, GATE);
      for (let y = 0.5; y < 2.3; y += 0.46) f.block(x, GROUND[3], 0, 1, 2.56, y, y + 0.03, 0.065, GATE_SEAM);
    }
    f.row(back, Math.max(2, Math.round(back.len / 5)), 2.35, 1.1, 0.55, { ...GLASS, frame: GATE, bars: [0, 0], lit: 0.2 });
  }

  FLOORS.forEach((y, deck) => {
    const ring = rect(...DECK);
    p.block(x0, x1, y - SLAB, y, z0, z1, CONCRETE);
    // The parapet: white slabs all round, open at the stairs, and a thin rail over it.
    for (const e of edges(ring)) {
      const back = e.n[1] < -0.5, open = back ? STAIRS.map((s) => [s - WELL, s + WELL]) : [], from = Math.min(e.a[0], e.b[0]), to = Math.max(e.a[0], e.b[0]);
      const pieces = back ? [from, ...open.flat(), to].reduce((r, x, i, all) => (i % 2 ? [...r, [all[i - 1], x]] : r), []) : null;
      const put = (cx, cz, len) => {
        const [nx, nz] = e.n;
        f.block(cx, cz, nx, nz, len, y - 0.45, y + 0.72, 0.1, PARAPET); f.back(cx, cz, nx, nz, len, y, y + 0.72, PARAPET);
        for (let u = -len / 2 + 1.6; u < len / 2 - 0.4; u += 1.6) f.block(cx + nz * u, cz - nx * u, nx, nz, 0.02, y - 0.45, y + 0.72, 0.104, SCREEN);
        const a = [cx + (nz * len) / 2, y + 0.93, cz - (nx * len) / 2], b = [cx - (nz * len) / 2, y + 0.93, cz + (nx * len) / 2];
        p.limb(a, b, 0.022, 0.022, RAIL, 5);
        for (let u = -len / 2 + 0.1; u < len / 2; u += 3.2) p.limb([cx + nz * u, y + 0.7, cz - nx * u], [cx + nz * u, y + 0.93, cz - nx * u], 0.015, 0.015, RAIL, 4);
      };
      if (pieces) for (const [a, b] of pieces) put((a + b) / 2, z0, b - a); else put((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, e.len);
    }

    const ceiling = deck === 2 ? TOP - 0.35 : FLOORS[deck + 1] - SLAB;
    LOTS.forEach((lot, i) => {
      const home = outline(lot, deck, i), wall = COLOURS[deck][i], trim = wall === PALE ? { frame: RAIL } : {};
      f.walls(home, y, ceiling, wall);
      edges(home).forEach((e) => {
        if (Math.abs(e.n[1]) > 0.5) {
          const west = e.n[1] > 0, wide = Math.max(1, Math.floor(e.len / 2.6));
          if (!west && e.a[1] > 0) { f.row(e, 1, y + 0.02, 0.95, 2.1, { glass: DOOR, frame: PARAPET, fw: 0.07, out: 0.03, bars: [1, 0] }); return; } // the front door, by the stairs
          if (e.len > 1.4) f.row(e, wide, y + 0.85, 1.35, 1.2, { ...GLASS, ...trim, bars: [1, 0], margin: 0.3, skip: (q) => west && q === (i + deck) % wide });
          if (west && e.len > 1.4) { const q = (i + deck) % wide, t = 0.3 + ((e.len - 0.6) / wide) * (q + 0.5); f.window(e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1], 0, 1, y + 0.05, 1.7, 2.1, { ...GLASS, ...trim, bars: [1, 0] }); }
        } else if (e.len > 5 && (e.a[0] < -40 || e.a[0] > 38)) f.row(e, 3, y + 0.85, 0.9, 1.3, { ...GLASS, ...trim, bars: [0, 0], margin: 0.8 });
      });
      // A screen of corrugated sheet between this balcony and the next, to the west and to the east.
      if (i) for (const [a, b] of i % 2 ? [[5.2, 8.7]] : [[5.2, 8.7], [-4.8, -2.6]]) {
        for (let z = a; z < b; z += 0.22) p.block(lot[0] - (Math.round((z - a) / 0.22) % 2 ? 0.05 : 0.02), lot[0] + 0.03, y, y + 1.95, z, Math.min(b, z + 0.22), Math.round((z - a) / 0.22) % 2 ? SCREEN : SCREEN_DARK);
      }
    });

    // Pillars in two rows carry this deck, and the roof above the top one.
    for (let x = -39.5; x <= 39; x += 5.55) for (const z of [-3.25, 7]) {
      if (deck) p.block(x - 0.14, x + 0.14, FLOORS[deck - 1], y - SLAB, z - 0.14, z + 0.14, CONCRETE);
      else p.block(x - 0.16, x + 0.16, p.ground(x, z) - 0.5, y - SLAB, z - 0.16, z + 0.16, CONCRETE);
    }

    // Two flights up to this deck from the one below, open to the east.
    const low = deck ? FLOORS[deck - 1] : null;
    for (const s of STAIRS) {
      const y0 = low ?? p.ground(s, -1), half = (y0 + y) / 2, n = 9;
      p.block(s - WELL, s + WELL, half - 0.18, half, z0 + 0.05, z0 + 1.3, CONCRETE);
      for (const [side, from, to] of [[-1, y0, half], [1, half, y]]) for (let q = 0; q < n; q++) {
        const h = from + ((to - from) * (q + 1)) / n, z = side < 0 ? DEEP - 0.6 - q * 0.33 : z0 + 1.3 + q * 0.33;
        p.block(s + (side < 0 ? -1.4 : 0.1), s + (side < 0 ? -0.1 : 1.4), h - 0.2, h, side < 0 ? z - 0.35 : z, side < 0 ? z : z + 0.35, CONCRETE);
      }
      p.limb([s - WELL, half + 0.95, z0 + 0.06], [s + WELL, half + 0.95, z0 + 0.06], 0.025, 0.025, RAIL, 5);
    }
  });

  p.prism(ROOF, TOP - 0.35, TOP, FASCIA, FELT);
  for (const [x, z] of [[-14, 3], [-11.5, 2.2], [-9, 3.6], [14.5, 2], [17, 4.4], [20, 1.4]]) f.chimney(x, z, TOP - 0.1, TOP + 0.6, 0.6, 0.6, SCREEN_DARK);
}
