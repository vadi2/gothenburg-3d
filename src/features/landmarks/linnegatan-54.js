// Linnégatan 54 to 62: four houses of the 1920s in one row, grey-yellow brick over a white ground floor with an arch under every window, and the
// corner house to Nordenskiöldsgatan, of a yellower brick with black windows, two columns of small round balconies and shops behind large panes.
// Measured in photographs from the street of 2024 and 2025 (cameras fitted to the corners and roof edges on the base map): storeys, windows, balconies,
// arches, strings, the colours of the windows; the roofs, their colours and the terraces cut into them are seen on the city's aerial photo of 2025.
// Footways go through the second and the fourth house and through the corner house, as on the map. Guesses: the yard, the north half of the corner house's ground floor (hidden by trees; built as the mirror of the southern one), its side to
// Nordenskiöldsgatan from the fourth axis on. `y` is counted from 10 m in the game, 12 m over the sea; the pavement lies at 0.3 to 0.9.
import { paint } from '../../core/landmark-kit.js';
import { awning } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { counter, gateway } from './haga-dragonen.js';
import { door } from './linne-east.js';
import { edge, off } from './linne-row.js';
import { rod } from './on-wall.js';
import { at } from './facade.js';
import { arch, field } from './two-bricks.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), granite = (h) => paint(h, 'granite'), flat = (h) => paint(h, 0);
const WHITE = plaster('#e4e1d8'), CREAM = plaster('#d3c9b0'), PLINTH = granite('#96857b'), STONE = granite('#b3a391'), YARD = brick('#b5a57f'), IRON = flat('#26272a'), BLACK = flat('#2b2622'), OAK = paint('#8a5632', 'wood'), CHIMNEY = brick('#8d6455'), DECK = paint('#8a7f72', 'wood');
const GREEN = flat('#557c66'), PALE_GREEN = flat('#86ab95'), RUST = flat('#62463e'), COPPER = flat('#7fae96'), PIPE = flat('#5b3d31'), GREY = flat('#aeb0a6');

const O = [-822, 1560], L = ([x, z]) => [x - O[0], z - O[1]], V = ([x, z], y) => [x, y, z], N = (e) => [e.n[0], 0, e.n[1]];
/** Corners of the row, on the street and in the yard, from the north. */
const W = [[-825.3, 1524.6], [-823.7, 1540.7], [-822.4, 1557.3], [-821.3, 1572.7], [-820.6, 1590.4], [-820.6, 1614.6]].map(L), Y = [[-809.4, 1523], [-807.5, 1539.5], [-806.3, 1556.3], [-805.3, 1572.1], [-804.6, 1589.7], [-804.6, 1601.7]].map(L);
/** The four houses: how much higher than the second each stands, brick, windows, ground floor, rain pipe at its south end, roof to the street and to the yard; `gate` = z of the footway through it; terraces cut into the roof to the street [from, to, foot, head]. */
const ROW = [
  { up: -0.35, wall: brick('#b8aa85'), sash: GREEN, low: WHITE, pipe: GREY, roof: sheet('#c0664a'), back: sheet('#b8625a'), pits: [[3.6, 8.2, 0.3, 0.75]] },
  { up: 0, wall: brick('#b8aa85'), sash: GREEN, low: WHITE, pipe: GREY, roof: sheet('#bf644a'), back: sheet('#bb675f'), gate: 1543.9, pits: [[4, 9.4, 0.25, 0.6]] },
  { up: 0.3, wall: brick('#bcab7d'), sash: RUST, low: CREAM, pipe: PIPE, roof: sheet('#87644f'), back: sheet('#bd6e6a'), pits: [[9, 13.4, 0.08, 0.5]] },
  { up: 0.55, wall: brick('#bcaa84'), sash: PALE_GREEN, low: WHITE, pipe: COPPER, roof: sheet('#8c5c4c'), back: sheet('#b46653'), gate: 1574.7, pits: [[7, 12, 0.15, 0.6]] },
];
const PITCH = 3.28, SILL = 6.49, TALL = 1.86, WIDE = 1.87, EAVE = 22.75, YEAVE = 23.9, RIDGE = 27.6, SPRING = 3.6, STRING = 6.22;
const HOUSES = ROW.map((h, i) => ({ ...h, e: edge(W[i], W[i + 1]), y: edge(Y[i + 1], Y[i]), a: W[i], b: W[i + 1], c: Y[i + 1], d: Y[i] }));
const ts = (e) => spread(0, e.len, 4), gateAt = (h) => h.gate && h.gate - O[1] - h.a[1];

/** The corner house. Its fronts to Linnégatan and Nordenskiöldsgatan, both from the left as seen from the street. */
const C = { wall: brick('#c0ac72'), roof: sheet('#8a5a4e'), back: sheet('#b9694c'), sill: 6.6, pitch: 3.25, tall: 1.75, string: 6.35, shop: 4.95, eave: 23.5, yeave: 23.5, ridge: 27.9 };
const FRONT = edge(W[4], W[5]), SE = L([-786.7, 1614.8]), NE = L([-786.4, 1601.6]), SIDE = edge(W[5], SE), EAST = edge(SE, NE), NORTH = edge(NE, Y[5]), INNER = edge(Y[5], Y[4]);
const MID = FRONT.len / 2, AXES = [-9.6, -6.45, -3.2, 0, 3.2, 6.45, 9.6].map((u) => MID + u), ROUND = [1, 5], SHOPS = [-9.6, -6.4, -3.1, 3.1, 6.4, 9.6].map((u) => MID + u);
/** To Nordenskiöldsgatan: windows, balconies, the part that stands forward [from, to, out] with its broad windows, shops [middle, width], the footway through it to the yard. */
const SOUTH = [2.1, 5.25, 13.1, 19.7, 23, 29.6, 32.4], ROUND_S = [16.4, 26.3], BOX = [7, 12.2, 0.7], SHOPS_S = [[3.85, 4.9], [14.6, 2.6], [18, 2.6], [23, 2.6], [31.9, 2.6]], GATE_S = 28.85;
const STAIRS = [[-804.6, 1598], [-801.6, 1598], [-801.6, 1594.1], [-804.6, 1594.1]].map(L);

const shopOf = (h, i) => counter(h.e, [ts(h.e)[i], ts(h.e)[i + 1]], ts(h.e)[i], 4.4, EAVE + h.up);
export default [{
  name: 'Linnégatan 54 to 62', at: [-815, 1581], also: [[-815, 1548], [-814, 1565], [-816, 1532], [-812, 1608]], origin: O, heading: 0, door: at(FRONT, MID, 0.5), sea: 12, build, fine: true,
  shops: [shopOf(HOUSES[0], 0), shopOf(HOUSES[1], 2), shopOf(HOUSES[2], 1), shopOf(HOUSES[3], 2), ...SHOPS.map((t) => counter(FRONT, [t], t, C.shop, C.eave)), counter(SIDE, [SHOPS_S[0][0] - 1.2, SHOPS_S[0][0] + 1.2], SHOPS_S[0][0], C.shop, C.eave)],
}];

/** Roof slope over the wall `e` from its eave at `y0` to a ridge over the line `r` (which runs the same way) at `y1`, with terraces [t0, t1, s0, s1] cut into it: t along the wall, s from 0 at the eave to 1. */
function slope(f, hex, e, r, y0, y1, pits = [], over = 0.42) {
  const A = off(e.a, e.n, over), B = off(e.b, e.n, over), P = (t, s) => { const u = t / e.len; return [0, 1].map((k) => (A[k] + (B[k] - A[k]) * u) * (1 - s) + (r.a[k] + (r.b[k] - r.a[k]) * u) * s); }, h = (s) => y0 + (y1 - y0) * s, up = [e.n[0], 1.5, e.n[1]];
  const cell = (t0, t1, s0, s1) => t1 - t0 > 0.01 && s1 - s0 > 0.01 && f.quad(hex, V(P(t0, s0), h(s0)), V(P(t1, s0), h(s0)), V(P(t1, s1), h(s1)), V(P(t0, s1), h(s1)), up), D = [e.b[0] - e.a[0], 0, e.b[1] - e.a[1]];
  let from = 0;
  for (const [t0, t1, s0, s1] of pits) {
    cell(from, t0, 0, 1); cell(t0, t1, 0, s0); cell(t0, t1, s1, 1); from = t1;
    const y = h(s0) - 0.1, q = [P(t0, s0), P(t1, s0), P(t1, s1), P(t0, s1)];
    f.quad(DECK, ...q.map((c) => V(c, y)), [0, 1, 0]); f.quad(WHITE, V(q[3], y), V(q[2], y), V(q[2], h(s1)), V(q[3], h(s1)), N(e)); f.quad(hex, V(q[0], y), V(q[1], y), V(q[1], h(s0)), V(q[0], h(s0)), N(e).map((v) => -v));
    for (const [i, j, d] of [[0, 3, D], [1, 2, D.map((v) => -v)]]) f.quad(hex, V(q[i], y), V(q[j], y), V(q[j], h(s1)), V(q[i], h(s0)), d);
    const back = edge(q[3], q[2]), n = Math.max(1, Math.round(back.len / 1.8)), top = Math.min(2, h(s1) - y - 0.35); if (top > 0.9) for (const t of spread(0, back.len, n)) f.window(...at(back, t), ...e.n, y + 0.1, 1.3, top, { frame: WHITE, bar: WHITE, fw: 0.05, out: 0.02, bars: [1, 0], depth: 0, lit: 0.3 });
  }
  cell(from, e.len, 0, 1);
}

function build(p, f, drop) {
  const g = f.fine ?? f, wall = (e, hex, y0, y1) => field(f, e, hex, 0, e.len, y0, y1), pane = (hex) => ({ frame: hex, bar: hex, fw: 0.09, out: 0.02, depth: 0.14, lit: 0.4 });
  const string = (e, y0, y1, d, hex, a = 0, b = 0) => f.block(...at(e, (e.len + b - a) / 2), ...e.n, e.len + a + b, y0, y1, d, hex);
  const ground = (e, t) => p.ground(...at(e, t, 0.5));
  /** Plain windows on a wall to the yard. */
  const rear = (e, sills, sash, along = spread(0, e.len, Math.max(1, Math.round(e.len / 3.4)))) => { for (const t of along) for (const y of sills) if (y > ground(e, t) + 0.7) f.window(...at(e, t), ...e.n, y, 1.5, 1.6, { ...pane(sash), depth: 0, bars: [1, 1] }); };
  const chimney = ([x, z], w, d, y, h) => { p.prism([[x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2], [x - w / 2, z - d / 2]], y - 1.4, y + h, CHIMNEY); };

  const ridgeOf = (a, d, s = 0.58) => [a[0] + (d[0] - a[0]) * s, a[1] + (d[1] - a[1]) * s];
  HOUSES.forEach((h, i) => {
    const { e, up } = h, F = front(f, e), eave = EAVE + up, yeave = YEAVE + up, ridge = RIDGE + up, line = STRING + up, gate = gateAt(h);
    wall(e, h.low, -drop, line); wall(e, h.wall, line, eave);
    if (gate) gateway(F, gate);
    for (const t of ts(e)) {
      for (let k = 0; k < 5; k++) { const y = SILL + up + k * PITCH; F.window(t, y, WIDE, TALL, { ...pane(h.sash), bars: [3, 2] }); field(g, e, h.sash, t - 0.06, t + 0.06, y, y + TALL, -0.05); }
      if (gate && Math.abs(t - gate) < 2.4) continue; // here the footway goes through to the yard
      const y = Math.max(0.9, ground(e, t) + 0.35), top = SPRING + up; F.window(t, y, 1.9, top + 0.95 - y, { ...pane(h.sash), bars: [1, 0], arch: 0.95, depth: 0.3, lit: 0.85, shop: true }); field(g, e, h.sash, t - 0.95, t + 0.95, top - 0.09, top + 0.03, -0.2);
      if (h.low === CREAM) arch(f, e, t, top, 1.9, 0.95, 0.24, STONE, 0.03);
    }
    // string of plaster under a lip of sheet, and the broad band of plaster under the eaves
    string(e, line - 0.34, line - 0.1, 0.1, h.low); string(e, line - 0.1, line + 0.04, 0.2, h.low === CREAM ? STONE : h.low); string(e, line + 0.04, line + 0.09, 0.24, h.sash === RUST ? PIPE : COPPER);
    string(e, eave - 1, eave - 0.32, 0.1, h.low); string(e, eave - 0.32, eave - 0.12, 0.26, h.low); string(e, eave - 0.12, eave, 0.42, h.low);
    F.drain(e.len - 0.12, -drop, eave - 0.2, h.pipe, 0.12);

    // the yard, the roof, and what shows of the ends over a lower neighbour
    const r0 = ridgeOf(h.a, h.d), r1 = ridgeOf(h.b, h.c);
    wall(h.y, YARD, -drop, yeave); rear(h.y, [0, 1, 2, 3, 4, 5].map((k) => 3.2 + up + k * PITCH), h.sash); string(h.y, yeave - 0.12, yeave, 0.35, h.back);
    slope(f, h.roof, e, edge(r0, r1), eave, ridge, h.pits); slope(f, h.back, h.y, edge(r1, r0), yeave, ridge, [], 0.35);
    for (const [a, r, d, n, a1, d1] of [[h.a, r0, h.d, -1, e.a, h.y.b], [h.b, r1, h.c, 1, e.b, h.y.a]]) {
      const w = off(a1, e.n, 0.42), y = off(d1, h.y.n, 0.35), dir = [0, 0, n]; f.quad(h.wall, V(a, eave - 8), V(d, eave - 8), V(d, yeave), V(a, eave), dir); f.tri(h.wall, V(a, eave), V(d, yeave), V(r, ridge), dir);
      f.tri(h.wall, V(w, eave), V(a, eave), V(r, ridge), dir); f.tri(h.wall, V(d, yeave), V(y, yeave), V(r, ridge), dir);
    }
    { const m = ridgeOf(r0, r1, 0.92); chimney([m[0] + 1.6, m[1] - 0.2], 1.6, 0.8, ridge - 0.3, 1.1); chimney([m[0] - 0.4, m[1] - 9], 0.8, 1.6, ridge, 0.9); }
    if (i === 0) awning(f, at(e, 8), e.n, 14, 3.5, 4.6, 2.6, flat('#2f5148')); if (i === 2) awning(f, at(e, 7.7), e.n, 14.4, 3.9, 5, 2.8, flat('#262c45'));
  });
  corner();

  function corner() {
    const { wall: BRICK, sill, pitch, tall, eave, yeave, ridge, shop } = C, o = { ...pane(BLACK), bars: [1, 0] }, top = sill + 4 * pitch + tall;
    const rows = [0, 1, 2, 3, 4].map((k) => sill + k * pitch), F = front(f, FRONT), S = front(f, SIDE);
    wall(FRONT, PLINTH, -drop, 1.35); wall(FRONT, BRICK, 1.35, eave);
    for (let k = 0; k < 4; k++) { const a = SIDE.len * k / 4, b = SIDE.len * (k + 1) / 4, foot = Math.max(1.35, ground(SIDE, b) + 0.4); field(f, SIDE, PLINTH, a, b, -drop, foot); field(f, SIDE, BRICK, a, b, foot, eave); } // the pavement rises
    for (const [e, a, b] of [[FRONT, 0, 0.26], [SIDE, 0, 0]]) { string(e, C.string - 0.14, C.string + 0.08, 0.26, BLACK, a, b); string(e, C.string - 0.3, C.string - 0.14, 0.12, BRICK, a, a ? b : 0); string(e, top + 0.95, top + 1.07, 0.06, BRICK); string(e, top + 1.2, top + 1.32, 0.1, BRICK); string(e, eave - 0.14, eave, 0.5, BLACK, 0, e === FRONT ? 0.5 : 0); }
    const column = (H, t, w = 1.2) => { for (const y of rows) H.window(t, y, w, tall, o); H.window(t, top + 1.42, 0.85, 0.48, { ...o, bars: [0, 0], fw: 0.05 }); };
    /** A column of glass doors, each with a small balcony that bows out behind an iron railing; the lowest is a window. */
    const balconies = (H, t) => {
      const e = H.e, half = 1, deep = 0.72, ring = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); return at(e, t + Math.cos(a) * half, 0.02 + deep * Math.min(1, Math.sin(a) * 1.15)); });
      rows.forEach((y, k) => {
        if (!k) { H.window(t, y, 1.1, tall, o); return; }
        const y0 = y - 0.82; H.window(t, y0 + 0.08, 1.1, y + tall - y0 - 0.08, o);
        p.prism([...ring], y0 - 0.2, y0, BLACK);
        for (let i = 0; i < 8; i++) {
          const q = edge(ring[i], ring[i + 1]), n = [q.n[0], 0, q.n[1]], a = V(q.a, 0), b = V(q.b, 0), Q = (v, h) => [v[0], y0 + h, v[2]];
          for (const s of [1, -1]) { f.quad(IRON, Q(a, 0), Q(b, 0), Q(b, 0.5), Q(a, 0.5), n.map((v) => v * s)); f.quad(IRON, Q(a, 0.97), Q(b, 0.97), Q(b, 1.02), Q(a, 1.02), n.map((v) => v * s)); f.quad(IRON, Q(a, 0.72), Q(b, 0.72), Q(b, 0.745), Q(a, 0.745), n.map((v) => v * s)); }
          for (const v of i ? [0, 0.5] : [0.5]) { const m = [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * v); rod(g, Q(m, 0.5), Q(m, 0.98), 0.012, IRON); }
        }
      });
      H.window(t, top + 1.42, 0.85, 0.48, { ...o, bars: [0, 0], fw: 0.05 });
    };
    /** Shop window over a foot of granite, a dark blue awning rolled up over it. */
    const pane1 = (H, t, w, n) => { const y = Math.max(1.1, ground(H.e, t - w / 2) + 0.35, ground(H.e, t + w / 2) + 0.35); H.window(t, y, w, shop - y, { ...o, fw: 0.08, bars: [n, 0], depth: 0.3, lit: 0.9, shop: true }); H.block(t, w + 0.3, shop + 0.1, shop + 0.24, 0.3, flat('#27304d')); };
    AXES.forEach((t, i) => (ROUND.includes(i) ? balconies(F, t) : column(F, t)));
    for (const t of SHOPS) pane1(F, t, 2.5, 1);
    // the entrance: a stepped frame of stone round an oak door
    for (const [k, w] of [[0, 2.5], [1, 2.15], [2, 1.85]]) { for (const s of [-1, 1]) F.block(MID + s * (w / 2 - 0.12), 0.24, -0.4, shop - k * 0.2, 0.16 - k * 0.05, STONE); F.block(MID, w, shop - 0.24 - k * 0.2, shop - k * 0.2, 0.16 - k * 0.05, STONE); }
    door(p, F, MID, 1.34, shop - 0.66, { frame: OAK, glass: OAK, bar: OAK, fw: 0.05 });
    F.drain(MID + 1.5, -drop, eave - 0.4, PIPE, 0.12);

    for (const t of SOUTH) column(S, t); for (const t of ROUND_S) balconies(S, t);
    for (const [t, w] of SHOPS_S) pane1(S, t, w, w > 3 ? 3 : 1);
    gateway(S, GATE_S);
    S.drain(0.95, -drop, eave - 0.4, PIPE, 0.12); S.drain(BOX[0] - 0.25, -drop, eave - 0.4, PIPE, 0.12);
    { // the part that stands forward over the pavement from the first floor up, on a corbel in two steps
      const [t0, t1, d] = BOX, m = (t0 + t1) / 2, foot = C.string - 1.05, head = top + 0.95, B = edge(at(SIDE, t0, d), at(SIDE, t1, d)), H = front(f, B);
      const ring = (k) => [at(SIDE, t0 - k, 0), at(SIDE, t0 - k, d + k), at(SIDE, t1 + k, d + k), at(SIDE, t1 + k, 0)].reverse();
      p.prism(ring(0), foot, head, BRICK); p.prism(ring(0.08), head, head + 0.1, BLACK); p.prism(ring(0.06), C.string - 0.14, C.string + 0.08, BLACK);
      S.block(m, t1 - t0 - 0.5, foot - 0.4, foot, 0.4, STONE);
      for (const y of rows) H.window(m - t0, y, 3.1, tall - 0.1, { ...o, bars: [5, 0] });
      const y = Math.max(ground(SIDE, m - 1.5), ground(SIDE, m + 1.5)) + 0.35; S.window(m, y, 3, foot - 0.5 - y, { ...o, bars: [1, 0], depth: 0.3, lit: 0.9, shop: true });
    }

    // the yard
    for (const e of [INNER, NORTH]) { wall(e, YARD, -drop, yeave); rear(e, [3.2, ...rows], BLACK, e === INNER ? [1.6, 9.9] : undefined); string(e, yeave - 0.12, yeave, 0.35, C.back); }
    wall(EAST, BRICK, -drop, eave);
    p.prism([...STAIRS], -drop, eave - 0.6, YARD, C.roof); { const e = edge(STAIRS[1], STAIRS[2]); for (const y of rows) f.window(...at(e, e.len / 2), ...e.n, y - pitch / 2, 1.1, 1.3, { ...o, depth: 0 }); }

    // two wings under one ridge, which turns with the house; hipped at the street corner
    const r = ridgeOf(W[4], Y[4], 0.52), K = [r[0], NORTH.a[1] + 5.9], X = [SE[0], K[1]], turn = K[1] - W[4][1];
    slope(f, C.roof, edge(W[4], at(FRONT, turn)), edge(r, K), eave, ridge, [[1.2, 5.4, 0.12, 0.45], [12.6, 15.8, 0.12, 0.45]], 0.5);
    slope(f, C.roof, edge(at(SIDE, K[0] - W[5][0]), SE), edge(K, X), eave, ridge, [[0.6, 5.2, 0.08, 0.42], [6.6, 10.4, 0.08, 0.36], [17, 22.6, 0.08, 0.42]], 0.5);
    { const q = [W[5][0] - 0.5, W[5][1] + 0.5]; f.tri(C.roof, V(q, eave), V(off(at(FRONT, turn), FRONT.n, 0.5), eave), V(K, ridge), [-1, 1.5, 0]); f.tri(C.roof, V(q, eave), V(off(at(SIDE, K[0] - W[5][0]), SIDE.n, 0.5), eave), V(K, ridge), [0, 1.5, 1]); }
    { const c = [Y[5][0] + 0.35, Y[5][1] - 0.35], a = V([c[0], Y[4][1]], yeave), b = V([NE[0], c[1]], yeave), j = V(c, yeave);
      f.quad(C.back, a, j, V(K, ridge), V(r, ridge), [1, 1.5, 0]); f.quad(C.roof, j, b, V(X, ridge), V(K, ridge), [0, 1.5, -1]); }
    { const a = off(W[4], FRONT.n, 0.5), d = [Y[4][0] + 0.35, Y[4][1]], s = [SE[0], SE[1] + 0.5], n = [NE[0], NE[1] - 0.35];
      f.tri(BRICK, V(a, eave), V(d, yeave), V(r, ridge), [0, 0, -1]); f.tri(BRICK, V(s, eave), V(n, yeave), V(X, ridge), [1, 0, 0]); f.quad(BRICK, V(W[4], eave - 8), V(Y[4], eave - 8), V(Y[4], yeave), V(W[4], eave), [0, 0, -1]); }
    for (const [x, z] of [[r[0] + 1.2, r[1] + 5], [r[0] + 1.4, r[1] + 11], [K[0] + 8, K[1] - 0.8], [K[0] + 16, K[1] - 0.8]]) chimney([x, z], 1.4, 0.9, ridge - 0.4, 1.1);
  }
}
