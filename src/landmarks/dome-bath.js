// The Dome of Visions at Lindholmen. Draws with the sculptor of landmarks-river.js, in world metres (east, north) with heights above the ground.
// No photographs or drawings were at hand: the comment says what is published, everything else is interpreted.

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
