// The marina at Lilla Bommen: motor yachts along the eastern piers, sailing and motor boats square to the western ones between Y-shaped steel booms, and floating houses with white roofs in the
// south. Places, lengths, headings and the colours seen from above: the city's aerial photo of April 2025 (CC0; docs/reference/busy-places-from-above.md). Guesses: all heights, the rigs, the
// hulls' and the houses' sides, the booms' height over the water. No names on the boats. The passenger boats further north are in passenger-boats.js.
// Drawn with the sculptor of landmarks-river.js: u points to the bow, v to port, y up from the water. No three.js or ctx here.
import { placed } from './eriksberg-ships.js';
import { PIER_TOP, day, fleet, laidUp, motor, sailer } from './eriksberg-pier.js';
import { yacht } from './ringon-ships.js';
import { distSqToSegment } from '../core/geo.js';

const NAVY = '#27476e', BLUE = '#2f6fb0', RED = '#8f3f3c', VIOLET = '#5b639c', TARP = '#6f7f88', SLATE = '#4b5c70', PALE = '#d3d6d2';
const ROOF = '#e9e8e2', WALL = '#d9d8d0', TRIM = '#8d9291', FLOAT = '#5f6464', SOLAR = '#26385c', STEEL = '#8d979b', BUOY = '#b9bab4', DECKING = '#8f8a80';
const PANE = { hex: '#3f5a68', g: 1, lit: 0.4 };

/** What lies here in the map's own boats gives way, also along the river side, where nobody moors: x, z. */
export const inMarina = (x, z) => x > -217 && x < -25 && z > -600 && z < -400;

export const BIG = { deck: 1.7, bow: 0.9, transom: 0.86, fine: 2.8 }, MIDDLE = { deck: 1.25, bow: 0.6, transom: 0.84, fine: 2.7 }, LOW = { deck: 0.8, bow: 0.4 };
const PALE_HULL = '#d9d6cc', RED_HULL = '#7c2f2d', DARK = '#26323a', FENDER = '#2c4a70';
/** A motor yacht with dark windows in its side, a grey line under the rail and fenders on both sides. */
export function big(m) {
  yacht(m, m.cloth);
  const { s, L, deck, plate } = m, on = (t, y, d, out) => { const [u, v] = plate(t, y); return [u, d * (v + out), y]; };
  const top = (t) => deck(t * L);
  const strip = (t0, t1, low, high, d, k) => { // `low` and `high`: m under the rail
    const n = Math.max(1, Math.round((t1 - t0) / 0.06)), P = (i, under) => { const t = t0 + ((t1 - t0) * i) / n; return on(t, top(t) - under, d, 0.02); };
    for (let i = 0; i < n; i++) { const q = [P(i, low), P(i + 1, low), P(i + 1, high), P(i, high)]; s.quad(...(d < 0 ? q : q.reverse()), k); }
  };
  for (const d of [-1, 1]) {
    strip(-0.97, 0.9, 0.2, 0.13, d, TRIM);
    if (top(0) > 1.5) for (const [a, b] of [[-0.42, -0.24], [-0.12, 0.06], [0.18, 0.36]]) strip(a, b, 0.85, 0.5, d, DARK);
    for (const t of [-0.7, -0.2, 0.25]) { const [u, v, y] = on(t, top(t) - 0.35, d, 0.13); s.beam([u, v, y], [u, v, y - 0.6], 0.1, 0.1, FENDER, 7, true); }
  }
}
/** Bow and stern [x, z], beam, what stands on deck; the rest as in eriksberg-pier.js. */
const BOATS = [
  // along the walkway by the opera's quay, and the three western piers from the river inwards
  { bow: [-150.1, -530.4], stern: [-145.2, -524.1], beam: 2.8, build: sailer, high: 11 },
  { bow: [-141, -471.7], stern: [-147.2, -482], beam: 3.4, build: sailer, high: 14, hood: TARP },
  { bow: [-137.7, -468.9], stern: [-128.7, -453.9], beam: 4.8, build: big, spec: { ...BIG, hull: PALE_HULL, floor: '#8f9492' } },
  { bow: [-122, -504.1], stern: [-126.5, -510.1], beam: 2.4, build: day, cloth: BLUE, spec: LOW },
  { bow: [-113.4, -464], stern: [-120, -473.2], beam: 3.4, build: sailer, high: 15, spec: { floor: '#c9b48c' } },
  { bow: [-124.1, -451.9], stern: [-120.1, -445.2], beam: 2.5, build: sailer, high: 10 },
  { bow: [-111.8, -461], stern: [-107.9, -455.8], beam: 2.2, build: day, cloth: BLUE, spec: LOW },
  { bow: [-99.3, -481.7], stern: [-92.2, -471.2], beam: 3.6, build: laidUp, cloth: TARP },
  { bow: [-96, -448.8], stern: [-89.5, -441.5], beam: 3.2, build: motor, cloth: NAVY, spec: MIDDLE },
  { bow: [-87.9, -453.7], stern: [-82.1, -446], beam: 2.8, build: sailer, high: 12, sail: VIOLET },
  { bow: [-78.1, -449.1], stern: [-73.9, -444.3], beam: 2.4, build: day, cloth: PALE, spec: LOW },
  { bow: [-94.8, -433.1], stern: [-90, -425.7], beam: 2.4, build: sailer, high: 10, sail: NAVY },
  { bow: [-88.1, -427], stern: [-91.4, -435.3], beam: 2.4, build: sailer, high: 10, hood: TARP },
  // the eastern piers, from the north
  { bow: [-44.5, -491.8], stern: [-54.5, -489.2], beam: 2.9, build: motor, cloth: NAVY, spec: MIDDLE },
  { bow: [-68.2, -475], stern: [-45.8, -481.3], beam: 5, build: big, spec: { ...BIG, deck: 2, bow: 1.2 } },
  { bow: [-53.6, -470.6], stern: [-42.2, -473.9], beam: 3.6, build: big, cloth: NAVY, spec: MIDDLE },
  { bow: [-67.8, -466], stern: [-53.8, -470], beam: 4.1, build: big, spec: BIG },
  { bow: [-40.1, -466.5], stern: [-50.9, -463.8], beam: 3.3, build: big, spec: MIDDLE },
  { bow: [-53.8, -462.8], stern: [-64.8, -459.8], beam: 3.4, build: motor, cloth: RED, spec: MIDDLE },
  { bow: [-53, -446.3], stern: [-36.5, -452], beam: 4.7, build: big, spec: BIG },
  { bow: [-55.7, -445.2], stern: [-66.3, -442], beam: 3.3, build: motor, cloth: NAVY, spec: MIDDLE },
  { bow: [-52, -432], stern: [-54.3, -440.5], beam: 2.8, build: day, cloth: BLUE, spec: LOW },
  { bow: [-48.2, -432.2], stern: [-51.2, -441.5], beam: 2.6, build: sailer, high: 11 },
  { bow: [-45.3, -443.4], stern: [-43.3, -436.7], beam: 3, build: motor, cloth: PALE, spec: { ...MIDDLE, hull: RED_HULL } },
  { bow: [-33.3, -437.6], stern: [-36.1, -446.3], beam: 3, build: laidUp, cloth: SLATE },
].map((b) => placed({ ...b, fast: false }));

/** The floating houses, and a work raft: the middles of its two ends [x, z], width in m, and how much of it, from the first end, is roofed. */
const HOUSES = [
  { ends: [[-88.5, -434.8], [-79.7, -441.2]], wide: 3.3, from: 0, to: 1 },
  { ends: [[-106.3, -425.2], [-100.5, -416.3]], wide: 3.2, from: 0, to: 1 },
  { ends: [[-102.4, -426.8], [-94.8, -416]], wide: 3.2, from: 0, to: 0.86 },
  { ends: [[-97.8, -430], [-89, -416.5]], wide: 4.3, from: 0.12, to: 0.86 },
  { ends: [[-108.5, -482.5], [-101.1, -472.2]], wide: 3.3, from: 0.5, to: 1, solar: true },
];

/** The piers of the map that booms and ropes hold on to, [x, z, x, z]; each reaches HALF to either side. */
const PIERS = [[-174.2, -516.7, -143.5, -539.5], [-174.2, -516.7, -151.2, -481], [-151.2, -481, -118.7, -503.8], [-123, -509.9, -114.4, -497.6], [-151.2, -481, -130.3, -449.8], [-130.3, -449.8, -97.6, -472.9],
  [-101.8, -478.7, -93.2, -466.9], [-130.3, -449.8, -112, -423.1], [-112, -423.1, -78.7, -445.9], [-84.6, -454.3, -76.1, -442.3], [-61.5, -481.3, -43.8, -486.5], [-67.2, -462.4, -39.3, -470.1], [-70.1, -437, -33.3, -448.7],
  [-43.8, -486.5, -39.3, -470.1], [-39.3, -470.1, -33.3, -448.7], [-33.3, -448.7, -30.5, -438]];
const HALF = 1.2;
/** The nearest point in the middle of a pier: { x, z, d, nx, nz }, n from there towards the asked spot. */
function nearest(piers, x, z) {
  let best = null;
  for (const [ax, az, bx, bz] of piers) {
    const d = Math.sqrt(distSqToSegment(x, z, ax, az, bx, bz));
    if (best && d >= best.d) continue;
    const l = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)), px = ax + (bx - ax) * t, pz = az + (bz - az) * t;
    best = { x: px, z: pz, d, nx: (x - px) / (d || 1), nz: (z - pz) / (d || 1) };
  }
  return best;
}

/** The booms: foot at the pier and end [x, z], off the photo. */
export const BOOMS = [
  // the outer pier, its inner side
  [-165.2, -521, -159.5, -513.4], [-157.2, -527, -151.5, -519.3], [-149.4, -533, -143.8, -524.7], [-144.2, -537.7, -137.9, -529],
  // the first pier within, north and south of it
  [-145, -487.8, -150.3, -495.5], [-139, -492.2, -144.3, -500.2], [-132.8, -496.5, -138, -504], [-126.7, -500.8, -132, -508.5], [-143, -485.5, -138.5, -478.7], [-136.5, -489.5, -132.2, -483], [-130.7, -493.8, -126.2, -487.3], [-124.5, -498, -120.1, -491.5],
  // the second
  [-123.8, -457.2, -128, -463.2], [-117.3, -461, -122, -467.3], [-112, -466, -116.4, -473], [-105.5, -469.5, -110, -476], [-123, -452.5, -119, -447], [-118.2, -457, -113.5, -450.3], [-113, -460.5, -108.5, -454], [-108, -464.5, -103.5, -457.7], [-102.7, -467.8, -98.5, -461.2],
  // the third
  [-106, -428.5, -111, -435.5], [-101, -432.5, -105.8, -439], [-96, -436, -100.5, -442.5], [-86, -443.5, -90.3, -449.2],
  // the last one in the east, closer together, and two from the walkway
  [-65.5, -436.5, -64, -431.5], [-62.2, -437.5, -60.5, -432.7], [-58.8, -439.2, -57.3, -433.5], [-46.8, -443.2, -46, -437],
  [-39, -462, -48.5, -460], [-37, -456.2, -46.5, -453.5],
];

/** A steel boom from its foot at one of the `piers` to its end, also for lindholmen-yachts.js. */
export function boom(s, piers, [ax, az, bx, bz]) {
  const p = nearest(piers, ax, az), l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, y = 0.42;
  const foot = [p.x + p.nx * (HALF - 0.1), p.z + p.nz * (HALF - 0.1)], tx = -p.nz, tz = p.nx, fork = Math.min(1.8, l * 0.25), knee = [ax + ux * fork, az + uz * fork];
  for (const d of [-0.9, 0.9]) {
    const [x, z] = [foot[0] + tx * d, foot[1] + tz * d];
    s.beam([x, -z, y], [knee[0], -knee[1], y], 0.045, 0.045, STEEL, 6, true); s.beam([x, -z, -0.4], [x, -z, PIER_TOP - 0.3], 0.05, 0.05, STEEL, 6, true); // on the pier's side
  }
  s.beam([knee[0], -knee[1], y], [bx, -bz, y], 0.055, 0.045, STEEL, 6, true);
  s.beam([bx - ux * 1, -(bz - uz * 1), 0.12], [bx, -bz, 0.12], 0.2, 0.2, BUOY, 8, true); // the float that carries its end
}

function floating(s, { ends: [[x0, z0], [x1, z1]], wide, from, to, solar }) {
  const l = Math.hypot(x1 - x0, z1 - z0), h = wide / 2, at = (t) => l * t, u0 = at(from) + (from ? 0 : 0.5), u1 = at(to) - 0.5, top = 3.1;
  s.at(x0, -z0, Math.atan2(-(z1 - z0), x1 - x0));
  s.box(0, l, -h, h, -0.4, 0.5, FLOAT, DECKING);
  const ring = [[u0, -h + 0.3], [u1, -h + 0.3], [u1, h - 0.3], [u0, h - 0.3]];
  s.prism(ring, 0.48, top, WALL, WALL); s.windows(ring, 1.35, 2.5, PANE, { step: 2.1, gap: 0.8, out: 0.04 });
  s.box(u0 - 0.35, u1 + 0.35, -h, h, top, top + 0.18, TRIM, ROOF);
  if (solar) for (const d of [-1, 1]) s.box(u0 + 1.6, u1, d > 0 ? 0.12 : -h + 0.2, d > 0 ? h - 0.2 : -0.12, top + 0.18, top + 0.24, SOLAR);
  for (const [a, b] of [[0, u0], [u1, l]]) if (b - a > 1.2) { // a railing round the open deck
    const r = [[a + 0.1, -h + 0.1], [b, -h + 0.1], [b, h - 0.1], [a + 0.1, h - 0.1]], q = a ? [[b - 0.1, -h + 0.1], [b - 0.1, h - 0.1]] : [r[3], r[0]];
    for (const [p, o] of [[[a + 0.1, -h + 0.1], [b - 0.1, -h + 0.1]], [[b - 0.1, h - 0.1], [a + 0.1, h - 0.1]], q]) for (const y of [1, 1.45]) s.beam([...p, y], [...o, y], 0.025, 0.025, TRIM, 4);
    for (const [u, v] of [r[0], r[3], [b - 0.1, -h + 0.1], [b - 0.1, h - 0.1]]) s.beam([u, v, 0.5], [u, v, 1.45], 0.03, 0.03, TRIM, 4);
  }
  const c = (x1 - x0) / l, k = (z1 - z0) / l;
  return [[0, -h], [l, -h], [l, h], [0, h]].map(([u, v]) => [x0 + c * u + k * v, -z0 - k * u + c * v]);
}

/** From bow and stern to the pier beside them, where there is one at most `far` m off, from the middle of the boat to the middle of the pier; half: how far that reaches to either side. */
export function ropes(s, piers, { bow, stern, far = 6, spec: { deck = 1, bow: up = 0.45 } = {} }, half = HALF) {
  s.at(0, 0, 0);
  for (const [[x, z], y] of [[bow, deck + up], [stern, deck]]) {
    const p = nearest(piers, x, z), e = p.x + p.nx * (half - 0.12), n = -(p.z + p.nz * (half - 0.12)), foot = PIER_TOP + 0.1; // the kerb's top; round a pier's end the post stands on the deck behind it
    if (p.d > far || p.d < half) continue;
    s.beam([e, n, foot - 0.15], [e, n, foot + 0.24], 0.06, 0.08, DARK, 6, true); s.rope([x, -z, y], [e, n, foot + 0.16]);
  }
}

/** Its middle is in the water, where the ground of the map is as high as the quay. */
export const BOMMEN_MARINA = { name: 'Marina at Lilla Bommen', e: -85, n: 480, afloat: true, build(s) {
  s.finish([PALE_HULL, RED_HULL, STEEL, BLUE, RED, VIOLET, SLATE, ROOF, SOLAR], 0.45);
  const solids = fleet(s, BOATS);
  for (const b of BOATS) ropes(s, PIERS, b);
  for (const h of HOUSES) solids.push(floating(s, h));
  s.at(0, 0, 0);
  for (const b of BOOMS) boom(s, PIERS, b);
  return solids;
} };
