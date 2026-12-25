// The hotel at the head of Lindholmen's dock (2013): long sides like the skin of a mackerel, in panels of brushed metal and glass cut square and
// slanting, a glazed end over the water on four concrete legs, and a glass storey on the roof.
// Outline and top (30.9 m above the sea): the city's base map (CC0). What it looks like: photos on goteborg.com, prepaintedmetal.eu and
// design-milk.com and the city's aerial photo of 2025, used as reference only. The places of the legs come from two of the photos together.
// Guesses: how far the point leans out, where the long sides come down to the pavement, which pane is where, the far side of the ground floor.
// Local frame: +x towards the water, +z towards Lindholmspiren (the entrance).
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { curtain, edges, lid, rect } from './facade.js';
import { revolvingDoor, slidingDoors } from './glass-doors.js';

const SILVER = paint('#c6ced5', 0), PALE = paint('#a9b2b9', 0), GREY = paint('#8a9094', 0), JOINT = paint('#2a3036', 0), LEDGE = paint('#a4a8aa', 0), BLACK = paint('#24272a', 0);
const PANE = paint('#6b96b8', 'pane'), PANE_LIT = paint('#567c99', 'paneRoom'), CLEAR = paint('#3a4d58', 'pane'), CLEAR_LIT = paint('#42555f', 'paneLit'), CROWN = paint('#2f4f78', 'pane'), CROWN_LIT = paint('#35557c', 'paneLit');
const CONCRETE = paint('#a8a59d', 'ochre'), SEDUM = paint('#77724a', 'roofing'), DECK = paint('#8f8a80', 'paving'), GLOW = paint('#e4ddc8', 'paneLit');
const UP = [0, 1, 0], DOWN = [0, -1, 0];

const UNDER = 6.2, TOP = 28.1, LOW = 24.5, GLASS_TOP = 28; // the long sides rise from LOW at the town end to TOP at the point
const SW = [33.3, 8.8], SE = [44.9, -7.8], TOWN = [[-37.6, -7.8], [-38.3, -7.65], [-39.3, -6.9], [-39.7, -6.2], [-44.6, 6.8], [-44.85, 7.6], [-44.7, 8.2], [-44.2, 8.6], [-43.6, 8.8]];
const SKIN = [SE, ...TOWN, SW]; // the way round, from the point along the east side and the town end to the south-west corner
const LEGS = [[31, 6.8], [28.8, 0.6], [28.2, -2.4], [27.6, -6.6]], LOBBY = rect(-34, 17, -6, 6.6), VAULT = 23, DOOR = rect(4.3, 7.7, 6.6, 8.4), POSTS = [[-1, 13.2], [6, 13.2], [13.2, 13.2]]; // DOOR: the drum of the revolving door
const PERIOD = 3.5, ROW = 0.913; // a room is 3.5 m wide and three rows high

export default [{
  name: 'Hotel at Lindholmen dock', at: [-1541.7, -78.6], origin: [-1541.7, -78.6], heading: -66.7, door: [6, 10], open: true, fine: true, build,
  solids: [LOBBY, rect(17, VAULT, -6, 6.6), DOOR, [[-31, -7.8], ...TOWN, [-31, 8.8]], ...LEGS.map(([x, z]) => rect(x - 0.6, x + 0.6, z - 0.6, z + 0.6)), ...POSTS.map(([x, z]) => rect(x - 0.12, x + 0.12, z - 0.12, z + 0.12))],
}];

const topAt = (x) => LOW + ((x + 44.85) / (SE[0] + 44.85)) * (TOP - LOW);
const footAt = (x) => UNDER - Math.min(1, Math.max(0, (-8 - x) / 30)) * 4.8;
/** How far a point of the outline moves back at height y: the long sides lean out, more and more towards the water. */
const lean = (x, y) => Math.max(0, (x - 5) / 40) * 1.9 * (1 - (y - UNDER) / (TOP - UNDER));

function build(p, f, drop) {
  const run = edges([...SKIN]).slice(0, -1); // without the glazed end
  let length = 0;
  for (const e of run) { e.from = length; length += e.len; }
  /** A point of the skin: s metres from the point, y high, d out. */
  const edgeAt = (s) => run.find((q) => s <= q.from + q.len) ?? run.at(-1);
  const P = (s, y, d, e = edgeAt(s)) => {
    const t = (s - e.from) / e.len, x = e.a[0] + (e.b[0] - e.a[0]) * t;
    return [x - lean(x, y) + e.n[0] * d, y, e.a[1] + (e.b[1] - e.a[1]) * t + e.n[1] * d];
  };
  const xAt = (s) => P(s, TOP, 0)[0];
  skin(f.fine, P, run, xAt, length);
  // Behind the panels: the dark wall that shows in their joints, and its inner face where it stands over the roof.
  for (const e of run) {
    const n = Math.ceil(e.len / 5), N = [e.n[0], 0, e.n[1]], back = [-e.n[0], 0, -e.n[1]];
    for (let i = 0; i < n; i++) {
      const s0 = e.from + (e.len * i) / n, s1 = e.from + (e.len * (i + 1)) / n - 1e-6, [x0, x1] = [xAt(s0), xAt(s1)];
      const face = (y0, y1, d, hex, dir) => f.quad(hex, P(s0, y0[0], d), P(s1, y0[1], d), P(s1, y1[1], d), P(s0, y1[0], d), dir);
      const foot = [footAt(x0), footAt(x1)], top = [topAt(x0), topAt(x1)];
      face(foot, top, -0.06, JOINT, N);
      face([LOW - 0.5, LOW - 0.5], top, -0.35, PALE, back);
      f.quad(LEDGE, P(s0, top[0], 0.05), P(s1, top[1], 0.05), P(s1, top[1], -0.4), P(s0, top[0], -0.4), UP);
      f.quad(LEDGE, P(s0, foot[0], 0.05), P(s1, foot[1], 0.05), P(s1, foot[1], -2.6), P(s0, foot[0], -2.6), DOWN);
    }
  }
  end(f, P, length);
  roof(p, f);
  // Under the point: ceiling with lines of light, legs, and the glass front of the ground floor that curves back into it.
  const at = (x, z) => [x, UNDER + 0.04, z], under = [SE, SW, [-9, 8.8], [-9, -7.8]].map(([x, z]) => at(x - lean(x, UNDER), z));
  f.quad(BLACK, ...under, DOWN);
  for (let k = 0; k < 14; k++) {
    const x = 18.5 + (k % 5) * 4.3 + hash01(k * 3.7) * 2, z = -6.4 + Math.floor(k / 5) * 5.4 + hash01(k * 5.1) * 2.4;
    if (x + 2.4 < 37.5 - z * 0.7) f.quad(GLOW, [x, UNDER - 0.03, z], [x + 2.4, UNDER - 0.03, z], [x + 2.4, UNDER - 0.03, z + 0.12], [x, UNDER - 0.03, z + 0.12], DOWN);
  }
  for (const [x, z] of LEGS) p.walls(rect(x - 0.5, x + 0.5, z - 0.4, z + 0.4), -drop - 0.5, UNDER, CONCRETE, rect(x - 0.85, x + 0.75, z - 0.5, z + 0.5));
  p.block(-34, 17, -drop - 0.5, 0.15, -6.1, 6.7, CONCRETE);
  edges(LOBBY).forEach((e, i) => { if (i !== 1) { curtain(f, e, 0.15, UNDER, 3.02, 1.5, [CLEAR, CLEAR_LIT], BLACK, { lit: 0.8, solid: 0.08, seed: i }); f.fine.grid(e, 0.15, UNDER, 1.5, 4, LEDGE, 0.07); } });
  vault(f, drop);
  revolvingDoor(f, p, 6, 6.6, 0, 1, { metal: LEDGE, y: 0.02 });
  slidingDoors(f, p, 1, 6.6, 0, 1, { metal: LEDGE, canopy: 0 });
  const roofed = [[-1.6, 8.5], [14, 8.5], [14, 13.9], [11.5, 13.3], [7.3, 13.8], [-1.6, 13.8]]; // the canopy over the entrance, from the base map
  f.walls(roofed, 3.35, 3.95, SILVER); lid(f, roofed, [5, 11], 3.95, LEDGE);
  roofed.forEach((a, i) => { const b = roofed[(i + 1) % roofed.length]; f.tri(GLOW, [a[0], 3.35, a[1]], [b[0], 3.35, b[1]], [5, 3.35, 11], DOWN); });
  for (const [x, z] of POSTS) p.cyl(0.09, 0.09, 3.4 + drop, 8, LEDGE, x, 1.65 - drop / 2, z);
}

/** The panels. Each room has a broad window and two narrow panels; slanting cuts run through both, another way in every room. */
function skin(f, P, run, xAt, length) {
  const half = (poly, side) => { // the part of a polygon in [s, y] where side(point) >= 0
    const out = [];
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length], u = side(a), v = side(b);
      if (u >= 0) out.push(a);
      if (u >= 0 !== v >= 0) out.push([a[0] + ((b[0] - a[0]) * u) / (u - v), a[1] + ((b[1] - a[1]) * u) / (u - v)]);
    });
    return out;
  };
  const JOIN = 0.03, foot = ([s, y]) => y - footAt(xAt(s)) - JOIN, head = ([s, y]) => topAt(xAt(s)) - JOIN - y;
  const piece = (poly, hex) => {
    const q = half(half(poly, foot), head);
    for (const e of run) { // a panel at a rounded corner of the town end bends with it
      const V = half(half(q, ([s]) => s - e.from), ([s]) => e.from + e.len - s).map(([s, y]) => P(s, y, 0, e));
      for (let i = 1; i + 1 < V.length; i++) f.tri(hex, V[0], V[i], V[i + 1], [e.n[0], 0, e.n[1]]);
    }
  };
  const cell = (s0, s1, y0, y1) => [[s0 + JOIN, y0 + JOIN], [s1 - JOIN, y0 + JOIN], [s1 - JOIN, y1 - JOIN], [s0 + JOIN, y1 - JOIN]];
  const n = Math.round(length / PERIOD), w = length / n, rows = Math.ceil((TOP - 1.4) / ROW), y0 = UNDER - 6 * ROW;
  for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) {
    const y = y0 + k * ROW, storey = Math.floor(k / 3), row = k % 3, r = hash01(i * 17.3 + storey * 71.7), way = Math.floor(r * 4), a = i * w, odd = (i + storey) % 2;
    if (y > topAt(xAt(a + w / 2)) + 1 || y + ROW < footAt(xAt(a + w / 2)) - 1) continue;
    const glass = hash01(i * 7.7 + storey * 31.3 + 5) < 0.25 ? PANE_LIT : PANE;
    const b = a + w * 0.5, c = a + w * 0.75, d = a + w, low = y0 + storey * 3 * ROW, high = low + 2 * ROW;
    // The slanting cut over the two rows of the window: from its left or right side, up or down.
    const [sa, sb] = [[a, a + w * 0.25], [a + w * 0.25, a], [b, a + w * 0.3], [a + w * 0.3, b]][way];
    const cut = r * 4 - way < 0.8 ? ([s, v]) => ((s - sa) - ((sb - sa) * (v - low)) / (high - low)) * (way < 2 ? 1 : -1) : null; // above 0 on the side of the glass
    const broad = cell(a, b, y, y + ROW);
    if (row < 2) {
      if (cut) { piece(half(broad, (q) => cut(q) - JOIN), glass); piece(half(broad, (q) => -cut(q) - JOIN), (row + odd) % 2 ? GREY : SILVER); } else piece(broad, glass);
    } else { // between two storeys: metal, cut the other way
      const s0 = way % 2 ? a + w * 0.12 : b - w * 0.12, tilt = (way % 2 ? 1 : -1) * w * 0.25, line = ([s, v]) => (s - s0) - (tilt * (v - y)) / ROW;
      piece(half(broad, (q) => line(q) - JOIN), odd ? SILVER : GREY); piece(half(broad, (q) => -line(q) - JOIN), way > 1 ? glass : odd ? GREY : SILVER);
    }
    const tones = [SILVER, GREY, PALE], tone = (m) => tones[(k + i + m * 2 + (hash01(i * 3.1 + k * 5.9 + m) < 0.3 ? 1 : 0)) % 3];
    piece(cell(b, c, y, y + ROW), tone(0));
    if (row === way % 3) { // now and then the slant goes on into the narrow panel next to it
      const q = cell(c, d, y, y + ROW); piece(way % 2 ? [q[0], q[1], q[2]] : [q[0], q[1], q[3]], tone(1)); piece(way % 2 ? [q[0], q[2], q[3]] : [q[1], q[2], q[3]], glass);
    } else piece(cell(c, d, y, y + ROW), tone(1));
  }
  // The rail for the window cleaners, on arms.
  const railAt = (s) => topAt(xAt(s)) - 0.4 - 1.1 * Math.max(0, (xAt(s) + 44) / 89), G = 0.4;
  for (let i = 0, m = Math.round(length / 3.5); i < m; i++) {
    const s0 = Math.max(4, (length * i) / m), s1 = Math.min(length - 0.02, (length * (i + 1)) / m), [u, v] = [railAt(s0), railAt(s1)], e = run.find((q) => s0 <= q.from + q.len), N = [e.n[0], 0, e.n[1]];
    if (s1 <= s0) continue;
    f.quad(LEDGE, P(s0, u, G), P(s1, v, G), P(s1, v + 0.12, G), P(s0, u + 0.12, G), N);
    f.quad(LEDGE, P(s0, u, G), P(s1, v, G), P(s1, v, G - 0.12), P(s0, u, G - 0.12), DOWN);
    f.quad(LEDGE, P(s0, u + 0.05, 0), P(s0 + 0.08, u + 0.05, 0), P(s0 + 0.08, u + 0.05, G), P(s0, u + 0.05, G), DOWN);
  }
}

/** The glazed end: seven storeys of dark panels and windows between shelves of metal, set back between the two long sides. */
function end(f, P, length) {
  const IN = 0.9, H = 26.8, base = UNDER + 0.55, storey = (H - base) / 7, E = (t, y, d = 0) => { // t = 0 at the south-west corner, 1 at the point
    const a = P(length - 1e-6, y, -0.4), b = P(0, y, -0.4);
    return [a[0] + (b[0] - a[0]) * t - IN + d, y, a[2] + (b[2] - a[2]) * t];
  };
  const N = [1, 0, 0.7], face = (hex, t0, t1, y0, y1, d) => f.quad(hex, E(t0, y0, d), E(t1, y0, d), E(t1, y1, d), E(t0, y1, d), N);
  const windows = [[0.03, 0.16], [0.24, 0.31], [0.45, 0.5], [0.63, 0.7], [0.76, 0.88]], cuts = [0, ...windows.flat(), 1];
  face(BLACK, 0, 1, UNDER, base, 0);
  for (let k = 0; k < 7; k++) {
    const y = base + k * storey;
    for (let i = 1; i < cuts.length; i++) face(BLACK, cuts[i - 1], cuts[i], y, y + storey, 0); // the face is twisted, as the point leans out more: in strips, or it comes through the windows
    windows.forEach(([t0, t1], i) => face(hash01(k * 13.1 + i * 7.3) < 0.7 ? CLEAR_LIT : CLEAR, t0, t1, y + 0.25, y + storey - 0.15, 0.05));
  }
  for (let k = 0; k <= 7; k++) { // the shelves
    const y = base + k * storey - 0.12, h = 0.2, d = 0.85;
    face(LEDGE, 0, 1, y, y + h, d);
    f.quad(LEDGE, E(0, y + h), E(1, y + h), E(1, y + h, d), E(0, y + h, d), UP); f.quad(LEDGE, E(0, y), E(1, y), E(1, y, d), E(0, y, d), DOWN);
  }
  for (const [s, dir] of [[0, [0, 0, 1]], [length - 1e-6, [0, 0, -1]]]) { // the edges of the long sides: their inner face and the thin front
    const t = topAt(s ? SW[0] : SE[0]), Q = (y, d, x) => { const q = P(s, y, d); return [q[0] - x, y, q[2]]; };
    f.quad(SILVER, Q(UNDER, -0.4, 0), Q(UNDER, -0.4, 2.2), Q(t, -0.4, 2.2), Q(t, -0.4, 0), dir);
    f.quad(SILVER, Q(UNDER, 0.05, 0), Q(UNDER, -0.4, 0), Q(t, -0.4, 0), Q(t, 0.05, 0), [1, 0, 0]);
  }
}

function roof(p, f) {
  const floor = LOW - 0.2, inner = [[25.5, -6.6], [-37.3, -6.6], [-38.4, -6], [-43.2, 6.6], [-43, 7.6], [25.5, 7.6]];
  f.quad(DECK, [25, floor, -7.4], [44, floor, -7.4], [33, floor, 8.4], [25, floor, 8.4], UP); // the terrace, open to the sky
  p.prism([...TOWN.map(([x, z]) => [x, z * 0.95]), [26, 8.4], [26, -7.4]], floor - 0.2, floor, DECK, DECK);
  for (const e of edges(inner)) { curtain(f, e, floor, GLASS_TOP, 3.2, 1.2, [CROWN, CROWN_LIT], BLACK, { lit: 0.5, solid: 0.04, seed: 3 }); f.fine.grid(e, floor, GLASS_TOP, 1.2, 1, BLACK, 0.05); }
  lid(f, inner, [-8, 0.5], GLASS_TOP, SEDUM); f.band(inner, GLASS_TOP - 0.15, GLASS_TOP + 0.12, 0.12, LEDGE);
  for (const [x, z, w, d, h] of [[-34, 1, 3.4, 4, 1.3], [-8, 4, 3.2, 3, 1.2], [-5, 0.5, 3, 2.4, 1], [18, -4.5, 2.4, 2.4, 1]]) p.box(w, h, d, LEDGE, x, GLASS_TOP + h / 2, z); // plant, from the aerial photo
  for (let i = 0; i < 9; i++) { // slats over the point
    const x = 34.4 + i * 1.05, z = Math.min(8.2, 8.4 - (x - 33.3) * 1.43);
    if (z > -6.6) p.box(0.55, 0.08, z + 7.4, LEDGE, x - 0.4, 26.7, (z - 7.4) / 2);
  }
}

/** The end of the ground floor towards the water: a quarter of a glass barrel. */
function vault(f, drop) {
  const n = 9, z0 = -6, z1 = 6.6, at = (i) => { const a = (Math.PI / 2) * (i / n); return [17 + (VAULT - 17) * Math.sin(a), 0.15 + (UNDER - 0.15) * Math.cos(a)]; };
  for (let i = 0; i < n; i++) {
    const [xa, ya] = at(i), [xb, yb] = at(i + 1), N = [ya - yb, xb - xa, 0];
    for (let k = 0; k < 6; k++) { const z = z0 + ((z1 - z0) * k) / 6, zz = z0 + ((z1 - z0) * (k + 1)) / 6; f.quad(hash01(i * 3.3 + k * 9.1) < 0.8 ? CLEAR_LIT : CLEAR, [xa, ya, z], [xa, ya, zz], [xb, yb, zz], [xb, yb, z], N); }
    for (let k = 0; k <= 6; k++) { const z = z0 + ((z1 - z0) * k) / 6; f.fine.quad(LEDGE, [xa + 0.04, ya + 0.04, z - 0.05], [xa + 0.04, ya + 0.04, z + 0.05], [xb + 0.04, yb + 0.04, z + 0.05], [xb + 0.04, yb + 0.04, z - 0.05], N); }
    f.fine.quad(LEDGE, [xb, yb + 0.08, z0], [xb, yb + 0.08, z1], [xb + 0.03, yb, z1], [xb + 0.03, yb, z0], [1, 0.3, 0]);
    for (const [z, s] of [[z0, -1], [z1, 1]]) f.quad(CLEAR_LIT, [xa, 0.15, z], [xb, 0.15, z], [xb, yb, z], [xa, ya, z], [0, 0, s]);
  }
  f.walls(rect(17, VAULT, z0, z1), -drop - 0.5, 0.15, CONCRETE);
}
