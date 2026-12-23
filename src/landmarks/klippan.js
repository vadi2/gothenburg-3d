// The south bank from Stigberget to Klippan: Sjömanstornet, Amerikaskjulet, Sjömagasinet and Röda Sten Konsthall.
// All draw with the sculptor of landmarks-river.js, in world metres (east, north) with heights above the ground.
// No photographs or drawings were at hand: each comment says what is published, everything else is interpreted.

const glass = (hex, g = 1, lit = 0.35) => ({ hex, g, lit });
const TAU = Math.PI * 2, PANE = glass('#3f5260', 1, 0.35), HALL = glass('#5f7884', 1, 0.8);
const chance = (k) => Math.abs(Math.sin(k * 127.1) * 43758.5453) % 1;

/** Frame of a roughly rectangular outline: u along its longest wall, +v to the side facing `north` most. */
function frame(ring) {
  let best = 0, A = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > best) { best = l; A = Math.atan2(b[1] - a[1], b[0] - a[0]); }
  });
  if (Math.cos(A) < 0) A += Math.PI;
  const c = Math.cos(A), s = Math.sin(A), u = ring.map(([e, n]) => e * c + n * s), v = ring.map(([e, n]) => n * c - e * s);
  const [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)], cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
  return { e: cu * c - cv * s, n: cu * s + cv * c, A, l: (u1 - u0) / 2, w: (v1 - v0) / 2 };
}
const rect = (l, w) => [[-l, -w], [l, -w], [l, w], [-l, w]];

/**
 * Sjömanstornet, 1933: the memorial to seamen lost in the First World War. Published: about 44 m high, a bronze woman
 * of about 5 m on top looking out over the river, 194 steps inside. The outline (round, 8 m across) and the total
 * height of 49 m are in the map data. Stonework, windows, lookout and the pose are interpreted.
 */
export function sjomanstornet(s, ring) {
  if (!ring) return;
  const STONE = '#b9b0a0', JOINT = '#a39a8b', PALE = '#cbc3b4', DARK = '#33383a', BRONZE = '#4f6153', SKIN = '#5b6d5c';
  s.finish([BRONZE, SKIN, DARK], 0.45);
  const mid = [0, 1].map((k) => { const v = ring.map((p) => p[k]); return (Math.min(...v) + Math.max(...v)) / 2; });
  s.at(...mid, Math.PI / 2); // u points north, to the river
  const N = 28, circle = (r, n = N) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * TAU), r * Math.sin((i / n) * TAU)]);
  const R = (y) => 4 - (y / 40) * 0.45;
  s.prism(circle(4.7), -3, 0.35, JOINT, PALE);
  s.prism(circle(4.35), 0.35, 1.6, JOINT, PALE);
  s.beam([0, 0, 1.6], [0, 0, 38], R(1.6), R(38), STONE, N, true);
  for (let y = 4.4; y < 37; y += 2.8) s.beam([0, 0, y], [0, 0, y + 0.09], R(y) + 0.025, R(y) + 0.025, JOINT, N, true);
  // Slit windows climb with the spiral stair.
  for (let i = 0; i < 13; i++) {
    const t = i * 1.13 + 0.6, y = 4.8 + i * 2.55, r = R(y) + 0.05, d = 0.27 / r;
    const P = (a, h, o = 0) => [(r + o) * Math.cos(a), (r + o) * Math.sin(a), h];
    s.quad(P(t - d * 1.7, y - 0.2), P(t + d * 1.7, y - 0.2), P(t + d * 1.7, y + 1.75), P(t - d * 1.7, y + 1.75), PALE);
    s.quad(P(t - d, y, 0.03), P(t + d, y, 0.03), P(t + d, y + 1.55, 0.03), P(t - d, y + 1.55, 0.03), PANE);
  }
  // Lookout: an open ring of piers between two cornices.
  s.prism(circle(4.05), 37.6, 38.3, PALE, PALE, JOINT);
  s.prism(circle(2.6, 14), 38.3, 41, DARK, DARK);
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) / 10) * TAU, c = Math.cos(a), d = Math.sin(a), q = (x, y) => [x * c - y * d, x * d + y * c];
    s.prism([q(3.05, -0.32), q(3.65, -0.32), q(3.65, 0.32), q(3.05, 0.32)], 38.3, 41, STONE, STONE);
  }
  s.railing(circle(3.4, 20), 38.3, 1.05, DARK, 1.1);
  s.prism(circle(4), 41, 41.7, PALE, PALE, JOINT);
  s.prism(circle(3), 41.7, 42.5, STONE, PALE);
  s.prism(circle(1.7, 16), 42.5, 44, STONE, PALE);
  // The woman by the sea: skirt blown back towards the town, one hand shading her eyes.
  const robe = [[0, 0.95, 0.72, -0.35], [0.5, 0.86, 0.66, -0.28], [1.3, 0.66, 0.56, -0.12], [2.1, 0.5, 0.5, 0], [2.65, 0.34, 0.4, 0.04], [3.2, 0.4, 0.5, 0.06], [3.65, 0.32, 0.58, 0.04], [3.9, 0.17, 0.2, 0.05], [4.1, 0.13, 0.13, 0.08]];
  const M = 16, rows = robe.map(([y, a, b, o], k) => Array.from({ length: M + 1 }, (_, i) => {
    const t = (-i / M) * TAU, fold = k < 4 ? 1 + 0.07 * Math.cos(t * 7) : 1, back = Math.cos(t) < 0 && k < 4 ? 1.35 - k * 0.09 : 1;
    return [o + a * fold * back * Math.cos(t), b * fold * Math.sin(t), 44 + y];
  }));
  s.grid(rows, () => BRONZE);
  const ball = (u, v, y, r, k, stretch = 1.15) => s.grid(Array.from({ length: 9 }, (_, j) => Array.from({ length: 13 }, (_, i) => {
    const p = -Math.PI / 2 + (j / 8) * Math.PI, t = (-i / 12) * TAU;
    return [u + r * Math.cos(p) * Math.cos(t), v + r * Math.cos(p) * Math.sin(t), y + r * stretch * Math.sin(p)];
  })), () => k);
  ball(0.12, 0, 48.42, 0.27, SKIN); ball(-0.02, 0, 48.5, 0.29, BRONZE); ball(-0.27, 0, 48.42, 0.16, BRONZE);
  for (const [a, b, r, q] of [[[0.05, -0.5, 47.5], [0.35, -0.82, 47.95], 0.14, 0.11], [[0.35, -0.82, 47.95], [0.42, -0.12, 48.62], 0.11, 0.07],
    [[0.05, 0.5, 47.5], [-0.12, 0.74, 46.75], 0.14, 0.11], [[-0.12, 0.74, 46.75], [0.18, 0.62, 46.1], 0.11, 0.08]]) s.beam(a, b, r, q, BRONZE, 8, true);
  // Bronze door towards the museum.
  s.at(...mid, Math.atan2(-905 - mid[1], -2085 - mid[0]));
  s.box(3.7, 4.55, -1.2, 1.2, 0.35, 3.5, PALE);
  s.box(4.5, 4.6, -0.7, 0.7, 0.35, 2.9, '#574a38');
  for (const y of [1.1, 1.9]) for (const v of [-0.33, 0.33]) s.box(4.58, 4.64, v - 0.24, v + 0.24, y - 0.3, y + 0.3, '#6d5d45');
  s.at(0, 0, 0);
  return [circle(4.7, 16).map(([u, v]) => [mid[0] + u, mid[1] + v])];
}

/**
 * Amerikaskjulet, 1912: terminal of the liners to America until 1975, offices since, one of the city's first buildings
 * in reinforced concrete, built upwards in 1959 and 1988. Published: granite plinth, plastered walls, and a continuous band
 * of yellow glazed tiles on the ground floor. Bays, storey heights, set-back top floor and canopy are interpreted.
 */
export function amerikaskjulet(s, ring) {
  if (!ring) return;
  const f = frame(ring), WALL = '#e3dccd', PIER = '#d2c9b7', TILE = '#d8a739', EDGE = '#b9831f', GRANITE = '#7f7a75', FRAME = '#40515a', ROOF = '#74777a', TOP = '#c9ccc8';
  s.finish([TILE, EDGE], 0.25); s.finish([FRAME], 0.45); // glazed tiles
  s.photo([WALL, PIER, TOP], 'plaster-rough'); s.photo([GRANITE], 'granite-blocks');
  s.at(f.e, f.n, f.A);
  const p = rect(f.l, f.w), BAY = 6.65, G = 5.4, H = 3.45, EAVES = G + 3 * H;
  s.prism(p, -3, EAVES, WALL, ROOF);
  s.prism(offsetRect(f, 0.16), -3, 0.75, GRANITE, GRANITE);
  s.windows(p, 0.75, 1.65, TILE, { step: 1e3, gap: 0, out: 0.07 });
  for (const y of [0.98, 1.2, 1.42]) s.windows(p, y, y + 0.025, EDGE, { step: 1e3, gap: 0, out: 0.085 });
  s.windows(p, 1.65, 1.77, PIER, { step: 1e3, gap: 0, out: 0.13 });
  // Ground floor of the old luggage hall: broad paned openings between concrete piers.
  for (let i = 0; i < 4; i++) {
    const [a, b] = [p[i], p[(i + 1) % 4]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / BAY), w = len / n;
    s.along(...[a, b].map(([u, v]) => [f.e + u * Math.cos(f.A) - v * Math.sin(f.A), f.n + u * Math.sin(f.A) + v * Math.cos(f.A)]));
    const door = (j) => i % 2 === 0 && [Math.floor(n / 6), Math.floor(n / 2), n - 1 - Math.floor(n / 6)].includes(j);
    for (let j = 0; j < n; j++) {
      const x = -len / 2 + (j + 0.5) * w;
      const pane = (x0, x1, y0, y1, k, o) => s.quad([x0, -o, y0], [x1, -o, y0], [x1, -o, y1], [x0, -o, y1], k);
      pane(x - 2.6, x + 2.6, 1.95, 4.55, FRAME, 0.05);
      for (let k = 0; k < 4; k++) for (const [y0, y1] of [[2.04, 3.66], [3.74, 4.46]]) pane(x - 2.5 + k * 1.26, x - 1.32 + k * 1.26, y0, y1, HALL, 0.08);
      if (door(j)) {
        s.box(x - 1.9, x + 1.9, -0.3, 0, 0, 3.6, FRAME);
        for (const d of [-1.3, 0, 1.3]) pane(x + d - 0.58, x + d + 0.58, 0.12, 3.4, HALL, 0.33);
        s.box(x - 2.9, x + 2.9, -2.4, 0, 3.75, 4.05, PIER, ROOF);
      }
      // Three windows a bay on every office floor, the middle one wider.
      for (let k = 0; k < 3; k++) {
        const y = G + k * H + 0.85;
        for (const [d, h] of [[-2.05, 0.62], [0, 1.1], [2.05, 0.62]]) {
          pane(x + d - h - 0.09, x + d + h + 0.09, y - 0.09, y + 1.84, FRAME, 0.04);
          if (h > 1) { pane(x - h, x - 0.05, y, y + 1.75, PANE, 0.07); pane(x + 0.05, x + h, y, y + 1.75, PANE, 0.07); } else pane(x + d - h, x + d + h, y, y + 1.75, PANE, 0.07);
          s.box(x + d - h - 0.16, x + d + h + 0.16, -0.16, 0, y - 0.24, y - 0.09, PIER);
        }
      }
    }
    for (let j = 0; j <= n; j++) { const x = -len / 2 + j * w; s.box(Math.max(-len / 2, x - 0.36), Math.min(len / 2, x + 0.36), -0.24, 0, 1.77, EAVES - 0.3, PIER); }
  }
  s.at(f.e, f.n, f.A);
  s.prism(offsetRect(f, 0.3), G - 0.25, G + 0.1, PIER, PIER, PIER);
  s.prism(offsetRect(f, 0.55), EAVES - 0.35, EAVES + 0.3, PIER, ROOF, PIER);
  // Later top storey, set back behind a railing.
  const up = rect(f.l - 4, f.w - 3);
  s.prism(up, EAVES, EAVES + 3.4, TOP, ROOF);
  s.windows(up, EAVES + 0.8, EAVES + 2.7, PANE, { step: 1.9, gap: 0.16, out: 0.05, inset: 0.4 });
  s.prism(rect(f.l - 3.5, f.w - 2.5), EAVES + 3.4, EAVES + 3.75, PIER, ROOF, PIER);
  s.railing(offsetRect(f, 0.1), EAVES + 0.3, 0.9, FRAME, 3.3);
  for (let i = -2; i <= 2; i++) s.box(i * 24 - 3, i * 24 + 3, -2.2, 2.2, EAVES + 3.75, EAVES + 5.4, TOP, ROOF);
  s.at(0, 0, 0);
}
const offsetRect = (f, d) => rect(f.l + d, f.w + d);

/**
 * Sjömagasinet: a warehouse of the East India Company from 1775, now a restaurant on two levels whose upper floor looks
 * over the harbour. The outline and the height are map data. Red boarding, tiled roof, hoists and windows are interpreted
 * from the type of building, as no source in reach describes the outside.
 */
export function sjomagasinet(s, ring) {
  if (!ring) return;
  const f = frame(ring), RED = '#6b4539', BOARD = '#5b3b31', STONE = '#8c857b', TRIM = '#e8e2d4', TILE = '#84594a', RIDGE = '#6e4b3e', DARK = '#2f2b28', EAVES = 8.6, TOP = 16.2;
  s.finish([TRIM, DARK], 0.5);
  s.photo([RED], 'wood-panel'); s.photo([STONE], 'granite-blocks'); s.photo([TILE], 'roof-tiles');
  s.at(f.e, f.n, f.A);
  const { l, w } = f, p = rect(l, w), flat = 0.62;
  s.prism(offsetRect(f, 0.18), -3, 0.9, STONE, STONE);
  s.skin(p, () => 0.9, p, () => EAVES, RED);
  s.windows(p, 0.95, EAVES, BOARD, { step: 0.62, gap: 0.56, out: 0.03 });
  s.windows(p, 4.55, 4.72, TRIM, { step: 1e3, gap: 0, out: 0.07 });
  // Steep tiled roof with half-hipped ends.
  const slope = (v) => EAVES + ((TOP - EAVES) * (w - Math.abs(v))) / w, hip = w * (1 - flat), o = 0.55, low = slope(w + o), L = l + 0.45, cut = 3.2;
  for (const d of [1, -1]) {
    const P = (u, v) => [d * u, -d * v, slope(v)];
    s.poly([P(-L, w + o), P(L, w + o), P(L, hip), P(L - cut, 0), P(-L + cut, 0), P(-L, hip)], TILE);
    s.tri(P(L, hip), [d * L, d * hip, slope(hip)], P(L - cut, 0), TILE);
    // Courses of tiles and the gable under the half-hip.
    for (let i = 1; i < 12; i++) { const v = (w + o) * (1 - i / 12), x = L - (v < hip ? cut * (1 - v / hip) : 0), a = v + 0.05; s.quad([-d * x, -d * a, slope(a) + 0.05], [d * x, -d * a, slope(a) + 0.05], [d * x, -d * v, slope(v) + 0.05], [-d * x, -d * v, slope(v) + 0.05], RIDGE); }
    s.poly([[d * l, -d * w, EAVES], [d * l, d * w, EAVES], [d * l, d * hip, slope(hip)], [d * l, -d * hip, slope(hip)]], RED);
    s.quad([d * L, -d * hip, slope(hip) - 0.02], [d * l, -d * hip, slope(hip) - 0.02], [d * l, d * hip, slope(hip) - 0.02], [d * L, d * hip, slope(hip) - 0.02], BOARD, true);
    for (const e of [1, -1]) s.beam([d * (l + 0.4), e * (w + o), low + 0.02], [d * (l + 0.4), e * hip, slope(hip) + 0.02], 0.13, 0.13, TRIM, 4);
    s.quad([-L, -d * (w + o), low - 0.02], [L, -d * (w + o), low - 0.02], [L, -d * w, low - 0.02], [-L, -d * w, low - 0.02], TRIM, true);
    s.box(-L, L, d > 0 ? -(w + o) : w + o - 0.08, d > 0 ? -(w + o) + 0.08 : w + o, low - 0.18, low + 0.04, TRIM);
  }
  s.beam([-L + cut, 0, TOP + 0.03], [L - cut, 0, TOP + 0.03], 0.16, 0.16, RIDGE, 6);

  /** Small-paned window with white trim on the wall facing d along v, or a gable when `end`. */
  const window = (put, x, y, ww, h, k = PANE) => {
    const q = (x0, x1, y0, y1, o, c) => s.quad(put(x0, y0, o), put(x1, y0, o), put(x1, y1, o), put(x0, y1, o), c);
    q(x - ww - 0.13, x + ww + 0.13, y - 0.13, y + h + 0.13, 0.09, TRIM); q(x - ww, x + ww, y, y + h, 0.12, k);
    q(x - 0.035, x + 0.035, y, y + h, 0.14, TRIM);
    for (const t of [1 / 3, 2 / 3]) q(x - ww, x + ww, y + h * t - 0.025, y + h * t + 0.025, 0.14, TRIM);
  };
  const door = (put, x, y, ww, h) => {
    const q = (x0, x1, y0, y1, o, c) => s.quad(put(x0, y0, o), put(x1, y0, o), put(x1, y1, o), put(x0, y1, o), c);
    q(x - ww - 0.14, x + ww + 0.14, y, y + h + 0.14, 0.09, TRIM); q(x - ww, x + ww, y, y + h, 0.12, DARK); q(x - 0.03, x + 0.03, y, y + h, 0.14, TRIM);
  };
  for (const d of [1, -1]) {
    const side = (x, y, o) => [d * x, -d * (w + o), y], end = (x, y, o) => [d * (l + o), d * x, y];
    const n = 13, step = (2 * l) / n;
    for (let j = 0; j < n; j++) {
      const x = -l + (j + 0.5) * step, hoist = j % 4 === 2;
      if (!hoist) { window(side, x, 2, 0.62, 1.55, HALL); window(side, x, 5.6, 0.62, 1.5, HALL); continue; }
      door(side, x, 0.9, 1.05, 2.6); door(side, x, 5.1, 0.95, 2.3);
      // Hoist dormer over the loading doors.
      const y0 = EAVES - 0.5, y1 = EAVES + 2.5, back = w - 3.4, B = (u, v, y) => [d * (x + u), -d * v, y];
      s.quad(B(-1.5, w + 0.1, y0), B(1.5, w + 0.1, y0), B(1.5, w + 0.1, y1), B(-1.5, w + 0.1, y1), RED);
      s.tri(B(-1.5, w + 0.1, y1), B(1.5, w + 0.1, y1), B(0, w + 0.1, y1 + 1.3), RED);
      s.quad(B(1.5, w + 0.1, y0), B(1.5, back, y0), B(1.5, back, y1), B(1.5, w + 0.1, y1), RED);
      s.quad(B(-1.5, back, y0), B(-1.5, w + 0.1, y0), B(-1.5, w + 0.1, y1), B(-1.5, back, y1), RED);
      for (const e of [1, -1]) { const r = [B(e * 1.8, w + 0.6, y1 - 0.2), B(e * 1.8, back - 1.4, y1 - 0.2), B(0, back - 1.4, y1 + 1.36), B(0, w + 0.6, y1 + 1.36)]; s.quad(...(e > 0 ? r : r.reverse()), TILE); s.beam(B(e * 1.8, w + 0.6, y1 - 0.2), B(0, w + 0.6, y1 + 1.36), 0.09, 0.09, TRIM, 4); }
      door((u, y, o) => side(x + u, y, o + 0.08), 0, y0 + 0.65, 0.75, 1.9);
      s.beam(B(0, w - 1, y1 + 0.75), B(0, w + 1.5, y1 + 0.75), 0.12, 0.12, DARK, 4);
      s.rope(B(0, w + 1.35, y1 + 0.75), B(0, w + 1.35, 5.2));
    }
    for (const x of [-3.4, 0, 3.4]) { if (x) window(end, x, 2, 0.6, 1.5, HALL); else door(end, 0, 0.9, 0.9, 2.5); window(end, x, 5.6, 0.6, 1.45, HALL); }
    for (const x of [-1.5, 1.5]) window(end, x, 9.4, 0.5, 1.2);
  }
  s.at(0, 0, 0);
}

/**
 * Röda Sten Konsthall: a boiler house from 1940 that gave heat to the industries of Klippan, now an art hall on four
 * floors, its walls covered in graffiti. The red wall and black roof are tagged in the map data. Tall windows and all
 * paintings are made up. `extra` holds the outlines of the stair tower and the black annexe.
 */
export function rodaSten(s, ring, ground, extra = []) {
  if (!ring) return;
  const BRICK = '#784a41', COURSE = '#694038', BLACK = '#2b2a2b', COPING = '#3a3738', FRAME = '#2f3436', H = 13.4;
  s.photo([BRICK, COURSE], 'brick-red');
  s.finish([BLACK, FRAME], 0.5);
  s.at(0, 0, 0);
  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  s.prism(ring, -3, H, BRICK, BLACK);
  for (let y = 0.9; y < H; y += 0.9) s.windows(ring, y, y + 0.05, COURSE, { step: 1e3, gap: 0, out: 0.02 });
  s.windows(ring, H - 0.45, H + 0.15, COPING, { step: 1e3, gap: 0, out: 0.12 });
  s.windows(ring, H - 0.45, H + 0.15, COPING, { step: 1e3, gap: 0, out: -0.25 });
  // Factory windows two storeys high over a row of ordinary ones.
  const wide = (a, b) => len(a, b) > 6;
  for (const [y0, y1, rows] of [[4.3, 9.2, 5], [10.3, 12.2, 2]]) {
    s.windows(ring, y0 - 0.1, y1 + 0.1, FRAME, { step: 4.3, gap: 1.5, out: 0.05, filter: wide });
    s.windows(ring, y0, y1, PANE, { step: 4.3, gap: 1.66, out: 0.08, filter: wide });
    for (let i = 1; i < rows; i++) { const y = y0 + ((y1 - y0) * i) / rows; s.windows(ring, y - 0.035, y + 0.035, FRAME, { step: 4.3, gap: 1.66, out: 0.1, filter: wide }); }
    for (const t of [-0.45, 0.45]) for (const [a, b] of ring.map((q, i) => [q, ring[(i + 1) % ring.length]]).filter((q) => wide(...q))) {
      const l = len(a, b), n = Math.round(l / 4.3), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, P = (x, y) => [a[0] + du * x + dv * 0.1, a[1] + dv * x - du * 0.1, y];
      for (let j = 0; j < n; j++) { const x = ((j + 0.5) * l) / n + t; s.quad(P(x - 0.03, y0), P(x + 0.03, y0), P(x + 0.03, y1), P(x - 0.03, y1), FRAME); }
    }
  }
  ring.forEach((a, i) => graffiti(s, a, ring[(i + 1) % ring.length], i * 31 + 5, wide(a, ring[(i + 1) % ring.length]) ? 3.9 : 3));
  // Doors to the hall in the long wall towards the water.
  const [a, b] = ring.map((q, i) => [q, ring[(i + 1) % ring.length]]).filter(([p, q]) => len(p, q) > 30).sort((p, q) => (q[0][1] + q[1][1]) - (p[0][1] + p[1][1]))[0] || [ring[0], ring[1]];
  s.along(a, b);
  s.box(-2, 2, -0.35, 0, 0, 3, FRAME);
  for (const x of [-0.95, 0.95]) s.quad([x - 0.85, -0.38, 0.12], [x + 0.85, -0.38, 0.12], [x + 0.85, -0.38, 2.8], [x - 0.85, -0.38, 2.8], HALL);
  s.box(-2.8, 2.8, -1.7, 0, 3.15, 3.4, FRAME);
  s.at(0, 0, 0);
  extra.forEach((r, i) => {
    const stair = r.h > 14;
    s.prism(r.ring, -3, r.h, stair ? BRICK : BLACK, BLACK);
    s.windows(r.ring, r.h - 0.4, r.h + 0.1, COPING, { step: 1e3, gap: 0, out: 0.1 });
    if (!stair) for (let y = 1; y < r.h - 0.5; y += 1.1) s.windows(r.ring, y, y + 0.05, '#444', { step: 1e3, gap: 0, out: 0.03 });
    r.ring.forEach((p, j) => graffiti(s, p, r.ring[(j + 1) % r.ring.length], i * 91 + j * 17 + 200, 3.4));
  });
  // The painted boulder on the shore west of the hall that the place is named after. Its spot on the shore is a guess.
  const E = -3936, N = -1996.5, h = ground(E, N), rows = Array.from({ length: 8 }, (_, j) => Array.from({ length: 13 }, (_, i) => {
    const p = -0.5 + (j / 7) * (Math.PI / 2 + 0.5), t = (-(i % 12) / 12) * TAU, k = j === 7 ? 1 : 0.85 + 0.3 * chance((i % 12) + j * 13 + 3);
    return [E + 2.3 * k * Math.cos(p) * Math.cos(t), N + 1.6 * k * Math.cos(p) * Math.sin(t), h + 1.9 * (j === 7 ? 1 : k) * Math.sin(p)];
  }));
  s.grid(rows, (r, c) => (chance(r * 7 + c) > 0.5 ? '#a3241d' : '#932019'));
  return [ring, ...extra.map((r) => r.ring), Array.from({ length: 10 }, (_, i) => [E + 2.3 * Math.cos((i / 10) * TAU), N + 1.6 * Math.sin((i / 10) * TAU)])];
}

/** Made-up paintings along the foot of a wall: colour fields with fat outlined shapes like letters, none of them readable. */
function graffiti(s, a, b, seed, top) {
  const COLORS = ['#e2b53a', '#3f8fb5', '#d8693a', '#5fa06a', '#d9d4c8', '#b9558c', '#6a5ba8', '#4fb0a5'], INK = '#1f1d22';
  s.photo([...COLORS, INK], 'brick-yellow', 0.7); // paint on the bricks: their joints still show
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l;
  if (l < 2) return;
  let k = seed * 7.3;
  const next = () => chance((k += 1.37)), pick = () => COLORS[Math.floor(next() * COLORS.length)];
  const P = (x, y, o) => [a[0] + du * x + dv * o, a[1] + dv * x - du * o, y];
  for (let x = 0.25; x < l - 1.2;) {
    const w = Math.min(3 + next() * 3.5, l - x - 0.25), y1 = top * (0.7 + 0.3 * next());
    s.quad(P(x, 0.1, 0.05), P(x + w, 0.1, 0.05), P(x + w, y1, 0.05), P(x, y1 * (0.9 + 0.1 * next()), 0.05), pick());
    const n = Math.max(1, Math.round(w / 1.05)), c = pick(), step = w / n;
    const c2 = pick(), slant = (next() - 0.5) * 0.7;
    for (let i = 0; i < n; i++) {
      // Two crooked strokes and a bar, filled in two colours, with a glint: a letter that says nothing.
      const u = x + (i + 0.5) * step, r = step * 0.44, y0 = 0.4 + next() * 0.3, h = y1 - 0.65 - next() * 0.4 - y0;
      const at = (p, q) => [Math.min(x + w - 0.02, Math.max(x + 0.02, u + p * r + slant * (q - 0.5))), y0 + q * h];
      const j = () => (next() - 0.5) * 0.5, strokes = [
        [[-1, 0], [-0.25 + j(), 0], [-0.1 + j(), 1], [-1 + j() * 0.6, 0.92]],
        [[0.2 + j(), 0.05], [1, 0], [0.95, 1], [0.3 + j(), 0.9]],
        [[[-0.6, 0.35], [0.7, 0.4], [0.7, 0.66], [-0.6, 0.62]], [[-0.7, 0.7], [0.7, 0.74], [0.8, 1], [-0.6, 1]], [[-0.7, 0], [0.8, 0], [0.7, 0.28], [-0.6, 0.24]], [[-0.5, 0.75], [-0.1, 1], [0.7, 0.2], [0.3, 0]]][Math.floor(next() * 4)],
      ];
      const draw = (g, o, k) => { for (const q of strokes) {
        const m = [0, 1].map((d) => q.reduce((t, p) => t + at(...p)[d], 0) / 4);
        s.quad(...q.map((p) => { const [e, y] = at(...p); return P(Math.min(x + w, Math.max(x, e + Math.sign(e - m[0]) * g)), y + Math.sign(y - m[1]) * g, o); }), k);
      } };
      draw(0.09, 0.065, INK); draw(0, 0.08, c);
      const lo = strokes.slice(0, 2).map((q) => [q[0], q[1], q[1].map((v, d) => v + (q[2][d] - v) * 0.42), q[0].map((v, d) => v + (q[3][d] - v) * 0.36)]);
      for (const q of lo) s.quad(...q.map((p) => P(...at(...p), 0.09)), c2);
      s.quad(P(...at(-0.75, 0.72), 0.095), P(...at(-0.6, 0.72), 0.095), P(...at(-0.6, 0.86), 0.095), P(...at(-0.75, 0.86), 0.095), '#f4f1e8');
    }
    x += w + (next() > 0.6 ? 1.2 * next() : 0.05);
  }
}
