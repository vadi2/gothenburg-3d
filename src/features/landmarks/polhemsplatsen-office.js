// The office house at Polhemsplatsen, Stampgatan 12-18 (Lund & Valentin, 1990), with the glass storey put on top of it in the 2020s: cream slabs over a set-back ground floor of teal glass behind square piers, a cut corner with a glass bay
// two storeys high, and to the north a round part between two glazed courts with a half-ring of glass at its foot. Outline and heights are the city's base map's; the south and west fronts are read off photos in the city's plan, the roof off
// the city's aerial photo of 2025 (docs/reference/stampgatan-barnhuset.md). Guesses: the east and north walls, the round part's windows, and how the top storey is divided.
// Local frame: x along Stampgatan from the south-western corner, z towards the street, y = 0 at SEA metres above the sea.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { board, DOWN, field, ledge, moved, range, shopGlass, UP, worldOf } from './boards.js';
import { inset, LIT, rect, ROOM, UNLIT } from './facade.js';

const SEA = 3, ORIGIN = [673.2, -55.2], HEADING = 0.743;
const CREAM = paint('#e0d7c4', 'smooth'), JOINT = paint('#c0b59d', 0), PIER = paint('#dad1bd', 'smooth'), TEAL = paint('#5f9391', 'enamel'), BLUE = paint('#9dbcbb', 0), WHITE = paint('#e6e8e4', 0), STEEL = paint('#8fa3a6', 'steel'), DARK = paint('#25292b', 0), CLOTH = paint('#2e4776', 0), BLACK = paint('#33383a', 'granite');
const SKY = paint('#6f828c', 'pane'), RIM = paint('#a5bfc8', 0), ROOF = paint('#7f858b', 'roofing'), CELL = paint('#1f2b3d', 0), GRID = paint('#56657a', 0), DECK = paint('#454d52', 0), COURT = paint('#475c70', 'enamel');
const L = 69.4, D = -29.3, BAR = -18.2, WEST = 11.7, EAST = 57.65, SOFFIT = 6.6, LOW = 17.9, OLD = 20.95, UPPER = 23.35, STEP = 47.5; // the old roof was a storey lower east of STEP
const CUT = [[0, -3.4], [2, 0]]; // the cut corner
// The ground floor stands back behind square piers; a bike can ride up to the glass between them.
const ring = [CUT[0], CUT[1], [L, 0], [L, D], [0, D]], back = 1.1, inner = inset(ring, (i) => [back, back, 0, 0, back][i]);
const BAYS = [6.1, 12.2, 18.3, 24.35, 30.4, 39.2, 45.25, 51.3, 57.35, 63.4, L], WEST_PIERS = [4.7, 10.8, 16.95, 23.05];
const PIERS = [...[...BAYS.slice(0, 10), L - 0.45].map((t) => rect(t - 0.42, t + 0.42, -back, 0)), ...[0.45, ...WEST_PIERS].map((t) => rect(0, back, D + t - 0.42, D + t + 0.42)), ...[33.35, 36.25].map((t) => rect(t - 0.24, t + 0.24, -0.64, -0.16))];
const roofAt = (x, z) => (z > BAR ? 23.7 + (0.7 * z) / BAR : 24.4 - (0.5 * (BAR - z)) / (BAR - D));
const toWorld = worldOf(ORIGIN, HEADING), [ox, oz] = toWorld([0, 0]), [ux, uz] = toWorld([1, 0]).map((v, i) => v - [ox, oz][i]);
const local = ([x, z]) => { const a = x - ox, b = z - oz; return [a * ux + b * uz, -a * uz + b * ux]; };
// The round part and the glass hall at its foot, from the base map.
const DRUM = [[693.3, -82.9], [695.4, -84.7], [698.2, -86.6], [701.4, -88], [704.9, -88.8], [709.2, -89], [712.1, -88.5], [714.5, -87.8], [716.6, -86.9], [718.3, -86], [720.2, -84.6], [721.8, -83.3]].map(local);
const HALL = [[689.8, -86.4], [693.4, -89.4], [696.8, -91.5], [700.1, -92.7], [705.1, -93.8], [710.4, -93.8], [714.5, -93], [716.9, -92.2], [719.1, -91.2], [721.4, -89.9], [723.5, -88.4], [725.2, -86.9]].map(local);
const NECK = [[26.2, -18.2], [26.2, -21.9]], NECK2 = [[43.2, -21.9], [43.2, -18.2]];

/** A board from `a` to `b`, looking away from `from`. */
const between = (a, b, from) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], s = (a[0] - from[0]) * u[1] - (a[1] - from[1]) * u[0] > 0 ? 1 : -1, P = board(a, u, [u[1] * s, -u[0] * s]); P.len = len; return P; };

function build(p, f, drop, ground) {
  const foot = -drop; let seed = 0;
  const glass = (lit = 0.35) => (hash01(++seed * 7.31) < lit ? ROOM : UNLIT);
  /** A window of `n` casements in a white frame, `d` behind the wall. */
  const sash = (P, t0, t1, y0, y1, d, n = 2) => { field(f, P, WHITE, t0, t1, y0, y1, d); const w = (t1 - t0 - 0.08) / n, g = glass(); for (const i of range(n)) field(f, P, g, t0 + 0.04 + i * w + 0.05, t0 + 0.04 + (i + 1) * w - 0.05, y0 + 0.1, y1 - 0.1, d + 0.015); };
  /** One storey of wall from t0 to t1 with openings [middle, width] from `a` to `b`, `d` deep; `draw` fills them. */
  const storey = (P, t0, t1, y0, y1, a, b, holes, d = 0.16, draw = (u, v) => sash(P, u, v, a, b, -d)) => {
    field(f, P, CREAM, t0, t1, y0, a); field(f, P, CREAM, t0, t1, b, y1); let t = t0;
    for (const [m, w] of holes) {
      const u = m - w / 2, v = m + w / 2; field(f, P, CREAM, t, u, a, b); t = v; draw(u, v);
      for (const [q, s] of [[u, 1], [v, -1]]) f.quad(JOINT, P(q, a), P(q, a, -d), P(q, b, -d), P(q, b), P.u.map((k) => k * s));
      f.quad(JOINT, P(u, b), P(v, b), P(v, b, -d), P(u, b, -d), DOWN); ledge(f, P, STEEL, u - 0.04, v + 0.04, a - 0.06, a, 0.05, -d);
    }
    field(f, P, CREAM, t, t1, a, b);
  };
  const joints = (P, t0, t1, ys) => { for (const y of ys) field(f, P, JOINT, t0, t1, y - 0.012, y + 0.012, 0.004); };
  /** Blue-green panels from end to end with windows in them: the top storey of 1990. */
  const panels = (P, wins, y0, y1, d) => (u, v) => { field(f, P, BLUE, u, v, y0, y1, -d); for (const [m, w] of wins) sash(P, m - w / 2, m + w / 2, y0 + 0.08, y1 - 0.06, -d + 0.02); };
  const pairs = (list, w) => list.flatMap((t) => [[t + 1.6, w], [t + 4.5, w]]);
  /** The glass storey: tall panes in a steel grid. */
  const top = (P, t0, t1, y0, hex = SKY) => {
    const Q = moved(P, -0.12), n = Math.max(1, Math.round((t1 - t0) / 1.55)), w = (t1 - t0) / n; f.quad(STEEL, P(t0, y0), P(t1, y0), P(t1, y0, -0.12), P(t0, y0, -0.12), UP); f.quad(STEEL, P(t0, UPPER), P(t1, UPPER), P(t1, UPPER, -0.12), P(t0, UPPER, -0.12), DOWN);
    for (const i of range(n)) field(f, Q, hash01(i * 3.7 + t0) < 0.2 ? ROOM : hex, t0 + i * w, t0 + (i + 1) * w, y0, UPPER);
    for (const i of range(n + 1)) ledge(f, Q, STEEL, t0 + i * w - 0.035, t0 + i * w + 0.035, y0, UPPER, 0.07);
    if (y0 < OLD - 1) field(f, Q, STEEL, t0, t1, OLD - 0.3, OLD + 0.1, 0.08);
  };

  /* The south front, along Stampgatan. */
  const S = board([0, 0], [1, 0], [0, 1]), left = BAYS.slice(0, 4), right = BAYS.slice(5, 10);
  storey(S, 3, 31.7, 8, 11.1, 8.55, 10.45, pairs(left, 1.15)); storey(S, 3, 31.7, 11.1, 14.2, 11.95, 13.85, pairs(left, 1.15)); storey(S, 2, 31.7, 14.2, LOW, 15.2, 17.2, pairs(left, 1.15));
  storey(S, 37.2, L, 8, 11.1, 8.55, 10.45, pairs(right, 1.15)); storey(S, 37.2, L, 11.1, 14.2, 11.95, 13.85, pairs(right, 1.15)); storey(S, 37.2, L, 14.2, LOW, 14.95, 17.2, pairs(right, 1.15));
  storey(S, 2, 31.7, LOW, OLD, 18.6, 20.6, [[18.35, 23]], 0.08, panels(S, pairs(left, 1.5), 18.6, 20.6, 0.08));
  storey(S, 37.2, STEP, LOW, OLD, 18.6, 20.6, [[43.55, 7.4]], 0.08, panels(S, [[40.85, 1.5], [43.5, 1.5], [46.2, 1.5]], 18.6, 20.6, 0.08));
  storey(S, 31.7, 37.2, 14.2, LOW, 14.9, 17.5, [[34.45, 2.2]], 0.1); storey(S, 31.7, 37.2, LOW, OLD, 18.2, 20.6, [[34.45, 2.2]], 0.1);
  field(f, S, CREAM, 2, L, SOFFIT, 8); f.quad(CREAM, [STEP, LOW, 0], [STEP, LOW, -0.5], [STEP, OLD, -0.5], [STEP, OLD, 0], [1, 0, 0]);
  { // the deep opening over the entrance: glass behind a railing
    const [a, b, y0, y1, d] = [31.7, 37.2, 8, 14.2, 1.3], Q = moved(S, -d);
    for (const [t, s] of [[a, 1], [b, -1]]) f.quad(CREAM, S(t, y0), S(t, y0, -d), S(t, y1, -d), S(t, y1), S.u.map((v) => v * s)); f.quad(JOINT, S(a, y1), S(b, y1), S(b, y1, -d), S(a, y1, -d), DOWN); f.quad(JOINT, S(a, y0), S(b, y0), S(b, y0, -d), S(a, y0, -d), UP);
    for (const i of range(4)) for (const y of [8.1, 10.2, 12.3]) field(f, Q, glass(), a + i * 1.375, a + (i + 1) * 1.375, y, y + 1.9); field(f, Q, TEAL, a, b, y0, y1, -0.02);
    for (const i of range(5)) ledge(f, Q, STEEL, a + i * 1.375 - 0.04, a + i * 1.375 + 0.04, y0, y1, 0.08); ledge(f, S, DARK, a, b, y0 + 1, y0 + 1.06, -0.05, -0.12); for (let t = a + 0.1; t < b; t += 0.14) field(f, S, DARK, t, t + 0.025, y0, y0 + 1, -0.08);
  }
  joints(S, 2, 31.7, [7.3, 11.1, 14.2, LOW]); joints(S, 37.2, L, [7.3, 11.1, 14.2, LOW]); ledge(f, S, STEEL, 2, STEP, OLD, OLD + 0.1, 0.12, -0.12); ledge(f, S, STEEL, STEP, L, LOW, LOW + 0.1, 0.12, -0.12);
  top(S, 2, STEP, OLD + 0.1); top(S, STEP, L, LOW + 0.1);

  /* The west front, along Polhemsplatsen: t runs from the north. */
  const W = board([0, D], [0, 1], [-1, 0]), CW = CUT[0][1] - D, wide = [0.9, 3.2, 6.25, 9.3, 12.35, 15.4, 18.45, 21.5].map((t, i) => [t, i ? 2 : 0.9]), slim = wide.map(([t], i) => [t, i ? 1.25 : 0.8]);
  field(f, W, CREAM, 0, CW, SOFFIT, 8); storey(W, 0, CW - 1, 8, 11.1, 8.55, 10.45, slim); storey(W, 0, CW - 1, 11.1, 14.2, 11.95, 13.85, slim); storey(W, 0, CW, 14.2, LOW, 15.2, 17.2, wide);
  storey(W, 0, CW, LOW, OLD, 18.6, 20.6, [[11.65, 22.7]], 0.08, panels(W, wide, 18.6, 20.6, 0.08));
  joints(W, 0, CW, [7.3, 11.1, 14.2, LOW]); ledge(f, W, STEEL, 0, CW, OLD, OLD + 0.1, 0.12, -0.12); top(W, 0, CW, OLD + 0.1);

  /* The cut corner: a glass bay over two storeys, and two windows above it. */
  const C = between(CUT[0], CUT[1], [10, -10]), K = C.len; field(f, C, CREAM, 0, K, SOFFIT, 8);
  storey(C, 0, K, 14.2, LOW, 14.9, 17.3, [[K / 2, 2.1]], 0.1); storey(C, 0, K, LOW, OLD, 18.2, 20.6, [[K / 2, 2.1]], 0.1); ledge(f, C, STEEL, 0, K, OLD, OLD + 0.1, 0.12, -0.12); top(C, 0, K, OLD + 0.1);
  for (const [P, a, b, n] of [[W, CW - 1, CW, 1], [C, 0, K, 4], [S, 2, 3, 1]]) {
    const w = (b - a) / n, Q = moved(P, -0.1); for (const i of range(n)) for (const [y0, y1, hex] of [[8, 10.6], [10.6, 11.6, TEAL], [11.6, 14.2]]) field(f, Q, hex ?? glass(0.6), a + i * w, a + (i + 1) * w, y0, y1);
    for (const i of range(n + 1)) ledge(f, Q, STEEL, a + i * w - 0.035, a + i * w + 0.035, 8, 14.2, 0.08); for (const y of [8.03, 10.6, 11.6, 14.16]) ledge(f, Q, STEEL, a, b, y - 0.04, y + 0.04, 0.08); 
  }
  for (const [P, t, s] of [[W, CW - 1, 1], [S, 3, -1]]) f.quad(JOINT, P(t, 8), P(t, 8, -0.12), P(t, 14.2, -0.12), P(t, 14.2), P.u.map((v) => v * s));

  /* The ground floor and the low storey over it, set back behind piers. */
  const low = (P, t) => { const [x, , z] = P(t, 0, 0.3); return ground(x, z); };
  for (const i of [0, 1, 4]) { const j = (i + 1) % 5; f.quad(PIER, ...[ring[i], ring[j], inner[j], inner[i]].map(([x, z]) => [x, SOFFIT, z]), DOWN); }
  const shops = (P, t0, t1, awning, dark = false) => {
    const n = Math.max(1, Math.round((t1 - t0) / 1.6)), w = (t1 - t0) / n, y = Math.max(low(P, t0), low(P, t1)) + 0.04;
    field(f, P, BLACK, t0, t1, foot, y + 0.3); field(f, P, TEAL, t0, t1, 2.95, 3.95, 0.01); field(f, P, WHITE, t0, t1, 3.95, SOFFIT, -0.02);
    for (const i of range(n)) { const a = t0 + i * w + 0.05, b = a + w - 0.1; if (dark) field(f, P, DARK, a, b, y + 0.3, 2.95); else shopGlass(f, P, LIT, a, b, y + 0.35, 2.9); field(f, P, glass(0.5), a, b, 4.05, 6.35); }
    for (const i of range(n + 1)) ledge(f, P, STEEL, t0 + i * w - 0.045, t0 + i * w + 0.045, y + 0.3, SOFFIT, 0.06); ledge(f, P, STEEL, t0, t1, 2.88, 2.98, 0.07); ledge(f, P, STEEL, t0, t1, 6.35, 6.45, 0.06);
    if (awning) { // high enough to walk under
      const Q = moved(P, back), a = t0 + 0.55, b = t1 - 0.55, lift = Math.max(0, y + 2.3 - 2.53), h = [3.75 + lift, 2.75 + lift]; 
      f.quad(CLOTH, Q(a, h[0], -0.4), Q(b, h[0], -0.4), Q(b, h[1], 1.1), Q(a, h[1], 1.1), UP); f.quad(CLOTH, Q(a, h[0] - 0.02, -0.4), Q(b, h[0] - 0.02, -0.4), Q(b, h[1] - 0.02, 1.1), Q(a, h[1] - 0.02, 1.1), DOWN);
      field(f, Q, CLOTH, a, b, h[1] - 0.22, h[1], 1.1); f.quad(CLOTH, Q(a, h[1] - 0.22, 1.09), Q(b, h[1] - 0.22, 1.09), Q(b, h[1], 1.09), Q(a, h[1], 1.09), P.n.map((v) => -v)); for (const [t, s] of [[a, -1], [b, 1]]) for (const k of [1, -1]) f.tri(CLOTH, Q(t, h[0], -0.4), Q(t, h[1], 1.1), Q(t, h[1], -0.4), P.u.map((v) => v * s * k)); }
  };
  const Sb = moved(S, -back), Wb = moved(W, -back), Cb = between(inner[0], inner[1], [10, -10]), pier = (P, t, w = 0.85) => ledge(f, P, PIER, t - w / 2, t + w / 2, foot, SOFFIT, 0, -back);
  shops(Sb, inner[1][0], BAYS[0]); for (const [i, t] of BAYS.slice(0, 10).entries()) if (i !== 4) shops(Sb, t, BAYS[i + 1], i > 4);
  shops(Cb, 0, Cb.len, false); const wt = [0, ...WEST_PIERS]; wt.forEach((t, i) => shops(Wb, t, wt[i + 1] ?? inner[0][1] - D, false));
  for (const t of BAYS.slice(0, 10)) pier(S, t); pier(S, L - 0.46, 0.88); for (const t of WEST_PIERS) pier(W, t); pier(W, 0.46, 0.88);
  { // the entrance: dark glass two storeys high between slim columns
    const [a, b] = [BAYS[4], BAYS[5]], n = 6, w = (b - a) / n, y = low(Sb, 34.8) + 0.04; field(f, Sb, BLACK, a, b, foot, y);
    for (const i of range(n)) for (const [y0, y1] of [[y, 2.7], [2.7, 4.6], [4.6, SOFFIT]]) field(f, Sb, i > 1 && i < 4 && y0 === y ? LIT : glass(0.6), a + i * w, a + (i + 1) * w, y0, y1);
    for (const i of range(n + 1)) ledge(f, Sb, DARK, a + i * w - 0.04, a + i * w + 0.04, y, SOFFIT, 0.07); for (const v of [2.7, 4.6]) ledge(f, Sb, DARK, a, b, v - 0.05, v + 0.05, 0.07);
    for (const t of [33.35, 36.25]) p.limb([t, foot, -0.4], [t, SOFFIT, -0.4], 0.24, 0.24, PIER, 10);
  }

  /* East and north walls, by the same rule. */
  const E = board([L, 0], [0, -1], [1, 0]), eastern = range(9).map((i) => [2 + i * 3.15, 1.25]), NW = board([WEST, D], [-1, 0], [0, -1]), NE = board([L, D], [-1, 0], [0, -1]);
  for (const [P, len, wins, roof] of [[E, -D, eastern, LOW], [NW, WEST, [[2, 1.25], [5.85, 1.25], [9.7, 1.25]], OLD], [NE, L - EAST, [[2, 1.25], [5.85, 1.25], [9.7, 1.25]], LOW]]) {
    field(f, P, BLACK, 0, len, foot, 0.6, 0.01); storey(P, 0, len, foot, 4.4, 1.6, 3.4, wins); storey(P, 0, len, 4.4, 8, 5, 6.7, wins); storey(P, 0, len, 8, 11.1, 8.55, 10.45, wins); storey(P, 0, len, 11.1, 14.2, 11.95, 13.85, wins); storey(P, 0, len, 14.2, LOW, 15.2, 17.2, wins);
    if (roof === OLD) storey(P, 0, len, LOW, OLD, 18.6, 20.6, wins); joints(P, 0, len, [4.4, 8, 11.1, 14.2, LOW]); ledge(f, P, STEEL, 0, len, roof, roof + 0.1, 0.12, -0.12); top(P, 0, len, roof + 0.1);
  }
  const YW = board([WEST, D], [0, 1], [1, 0]), YE = board([EAST, BAR], [0, -1], [-1, 0]), YB = board([L, BAR], [-1, 0], [0, -1]);
  for (const [P, a, b] of [[YW, 0, BAR - D], [YE, 0, BAR - D]]) { field(f, P, CREAM, a, b, foot, OLD); top(P, a, b, OLD); } for (const [a, b] of [[L - EAST, L - 43.2], [L - 26.2, L - WEST]]) { field(f, YB, CREAM, a, b, 17, OLD); top(YB, a, b, OLD); }

  /* The round part between two glazed courts. */
  const all = [...NECK, ...DRUM, ...NECK2], mid = [34.7, -24], cap = (z) => (z > NECK[1][1] ? 24.42 : 24.42 - ((NECK[1][1] - z) / (NECK[1][1] - DRUM[0][1])) * 1.45), capAt = (z) => Math.max(22.97, cap(z));
  for (const i of range(all.length - 1)) {
    const a = all[i], b = all[i + 1], P = between(a, b, mid), round = i > 1 && i < all.length - 3, y0 = round ? foot : 16; field(f, P, CREAM, 0, P.len, y0, 22.9); if (!round) f.quad(CREAM, P(0, 22.9), P(P.len, 22.9), P(P.len, capAt(b[1])), P(0, capAt(a[1])), P.n);
    for (const y of round ? [8.6, 12, 15.3, 18.7] : [18.7]) { field(f, P, glass(0.5), 0.12, P.len - 0.12, y, y + 1.9, 0.02); field(f, P, STEEL, P.len / 2 - 0.03, P.len / 2 + 0.03, y, y + 1.9, 0.03); }
    ledge(f, P, WHITE, 0, P.len, capAt(Math.max(a[1], b[1])) - 0.35, capAt(Math.max(a[1], b[1])) + 0.12, 0.1, -0.35);
    f.tri(ROOF, [a[0], capAt(a[1]), a[1]], [b[0], capAt(b[1]), b[1]], [mid[0], capAt(mid[1]), mid[1]], UP);
  }
  f.tri(ROOF, [NECK[0][0], capAt(BAR), BAR], [NECK2[1][0], capAt(BAR), BAR], [mid[0], capAt(mid[1]), mid[1]], UP);
  { // the sunk terrace behind its rim, and the white hood before it
    const c = [mid[0], capAt(mid[1]) + 0.05, mid[1]], q = ([x, z], k) => [x, capAt(z) + 0.05, z].map((v, n) => c[n] + (v - c[n]) * k), arc = DRUM.slice(1, -1);
    arc.slice(1).forEach((b, i) => f.quad(DECK, q(arc[i], 0.55), q(b, 0.55), q(b, 0.93), q(arc[i], 0.93), UP));
    p.box(4, 0.7, 2.2, WHITE, 34.7, capAt(-25) + 0.3, -25);
  }
  for (const [wing, neck, corner, drum, heights] of [[[WEST, BAR], NECK, [WEST, -27.4], DRUM[0], [20.95, 19.2, 19.1, 16.85, 20.6]], [[EAST, BAR], [...NECK2].reverse(), [EAST, -27.4], DRUM.at(-1), [20.95, 20.95, 20.95, 16.6, 20.95]]]) {
    const q = [wing, ...neck, drum, corner].map(([x, z], i) => [x, heights[i], z]), at = (k, a, b) => a.map((v, i) => v + (b[i] - v) * k); f.tri(COURT, q[0], q[1], q[2], UP); f.tri(COURT, q[0], q[2], q[4], UP); f.tri(COURT, q[2], q[3], q[4], UP);
    for (const k of range(9)) { const a = at(k / 8, q[0], q[4]); p.limb(a, k < 5 ? at(k / 4, q[1], q[2]) : at((k - 4) / 4, q[2], q[3]), 0.05, 0.05, WHITE, 4); }
    const P = between(corner, drum, [34.7, -10]), n = 6, edge = (t) => heights[4] + ((heights[3] - heights[4]) * t) / P.len;
    for (const i of range(n)) { const a = (P.len * i) / n, b = (P.len * (i + 1)) / n; f.quad(SKY, P(a, foot), P(b, foot), P(b, edge(b)), P(a, edge(a)), P.n); }
    for (const i of range(n + 1)) { const t = (P.len * i) / n; ledge(f, P, STEEL, t - 0.04, t + 0.04, foot, edge(t), 0.08); } for (let y = 3; y < 17; y += 2.8) field(f, P, STEEL, 0, P.len, y, y + 0.1, 0.06);
  }

  /* The half-ring of glass at its foot. */
  const hall = (i) => { const a = HALL[i], b = HALL[i + 1], P = between(a, b, mid), c = DRUM[i], d = DRUM[i + 1]; f.quad(COURT, [a[0], 7.33, a[1]], [b[0], 7.33, b[1]], [d[0], 7.57, d[1]], [c[0], 7.57, c[1]], UP); field(f, P, SKY, 0, P.len, foot, 7.2); ledge(f, P, STEEL, 0, P.len, 7.1, 7.36, 0.08); field(f, P, BLACK, 0, P.len, foot, 0.4, 0.05);
    for (const k of [0, 0.5]) ledge(f, P, STEEL, P.len * k - 0.04, P.len * k + 0.04, foot, 7.2, 0.08); for (const y of [2.6, 4.9]) field(f, P, STEEL, 0, P.len, y, y + 0.08, 0.06); p.limb([a[0], 7.36, a[1]], [c[0], 7.6, c[1]], 0.06, 0.06, WHITE, 4); };
  for (const i of range(HALL.length - 1)) hall(i);
  for (const [a, b] of [[HALL[0], DRUM[0]], [HALL.at(-1), DRUM.at(-1)]]) { const P = between(a, b, mid); field(f, P, SKY, 0, P.len, foot, 7.4); for (const k of range(4)) ledge(f, P, STEEL, (P.len * k) / 3 - 0.04, (P.len * k) / 3 + 0.04, foot, 7.4, 0.08); }

  /* The roof over the glass storey: grey, a pale blue rim, fields of solar cells. */
  const patch = (hex, x0, x1, z0, z1, d = 0) => f.quad(hex, [x0, roofAt(x0, z1) + d, z1], [x1, roofAt(x1, z1) + d, z1], [x1, roofAt(x1, z0) + d, z0], [x0, roofAt(x0, z0) + d, z0], UP);
  patch(ROOF, 0, L, BAR, 0); patch(ROOF, 0, WEST, D, BAR); patch(ROOF, EAST, L, D, BAR);
  for (const [x0, x1, z0, z1] of [[0, 0.9, BAR, 0], [0, 0.9, D, BAR], [L - 0.9, L, BAR, 0], [L - 0.9, L, D, BAR], [WEST - 0.8, WEST, D, BAR], [EAST, EAST + 0.8, D, BAR], [0.9, WEST - 0.8, D, D + 0.9], [EAST + 0.8, L - 0.9, D, D + 0.9]]) patch(RIM, x0, x1, z0, z1, 0.02);
  patch(WHITE, 0, L, -0.5, 0, 0.04); patch(WHITE, WEST, 26.2, BAR, BAR + 0.45, 0.04); patch(WHITE, 43.2, EAST, BAR, BAR + 0.45, 0.04);
  const edge = (a, b, n) => { const P = between(a, b, n), y = [roofAt(...a), roofAt(...b)]; f.quad(RIM, P(0, UPPER), P(P.len, UPPER), P(P.len, y[1]), P(0, y[0]), P.n); };
  for (const [a, b, n] of [[[0, 0], [L, 0], mid], [[0, BAR], [0, 0], mid], [[0, D], [0, BAR], mid], [[L, 0], [L, BAR], mid], [[L, BAR], [L, D], mid], [[0, D], [WEST, D], mid], [[EAST, D], [L, D], mid], [[WEST, D], [WEST, BAR], [0, -20]], [[EAST, D], [EAST, BAR], [L, -20]], [[WEST, BAR], [26.2, BAR], [20, 0]], [[43.2, BAR], [EAST, BAR], [50, 0]]]) edge(a, b, n);
  f.tri(RIM, [0, UPPER, 0], [CUT[1][0], UPPER, 0], [0, UPPER, CUT[0][1]], DOWN);
  const flip = 70.2, cells = [[1.5, 4.8, -25.8, BAR - 0.1], [1.5, 4.8, BAR + 0.1, -5.2], [6.7, 9.9, -27.2, -18.4], [6.8, 12.5, -13.8, -12], [6.8, 9.9, -12, -8.4], [10.3, 15.3, -9.4, -7], [15.3, 22, -13.8, -7], [17, 27.5, -16.4, -13.9], [22, 30.6, -9.4, -7], [31.4, 32.8, -15.1, -7], [6.8, 34.7, -5.6, -1.7]];
  for (const [a, b, z0, z1] of cells.flatMap((c) => [c, [flip - c[1], flip - c[0], c[2], c[3]]])) {
    patch(CELL, a, b, z0, z1, 0.14); f.quad(DARK, [a, roofAt(a, z1), z1], [b, roofAt(b, z1), z1], [b, roofAt(b, z1) + 0.14, z1], [a, roofAt(a, z1) + 0.14, z1], [0, 0, 1]); f.quad(DARK, [a, roofAt(a, z0), z0], [b, roofAt(b, z0), z0], [b, roofAt(b, z0) + 0.14, z0], [a, roofAt(a, z0) + 0.14, z0], [0, 0, -1]);
    for (const x of [a, b]) f.quad(DARK, [x, roofAt(x, z0), z0], [x, roofAt(x, z1), z1], [x, roofAt(x, z1) + 0.14, z1], [x, roofAt(x, z0) + 0.14, z0], [x === a ? -1 : 1, 0, 0]);
    const nx = Math.round((b - a) / 1.13), nz = Math.max(1, Math.round((z1 - z0) / 1.75)); for (let i = 1; i < nx; i++) { const x = a + ((b - a) * i) / nx; patch(GRID, x - 0.025, x + 0.025, z0, z1, 0.15); } for (let i = 1; i < nz; i++) { const z = z0 + ((z1 - z0) * i) / nz; patch(GRID, a, b, z - 0.025, z + 0.025, 0.152); }
  }
  for (const x of [9, 61.2, 35]) p.box(1.3, 0.6, 1.4, WHITE, x, roofAt(x, -15.8) + 0.3, -15.8); for (const x of [25.8, 44.4]) p.box(5.5, 0.35, 0.5, DARK, x, roofAt(x, -11.5) + 0.17, -11.5);
}

export default [{ name: 'Office house at Polhemsplatsen', at: [700, -60], origin: ORIGIN, heading: HEADING, sea: SEA, door: [34.8, 1], open: true, fences: PIERS, roofs: [{ ring: [...CUT, [L, 0], [L, -back], inner[1], inner[0], [back, D], [0, D]], under: SOFFIT, top: 23.7 }], solids: [[inner[0], inner[1], [L, -back], [L, D], [EAST, D], [EAST, -27.4], DRUM.at(-1), ...[...HALL].reverse(), DRUM[0], [WEST, -27.4], [WEST, D], [back, D]]], build }];
