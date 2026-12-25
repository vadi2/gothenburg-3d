// The north side of the block Landsknekten in Haga, along Haga Nygata from Skolgatan to Östra Skansgatan: two landshövdingehus and the wooden corner house of 1859.
// Known from the city museum's programme: the wooden house of 1859, two floors, a neoclassical street front with carefully made pilasters; the two others of 1880 and 1881, with little decoration.
// Read off the programme's photo of Haga Nygata: the corner of Skolgatan with level boards, brackets, a band of upright boards over a smooth ground floor with flat arches, the door and the
// windows in the cut corner. Read off the city's aerial photo: windows towards Haga Nygata, roofs, ridges, chimneys, and which walls are pale and which dark with pale surrounds.
// Read off a photo of Skolgatan of 2022 (skanstorget-report in docs/reference/photos.md): the corner house's colours, painted brick, and its front there from the south end to the gate, with the awnings.
// Heights are the map's. Guesses: the other houses' exact colours, how many pilasters there are and where, the middle house below its upper windows, doors, what stands under the striped awning north of the gate,
// Östra Skansgatan and yards. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { awning } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { counter, eaves, floors, gable, meet, SHOP, skin, under, walls, way } from './haga-dragonen.js';
import { foot, slab, upright } from './haga-kanonen.js';
import { back, low } from './linne-east.js';
import { edge, ledge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), plaster = (h) => paint(h, 'ochre');
const RED = paint('#b0665a', 'copper'), TILE = paint('#b07c62', 'tile'), CHIM = paint('#a57a68', 'brick'), SASH = flat('#6b2f2b'), PIPE = flat('#c3b9ab');
const BLUE = flat('#4c5a5e'), BLACK = flat('#2c2f2d'), PANEL = flat('#363a37'), ORANGE = flat('#c4643f'), CLOTH = flat('#8d9db0'), PALE = flat('#e3e5e0'), STEP = paint('#a39c91', 'granite'), GATE = 9.3; // GATE = how far along Skolgatan the gate stands
const V = ([x, z], y) => [x, y, z], O = [-530, 995], place = (x, z) => [x - O[0], z - O[1]], ringOf = (list) => list.map(([x, z]) => place(x, z));
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length])), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// Every plan runs with the house on its left, from the north end of its western wall.
const WOOD = ringOf([[-560.5, 979.4], [-573.3, 1012.3], [-563.8, 1014.9], [-554.1, 989.8], [-532.3, 991.3], [-530.7, 981.6]]);
const MIDDLE = ringOf([[-530.7, 981.6], [-532.3, 991.3], [-522.5, 992.9], [-520.4, 982.5]]);
const CORNER = ringOf([[-520.4, 982.5], [-522.5, 992.9], [-514.2, 994.2], [-516.5, 1004.1], [-517.9, 1009.4], [-508, 1011.2], [-502.5, 987.8], [-505, 984]]);
const ANNEX = ringOf([[-524.5, 1003.1], [-525.6, 1007.9], [-517.9, 1009.4], [-516.5, 1004.1]]);
// The fronts on Haga Nygata, and how far along them the windows of the wooden house and of the corner house stand.
const NORTH = [WOOD, MIDDLE, CORNER].map((ring) => round(ring).at(-1)), along = (e, xs) => xs.map((x) => ((place(x, 0)[0] - e.a[0]) * e.len) / (e.b[0] - e.a[0]));
const AXES = [along(NORTH[0], [-533.2, -536.7, -539.7, -543.3, -548.5, -552.8, -555.1, -559]), along(NORTH[2], [-506.6, -509.1, -511.7, -514.3, -516.8, -519.3])];

export default [
  { name: 'Haga Nygata, south side from Skolgatan to Östra Skansgatan', at: [-552, 985], also: [[-526.5, 987], [-513, 989]], origin: O, heading: 0, door: place(-531, 980.6), build: (p, f, drop) => { wood(p, f, drop); middle(p, f, drop); corner(p, f, drop); }, fine: true,
    shops: [counter(NORTH[0], [1, 3].map((i) => AXES[0][i]), AXES[0][2], 2.7, 6.4), counter(NORTH[0], [4, 6].map((i) => AXES[0][i]), AXES[0][5], 2.7, 6.4), counter(NORTH[1], [3.6, 7.6], 5.7, 2.5, 8.4), counter(NORTH[2], [2, 4].map((i) => AXES[1][i]), AXES[1][3], 2.7, 9.1)] },
];

/* ---------- the wooden corner house, 1859 ---------- */
function wood(p, f, drop) {
  const WALL = flat('#a3a595'), SHADE = flat('#8f9182'), TRIM = flat('#e6e3d6'), y = 6.4, H = 9.6, BAND = 3.2;
  const E = round(WOOD), [west, south, yardE, yardS, party, north] = E;
  f.walls(WOOD, -drop, y, WALL);
  const plans = [
    { e: north, up: AXES[0], pil: along(north, [-535, -541.5, -545.9, -550.7, -557]), doors: [2, 5], shops: true },
    { e: west, up: spread(0.6, west.len - 0.6, 13), pil: [], doors: [4, 9], shops: false },
  ];
  for (const { e, up, pil, doors, shops } of plans) {
    const F = front(f, e); F.trim = TRIM;
    for (const t of up) { F.window(t, 3.85, 1.05, 1.6, { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.17, out: 0.05, depth: 0.1, lit: 0.42 }); F.hood(t, 5.63, 1.6, TRIM); }
    up.forEach((t, i) => {
      if (doors.includes(i)) return way(p, F, t, 1.1, 2.6);
      const s = low(p, e, t, shops ? 0.6 : 0.95); F.window(t, s, 1.05, 2.7 - s, { frame: TRIM, bar: SASH, bars: [1, shops ? 0 : 1], fw: 0.17, out: 0.05, depth: 0.1, lit: shops ? 0.8 : 0.42 });
    });
    // Pilasters over the upper floor, between a ledge and a plain beam under the eaves; on Östra Skansgatan only between groups of two or three windows.
    const list = pil.length ? pil : [3, 6, 9, 11].map((i) => (up[i - 1] + up[i]) / 2);
    for (const t of [0.2, ...list, e.len - 0.2]) { F.keep(t - 0.25, t + 0.25, BAND, y); f.pilaster(e, t, BAND + 0.15, 5.86, 0.3, 0.09, TRIM); }
    F.strips(0.22, 0.045, 0.4, BAND - 0.12, SHADE); F.strips(0.22, 0.045, BAND + 0.16, 5.84, SHADE);
    ledge(f, e, BAND - 0.1, BAND + 0.15, 0.16, TRIM); ledge(f, e, 5.86, y - 0.12, 0.06, TRIM); ledge(f, e, 5.8, 5.88, 0.13, TRIM); foot(p, F); F.drain(e === west ? 0.5 : e.len - 0.5, -drop, y - 0.2, PIPE, 0.14);
  }
  const K = mid(west.a, yardS.a), R1 = mid(south.a, south.b), R0 = mid(party.a, party.b), [[n0, c], [, w1]] = eaves(f, E, [5, 0], y, 0.5, TRIM, 0);
  const I = meet(yardE, yardS, 0.4), s0 = off(yardE.a, yardE.n, 0.4), e1 = off(yardS.b, yardS.n, 0.4);
  slab(f, TILE, V(n0, y), V(c, y), V(K, H), V(R0, H)); slab(f, TILE, V(c, y), V(w1, y), V(R1, H), V(K, H)); slab(f, TILE, V(s0, y), V(I, y), V(K, H), V(R1, H)); slab(f, TILE, V(I, y), V(e1, y), V(R0, H), V(K, H));
  under(f, TRIM, y, s0, yardE.a, yardE.b, I); under(f, TRIM, y, I, yardS.a, yardS.b, e1);
  gable(f, WALL, w1, s0, y, R1, H, south.n, [west.b, w1]); gable(f, WALL, e1, n0, y, R0, H, party.n, [north.a, n0]);
  back(f, E, [2, 3], [0.95, 3.85], { frame: TRIM, bar: SASH });
  for (const [x, z, w] of [[-549.1, 985.3, 0.9], [-542.7, 985.8, 0.8], [-537, 986.1, 1], [-560.6, 993, 0.8], [-565, 1004.4, 0.9], [-567.6, 1010.8, 0.9]]) f.chimney(...place(x, z), H - 0.6, H + 1.1, w, 0.7, CHIM);
}

/* ---------- the landshövdingehus in the middle ---------- */
function middle(p, f, drop) {
  const L = { band: 2.95, eave: 8.4, boards: flat('#d1cfc3'), shade: flat('#a5a397'), trim: flat('#e6e3d6'), clay: plaster('#b7ab99'), joint: null, party: [0, 2], streets: [3] }, H = 11.5, y = L.eave;
  const E = round(MIDDLE), [west, yard, east, north] = E, F = front(f, north), axes = [1.8, 3.6, 5.7, 7.6, 9.4]; F.trim = L.trim;
  walls(p, f, E, drop, L); floors(F, axes, [3.6, 5.95], L, 1.55);
  axes.forEach((t, i) => { if (i === 2) return way(p, F, t, 1.15, 2.4); const s = low(p, north, t, 0.6); F.window(t, s, 1.15, 2.5 - s, SHOP(L.clay, 1.15)); });
  skin(p, f, F, L); F.drain(0.2, -drop, y - 0.3, PIPE, 0.12);
  const [[n0, n1]] = eaves(f, E, [3], y, 0.55, L.trim), R0 = mid(east.a, east.b), R1 = mid(west.a, west.b), a = off(yard.a, yard.n, 0.4), b = off(yard.b, yard.n, 0.4);
  slab(f, TILE, V(n0, y), V(n1, y), V(R1, H), V(R0, H)); slab(f, TILE, V(a, y), V(b, y), V(R0, H), V(R1, H)); under(f, L.trim, y, a, yard.a, yard.b, b);
  gable(f, L.boards, n1, a, y, R1, H, west.n, [north.b, n1]); gable(f, L.boards, b, n0, y, R0, H, east.n, [north.a, n0]);
  back(f, E, [1], [0.95, 3.6, 5.95], { frame: L.trim, bar: SASH });
  for (const x of [-530.4, -523.4]) f.chimney(...place(x, 987.2), H - 0.6, H + 1.1, 0.9, 0.7, CHIM);
}

/* ---------- the landshövdingehus on the corner of Skolgatan ---------- */
/** Its ground floor on Skolgatan, from the south: windows under an orange awning, a glass door, the black gate, windows under a striped awning. */
function shopfront(p, f, F, L) {
  const e = F.e, pane = (t, w) => { const s = low(p, e, t, 0.6); F.window(t, s, w, 2.62 - s, { frame: L.clay, bar: BLACK, bars: [1, 1], fw: 0.06, out: 0.01, depth: 0.2, lit: 0.85 }); }, gap = (t, w) => { (F.gaps ??= []).push([t, w]); F.keep(t - w / 2, t + w / 2, -9, 2.8); };
  for (const t of [1.5, 3.6, 5.4]) pane(t, 0.95); for (const t of [12.3, 14.6, 16.9, 21.4]) pane(t, 1.45);
  for (const t of [7.3, 19.2]) { const y = p.ground(...at(e, t)) + 0.15; gap(t, 1.3); F.window(t, y, 1, 2.65 - y, { frame: L.clay, bar: BLACK, bars: [0, 0], fw: 0.08, out: 0.01, depth: 0.25, lit: 0.85 }); F.block(t, 1.4, y - 0.9, y, 0.35, STEP); }
  // The gate: two black leaves with raised panels.
  const g = p.ground(...at(e, GATE)) + 0.03, top = 2.78; gap(GATE, 2.3); F.block(GATE, 2.2, g - 0.6, top, 0.03, BLACK);
  for (const s of [-1, 1]) { const m = GATE + s * 0.55, D = front(f.fine, e); D.block(m, 1.02, g + 0.03, top - 0.06, 0.055, BLACK); for (const u of [-0.24, 0.24]) for (const [a, b] of [[0.12, 0.38], [0.44, 0.7], [0.76, 0.95]]) { const h = top - g; D.block(m + u, 0.34, g + a * h, g + b * h, 0.08, PANEL); } }
  F.lines(Array.from({ length: 18 }, (_, i) => 0.3 + i * 0.15), 0.018, flat('#b4ae9b')); // the joints of its painted brick
  awning(f, at(e, 3.45), e.n, 5.7, 3.05, 3.4, 0.7, ORANGE); awning(f, at(e, 14.6), e.n, 6.6, 3.05, 3.4, 0.7, CLOTH); // high enough to ride under where the street rises
  for (let i = 0; i < 6; i++) { const P = (u, d, y) => V(off(at(e, 11.85 + i * 1.1 + u), e.n, d), y); f.quad(PALE, P(0, 0.715, 3.065), P(0.55, 0.715, 3.065), P(0.55, 0.05, 3.415), P(0, 0.05, 3.415), [e.n[0], 2, e.n[1]]); f.quad(PALE, P(0, 0.715, 2.85), P(0.55, 0.715, 2.85), P(0.55, 0.715, 3.065), P(0, 0.715, 3.065), [e.n[0], 0, e.n[1]]); }
}

function corner(p, f, drop) {
  const L = { band: 3, eave: 9.1, boards: flat('#e6e1cd'), shade: flat('#b9b4a0'), trim: flat('#ece8da'), clay: plaster('#cfc9b6'), joint: null, party: [0, 4], streets: [5, 6, 7] }, FRIEZE = 3.65, H = 12.3, y = L.eave, S = [4, 6.55];
  const E = round(CORNER), [west, yardS, yardW, lower, south, east, cut, north] = E;
  walls(p, f, E, drop, L);
  for (const [e, ts, doors] of [[north, AXES[1], [3]], [east, spread(0.6, east.len - 0.8, 12), null], [cut, [cut.len / 2], [0]]]) {
    const F = front(f, e); F.trim = L.trim; floors(F, ts, S, { ...L, bar: BLUE }, 1.65);
    if (doors) ts.forEach((t, i) => { if (doors.includes(i)) return way(p, F, t, e === cut ? 1.35 : 1.15, 2.6); const s = low(p, e, t, 0.55); F.window(t, s, 1.15, 2.7 - s, { ...SHOP(L.clay, 1.15), bar: BLUE }); });
    else shopfront(p, f, F, L);
    // A band of upright boards between the ground floor and the first row of windows; level boards only above it.
    F.keep(0, e.len, 0, FRIEZE + 0.12); skin(p, f, F, L); for (let i = 1, n = Math.round(e.len / 0.3); i < n; i++) F.block((e.len * i) / n, 0.05, L.band + 0.24, FRIEZE, 0.02, L.shade);
    ledge(f, e, FRIEZE, FRIEZE + 0.1, 0.1, L.trim); if (e !== cut) F.drain(e === north ? e.len - 0.2 : 0.3, -drop, y - 0.3, PALE, 0.12);
  }
  const K = mid(meet(east, north, 0), yardS.b), R0 = mid(west.a, west.b), R1 = mid(south.a, south.b), [[s1, c0], [, c1], [, n1]] = eaves(f, E, L.streets, y, 0.6, L.trim, 0.9);
  const I = meet(yardS, yardW, 0.4), a = off(yardS.a, yardS.n, 0.4), b = off(lower.b, lower.n, 0.4), j = meet(yardW, lower, 0.4);
  slab(f, RED, V(s1, y), V(c0, y), V(K, H), V(R1, H)); slab(f, RED, V(c0, y), V(c1, y), V(K, H)); slab(f, RED, V(c1, y), V(n1, y), V(R0, H), V(K, H));
  slab(f, RED, V(a, y), V(I, y), V(K, H), V(R0, H)); slab(f, RED, V(I, y), V(j, y), V(b, y), V(R1, H), V(K, H));
  under(f, L.trim, y, a, yardS.a, yardS.b, I); under(f, L.trim, y, I, yardW.a, yardW.b, j); under(f, L.trim, y, j, lower.a, lower.b, b);
  gable(f, L.boards, n1, a, y, R0, H, west.n, [north.b, n1]); gable(f, L.boards, b, s1, y, R1, H, south.n, [east.a, s1]);
  back(f, E, [1, 2], [1, S[0], S[1]], { frame: L.trim, bar: BLUE });
  for (const [x, z, w] of [[-519.5, 988.3, 0.9], [-510.6, 989.2, 1], [-510.3, 997.2, 0.9], [-511.3, 1001.5, 0.9]]) f.chimney(...place(x, z), H - 0.6, H + 1.1, w, 0.7, CHIM);
  // The low wing across the yard, one slope up to the wall of the new house behind it.
  const A = round(ANNEX), [aw, as, ae, an] = A, h = 7.2, top = 9, o0 = off(an.a, an.n, 0.35), o1 = off(an.b, an.n, 0.35);
  f.walls(ANNEX, -drop, h, L.boards); slab(f, TILE, V(o0, h), V(o1, h), V(aw.b, top), V(as.b, top)); under(f, L.trim, h, o0, an.a, an.b, o1);
  upright(f, L.boards, aw.n, V(o1, h), V(aw.b, h), V(aw.b, top)); upright(f, L.boards, ae.n, V(o0, h), V(as.b, h), V(as.b, top)); upright(f, L.boards, as.n, V(as.a, h), V(as.b, h), V(as.b, top), V(as.a, top));
  back(f, A, [3], [1.1, 4.4], { frame: L.trim, bar: SASH });
}
