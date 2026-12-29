// The car park on Betongvägen on the campus (Tengbom, 2015): three floors in the hillside and an open deck on top, reached from the street in the north-east by a ramp.
// Screens of perforated weathering steel in front of the west and south sides, green ones to the east, a glazed stair house at the south-western corner and two fields of tilted plates in blue, teal and
// yellow over the lane. Outline, heights and the slope of the deck: the city's survey and laser scan. Screens, plates and glass: photographs of 2015. Cars and beds: its aerial photo of 2025 (../campus-deck-cars.js).
// See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at, edges, lid, wall } from './facade.js';

const STEEL = paint('#70492f', 0), SEEN = paint('#936a50', 0), RIB = paint('#5e3a28', 0), SHEET = paint('#86593f', 0), GREEN = paint('#3c7056', 0), GREEN_SEEN = paint('#6f9a80', 0), GREEN_RIB = paint('#1f4e37', 0);
const CONCRETE = paint('#a9a69e', 'concrete'), FLOOR = paint('#7c7a77', 'step'), HOUSE = paint('#6d7276', 'step'), FELT = paint('#6a7075', 'roofing'), FRAME = paint('#23292e', 0), SHUT = paint('#1c2022', 0), SOIL = paint('#5b5538', 0);
const PLATES = ['#1f2f52', '#2b6b9c', '#2b8f97', '#c6bd3c', '#b8b48c', '#1f2f52', '#c6bd3c'].map((hex) => paint(hex, 0));

export const AT = [716, 2335], FOOT = [717, 2371]; // the origin, and a spot on the lane at the glazed corner: 46.8 m above the sea
const LANE = 46.8;
const from = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]);
// The corners, in metres of the world.
const NW = [691.7, 2305.7], JOG = [719.6, 2369.8], SW = [722.2, 2376], SE = [738.9, 2368.7], IN = [733.5, 2356.8], END = [730.7, 2350.1], NE = [708.1, 2298.9];
export const DECK = [NW, JOG, SW, SE, IN, END, NE];
/** The ramp from the street, as pairs of points on its western and its eastern edge, and how high it lies there; m above the sea. */
const RAMP = [[[714.6, 2303], [725.5, 2297.9], 52.6, 51.3], [[718, 2309], [728.2, 2304], 53.2, 51.5], [[719.2, 2311.8], [725.6, 2306.5], 53.5, 52.7], [[721.9, 2317.8], [728.9, 2316], 53.9, 53.9], [[731.6, 2349.6], [739, 2349.3], 55.35, 55.35], [[733.5, 2356.8], [740.4, 2354.1], 55.2, 55.2]];
const EAST = [[728.4, 2304.4], [740.3, 2330.4], [743.7, 2366.2], [739.2, 2368.5]]; // the green side
/** The line from a to b, with which way is on: to the right of it, seen from above. */
const line = ([ax, az], [bx, bz]) => { const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l; return { ax, az, nx: -uz, nz: ux, foot: (x, z) => { const t = (x - ax) * ux + (z - az) * uz; return [ax + ux * t, az + uz * t]; } }; };
const past = (e, x, z) => (x - e.ax) * e.nx + (z - e.az) * e.nz;
const LINES = RAMP.map(([w, e]) => line(w, e));
export const APRON = [...RAMP.map(([w]) => w), ...RAMP.map(([, e]) => e).reverse()];
export const BAYS = [[714.5, 2312.7], [718.8, 2310.9], [721.9, 2317.8], [717.5, 2319.7]]; // three more bays beside the ramp

/** From the street to the foot of the ramp: it rises to the ramp's edge, for the game's street lies lower than the real one. */
export const MOUTH = [[725.5, 2297.9], [737, 2292.8], [739.6, 2298.9], [728.2, 2304]];

const GATE = line(MOUTH[3], MOUTH[0]); // where it meets the ramp

const deckAt = (z) => 56.5 - 0.0222 * (z - 2300);
/** Height of the deck (0), the ramp (1), the bays (2) or the way from the street (3) at a point of the world, in metres over the lane at FOOT. `ground`: the height there by the same measure; nothing lies lower. */
export function levelAt(part, x, z, ground = -Infinity) {
  if (part === 0) return deckAt(z) - LANE;
  if (part === 2) return Math.max(53.9 - LANE, ground + 0.06);
  if (part === 3) { const t = Math.min(1, Math.max(0, past(GATE, x, z) / 12)); return ground + 0.05 + (1 - t) * Math.max(0, onRamp(0, ...GATE.foot(x, z)) - ground - 0.05); }
  let k = 0; while (k + 2 < RAMP.length && past(LINES[k + 1], x, z) > 0) k++;
  return Math.max(onRamp(k, x, z), ground + 0.06);
}
/** Height of the ramp's section k, over the lane. */
function onRamp(k, x, z) {
  const d0 = Math.max(0, past(LINES[k], x, z)), d1 = Math.max(0, -past(LINES[k + 1], x, z)), u = d0 / (d0 + d1 || 1), q = RAMP[k], r = RAMP[k + 1], mix = (a, b) => a + (b - a) * u;
  const ax = mix(q[0][0], r[0][0]), az = mix(q[0][1], r[0][1]), dx = mix(q[1][0], r[1][0]) - ax, dz = mix(q[1][1], r[1][1]) - az, v = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  const west = mix(q[2], r[2]); return west + (mix(q[3], r[3]) - west) * v - LANE;
}
const across = (i, s) => [0, 1].map((side) => [0, 1].map((k) => RAMP[i][side][k] + (RAMP[i + 1][side][k] - RAMP[i][side][k]) * s));

const thick = ([a, b], w = 0.3) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = ((b[1] - a[1]) / l) * w / 2, nz = (-(b[0] - a[0]) / l) * w / 2; return [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]]; };
const WALLS = [[NW, JOG], [JOG, SW], [SW, SE], [SE, IN], [END, NE], [NE, NW], ...EAST.slice(1).map((b, i) => [EAST[i], b])];
const e4 = ([a, b], t0, t1, deep) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, P = (t, d) => [a[0] + ux * t + uz * d, a[1] + uz * t - ux * d]; return [P(t0, 0), P(t1, 0), P(t1, deep), P(t0, deep)]; };
const STAIRS = e4([SW, SE], 0, 5.6, 6.7), HUT = e4([NW, JOG], 0.2, 5.4, 5); // the glazed stair house, and the small one in the north

/** Height of the earth in the planted strip along the green side, over the lane at FOOT. */
const bedAt = (z) => 53.2 + Math.min(2.2, Math.max(0, (z - 2304) * 0.055)) - LANE;
/** Bushes in it: pieces of 6 m, each on earth of its own height. */
const SHRUBS = [[EAST[0], EAST[1], 1.7], [EAST[1], EAST[2], 2]].flatMap(([a, b, off]) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, n = Math.floor(l / 6);
  return Array.from({ length: n }, (_, i) => { const t = ((i + 0.5) * l) / n, x = a[0] + ux * t - uz * off, z = a[1] + uz * t + ux * off; return { x: x - AT[0], z: z - AT[1], rot: Math.atan2(ux, uz), len: 5.6, kind: 'shrubs', luck: ((i * 7) % 10) / 10, h: 0.9, wide: 1.6, top: bedAt(z) }; });
});

export default [{
  name: 'Betongvägen, car park', at: [721, 2340], origin: AT, heading: 0, door: from([FOOT])[0], open: true,
  hedges: SHRUBS,
  solids: [...WALLS.map((w) => thick(w)), STAIRS, HUT, BED()].map(from), build,
}];
/** The planted strip between the ramp and the green side. */
function BED() { return [[725.6, 2306.5], [728.2, 2304.3], ...EAST.slice(1), SE, IN, [740.4, 2354.1], [739, 2349.3], [728.9, 2316]]; }

function build(p, f, drop) {
  const up = p.ground(...from([FOOT])[0]), Y = (alt) => alt - LANE + up, foot = -drop - 0.5, L = ([x, z]) => [x - AT[0], z - AT[1]];
  const inside = L([716, 2338]);
  /** A side from a to b, looking away from the middle of the deck. */
  const side = (a, b) => { const e = edges([L(a), L(b), inside])[0]; return e; };
  const part = (e, t0, t1) => ({ ...e, a: at(e, t0), b: at(e, t1), len: t1 - t0 });
  const deckY = (x, z) => Y(deckAt(z + AT[1]));
  p.bare(L(NW), L(SW), L([743.7, 2366.2]), L([727, 2297]));

  // ---- floors: the deck, the ramp, the bays
  lid(f, DECK.map(L), L([715, 2345]), deckY, FLOOR);
  const patch = (rows, part, wide = 6) => { // laid in small pieces, for the ground below it is not even
    const P = ([x, z]) => { const [lx, lz] = L([x, z]); return [lx, up + levelAt(part, x, z, p.ground(lx, lz) - up), lz]; };
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < wide; j++) {
      const q = ([a, b], t) => P([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      f.quad(FLOOR, q(rows[i], j / wide), q(rows[i], (j + 1) / wide), q(rows[i + 1], (j + 1) / wide), q(rows[i + 1], j / wide), [0, 1, 0]);
    }
  };
  patch(RAMP.slice(1).flatMap((_, i) => { const n = Math.ceil(Math.hypot(RAMP[i + 1][0][0] - RAMP[i][0][0], RAMP[i + 1][0][1] - RAMP[i][0][1]) / 1.6); return Array.from({ length: n + (i === RAMP.length - 2 ? 1 : 0) }, (_, k) => across(i, k / n)); }), 1);
  patch([0, 0.25, 0.5, 0.75, 1].map((s) => [0, 1].map((k) => { const [a, b] = k ? [BAYS[1], BAYS[2]] : [BAYS[0], BAYS[3]]; return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]; })), 2, 4);
  patch(Array.from({ length: 9 }, (_, i) => [[0, 1], [3, 2]].map(([a, b]) => [0, 1].map((k) => MOUTH[a][k] + ((MOUTH[b][k] - MOUTH[a][k]) * i) / 8))), 3);

  // ---- screens: solid from afar below the deck, where floors show through as paler bands; above it the sky does
  const screen = (e, top, [skin, seen, rib], { low = foot, levels = [0.35, 3.05, 5.75], gate } = {}) => {
    const y = (t, d) => { const [x, z] = at(e, t); return deckY(x, z) + d; }, Q = (hex, t0, t1, y0, y1, d, both) => {
      const c = [[t0, y0(t0)], [t1, y0(t1)], [t1, y1(t1)], [t0, y1(t0)]].map(([t, h]) => { const [x, z] = at(e, t, d); return [x, h, z]; });
      f.quad(hex, ...c, [e.n[0], 0, e.n[1]]); if (both) f.quad(hex, ...c, [-e.n[0], 0, -e.n[1]]);
    };
    for (const [t0, t1] of gate ? [[0, gate[0]], [gate[1], e.len]] : [[0, e.len]]) Q(skin, t0, t1, () => low, (t) => y(t, 0), 0.12);
    if (gate) Q(skin, gate[0], gate[1], () => gate[2], (t) => y(t, 0), 0.12);
    for (const l of levels) Q(seen, 0, e.len, (t) => y(t, -l - 0.45), (t) => y(t, -l + 0.2), 0.135);
    Q(CONCRETE, 0, e.len, (t) => y(t, 0), (t) => y(t, 0.75), -0.15, true); // the parapet behind it
    const most = Math.max(top(0), top(e.len));
    for (let d = 0.05; d < most; d += 0.3) { // cut off where the screen gets lower
      let t0 = 0, t1 = e.len; const a = top(0) - d - 0.2, b = top(e.len) - d - 0.2;
      if (a < 0 && b < 0) continue; if (a < 0) t0 = (e.len * a) / (a - b); if (b < 0) t1 = (e.len * a) / (a - b);
      Q(skin, t0, t1, (t) => y(t, d), (t) => y(t, d + 0.19), 0.12, true);
    }
    const n = Math.max(1, Math.round(e.len / 1.3));
    for (let i = 0; i <= n; i++) { const t = (i * e.len) / n; if (gate && t > gate[0] && t < gate[1]) continue; const [x, z] = at(e, t); f.block(x, z, ...e.n, 0.07, low, y(t, top(t)), 0.2, rib); }
    Q(rib, 0, e.len, (t) => y(t, top(t) - 0.12), (t) => y(t, top(t)), 0.14, true);
  };
  const STEELS = [STEEL, SEEN, RIB], west = side(NW, JOG), south = side(SW, SE), HIGH = 4.2, LOW = 1.35, corner = west.len - 17.2;
  screen(part(west, 0, corner), () => LOW, STEELS);
  const wayIn = part(west, corner, west.len), g = [17.2 - 8, 17.2 - 1.2], sill = p.ground(...at(wayIn, (g[0] + g[1]) / 2, 0.5));
  screen(wayIn, (t) => LOW + ((HIGH - LOW) * t) / 17.2, STEELS, { gate: [...g, sill + 2.5] });
  { const e = part(wayIn, ...g); wall(f, e, foot, sill + 2.5, SHUT); for (const t of [0.12, e.len / 2, e.len - 0.12]) f.block(...at(e, t), ...e.n, 0.24, foot, sill + 2.5, 0.16, CONCRETE); f.block(...at(e, e.len / 2), ...e.n, e.len, sill + 2.3, sill + 2.55, 0.2, FRAME); }
  screen(part(south, 5.6, south.len), () => HIGH - 0.3, STEELS);
  const greens = [GREEN, GREEN_SEEN, GREEN_RIB];
  screen(side(SE, EAST[2]), () => 0.9, greens, { levels: [0.35, 3.05] });
  { // along the street its top follows the planted bed behind it
    const tops = [53.9, 55.9, 56.2]; for (const i of [0, 1]) {
      const e = side(EAST[i], EAST[i + 1]), n = Math.round(e.len / 1.3), top = (t) => Y(tops[i] + ((tops[i + 1] - tops[i]) * t) / e.len), put = (hex, y0, y1, d) => { const q = (t, y) => { const [x, z] = at(e, t, d); return [x, y, z]; }; for (const s of [1, -1]) f.quad(hex, q(0, y0(0)), q(e.len, y0(e.len)), q(e.len, y1(e.len)), q(0, y1(0)), [e.n[0] * s, 0, e.n[1] * s]); };
      put(GREEN, () => foot, top, 0.12); put(GREEN_SEEN, (t) => top(t) - 1.9, (t) => top(t) - 1.4, 0.135);
      for (let k = 0; k <= n; k++) f.block(...at(e, (k * e.len) / n), ...e.n, 0.07, foot, top((k * e.len) / n), 0.2, GREEN_RIB);
    }
  }

  // ---- the plates: five rows, each tilted its own way
  for (const [t0, t1] of [[10.6, 30.2], [36.4, corner - 0.1]]) {
    const cols = Math.round((t1 - t0) / 1.35), w = (t1 - t0) / cols, ux = (west.b[0] - west.a[0]) / west.len, uz = (west.b[1] - west.a[1]) / west.len;
    for (let i = 0; i < cols; i++) for (let j = 0; j < 5; j++) {
      const s = Math.sin((i * 12.9898 + j * 78.233 + t0) * 43.7), r = s * 43758.5 - Math.floor(s * 43758.5), hang = ((i * 3 + j * 5 + Math.floor(r * 3)) % 3) - 1; // -1 and 1: hinged at a side, 0: at the top
      const hex = PLATES[Math.floor(r * PLATES.length)], [x, z] = at(west, t0 + (i + 0.5) * w, 0.45), y = deckY(x, z) + 0.85 - j * 1.12, h = 0.52, hw = w * 0.43, tip = 0.28 + r * 0.3;
      const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const d = hang ? a * hang * tip : -b * tip; return [x + ux * a * hw + west.n[0] * d, y + b * h, z + uz * a * hw + west.n[1] * d]; });
      for (const k of [1, -1]) f.quad(hex, ...c, [west.n[0] * k, hang ? 0 : 0.4 * k, west.n[1] * k]);
    }
    for (let j = 0; j <= 5; j++) for (const d of [0.3]) { const P = (t) => { const [x, z] = at(west, t, d); return [x, deckY(x, z) + 1.4 - j * 1.12, z]; }; p.limb(P(t0), P(t1), 0.035, 0.035, FRAME, 4); }
  }

  // ---- stair houses
  const ring = STAIRS.map(L), roof = Y(deckAt(2372)) + HIGH, glassTop = roof - 2.3, base = up + 0.35;
  for (const e of edges(ring)) {
    wall(f, e, foot, roof, SHEET); f.block(...at(e, e.len / 2), ...e.n, e.len, foot, base, 0.16, CONCRETE);
    const out = e.n[0] * west.n[0] + e.n[1] * west.n[1] > 0.9 || e.n[0] * south.n[0] + e.n[1] * south.n[1] > 0.9;
    if (!out) continue;
    const cols = 3, rows = 5, w = e.len / cols, h = (glassTop - base) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) wall(f, { ...e, a: at(e, i * w, 0.1), b: at(e, (i + 1) * w, 0.1) }, base + j * h, base + (j + 1) * h, (i + j) % 3 ? ROOM : UNLIT);
    for (let i = 0; i <= cols; i++) f.block(...at(e, i * w), ...e.n, 0.1, base, glassTop, 0.17, FRAME);
    for (let j = 0; j <= rows; j++) f.block(...at(e, e.len / 2), ...e.n, e.len, base + j * h - 0.05, base + j * h + 0.05, 0.17, FRAME);
    for (let i = 0; i <= 5; i++) f.block(...at(e, (i * e.len) / 5), ...e.n, 0.07, glassTop, roof, 0.2, RIB);
  }
  lid(f, ring, L([723, 2371.5]), roof - 0.1, FELT);
  { // the way in on the south side, under a small canopy; really at the other end of the glass, where the game's hill lies too high
    const e = edges(ring)[0], t = 1.05, y = p.ground(...at(e, t, 0.6)) + 0.03;
    f.block(...at(e, t), ...e.n, 1.3, foot, y + 2.2, 0.2, RIB); f.window(...at(e, t, 0.2), ...e.n, y, 1, 2.1, { frame: RIB, bars: [1, 1], glass: STEEL, wood: STEEL, door: true, thick: 0.05 }); f.block(...at(e, 1.7), ...e.n, 3.2, y + 2.75, y + 2.87, 1.3, GREEN_SEEN);
  }
  const hut = HUT.map(L), hutTop = Y(deckAt(2308)) + 2.7;
  for (const e of edges(hut)) wall(f, e, Y(deckAt(2305)) - 0.5, hutTop, HOUSE);
  lid(f, hut, [(hut[0][0] + hut[2][0]) / 2, (hut[0][1] + hut[2][1]) / 2], hutTop, FELT);
  { const e = edges(hut)[1], y = deckY(...at(e, 2.5)); f.block(...at(e, 2.5), ...e.n, 1, y, y + 2.1, 0.05, FRAME); }

  // ---- concrete: the north wall, the parapet towards the ramp, kerbs, and earth in the beds
  const plain = (a, b, y0, high) => { const e = side(a, b), P = (d) => (x, z) => deckY(x, z) + d; wall(f, e, y0, P(high), CONCRETE); const back = { ...e, a: at(e, 0, -0.3), b: at(e, e.len, -0.3), n: [-e.n[0], -e.n[1]] }; wall(f, back, P(-0.1), P(high), CONCRETE); const q = (v) => [v[0], P(high)(...v), v[1]]; f.quad(CONCRETE, q(e.a), q(e.b), q(back.b), q(back.a), [0, 1, 0]); };
  plain(NE, NW, foot, 1.1); plain(END, NE, foot, 1.1); plain(SE, IN, foot, 0.9);
  const soil = (x, z) => Math.max(up + bedAt(z + AT[1]), p.ground(x, z) + 0.05), [last, ...top] = [[740.4, 2354.1], [739, 2349.3], [728.9, 2316], [725.6, 2306.5], [728.2, 2304.3]];
  lid(f, [...top, EAST[1], EAST[2], last].map(L), L([739, 2340]), soil, SOIL); // in two pieces: a lid needs a middle that sees every corner
  lid(f, [last, EAST[2], EAST[3], SE, IN].map(L), L([740.4, 2362]), soil, SOIL);
  for (const [a, b, k] of [[RAMP[0][0], RAMP[0][1], 1], [MOUTH[0], MOUTH[1], 3], [MOUTH[3], MOUTH[2], 3]]) for (let i = 0; i < 6; i++) { // the edges of the way in, down to the ground
    const c = [i, i + 1].map((j) => { const x = a[0] + ((b[0] - a[0]) * j) / 6, z = a[1] + ((b[1] - a[1]) * j) / 6, l = L([x, z]), y = p.ground(...l); return [l[0], y, up + levelAt(k, x, z, y - up), l[1]]; });
    for (const s of [1, -1]) f.quad(CONCRETE, [c[0][0], c[0][1] - 0.3, c[0][3]], [c[1][0], c[1][1] - 0.3, c[1][3]], [c[1][0], c[1][2], c[1][3]], [c[0][0], c[0][2], c[0][3]], [(c[1][3] - c[0][3]) * s, 0, (c[0][0] - c[1][0]) * s]);
  }
  for (let i = 1; i + 1 < RAMP.length; i++) { // the kerb along the ramp
    const [, a] = RAMP[i], [, b] = RAMP[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3), P = (s) => { const x = a[0] + (b[0] - a[0]) * s, z = a[1] + (b[1] - a[1]) * s, l = L([x, z]); return [l[0], up + levelAt(1, x, z, p.ground(...l) - up) + 0.15, l[1]]; };
    for (let k = 0; k < n; k++) p.limb(P(k / n), P((k + 1) / n), 0.2, 0.2, CONCRETE, 4);
  }
}
