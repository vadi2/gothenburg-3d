// Linnéplatsen: Malmgården, the dark brick block of 1913 whose front bends round the square, and the old station of the railway to Särö, now a kiosk.
// Read off the photos in the city's report on the new tramway (linne-tram-report in docs/reference/photos.md): floors, windows, the tower, the corner turrets, bands of tile, balconies,
// roofs and colours of the front, of the end towards Linnégatan and of most of the side towards the hill; the kiosk's south and west sides. Read off the city's aerial photo: roofs, where turrets, tower and balconies stand.
// Malmgården's eaves, the tower's edge and the turrets' rims have the heights of the city's base map (38.2, 42.2 and 40.5 m over the sea).
// Guesses: how the floors share that height, the side towards Rosengatan, the yard, the ground floor behind trees, the kiosk's east and most of its north side. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { around } from './corner-turrets.js';
import { UNLIT } from './facade.js';
import { front, spread } from './haga-corners.js';
import { counter, meet, under, way } from './haga-dragonen.js';
import { foot, slab } from './haga-kanonen.js';
import { back, inner, low } from './linne-east.js';
import { bay, edge, ledge, off, rail } from './linne-row.js';
import { corbels } from './masonry.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), V = ([x, z], y) => [x, y, z];
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length])), local = ([x0, z0], list) => list.map(([x, z]) => [x - x0, z - z0]);

// Every plan runs with the house on its left, from the north end of its western wall. The yard is a little simpler than on the map.
const O = [-934, 1823], K = [-850, 1962];
const PLAN = local(O, [[-965.5, 1791.3], [-968.1, 1804.9], [-948.4, 1810.2], [-943.5, 1810.6], [-946.5, 1816.2], [-949.3, 1820], [-950.3, 1826], [-969.4, 1824.1], [-972.2, 1839.6], [-940.1, 1841.3], [-939.7, 1833.9], [-938.8, 1829.7], [-934.7, 1821.6], [-930.2, 1814.9], [-925.4, 1811.5], [-928, 1801.5]]);
const RIDGE = local(O, [[-960.5, 1800], [-933.5, 1806.5], [-936.8, 1812.8], [-942, 1821.5], [-945.2, 1833.7], [-965.5, 1832.3]]), TO = [0, 0, 1, 2, 3, 3, 4, 5, 5, 4, 4, 3, 3, 2, 1, 1]; // the ridge, and which point of it each corner of the plan runs up to
const CANOPY = local(K, [[-861.9, 1952], [-854.7, 1975], [-841.3, 1973.1], [-839.9, 1949.9]]), HUT = inner(round(CANOPY), [2.4, 2.4, 2.4, 2.4]);
const WALLS = round(PLAN), TOWER = 6.1, BAY = 3.7; // the tower's middle on its wall, the south bay's radius
const southBay = () => around(null, nook(WALLS[8], WALLS[9], 3), 8).ring(BAY), towerBox = () => [[-3, -4.5], [-3, 0.75], [3, 0.75], [3, -4.5]].map(([t, d]) => off(at(WALLS[11], TOWER + t), WALLS[11].n, d)); // both come down to the pavement outside the outline

export default [
  { name: 'Malmgården, Linnéplatsen', at: [-930, 1807], origin: O, heading: 0, door: [1.5, 1.5], build: malmgarden, solids: [southBay(), towerBox()], shops: [counter(WALLS[12], [1.8, 5.2], 3.5, 3.3, 21.7), counter(WALLS[14], [3.2, 7.2], 5.2, 3.3, 21.7)] },
  { name: 'Kiosk in the old station, Linnéplatsen', at: [-850, 1962], origin: K, heading: 0, door: [2, 13.5], build: kiosk, open: true, solids: [HUT] },
];

/** Broken roof: a steep strip along every wall, then slopes up to the ridge points `to`. */
function mansard(f, E, ridge, to, y, hex, soffit) {
  const up = 4, H = 6, lip = inner(E, E.map(() => -0.45)), mid = inner(E, E.map(() => 2.2));
  E.forEach((e, i) => {
    const j = (i + 1) % E.length, a = ridge[to[i]], b = ridge[to[j]];
    f.quad(hex, V(lip[i], y), V(lip[j], y), V(mid[j], y + up), V(mid[i], y + up), [e.n[0], 0.5, e.n[1]]);
    slab(f, hex, V(mid[i], y + up), V(mid[j], y + up), V(b, y + H)); if (to[i] !== to[j]) slab(f, hex, V(mid[i], y + up), V(b, y + H), V(a, y + H));
    under(f, soffit, y, lip[i], e.a, e.b, lip[j]);
  });
}
/** The corner at the start of wall `b`: which way it looks, and a centre `inward` metres behind it. */
export function nook(a, b, inward) { const l = Math.hypot(a.n[0] + b.n[0], a.n[1] + b.n[1]), n = [(a.n[0] + b.n[0]) / l, (a.n[1] + b.n[1]) / l], [x, z] = off(meet(a, b, 0), n, -inward); return { x, z, n }; }

/* ---------- Malmgården, 1913 ---------- */
function malmgarden(p, f, drop) {
  const WALL = brick('#a5988e'), DEEP = brick('#74493f'), STONE = paint('#aca193', 'step'), TILE = paint('#8c5c51', 'tile'), GREEN = sheet('#7f998d'), TRIM = flat('#d8d5ca'), SASH = flat('#e4e2d9'), DARK = flat('#2f2c2b'), WOOD = flat('#3a332f'), GRANITE = paint('#a0978b', 'granite'), RED = flat('#6d2622'), PIPE = flat('#4b403b'), SLAB = flat('#6f675f');
  const EAVE = 21.7, S = [0, 1, 2, 3, 4].map((k) => 4.9 + 3.55 * k), E = round(PLAN), y = EAVE;
  const o = { frame: TRIM, bar: SASH, bars: [1, 2], thick: 0.02, fw: 0.05, out: 0.01, depth: 0.16, lit: 0.4 }, streets = [8, 9, 10, 11, 12, 13, 14, 15];
  f.walls(PLAN, -drop, EAVE, WALL);
  mansard(f, E, RIDGE, TO, y, TILE, WOOD);
  const F = new Map(streets.map((i) => [i, Object.assign(front(f, E[i]), { trim: TRIM })]));
  /** `n` windows close together in every floor of `ks`; round heads on the top floor. */
  const group = (G, t, n = 2, ks = [0, 1, 2, 3, 4], w = 0.85) => { for (const k of ks) if (S[k] > p.ground(...at(G.e, t)) + 0.6) for (const u of spread(-0.6 * n, 0.6 * n, n)) G.window(t + u, S[k], w, 1.8, { ...o, arch: k === 4 }); };
  /** Little roof of tiles along a wall, under the top row of windows. */
  const pent = (e, t0, t1, y1 = S[4] - 0.3) => { const a = at(e, t0), b = at(e, t1), a1 = off(a, e.n, 0.4), b1 = off(b, e.n, 0.4), y0 = y1 - 0.75; f.quad(TILE, V(a1, y0), V(b1, y0), V(b, y1), V(a, y1), [e.n[0], 0.5, e.n[1]]); under(f, WOOD, y0, a, a1, b1, b); for (const [q, q1, s] of [[a, a1, -1], [b, b1, 1]]) f.tri(WALL, V(q, y0), V(q1, y0), V(q, y1), [-e.n[1] * s, 0, e.n[0] * s]); };
  const dorm = (e, t, w = 1.5) => { const [x, z] = off(at(e, t), e.n, -0.35); f.dormer(x, z, ...e.n, y + 0.95, w, 1.75, 1.3, WOOD, TILE, { ...o, rise: 0.12, frame: WOOD, bars: [1, 2], trim: 0.35, sill: 0.15 }); };
  /** Arch on the ground floor where the street leaves room for one. */
  const arch = (G, t, w = 2) => { const s = low(p, G.e, t, 0.5); if (s < 2) G.window(t, s, w, 3.35 - s, { ...o, frame: WALL, bar: WOOD, bars: [2, 1], arch: Math.min(0.85, (3.35 - s) * 0.5), depth: 0.35, lit: 0.8 }); };

  // The bent front: windows in pairs either side of the tower, tiles under the top floor, an arch below each pair.
  for (const [i, t] of [[9, 6.1], [10, 2.15], [11, 1.75], [12, 3.5], [13, 1.35]]) { const G = F.get(i); group(G, t); dorm(E[i], t); if (i === 11) { G.window(t, p.ground(...at(E[11], t)) + 0.1, 2.3, 3.2 - p.ground(...at(E[11], t)), { frame: WALL, bar: RED, bars: [3, 1], arch: 0.85, depth: 0.3, glass: RED, door: false }); (G.gaps ??= []).push([t, 2.4]); } else if (i !== 12) arch(G, t); }
  pent(E[9], 3.4, E[9].len); pent(E[10], 0, E[10].len); pent(E[11], 0, TOWER - 3); pent(E[12], 0.7, E[12].len); pent(E[13], 0, 3.7);
  { const G = F.get(12); arch(G, 1.8, 1.7); arch(G, 5.2, 1.7); way(p, G, 3.5, 1.2, 3.1); }

  // The tower: a square block out of the front, an eight-sided drum behind its top, a ring of small windows and a low green pyramid.
  { const e = E[11], N = e.n, B = bay(f, e, TOWER - 3, TOWER + 3, 0.75), box = towerBox(), G = Object.assign(front(f, B.face), { trim: TRIM }), m = 3, top = EAVE + 4;
    f.walls(box, -drop, top, WALL); p.prism(p.grow(box, 0.1), top - 0.02, top + 0.22, GREEN); corbels(f, B.face, EAVE - 0.35, WALL, { pitch: 0.4, w: 0.2, h: 0.35, d: 0.12 }); f.band(box, EAVE - 0.35, EAVE - 0.15, 0.12, WALL);
    group(G, m, 3, [1, 2, 3, 4], 0.72); group(G, m, 2, [0]); pent(B.face, 0, 6); for (const u of [-1.4, 1.4]) arch(G, m + u, 1.7); foot(p, G, GRANITE, 0.6);
    for (const u of spread(-1.2, 1.2, 5)) G.window(m + u, EAVE + 1.4, 0.26, 1.1, { ...o, bars: [0, 0], fw: 0, depth: 0.25, glass: DARK, door: false });
    const [x, z] = off(at(e, TOWER), N, -2.35), A = around(p, { x, z, n: N }, 8), y1 = EAVE + 7, r = 3.1;
    f.walls(A.ring(r), top - 1, y1, WALL); A.faces(r, -2, (q) => { const H = front(f, q), c = q.len / 2; H.window(c, y1 - 1.45, 0.55, 0.55, { ...o, arch: true, bars: [0, 0], fw: 0.12, frame: WALL, glass: DARK, door: false }); corbels(f, q, y1, WOOD, { pitch: 0.55, w: 0.24, h: 0.3, d: 0.16 }); });
    f.walls(A.ring(r + 0.18), y1, y1 + 1, WOOD); f.band(A.ring(r + 0.18), y1 - 0.05, y1 + 0.1, 0.1, WOOD); A.faces(r + 0.18, -2, (q) => { for (const u of [0.28, 0.72]) front(f, q).window(q.len * u, y1 + 0.28, 0.75, 0.5, { ...o, bars: [1, 0], frame: SASH, fw: 0.03, depth: 0.05 }); });
    A.stack([[r + 0.55, y1 + 0.95], [r + 0.5, y1 + 1.1], [0.12, y1 + 4.7]], GREEN); under(f, WOOD, y1 + 0.935, ...A.ring(r + 0.55)); p.limb([x, y1 + 4.5, z], [x, y1 + 5.4, z], 0.07, 0.03, DARK, 6);
  }

  // Slim turrets with green caps at both ends of the side to Linnégatan and at the west end of Rosengatan.
  for (const [a, b] of [[13, 14], [14, 15], [15, 0]]) {
    const A = around(p, nook(E[a], E[b], 1.25), 8), r = 1.95, y0 = 3.6, y1 = EAVE + 0.8;
    A.stack([[1.1, y0 - 0.9], [r, y0]], DEEP); f.walls(A.ring(r), y0, y1, WALL); f.band(A.ring(r), y0 - 0.05, y0 + 0.18, 0.08, DEEP); f.band(A.ring(r), S[1] - 0.85, S[1] - 0.6, 0.06, DEEP);
    A.faces(r, 0.3, (q) => { const H = front(f, q); for (const s of S) H.window(q.len / 2, s, 0.72, 1.75, o); });
    A.faces(r, -2, (q) => corbels(f, q, y1, WOOD, { pitch: 0.5, w: 0.2, h: 0.35, d: 0.14 }));
    f.walls(A.ring(r + 0.12), y1, y1 + 1.5, WOOD); A.faces(r + 0.12, -0.8, (q) => front(f, q).window(q.len / 2, y1 + 0.25, 1, 1, { ...o, bars: [1, 1], frame: WOOD, depth: 0.05 }));
    A.stack([[r + 0.4, y1 + 1.45], [r + 0.3, y1 + 1.6], [0.1, y1 + 4.8]], GREEN); under(f, WOOD, y1 + 1.435, ...A.ring(r + 0.4));
  }
  // The south corner: a wide bay, its top floor all dark glass, under a hip of tiles that runs into the roof.
  { const A = around(p, nook(E[8], E[9], 3), 8), r = BAY, y1 = EAVE + 0.4;
    f.walls(A.ring(r), -drop, y1, WALL); A.faces(r, 0.3, (q) => { const H = front(f, q); H.trim = TRIM; S.forEach((s, k) => { if (s > p.ground(...at(q, q.len / 2)) + 0.6) H.window(q.len / 2, s, 1.05, 1.8, { ...o, arch: k === 4 }); }); arch(H, q.len / 2, 1.5); foot(p, H, GRANITE, 0.6); });
    f.walls(A.ring(r + 0.1), y1, y1 + 1.75, WOOD); f.band(A.ring(r), y1 - 0.12, y1 + 0.1, 0.25, WOOD); A.faces(r + 0.1, -0.2, (q) => front(f, q).window(q.len / 2, y1 + 0.4, q.len - 0.35, 1.1, { ...o, bars: [4, 1], frame: WOOD, depth: 0.06, lit: 0.6 }));
    A.stack([[r + 0.45, y1 + 1.7], [r + 0.4, y1 + 1.85], [0.1, y1 + 6.2]], TILE); under(f, WOOD, y1 + 1.685, ...A.ring(r + 0.45));
  }

  // Towards Linnégatan: four balconies with pale stone parapets, large arches on the ground floor.
  { const e = E[14], G = F.get(14), c = 5.2;
    for (const k of [0, 1, 2, 3, 4]) for (const t of [3.3, 5.2, 7.1]) G.window(t, S[k] - (k ? 0.3 : 0), 1.05, k ? 2.1 : 1.8, { ...o, arch: k === 0 || k === 4 });
    for (const k of [1, 2, 3, 4]) { const y0 = S[k] - 0.6, B = bay(f, e, c - 2.95, c + 2.95, 1.05), H = front(f, B.face); p.prism(B.ring, y0 - 0.22, y0, SLAB); f.walls(B.ring, y0, y0 + 0.95, STONE); p.prism(p.grow(B.ring, 0.05), y0 + 0.93, y0 + 1.03, STONE, STONE); H.block(B.face.len / 2, B.face.len, y0 - 0.02, y0 + 0.08, 0.06, SLAB); for (const u of spread(0.2, B.face.len - 0.2, 7)) H.block(u, 0.22, y0 + 0.2, y0 + 0.8, 0.012, DARK); }
    for (const t of [3.2, 7.2]) arch(G, t, 2.1); way(p, G, 5.2, 1.2, 3);
  }
  // Towards the hill: iron balconies in two stacks, each under a strip of tiles.
  { const e = E[8], G = F.get(8); for (const t of [2.2, 6.2, 9.4, 17, 25.2]) { group(G, t); dorm(e, t); } dorm(e, 12.8); dorm(e, 21);
    for (const t of [12.8, 21]) { group(G, t, 3, [0, 1, 2, 3, 4]); pent(e, t - 2.1, t + 2.1); for (const k of [1, 2, 3]) rail(f, e, t, S[k] - 0.55, 1.9, 1.05); } }
  // Rosengatan: pairs of windows, a wide gable in the middle, two doors.
  { const e = E[15], G = F.get(15), c = 19.5; for (const t of [4.4, 8.2, 12, 15.4, 23.6, 27, 30.8, 34.6]) { group(G, t); dorm(e, t); if (t !== 12 && t !== 27) arch(G, t, 1.8); } group(G, c, 3); pent(e, c - 2.3, c + 2.3);
    const [x, z] = off(at(e, c), e.n, 0.02); f.dormer(x, z, ...e.n, EAVE - 0.05, 4.6, 2.4, 3, WALL, TILE, { ...o, rise: 2.2, bars: [3, 2], trim: 2.4, sill: 0.5 }); for (const t of [12, 27]) if (p.ground(...at(e, t)) < 1) way(p, G, t, 1.3, 3.1); arch(G, c, 2); }
  for (const i of streets) { ledge(f, E[i], EAVE - 0.3, EAVE - 0.02, 0.2, WALL); foot(p, F.get(i), GRANITE, 0.6); }
  for (const [i, t] of [[8, 0.3], [8, 15], [9, 4.95], [11, 0.1], [12, E[12].len - 0.1], [15, 17], [15, 22.2]]) F.get(i).drain(t, -drop, EAVE - 0.3, PIPE, 0.1);
  back(f, E, [0, 1, 2, 3, 4, 5, 6, 7], [1.4, ...S].filter((s) => s > 3.5), { ...o, bars: [1, 1] });
  for (const [x, z] of [[-957, 1801.6], [-947, 1804], [-938.6, 1807], [-943, 1825.5], [-951, 1833.2], [-960, 1832.8]]) f.chimney(x - O[0], z - O[1], EAVE + 5, EAVE + 7.4, 1.1, 0.8, WALL);
}

/* ---------- the kiosk, 1961 ---------- */
function kiosk(p, f, drop) {
  const YELLOW = flat('#c98a2b'), BLUE = flat('#27395c'), BLACK = flat('#26272a'), BASE = flat('#3b3a39'), SHUTTER = paint('#a2a29d', 'copper'), PALE = sheet('#c5c5bb'), DECK = paint('#8f9396', 'roofing'), STEEL = flat('#5c6062'), JOINT = flat('#8f6424');
  const E = round(HUT), C = round(CANOPY), H = 4.15, rim = 4.6;
  for (const [a, b, hex] of [[-drop, 0.7, BASE], [0.7, 3.25, YELLOW], [3.25, 3.8, BLUE], [3.8, H + 0.05, PALE]]) f.walls(HUT, a, b, hex);
  // The wide roof of corrugated sheet: level over the house, rising a little towards its edge.
  p.prism(p.grow(HUT, 0.2), H, H + 0.3, BLACK, DECK);
  C.forEach((e, i) => { const j = (i + 1) % 4; f.quad(PALE, V(CANOPY[i], rim), V(CANOPY[j], rim), V(HUT[j], H + 0.32), V(HUT[i], H + 0.32), [0, 1, 0]); f.quad(BLACK, V(CANOPY[i], rim - 0.16), V(CANOPY[j], rim - 0.16), V(HUT[j], H + 0.02), V(HUT[i], H + 0.02), [0, -1, 0]); f.quad(BLACK, V(e.a, rim - 0.18), V(e.b, rim - 0.18), V(e.b, rim + 0.02), V(e.a, rim + 0.02), [e.n[0], 0, e.n[1]]); });
  const F = E.map((e) => front(f, e));
  E.forEach((e, i) => { // posts against the wall, each with an arm that carries the roof
    const n = Math.round(e.len / 4.4); for (let k = 0; k <= n; k++) { const t = 0.08 + ((e.len - 0.16) * k) / n, [x, z] = off(at(e, t), e.n, 0.1), q = off([x, z], e.n, 2.1); p.limb([x, -drop, z], [x, H, z], 0.075, 0.075, BLACK, 6); p.limb([x, H - 0.08, z], [q[0], rim - 0.24, q[1]], 0.07, 0.05, BLACK, 6); }
    F[i].lines([1.25, 2.05, 2.75], 0.02, JOINT);
  });
  /** Roller shutter in its box; `step` = steel steps in front. */
  const shutter = (G, t, w, y0, y1) => { G.block(t, w, y0, y1, 0.16, SHUTTER); G.block(t, w + 0.12, y1, y1 + 0.24, 0.26, STEEL); G.block(t, w + 0.1, y0 - 0.08, y0, 0.22, STEEL); };
  const steps = (G, t, w) => { for (const k of [0, 1, 2]) G.block(t, w, 0.12 + k * 0.2, 0.17 + k * 0.2, 1.15 - k * 0.32, STEEL); for (const s of [-w / 2, w / 2]) { const a = off(at(G.e, t + s), G.e.n, 1.1), b = off(at(G.e, t + s), G.e.n, 0.25); p.limb([a[0], 0, a[1]], [a[0], 1, a[1]], 0.02, 0.02, BLACK, 5); p.limb([b[0], 0.6, b[1]], [b[0], 1.6, b[1]], 0.02, 0.02, BLACK, 5); p.limb([a[0], 1, a[1]], [b[0], 1.6, b[1]], 0.02, 0.02, BLACK, 5); } };
  const [west, south, east, north] = F, pane = { frame: BLACK, bar: BLACK, fw: 0.05, out: 0.02, depth: 0.1, lit: 0.8 };
  shutter(south, south.e.len * 0.27, 2.9, 0.75, 2.85); steps(south, south.e.len * 0.27, 1.9); south.window(south.e.len * 0.82, 2.35, 0.85, 0.8, { ...pane, bars: [0, 0], glass: UNLIT }); south.window(south.e.len * 0.82, 0.72, 0.95, 1.6, { ...pane, bars: [0, 0], frame: JOINT, fw: 0.02, depth: 0, glass: YELLOW, door: false }); steps(south, south.e.len * 0.82, 1.2);
  shutter(west, west.e.len - 1.6, 1.5, 0.95, 2.75); shutter(west, west.e.len - 3.6, 1.7, 0.95, 2.75); shutter(west, west.e.len * 0.45, 2.6, 0.95, 2.75); west.window(west.e.len * 0.2, 0.85, 2.6, 2.2, { ...pane, bars: [2, 0] });
  for (const t of [3.2, 8.4]) east.window(t, 0.85, 2.4, 2.2, { ...pane, bars: [2, 0] }); shutter(east, east.e.len * 0.8, 2.4, 0.95, 2.75);
  for (const t of spread(0.4, north.e.len - 0.4, 4)) north.window(t, 0.8, (north.e.len - 0.8) / 4 - 0.25, 2.3, { ...pane, bars: [1, 0] });
  for (const [x, z, w, h] of [[-1.5, -2, 1.1, 0.9], [1.8, 3.5, 0.6, 0.6]]) p.box(w, h, w * 0.8, STEEL, x, H + 0.3 + h / 2, z);
}
