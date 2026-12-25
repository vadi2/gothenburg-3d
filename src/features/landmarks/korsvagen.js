// Around Korsvägen: the three Gothia towers, Scandinavium and Universeum.
// Plans and tower heights follow the map data. Facades, roof shapes and all colours are interpretations; the arena is measured, see scandinavium.js.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at as along, beam, curtain, edges, lid, LIT, posts, ROOM, UNLIT, wall } from './facade.js';
import { revolvingDoor, slidingDoors } from './glass-doors.js';
import { ARENA_SOLIDS, arena } from './scandinavium.js';

const CONCRETE = paint('#b9b6ae', 'ochre'), CONCRETE_DARK = paint('#8b887f', 'ochre'), TIMBER = paint('#a9825a', 'wood'), TIMBER_DARK = paint('#7f5f42', 'wood');
const FELT = paint('#6f7272', 0), ALU = paint('#c3c9cb', 0), DARK = paint('#3b4043', 0), SOLAR = paint('#243247', 'pane');
const GREEN = paint('#8c9592', 74), TUBE = paint('#c9d6cf', 106); // grey by day
const CLEAR = paint('#40565a', 'pane'), CLEAR_LIT = paint('#4c6466', 'paneRoom');
// The hotel towers: near-black mirror glass between black bars, now and then a dark red pane; grey panels on the short walls.
const MIRROR = paint('#11181b', 'pane'), MIRROR_LIT = paint('#141b1d', 'paneLit'), RED = paint('#3b1117', 'pane'), SHAFT = paint('#27403f', 'pane'), CROWN = paint('#30464c', 'pane'), BLACK = paint('#15191b', 0);
const PANEL = paint('#a6a8a9', 0), SEAM = paint('#7c7f81', 0), CAP = paint('#a3a7a8', 0), POOL = paint('#1f8f86', 'water'), RAIL = paint('#6f8d90', 'pane'), STEEL = paint('#8d9395', 0);

const W1 = [[-14.4, -14.8], [14.5, -14.8], [14.4, -8.3], [21, -1.7], [5.7, 13.6], [3.5, 11.4], [0, 14.8], [-3.3, 11], [-5.8, 13.6], [-21, -1.7], [-14.5, -8.3]];
const W2 = [[-14.3, -14.6], [14.2, -14.6], [14.5, -8.4], [20.7, -2.5], [5.8, 13.2], [3.5, 11.3], [0.2, 14.6], [-3.2, 11.2], [-5, 12.9], [-20.7, -1.6], [-14.4, -8.4]];
const W3 = [[-16.1, -13.6], [15, -13.6], [15.3, -7.9], [21.5, -2.3], [6.2, 13.2], [3.6, 11.1], [1.3, 13.6], [-1.1, 13.6], [-3.6, 11.1], [-5.8, 13.5], [-21.5, -2.2], [-16, -8]];
export default [
  { name: 'Hotelltorn väst', at: [1294, 1086.2], origin: [1294, 1086.2], heading: 7.6, door: [0, 15], build: (p, f, d) => tower(p, f, d, W1, 77, [0.667, 0.27]) },
  { name: 'Hotelltorn mitt', at: [1347.3, 1079.7], origin: [1347.3, 1079.7], heading: 7.2, door: [0, 15], build: (p, f, d) => tower(p, f, d, W2, 82, [0.667, 0.34], true) },
  { name: 'Hotelltorn öst', at: [1401.1, 1072.9], origin: [1401.1, 1072.9], heading: 7, door: [0, 14], build: (p, f, d) => tower(p, f, d, W3, 100, [0.5, 0.34]) },
  { name: 'Scandinavium', at: [1240.4, 882.1], origin: [1240.4, 882.1], heading: 92.1, door: [66, 20], solids: ARENA_SOLIDS, build: arena },
  { name: 'Universeum', at: [1339.7, 1300.7], origin: [1339.7, 1300.7], heading: 163.4, door: [52, -6], build: scienceCentre },
];

/**
 * Hotel tower with an arrow-shaped plan. Read off photographs from the south-west, the north-east and the air: a long glass wall at the
 * back and two slanting ones at the front, each in broad bays; short walls of grey panels with the corridor's windows in the corner
 * between them; a glazed lift shaft in the point, a storey higher than the rest; a flat top with a plant room and a steel frame set back
 * from the edge. H = top of that frame. `middle`: the tower with the pool and the two bridges. Guesses: the size of the frame's parts,
 * which panes are red or lit, and all that is hidden behind the lower houses.
 */
function tower(p, f, drop, ring, H, [T1, T2], middle = false) {
  const LOBBY = 5.6, top = H - 5.4, floors = Math.round((top - LOBBY) / 3.15), storey = (top - LOBBY) / floors, frame = DARK;
  const level = (y) => LOBBY + Math.round((y - LOBBY) / storey) * storey, line = (e, y, h, d, hex) => f.quad(hex, ...[[e.a, y], [e.b, y], [e.b, y + h], [e.a, y + h]].map(([v, q]) => [v[0] + e.n[0] * d, q, v[1] + e.n[1] * d]), [e.n[0], 0, e.n[1]]);
  const part = (e, u, v) => ({ ...e, a: along(e, u), b: along(e, v), len: v - u });
  const bright = middle ? [level(50.8), level(55.4), level(top - 2 * storey)] : [level(top - 2 * storey), H > 90 ? level(top - 3 * storey) : -1]; // storeys lit from wall to wall: restaurants, the baths
  /** Mirror glass: two rows of panes a storey, `bays` broad bays. */
  const mirror = (e, y0, y1, bays, seed) => {
    const n = Math.max(1, Math.round(e.len / 1.5)), w = e.len / n, rows = Math.round((y1 - y0) / storey);
    for (let k = 0; k < rows; k++) {
      const y = y0 + k * storey, all = bright.some((q) => Math.abs(q - y) < 0.1), crown = y + storey > top - 0.1;
      for (let i = 0; i < n; i += 2) {
        const r = hash01(seed * 977 + k * 131 + i * 17), hex = crown ? CROWN : r < (all ? 0.85 : 0.1) ? MIRROR_LIT : r > 0.985 ? RED : MIRROR;
        wall(f, part(e, i * w, Math.min(n, i + 2) * w), y, y + storey, hex);
      }
      line(e, y - 0.05, 0.1, 0.04, BLACK); line(e, y + storey * 0.56, 0.07, 0.04, BLACK);
    }
    for (let i = 0; i <= n; i++) line(part(e, Math.max(0, i * w - 0.04), Math.min(e.len, i * w + 0.04)), y0, y1 - y0, 0.05, BLACK);
    for (let i = 1; i < bays; i++) f.block(...along(e, (e.len * i) / bays), ...e.n, 0.55, y0, y1 - storey, 0.12, BLACK);
  };
  /** Grey panels, with a strip of windows along one end (`side` 1 = the end, 0 = the start) and glass in the top two storeys. */
  const panels = (e, side, seed) => {
    const W = 1.15, crown = top - 2 * storey, solid = side ? part(e, 0, e.len - W) : part(e, W, e.len), strip = side ? part(e, e.len - W, e.len) : part(e, 0, W);
    wall(f, solid, LOBBY, crown, PANEL); mirror(e, crown, top, 1, seed);
    for (let k = 0; LOBBY + k * storey < crown - 0.1; k++) {
      const y = LOBBY + k * storey;
      wall(f, strip, y, y + 0.9, BLACK); wall(f, strip, y + 0.9, y + storey, hash01(seed * 31 + k * 7) < 0.7 ? MIRROR_LIT : MIRROR);
      line(solid, y, 0.05, 0.02, SEAM);
    }
    for (let u = 1.5; u < solid.len; u += 1.5) line(part(solid, u, u + 0.04), LOBBY, crown - LOBBY, 0.02, SEAM);
  };
  f.band(ring, -drop, 0.35, 0.12, C.graniteDark);
  const sides = edges(ring), seen = [], notch = ring.filter(([x, z]) => z > 10 && Math.abs(x) > 2.5 && Math.abs(x) < 4.5), shaft = ring.filter(([x, z]) => z > 10 && Math.abs(x) < 4.5);
  sides.forEach((e, i) => {
    curtain(f, e, 0.35, LOBBY - 0.9, 4.4, 2.2, [CLEAR, CLEAR_LIT], DARK, { lit: 1, solid: 0 }); f.grid(e, 0.35, LOBBY - 0.9, 2.2, 2, frame, 0.09);
    const x = (e.a[0] + e.b[0]) / 2, seed = H + i;
    if (e.n[1] < -0.9) mirror(e, LOBBY, top, 5, seed); // the back
    else if (e.len > 15) mirror(e, LOBBY, top, 3, seed); // the two slanting fronts
    else if (e.n[1] < 0.3) { const corner = Math.abs(e.a[0]) < 16.5 && e.a[1] > -10 && e.a[1] < -7 ? 0 : 1; panels(e, corner, seed); if (Math.abs(e.n[0]) > 0.9) seen.push(along(e, corner ? e.len : 0)); }
    else if (e.n[0] * x < 0) { wall(f, e, LOBBY, top, GREEN); line(e, top - 0.12, 0.12, 0.03, frame); } // the notch beside the shaft: a broad green panel after dark
    else { // the shaft
      const n = Math.max(1, Math.round(e.len / 2.3)); wall(f, e, LOBBY, top + 3.6, SHAFT);
      for (let y = LOBBY; y < top + 3.7; y += storey * 0.8) line(e, y, 0.09, 0.04, BLACK);
      for (let k = 0; k <= n; k++) f.block(...along(e, (e.len * k) / n), ...e.n, 0.12, LOBBY, top + 3.6, 0.08, k % n ? BLACK : STEEL);
    }
  });
  f.band(ring, LOBBY - 0.9, LOBBY, 0.7, frame); f.band(ring, top - 0.1, top + 0.12, 0.1, frame);
  lid(f, ring, [0, 0], top - 0.35, FELT);
  const inside = (outline, y0, y1) => { for (const e of edges(outline)) wall(f, { ...e, n: e.n.map((v) => -v) }, y0, y1, frame); }; // of the parapets
  inside(ring, top - 0.35, top + 0.12);
  // The head of the shaft, the plant room and the steel frame over it.
  const [l, r] = [...notch].sort((a, b) => a[0] - b[0]), head = [[l[0], 7.5], [r[0], 7.5], ...shaft.sort((a, b) => b[0] - a[0])];
  for (const e of edges(head)) if (e.n[1] < 0.5) wall(f, e, top - 0.35, top + 3.6, CROWN);
  lid(f, head, [0, 10], top + 3.6, FELT); f.band(head, top + 3.5, top + 3.75, 0.08, frame); inside(head, top + 3.6, top + 3.75);
  const cap = [[-10.5, -11.5], [10.5, -11.5], [13.5, -4], [6, 5], [-6, 5], [-13.5, -4]], roof = H - 2;
  p.prism(cap, top - 0.4, roof, middle ? DARK : CAP, FELT); f.band(cap, roof - 0.2, roof + 0.05, 0.12, frame);
  const rim = [[-7, -9.5], [7, -9.5], [9.5, -4.5], [5, 2], [-5, 2], [-9.5, -4.5]], inner = rim.map(([x, z]) => [x * 0.6, -4 + (z + 4) * 0.6]), hi = (v) => [v[0], H - 0.2, v[1]];
  rim.forEach((v, i) => { const k = (i + 1) % rim.length; beam(p, hi(v), hi(rim[k]), 0.3, STEEL); beam(p, hi(inner[i]), hi(inner[k]), 0.2, STEEL); beam(p, hi(v), hi(inner[i]), 0.2, STEEL); beam(p, hi(v), hi(inner[k]), 0.16, STEEL); beam(p, [inner[i][0], roof, inner[i][1]], hi(v), 0.2, STEEL); });
  for (const [x, z, w, d, h] of [[-8, -3, 2.4, 3, 1.3], [7.5, -6, 3, 2.2, 1.1], [0, -8, 4, 2.4, 0.9]]) p.box(w, h, d, STEEL, x, roof + h / 2, z);
  // After dark: a green tube up either side of the shaft and across its top.
  for (const s of [-1, 1]) {
    const tip = shaft.filter(([x]) => x * s > -0.5 && Math.abs(x) < 2.5).sort((a, b) => b[0] * s - a[0] * s)[0], from = s < 0 ? l : r, e = edges([from, tip, [0, 0]])[0], q = { ...e, n: e.n[1] < 0 ? [-e.n[0], -e.n[1]] : e.n };
    f.block(...along(q, 0.35), ...q.n, 0.28, LOBBY + 0.4, top + 3.2, 0.2, TUBE); f.block(...along(q, q.len / 2 + 0.1), ...q.n, q.len - 0.5, top + 2.92, top + 3.2, 0.2, TUBE);
  }
  if (middle) { bridges(p, f, seen, level(55.4)); pool(p, f); }
  // Entrances in the two slanting sides: a revolving door between sliding ones, and a smaller one on the other side.
  // T1, T2: how far along the wall they sit, clear of the lower wings built against the towers.
  const [main, side] = [1, -1].map((s) => edges(ring).filter((e) => e.n[0] * s > 0.5 && e.n[1] > 0.5).sort((a, b) => b.len - a.len)[0]);
  const on = (e, t) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t], [mx, mz] = on(main, T1);
  p.steps(mx + main.n[0] * 0.35, mz + main.n[1] * 0.35, ...main.n, 10.9, 0.02, 2.4); revolvingDoor(f, p, mx, mz, ...main.n, { metal: frame }); for (const s of [-1, 1]) slidingDoors(f, p, ...on(main, T1 + (s * 3.9) / main.len), ...main.n, { metal: frame, canopy: 0, landing: 0 });
  f.block(mx, mz, ...main.n, 13, 3.75, 4.05, 3.4, frame); f.block(mx, mz, ...main.n, 12.6, 3.7, 3.75, 3.2, TIMBER);
  slidingDoors(f, p, ...on(side, T2), ...side.n, { metal: frame, canopy: 2 });
}

/** The glazed bridges to the towers on either side, from the corridor's window to theirs. */
function bridges(p, f, from, y) {
  const turn = (7.2 * Math.PI) / 180, local = ([x, z], [ox, oz], deg) => { // a corner of another tower, seen from this one
    const h = (deg * Math.PI) / 180, X = ox + x * Math.cos(h) + z * Math.sin(h) - 1347.3, Z = oz - x * Math.sin(h) + z * Math.cos(h) - 1079.7;
    return [X * Math.cos(turn) - Z * Math.sin(turn), X * Math.sin(turn) + Z * Math.cos(turn)];
  };
  for (const [to, s] of [[local([14.4, -8.3], [1294, 1086.2], 7.6), -1], [local([-16, -8], [1401.1, 1072.9], 7), 1]]) {
    const a = from.find((v) => v[0] * s > 0), l = Math.hypot(to[0] - a[0], to[1] - a[1]), u = [(to[0] - a[0]) / l, (to[1] - a[1]) / l], v = [-u[1] * 1.4, u[0] * 1.4];
    const ring = [[a, -1, -0.6], [a, 1, -0.6], [to, 1, 0.6], [to, -1, 0.6]].map(([q, k, d]) => [q[0] + v[0] * k + u[0] * d, q[1] + v[1] * k + u[1] * d]);
    p.prism(ring, y, y + 0.45, DARK, DARK); p.prism(ring, y + 3, y + 3.35, DARK, FELT);
    for (const e of edges(ring)) if (e.len > 5) {
      const n = Math.round(e.len / 2.6), at = (k, h) => { const [x, z] = along(e, (e.len * k) / n, 0.05); return [x, h, z]; };
      wall(f, e, y + 0.45, y + 3, MIRROR_LIT);
      for (let k = 0; k < n; k++) beam(p, at(k, k % 2 ? y + 3 : y + 0.45), at(k + 1, k % 2 ? y + 0.45 : y + 3), 0.14, STEEL); // a lattice, drawn on the outside because the glass is not see-through
    }
  }
}

/** The outdoor pool of the baths, 50 m up: a tank with glass sides and floor that hangs out from the lift shaft. Its size is estimated from two photographs. */
function pool(p, f) {
  const D = Math.SQRT1_2, P = (u, o) => [(u + o) * D, (o - u) * D], WATER = 50.7, BOTTOM = 48.7; // u = along the south-east front, o = out of it
  const [U0, UD, U1, O0, O1] = [-12.4, -3.2, -0.8, 10.2, 16.4], TIP = -10.1; // the tank from U0, the deck from UD to U1; the shaft's wall begins at TIP
  const box = (u0, u1) => [P(u0, O0), P(u1, O0), P(u1, O1), P(u0, O1)], side = (a, b, n) => ({ a, b, n, len: Math.hypot(b[0] - a[0], b[1] - a[1]) });
  const tank = [side(P(TIP, O0), P(U0, O0), [-D, -D]), side(P(U0, O0), P(U0, O1), [-D, D]), side(P(U0, O1), P(UD, O1), [D, D])], deck = [side(P(UD, O1), P(U1, O1), [D, D]), side(P(U1, O1), P(U1, O0), [D, -D])];
  f.band(box(U0, U1), BOTTOM - 0.45, BOTTOM, 0.12, DARK); p.prism(box(U0, UD), BOTTOM - 0.4, BOTTOM, POOL, POOL); p.prism(box(UD, U1), BOTTOM - 0.4, BOTTOM, DARK, DARK);
  for (const [sides, hex] of [[tank, POOL], [deck, PANEL]]) for (const e of sides) {
    const n = Math.max(1, Math.round(e.len / 1.85));
    wall(f, e, BOTTOM, WATER - 0.1, hex); wall(f, e, WATER + 0.12, WATER + 1.45, RAIL); wall(f, { ...e, n: e.n.map((v) => -v) }, WATER + 0.12, WATER + 1.45, RAIL);
    for (let k = 0; k <= n; k++) { const q = along(e, (e.len * k) / n); f.block(...q, ...e.n, 0.07, WATER, WATER + 1.5, 0.05, STEEL); if (hex === POOL) f.block(...q, ...e.n, 0.14, BOTTOM, WATER, 0.1, STEEL); }
  }
  lid(f, box(U0, UD), P(-7.8, 13.3), WATER, POOL); lid(f, box(UD, U1), P(-2, 13.3), WATER + 0.02, TIMBER);
  f.band(box(U0, U1), WATER - 0.1, WATER + 0.12, 0.12, STEEL);
}

/** Universeum, 2001: a timber house climbing the hillside, with the rainforest under a tall sloping glass roof in the middle. */
function scienceCentre(p, f, drop) {
  const low = [[28.1, -28.4], [74.7, 18.1], [50, 18.6], [28.1, 23.5]], hall = [[-14, -28.4], [28.1, -28.4], [28.1, 23.5], [6.1, 28.4], [6.2, 24.1], [-14, 24.4]];
  const high = [[-74.7, -28.4], [-14, -28.4], [-14, 24.4], [-27.3, 24.6], [-28.9, 26], [-52.4, -2], [-59, -2], [-65.7, -6.8], [-68.4, -15.1], [-67.1, -19.4]];
  const TOP = 12.5, UP = 25.5, slope = (x) => 17 + ((28.1 - x) / 42.1) * 13;
  const timber = (ring, eave, floor) => {
    f.band(ring, -drop, 0.5, 0.15, CONCRETE_DARK);
    for (const e of edges(ring)) {
      wall(f, e, 0.5, floor, CONCRETE);
      if (e.len < 4) { wall(f, e, floor, eave, TIMBER); continue; }
      wall(f, e, floor, floor + 0.7, TIMBER_DARK); curtain(f, e, floor + 0.7, eave - 1, 3.6, 1.8, [UNLIT, ROOM], TIMBER, { lit: 0.6, solid: 0.24 }); wall(f, e, eave - 1, eave, TIMBER);
      posts(f, e, floor, eave - 0.1, 1.8, 0.14, 0.42, TIMBER); // upright fins in front of the glass
    }
    f.band(ring, eave - 0.1, eave + 0.55, 1.1, TIMBER_DARK);
  };
  timber(low, TOP, 0.6); lid(f, low, [45, 5], TOP + 0.55, FELT);
  timber(high, UP, 14); lid(f, high, [-35, -20], UP + 0.55, FELT);
  // Entrance along the slanting front.
  const front = edges(low)[0], mid = [(front.a[0] + front.b[0]) / 2, (front.a[1] + front.b[1]) / 2];
  f.block(...mid, ...front.n, 20, 3.9, 4.3, 3.2, TIMBER_DARK); f.block(...mid, ...front.n, 12, 0.1, 3.8, 0.5, CLEAR_LIT); f.grid({ a: [mid[0] + front.n[1] * 6 + front.n[0] * 0.5, mid[1] - front.n[0] * 6 + front.n[1] * 0.5], b: [mid[0] - front.n[1] * 6 + front.n[0] * 0.5, mid[1] + front.n[0] * 6 + front.n[1] * 0.5], n: front.n, len: 12 }, 0.1, 3.8, 1.5, 1, DARK, 0.1);
  slidingDoors(f, p, mid[0] + front.n[0] * 0.5, mid[1] + front.n[1] * 0.5, ...front.n, { sets: 3, metal: DARK, canopy: 0, out: 0.2, y: 0.06 });
  for (const s of [-1, 1]) beam(p, [mid[0] + front.n[1] * 9 * s + front.n[0] * 2.8, 0, mid[1] - front.n[0] * 9 * s + front.n[1] * 2.8], [mid[0] + front.n[1] * 9 * s + front.n[0] * 2.8, 4, mid[1] - front.n[0] * 9 * s + front.n[1] * 2.8], 0.3, TIMBER);
  // Glass hall.
  const hz = (x) => slope(x);
  f.band(hall, -drop, 0.5, 0.15, CONCRETE_DARK);
  edges(hall).forEach((e) => {
    wall(f, e, 0.5, 5, CONCRETE); wall(f, e, 5, hz, LIT);
    const n = Math.max(1, Math.round(e.len / 2.1));
    for (let i = 0; i <= n; i++) { const t = i / n, x = e.a[0] + (e.b[0] - e.a[0]) * t, z = e.a[1] + (e.b[1] - e.a[1]) * t; f.block(x, z, ...e.n, i % 4 ? 0.12 : 0.34, 4.6, hz(x), i % 4 ? 0.12 : 0.4, i % 4 ? ALU : TIMBER); }
    for (let y = 7; y < 30; y += 2.4) { // rails, stopping where the roof comes down
      const X = 28.1 - ((y - 17) / 13) * 42.1, sp = e.b[0] - e.a[0];
      if (Math.abs(sp) < 0.5) { if (y < hz(e.a[0])) f.block((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, e.len, y, y + 0.09, 0.08, ALU); continue; }
      const cl = (x) => Math.min(x, X), a = cl(e.a[0]), b = cl(e.b[0]), pt = (x) => [x, e.a[1] + ((e.b[1] - e.a[1]) * (x - e.a[0])) / sp];
      if (Math.abs(a - b) > 0.3) { const A = pt(a), Bq = pt(b); f.block((A[0] + Bq[0]) / 2, (A[1] + Bq[1]) / 2, ...e.n, Math.hypot(Bq[0] - A[0], Bq[1] - A[1]), y, y + 0.09, 0.08, ALU); }
    }
  });
  lid(f, hall, [2, 0], hz, LIT);
  const deep = (x) => (x > 6.1 ? 28.4 - ((x - 6.1) / 22) * 4.9 : 24.3);
  for (let i = 0; i <= 20; i++) { const x = -14 + (42.1 * i) / 20, big = i % 4 === 0; f.quad(big ? TIMBER : ALU, [x - (big ? 0.25 : 0.07), hz(x) + 0.1, -28.8], [x + (big ? 0.25 : 0.07), hz(x) + 0.1, -28.8], [x + (big ? 0.25 : 0.07), hz(x) + 0.1, deep(x)], [x - (big ? 0.25 : 0.07), hz(x) + 0.1, deep(x)], [0, 1, 0]); }
  for (let z = -28.4; z < 24; z += 3.3) f.quad(ALU, [-14, hz(-14) + 0.08, z], [28.1, hz(28.1) + 0.08, z], [28.1, hz(28.1) + 0.08, z + 0.12], [-14, hz(-14) + 0.08, z + 0.12], [0, 1, 0]);
  // Rows of solar panels on the flat roofs, tilted to the south (-z here).
  const row = (x0, x1, z, y) => { f.quad(SOLAR, [x0, y + 0.2, z - 0.9], [x1, y + 0.2, z - 0.9], [x1, y + 1.2, z + 0.7], [x0, y + 1.2, z + 0.7], [0, 1, -0.6]); f.quad(DARK, [x0, y + 0.2, z + 0.7], [x1, y + 0.2, z + 0.7], [x1, y + 1.2, z + 0.7], [x0, y + 1.2, z + 0.7], [0, 0, 1]); };
  for (let z = -24; z < -4; z += 3.4) row(z < -18 ? -62 : -60, -18, z, UP + 0.55);
  for (let z = 0; z < 17; z += 3.4) row(33, 47 + z * 0.9, z, TOP + 0.55);
  for (const [x, z] of [[-30, 6], [-40, 0]]) p.box(5, 2.2, 3.5, ALU, x, UP + 1.6, z);
}
