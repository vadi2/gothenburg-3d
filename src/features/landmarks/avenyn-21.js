// Kungsportsavenyn 21, 23 and 25, three houses of the post-war avenue between Valandhuset and Kristinelundsgatan. No. 21 is an office behind
// thin ribs of white-grey concrete with blue-grey panels, no. 23 a pale concrete frame in steps: four bays that stand forward with panels of
// red-brown stone, between them bays set back with thin fins and balconies of raw concrete; no. 25 is smooth white plaster with stacks of
// white balconies and a roof terrace. Fronts after a photograph of 2011 (docs/reference/kungsportsavenyn.md; of no. 25 only its northern end is in
// it, the rest follows the description there), steps, eaves and roofs after the city's base map and its aerial photo of 2025. The yard sides are
// drawn plainly, unseen. Local frame: +x along the avenue towards the south, z = 0 its building line, +z into the block.
// Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { balcony, kerb, rail, shift, wallOf as edge } from './avenyn-parts.js';
import { along, field, ledge, range, UP, DOWN } from './boards.js';
import { edges, lid, rect } from './facade.js';
import { counter } from './haga-dragonen.js';

const RIB = paint('#c9cbc8', 0), CONCRETE = paint('#bdbcb7', 'ochre'), RAW = paint('#96958f', 'granite'), PANEL = paint('#5f7186', 0), BROWN = paint('#7a6558', 'granite'), RUSSET = paint('#6c4b45', 'granite'), WHITE = paint('#d9d9d8', 'ochre'), TRIM = paint('#dededc', 0);
const STONE = paint('#8b8074', 'granite'), DARK = paint('#2f302f', 0), GLASS = paint('#4d5c62', 'paneLit'), PANE = paint('#5a6a72', 'pane'), OAK = paint('#4f3b2e', 'wood'), COPPER = paint('#8fc3ab', 'roofing'), FELT = paint('#5d6066', 'roofing'), DUSK = paint('#7a6d70', 'roofing'), BUSH = paint('#4d6236', 0), RED = paint('#a03c32', 0), PIPE = paint('#6d6f6e', 0);

const SEA = 9, Y = (s) => s - SEA;
const A = 22.4, B = 41.6, C = 76.2; // where no. 21 ends, no. 23 ends, the corner of Kristinelundsgatan
const SHOP = 12.7, E21 = 28.1, E23 = 30, E25 = 30; // top of the shop floor, eaves
const FRONT = { a: [0, 0], b: [C, 0], n: [0, -1], len: C };
/** Shops: from, to, panes, which of them is the door, ground there. */
const SHOPS = [[0.6, 10.8, 4, 1, 8.75], [11.4, 21.9, 4, 2, 8.9], [23, 31.4, 4, 2, 9.05], [32, 41, 4, 1, 9.15], [42.4, 52, 4, 2, 9.25], [53, 63, 4, 1, 9.4], [64, 75.4, 5, 3, 9.55]];
const middles = ([t0, t1, n]) => range(n).map((i) => t0 + ((t1 - t0) * (i + 0.5)) / n);

function build(p, f, drop) {
  const foot = -drop, AV = along(FRONT);
  const win = (P, t, s, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s), w, h, { frame: TRIM, bar: TRIM, fw: 0.07, out: 0.03, bars: [1, 0], thick: 0.035, ...o }); };
  const course = (P, hex, t0, t1, s0, s1, d, d0 = 0) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d, d0);
  const skin = (P, hex, t0, t1, s0, s1, d = 0) => field(f, P, hex, t0, t1, s0 === null ? foot : Y(s0), Y(s1), d);
  const wallOf = (a, b, n) => along(edge(a, b, n));

  // Shop floor: glass over a dark foot under one dark band.
  skin(AV, DARK, 0, A, null, SHOP); skin(AV, CONCRETE, A, B, null, SHOP); skin(AV, STONE, B, C, null, 16.1);
  SHOPS.forEach((shop) => {
    const [t0, t1, n, door, g] = shop, w = (t1 - t0) / n;
    middles(shop).forEach((t, i) => (i === door ? win(AV, t, g + 0.02, 1.5, 2.65, { glass: OAK, door: true, panes: true, fw: 0.1, frame: PIPE }) : win(AV, t, g + 0.4, w - 0.35, 2.3, { glass: GLASS, frame: PIPE, fw: 0.06, bars: [0, 0] })));
    course(AV, DARK, t0 - 0.2, t1 + 0.2, g + 2.82, SHOP - 0.12, 0.14);
  });

  // No. 21: six floors of narrow windows and panels between the ribs, a flat white-grey edge, a copper rail and a red funnel on the roof.
  {
    const n = 20, w = A / n, h = (E21 - 0.95 - 13) / 5;
    skin(AV, RIB, 0, A, SHOP, 13); skin(AV, PANE, 0, A, 13, E21 - 0.95, -0.12); skin(AV, RIB, 0, A, E21 - 0.95, E21); course(AV, RIB, 0, A, E21 - 0.95, E21 - 0.8, 0.2, -0.12); course(AV, RIB, 0, A, 12.8, 13, 0.2, -0.12);
    range(n + 1).forEach((i) => { const t = Math.min(A - 0.13, Math.max(0.13, w * i)); course(AV, RIB, t - 0.13, t + 0.13, 13, E21 - 0.95, 0.26, -0.12); });
    range(5).forEach((k) => { if (k) course(AV, PANEL, 0, A, 13 + h * k - 0.45, 13 + h * k + 0.45, 0, -0.12); course(AV, DARK, 0, A, 13 + h * k + (k ? 1.1 : 0.7), 13 + h * k + (k ? 1.17 : 0.77), -0.05, -0.12); });
    course(AV, COPPER, 0, A, E21, E21 + 0.12, 0.12); kerb(f, AV, COPPER, 0, A, Y(E21), Y(E21 + 0.12)); rail(p, AV, 0.2, A - 0.2, Y(E21 + 0.1), -0.5, PIPE);
    const back = wallOf([0, 14.9], [A, 14.9], [0, 1]); skin(back, WHITE, 0, A, null, E21); for (const t of range(8).map((i) => 1.6 + 2.75 * i)) for (const s of [13.8, 16.9, 19.9, 22.9, 25.6]) win(back, t, s, 1.5, 1.5);
    skin(wallOf([0, 0], [0, 14.9], [-1, 0]), RIB, 0, 14.9, 25, E21); lid(f, rect(0, A, 0, 14.9), [A / 2, 7], Y(E21), FELT);
    p.box(14, 2.6, 6.4, FELT, 11, Y(E21) + 1.3, 9.5); p.cyl(0.95, 0.6, 1.4, 12, RED, 16.2, Y(E21) + 3.6, 7.6); p.cyl(0.6, 0.6, 0.6, 12, RED, 16.2, Y(E21) + 2.8, 7.6);
  }

  // No. 23: forward bays (F) by turns with the recessed ones (R), from the south F R F R F R F.
  {
    const f0 = 2.95, r0 = (B - A - 4 * f0) / 3, up = 0.75, floor = 2.86, base = SHOP + 0.15;
    course(AV, CONCRETE, A, B, SHOP - 0.12, base, up + 0.1);
    range(7).forEach((i) => {
      const forward = i % 2 === 0, t0 = A + Math.ceil(i / 2) * f0 + Math.floor(i / 2) * r0, w = forward ? f0 : r0, t1 = t0 + w;
      if (forward) {
        // The frame: two uprights and the beams at every second floor; brown panels on one side, a small balcony door on the other.
        for (const [a, b] of [[t0, t0 + 0.3], [t1 - 0.3, t1]]) course(AV, CONCRETE, a, b, base, E23, up); course(AV, CONCRETE, t0, t1, E23 - 0.35, E23, up); course(AV, COPPER, t0 - 0.05, t1 + 0.05, E23, E23 + 0.14, up + 0.1);
        skin(AV, CONCRETE, t0, t1, base, E23, up - 0.22);
        range(6).forEach((k) => {
          const s = base + floor * k, wide = k % 3 === 1, door = (i / 2 + k) % 2 ? t1 - 0.78 : t0 + 0.78, pan = (i / 2 + k) % 2 ? [t0 + 0.32, t1 - 1.28] : [t0 + 1.28, t1 - 0.32], Q = shift(AV, up - 0.22);
          course(AV, CONCRETE, t0 + 0.3, t1 - 0.3, s - 0.02, s + 0.3, up - 0.04, up - 0.22);
          if (wide) { win(Q, (t0 + t1) / 2, s + 0.75, f0 - 0.75, 1.65, { frame: DARK, bar: DARK, bars: [2, 0] }); return; }
          course(AV, k % 2 ? BROWN : RUSSET, pan[0], pan[1], s + 0.3, s + floor - 0.42, up - 0.14, up - 0.22); field(f, AV, PANE, t0 + 0.32, t1 - 0.32, Y(s + floor - 0.36), Y(s + floor - 0.08), up - 0.2);
          win(Q, door, s + 0.42, 0.72, 1.95, { frame: DARK, bar: DARK, bars: [0, 0] }); for (const j of range(7)) course(AV, TRIM, door - 0.42 + 0.14 * j - 0.03, door - 0.42 + 0.14 * j + 0.03, s + 0.35, s + 1.3, up + 0.02, up - 0.02);
          for (const h of [0.35, 1.27]) course(AV, TRIM, door - 0.46, door + 0.46, s + h, s + h + 0.05, up + 0.03, up - 0.02);
        });
      } else {
        skin(AV, PANE, t0, t1, base, E23 - 0.8, 0); skin(AV, CONCRETE, t0, t1, E23 - 0.8, E23 - 0.35); course(AV, COPPER, t0, t1, E23 - 0.35, E23 - 0.22, 0.1);
        range(6).forEach((k) => { // windows behind fins, every third floor a balcony with a wall of raw concrete
          const s = base + floor * k, bal = k % 3 === 1; course(AV, CONCRETE, t0, t1, s - 0.02, s + 0.34, 0.24);
          if (bal) { course(AV, RAW, t0 - 0.3, t1 + 0.55, s + 0.05, s + 1.1, up + 0.55, up + 0.4); course(AV, RAW, t0 - 0.3, t0 - 0.16, s + 0.05, s + 1.1, up + 0.45); course(AV, RAW, t1 + 0.41, t1 + 0.55, s + 0.05, s + 1.1, up + 0.45); course(AV, RAW, t0 - 0.3, t1 + 0.55, s - 0.06, s + 0.1, up + 0.45); course(AV, DARK, t0 + 1.4, t0 + 1.48, s + 0.3, s + floor - 0.02, 0.06); } else range(6).forEach((j) => { const t = t0 + 0.12 + ((w - 0.24) * j) / 5; course(AV, CONCRETE, t - 0.05, t + 0.05, s + 0.3, s + floor, 0.3); });
        });
      }
    });
    const top = Y(E23 - 0.25); f.quad(FELT, [A, top, -0.6], [B, top, -0.6], [B, top, 11], [A, top, 11], UP); f.quad(FELT, [A, top, -0.6], [B, top, -0.6], [B, top, 0], [A, top, 0], DOWN); rail(p, AV, A + 0.2, B - 0.2, Y(E23 - 0.2), -0.5, COPPER);
    f.quad(CONCRETE, [A, Y(E21 - 0.3), 0], [A, Y(E21 - 0.3), 3.4], [A, top, 3.4], [A, top, 0], [-1, 0, 0]);
    // Storey set back under pale green copper, its yard side.
    for (const [a, b, n] of [[[A, 3.4], [B + 3, 3.4], [0, -1]], [[A, 3.4], [A, 14.9], [-1, 0]]]) { const P = wallOf(a, b, n), l = Math.hypot(b[0] - a[0], b[1] - a[1]); skin(P, WHITE, 0, l, n[1] ? E23 - 1 : E21 - 0.3, 33); if (n[1]) for (const t of range(6).map((i) => 1.8 + 3.7 * i)) win(P, t, E23 + 0.4, 2.4, 1.9, { frame: DARK, bar: DARK }); }
    const e = 0.35; f.quad(COPPER, [A - e, Y(33), 3.4 - e], [B + 3, Y(33), 3.4 - e], [B + 3, Y(34.4), 9.2], [A - e, Y(34.4), 9.2], UP); f.quad(COPPER, [A - e, Y(33), 14.9 + e], [B + 3, Y(33), 14.9 + e], [B + 3, Y(34.4), 9.2], [A - e, Y(34.4), 9.2], UP);
    f.tri(WHITE, [A - 0.02, Y(33), 3.4], [A - 0.02, Y(33), 14.9], [A - 0.02, Y(34.35), 9.2], [-1, 0, 0]); f.tri(WHITE, [B + 3, Y(33), 3.4], [B + 3, Y(33), 14.9], [B + 3, Y(34.35), 9.2], [1, 0, 0]);
  }

  // No. 25: white plaster, five floors over a low one of grey-brown stone; the wing on Kristinelundsgatan runs to Teatergatan.
  const KR = wallOf([C, 0], [76.6, 36.9], [1, 0]), CUT = wallOf([76.6, 36.9], [74.3, 39.3], [0.72, 0.69]), TE = wallOf([74.3, 39.3], [62.7, 39.4], [0, 1]), K = 36.9;
  {
    const floors = [16.75, 19.5, 22.2, 24.9, 27.5], big = { bars: [2, 0] };
    for (const [P, l] of [[AV, 0], [KR, K], [CUT, 3.33], [TE, 11.6]]) { const [a, b] = l ? [0, l] : [B, C]; if (l) skin(P, STONE, a, b, null, 16.1); skin(P, WHITE, a, b, 16.1, E25); course(P, STONE, a, b, 16, 16.2, 0.08); course(P, COPPER, a - 0.05, b + 0.05, E25, E25 + 0.12, 0.14); kerb(f, P, COPPER, a, b, Y(E25 - 0.02), Y(E25 + 0.12)); }
    for (const t of [43.6, 56.4, 60, 64, 68.4]) for (const s of floors) win(AV, t, s, 2, 1.55);
    for (const s of floors) { win(AV, 47.6, s, 1.6, 1.55); win(AV, 50.2, s - 0.6, 1, 2.15, { bars: [0, 0] }); balcony(f, AV, 49.6, Y(s - 0.72), 4.4, 1.35, WHITE, TRIM); win(AV, C - 1.5, s, 2.6, 1.55, { ...big, fw: 0.06 }); win(KR, 1.5, s, 2.6, 1.55, { ...big, fw: 0.06 }); win(AV, 71.6, s - 0.6, 1, 2.15, { bars: [0, 0] }); }
    for (const t of [9.5, 13.3, 20.2, 24, 31.2, 34.6]) for (const s of floors) win(KR, t, s, 2, 1.55);
    for (const s of floors) { for (const t of [5.8, 16.6, 27.6]) { win(KR, t - 0.6, s - 0.6, 1, 2.15, { bars: [0, 0] }); win(KR, t + 0.85, s, 1.3, 1.55); balcony(f, KR, t, Y(s - 0.72), 3.7, 1.35, WHITE, TRIM); } win(CUT, 1.65, s, 2, 1.55); for (const t of [2.4, 5.8, 9.2]) win(TE, t, s, 1.9, 1.55); }
    for (const t of [44, 47.6, 51.2, 54.8, 58.4, 62, 65.6, 69.2, 73]) win(AV, t, 13.4, 2.4, 1.5, { frame: DARK, bar: DARK }); for (const t of range(9).map((i) => 2.4 + 4 * i)) { win(KR, t, 13.4, 2.2, 1.5, { frame: DARK, bar: DARK }); win(KR, t, i25(t), 2.6, 2.1, { glass: GLASS, frame: PIPE, bars: [0, 0] }); }
    win(TE, 3, 10.1, 2.6, 2.4, { glass: DARK, frame: PIPE, bars: [0, 0] }); for (const t of [6.6, 9.6]) win(TE, t, 10.6, 1.8, 1.6);
    // Yard, roof with its terrace, clipped bushes along the edge, two boxes set back.
    const Y1 = wallOf([B, 14.9], [62.7, 14.8], [0, 1]), Y2 = wallOf([62.7, 14.8], [62.7, 39.4], [-1, 0]); for (const [P, l] of [[Y1, 21.1], [Y2, 24.6]]) { skin(P, WHITE, 0, l, null, E25); for (const t of range(P === Y2 ? 4 : 6).map((i) => 2 + 3.4 * i)) for (const s of [10.6, 13.6, ...floors]) win(P, t, s, 1.7, 1.5); }
    { const P = wallOf([A, 14.9], [B, 14.9], [0, 1]); skin(P, WHITE, 0, B - A, null, 33); skin(P, WHITE, B - A, B - A + 3, E25 - 0.1, 33); for (const t of range(5).map((i) => 2.2 + 3.7 * i)) for (const s of [10.6, 13.6, ...floors, 30.6]) win(P, t, s, 2, 1.5); }
    const y = Y(E25 - 0.02); f.quad(DUSK, [B, y, 0], [76.2, y, 0], [76.4, y, 14.8], [B, y, 14.8], UP); f.quad(DUSK, [62.7, y, 14.8], [76.4, y, 14.8], [76.6, y, 36.9], [62.7, y, 36.9], UP); f.quad(DUSK, [62.7, y, 36.9], [76.6, y, 36.9], [74.3, y, 39.3], [62.7, y, 39.4], UP);
    rail(p, AV, B + 0.2, C - 0.2, Y(E25 + 0.1), -0.35, TRIM); rail(p, KR, 0.3, K - 0.2, Y(E25 + 0.1), -0.35, TRIM);
    range(16).forEach((i) => p.box(1.35, 0.9, 0.7, BUSH, B + 2 + 2.05 * i, y + 0.45, 1.1)); range(16).forEach((i) => p.box(0.7, 0.9, 1.35, BUSH, 75.3, y + 0.45, 2.6 + 2.05 * i));
    for (const [r, h, d] of [[rect(B + 3, 73, 4, 14.8), 2.9, 4], [rect(62.7, 73, 14.8, 36.4), 2.9, 10]]) { for (const e of edges(r)) { const P = along(e); field(f, P, WHITE, 0, e.len, y, y + h); if (e.n[1] < -0.9 || e.n[0] > 0.9) range(Math.floor(e.len / 3.6)).forEach((i) => win(P, 2 + 3.6 * i, E25 + 0.35, 2.4, 1.9)); ledge(f, P, DUSK, -0.3, e.len + 0.3, y + h, y + h + 0.16, 0.35); } lid(f, r, [(r[0][0] + r[1][0]) / 2, r[0][1] + d], y + h + 0.16, DUSK); }
    for (const [x, z, w, l] of [[52, 9, 2.4, 1.8], [66, 24, 2, 3], [67.5, 32, 1.6, 1.6], [60, 9.5, 1.4, 1.4]]) p.box(w, 1.5, l, WHITE, x, y + 3.7, z);
  }
  for (const t of [A, B]) { const [x, , z] = AV(t, 0, 0.1); f.block(x, z, 0, -1, 0.1, Y(SHOP), Y(28), 0.1, PIPE); }
}
const i25 = (t) => 9.75 + 0.02 * t; // sill of the shop windows on Kristinelundsgatan, which rises

export default [{ name: 'Kungsportsavenyn 21-25', at: [470, 789], also: [[502, 818], [500, 826]], origin: [471.1, 775.8], heading: 307.4, sea: SEA - 0.15, build,
  shops: SHOPS.map((s) => { const m = middles(s); return counter(FRONT, m.filter((_, i) => i !== s[3]), m[s[3]], Y(s[4] + 2.7), Y(Math.max(SHOP + 0.3, s[4] + 3.85)), false, { y: Y((s[4] + 2.7 + SHOP) / 2), out: 0.17 }); }) }];
