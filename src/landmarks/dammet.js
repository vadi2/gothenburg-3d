// Dämmet, the weir by Ullevi where Mölndalsån falls to Gullbergsån: the dam with its gates and walkway, the bend in the wall that the water falls over, the fish pass that climbs along
// the bank in pools, and the stones below. Places are read off the city's aerial photo of 2025 (CC0): docs/reference/dammet.md. Guesses: every height, the gates and what drives them.
// Drawn with the sculptor of landmarks-river.js: u east, v north of ORIGIN, y up from the water below the weir. The moving white water: features/dammet-water.js. No three.js or ctx here.
import { CREST, GATES, HEAD } from '../bridges/dammet.js';
import { DROP } from '../core/low-water.js';
import { hash01, pointInRing } from '../core/geo.js';

export const ORIGIN = [1350, 58];
const [E, N] = ORIGIN, LOW = 0.05, HIGH = LOW + HEAD, STREET = DROP; // y: the water below and above, the street
const WALL = '#a3a298', WET = '#5a5a50', PALE = '#c4c3bb', RAIL = '#dfe2e0', GRATING = '#969b9a', LEAF = '#4c5556', DRIVE = '#5f7f8d', POOL = '#2f332c', STONES = ['#77766c', '#666559', '#88867b', '#56564b', '#6d6a5b'], MOSS = '#5b5f45';
const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

/** The crest beside the fish pass and the bank across from it, metres east and north. The bank is the shore in water.json. */
const PASS = [[[1264.4, 41.7], [1264, 44.3]], [[1280, 44.75], [1279.4, 47.9]], [[1300, 48.25], [1299.5, 51.2]], [[1307.5, 49.25], [1307.5, 51.9]], [[1315, 48.25], [1315.2, 51.5]], [[1330, 47], [1330.4, 50.7]],
  [[1337.5, 47], [1337.7, 50.3]], [[1342.5, 48.25], [1341.2, 52]], [[1347, 51.5], [1344, 55.2]], [[1349.75, 57], [1345.4, 58.7]]];
const LENGTHS = PASS.slice(1).map(([a], i) => Math.hypot(a[0] - PASS[i][0][0], a[1] - PASS[i][0][1]));
const POOLS = 15, UNTIL = 72; // how many pools, and m along the crest from the head to the last
export const FALL = [66, 88];  // m along the crest: where water comes over it
export const PASS_END = LENGTHS.reduce((a, b) => a + b, 0);

/** The place d m along the crest from the head of the pass, and t of the way (0 to 1) across to the bank. */
export function across(d, t) {
  let i = 0;
  while (i < LENGTHS.length - 1 && d > LENGTHS[i]) d -= LENGTHS[i++];
  const f = d / LENGTHS[i];
  return mix(mix(PASS[i][0], PASS[i + 1][0], f), mix(PASS[i][1], PASS[i + 1][1], f), t);
}
export const poolLevel = (i) => HIGH - 0.03 - ((HEAD - 0.08) * i) / (POOLS - 1);
/** The pools: from and to (m along the crest) and the height of the water. */
export const pools = () => range(POOLS).map((i) => [(UNTIL * i) / POOLS, (UNTIL * (i + 1)) / POOLS, poolLevel(i)]);

/** Where the river below runs over stones: from the dam to a little past the footbridge. */
export const RUBBLE = [[1351, 60.4], [1367.2, 54.6], [1373.4, 68.2], [1375.6, 74], [1356, 78.5], [1355, 72], [1348.4, 66.2], [1346, 60]];
/** The dam from its west end to the quay: length, and u, v on it in the city's metres. */
const [A, B] = [CREST[GATES], CREST[GATES + 1]], LONG = Math.hypot(B[0] - A[0], B[1] - A[1]);
export const DAM = { a: A, b: B, long: LONG, piers: [0, 3.45, 6.9, 10.35, 13.8], turn: Math.atan2(B[1] - A[1], B[0] - A[0]) };

function dammet(s) {
  s.at(E, N, 0);
  s.finish([POOL, LEAF], 0.25); s.finish([WET], 0.5); s.finish([RAIL, GRATING], 0.45); s.photo([WALL, PALE], 'concrete'); s.photo([...STONES, MOSS], 'rock');
  const P = ([e, n], y) => [e - E, n - N, y];
  // The wall of the crest: its top stands out of the water, but not where the river falls over.
  const top = (d) => HIGH + (d > FALL[0] && d < FALL[1] ? -0.06 : 0.12), W = 0.22;
  const steps = 60, at = (i, t) => { const d = (PASS_END * i) / steps, a = across(d, 0), b = across(d, 0.1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + ((b[0] - a[0]) * t * W) / l, a[1] + ((b[1] - a[1]) * t * W) / l]; };
  for (const i of range(steps)) {
    const y = top((PASS_END * (i + 0.5)) / steps), [a0, a1, b0, b1] = [at(i, -1), at(i + 1, -1), at(i, 1), at(i + 1, 1)], wet = y < HIGH;
    s.quad(P(a0, y), P(a1, y), P(b1, y), P(b0, y), wet ? WET : WALL);
    s.quad(P(b1, -0.6), P(b0, -0.6), P(b0, y), P(b1, y), WET);
    s.quad(P(a0, 0.2), P(a1, 0.2), P(a1, y), P(a0, y), WALL);
  }
  { // from its end to the first pier of the dam
    const [a, b] = [CREST[GATES - 1], CREST[GATES]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [x, y] = [((b[0] - a[0]) / l) * W, ((b[1] - a[1]) / l) * W];
    s.prism([[a[0] - x - y, a[1] - y + x], [a[0] - x + y, a[1] - y - x], [b[0] + y, b[1] - x], [b[0] - y, b[1] + x]].map(([e, n]) => [e - E, n - N]), -0.6, HIGH + 0.12, WET, WALL);
  }
  // The pools of the fish pass, each a hand lower than the last, with stones across between them.
  let seed = 1;
  const rock = (e, n, y, r, h) => stone(s, e - E, n - N, y, r, h, (seed += 7));
  for (const [from, to, y] of pools()) {
    const parts = 2;
    for (const i of range(parts)) { const [p, q] = [from + ((to - from) * i) / parts, from + ((to - from) * (i + 1)) / parts]; s.quad(P(across(p, 0), y), P(across(q, 0), y), P(across(q, 1.15), y), P(across(p, 1.15), y), POOL); }
    s.quad(P(across(to, 1.15), y - 0.4), P(across(to, 0), y - 0.4), P(across(to, 0), y), P(across(to, 1.15), y), WET);
    for (const i of range(6)) { const t = 0.12 + i * 0.17; if (hash01(seed + i) < 0.2) continue; const [e, n] = across(to - 0.1 + 0.5 * (hash01(seed + 1) - 0.5), t); rock(e, n, y - 0.12, 0.24 + 0.16 * hash01(seed + 2), 0.3 + 0.16 * hash01(seed + 3)); }
  }
  for (const i of range(230)) { // along the foot of the bank and, fewer, in the pools and below the fall
    const d = PASS_END * hash01(i * 3 + 11), edge = hash01(i * 5 + 2), t = edge < 0.65 ? 0.82 + 0.3 * hash01(i + 40) : 0.2 + 0.6 * hash01(i + 41), [e, n] = across(d, t);
    const y = d < UNTIL ? poolLevel(Math.floor((d / UNTIL) * POOLS)) : LOW;
    rock(e, n, y - 0.1, 0.18 + 0.3 * hash01(i + 90) ** 2, 0.18 + 0.32 * hash01(i + 91));
  }
  // Stones in the river as far as the footbridge, most of them just awash.
  for (const i of range(420)) {
    const e = 1345 + 32 * hash01(i * 7 + 3), n = 53 + 27 * hash01(i * 11 + 5);
    if (pointInRing(e, n, RUBBLE.flat())) rock(e, n, LOW - 0.12, 0.2 + 0.42 * hash01(i + 300) ** 2, 0.14 + 0.24 * hash01(i + 301));
  }
  dam(s);
}

/** Five piers, a gate between each two and to the quay, and the walkway over them. u along the dam from the west, v towards the water below. */
function dam(s) {
  s.at(...DAM.a, DAM.turn);
  const { piers, long } = DAM, deck = STREET + 0.12, ends = [...piers, long];
  for (const u of piers) s.prism([[u - 0.17, -1.5], [u, -1.75], [u + 0.17, -1.5], [u + 0.17, 1.9], [u - 0.17, 1.9]], -0.8, deck - 0.1, WALL, PALE);
  piers.forEach((u, i) => {
    const from = u + 0.17, to = ends[i + 1] - (i < piers.length - 1 ? 0.17 : -0.3), mid = (from + to) / 2;
    s.box(from, to, -0.06, 0.06, -0.3, HIGH + 0.16, LEAF); // the gate
    for (const y of [LOW + 0.25, HIGH - 0.05]) s.box(from, to, 0.06, 0.16, y, y + 0.09, LEAF);
    for (const d of [-0.5, 0.5]) s.beam([mid + d, 0.02, HIGH], [mid + d, 0.02, deck + 0.35], 0.045, 0.045, GRATING, 6);
    s.box(mid - 0.75, mid + 0.75, -0.14, 0.18, deck, deck + 0.1, DRIVE); s.box(mid - 0.2, mid + 0.2, -0.16, 0.2, deck + 0.1, deck + 0.5, DRIVE);
  });
  s.box(-0.2, long + 0.4, -0.75, 0.75, deck - 0.1, deck, GRATING);
  for (const v of [-0.72, 0.72]) s.railing([[-0.15, v], [long + 0.35, v]], deck, 1.05, RAIL, 1.7, true);
  s.railing([[-0.15, -0.72], [-0.15, 0.72]], deck, 1.05, RAIL, 1.5, true);
  s.railing([[long + 0.35, -0.72], [long + 0.35, 0.72]], deck, 1.05, RAIL, 0.5, true); // shut towards the quay
}

/** A low rough stone with y its foot. */
function stone(s, u, v, y, r, h, seed) {
  const n = 7, turn = hash01(seed) * 6.28, k = hash01(seed + 1) < 0.18 ? MOSS : STONES[Math.floor(hash01(seed + 2) * STONES.length)], long = 0.75 + 0.5 * hash01(seed + 3);
  const ring = (w, q) => range(n).map((i) => { const a = (i / n) * 2 * Math.PI, f = w * r * (0.8 + 0.4 * hash01(seed * 3 + i * 5 + q)), [x, z] = [Math.cos(a) * f * long, Math.sin(a) * f / long]; return [u + x * Math.cos(turn) - z * Math.sin(turn), v + x * Math.sin(turn) + z * Math.cos(turn)]; });
  s.loft([[ring(1.05, 0), y], [ring(1, 1), y + h * 0.45], [ring(0.8, 2), y + h * 0.8], [ring(0.42, 3), y + h]], k, k);
}

export const DAMMET = { name: 'Dämmet', e: E, n: N, afloat: true, build: (s) => { dammet(s); return []; } };
