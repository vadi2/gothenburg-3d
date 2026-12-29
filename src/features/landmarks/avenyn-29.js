// Kungsportsavenyn 29 and 31 to 35. No. 29 is cream-pink plaster with five even rows of nine windows in green frames over two floors of
// grey-green marble, as a photograph of 2011 shows it. Nos 31 to 35 are a long block of coarse pale concrete with narrow windows between wide ones in
// dark brown frames, three stacks of bays in the southern half and a steep edge of pale green copper above; its photograph is known only from the
// description in docs/reference/kungsportsavenyn.md, so the order of its windows is a guess. Steps, eaves and roofs after the city's base map and its
// aerial photo of 2025; the yard sides are drawn plainly, unseen. Local frame: +x along the avenue towards the south, z = 0 its building line,
// +z into the block. Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { kerb, rail, shift } from './avenyn-parts.js';
import { along, field, ledge, range, UP } from './boards.js';
import { edges, lid, rect } from './facade.js';
import { counter } from './haga-dragonen.js';

const CREAM = paint('#dccbbd', 'ochre'), MARBLE = paint('#878d86', 'granite'), GREEN = paint('#4d7466', 0), CLOTH = paint('#1f5a48', 0), COPPER = paint('#a9cbbf', 'roofing'), CONCRETE = paint('#b3b2ac', 'granite'), SMOOTH = paint('#c4c3bd', 0);
const BROWN = paint('#3d3029', 0), BAND = paint('#36606c', 0), GLASS = paint('#4d5c62', 'paneLit'), OAK = paint('#4f3b2e', 'wood'), WHITE = paint('#d5d4d0', 'ochre'), FELT = paint('#9a9c9e', 'roofing'), SLATE = paint('#54575c', 'roofing'), IRON = paint('#3b4a45', 0);

const SEA = 9.7, Y = (s) => s - SEA, A = 17.2, B = 67.6, D = 15.4; // end of no. 29, end of no. 35, depth
const FRONT = { a: [0, 0], b: [B, 0], n: [0, -1], len: B };
/** Shops: from, to, panes, which of them is the door, ground there. */
const SHOPS = [[0.7, 8.4, 4, 2, 9.71], [8.9, 16.6, 4, 1, 9.71], ...range(5).map((i) => [18 + 9.95 * i, 27 + 9.95 * i, 4, i % 2 ? 1 : 2, 9.72 + 0.07 * i])];
const middles = ([t0, t1, n]) => range(n).map((i) => t0 + ((t1 - t0) * (i + 0.5)) / n);
const BAYS = [43.6, 49.8, 56]; // middles of the three stacks

function build(p, f, drop) {
  const foot = -drop, AV = along(FRONT);
  const win = (P, t, s, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s), w, h, { frame: BROWN, bar: BROWN, fw: 0.07, out: 0.03, bars: [1, 0], thick: 0.035, ...o }); };
  const course = (P, hex, t0, t1, s0, s1, d, d0 = 0) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d, d0);
  const skin = (P, hex, t0, t1, s0, s1, d = 0) => field(f, P, hex, t0, t1, s0 === null ? foot : Y(s0), Y(s1), d);
  const back = along({ a: [0, D], b: [B, D], n: [0, 1], len: B });

  SHOPS.forEach((shop, k) => {
    const [t0, t1, n, door, g] = shop, w = (t1 - t0) / n;
    middles(shop).forEach((t, i) => (i === door ? win(AV, t, g + 0.02, 1.4, 2.6, { glass: OAK, door: true, panes: true, fw: 0.1 }) : win(AV, t, g + 0.4, w - 0.3, 2.25, { glass: GLASS, fw: 0.06, bars: [0, 0] })));
    if (k > 1) course(AV, BAND, t0 - 0.45, t1 + 0.45, 12.65, 13.4, 0.18); else course(AV, CLOTH, t0 - 0.1, t1 + 0.1, 12.6, 12.95, 0.16);
  });

  // No. 29.
  {
    const E = 31.85, at = range(9).map((i) => 1.13 + 1.868 * i);
    skin(AV, MARBLE, 0, A, null, 16.7); skin(AV, CREAM, 0, A, 16.7, E); course(AV, MARBLE, 0, A, 16.55, 16.75, 0.12); course(AV, COPPER, -0.05, A, E, E + 0.3, 0.3); kerb(f, AV, COPPER, 0, A, Y(E + 0.1), Y(E + 0.3));
    for (const s of [19.95, 22.85, 25.75, 28.65]) for (const t of at) win(AV, t, s, 1.15, 1.6, { frame: GREEN, bar: GREEN, sill: 0.1 });
    for (const t of at) win(AV, t, 16.95, 1.1, 2.2, { frame: GREEN, bar: GREEN }); rail(p, AV, 0.3, A - 0.3, Y(16.75), 0.4, GREEN); course(AV, MARBLE, 0.2, A - 0.2, 16.6, 16.75, 0.5);
    for (const i of range(6)) { const t = 1.6 + 2.8 * i; win(AV, t, 13.8, 2.1, 1.7, { bars: [2, 0] }); const a = t - 1.2, b = t + 1.2; f.quad(CLOTH, AV(a, Y(15.95), 0.03), AV(b, Y(15.95), 0.03), AV(b, Y(15.35), 0.75), AV(a, Y(15.35), 0.75), [0, 1, -1]); field(f, AV, CLOTH, a, b, Y(15.1), Y(15.35), 0.75); }
    // The storey set back behind a terrace, grey flat roof.
    const q = rect(0, A, 2.6, D); for (const e of edges(q)) { const P = along(e); if (e.n[1] < 0.9) skin(P, CREAM, 0, e.len, e.n[0] ? 31.4 : E, 34.6); course(P, COPPER, 0, e.len, 34.6, 34.8, 0.25); if (e.n[1] < -0.9) for (const t of range(6)) win(P, 1.6 + 2.8 * t, E + 0.35, 2, 1.9, { frame: GREEN, bar: GREEN }); }
    lid(f, q, [8, 9], Y(34.8), FELT); f.quad(FELT, [0, Y(E + 0.1), 0], [A, Y(E + 0.1), 0], [A, Y(E + 0.1), 2.6], [0, Y(E + 0.1), 2.6], UP); rail(p, AV, 0.2, A - 0.2, Y(E + 0.3), -0.25, IRON); p.box(2.2, 1.6, 2, FELT, 11, Y(35.4), 10);
    const N = along({ a: [0, 0], b: [0, D], n: [-1, 0], len: D }); skin(N, CREAM, 0, D, 28, E); field(f, N, CREAM, 0, D, Y(30.5), Y(32), 0);
    skin(back, WHITE, 0, A, null, 34.6); for (const t of range(5)) for (const s of [11, 14, 17, 20, 22.9, 25.8, 28.7, 32]) win(back, 1.8 + 3.4 * t, s, 1.5, 1.5);
  }

  // Nos 31 to 35: six floors, wide windows by turns with pairs of narrow ones; bays stand out over the shops.
  {
    const E = 32, floors = range(6).map((i) => 14.35 + 2.96 * i), inBay = (t) => BAYS.some((m) => Math.abs(t - m) < 2.75);
    skin(AV, SMOOTH, A, B, null, 13.4); skin(AV, CONCRETE, A, B, 13.4, E); for (const s of floors) course(AV, SMOOTH, A, B, s - 0.62, s - 0.5, 0.05);
    for (let t = A + 1.4, k = 0; t < B - 0.7; t += k % 3 === 0 ? 1.9 : 1.55, k++) { if (inBay(t)) continue; for (const s of floors) win(AV, t, s, k % 3 === 0 ? 1.7 : 0.6, 1.75, { bars: [k % 3 === 0 ? 1 : 0, 0] }); }
    for (const m of BAYS) {
      const q = [[m - 2, 0], [m - 1.75, -0.95], [m + 1.75, -0.95], [m + 2, 0]];
      edges(q).slice(0, 3).forEach((e, i) => { const P = along(e); skin(P, CONCRETE, 0, e.len, 13.7, E); course(P, COPPER, 0, e.len, E, E + 0.2, 0.12); for (const s of floors) { if (i === 1) { win(P, 1.75, s, 2.7, 1.75, { bars: [2, 0] }); course(P, SMOOTH, 0, e.len, s - 0.62, s - 0.5, 0.05); } } });
      f.quad(SMOOTH, ...q.map(([x, z]) => [x, Y(13.7), z]), [0, -1, 0]); f.quad(COPPER, ...q.map(([x, z]) => [x, Y(E + 0.2), z]), UP);
    }
    // Copper: a steep slope with roof windows; in the northern half with a railing in front.
    const y0 = Y(E), y1 = Y(35), P = shift(AV, -0.15); f.quad(COPPER, AV(A, y0, 0.25), AV(B, y0, 0.25), AV(B, y1, -1.7), AV(A, y1, -1.7), [0, 1, -1]); course(AV, COPPER, A, B, E - 0.2, E, 0.25);
    for (const t of [...range(6).map((i) => 19.6 + 4 * i), 46.7, 52.9, 59.3, 62.2, 65]) { course(AV, COPPER, t - 1.15, t + 1.15, E + 0.3, E + 2.85, -0.15, -1.75); win(P, t, E + 0.95, 1.8, 1.6, { fw: 0.1, out: 0.04, bars: [1, 0] }); if (t < 41) rail(p, AV, t - 1.1, t + 1.1, Y(E + 0.1), 0.2, IRON); }
    f.quad(SLATE, [A, y1, 1.7], [B, y1, 1.7], [B, Y(35.6), 8], [A, Y(35.6), 8], UP); f.quad(SLATE, [A, y1, D], [B, y1, D], [B, Y(35.6), 8], [A, Y(35.6), 8], UP); p.box(30, 1.1, 2.6, FELT, 44, Y(35.9), 8.2);
    skin(back, WHITE, A, B, null, 35); for (const t of range(14)) for (const s of [11, ...floors]) win(back, A + 2 + 3.6 * t, s, 1.7, 1.5);
    const S = along({ a: [B, 0], b: [B, D], n: [1, 0], len: D }); skin(S, CONCRETE, 0, D, null, E); for (const [x, n] of [[A, -1], [B, 1]]) { f.quad(CONCRETE, [x, y0, 0], [x, y0, D], [x, y1, D], [x, y1, 1.7], [n, 0, 0]); f.tri(CONCRETE, [x, y1, 1.7], [x, y1, D], [x, Y(35.6), 8], [n, 0, 0]); }
  }
}

export default [{ name: 'Kungsportsavenyn 29-35', at: [549, 881], also: [[541, 887], [568, 907], [561, 911]], origin: [544.8, 871.2], heading: 307.4, sea: SEA - 0.15, build,
  shops: SHOPS.map((s) => { const m = middles(s); return counter(FRONT, m.filter((_, i) => i !== s[3]), m[s[3]], Y(s[4] + 2.65), Y(Math.max(13.7, s[4] + 3.85)), false, { y: Y(s[4] > 0 && s[0] > 17 ? 13.03 : 12.78), out: 0.21 }); }) }];
