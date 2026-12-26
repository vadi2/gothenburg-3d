// Sjömanshuset on Stigbergsliden: two stone houses of the 1830s that the seamen's institution joined in 1916 with a low tower over the gate. One white front
// under three roofs: a steep dark one with a gable in its middle, the tower's cap, and a low saddle roof of red tiles.
// Fronts, windows, colours, yard and years: the city museum's report on the house (Göteborgs stadsmuseum, Kulturmiljörapport 2017:01), with photos of every side; outlines of the
// roofs: the city's aerial photo of 2025; every eaves line: the city's survey. Guesses: how high the ridges rise, exact places of the yard's windows. The hostel's sign has no emblem here.
// Local frame: +z = the front to the street, x along it uphill towards the west, y = 0 a little above the pavement in the gate.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, rect } from './facade.js';
import { ivy } from './klippan-chapel.js';

const flat = (hex) => paint(hex, 0), tile = (hex) => paint(hex, 'tile');
const PLASTER = flat('#ddd9cf'), TRIM = flat('#e4e1d9'), FOOT = flat('#cdc8bd'), SILL = flat('#8f8b83'), SASH = flat('#e9e8e3'), RED_SASH = flat('#6b2a30'), GARAGE = paint('#6b2a30', 'wood'), BRICK = paint('#8a4a38', 'brick'), PASSAGE = flat('#4b4842'), STONE = flat('#a59c8e');
const DARK = tile('#64402f'), RED = tile('#8d5745'), SHEET = paint('#8b908f', 'copper'), BROWN = flat('#46342d'), VENT = flat('#4c5254'), GREEN = flat('#7f9c8b'), IRON = flat('#26282b'), BLUE = flat('#2b3a55'), ORANGE = flat('#c98235');

// Along the front: the east end, the bay under the gable, the tower, the west end. Heights over y = 0, which lies 9.5 m above the sea.
const EAST = -19.6, BAY = [-15.4, -9], TOWER = 3.05, WEST = 17.85, BACK = -10.2;
const LOW = 3.2, KNEE = [1.1, 5.1], BAY_TOP = 5.5, HIGH = 6.2, TOWER_TOP = 8.1; // eaves; the break of the steep roof: metres in from the wall, height
const RIDGE = BACK / 2, LOW_RIDGE = 6.8, HIGH_RIDGE = 8.3;
const SMALL = 1.05; // width of a window

export default [
  { name: 'Sjömanshuset on Stigbergsliden', at: [-1741.5, 886.5], origin: [-1741.25, 882.7], heading: 163.74, door: [0, 1], sea: 9.5, fine: true, build: house },
];

const pane = { frame: SASH, fw: 0.07, out: 0.02, bars: [1, 2], depth: 0.16, lit: 0.35 };
const DOOR = { frame: RED_SASH, fw: 0.08, out: 0.03, bars: [1, 1], glass: GARAGE, bar: RED_SASH, door: true, depth: 0.18 };
const yardPane = { ...pane, frame: RED_SASH }; // towards the yard every window and door is dark red

function house(p, f, drop) {
  const look = (e, t, y, h, w = SMALL, o = pane) => { f.window(...at(e, t), ...e.n, y, w, h, o); f.fine.block(...at(e, t), ...e.n, w + 0.24, y - 0.14, y - 0.07, 0.1, SILL); };
  /** Moulded eaves in three steps under a roof that starts at `y`. */
  const cornice = (ring, y) => { f.band(ring, y - 0.42, y - 0.3, 0.08, TRIM); f.band(ring, y - 0.3, y - 0.12, 0.18, TRIM); f.band(ring, y - 0.12, y, 0.32, TRIM); };
  /** A roof over x0 to x1: its line from the street to the yard, [z, y, tiles of the slope that begins there], and the walls that close its ends (`ends`: at x0, at x1). */
  const roof = (x0, x1, line, y0, ends, over = 0.1) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      f.quad(a[2], [x0 - over, a[1], a[0]], [x1 + over, a[1], a[0]], [x1 + over, b[1], b[0]], [x0 - over, b[1], b[0]], [0, Math.abs(b[0] - a[0]), Math.sign(a[1] - b[1]) * Math.sign(b[0] - a[0]) * Math.abs(b[1] - a[1])]);
      [x0, x1].forEach((x, k) => { if (ends[k]) f.quad(PLASTER, [x, y0, a[0]], [x, y0, b[0]], [x, b[1] - 0.04, b[0]], [x, a[1] - 0.04, a[0]], [k ? 1 : -1, 0, 0]); });
    }
  };

  // East part: one floor under the steep roof, in its middle a bay of two floors that stands out a little.
  const east = rect(EAST, -TOWER, BACK, 0), [yardE, , frontE] = edges(east);
  f.walls(east, -drop, LOW, PLASTER); cornice(rect(EAST, -TOWER - 0.32, BACK, 0), LOW);
  const along = (x) => Math.abs(x - frontE.a[0]);
  for (const x of [-18.45, -16.5, -8.1, -6.1, -4.1]) look(frontE, along(x), 0.7, 1.75);
  roof(EAST, -TOWER, [[0.34, LOW, DARK], [-KNEE[0], KNEE[1], RED], [RIDGE, LOW_RIDGE, RED], [BACK + KNEE[0], KNEE[1], DARK], [BACK - 0.34, LOW, DARK]], LOW, [1, 0], 0);
  // The fire wall at the lower end, a little above the tiles, and the sheet over it.
  for (const [z0, y0, z1, y1] of [[0.34, LOW, -KNEE[0], KNEE[1]], [-KNEE[0], KNEE[1], RIDGE, LOW_RIDGE], [RIDGE, LOW_RIDGE, BACK + KNEE[0], KNEE[1]], [BACK + KNEE[0], KNEE[1], BACK - 0.34, LOW]]) p.limb([EAST + 0.12, y0 + 0.08, z0], [EAST + 0.12, y1 + 0.08, z1], 0.16, 0.16, BROWN, 4);
  for (const x of [-17.45, -6.1]) f.dormer(x, 0.02, 0, 1, LOW + 0.35, 1.3, 1.5, 1.1, BROWN, BROWN, { ...pane, rise: 0.06, sill: 0.1, trim: 0.32 });
  const mid = (BAY[0] + BAY[1]) / 2, half = (BAY[1] - BAY[0]) / 2, bay = rect(...BAY, -2.2, 0.14), [, , frontB] = edges(bay), PEAK = 6.75;
  f.walls(bay, -drop, BAY_TOP, PLASTER); f.band(bay, LOW - 0.12, LOW, 0.05, TRIM);
  f.tri(PLASTER, [BAY[0], BAY_TOP, 0.14], [BAY[1], BAY_TOP, 0.14], [mid, PEAK, 0.14], [0, 0, 1]);
  for (const x of [-14.2, -12.2, -10.2]) { const t = Math.abs(x - frontB.a[0]); look(frontB, t, 0.7, 1.75); look(frontB, t, 3.85, 1.4); }
  for (const s of [-1, 1]) {
    const k = (PEAK - BAY_TOP) / half, e = half + 0.35, y = PEAK - k * e, n = [s * k, 1, 0], P = (u, d, z) => [mid + s * u, PEAK - k * u + d, z];
    f.quad(RED, P(0, 0.12, 0.5), P(e, 0.12, 0.5), P(e, 0.12, RIDGE), P(0, 0.12, RIDGE), n);
    f.quad(TRIM, P(0, -0.1, 0.5), P(e, -0.1, 0.5), P(e, 0.12, 0.5), P(0, 0.12, 0.5), [0, 0, 1]); f.quad(TRIM, P(0, -0.1, 0.5), P(e, -0.1, 0.5), P(e, -0.1, 0.1), P(0, -0.1, 0.1), [0, -1, 0]);
    f.quad(BROWN, [mid + s * e, y - 0.1, 0.5], [mid + s * e, y - 0.1, -1.6], [mid + s * e, y + 0.12, -1.6], [mid + s * e, y + 0.12, 0.5], [s, 0, 0]);
  }
  p.disc(0.34, BLUE, mid, 6.02, 0.14, 0, 1, 0.05);

  // West part: two full floors under a low saddle roof that runs on behind the tower.
  const west = rect(-TOWER, WEST, BACK, 0), [yardW, , frontW] = edges(west);
  f.walls(west, -drop, HIGH, PLASTER); cornice(rect(TOWER + 0.32, WEST, BACK, 0), HIGH);
  for (const x of [5.2, 7.9, 10.65, 13.4, 15.95]) look(frontW, Math.abs(x - frontW.a[0]), 4.05, 1.4);
  for (const x of [4.05, 5.75, 7.9, 13.4, 15.95]) look(frontW, Math.abs(x - frontW.a[0]), 1.1, 1.6);
  // The hostel's glazed door between two lanterns.
  const sill = p.ground(10.65, 0.5) + 0.05;
  f.window(10.65, 0, 0, 1, sill, 1.1, 2.75 - sill, { ...pane, bars: [1, 3], depth: 0.22 });
  for (const x of [9.75, 11.55]) f.fine.block(x, 0, 0, 1, 0.14, 2.8, 3.1, 0.24, IRON);
  roof(TOWER + 0.12, WEST, [[0.34, HIGH, RED], [RIDGE, HIGH_RIDGE, RED]], HIGH, [0, 1], 0.12); roof(-TOWER, WEST, [[RIDGE, HIGH_RIDGE, RED], [BACK - 0.34, HIGH, RED]], HIGH, [1, 1], 0.12); // behind the tower only the slope to the yard

  // The tower over the gate, with a cap of four slopes.
  const tower = rect(-TOWER, TOWER, -6, 0.22), [, , frontT] = edges(tower);
  f.walls(tower, -drop, TOWER_TOP, PLASTER); f.band(tower, TOWER_TOP - 0.2, TOWER_TOP, 0.2, TRIM); f.band(tower, TOWER_TOP - 0.08, TOWER_TOP, 0.36, TRIM);
  f.slope(p.grow(tower, 0.45), tower.map(() => [0, -2.9]), TOWER_TOP, 9.75, RED);
  p.limb([0, 9.6, -2.9], [0, 10.7, -2.9], 0.03, 0.03, IRON, 5); f.quad(IRON, [0.02, 10.35, -2.9], [0.55, 10.35, -2.9], [0.55, 10.62, -2.9], [0.02, 10.62, -2.9], [0, 0, 1]); f.quad(IRON, [0.02, 10.35, -2.91], [0.55, 10.35, -2.91], [0.55, 10.62, -2.91], [0.02, 10.62, -2.91], [0, 0, -1]);
  for (const s of [-1.25, 1.25]) { look(frontT, TOWER + s, 4.35, 1.35, 0.95); f.window(s, 0.22, 0, 1, 6.65, 0.62, 0.36, { ...pane, fw: 0.04, bars: [0, 0], arch: true }); }
  // An open arch with a grille of iron, before the dark of the passage.
  const foot = p.ground(0, 0.6) + 0.03;
  f.window(0, 0.22, 0, 1, foot, 2.05, 3.12 - foot, { frame: PLASTER, fw: 0.1, out: 0.03, bars: [0, 0], arch: true, glass: PASSAGE, depth: 0.6 });
  for (let i = -6; i <= 6; i++) { const x = i * 0.15; p.limb([x, foot + 0.03, 0.1], [x, 2.05 + Math.sqrt(1 - x * x), 0.1], 0.016, 0.016, IRON, 4); }
  for (const y of [foot + 0.1, 0.95, 1.12, 2.05, 2.22]) p.box(2, 0.05, 0.05, IRON, 0, y, 0.1);
  f.block(0, 0.22, 0, 1, 0.42, 3.5, 4.1, 0.07, STONE); f.block(0, 0.22, 0, 1, 0.28, 3.36, 3.5, 0.06, STONE); // the seal of 1753 from an older house
  // The round sign, seen from up and down the street, and the flagpole over the seal.
  for (const n of [-1, 1]) { p.disc(0.55, BLUE, 0.75, 6.15, 1.05, n, 0, 0.06); p.disc(0.46, ORANGE, 0.75, 6.15, 1.05, n, 0, 0.08); }
  p.limb([0.75, 6.15, 0.2], [0.75, 6.15, 0.6], 0.03, 0.03, IRON, 5); p.limb([0, 4.35, 0.2], [0.5, 6, 3.6], 0.05, 0.035, TRIM, 6);

  // Low grey foot: level, so it runs out where the street has climbed to it. In it the gratings of the cellar.
  for (const [ring, x0, x1] of [[east, EAST, BAY[0]], [bay, ...BAY], [east, BAY[1], -TOWER]]) { const z = edges(ring)[2].a[1]; f.block((x0 + x1) / 2, z, 0, 1, x1 - x0, -drop, -0.3, 0.06, FOOT); }
  for (const [x, z] of [[-17.2, 0.06], [-14.2, 0.2], [-11.2, 0.2]]) if (p.ground(x, z + 0.3) < -0.95) f.fine.block(x, z, 0, 1, 0.7, -0.88, -0.52, 0.02, IRON);

  yard(p, f, drop, { yardE, yardW, look, cornice });

  // Rainwater pipes, two vents of sheet and three chimneys of brick on the ridges.
  for (const [e, x, y] of [[frontE, -19.2, LOW], [frontE, -5.1, LOW], [frontW, 3.3, HIGH]]) f.drain(e, Math.abs(x - e.a[0]), -drop, y - 0.1, { out: 0.12, hex: BROWN });
  const vent = (x, z, y0, y1, hex, cap) => { p.box(0.95, y1 - y0, 0.95, hex, x, (y0 + y1) / 2, z); const r = rect(x - 0.65, x + 0.65, z - 0.65, z + 0.65); f.slope(r, r.map(() => [x, z]), y1, y1 + 0.35, cap); };
  vent(-15.2, RIDGE - 0.6, LOW_RIDGE - 0.5, LOW_RIDGE + 0.9, GREEN, GREEN); vent(9.5, RIDGE + 0.4, HIGH_RIDGE - 0.5, HIGH_RIDGE + 0.8, VENT, VENT);
  for (const [x, w, top] of [[-19, 0.8, LOW_RIDGE + 0.9], [-5.6, 1.3, LOW_RIDGE + 1.2], [5.6, 1.7, HIGH_RIDGE + 0.8]]) { p.box(w, top - LOW_RIDGE + 0.8, 0.75, BRICK, x, (top + LOW_RIDGE - 0.8) / 2, RIDGE - 0.2); p.box(w + 0.14, 0.14, 0.89, BRICK, x, top, RIDGE - 0.2); }
}

/** The horseshoe towards the slope: two wings under sheet, the gate from the yard. */
function yard(p, f, drop, { yardE, yardW, look, cornice }) {
  const wings = [[[[-13.3, -8], [-19.6, -8], [-19.55, -14.6], [-20.1, -18.9], [-13.4, -19.2]], 5.5], [[[17.85, -8], [14.3, -8], [14.45, -18.5], [18.6, -18.4]], 5.7]];
  const open = (e, t) => p.ground(...at(e, t, 0.6)); // how high the terraced slope lies there
  for (const [ring, top] of wings) {
    f.walls(ring, -drop, top, PLASTER); cornice(ring, top);
    const g = p.grow(ring, 0.34), c = [ring.reduce((s, v) => s + v[0], 0) / ring.length, ring.reduce((s, v) => s + v[1], 0) / ring.length];
    const inner = g.map(([x, z]) => [c[0] + (x - c[0]) * 0.12, c[1] + (z - c[1]) * 0.6]);
    f.slope(g, inner, top, top + 0.7, SHEET); lid(f, inner, c, top + 0.7, SHEET);
    for (const e of edges(ring)) {
      if (e.len < 4 || e.n[1] > 0.9 || (e.n[0] < -0.9 && ring === wings[0][0])) continue; // inside the house, or against the neighbour's wall
      // The part of the wall that stands free of the house, from its end (z -10.9) outwards.
      const free = [0, e.len].map((t) => Math.min(at(e, t)[1], -10.9)), clear = (z) => e.len * (z - e.a[1]) / (at(e, e.len)[1] - e.a[1]);
      if (Math.abs(e.n[0]) < 0.9) { const g0 = open(e, e.len * 0.3); if (g0 >= 3) continue; look(e, e.len * 0.65, 3.45, 1.35, SMALL, yardPane); f.window(...at(e, e.len * 0.3), ...e.n, g0 + 0.05, 0.95, 2.05, DOOR); continue; }
      const [z0, z1] = free, ts = [0.27, 0.73].map((k) => clear(z0 + (z1 - z0) * k));
      if (ring === wings[0][0]) { // two rows of narrow windows side by side; under them the garage's doors and a door
        for (const t of ts) look(e, t, 3.55, 1.2, 2.5, { ...yardPane, bars: [3, 0] });
        [2.3, 1.5].forEach((w, i) => { const g0 = open(e, ts[i]) + 0.05; if (g0 < 1) f.window(...at(e, ts[i]), ...e.n, g0, w, 2.15, DOOR); });
      } else if (e.n[0] < -0.9) ts.forEach((t, i) => { const g0 = open(e, t); if (!i) look(e, t, 3.45, 1.35, SMALL, yardPane); if (g0 < 1) f.window(...at(e, t), ...e.n, g0 + 0.05, 1.7, 2.05, DOOR); });
    }
  }
  // The house's own yard fronts. East: two wide dormers in the steep roof, hardly a window below. West: two rows of windows and a door.
  for (const x of [-11.3, -5.4]) f.dormer(x, BACK + 0.1, 0, -1, LOW + 0.3, 3, 1.75, 1.2, BROWN, SHEET, { ...yardPane, bars: [3, 2], rise: 0.06, sill: 0.1, trim: 0.32 });
  look(yardE, Math.abs(-11.6 - yardE.a[0]), 1, 1.1, SMALL, { ...yardPane, bars: [1, 1] }); look(yardE, Math.abs(-9.3 - yardE.a[0]), 0.8, 1.5, 1.3, yardPane);
  for (const x of [-1.9, 3.4, 5.9, 8.4, 10.9, 13.2]) {
    const t = Math.abs(x - yardW.a[0]), g0 = open(yardW, t); look(yardW, t, 4.05, 1.35, SMALL, yardPane);
    if (x === 8.4) f.window(x, BACK, 0, -1, g0 + 0.05, 1.1, 2.3, DOOR); else if (g0 < 0.6 && x > 0) look(yardW, t, 1.1, 1.5, SMALL, yardPane);
  }
  // The passage's other end, without a gate, and the ivy round it.
  const step = open(yardW, TOWER) + 0.02; f.window(0, BACK, 0, -1, step, 2.4, 2.7, { frame: PLASTER, fw: 0.1, out: 0.03, bars: [0, 0], arch: true, glass: PASSAGE, depth: 0.6 });
  ivy(f.fine, yardW, TOWER - 2.5, TOWER + 2.4, (x) => step + (Math.abs(x) < 1.35 ? 2.75 : 0), step + 4.1, 7);
}
