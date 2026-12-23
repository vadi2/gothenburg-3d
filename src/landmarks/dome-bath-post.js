// The Dome of Visions at Lindholmen, the public sauna in Frihamnen and the old post office at Drottningtorget.
// All draw with the sculptor of landmarks-river.js, in world metres (east, north) with heights above the ground.
// No photographs or drawings were at hand: each comment says what is published, everything else is interpreted.

const glass = (hex, g = 1, lit = 0.35) => ({ hex, g, lit });
const TAU = Math.PI * 2, PANE = glass('#3f5260', 1, 0.35), HALL = glass('#5f7884', 1, 0.8), LAMP = glass('#f3dfb0', 0.05, 1.2);
/** Surface in lamplight: glows a little after dark without mirroring the sky. */
const warm = (hex, glow) => ({ hex, g: 0.001, glow });
const chance = (k) => Math.abs(Math.sin(k * 127.1) * 43758.5453) % 1;
const circle = (r, n, u = 0, v = 0) => Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * TAU), v + r * Math.sin((i / n) * TAU)]);
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const centre = (ring) => [0, 1].map((k) => { const v = ring.map((p) => p[k]); return (Math.min(...v) + Math.max(...v)) / 2; });

/** Upper half of a sphere of radius 1 cut into triangles: an icosahedron standing on a corner, each edge split in `f` (even). */
function geodesic(f) {
  const h = 1 / Math.sqrt(5), r = 2 * h, top = [0, 0, 1];
  const row = (z, turn) => Array.from({ length: 5 }, (_, i) => [r * Math.cos(((i + turn) / 5) * TAU), r * Math.sin(((i + turn) / 5) * TAU), z]);
  const hi = row(h, 0), lo = row(-h, 0.5), faces = [], edges = new Map();
  for (let i = 0; i < 5; i++) {
    const j = (i + 1) % 5;
    faces.push([top, hi[i], hi[j]], [hi[i], lo[i], hi[j]], [hi[j], lo[i], lo[j]]);
  }
  const panels = [], key = (p) => p.map((c) => Math.round(c * 1e4)).join();
  for (const [a, b, c] of faces) {
    const P = (i, j) => {
      const p = [0, 1, 2].map((k) => (a[k] * (f - i - j) + b[k] * i + c[k] * j) / f), l = Math.hypot(...p);
      return p.map((x) => x / l);
    };
    for (let i = 0; i < f; i++) for (let j = 0; i + j < f; j++) {
      for (const t of [[P(i, j), P(i + 1, j), P(i, j + 1)], ...(i + j < f - 1 ? [[P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]] : [])]) {
        if (t.some((p) => p[2] < -0.01)) continue;
        panels.push(t);
        t.forEach((p, k) => { const q = t[(k + 1) % 3]; edges.set([key(p), key(q)].sort().join(' '), [p, q]); });
      }
    }
  }
  return { panels, struts: [...edges.values()] };
}

/**
 * Dome of Visions: a dome of timber struts and transparent plastic by NCC. Published: about 20 m across and 10 m high.
 * NCC has written that it sold the dome, so it may have moved; the map data still has it. The mesh of the struts and all
 * that stands inside are interpreted. `clear` takes the see-through panels; `extra` holds the small building next to it.
 */
export function domeOfVisions(s, ring, ground, extra, clear) {
  if (!ring) return;
  const WOOD = warm('#b98d5b', 0.12), LIGHT = warm('#c9a273', 0.3), DARK = '#6d5138', FLOOR = warm('#a88a66', 0.34), BASE = '#8b8a86', LEAF = ['#5d8a3c', '#4d7a35', '#74994a'].map((k) => warm(k, 0.1));
  const DOORS = { ...HALL, glow: 0.6 };
  const mid = centre(ring), R = 10.1, Y = 0.85, DOOR = -2.36; // the door faces the paths in the south-west
  s.at(...mid, DOOR); clear.at(...mid, DOOR);
  s.prism(circle(R + 0.25, 40), -2, Y - 0.1, BASE, BASE);
  s.prism(circle(R + 0.05, 40), Y - 0.1, Y, DARK, FLOOR);
  const { panels, struts } = geodesic(4), at = (p, r = R) => [p[0] * r, p[1] * r, Y + p[2] * r * 0.97];
  const door = (p) => p[0] > 0.9 && Math.abs(p[1]) < 0.2 && p[2] < 0.3; // struts that the porch replaces
  for (const [a, b] of struts) if (!(door(a) && door(b))) s.beam(at(a), at(b), 0.085, 0.085, a[2] + b[2] < 0.02 ? DARK : WOOD, 4);
  for (const t of panels) clear.tri(...t.map((p) => at(p, R + 0.05)), '#dfe9ea', false, t);
  for (const p of new Set(struts.flat().map((q) => q.map((c) => c.toFixed(4)).join()))) {
    const q = p.split(',').map(Number);
    if (!door(q)) s.beam(at(q, R - 0.12), at(q, R + 0.12), 0.17, 0.15, DARK, 6);
  }
  // Porch through the shell.
  s.box(R - 2.4, R + 1.3, -1.75, 1.75, Y + 2.75, Y + 2.95, DARK, LIGHT);
  for (const q of [-1, 1]) s.box(R - 2.4, R + 1.3, q * 1.65 - 0.1, q * 1.65 + 0.1, Y - 0.1, Y + 2.75, LIGHT);
  for (const q of [-0.8, 0.8]) { s.box(R + 0.55, R + 0.65, q - 0.76, q + 0.76, Y, Y + 2.7, DARK); s.quad([R + 0.67, q - 0.62, Y + 0.12], [R + 0.67, q + 0.62, Y + 0.12], [R + 0.67, q + 0.62, Y + 2.58], [R + 0.67, q - 0.62, Y + 2.58], DOORS); }
  s.box(R + 1.3, R + 2.5, -1.75, 1.75, -1.5, Y - 0.35, BASE); s.box(R - 0.2, R + 1.3, -1.75, 1.75, -1.5, Y - 0.05, BASE, FLOOR);
  // Inside: a boarded house with a terrace on its roof, stairs, planters, tables and hanging lamps.
  const house = [[-6.4, -3.6], [-0.4, -3.6], [-0.4, 3.6], [-6.4, 3.6]];
  s.prism(house, Y, Y + 3.1, LIGHT, FLOOR);
  s.windows(house, Y, Y + 3, WOOD, { step: 0.4, gap: 0.34, out: 0.02 });
  s.windows(house, Y + 0.3, Y + 2.5, DARK, { step: 2, gap: 0.5, out: 0.04 });
  s.windows(house, Y + 0.38, Y + 2.42, HALL, { step: 2, gap: 0.66, out: 0.06 });
  s.prism(s.offset(house, 0.3), Y + 3.1, Y + 3.3, DARK, FLOOR, WOOD);
  s.railing(s.offset(house, 0.15), Y + 3.3, 1, WOOD, 1.2);
  for (let i = 0; i < 11; i++) s.box(-6 + i * 0.42, -5.55 + i * 0.42, 3.95, 5, Y + 0.28 * i, Y + 0.28 * (i + 1), WOOD, LIGHT);
  const bush = (u, v, y, r, k) => s.grid(Array.from({ length: 5 }, (_, j) => Array.from({ length: 7 }, (_, i) => {
    const p = -Math.PI / 2 + (j / 4) * Math.PI, t = (-i / 6) * TAU, q = r * (0.75 + 0.5 * chance((i % 6) + j * 9 + k * 31));
    return [u + q * Math.cos(p) * Math.cos(t), v + q * Math.cos(p) * Math.sin(t), y + (j % 4 ? q : r) * Math.sin(p)];
  })), (a, c) => LEAF[(a * 3 + c + k) % 3]);
  [[1.6, 6.6, 1.5], [4.2, 5.7, 1.1], [5.6, -4.8, 1.2], [2, -7, 1.6], [-2.6, -6.9, 1.1], [-5, 1.2, 0.8, 3.3], [-5.2, -2, 0.7, 3.3]].forEach(([u, v, r, y = 0], k) => {
    s.box(u - 0.7, u + 0.7, v - 0.7, v + 0.7, Y + y, Y + y + 0.6, DARK, '#4b3a2a');
    s.beam([u, v, Y + y + 0.6], [u, v, Y + y + 0.8 + r], 0.09, 0.05, DARK, 5);
    for (let c = 0; c < 5; c++) { const t = c * 2.4 + k, q = c ? r * 0.55 : 0; bush(u + q * Math.cos(t), v + q * Math.sin(t), Y + y + 0.8 + r * (c ? 0.55 + 0.25 * c : 1), r * (0.5 + 0.12 * chance(c + k * 7)), k + c * 5); }
  });
  for (const [u, v] of [[2.6, 2.4], [2.8, -2.2], [5.6, 1.8]]) {
    s.prism(circle(0.6, 10, u, v), Y + 0.7, Y + 0.76, LIGHT, LIGHT, LIGHT); s.beam([u, v, Y], [u, v, Y + 0.7], 0.05, 0.05, DARK, 6);
    for (const [a, b] of circle(1, 3, u, v)) { s.box(a - 0.2, a + 0.2, b - 0.2, b + 0.2, Y + 0.42, Y + 0.47, WOOD); s.beam([a, b, Y], [a, b, Y + 0.42], 0.05, 0.05, DARK, 4); }
  }
  for (const [u, v, y] of [[2.7, 0, 4.4], [3.6, 3.8, 3.8], [3.6, -3.8, 3.8], [-3.4, 0, 6]]) { s.prism(circle(0.28, 8, u, v), Y + y, Y + y + 0.34, LAMP, DARK, LAMP); s.lamp(u, v, Y + y, 1, 0, true); s.rope([u, v, Y + y + 0.3], [u, v, Y + Math.sqrt(R * R - u * u - v * v) * 0.97]); }
  s.at(0, 0, 0); clear.at(0, 0, 0);
  for (const { ring: r } of extra) {
    s.prism(r, -2, 2.7, '#b98d5b', BASE);
    s.windows(r, 0.1, 2.6, DARK, { step: 0.3, gap: 0.25, out: 0.02 });
    s.windows(r, 0.05, 2.2, DARK, { step: 2.2, gap: 1.2, out: 0.05, filter: (a, b) => length(a, b) > 5 });
    s.prism(s.offset(r, 0.25), 2.7, 2.9, DARK, BASE, DARK);
  }
  const [c, d] = [Math.cos(DOOR), Math.sin(DOOR)], P = (u, v) => [mid[0] + u * c - v * d, mid[1] + u * d + v * c];
  return [circle(R + 0.3, 24, ...mid), [P(R - 1, -1.75), P(R + 1.4, -1.75), P(R + 1.4, 1.75), P(R - 1, 1.75)], ...extra.map((e) => e.ring)];
}

/**
 * Allmänna bastun in Frihamnen, 2015 (Raumlabor Berlin and helpers): a sauna on posts over the water, reached by a wooden
 * bridge, clad in rusty sheet steel, with walls of recycled bottles round the changing rooms. Outline and height are map
 * data. Where the window, the bottles, the door and the high end of the roof are is interpreted.
 */
export function allmannaBastun(s, ring) {
  if (!ring) return;
  const RUST = ['#74503c', '#684737', '#7f5a42', '#5d4032'], DARK = '#3b2a21', DECK = '#8f7355', GAP = '#5f4a36', POST = '#54412f', STEEL = '#6f6a64';
  s.finish([STEEL], 0.4, true); s.finish(RUST, 0.8);
  const BOTTLES = [['#4f8f4a', 0.12], ['#6fae8c', 0.2], ['#a0692a', 0.3], ['#b9cdc4', 0.4]].map(([hex, glow]) => ({ hex, g: 0.5, glow }));
  const [E, N] = centre(ring), Y = 0.42, R = 6.7;
  s.at(0, 0, 0);
  const deck = circle(R, 12, E, N);
  s.prism(deck, 0.18, Y, POST, DECK, POST);
  for (let v = -R + 0.4; v < R; v += 0.32) { const h = Math.sqrt(Math.max(0, (R * 0.965) ** 2 - v * v)); s.quad([E - h, N + v, Y + 0.01], [E + h, N + v, Y + 0.01], [E + h, N + v + 0.035, Y + 0.01], [E - h, N + v + 0.035, Y + 0.01], GAP); }
  for (const [e, n] of circle(R - 0.7, 8, E, N)) s.beam([e, n, -2.5], [e, n, 0.2], 0.16, 0.16, POST, 8, true);
  const side = (a, b) => Math.atan2((a[1] + b[1]) / 2 - N, (a[0] + b[0]) / 2 - E);
  s.railing(deck, Y, 1.05, POST, 1.3, false, (a, b) => { const t = side(a, b); return !(Math.abs(t) > 2.5 || (t > -1.6 && t < -1)); });
  // Ladder into the harbour through the gap in the south.
  const L = (d, o) => { const t = -1.31, r = R * 0.966 + o; return [E + r * Math.cos(t) - d * Math.sin(t), N + r * Math.sin(t) + d * Math.cos(t)]; };
  for (const d of [-0.3, 0.3]) s.beam([...L(d, 0.1), -1.6], [...L(d, 0.1), Y + 0.95], 0.03, 0.03, STEEL, 5);
  for (let y = -0.9; y < Y; y += 0.3) s.beam([...L(-0.3, 0.1), y], [...L(0.3, 0.1), y], 0.025, 0.025, STEEL, 5);

  // Cabin: upright sheets of steel under a roof that climbs towards the harbour in the south-east.
  const tilt = ([e, n]) => (e - E) * 0.8 - (n - N) * 0.6, t0 = Math.min(...ring.map(tilt)), t1 = Math.max(...ring.map(tilt));
  const top = (p) => 4.3 + ((tilt(p) - t0) / (t1 - t0)) * 3.3;
  const count = ring.length, edge = (i) => [ring[i % count], ring[(i + 1) % count]];
  /** Index of the wall longer than `min` whose middle lies closest to a direction seen from the centre. */
  const facing = (dir, min) => ring.map((_, i) => i).filter((i) => length(...edge(i)) > min).sort((i, j) => Math.cos(side(...edge(j)) - dir) - Math.cos(side(...edge(i)) - dir))[0];
  const view = facing(-2.2, 3.5), door = facing(Math.PI * 0.97, 1.5), bottles = facing(2.2, 1.8);
  s.skin(ring, () => Y, ring, (i) => top(ring[i]), RUST[1]);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % count], l = length(a, b), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, n = Math.max(1, Math.round(l / 0.24));
    const P = (t, y, o) => [a[0] + du * t + dv * o, a[1] + dv * t - du * o, y];
    const Q = (x0, x1, y0, y1, o, k) => s.quad(P(x0, y0, o), P(x1, y0, o), P(x1, y1, o), P(x0, y1, o), k);
    for (let j = 0; j < n; j++) {
      // Corrugation: a rib with two flanks, in sheets about 1.9 m tall that rusted differently.
      const x = (j * l) / n, w = l / n, h = top(P(x + w / 2, 0, 0));
      for (let y = Y, r = 0; y < h - 0.05; y += 1.9, r++) {
        const z = Math.min(h, y + 1.9), k = RUST[Math.floor(chance(Math.floor(j / 4) * 7 + r * 13 + i * 29) * 4)];
        s.quad(P(x + w * 0.1, y, 0), P(x + w * 0.35, y, 0.05), P(x + w * 0.35, z, 0.05), P(x + w * 0.1, z, 0), k);
        Q(x + w * 0.35, x + w * 0.65, y, z, 0.05, k);
        s.quad(P(x + w * 0.65, y, 0.05), P(x + w * 0.9, y, 0), P(x + w * 0.9, z, 0), P(x + w * 0.65, z, 0.05), k);
      }
    }
    if (i === view) {
      const m = l / 2;
      Q(m - 1.75, m + 1.75, 1.75, 4.05, 0.1, DARK);
      for (const d of [-1, 1]) Q(m + d * 0.83 - 0.78, m + d * 0.83 + 0.78, 1.87, 3.93, 0.13, HALL);
      s.along(a, b); s.box(-1.85, 1.85, -0.45, 0, 4.05, 4.15, RUST[2]); s.box(-1.75, 1.75, -0.5, -0.05, 0.85, 0.95, DECK); for (const u of [-1.4, 1.4]) s.box(u - 0.05, u + 0.05, -0.45, -0.1, Y, 0.85, POST); s.at(0, 0, 0);
    }
    if (i === door) {
      const m = l / 2;
      Q(m - 0.6, m + 0.6, Y, 2.7, 0.09, DARK); Q(m - 0.5, m + 0.5, Y + 0.05, 2.6, 0.12, DECK);
      for (let x = m - 0.35; x < m + 0.5; x += 0.17) Q(x, x + 0.02, Y + 0.05, 2.6, 0.13, GAP);
      Q(m - 0.2, m + 0.2, 1.7, 2.3, 0.14, HALL); Q(m + 0.36, m + 0.41, 1.25, 1.6, 0.16, STEEL);
      s.along(a, b); s.box(-0.9, 0.9, -0.9, 0, 2.85, 2.93, RUST[0]); s.box(-0.12, 0.12, -0.16, -0.06, 2.72, 2.84, LAMP); s.lamp(0, -0.2, 2.75, 0, -1, true); s.at(0, 0, 0);
    }
    if (i === bottles) {
      Q(0.2, l - 0.2, 0.7, 3.2, 0.08, DARK);
      for (let y = 0.84, r = 0; y < 3.1; y += 0.16, r++) for (let x = 0.32 + (r % 2) * 0.09; x < l - 0.3; x += 0.18) {
        s.poly(Array.from({ length: 6 }, (_, q) => P(x + 0.075 * Math.cos((q / 6) * TAU), y + 0.075 * Math.sin((q / 6) * TAU), 0.1)), BOTTLES[Math.floor(chance(r * 17 + x * 5.3) * 4)]);
      }
    }
  });
  const eaves = s.offset(ring, 0.12);
  s.skin(eaves, (i) => top(ring[i]) - 0.12, eaves, (i) => top(ring[i]) + 0.1, DARK);
  s.cap(eaves, (p) => top(p) + 0.1, RUST[3]);
  // Chimney of the stove.
  const f = [E + 1.2, N + 1], y = top(f);
  s.beam([...f, y - 0.2], [...f, 8.7], 0.16, 0.16, STEEL, 10, true); s.beam([...f, 8.75], [...f, 8.95], 0.3, 0.08, STEEL, 10);
  s.at(0, 0, 0);
  return [ring];
}

/**
 * The old central post office at Drottningtorget, opened in 1925 (Ernst Torulf), a hotel since 2012. The outline, height
 * and grey roof are map data. No source in reach describes the front, so stone, pilasters, columns and doors are a
 * free drawing of a monumental building of its time. The tower that was added for the hotel is left out: its place is unknown.
 */
export function posthuset(s, ring) {
  if (!ring) return;
  const STONE = '#b3a48f', PALE = '#c6b9a5', JOINT = '#93866f', GRANITE = '#5f6165', FRAME = '#e3ddd0', ROOF = '#5e6b71', SEAM = '#515d63', OAK = '#4f3a28', RECESS = '#a29480';
  s.finish([ROOF, SEAM], 0.5); s.finish([FRAME, OAK], 0.5);
  s.photo([STONE, RECESS], 'plaster-rough'); s.photo([GRANITE], 'granite-blocks');
  const Y = 2.3, G = Y + 4.6, C = G + 0.4, E = C + 7.6, TOP = E + 1.8, n = ring.length; // the ground falls 2 m towards the canal
  s.at(0, 0, 0);
  s.prism(ring, -2, TOP, STONE, ROOF);
  s.skin(s.offset(ring, 0.28), () => -2, s.offset(ring, 0.28), () => Y - 0.15, GRANITE); s.skin(s.offset(ring, 0.28), () => Y - 0.15, s.offset(ring, 0.1), () => Y, PALE);
  const course = (y0, y1, d, k = PALE) => { const r = s.offset(ring, d); s.prism(r, y0, y1, k, k, k); };
  course(G, C, 0.38); course(E, E + 0.5, 0.42); course(E + 1.05, E + 1.3, 0.7); course(E + 1.3, E + 1.55, 1.05);
  for (let y = Y + 0.57; y < G - 0.1; y += 0.575) s.windows(ring, y, y + 0.06, JOINT, { step: 1e3, gap: 0, out: 0.03 });
  const front = ring.map((_, i) => i).filter((i) => length(ring[i], ring[(i + 1) % n]) > 80)[0];
  const solids = [ring];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n], l = length(a, b);
    if (l < 8) return;
    s.along(a, b); // u along the wall, -v out of the building
    const face = (u0, u1, y0, y1, o, k) => s.quad([u0, -o, y0], [u1, -o, y0], [u1, -o, y1], [u0, -o, y1], k);
    /** Block on the wall reaching `o` out: only the faces that show, of t(op), b(ottom) and s(ides) next to the front. */
    const block = (u0, u1, y0, y1, o, k, show) => {
      face(u0, u1, y0, y1, o, k);
      if (show.includes('s')) { s.quad([u0, 0, y0], [u0, -o, y0], [u0, -o, y1], [u0, 0, y1], k); s.quad([u1, -o, y0], [u1, 0, y0], [u1, 0, y1], [u1, -o, y1], k); }
      if (show.includes('t')) s.quad([u0, -o, y1], [u1, -o, y1], [u1, 0, y1], [u0, 0, y1], k);
      if (show.includes('b')) s.quad([u0, 0, y0], [u1, 0, y0], [u1, -o, y0], [u0, -o, y0], k);
    };
    const main = i === front, bays = main ? 19 : Math.max(2, Math.round((l - 1.6) / 4.6)), w = (l - 1.6) / bays, at = (j) => -l / 2 + 0.8 + (j + 0.5) * w;
    const centre = (j) => main && j >= 6 && j <= 12, OUT = 1.5; // the middle of the front stands out behind columns
    const window = (u, half, y0, y1, o, rows, k = PANE) => {
      face(u - half - 0.22, u + half + 0.22, y0 - 0.2, y1 + 0.24, o + 0.05, PALE); face(u - half, u + half, y0, y1, o + 0.07, FRAME);
      for (let r = 0; r < rows; r++) for (const d of [-1, 1]) { const h = (y1 - y0) / rows, m = u + d * half * 0.5; face(m - half * 0.44, m + half * 0.44, y0 + r * h + 0.05, y0 + (r + 1) * h - 0.05, o + 0.09, k); }
    };
    for (let j = 0; j < bays; j++) {
      const u = at(j);
      if (!centre(j)) { window(u, 0.95, Y + 1, Y + 3.6, 0, 2, HALL); if (!main) window(u, 0.6, Y - 1.5, Y - 0.6, 0.3, 1); }
      const o = 0;
      face(u - w / 2 + 0.5, u + w / 2 - 0.5, C, E, o + 0.02, RECESS);
      window(u, 1, C + 0.9, C + 4, o, 3); window(u, 0.9, C + 5.2, C + 7, o, 2);
      block(u - 1.45, u + 1.45, C + 4.35, C + 4.6, 0.42, PALE, 'tbs'); // hood
      if (j % 2 === 0) s.poly([[u - 1.45, -0.4, C + 4.6], [u + 1.45, -0.4, C + 4.6], [u, -0.4, C + 5.05]], PALE);
      block(u - 1.3, u + 1.3, C + 0.5, C + 0.68, 0.3, PALE, 'tb'); // sill
      face(u - 0.5, u + 0.5, E + 0.62, E + 0.95, 0.03, JOINT);
      for (let q = -2; q <= 2; q++) block(u + (q * w) / 5 - 0.14, u + (q * w) / 5 + 0.14, E + 0.85, E + 1.05, 0.66, PALE, 'b'); // brackets below the cornice
    }
    for (let j = 0; j <= bays; j++) {
      const u = -l / 2 + 0.8 + j * w;
      if (main && j >= 6 && j <= 13) {
        s.beam([u, -0.95, C + 0.35], [u, -0.95, E - 0.45], 0.52, 0.44, PALE, 14, true);
        s.box(u - 0.62, u + 0.62, -1.5, -0.33, C, C + 0.35, PALE); s.box(u - 0.6, u + 0.6, -1.5, -0.35, E - 0.2, E, PALE); s.beam([u, -0.95, E - 0.45], [u, -0.95, E - 0.2], 0.46, 0.6, PALE, 14);
      } else {
        block(u - 0.45, u + 0.45, C, E, 0.3, PALE, 's'); block(u - 0.55, u + 0.55, C, C + 0.35, 0.4, PALE, 'ts'); block(u - 0.55, u + 0.55, E - 0.35, E, 0.4, PALE, 'bs');
      }
    }
    if (!main) return;
    const x0 = at(6) - w / 2 - 0.9, x1 = at(12) + w / 2 + 0.9;
    s.box(x0, x1, -OUT, 0, -2, Y, GRANITE); s.box(x0, x1, -OUT, 0, Y, G, STONE); s.box(x0 - 0.15, x1 + 0.15, -OUT - 0.2, 0, G, C, PALE);
    for (let y = Y + 0.575; y < G - 0.1; y += 0.575) face(x0, x1, y, y + 0.06, OUT + 0.02, JOINT);
    s.box(x0, x1, -OUT - 0.1, 0, E, E + 1.05, PALE); s.box(x0 - 0.3, x1 + 0.3, -OUT - 0.7, 0, E + 1.05, E + 1.55, PALE);
    s.box(x0 + 0.5, x1 - 0.5, -OUT + 0.3, 4, E + 1.55, E + 4, STONE, ROOF); s.box(x0 + 0.3, x1 - 0.3, -OUT + 0.1, 4.2, E + 4, E + 4.3, PALE, ROOF);
    for (let j = 6; j <= 12; j++) {
      const u = at(j), arch = (r, y, o, k) => s.poly([[u - r, -o, y], [u + r, -o, y], ...Array.from({ length: 9 }, (_, q) => [u + r * Math.cos((q / 8) * Math.PI), -o, Y + 2.8 + r * Math.sin((q / 8) * Math.PI)])], k);
      face(u - 1.5, u + 1.5, E + 2.2, E + 3.4, OUT - 0.28, RECESS);
      if (j < 8 || j > 10) { window(u, 0.95, Y + 1, Y + 3.6, OUT, 2, HALL); continue; }
      arch(1.45, Y, OUT + 0.05, PALE); arch(1.2, Y, OUT + 0.08, OAK); arch(1.02, Y + 2.75, OUT + 0.1, HALL);
      for (const d of [-0.55, 0.55]) { face(u + d - 0.42, u + d + 0.42, Y + 0.9, Y + 2.45, OUT + 0.1, HALL); face(u + d - 0.42, u + d + 0.42, Y + 0.15, Y + 0.75, OUT + 0.1, '#5d4632'); }
      for (const d of j === 9 ? [-w / 2, w / 2] : []) { s.beam([u + d, -OUT - 0.05, Y + 3.1], [u + d, -OUT - 0.4, Y + 3.1], 0.04, 0.04, OAK, 5); s.box(u + d - 0.17, u + d + 0.17, -OUT - 0.57, -OUT - 0.23, Y + 2.7, Y + 3.25, LAMP, OAK); s.lamp(u + d, -OUT - 0.6, Y + 2.95, 0, -1); }
    }
    for (let k = 0; k < 3; k++) s.box(at(8) - w / 2 - 0.4 * k, at(10) + w / 2 + 0.4 * k, -OUT - 0.8 - 0.4 * k, -OUT, -2, Y - 0.02 - 0.15 * k, GRANITE, '#74767a');
    const du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, P = (u, o) => [(a[0] + b[0]) / 2 + du * u + dv * o, (a[1] + b[1]) / 2 + dv * u - du * o];
    solids.push([P(x0, OUT), P(x1, OUT), P(x1, -1), P(x0, -1)]);
  });
  s.at(0, 0, 0);
  // Parapet and a hipped roof round a glazed court. The small jogs of the outline are left out up here.
  const plain = ring.filter((p, i) => length(p, ring[(i + 1) % n]) > 5), up = (d) => s.offset(plain, d);
  s.skin(up(-0.2), () => TOP - 0.3, up(-0.2), () => TOP + 0.5, PALE);
  s.loft([[up(-0.2), TOP + 0.5], [up(-0.7), TOP + 0.5], [up(-9), TOP + 4.6], [up(-10), TOP + 4.7], [up(-17), TOP + 2.2]], ROOF, SEAM);
  /** Lines straight up a hipped slope between two rings, about `step` apart and cut off at the hips. */
  const rafters = (r0, r1, y0, y1, step, fn) => r0.forEach((a, i) => {
    const j = (i + 1) % r0.length, b = r0[j], l = length(a, b), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l;
    const [[u0, d], [u1]] = [r1[i], r1[j]].map(([e, n]) => [(e - a[0]) * du + (n - a[1]) * dv, (n - a[1]) * du - (e - a[0]) * dv]), m = Math.round(l / step);
    const high = (x) => Math.max(0, Math.min(1, x / u0, (l - x) / (l - u1))), P = (x, t) => [a[0] + du * x - dv * d * t, a[1] + dv * x + du * d * t, y0 + (y1 - y0) * t];
    for (let k = 0; k < m; k++) fn((k * l) / m, ((k + 1) * l) / m, high, P);
  });
  rafters(up(-0.7), up(-9), TOP + 0.53, TOP + 4.63, 1.6, (x, _, high, P) => { if (high(x) > 0.02) s.beam(P(x, 0), P(x, high(x)), 0.045, 0.045, SEAM, 3); });
  const COURT = { ...HALL, glow: 0.4 }, g0 = up(-17), g1 = up(-31);
  s.loft([[g0, TOP + 2.2], [g1, TOP + 6.2]], SEAM, SEAM);
  rafters(g0, g1, TOP + 2.26, TOP + 6.26, 2, (x0, x1, high, P) => {
    const n = 3, a = x0 + 0.06, b = x1 - 0.06, h = [high(a), high(b)];
    for (let k = 0; k < n; k++) { const f = [k / n + 0.008, (k + 1) / n - 0.008], [y0, y1, z0, z1] = [Math.min(h[0], f[0]), Math.min(h[0], f[1]), Math.min(h[1], f[0]), Math.min(h[1], f[1])]; if (y1 > y0 || z1 > z0) s.quad(P(a, y0), P(b, z0), P(b, z1), P(a, y1), COURT); }
  });
  for (const f of [0.15, 0.4, 0.65, 0.88]) { const k = plain.length, i = Math.floor(f * k), p = up(-9.5)[i], q = up(-9.5)[(i + 1) % k], m = p.map((c, d) => (c + q[d]) / 2); s.box(m[0] - 0.8, m[0] + 0.8, m[1] - 0.8, m[1] + 0.8, TOP + 3.5, TOP + 6.4, STONE, SEAM); s.box(m[0] - 0.95, m[0] + 0.95, m[1] - 0.95, m[1] + 0.95, TOP + 6.1, TOP + 6.4, PALE, SEAM); }
  return solids;
}
