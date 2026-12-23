// Sjömagasinet at Klippan: the East India Company's warehouse of 1775, a restaurant since the 1980s, with its terrace over the river.
// The outline is map data. The ground plan of the terrace, the pavilion and the lean-tos follows a measured drawing, heights and openings are
// read off photos, both listed in docs/reference/klippan.md. Heights are estimates to about 0.3 m. The name signs are left out.
// u runs along the river wall from its north-east corner, v inland; heights are above the lowest ground under the house.
import { hall } from './gotaverken.js';
import { roof, walls, win } from './klippan-quay.js';

const E = -3424.1, N = -1709.7, TURN = Math.atan2(-50.2, -29.6), L = 58.3, W = 11.05, MID = W / 2;
const EAVES = 4.2, RIDGE = 10, FALL = (RIDGE - EAVES) / MID, DECK = 0.55, WATER = -1.6;
const RED = '#8a4a3e', RIB = '#7a4035', WHITE = '#ebe8df', RIB_WHITE = '#d6d3ca', BLACK = '#2b2b2c', TILE = '#ad7257', STONE = '#8b857c', CONCRETE = '#99958c', PLANK = '#7d7970', BOARDS = '#80705d', BRICK = '#7d4436', GREY = '#a09c94';
const CLOTH = '#eeeae0', WINE = '#6a2137', YELLOW = '#d8b45f', SHEET = '#363c40', SEAM = '#2a2f33';
const PANE = { hex: '#3d4a50', g: 0.95, lit: 0.55 }, SHOW = { hex: '#46545a', g: 0.9, lit: 1.01 }, ARCHED = { hex: '#5a6a70', g: 0.9, lit: 1.01 };
const plain = { k: PANE, frame: WHITE, sill: null };
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
const world = (r) => r.map(([u, v]) => [E + u * Math.cos(TURN) - v * Math.sin(TURN), N + u * Math.sin(TURN) + v * Math.cos(TURN)]);

/** A front to draw on: `P(t, out, y)` is a point `out` metres in front of it, t to the right as seen from outside. */
const front = (s, P) => ({ P, face: (a, b, y0, y1, k, out = 0.09) => s.quad(P(a, out, y0), P(b, out, y0), P(b, out, y1), P(a, out, y1), k), poly: (p, k, out = 0.05) => s.poly(p.map(([t, y]) => P(t, out, y)), k) });

/** Dormer with one long slope: its front stands at `out`, its roof climbs from `y1` to meet the main roof `depth` behind the wall. */
function shed(s, f, a, b, out, y0, y1, depth) {
  const { P } = f, back = EAVES + FALL * depth, m = (back - y1) / (depth + out), o = 0.45, low = y1 - m * o;
  f.face(a, b, y0, y1, RED, out);
  for (let t = a + 0.15; t < b - 0.05; t += 0.55) f.face(t, t + 0.12, y0, y1, RIB, out + 0.03);
  for (const t of [a, b]) s.tri(P(t, out, y0), P(t, -depth, back), P(t, out, y1), RED, true);
  const A = a - 0.3, B = b + 0.3;
  s.quad(P(A, out + o, low + 0.14), P(B, out + o, low + 0.14), P(B, -depth, back + 0.14), P(A, -depth, back + 0.14), TILE);
  s.quad(P(A, -depth, back), P(B, -depth, back), P(B, out + o, low), P(A, out + o, low), BLACK);
  s.quad(P(A, out + o, low - 0.04), P(B, out + o, low - 0.04), P(B, out + o, low + 0.14), P(A, out + o, low + 0.14), BLACK);
  for (const t of [A, B]) s.quad(P(t, out + o, low - 0.04), P(t, -depth, back - 0.04), P(t, -depth, back + 0.16), P(t, out + o, low + 0.16), BLACK, true);
}

/** Pair of black board doors, open against the wall on both sides of a glazed entrance when `open`. */
function doors(f, a, b, h, open) {
  f.face(a - 0.1, b + 0.1, 0, h + 0.1, BLACK, 0.06);
  const m = (a + b) / 2;
  if (!open) { f.face(m - 0.03, m + 0.03, 0.1, h, GREY, 0.09); return; }
  f.face(a + 0.15, m - 0.05, 0.25, h - 0.1, SHOW, 0.09); f.face(m + 0.05, b - 0.15, 0.25, h - 0.1, SHOW, 0.09);
  for (const [x, d] of [[a, -1], [b, 1]]) { const c = x + d * (b - a) * 0.45; f.face(Math.min(x, c), Math.max(x, c), 0.1, h, BLACK, 0.12); }
}

function house(s) {
  const w = rect(0, L, 0, W).map((a, i, p) => {
    const b = p[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, f = front(s, (t, o, y) => [a[0] + du * t + dv * o, a[1] + dv * t - du * o, y]);
    f.face(0, l, -1.2, EAVES, RED, 0);
    for (let t = 0.4; t < l - 0.1; t += 0.55) f.face(t - 0.06, t + 0.06, -1.2, i % 2 ? EAVES + (MID - Math.abs(t - MID)) * FALL - 0.1 : EAVES - 0.12, RIB, 0.04);
    return { ...f, l };
  });
  roof(s, [0, L, 0, W], MID, EAVES, RIDGE, { wall: RED, k: TILE, seam: BLACK, step: 0, over: 0.5 });
  s.beam([-0.45, MID, RIDGE + 0.04], [L + 0.45, MID, RIDGE + 0.04], 0.15, 0.15, TILE, 6);
  for (const q of w) q.face(0, q.l, -1.2, 0.22, STONE, 0.1);
  // Openings of the gables
  for (const [i, t0] of [[1, 1], [3, 1]]) {
    const g = w[i];
    for (const t of [2.5 + t0 * 0.6, g.l - 3.1]) win(g, t, 4.7, 0.95, 1.2, plain);
    if (i === 1) for (const [t, y] of [[3.6, 6.4], [6.6, 7]]) g.face(t, t + 0.6, y, y + 0.6, BLACK, 0.08); else g.face(4.2, 4.9, 4.5, 5.2, BLACK, 0.08);
  }
  for (const [u, k, h, r] of [[30, BRICK, 0.55, 0.35], [24.6, BRICK, 0.5, 0.35], [8.3, GREY, 1.1, 0.5], [2.3, BRICK, 0.6, 0.55]]) { s.box(u - r, u + r, MID - 0.35, MID + 0.35, RIDGE - 0.7, RIDGE + h, k); s.box(u - r - 0.07, u + r + 0.07, MID - 0.42, MID + 0.42, RIDGE + h, RIDGE + h + 0.12, BLACK); }

  // Towards the street, t from the south-west corner to the right
  const f = front(s, (t, o, y) => [L - t, W + o, y]);
  doors(f, 8.5, 10.1, 2.5); doors(f, 16.4, 19.8, 2.6, true); doors(f, 22.8, 25.1, 2.5); doors(f, 39, 41, 2.5, true); doors(f, 44.4, 47, 2.7, true);
  for (const [t, y, W1, H] of [[12.8, 0.95, 1.5, 1.7], [36.7, 0.95, 1.4, 1.6], [42.5, 0.95, 1.15, 1.6]]) win(f, t, y, W1, H, plain);
  for (const t of [15.2, 30, 32.6]) win(f, t, 1.65, 0.75, 0.75, { ...plain, lights: 1 });
  for (const t of [17.1, 22.2]) { shed(s, f, t - 0.95, t + 0.95, 0.06, EAVES - 0.4, 6, 3); win(f2(f, 0.06), t, 4.35, 1.1, 1.4, plain); }
  shed(s, f, 35, 37.6, 0.06, EAVES - 0.4, 5.9, 3); win(f2(f, 0.06), 36.3, 4.4, 1.3, 1.25, plain);
  shed(s, f, 46.6, 52.4, 0.06, EAVES - 0.4, 6.1, 3.6); win(f2(f, 0.06), 47.3, 4.35, 0.8, 1.4, plain);
  for (let i = 0; i < 4; i++) win(f2(f, 0.06), 48.7 + i * 0.95, 4.65, 0.85, 1.05, plain);
  // Porch under a continued roof, with the entrance to the restaurant beside it
  const a = 48.4, b = 56, o = 2.1, y1 = 2.75;
  f.face(a, b, -1, y1, RED, o); for (let t = a + 0.2; t < b; t += 0.55) f.face(t, t + 0.12, 0, y1, RIB, o + 0.03);
  for (const t of [a, b]) s.poly(t === a ? [f.P(t, 0, -1), f.P(t, o, -1), f.P(t, o, y1), f.P(t, 0, EAVES - 0.1)] : [f.P(t, o, -1), f.P(t, 0, -1), f.P(t, 0, EAVES - 0.1), f.P(t, o, y1)], RED);
  s.quad(f.P(a - 0.3, o + 0.4, y1 - 0.15), f.P(b + 0.3, o + 0.4, y1 - 0.15), f.P(b + 0.3, 0, EAVES + 0.12), f.P(a - 0.3, 0, EAVES + 0.12), TILE);
  s.quad(f.P(a - 0.3, 0, EAVES - 0.1), f.P(b + 0.3, 0, EAVES - 0.1), f.P(b + 0.3, o + 0.4, y1 - 0.35), f.P(a - 0.3, o + 0.4, y1 - 0.35), BLACK);
  f.face(a - 0.3, b + 0.3, y1 - 0.35, y1 - 0.15, BLACK, o + 0.4);
  for (const t of [a - 0.3, b + 0.3]) s.quad(f.P(t, o + 0.4, y1 - 0.35), f.P(t, 0, EAVES - 0.1), f.P(t, 0, EAVES + 0.12), f.P(t, o + 0.4, y1 - 0.15), BLACK, true);
  const p = f2(f, o); win(p, 51.4, 0.95, 1.3, 1.5, plain); doors(p, 53.4, 54.9, 2.2, true); doors(p, 48.9, 50, 2.2);
  for (const t of [21.3, 43.4, 52.9]) { const q = t > 50 ? o : 0; s.box(L - t - 0.1, L - t + 0.1, W + q, W + q + 0.35, 2.35, 2.7, BLACK); s.lamp(L - t, W + q + 0.35, 2.4, 0, 1); }

  // Upper floor that looks over the river, added as a lookout for the pilots
  const r = front(s, (t, q, y) => [t, -q, y]);
  shed(s, r, 5.2, 30.4, 0.35, EAVES - 0.5, 6.5, 4.4);
  for (let i = 0; i < 13; i++) win(f2(r, 0.35), 6.6 + i * 1.88, 4.75, 1.25, 1.35, plain);
  for (const t of [36, 41.5]) { shed(s, r, t - 0.95, t + 0.95, 0.06, EAVES - 0.4, 6, 3); win(f2(r, 0.06), t, 4.4, 1.1, 1.35, plain); }
  for (const t of [8.2, 10.4, 12.6, 14.8, 17]) win(r, t, 1.25, 1.3, 1.45, plain); // the dining room on the terrace
  doors(r, 5.9, 7.1, 2.6, true);
  // Goods intake and stores against the south-west end, 1995
  const lean = walls(s, rect(L, L + 3.5, 0, 7.8), 0, [[L, 3.9, L + 3.5, 2.75]], { wall: RED, ribs: RIB, step: 0.55, roof: TILE });
  lean[2].face(0.4, 3, 0.4, 2.7, BLACK, 0.08); win(lean[1], 1.8, 1.3, 1.1, 1.1, { ...plain, lights: 1 }); s.box(L + 0.3, L + 3.2, 7.8, 9, -1, 0.4, CONCRETE);
  const store = walls(s, rect(51.5, 61, -1.9, 0), 1, [[-1.9, 2.75, 0, 3.7]], { wall: RED, ribs: RIB, step: 0.55, roof: TILE });
  for (let i = 0; i < 4; i++) win(store[0], 1.4 + i * 2.3, 1.45, 1.1, 0.9, plain);
  // Stair porch with cut corners
  hall(s, [[47.7, 0], [47.7, -2.1], [48.6, -3], [50.7, -3], [51.5, -2.1], [51.5, 0]], 1, [[-3, 3, 0, 3.9]], { wall: RED, ribs: RIB, step: 0.55, roof: TILE });
  // Escape stair at the north-east gable
  s.box(-1.4, 0, 2, 4, -1, 4.2, RED, BOARDS); s.railing([[-1.35, 4], [-1.35, 2.05], [0, 2.05]], 4.2, 1, RED, 1, true);
  s.beam([-1.35, 4, 5.2], [-1.35, 7.6, 1.2], 0.05, 0.05, RED, 4);
  for (let i = 0; i < 12; i++) s.box(-1.4, 0, 4 + i * 0.3, 4.3 + i * 0.3, -1, 3.9 - i * 0.34, RED, BOARDS);
}
/** The same front, moved `d` outwards. */
const f2 = (f, d) => ({ face: (a, b, y0, y1, k, out = 0.09) => f.face(a, b, y0, y1, k, out + d), poly: (p, k, out = 0.05) => f.poly(p, k, out + d) });

const OUTER = [[6.05, -14.8], [16.2, -14.8], [18.6, -8.6], [18.6, -3], [6.05, -3]], INNER = rect(18.6, 45.7, -8.2, -3); // the terrace: the open part and the veranda
function terrace(s) {
  s.prism(OUTER, DECK - 0.75, DECK - 0.2, CONCRETE, BOARDS, CONCRETE); s.prism(OUTER, DECK - 0.2, DECK, BLACK, BOARDS);
  s.prism(INNER, DECK - 0.4, DECK, BLACK, BOARDS, BLACK);
  for (let v = -14.6; v < -3; v += 0.4) { const b = v < -8.6 ? 16.2 + ((v + 14.8) / 6.2) * 2.4 : 18.6; s.quad([6.1, v, DECK + 0.01], [b - 0.05, v, DECK + 0.01], [b - 0.05, v + 0.04, DECK + 0.01], [6.1, v + 0.04, DECK + 0.01], PLANK); }
  s.prism(rect(5.4, 47.7, -3, 0), -0.6, DECK - 0.12, CONCRETE, BOARDS);
  for (const u of [1.2, 5.2, 9.5, 14.5]) for (const v of [-14, -9]) s.beam([u, v, WATER - 1.5], [u, v, DECK - 0.7], 0.42, 0.42, BLACK, 10, true);
  s.beam([17.6, -9, WATER - 1.5], [17.6, -9, DECK - 0.7], 0.42, 0.42, BLACK, 10, true);
  // Upright grey planks between the veranda and the water
  for (let u = 18.6; u < 45.6; u += 0.3) s.quad([u + 0.03, -8.1, WATER - 0.6], [u + 0.28, -8.1, WATER - 0.6], [u + 0.28, -8.1, DECK - 0.4], [u + 0.03, -8.1, DECK - 0.4], Math.sin(u * 31) > 0 ? PLANK : GREY);
  s.quad([18.6, -8, WATER - 0.6], [45.7, -8, WATER - 0.6], [45.7, -8, DECK - 0.4], [18.6, -8, DECK - 0.4], BLACK);
  for (const u of [18.6, 45.7]) s.quad([u, -8.1, WATER - 0.6], [u, -4, WATER - 0.6], [u, -4, DECK - 0.4], [u, -8.1, DECK - 0.4], PLANK, true);
  // Balustrade of black boards; over it glass screens
  const edge = (a, b, top) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 1.45), P = (t, o, y) => [a[0] + ((b[0] - a[0]) * t) / l + ((b[1] - a[1]) * o) / l, a[1] + ((b[1] - a[1]) * t) / l - ((b[0] - a[0]) * o) / l, y];
    s.quad(P(0, 0.04, DECK), P(l, 0.04, DECK), P(l, 0.04, DECK + 1), P(0, 0.04, DECK + 1), BLACK, true);
    for (let i = 0; i < l / 0.2 - 1; i++) s.quad(P(i * 0.2 + 0.02, 0.07, DECK - 0.1), P(i * 0.2 + 0.16, 0.07, DECK - 0.1), P(i * 0.2 + 0.16, 0.07, DECK + 1), P(i * 0.2 + 0.02, 0.07, DECK + 1), SEAM);
    s.beam(P(0, 0.05, DECK + 1.03), P(l, 0.05, DECK + 1.03), 0.07, 0.07, BLACK, 4);
    for (let i = 0; i <= n; i++) s.beam(P((i * l) / n, 0, DECK), P((i * l) / n, 0, top), 0.06, 0.06, BLACK, 4);
    return { P, l, n };
  };
  const screens = [edge([6.6, -14.75], [16.2, -14.75], DECK + 1.75), edge([16.2, -14.75], [18.6, -8.55], DECK + 1.75)];
  const v = edge([18.6, -8.15], [45.7, -8.15], 2.85), side = edge([45.65, -8.15], [45.65, -3.1], 2.85);
  for (const { P, l, n } of [v, side]) for (let i = 0; i < n; i++) s.quad(P((i * l) / n + 0.08, 0, DECK + 1.1), P(((i + 1) * l) / n - 0.08, 0, DECK + 1.1), P(((i + 1) * l) / n - 0.08, 0, 2.85), P((i * l) / n + 0.08, 0, 2.85), SHOW);
  // White awnings on black beams over the veranda, up to the wall of the house
  const n = 6, step = 27.1 / n;
  for (let i = 0; i < n; i++) {
    const a = 18.7 + i * step, b = a + step - 0.2, A = [a, -8.6, 2.95], B = [b, -8.6, 2.95];
    s.quad(A, B, [b, -0.1, 3.75], [a, -0.1, 3.75], CLOTH); s.quad([a, -0.1, 3.7], [b, -0.1, 3.7], [b, -8.6, 2.9], [a, -8.6, 2.9], YELLOW);
    s.quad([a, -8.61, 2.6], [b, -8.61, 2.6], [b, -8.61, 2.96], [a, -8.61, 2.96], CLOTH, true);
  }
  for (let i = 0; i <= n; i++) s.beam([18.65 + i * step, -8.3, 2.85], [18.65 + i * step, -0.1, 3.6], 0.07, 0.08, BLACK, 4);
  return screens;
}

/** The sail over the terrace: from its rim it sweeps up to the mast, wine red at the top, yellow on the underside. */
function tent(s) {
  const TOP = [15.7, -11.6, 9.7], RIM = [[17.4, -12.6, 3.2], [6.2, -14.7, 3.3], [5.6, -6.6, 3.9], [6.6, -1.2, 4], [18.4, -4, 3.7]], SIDE = 6;
  const rim = RIM.flatMap((a, i) => { const b = RIM[(i + 1) % RIM.length]; return Array.from({ length: SIDE }, (_, k) => { const t = k / SIDE, sag = 4 * t * (1 - t); return [a[0] + (b[0] - a[0]) * t + (TOP[0] - 3 - (a[0] + b[0]) / 2) * 0.12 * sag, a[1] + (b[1] - a[1]) * t + (-9 - (a[1] + b[1]) / 2) * 0.12 * sag, a[2] + (b[2] - a[2]) * t + 0.45 * sag]; }); });
  rim.push(rim[0]);
  const at = (p, r, k = 1) => [TOP[0] + (p[0] - TOP[0]) * r * k, TOP[1] + (p[1] - TOP[1]) * r * k, p[2] + (TOP[2] - p[2]) * (1 - r) ** 1.55];
  const rows = (rs, lift = 0, k = 1) => rs.map((r) => rim.map((p) => { const q = at(p, r, k); q[2] += lift; return q; }));
  const cells = [1, 0.85, 0.7, 0.55, 0.42, 0.3, 0.18, 0.08, 0.02];
  s.grid(rows(cells), (r, c) => (c % SIDE === 0 && r < 5 ? YELLOW : CLOTH), false); s.grid(rows(cells, -0.05), () => YELLOW, true);
  const cap = rows([0.44, 0.34, 0.24, 0.15, 0.07, 0.02], 0.12, 1.12);
  s.grid(cap, () => WINE); s.grid(cap.map((r) => r.map((p) => [p[0], p[1], p[2] - 0.05])), () => WINE, true);
  // Wing held out by a leaning pole
  const tip = [20.4, -9.4, 6.9]; s.poly([[...TOP.slice(0, 2), 9.5], [17.6, -9.6, 5.5], tip], WINE); s.poly([[...TOP.slice(0, 2), 9.5], tip, [17.6, -9.6, 5.5]], WINE);
  s.beam([17.2, -7.2, DECK], tip, 0.09, 0.07, GREY, 6, true);
  s.beam([TOP[0], TOP[1], DECK], [TOP[0], TOP[1], 10.6], 0.12, 0.08, GREY, 8, true);
  for (const [u, v] of [[16.8, -13.4], [17.9, -11.2]]) s.beam([u, v, DECK], [17.4, -12.6, 3.3], 0.09, 0.09, BLACK, 6);
  for (const p of RIM.slice(1)) s.beam([p[0], p[1], DECK], p, 0.05, 0.05, BLACK, 6);
  s.rope([TOP[0], TOP[1], 10.5], [2.8, -10.6, 5.6]); s.rope(tip, [24, -2, 4.6]); s.rope([TOP[0], TOP[1], 10.5], [17.9, -11.2, DECK + 1]);
}

/** The customs men's pavilion of the early 20th century at the end of the terrace: white boards, a lantern on the roof. */
function pavilion(s) {
  const A = [-0.45, 6.05, -14.95, -6.25], base = rect(...A), mu = 2.8, mv = -10.6;
  s.prism(rect(-0.3, 5.9, -14.8, -6.4), DECK - 0.75, DECK - 0.1, CONCRETE, CONCRETE, CONCRETE);
  // Its walls start above the deck, so they are drawn here and not with `hall`
  const Y0 = 0.1, Y1 = 3.45;
  s.skin(base, () => Y0, base, () => Y1, WHITE);
  base.forEach((a, i) => {
    const b = base[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, f = front(s, (t, o, y) => [a[0] + du * t + dv * o, a[1] + dv * t - du * o, y]);
    for (let t = 0.13; t < l; t += 0.26) f.face(t, t + 0.05, Y0, Y1, RIB_WHITE, 0.03);
    f.face(-0.05, l + 0.05, Y0, Y0 + 0.14, BLACK, 0.06); f.face(-0.05, l + 0.05, Y1 - 0.3, Y1, WHITE, 0.08);
    for (const t of i % 2 ? [2.2, l - 2.2] : i ? [] : [l / 2]) { f.face(t - 0.66, t + 0.66, 1.2, 2.86, RIB_WHITE, 0.045); win(f, t, 1.3, 1.1, 1.45, plain); }
  });
  // Low roof of black sheet with standing seams, round a flat top with a railing
  const eave = rect(A[0] - 0.5, A[1] + 0.5, A[2] - 0.5, A[3] + 0.5), top = rect(mu - 1.7, mu + 1.7, mv - 1.7, mv + 1.7), YT = 4.75;
  s.prism(eave, Y1 - 0.02, Y1 + 0.14, WHITE, SHEET, WHITE);
  s.skin(eave, () => Y1 + 0.15, top, () => YT, SHEET); s.cap(top, YT, SHEET);
  for (let i = 0; i < 4; i++) for (let k = 0; k <= 10; k++) { const j = (i + 1) % 4, mix = (r, y) => [r[i][0] + ((r[j][0] - r[i][0]) * k) / 10, r[i][1] + ((r[j][1] - r[i][1]) * k) / 10, y]; s.beam(mix(eave, Y1 + 0.16), mix(top, YT + 0.02), 0.03, 0.03, SEAM, 4); }
  s.railing(top, YT, 0.95, BLACK, 0.34);
  // Lantern with an arched window on each side, under a curved cap
  const q = (r) => rect(mu - r, mu + r, mv - r, mv + r), LT = 7.1;
  s.skin(q(1), () => YT, q(1), () => LT, WHITE);
  q(1).forEach((a, i) => {
    const b = q(1)[(i + 1) % 4], du = (b[0] - a[0]) / 2, dv = (b[1] - a[1]) / 2, f = front(s, (t, o, y) => [a[0] + du * t + dv * o, a[1] + dv * t - du * o, y]);
    const arch = (r, y0, y1) => [[1 - r, y0], [1 + r, y0], ...[0, 0.5, 1, 1.5, 2, 2.5, 3].map((x) => [1 + r * Math.cos((x * Math.PI) / 3), y1 + r * Math.sin((x * Math.PI) / 3)])];
    f.poly(arch(0.66, YT + 0.3, LT - 0.95), RIB_WHITE, 0.04); f.poly(arch(0.52, YT + 0.42, LT - 0.95), ARCHED, 0.07);
    f.face(0.96, 1.04, YT + 0.42, LT - 0.45, WHITE, 0.1); for (const y of [YT + 1.05, LT - 0.95]) f.face(0.48, 1.52, y - 0.03, y + 0.04, WHITE, 0.1);
    for (const t of [0, 1.86]) f.face(t, t + 0.14, YT, LT, RIB_WHITE, 0.05);
  });
  s.prism(q(1.5), LT - 0.02, LT + 0.1, SHEET, SHEET, WHITE);
  s.loft([[q(1.52), LT + 0.1], [q(1.05), LT + 0.42], [q(0.82), LT + 0.78], [q(0.92), LT + 0.8], [q(0.45), LT + 1.1], [q(0.16), LT + 1.3]], SHEET, SHEET);
  for (const [a, b, r, t] of [[LT + 1.3, LT + 1.75, 0.15, 0.13], [LT + 1.75, LT + 1.9, 0.13, 0.27], [LT + 1.9, LT + 2.1, 0.27, 0.05], [LT + 2.1, LT + 3.9, 0.035, 0.02]]) s.beam([mu, mv, a], [mu, mv, b], r, t, SHEET, 8, true);
  s.box(mu, mu + 0.55, mv - 0.02, mv + 0.02, LT + 3.2, LT + 3.45, SHEET);
  // Glazed link to the house
  const link = walls(s, rect(0.55, 5.45, -6.3, 0), 0, [[0.55, 3.1, 3, 3.5], [3, 3.5, 5.45, 3.1]], { wall: WHITE, ribs: RIB_WHITE, step: 0.52, roof: SHEET });
  for (const i of [1, 3]) for (const t of [1.6, 3.1, 4.6]) win(link[i], t, 1.05, 1.2, 1.6, { ...plain, k: SHOW });
  // Small deck on the other side
  s.prism(rect(-5.3, 0.5, -6.4, 0), DECK - 0.3, DECK - 0.1, BLACK, BOARDS, BLACK); s.railing([[-0.45, -6.35], [-5.25, -6.35], [-5.25, -0.2]], DECK - 0.1, 1, BLACK, 1.5, true);
  for (const p of [[-5, -6.1], [-2.6, -6.1]]) s.beam([...p, WATER - 1.5], [...p, DECK - 0.3], 0.2, 0.2, BLACK, 8, true);
}

export function sjomagasinet(s, ring) {
  if (!ring) return;
  s.photo([RED], 'wood-panel'); s.photo([TILE], 'roof-tiles'); s.photo([STONE], 'granite-blocks'); s.photo([CONCRETE], 'concrete'); s.photo([BRICK], 'brick-red'); s.photo([BOARDS], 'wood-panel');
  s.finish([WHITE, RIB_WHITE, BLACK, SEAM], 0.6); s.finish([SHEET], 0.45); s.finish([CLOTH, WINE, YELLOW], 0.85);
  s.at(E, N, TURN);
  house(s); terrace(s); tent(s); pavilion(s);
  // Tables under the sail
  for (const [u, v] of [[8.6, -12.6], [11.6, -12.8], [14, -13], [8.6, -9.6], [12, -9.4], [15.6, -8.4], [8.8, -5.6], [12, -5.4], [15.4, -5.2]]) {
    s.box(u - 0.6, u + 0.6, v - 0.4, v + 0.4, DECK + 0.7, DECK + 0.75, CLOTH); s.beam([u, v, DECK], [u, v, DECK + 0.7], 0.05, 0.05, BLACK, 4);
    for (const d of [-0.75, 0.75]) { s.box(u - 0.22, u + 0.22, v + d - 0.2, v + d + 0.2, DECK + 0.42, DECK + 0.47, BLACK); s.box(u - 0.22, u + 0.22, v + d * 1.27 - 0.02, v + d * 1.27 + 0.02, DECK + 0.45, DECK + 0.9, BLACK); }
  }
  for (const [u, v] of [[9, -8], [14, -10], [24, -6], [32, -6], [40, -6]]) s.lamp(u, v, 2.8, 0, -1, true);
  // Mooring posts in front of the veranda
  for (const [u, v, h, t] of [[20, -13.5, 1.5, 0.1], [26.5, -12.6, 1.7, -0.08], [33, -13.2, 1.4, 0.06], [39.5, -12.6, 1.6, 0.1]]) s.beam([u, v, WATER - 2], [u + t, v + t, h], 0.2, 0.17, PLANK, 8, true);
  // Red board fence round the bins at the street corner, white flagpole
  const yard = rect(51, 57.8, W + 0.1, W + 3.6);
  for (let i = 1; i < 4; i++) { const a = yard[i], b = yard[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.55); s.quad([...a, -1], [...b, -1], [...b, 1.6], [...a, 1.6], RED, true); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s.beam([...p, -0.5], [...p, 1.62], 0.05, 0.05, RIB, 4); } }
  s.beam([5, W + 7, -0.5], [5, W + 7, 11], 0.09, 0.05, WHITE, 8, true); s.beam([5, W + 7, 11], [5, W + 7, 11.14], 0.09, 0.09, WHITE, 8, true);
  s.at(0, 0, 0);
  return [rect(0, L, 0, W), rect(L, L + 3.5, 0, 9), [[45.8, -8.3], [45.8, -3], [51.5, -3], [51.5, -1.9], [61, -1.9], [61, 0], [-0.4, 0], [-0.5, -15], [16.3, -15], [18.7, -8.3]].reverse(), rect(-5.3, -0.4, -6.4, 0), rect(-1.4, 0, 2, 7.6), rect(2.3, 9.9, W, W + 2.1), rect(51, 57.8, W, W + 3.6), rect(4.88, 5.12, W + 6.88, W + 7.12)].map(world);
}
