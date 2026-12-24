// The public sauna in Frihamnen (Raumlabor Berlin and helpers, 2015): a head of old corrugated sheets on three legs and a stair core,
// standing on a concrete dolphin of the harbour. After photos from four sides (docs/reference/hisingen-compared.md); outline from the map.
// Sizes are measured in the photos against the map's outline, about 0.3 m either way. Drawn with the sculptor of landmarks-river.js:
// u runs away from the bridge (east by south), v towards the wall with the window (north by east), y is height above the ground.

const ZINC = ['#8b959b', '#7c868c', '#969fa4', '#848e94', '#6f787d', '#a0a8ab'], STAINED = ['#867f77', '#7f776f'], DARK = '#565d61', TRIM = '#d6dadb';
const RUST = '#5f4438', TREAD = '#5a4236', OLD = '#8a8781', WET = '#6a6863', RUBBER = '#26272a', BLACK = '#232527', YELLOW = '#b98d2e', DOOR = '#c3c7c5';
const PANE = { hex: '#4a5a62', g: 1, lit: 1.01 }, LAMP = { hex: '#f3dfb0', g: 0.05, lit: 1.2 };
const DECK = 0.42, BELLY = 4.1, RIDGE = 9.4, W = -3.1, N = 2.9;
const roofAt = (v) => RIDGE - (v > -0.4 ? 0.21 * (v + 0.4) : 0.4 * (-0.4 - v));
const chance = (k) => Math.abs(Math.sin(k * 127.1) * 43758.5453) % 1;
const minus = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };

/** The part of a convex polygon where fn(point) >= 0. */
function cut(p, fn) {
  const out = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], x = fn(a), y = fn(b);
    if (x >= 0) out.push(a);
    if ((x >= 0) !== (y >= 0)) { const t = x / (x - y); out.push(a.map((c, j) => c + t * (b[j] - c))); }
  });
  return out;
}

const RIB = 0.2, SHEET = 5, LONG = 2.3; // width of a wave, waves to a sheet, longest sheet
/** Corrugated sheets of different age on a flat convex polygon (corners counter-clockwise seen from outside); the waves run up and down. */
function sheets(s, p, seed) {
  const n = unit(cross(minus(p[1], p[0]), minus(p[2], p[0]))), t = Math.abs(n[2]) > 0.999 ? [1, 0, 0] : unit([-n[1], n[0], 0]), up = cross(n, t);
  const flat = p.map((q) => { const d = minus(q, p[0]); return [dot(d, t), dot(d, up)]; });
  const P = ([x, y], o) => p[0].map((c, i) => c + t[i] * x + up[i] * y + n[i] * o);
  const x0 = Math.min(...flat.map((q) => q[0])), x1 = Math.max(...flat.map((q) => q[0])), y0 = Math.min(...flat.map((q) => q[1])), y1 = Math.max(...flat.map((q) => q[1]));
  s.poly(p, DARK);
  const waves = Math.max(1, Math.round((x1 - x0) / RIB)), w = (x1 - x0) / waves;
  for (let i = 0; i < waves; i++) {
    const column = Math.floor(i / SHEET), a = x0 + i * w;
    for (let y = y0 - LONG * chance(column + seed * 3.7) * 0.7, r = 0; y < y1; y += LONG, r++) {
      const c = chance(column * 7.3 + r * 13.1 + seed * 29.7), k = c < 0.09 ? STAINED[r % 2] : ZINC[Math.floor(chance(c * 91) * ZINC.length)];
      for (const [from, o0, o1] of [[a, 0.004, 0.04], [a + w / 2, 0.04, 0.004]]) {
        const lift = 0.006 * (r % 2); // sheets overlap
        const piece = [(q) => q[0] - from, (q) => from + w / 2 - q[0], (q) => q[1] - y, (q) => y + LONG - q[1]].reduce((f, fn) => cut(f, fn), flat);
        if (piece.length > 2) s.poly(piece.map((q) => P(q, lift + o0 + ((q[0] - from) / (w / 2)) * (o1 - o0))), k);
      }
    }
  }
}

/** Railing of rusty steel with a mesh, along points [u, v, y] at its foot. */
function rail(s, line) {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], up = (p, h) => [p[0], p[1], p[2] + h], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.4));
    for (const h of [0.12, 1.05]) s.beam(up(a, h), up(b, h), 0.025, 0.025, RUST, 4);
    for (let j = 0; j <= n; j++) { const p = a.map((c, q) => c + ((b[q] - c) * j) / n); s.beam(p, up(p, 1.05), 0.028, 0.028, RUST, 4); }
    for (let h = 0.25; h < 1; h += 0.13) s.rope(up(a, h), up(b, h)); // the mesh, as fine lines
  }
}

/** Flight of `n` steps between two edges [[u, v], [u, v]] (left and right, seen going up) at heights y0 and y1. */
function flight(s, [l0, r0], [l1, r1], y0, y1, n) {
  const at = (a, b, f, y) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, y];
  for (let i = 0; i < n; i++) {
    const y = y0 + ((i + 1) * (y1 - y0)) / (n + 1), f = i / n, g = (i + 1) / n, top = [at(l0, l1, f, y), at(r0, r1, f, y), at(r0, r1, g, y), at(l0, l1, g, y)];
    s.poly(top, TREAD); s.poly(top.map(([u, v, h]) => [u, v, h - 0.05]).reverse(), TREAD);
    s.quad([...top[0].slice(0, 2), y - 0.05], [...top[1].slice(0, 2), y - 0.05], top[1], top[0], TREAD);
  }
  for (const [a, b] of [[l0, l1], [r0, r1]]) {
    for (const [p, q] of [[a, b], [b, a]]) { const h = (r) => (r === a ? y0 : y1); s.quad([...p, h(p) - 0.12], [...q, h(q) - 0.12], [...q, h(q) + 0.14], [...p, h(p) + 0.14], RUST); }
    rail(s, [[...a, y0 + 0.05], [...b, y1 + 0.05]]);
  }
}

export function frihamnenSauna(s, ring) {
  if (!ring) return;
  s.detailsFirst = true;
  s.finish([...ZINC, ...STAINED, TRIM], 0.42); s.finish([DARK, RUST, TREAD], 0.75); s.finish([RUBBER, BLACK, YELLOW, DOOR], 0.55); s.photo([OLD, WET], 'concrete');
  const E = -578.6, NORTH = 1080.2, TURN = (-17 * Math.PI) / 180;
  s.at(E, NORTH, TURN);

  // The dolphin: a slab on slanting piles, with a fender on the harbour side.
  const slab = [[-3.3, -3.3], [3, -3.3], [3.3, -3], [3.3, 3], [3, 3.3], [-3.3, 3.3]];
  s.prism(slab, -0.2, DECK, OLD, OLD); s.prism(s.offset(slab, 0.03), -0.8, -0.2, OLD, OLD, WET);
  for (const u of [-2.6, -0.9, 0.9, 2.6]) for (const v of [-2.6, 0, 2.6]) { const du = u > 0 ? 0.35 : -0.35; s.beam([u - du, v * 0.95, -0.75], [u + du, v * 1.06, -4.5], 0.24, 0.24, WET, 4); }
  s.box(3.2, 3.5, -2.8, 0, -1.15, -0.2, OLD);
  s.beam([3.95, -2.4, -0.25], [3.95, -0.5, -0.25], 0.58, 0.58, RUBBER, 16, true);
  for (const [v, d] of [[-2.41, -1], [-0.49, 1]]) s.beam([3.95, v, -0.25], [3.95, v + d * 0.02, -0.25], 0.27, 0.27, WET, 12);
  s.beam([3.95, -0.6, -0.25], [3.95, 0.1, -0.25], 0.08, 0.08, BLACK, 8, true);
  s.beam([1.3, -2.5, DECK], [1.3, -2.5, DECK + 0.34], 0.17, 0.13, YELLOW, 10, true); s.beam([1.18, -2.5, DECK + 0.38], [1.55, -2.5, DECK + 0.42], 0.13, 0.12, YELLOW, 8, true);
  s.box(-4.6, -3.25, -1.25, 1, DECK - 0.14, DECK + 0.01, RUST, OLD); // the end of the bridge
  rail(s, [[-4.6, 1, DECK], [-3.25, 1, DECK]]); rail(s, [[-4.6, -1.25, DECK], [-3.2, -1.25, DECK], [-3.2, -3.2, DECK], [3.15, -3.2, DECK], [3.15, 1.9, DECK]]);
  rail(s, [[0.95, 3.2, DECK], [2.3, 3.2, DECK]]);

  // The head, counter-clockwise from its southern corner; `low` is where the upright part of its walls ends.
  const A = [0.1, -4.6, 4.9], B = [2.6, -3.4, 4.9], C = [4.1, -1.8, 5.6], D = [4.2, 1, 7], F = [3.3, N, 7.1], G = [-4.2, 0.7, 4.9], H = [-4.2, -1.3, 4.8];
  const wall = (seed, a, b, ya = a[2], yb = b[2]) => {
    const top = [[b[0], b[1], roofAt(b[1])], [a[0], a[1], roofAt(a[1])]];
    if ((a[1] + 0.4) * (b[1] + 0.4) < -0.01) { const t = (-0.4 - b[1]) / (a[1] - b[1]); top.splice(1, 0, [b[0] + t * (a[0] - b[0]), -0.4, RIDGE]); }
    sheets(s, [[a[0], a[1], ya], [b[0], b[1], yb], ...top], seed);
  };
  const notch = [-3.95, 1.2], over = 7.6;
  wall(1, H, A); wall(2, A, B); wall(3, B, C); wall(4, C, D); wall(5, D, F); wall(6, [W, N], [...notch], over, over); wall(7, [...notch], G, 4.9, 4.9); wall(8, G, H);
  // Below it the walls slope in to the belly and the legs.
  const a = [-0.3, -2.9, BELLY], b = [2.9, -2.7, BELLY], e = [3.1, N, BELLY], w = [-2.6, -2.6, BELLY], h = [W, 0, BELLY];
  [[a, b, B], [a, B, A], [b, C, B], [b, D, C], [b, e, D], [e, F, D], [w, a, A], [w, A, H], [h, w, H], [h, H, G], [h, G, [W, 1.2, 4.9]]].forEach((p, i) => sheets(s, p, 11 + i));
  sheets(s, [[...notch, 4.9], [W, 1.2, 4.9], G], 23);
  s.cap([[e[0], e[1]], [-0.7, N], [-0.7, 0], [W, 0], [w[0], w[1]], [a[0], a[1]], [b[0], b[1]]], BELLY, DARK, true);
  s.box(0.6, 0.9, 0.4, 0.7, BELLY - 0.12, BELLY + 0.02, LAMP); s.lamp(0.75, 0.55, BELLY - 0.2, 0, 1, true);

  // The wall with the window, and the hollow below it.
  const Q = (...p) => p.map(([u, y]) => [u, N, y]), eaves = roofAt(N), I = [0.6, 1.9, 7.1], J = [-1, 1.9, 7.1];
  [Q([3.3, 7.1], [3.3, eaves], [0.4, eaves], [0.4, 7.85], [1.05, 7.1]).reverse(), Q([3.1, 4.7], [3.3, 7.1], [1.05, 7.1], [1.5, 4.7]).reverse(), Q([0.4, 7.85], [0.4, eaves], [-1, eaves], [-1, 7.85]).reverse(),
    Q([-1, 7.1], [-1, eaves], [W, eaves], [W, 7.1]).reverse(), Q([-2.4, 7.1], [W, 7.1], [W, BELLY], [-1.2, BELLY], [-1.2, 4.95]), Q([1.5, 4.7], [-1.2, 4.95], [-1.2, BELLY], [1.5, BELLY]),
    Q([3.1, 4.7], [1.5, 4.7], [1.5, BELLY], [3.1, BELLY])].forEach((p, i) => { const n = cross(minus(p[1], p[0]), minus(p[2], p[0])); sheets(s, n[1] > 0 ? p : [...p].reverse(), 31 + i); });
  const [p1, p2, p3, p4, p5, p6, p7] = Q([0.4, 7.85], [-1, 7.85], [-1, 7.1], [-2.4, 7.1], [-1.2, 4.95], [1.5, 4.7], [1.05, 7.1]);
  // Seven faces between the edge of the hollow and the line I-J at its back; each turns to somebody in front of and below it.
  const eye = [-0.2, 12, 5.5];
  [[p1, p2, J], [p1, J, I], [p2, p3, J], [p3, p4, J], [p4, p5, J], [p5, p6, I], [p5, I, J], [p6, p7, I], [p7, p1, I]].forEach((p, i) => sheets(s, dot(cross(minus(p[1], p[0]), minus(p[2], p[0])), minus(eye, p[0])) > 0 ? p : [...p].reverse(), 41 + i));
  const win = (y0, y1, u0, u1, o, k) => s.quad([u1, N + o, y0], [u0, N + o, y0], [u0, N + o, y1], [u1, N + o, y1], k);
  win(7.92, 8.6, -0.72, 0.16, 0.07, TRIM); win(7.99, 8.53, -0.65, 0.09, 0.09, PANE);
  s.box(-0.76, 0.2, N, N + 0.12, 7.87, 7.92, TRIM);

  // Stair core with the way into it from the passage; its wall towards the bridge goes on up beside the upper door.
  sheets(s, [[W, N, DECK], [W, 0, DECK], [W, 0, BELLY], [W, N, BELLY]], 51);
  sheets(s, [[W, N, BELLY], [W, 0, BELLY], [W, 1.2, 4.9], [W, N, 4.9]], 52); sheets(s, [[W, N, 4.9], [W, 1.2, 4.9], [W, 1.2, over], [W, N, over]], 53);
  sheets(s, [[W, 0, DECK], [-0.7, 0, DECK], [-0.7, 0, BELLY], [W, 0, BELLY]], 54); sheets(s, [[-0.7, 0, DECK], [-0.7, N, DECK], [-0.7, N, BELLY], [-0.7, 0, BELLY]], 55); sheets(s, [[-0.7, N, DECK], [W, N, DECK], [W, N, BELLY], [-0.7, N, BELLY]], 56);
  s.box(-2.2, -1.25, -0.06, 0.1, DECK, DECK + 2.15, BLACK);
  // The upper door in its corner.
  sheets(s, [[W, 1.2, 4.9], [...notch, 4.9], [...notch, over], [W, 1.2, over]], 57);
  s.poly([[W, N, over], [W, 1.2, over], [...notch, over]], DARK);
  s.box(-3.88, -3.16, 1.2, 1.26, 5.2, 7.25, DOOR); s.box(-3.72, -3.32, 1.24, 1.275, 6.35, 7, PANE); s.box(-3.82, -3.78, 1.25, 1.33, 6.05, 6.2, BLACK);

  // Legs, [corner next to the belly, corner on the slab] all round.
  const leg = (seed, top, foot) => top.forEach((p, i) => { const j = (i + 1) % 4; sheets(s, [[...foot[i], DECK], [...foot[j], DECK], [...top[j], BELLY + 0.02], [...p, BELLY + 0.02]], seed + i); });
  leg(61, [[2.1, 1.6], [3.1, 1.6], [3.1, N], [2.1, N]], [[2.4, 2.2], [3, 2.2], [3, 2.85], [2.4, 2.85]]);
  leg(65, [[1.9, -2.72], [2.9, -2.7], [3, -1.3], [1.9, -1.3]], [[2.3, -2.7], [2.95, -2.7], [2.95, -2], [2.3, -2]]);
  leg(69, [[-2.6, -2.6], [-1.5, -2.7], [-1.5, -1.6], [-2.6, -1.6]], [[-2.65, -2.85], [-1.95, -2.85], [-1.95, -2.1], [-2.65, -2.1]]);

  // Roof with its thin white edge.
  const plan = [H, A, B, C, D, F, [W, N], G].map((p) => [p[0], p[1]]), edge = s.offset(plan, 0.08);
  for (const [side, seed] of [[1, 81], [-1, 82]]) sheets(s, cut(edge, (q) => side * (q[1] + 0.4)).map(([u, v]) => [u, v, roofAt(v) + 0.06]), seed);
  edge.forEach((p, i) => {
    const q = edge[(i + 1) % edge.length], t = (-0.4 - p[1]) / (q[1] - p[1]), line = t > 0 && t < 1 ? [p, [p[0] + t * (q[0] - p[0]), -0.4], q] : [p, q];
    for (let j = 1; j < line.length; j++) { const [x, y] = [line[j - 1], line[j]], at = ([u, v], o) => [u, v, roofAt(v) + o]; s.quad(at(x, -0.07), at(y, -0.07), at(y, 0.08), at(x, 0.08), TRIM); }
  });

  // The stair: up between the legs, along the wall and back to the door.
  const plate = (u0, u1, v0, v1, y) => s.box(u0, u1, v0, v1, y - 0.24, y, RUST, TREAD);
  flight(s, [[-0.6, 1.5], [0.75, 1.5]], [[-0.6, 3.7], [0.75, 3.7]], DECK, 2.3, 9);
  plate(-0.6, 0.85, 3.7, 4.75, 2.3); rail(s, [[0.8, 3.7, 2.3], [0.8, 4.7, 2.3], [-0.6, 4.7, 2.3]]);
  flight(s, [[-0.6, 3.7], [-0.6, 4.7]], [[-3, 3.7], [-3, 4.7]], 2.3, 4.1, 9);
  plate(-4.25, -3, 3.7, 4.75, 4.1); rail(s, [[-3, 4.7, 4.1], [-4.2, 4.7, 4.1], [-4.2, 3.7, 4.1]]);
  flight(s, [[-4.2, 3.7], [-3.2, 3.7]], [[-4.2, 2.6], [-3.2, 2.6]], 4.1, 5.2, 5);
  plate(-4.25, W, 1.2, 2.6, 5.2); rail(s, [[-4.2, 2.6, 5.2], [-4.2, 1.25, 5.2]]);
  s.box(-3.7, -3.5, 2, 2.2, over - 0.1, over, LAMP); s.lamp(-4, 2.3, over - 0.2, -1, 0, true);
  const c = Math.cos(TURN), d = Math.sin(TURN), at = ([u, v]) => [E + u * c - v * d, NORTH + u * d + v * c];
  s.at(0, 0, 0);
  return [[[-3.3, -3.3], [3.3, -3.3], [3.3, 3.3], [-3.3, 3.3]].map(at)];
}
