// The terrace before Jättesten's boiler house of 1954: a bed behind a wall of granite blocks along the street, paving between it and the house, a wide stair whose steps turn a corner,
// a narrow one to the porch, and the fan of low steps before the shop. Edges, stairs and railing are the city's survey's (Baskarta, CC0, as pipeline/garden_steps.py reads it);
// granite, tube railings and the six steps of the wide stair are read off photos (docs/reference/jattesten-centre.md), the bed's width off the aerial photos of 2021 to 2025 (CC0).
// The survey has it 1.1 m over the pavement; here it is 0.8 m, as high as the doors stand on the game's ground, which is smoother.
// Guesses: the railings beside the stairs and over the drops, the paving before the porch, which here reaches to its door, and what grows in the bed.
// Drawn with the sculptor of landmarks-river.js: u north along the house's front, v out from it to the street, y up from the pavement at the foot of the wide stair. No three.js or ctx here.

const STONE = '#8d8a84', COPING = '#a3a09a', PAVING = '#b4b0a6', STEP = '#9d9a93', SOIL = '#564b3b', TUBE = '#6f7577';
const E = -3636.8, N = 1223.4, ALONG = [-0.2912, 0.9567]; // the south corner of the front, and the way it runs
const TOP = 0.8, SHOP_END = 0.42, LOW = 0.12; // m: the terrace, how low it lies where it ends north of the shop, and the paving between the two stairs
const STREET = 4.96, SOUTH = 5.6, PORCH_OUT = 1.98, STEPS = 12, BED = [16.98, 34.92], END = 44, GABLE = 40.1; // v of the wall along the pavement; u of the edges between the parts, from the south
const WIDE = { v: 2.28, u: 9.42, side: 1.7, steps: 6 }, NARROW = { from: 7.46, to: 3.79, v: [3.14, STREET], steps: 10 }, FAN = { v: 2.9, steps: 5 };
const THICK = 0.35, SOIL_Y = TOP - 0.06, SHRUB = [[0.12, 0.17, 0.07], [0.17, 0.18, 0.08], [0.2, 0.17, 0.09]];

/** x, z of the porch's corners: 15.85 to 21.15 m along the street wall, 2 m out, as porch() in jattesten-art.js draws it. */
export const PORCH = [-3640.4, -1228.2, -3638.4, -1228.8, -3636.9, -1223.7, -3638.8, -1223.1];

const toMap = ([u, v]) => [E + u * ALONG[0] - v * ALONG[1], N + u * ALONG[1] + v * ALONG[0]];
const bedEdge = (u) => 2.25 + ((u - BED[0]) / (BED[1] - BED[0])) * 0.72; // v of the bed's edge to the paving
const shopTop = (u) => TOP + ((SHOP_END - TOP) * Math.max(0, u - BED[1])) / (END - BED[1]);
const between = (x, a, b) => x >= a && x <= b;

/** Height in m over the foot of the wide stair of what one stands on at (u, v), a stair as a slope; null beside the terrace. */
export function floorAt(u, v) {
  if (!between(v, 0, STREET) || !between(u, 0, END)) return null;
  if (u > BED[1]) return u > GABLE && v < 1.35 ? null : shopTop(u) * (1 - Math.max(0, v - FAN.v) / (STREET - FAN.v));
  if (u >= BED[0]) return v > bedEdge(u) ? SOIL_Y : TOP;
  if (u >= WIDE.u && v >= WIDE.side) return TOP * (1 - Math.max(0, (v - WIDE.v) / (STREET - WIDE.v), (STEPS - u) / (STEPS - WIDE.u)));
  if (v < PORCH_OUT && u < SOUTH) return null; // the porch stands here
  if (v <= WIDE.side) return TOP;
  if (u <= NARROW.to || (u <= 5.7 && v < NARROW.v[0])) return TOP;
  return u <= NARROW.from && v >= NARROW.v[0] ? (TOP * (NARROW.from - u)) / (NARROW.from - NARROW.to) : LOW;
}
/** The same at a place in the world. */
export const terraceFloor = (x, z) => { const e = x - E, n = -z - N; return floorAt(e * ALONG[0] + n * ALONG[1], n * ALONG[0] - e * ALONG[1]); };
/** The world's box round it. */
export const TERRACE_BOX = (() => {
  const p = [[0, 0], [END, 0], [END, STREET], [0, STREET]].map(toMap), xs = p.map(([e]) => e), zs = p.map(([, n]) => -n);
  return { minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) };
})();
const [FOOT_E, FOOT_N] = toMap([13, STREET + 0.2]);
export const JATTESTEN_TERRACE = { name: "Terrace of Jättesten's boiler house", e: FOOT_E, n: FOOT_N, build };

function build(s) {
  s.photo([STONE, COPING], 'granite-blocks'); s.photo([PAVING], 'granite-slabs'); s.photo([STEP], 'concrete'); s.finish([TUBE], 0.5);
  s.at(E, N, Math.atan2(ALONG[1], ALONG[0]));
  const solids = [], low = -0.5, [bedSouth, bedNorth] = BED.map((u) => [u, bedEdge(u)]);
  const wall = (u0, u1, v0, v1) => { s.box(u0, u1, v0, v1, low, TOP + 0.04, STONE, COPING); solids.push([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(toMap)); };
  const floor = (ring, y = TOP) => s.cap(ring, y, PAVING);

  // Paving, from the south; the porch stands on it, and so do the walls' inner halves
  floor([[0, 0], [5.7, 0], [5.7, NARROW.v[0]], [NARROW.to, NARROW.v[0]], [NARROW.to, STREET], [0, STREET]]);
  floor([[5.7, 0], [WIDE.u, 0], [WIDE.u, WIDE.side], [5.7, WIDE.side]]);
  floor([[WIDE.u, 0], [BED[1], 0], bedNorth, bedSouth, [STEPS, WIDE.v], [STEPS, WIDE.side], [WIDE.u, WIDE.side]]);
  floor([[BED[1], 0], [GABLE, 0], [GABLE, 1.35], [END, 1.35], [END, FAN.v], [BED[1], FAN.v]], ([u]) => shopTop(u));
  floor([[5.7, WIDE.side], [STEPS, WIDE.side], [STEPS, 4.4], [BED[0], 4.4], [BED[0], STREET], [NARROW.from, STREET], [NARROW.from, NARROW.v[0]], [5.7, NARROW.v[0]]], LOW);
  s.quad([END, 1.35, low], [END, FAN.v, low], [END, FAN.v, SHOP_END], [END, 1.35, SHOP_END], STEP);
  s.quad([GABLE, 1.35, low], [END, 1.35, low], [END, 1.35, SHOP_END], [GABLE, 1.35, shopTop(GABLE)], STEP);
  s.quad([GABLE, 0, low], [GABLE, 1.35, low], [GABLE, 1.35, shopTop(GABLE)], [GABLE, 0, shopTop(GABLE)], STEP);

  // The bed: walls to the street and at both ends, soil between them, a kerb to the paving
  wall(...BED, STREET - THICK, STREET);
  for (const [u0, u1] of [[BED[0], BED[0] + THICK], [BED[1] - THICK, BED[1]]]) wall(u0, u1, bedEdge(u0), STREET - THICK);
  s.cap([bedSouth, bedNorth, [BED[1], STREET - 0.1], [BED[0], STREET - 0.1]], SOIL_Y, SOIL);
  s.prism([bedSouth, bedNorth, [BED[1], bedNorth[1] + 0.1], [BED[0], bedSouth[1] + 0.1]], low, TOP + 0.03, COPING, COPING);

  // The drops south of the wide stair, and round the paving before the porch
  wall(5.7, STEPS, WIDE.side - 0.3, WIDE.side);
  wall(5.4, 5.7, WIDE.side, NARROW.v[0]);
  wall(NARROW.to, 5.4, NARROW.v[0] - 0.3, NARROW.v[0]);
  wall(0, NARROW.to, STREET - 0.3, STREET);
  wall(0, 0.35, PORCH_OUT - 0.1, STREET - 0.3);

  // The wide stair, whose steps go round its southern corner
  for (let k = 1; k < WIDE.steps; k++) {
    const t = 1 - k / WIDE.steps, u = STEPS - (STEPS - WIDE.u) * t, v = WIDE.v + (STREET - WIDE.v) * t;
    s.prism([[u, WIDE.side], [BED[0], WIDE.side], [BED[0], v], [u, v]], low, TOP * (k / WIDE.steps), STEP, STEP);
  }
  const riser = (a, b) => s.quad([...a, low], [...b, low], [...b, TOP], [...a, TOP], STEP); // the last one, up to the paving
  riser([BED[0], WIDE.v], [STEPS, WIDE.v]); riser([STEPS, WIDE.v], [STEPS, WIDE.side]);
  // The narrow one, up to the south
  for (let k = 1; k < NARROW.steps; k++) s.box(NARROW.to, NARROW.from - ((NARROW.from - NARROW.to) * (k - 1)) / (NARROW.steps - 1), ...NARROW.v, low, TOP * (k / NARROW.steps), STEP);
  riser([NARROW.to, NARROW.v[0]], [NARROW.to, STREET]);
  // The fan before the shop: low steps that run out towards the north
  const at = (k) => FAN.v + ((STREET - FAN.v) * (FAN.steps - k)) / FAN.steps, high = (u, k) => (shopTop(u) * k) / FAN.steps + 0.02;
  for (let k = 1; k <= FAN.steps; k++) {
    const [a, b] = [BED[1], END], v = at(k - 1), inner = at(k), under = (u) => (k > 1 ? high(u, k - 1) : low);
    s.quad([a, inner, high(a, k)], [b, inner, high(b, k)], [b, v, high(b, k)], [a, v, high(a, k)], STEP);
    s.quad([b, v, under(b)], [a, v, under(a)], [a, v, high(a, k)], [b, v, high(b, k)], STEP);
    s.quad([b, inner, low], [b, v, low], [b, v, high(b, k)], [b, inner, high(b, k)], STEP);
  }

  // Railings of tube: the survey's before the bed, and guesses where the floor ends over a drop
  rail(s, [[...bedSouth, TOP], [21.77, bedEdge(21.77), TOP]]);
  rail(s, [[STEPS, WIDE.side - 0.15, TOP], [5.55, WIDE.side - 0.15, TOP], [5.55, NARROW.v[0] - 0.15, TOP], [NARROW.to, NARROW.v[0] - 0.15, TOP]]);
  rail(s, [[NARROW.to, STREET - 0.15, TOP], [0.15, STREET - 0.15, TOP], [0.15, 2.2, TOP]]);
  rail(s, [[BED[0] - 0.12, WIDE.v, TOP], [BED[0] - 0.12, STREET - 0.1, 0.1]]);
  for (const v of [NARROW.v[0] + 0.1, STREET - 0.1]) {
    rail(s, [[NARROW.to, v, TOP], [NARROW.from, v, 0.05]]);
    solids.push([[NARROW.to, v - 0.1], [NARROW.from, v - 0.1], [NARROW.from, v + 0.1], [NARROW.to, v + 0.1]].map(toMap));
  }
  return solids;
}

/** A hand rail and a knee rail over posts along a line of [u, v, y]. */
function rail(s, line) {
  for (let i = 1; i < line.length; i++) {
    const h = 0.95, a = line[i - 1], b = line[i], many = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5)), up = ([u, v, y], d) => [u, v, y + d];
    for (const d of [h, h / 2]) s.beam(up(a, d), up(b, d), 0.025, 0.025, TUBE, 4);
    for (let k = i > 1 ? 1 : 0; k <= many; k++) { const p = a.map((c, j) => c + ((b[j] - c) * k) / many); s.beam(p, up(p, h), 0.025, 0.025, TUBE, 4); }
  }
}

/** What grows in the bed, for ctx.gardenHedges: low shrubs in two rows, and a clipped evergreen that the aerial photos show. base: height of the pavement at the foot of the wide stair. */
export function terracePlants(base) {
  const plant = (u, v, i, more) => { const [e, n] = toMap([u, v]); return { x: e, z: -n, rot: i, len: 0.1, kind: 'shrubs', luck: (i * 0.382) % 1, top: base + SOIL_Y - 0.03, ...more }; }, plants = [];
  for (let u = BED[0] + 0.8, i = 0; u < BED[1] - 0.6; u += 0.75, i++) for (const row of [0, 1]) {
    const v = bedEdge(u) + 0.5 + row * (STREET - THICK - bedEdge(u) - 0.95), k = 2 * i + row;
    if (k % 7 === 3) continue; // the bed has gaps
    plants.push(plant(u, v, k, { h: 0.45 + 0.12 * ((k * 5) % 4), wide: 0.8, loose: true, tint: SHRUB[(k * 3) % 5 % 3] }));
  }
  plants.push(plant(27.6, 3.4, 90, { h: 1.3, wide: 1.1, tint: [0.05, 0.09, 0.04] }));
  return plants;
}
/** m along the front, the three flagpoles in the bed. On the aerial photo of 2023 the shadows of two of them come out from under that of the bed's wall, 1.4 m from where they stand; the northern one is as far on again: a guess. */
export const POLES = [20.6, 25.1, 29.6];
/** World x, z and height over the foot of the wide stair of a point in the bed, m along the front. */
export const inBed = (u) => { const [e, n] = toMap([u, STREET - 0.55]); return [e, -n, SOIL_Y]; };
