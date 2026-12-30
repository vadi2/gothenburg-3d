// The block Kaptenen in Haga, between Haga Östergata, Kaponjärgatan and Haga Nygata: nine brick houses round two yards, built in 1898 by O. A. Burman
// after drawings by I. Burman.
// Known from the city museum's programme: year, builder, nine houses, four to five floors, fronts of brick in slightly different colours.
// Read off the city's aerial photo: the fire walls that part the houses, four floors with seven windows on the north fronts, the steep lower slope of the
// roofs, red sheet on all nine houses, a little more orange on the two in the east. Read off two photos of the city guide: the walls, windows, bands and
// ground floor of the north-west corner, the south front and the south-east corner, and the colour of the south-west corner.
// Guesses: heights to about a metre, the walls of the other five houses (NOT_SEEN below), all their doors, and the yards. Names and signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { awning } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { shop } from './haga-linne.js';
import { back, door, shell } from './linne-east.js';
import { edge, ledge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), flat = (h) => paint(h, 0);
const O = [-588, 940], plan = (ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);
const SHEET = sheet('#a0655f'), SKIRT = sheet('#7d413f'), WARM = sheet('#a26a55'), YARD = plaster('#b7b3a8'), GREY = plaster('#c2bdb0'), WHITE = plaster('#e4e0d6'), PIPE = flat('#4b4f55'), CHIM = brick('#96625a');
const STRIPE = flat('#2d2e31'), OAK = paint('#5a3a2a', 'wood');
const EAVE = 13.5, SHOPS = 3.75, SILLS = [4.75, 7.85, 10.85], TALL = 1.75, FLAT = 0.1; // eaves, top of the ground floor, window sills, height of a window, and how flat their arches are
const ROOF = [[0.75, 1.35], [4.1, 3.3]]; // steep over the eaves, then flatter: [distance in from the wall, height]. Further in, the south-west corner's short wall folds

/** A front: `cols` windows a floor on `wall`; `side` = the brick round and over them, `arches`, `lead` = the brick over the openings and the sheet of the sills, `band` = level courses, `low` = the ground floor's wall. */
const LOOKS = {
  yellow: { wall: brick('#d3b38c'), fleck: [brick('#b99373'), brick('#e2c8a0')], side: brick('#dfc095'), sash: flat('#42312c'), band: brick('#b28a74'), bands: [-0.35, 0.75], low: brick('#a86f60'), teeth: brick('#dfc095'), panes: flat('#5f2622') },
  // Warm yellow brick with red-brown arches on the openings and courses between them; sills of grey sheet, but of brick on the top floor.
  amber: { wall: brick('#cdaa7e'), sash: flat('#62574a'), sill: brick('#b38568'), arches: [brick('#94614f'), brick('#c08a60'), brick('#87584a')], lead: sheet('#83888a'), red: flat('#7d3029'), stripes: 1, low: GREY },
  orange: { wall: brick('#bf8570'), sash: flat('#2c3137'), band: brick('#83767a'), bands: [-0.75, 1.3], sill: brick('#b07863'), low: GREY },
  pink: { wall: brick('#b2807a'), sash: flat('#5b2d2a'), sill: brick('#a2706a'), low: GREY },
  // NOT_SEEN in any photo from the street: shades between those of the houses beside them.
  tan: { wall: brick('#bd9c80'), side: brick('#a98272'), sash: flat('#42312c'), low: brick('#a27768') },
  brown: { wall: brick('#a57a6a'), sash: flat('#42312c'), band: brick('#c4ab8b'), bands: [-0.75, 1.3], sill: brick('#93695b'), low: brick('#8f675a') },
  sand: { wall: brick('#c4ab8b'), side: brick('#b28a74'), sash: flat('#42312c'), low: brick('#9c7567') },
  russet: { wall: brick('#b5806c'), sash: flat('#42312c'), sill: brick('#a57261'), low: brick('#9c6c5c') },
};

// Each house's outline runs with the house on its left: street fronts, then party walls and yard. `street` gives the number of windows of a front, `party` the
// fire walls, `cut` the cut corner. Two outlines on the map hold more than one house.
const A = [-603.9, 925.3], B = [-606.6, 936.8], C = [-609.2, 948.1], MID = [-585.5, 940], EAST = [-564.5, 939.8]; // where fire walls meet the streets, and the middle of the wing
const HOUSES = {
  northWest: { look: 'yellow', ring: [[-597.3, 907.5], [-600.3, 909.9], A, [-593.5, 927.8], [-592.3, 920.6], [-581.9, 920], [-581.1, 908.9]], street: { 1: 7, 6: 7 }, cut: 0, party: [2, 5], doors: { 1: [1, 3], 6: [4] }, green: 1 },
  westNorth: { look: 'tan', ring: [A, B, [-592.3, 940.2], MID, [-585.2, 933.5], [-594.7, 933.2], [-593.5, 927.8]], street: { 0: 5 }, party: [1, 2, 3, 6], doors: { 0: [2] } },
  westSouth: { look: 'brown', ring: [B, C, [-598.2, 950.7], [-596.9, 945], [-585.8, 946.1], MID, [-592.3, 940.2]], street: { 0: 5 }, party: [1, 4, 5, 6], doors: { 0: [2] } },
  southWest: { look: 'pink', ring: [C, [-612.7, 962.9], [-610.9, 966], [-594.8, 969.2], [-593.2, 959], [-601, 957.3], [-598.2, 950.7]], street: { 0: 6, 2: 7 }, cut: 1, party: [3, 6], doors: { 0: [2] } },
  south: { look: 'amber', ring: [[-594.8, 969.2], [-584, 970], [-583.4, 958.7], [-593.1, 958.5]], street: { 0: 5 }, party: [1, 3], doors: { 0: [0] } },
  southEast: { look: 'orange', ring: [[-584, 970], [-569.4, 971.1], [-566.3, 968.6], [-565.4, 953.1], [-575.4, 952.5], [-575.8, 960], [-583.4, 959.6]], street: { 0: 6, 2: 7 }, cut: 1, party: [3, 6], doors: { 2: [3] }, raspberry: 1 },
  eastSouth: { look: 'brown', warm: 1, ring: [[-565.4, 953.1], EAST, MID, [-585.8, 946.1], [-576.5, 946.5], [-576.5, 952.4]], street: { 0: 6 }, party: [1, 2, 5], doors: { 0: [3] } },
  eastNorth: { look: 'russet', warm: 1, ring: [EAST, [-563.7, 928.1], [-575.4, 927.5], [-575.6, 934], [-585.2, 933.5], MID], street: { 0: 5 }, party: [1, 4, 5], doors: { 0: [2] } },
  northEast: { look: 'sand', ring: [[-563.7, 928.1], [-562.7, 912.6], [-565.5, 909.9], [-581.1, 908.9], [-581.9, 920], [-574.2, 920.2], [-574.3, 927.6]], street: { 0: 7, 2: 7 }, cut: 1, party: [3, 6], doors: { 2: [3] } },
};
const SOUTH = edge(...plan(HOUSES.south.ring)), AXES = spread(0.45, SOUTH.len - 0.45, HOUSES.south.street[0]);
const block = (name, where, door, ...houses) => ({ name, at: where, origin: O, heading: 0, door: [door[0] - O[0], door[1] - O[1]], build: (p, f, drop) => houses.forEach((h) => house(p, f, drop, HOUSES[h])), fine: houses.includes('south') });

export default [
  block('Haga, block of 1898, west side', [-605, 935], [-607.9, 942.5], 'northWest', 'westNorth', 'westSouth', 'southWest'),
  block('Haga, block of 1898, north-east corner', [-570, 915], [-573.3, 909.4], 'northEast'),
  block('Haga, block of 1898, east side', [-570, 940], [-564.1, 934], 'eastNorth', 'eastSouth'),
  block('Haga, block of 1898, south-east corner', [-570, 965], [-565.8, 960.8], 'southEast'),
  // The shop behind its door and the two windows under the striped awnings; the name hangs between the door and the ledge.
  { ...block('Haga, block of 1898, south side', [-589, 964], [-593.7, 969.3], 'south'), shops: [counter(SOUTH, AXES.slice(1, 3), AXES[0], 3.1, EAVE, true, { y: 3.27, out: 0.08 })] },
];

/** Fire wall over the roof along a party wall that runs from a street to a yard or on to another house. */
function fire(f, e, ends) {
  const T = 0.18, over = 0.4, P = (t, y, d) => { const [x, z] = off(at(e, t), e.n, d); return [x, y, z]; }, L = e.len, half = L / 2;
  const line = [[0, ends[0] ? 0 : ROOF[1][1]]]; // [distance, height over the eaves]: up from a street or yard end, level into another house
  if (ends[0]) for (const [d, h] of ROOF) if (d < (ends[1] ? half : L)) line.push([d, h]);
  if (ends[1]) for (const [d, h] of [...ROOF].reverse()) if (d < (ends[0] ? half : L)) line.push([L - d, h]);
  line.push([L, ends[1] ? 0 : ROOF[1][1]]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [[t0, h0], [t1, h1]] = [line[i], line[i + 1]], y0 = EAVE + h0, y1 = EAVE + h1;
    f.quad(SKIRT, P(t0, y0 + over, -T), P(t1, y1 + over, -T), P(t1, y1 + over, T), P(t0, y0 + over, T), [0, 1, 0]);
    for (const s of [-1, 1]) f.quad(SKIRT, P(t0, y0 - 0.2, s * T), P(t1, y1 - 0.2, s * T), P(t1, y1 + over, s * T), P(t0, y0 + over, s * T), [e.n[0] * s, 0, e.n[1] * s]);
  }
}

/** Single bricks and pairs in other shades, strewn over a front above the ground floor and between its windows (`cols` at `w` wide). */
function flecks(f, e, hexes, cols, w, bands) {
  const n = Math.round(e.len * 14), N = [e.n[0], 0, e.n[1]], P = (t, y) => { const [x, z] = off(at(e, t), e.n, 0.012); return [x, y, z]; };
  for (let i = 0; i < n; i++) {
    const a = (i * 0.618034) % 1, b = (i * 0.754878) % 1, t = 0.2 + a * (e.len - 0.75), y = SHOPS + 0.5 + Math.floor(b * 118) * 0.078;
    if (cols.some((c) => Math.abs(c - t - 0.2) < w) && SILLS.some((s) => y > s - 0.2 && y < s + TALL + 0.35) || SILLS.some((s) => bands.some((d) => y > s + d - 0.07 && y < s + d + 0.23))) continue;
    const l = i % 3 ? 0.24 : 0.36; f.quad(hexes[i % 5 ? 0 : 1], P(t, y), P(t + l, y), P(t + l, y + 0.068), P(t, y + 0.068), N);
  }
}

/** The bar across a window, set back with its glass. In `fine`: the window would cut it away as if it were wall. */
function crossbar(f, e, t, w, y, hex) {
  const P = (u, h) => { const [x, z] = off(at(e, t + u), e.n, -0.13); return [x, h, z]; };
  f.fine.quad(hex, P(-w / 2, y), P(w / 2, y), P(w / 2, y + 0.09), P(-w / 2, y + 0.09), [e.n[0], 0, e.n[1]]);
}

/** A white awning with dark stripes that lie just over its canvas and flap. */
function striped(f, e, t) {
  const [y0, y1, out, W, d] = [2.5, 3.1, 0.75, 0.24, 0.006], P = (u, y, q) => { const [x, z] = off(at(e, t + u), e.n, q); return [x, y, z]; };
  awning(f, at(e, t), e.n, 7 * W, y0, y1, out, WHITE);
  for (const k of [-2, 0, 2]) { const a = (k - 0.5) * W, b = a + W; f.quad(STRIPE, P(a, y0 + d, out + d), P(b, y0 + d, out + d), P(b, y1 + d, 0.05 + d), P(a, y1 + d, 0.05 + d), [e.n[0], 0.8, e.n[1]]); f.quad(STRIPE, P(a, y0 - 0.2, out + d), P(b, y0 - 0.2, out + d), P(b, y0 + d, out + d), P(a, y0 + d, out + d), [e.n[0], 0, e.n[1]]); }
}

/** Red-brown arches of brick on end that lie right on the openings, every other brick lighter, under a flat darker course; dark courses run between them, one more under the sills. */
function arches(f, F, cols, w, [red, light, dark], sill) {
  const e = F.e, N = [e.n[0], 0, e.n[1]], P = (t, y, d) => { const [x, z] = off(at(e, t), e.n, d); return [x, y, z]; }, n = 13, H = 0.36;
  for (const y of SILLS) {
    for (const t of cols) {
      const Q = (i, h) => { const u = (i / n) * 2 - 1; return P(t + u * (w / 2 + 0.03) * (1 + h * 0.45), y + TALL - FLAT * u * u + h, 0.02); };
      for (let i = 0; i < n; i++) { f.quad(i % 2 ? light : red, Q(i, 0.01), Q(i + 1, 0.01), Q(i + 1, H), Q(i, H), N); f.quad(dark, Q(i, H), Q(i + 1, H), Q(i + 1, H + 0.12), Q(i, H + 0.12), N); }
      F.keep(t - w * 0.62, t + w * 0.62, y + TALL - 0.2, y + TALL + 0.5);
    }
    F.lines([y + TALL - 0.04], 0.22, dark); F.lines([y - 0.3], 0.07, sill);
  }
}

function house(p, f, drop, { look, ring, street, cut, party, doors, warm, green, raspberry }) {
  const K = LOOKS[look], plain = K.low === GREY, fronts = Object.keys(street).map(Number), yard = ring.map((_, i) => i).filter((i) => i !== cut && !party.includes(i) && !fronts.includes(i));
  // The map's outlines run into each other's corners by centimetres, so all nine stand on the block's own plan.
  const E = shell(p, f, plan(ring), -drop, EAVE, ROOF, { wall: K.wall, side: YARD, foot: K.low, footTop: SHOPS, roof: warm ? WARM : SHEET, party, yard });
  const free = (k) => !party.includes((k + E.length) % E.length); for (const i of party) fire(f, E[i], [free(i - 1), free(i + 1)]);
  const o = { frame: K.side ?? K.wall, bar: K.sash, bars: [1, K.arches ? 0 : 1], fw: K.side ? 0.17 : 0.05, out: 0.03, depth: 0.2, lit: 0.4, arch: 0.1 }, glass = { ...o, frame: K.panes ?? K.low, bar: K.panes ?? K.sash, fw: 0.06, arch: undefined };
  for (const i of [...fronts, ...(cut === undefined ? [] : [cut])]) {
    const e = E[i], F = front(f, e), corner = i === cut, cols = corner ? [e.len / 2] : spread(0.45, e.len - 0.45, street[i]), W = 0.98;
    for (const t of cols) for (const y of SILLS) { F.window(t, y, W, TALL, o); if (!K.lead || y === SILLS[2]) F.block(t, W + 0.3, y - 0.17, y - 0.04, 0.09, K.sill ?? o.frame); else { F.block(t, W + 0.16, y - 0.09, y - 0.05, 0.19, K.lead); }
      if (K.arches) crossbar(f, e, t, W, y + 1.1, K.sash);
      if (K.side) F.block(t, W + 0.34, y + TALL + 0.12, y + TALL + 0.34, 0.035, K.side); }
    if (K.arches) arches(f, F, cols, W, K.arches, K.sill);
    for (const d of K.bands ?? []) F.lines(SILLS.map((y) => y + d), 0.23, K.band);
    if (K.fleck) flecks(f, e, K.fleck, cols, W / 2 + 0.5, K.bands);
    // Ground floor: grey plaster under a white ledge on Haga Nygata, brick under a small toothed cornice elsewhere; a painted foot.
    if (plain) { ledge(f, e, SHOPS - 0.3, SHOPS, 0.12, WHITE); ledge(f, e, SHOPS, SHOPS + 0.16, 0.28, WHITE); ledge(f, e, SHOPS + 0.16, SHOPS + 0.2, 0.3, PIPE); }
    else { ledge(f, e, SHOPS + 0.05, SHOPS + 0.17, 0.12, K.low); if (K.teeth) F.brackets(SHOPS - 0.1, SHOPS + 0.05, 0.42, 0.16, 0.1, K.teeth); ledge(f, e, -drop, Math.max(...[0, e.len].map((t) => p.ground(...at(e, t)))) + 0.6, 0.06, GREY); }
    ledge(f, e, EAVE - 0.55, EAVE - 0.4, 0.08, K.side ?? K.wall); F.brackets(EAVE - 0.4, EAVE - 0.15, 0.42, 0.16, 0.12, K.side ?? K.wall);
    if (corner) door(p, F, e.len / 2, 1.2, 2.7, { ...glass, glass: K.panes ?? OAK });
    else for (const [k, t] of cols.entries()) if (doors[i]?.includes(k)) door(p, F, t, 1.05, 2.75, { ...glass, glass: K.red ?? K.panes ?? OAK, bar: K.red ?? K.sash }); else shop(p, F, t, 1.35, 2.8, { ...glass, bars: [0, 1] });
    if (green && i === 1) for (const t of [cols[0], cols[2], cols[4]]) awning(f, at(e, t), e.n, 1.9, 2.45, 3.25, 0.85, flat('#37604f'), true);
    if (K.stripes) for (const t of cols.slice(1, 3)) striped(f, e, t);
    if (raspberry && i === 0) for (const t of [e.len * 0.26, e.len * 0.73]) awning(f, at(e, t), e.n, 6.2, 2.45, 3.4, 2, flat('#b4566a'));
    if (!corner) F.drain(0.12, -drop, EAVE - 0.4, PIPE);
  }
  back(f, E, yard, [1.2, ...SILLS], { frame: WHITE });
  const b = E[party.find((i) => E[i].len > 7.5)]; for (const t of [b.len * 0.42, b.len * 0.6]) f.chimney(...off(at(b, t), b.n, -0.75), EAVE + 2.8, EAVE + 4.7, 0.7, 1.1, CHIM);
}
