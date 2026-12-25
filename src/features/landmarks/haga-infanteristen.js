// The north part of the block Infanteristen in Haga: Haga Nygata 27 and 29, the wooden houses at Husargatan 19 and 21 and at Skolgatan 18 and 20, and the oldest part of the school Östra Hagaskolan.
// Known from the city museum's programme: no. 29 a landshövdingehus of 1877; no. 21 of 1847, two floors with a front gable; the three other wooden houses of the 1860s; the school of 1827, a floor higher since 1872.
// Read off the programme's photo of Skolgatan: the school's dark upright boards over a foot of rough stones, its white windows with their heights, the wide eaves, the boxed pipes, the gate at its north
// end; the pale front and the narrow windows of no. 20. Read off the city's aerial photo: which roofs are two houses deep, ridges, chimneys, the front gable, the windows towards Haga Nygata.
// Guesses: all colours but pale and dark, no. 27 being one of the new houses of 1985 to 1989, the fronts on Husargatan, no. 18, ground floors, doors and yards.
import { paint } from '../../core/landmark-kit.js';
import { front, spread } from './haga-corners.js';
import { counter, eaves, floors, gable, meet, SHOP, skin, under, walls, way } from './haga-dragonen.js';
import { foot, slab, upright } from './haga-kanonen.js';
import { back, low } from './linne-east.js';
import { edge, ledge, off } from './linne-row.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick');
const TILE = paint('#c2805d', 'tile'), CHIM = brick('#a57a68'), RUBBLE = paint('#837d73', 'rubble'), WHITE = flat('#e9e6dc'), SASH = flat('#6b2f2b'), PIPE = flat('#c3b9ab');
const V = ([x, z], y) => [x, y, z], O = [-470, 1020], place = (x, z) => [x - O[0], z - O[1]], ringOf = (list) => list.map(([x, z]) => place(x, z));
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length])), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// Every plan runs with the house on its left, from the north end of its western wall.
const CORNER = ringOf([[-455.5, 987.7], [-456.6, 999.7], [-444.7, 1000.5], [-446.6, 1010.8], [-436.4, 1013.5], [-431.5, 993], [-434, 989.6]]);
const NEW = ringOf([[-472.1, 986.7], [-473.1, 998.1], [-468.2, 998.3], [-468.1, 999.6], [-462.9, 1000], [-462.7, 999.1], [-456.6, 999.7], [-455.5, 987.7]]);
// Windows towards Haga Nygata, as metres along the front.
const along = (ring, xs) => { const e = round(ring).at(-1); return xs.map((x) => ((place(x, 0)[0] - e.a[0]) * e.len) / (e.b[0] - e.a[0])); };
const AXES = [along(CORNER, [-436.1, -438.5, -440.8, -443, -445.4, -447.75, -450.1, -452.45, -454.75]), along(NEW, [-458.2, -460.25, -463.2, -466.25, -469.3, -471.25])];
const NORTH = [CORNER, NEW].map((ring) => round(ring).at(-1));

/* The wooden houses. `street`: the front from left to right as seen from the street; `parts`: how far along it each part of the house reaches and how deep it is; y: the eaves;
 * k: how steep; lower and upper: [sill, height] of the windows; ts: where they are; doors: which of them is a door. */
const HOUSES = [
  { at: [-447, 1025], street: [[-442.6, 1038.5], [-436.7, 1014.5]], parts: [[12.5, 13.3], [Infinity, 10.8]], y: 6.6, k: 0.6, wall: '#d3c6a0', shade: '#b0a583', lower: [1.2, 1.6], upper: [4.2, 1.6], ts: (L) => spread(0.6, L - 0.6, 10), doors: [2, 7], chimneys: [2.6, 9.4, 15.4, 20.6] },
  { at: [-450, 1047], street: [[-447.7, 1056.2], [-443.8, 1040.1]], parts: [[5.9, 11.6], [Infinity, 10.2]], ridge: 5.4, y: 6.2, k: 0.62, wall: '#c6cbbd', shade: '#a3a89a', lower: [1.1, 1.55], upper: [3.95, 1.5], ts: () => [1.5, 3.9, 6.3, 8.3, 10.3, 12.7, 15.1], doors: [3], pediment: [8.3, 4.7], chimneys: [5.4, 11.2] },
  { at: [-493, 1026], street: [[-502.3, 1019.2], [-505.2, 1031.5]], parts: [[Infinity, 12.4]], y: 5.95, k: 0.55, wall: '#dcd8c8', shade: '#b9b5a6', lower: [1.05, 1.4], upper: [3.5, 1.4], ts: (L) => spread(0.5, L - 0.5, 7), doors: [5], chimneys: [3, 9.6] },
  { at: [-492, 1012], street: [[-499, 1005.1], [-502.3, 1019.2]], parts: [[Infinity, 12.4]], y: 6.25, k: 0.55, wall: '#cfb98a', shade: '#ac9971', lower: [1.05, 1.5], upper: [3.75, 1.5], ts: (L) => spread(0.6, L - 0.6, 7), doors: [3], chimneys: [2.6, 11] },
  { at: [-503, 1045], street: [[-505.2, 1031.5], [-510.9, 1055.3]], parts: [[Infinity, 10.1]], y: 6.95, k: 0.62, wall: '#5e3a31', shade: '#47302a', lower: [1.5, 2], upper: [4.7, 1.7], ts: (L) => spread(0.4, L - 0.6, 10), gate: 0, doors: [], school: true, chimneys: [6, 17] },
];

export default [
  { name: 'Haga Nygata, south side west of Husargatan', at: [-444, 995], also: [[-465, 993]], origin: O, heading: 0, door: place(-450, 987.4), build: (p, f, drop) => { corner(p, f, drop); modern(p, f, drop); },
    shops: [counter(NORTH[0], [1, 2].map((i) => AXES[0][i]), AXES[0][3], 2.7, 9.2), counter(NORTH[0], [5, 7].map((i) => AXES[0][i]), AXES[0][6], 2.7, 9.2)] },
  { name: 'Husargatan 19 and 21', at: HOUSES[0].at, also: [HOUSES[1].at], origin: O, heading: 0, door: place(-440, 1028), build: (p, f, drop) => HOUSES.slice(0, 2).forEach((h) => wooden(p, f, drop, h)) },
  { name: 'Skolgatan 18 and 20, Östra Hagaskolan', at: HOUSES[2].at, also: [HOUSES[4].at], origin: O, heading: 0, door: place(-504, 1024), build: (p, f, drop) => HOUSES.slice(2).forEach((h) => wooden(p, f, drop, h)) },
];

/* ---------- Haga Nygata 29, 1877 ---------- */
function corner(p, f, drop) {
  const L = { band: 3.05, eave: 9.2, boards: flat('#cfd0c2'), shade: flat('#a3a497'), trim: flat('#e5e4d8'), clay: brick('#b98c70'), party: [0], streets: [4, 5, 6] }, H = 12.5, y = L.eave, S = [3.85, 6.7];
  const E = round(CORNER), [west, yardS, yardW, south, east, cut, north] = E;
  walls(p, f, E, drop, L);
  for (const [e, ts, doors] of [[north, AXES[0], [3, 6]], [east, spread(0.5, east.len - 0.5, 8), [4]], [cut, [cut.len / 2], [0]]]) {
    const F = front(f, e); F.trim = L.trim; floors(F, ts, S, L, 1.65);
    ts.forEach((t, i) => { if (doors.includes(i)) return way(p, F, t, 1.15, 2.6); const s = low(p, e, t, 0.6); F.window(t, s, 1.15, 2.7 - s, SHOP(L.clay, 1.15)); });
    skin(p, f, F, L); if (e !== cut) F.drain(e === north ? e.len - 0.2 : 0.25, -drop, y - 0.3, PIPE, 0.12);
  }
  const K = mid(meet(east, north, 0), yardS.b), R0 = mid(west.a, west.b), R1 = mid(south.a, south.b), [[s1, c0], [, c1], [, n1]] = eaves(f, E, L.streets, y, 0.55, L.trim);
  const I = meet(yardS, yardW, 0.4), a = off(yardS.a, yardS.n, 0.4), b = off(yardW.b, yardW.n, 0.4);
  slab(f, TILE, V(s1, y), V(c0, y), V(K, H), V(R1, H)); slab(f, TILE, V(c0, y), V(c1, y), V(K, H)); slab(f, TILE, V(c1, y), V(n1, y), V(R0, H), V(K, H));
  slab(f, TILE, V(a, y), V(I, y), V(K, H), V(R0, H)); slab(f, TILE, V(I, y), V(b, y), V(R1, H), V(K, H));
  under(f, L.trim, y, a, yardS.a, yardS.b, I); under(f, L.trim, y, I, yardW.a, yardW.b, b);
  gable(f, L.boards, n1, a, y, R0, H, west.n, [north.b, n1]); gable(f, L.boards, b, s1, y, R1, H, south.n, [east.a, s1]);
  back(f, E, [1, 2], [1, S[0], S[1]], { frame: L.trim, bar: SASH });
  for (const [x, z, w] of [[-453.6, 994, 1.3], [-447.4, 994.4, 0.9], [-441.6, 995, 0.9], [-440, 1003, 0.9], [-441.6, 1009.4, 0.9]]) f.chimney(...place(x, z), H - 0.9, H + 1, w, 0.7, CHIM);
}

/* ---------- Haga Nygata 27, probably of the 1980s ---------- */
function modern(p, f, drop) {
  const L = { band: 3.05, eave: 9.4, boards: flat('#dfdfd8'), shade: flat('#b8b8b0'), trim: flat('#eeeee8'), clay: paint('#c5c2b8', 'ochre'), joint: null, party: [0, 6], streets: [7] }, H = 12.7, y = L.eave, S = [3.95, 6.85];
  const E = round(NEW), west = E[0], east = E[6], north = E[7], F = front(f, north), ts = AXES[1]; F.trim = L.trim;
  walls(p, f, E, drop, L); floors(F, ts, S, L, 1.5);
  ts.forEach((t, i) => { if (i === 2) return way(p, F, t, 1.2, 2.5); const s = low(p, north, t, 0.9); F.window(t, s, 1.1, 2.5 - s, { frame: L.trim, bar: SASH, bars: [1, 1], fw: 0.13, out: 0.05, depth: 0.12, lit: 0.45 }); });
  skin(p, f, F, L); F.drain(0.2, -drop, y - 0.3, PIPE, 0.12);
  // One slope to the yard, over the steps in the wall below it.
  const [[n0, n1]] = eaves(f, E, [7], y, 0.5, L.trim), yard = edge(place(-473.2, 999.6), place(-456.6, 1000.3)), a = off(yard.a, yard.n, 0.4), b = off(yard.b, yard.n, 0.4), R0 = mid(north.a, yard.b), R1 = mid(north.b, yard.a);
  slab(f, TILE, V(n0, y), V(n1, y), V(R1, H), V(R0, H)); slab(f, TILE, V(a, y), V(b, y), V(R0, H), V(R1, H));
  under(f, L.trim, y, a, ...[1, 2].map((i) => E[i].a), E[2].b); under(f, L.trim, y, a, E[3].a, E[4].a, b); under(f, L.trim, y, E[4].a, E[5].a, E[5].b, b);
  gable(f, L.boards, n1, a, y, R1, H, west.n, [north.b, n1]); gable(f, L.boards, b, n0, y, R0, H, east.n, [north.a, n0]);
  back(f, E, [1, 3, 5], [1, ...S], { frame: L.trim, bar: SASH });
  for (const x of [-469, -463.4]) f.chimney(...place(x, 993.6), H - 0.6, H + 0.8, 0.6, 0.6, CHIM);
}

/* ---------- a wooden house in two floors under a saddle roof ---------- */
function wooden(p, f, drop, h) {
  const [a, b] = h.street.map((q) => place(...q)), street = edge(a, b), L = street.len, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], P = (s, d) => [a[0] + u[0] * s - street.n[0] * d, a[1] + u[1] * s - street.n[1] * d];
  const WALL = flat(h.wall), SHADE = flat(h.shade), { y, k } = h, OUT = 0.5, parts = h.parts.map(([to, deep], i) => ({ s0: i ? h.parts[i - 1][0] : 0, s1: Math.min(to, L), deep, r: h.ridge ?? deep / 2 })), H = (r) => y + k * (r + OUT);
  // The plan: the street, then back along the yard; the walls between two parts of different depth belong to it.
  const ring = [a, b, ...parts.toReversed().flatMap((q) => [P(q.s1, q.deep), P(q.s0, q.deep)])], E = round(ring), F = front(f, E[0]), ts = h.ts(L);
  F.trim = WHITE; f.walls(ring, -drop, y, WALL);
  const pane = (t, sill, high, w = 1) => { F.window(t, sill, w, high, { frame: WHITE, bar: WHITE, bars: [1, high > 1.6 ? 2 : 1], fw: 0.13, out: 0.05, depth: 0.1, lit: 0.42 }); F.hood(t, sill + high + 0.14, w + 0.45, h.school ? SHADE : WHITE); };
  ts.forEach((t, i) => {
    pane(t, ...h.upper);
    if (i === h.gate || h.doors.includes(i)) return way(p, F, t, i === h.gate ? 1.5 : 1.05, h.lower[0] + h.lower[1] - 0.3);
    const s = low(p, E[0], t, h.lower[0]); pane(t, s, h.lower[0] + h.lower[1] - s);
  });
  if (h.school) for (const i of [1, 2, 3, 5, 7, 9]) { const t = (ts[i - 1] + ts[i]) / 2; F.block(t, 0.24, p.ground(...P(t, 0)) + 0.6, h.lower[0] + h.lower[1] + 0.7, 0.16, SHADE); } // boxes round pipes
  if (!h.pediment) F.drain(L - 0.3, -drop, y - 0.2, PIPE, 0.14);
  const base = h.school ? 0.75 : 0.4; F.strips(0.3, 0.06, 0.3, y - 0.3, SHADE); foot(p, F, RUBBLE, base); ledge(f, E[0], y - 0.32, y - 0.15, 0.1, h.school ? SHADE : WHITE);
  // Roof: a slope to the street, one to the yard for each part, and what shows between two parts.
  const [[e0, e1]] = eaves(f, E, [0], y, OUT, h.school ? SHADE : WHITE, 0), eave = (s) => (s === 0 ? e0 : s === L ? e1 : P(s, -OUT));
  parts.forEach((q, i) => {
    const top = H(q.r), R = (s) => V(P(s, q.r), top), Y = (s) => V(P(s, q.deep + 0.4), y);
    slab(f, TILE, V(eave(q.s0), y), V(eave(q.s1), y), R(q.s1), R(q.s0)); slab(f, TILE, Y(q.s1), Y(q.s0), R(q.s0), R(q.s1)); under(f, WHITE, y, P(q.s0, q.deep), P(q.s1, q.deep), P(q.s1, q.deep + 0.4), P(q.s0, q.deep + 0.4));
    if (!i) gable(f, WALL, P(0, q.deep + 0.4), e0, y, P(0, q.r), top, [-u[0], -u[1]], [a, e0]);
    if (i === parts.length - 1) gable(f, WALL, e1, P(L, q.deep + 0.4), y, P(L, q.r), top, u, [b, e1]);
    const n = parts[i + 1]; if (n) upright(f, WALL, u, R(q.s1), Y(q.s1), V(P(q.s1, n.deep + 0.4), y), V(P(q.s1, n.r), H(n.r)));
  });
  if (h.pediment) {
    const [c, w] = h.pediment, top = H(parts[0].r) - 0.25, deep = (top - y) / k - OUT, tip = V(P(c, -OUT), top), end = V(P(c, deep), top), sides = [c - w - 0.35, c + w + 0.35].map((s) => V(P(s, -OUT), y));
    slab(f, TILE, sides[0], tip, end); slab(f, TILE, tip, sides[1], end);
    const rise = (s) => y + ((top - y) * (w + 0.35 - Math.abs(s - c))) / (w + 0.35);
    upright(f, WALL, street.n, V(P(c - w - 0.35, 0), y), V(P(c + w + 0.35, 0), y), V(P(c, 0), top)); for (const s of [c - w - 0.35, c + w + 0.35]) f.quad(WHITE, V(P(s, -OUT), y - 0.02), tip, V(P(c, 0), top), V(P(s, 0), y - 0.02), [0, -1, 0]);
    for (const s of [c - 1.1, c + 1.1]) f.window(...P(s, 0), ...street.n, y + 0.45, 0.85, Math.min(1.35, rise(s) - y - 0.9), { frame: WHITE, bar: WHITE, bars: [1, 1], fw: 0.12, out: 0.05, depth: 0.1, lit: 0.42 });
    F.drain(0.3, -drop, y - 0.2, PIPE, 0.14);
  }
  // The ends: battens up to the roof; the school's south end, open to the schoolyard, has windows as well.
  for (const [e, q, deep] of [[E[1], parts.at(-1), (t) => t], [E.at(-1), parts[0], (t) => parts[0].deep - t]]) {
    const G = front(f, e), top = H(q.r), roof = (t) => { const d = deep(t); return Math.min(y + k * (d + OUT), y + ((top - y) * (q.deep + 0.4 - d)) / (q.deep + 0.4 - q.r)); }, open = h.school && e === E[1];
    if (open) { for (const t of spread(0.4, e.len - 0.4, 3)) for (const [sill, high] of [h.lower, h.upper]) G.window(t, sill, 1, high, { frame: WHITE, bar: WHITE, bars: [1, 2], fw: 0.13, out: 0.05, depth: 0.1, lit: 0.42 }); G.window(e.len / 2, y + 0.7, 0.9, 1.1, { frame: WHITE, bar: WHITE, bars: [1, 1], fw: 0.12, out: 0.05, depth: 0.1, lit: 0.3 }); }
    G.strips(0.3, 0.06, 0.3, y - 0.1, SHADE); foot(p, G, RUBBLE, base);
    for (let i = 1, n = Math.round(e.len / 0.3); i < n; i++) { const t = (i * e.len) / n; if (!open || Math.abs(t - e.len / 2) > 0.65) G.block(t, 0.06, y - 0.1, roof(t) - 0.06, 0.02, SHADE); }
  }
  back(f, E, E.map((_, i) => i).filter((i) => i > 1 && i < E.length - 1 && E[i].len > 3.4), [h.lower[0], h.upper[0]], { frame: WHITE, bar: WHITE });
  for (const s of h.chimneys) { const q = parts.find((r) => s < r.s1), [x, z] = P(s, q.r); f.chimney(x, z, H(q.r) - 0.6, H(q.r) + 1.1, 0.9, 0.7, CHIM); }
}
