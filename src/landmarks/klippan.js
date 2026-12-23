// The south bank from Stigberget to Klippan: Sjömanstornet, Amerikaskjulet, Sjömagasinet and Röda Sten Konsthall.
// All draw with the sculptor of landmarks-river.js, in world metres (east, north) with heights above the ground.
// Röda Sten follows photographs. For the others none were at hand: each comment says what is published, everything else is interpreted.

import { uv } from './graffiti.js';

const glass = (hex, g = 1, lit = 0.35) => ({ hex, g, lit });
const TAU = Math.PI * 2, PANE = glass('#3f5260', 1, 0.35), HALL = glass('#5f7884', 1, 0.8), LIGHT = glass('#f3efe2', 0.05, 1.2);
const DIM = glass('#3f5260', 1, 0), BRIGHT = glass('#3f5260', 1, 1.01); // for windows that are lit as a whole or not at all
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
 * Röda Sten Konsthall: the brick boiler house by the bridge. Outline, 13.4 m height, the annex and the hut on the roof
 * are in the map data. The river front and the west end follow photos on the hall's own site: brick over a black-painted
 * lowest third, tall narrow windows, a black box over the entrance. The other two sides are assumed to look alike.
 */
export function rodaSten(s, ring, ground, extra = []) {
  if (!ring) return;
  const BRICK = '#8a5b48', BLACK = '#29282a', TAR = '#262527', ROOF = '#4b4a49', EDGE = '#8c8780', FRAME = '#34383a', PALE = '#c4c2ba', BLIND = '#d8d6cf', H = 13.4, B = 3.9;
  s.photo([BRICK], 'brick-red'); s.photo([BLACK], 'brick-yellow', 0.7); // black paint on the bricks
  s.finish([TAR, FRAME, PALE, EDGE], 0.5);
  s.at(0, 0, 0);
  s.skin(ring, () => -3, ring, () => B, BLACK);
  s.skin(ring, () => B, ring, () => H, BRICK);
  // A thin roof that sticks out a little.
  const eave = s.offset(ring, 0.4);
  s.skin(eave, () => H, eave, () => H + 0.28, EDGE); s.cap(eave, H, FRAME, true); s.cap(eave, H + 0.28, ROOF);
  const wall = (u0, u1, y0, y1, out, k) => s.quad([u0, -out, y0], [u1, -out, y0], [u1, -out, y1], [u0, -out, y1], k);
  /** Steel window: `rows` high, two panes wide. */
  const pane = (u, w, y0, y1, rows, frame = FRAME) => {
    wall(u - w / 2 - 0.09, u + w / 2 + 0.09, y0 - 0.09, y1 + 0.09, 0.03, frame);
    for (let i = 0; i < rows; i++) for (const d of [-1, 1]) wall(u + (d < 0 ? -w / 2 : 0.03), u + (d < 0 ? -0.03 : w / 2), y0 + ((y1 - y0) * i) / rows + 0.03, y0 + ((y1 - y0) * (i + 1)) / rows - 0.03, 0.05, chance(u * 1.7 + y0) < 0.62 ? BRIGHT : DIM);
    s.box(u - w / 2 - 0.15, u + w / 2 + 0.15, -0.14, 0, y0 - 0.2, y0 - 0.1, frame); // sill
  };
  const side = ring.map((p, i) => [p, ring[(i + 1) % ring.length]]), len = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const north = side.filter((e) => len(e) > 30).sort((p, q) => q[0][1] + q[1][1] - p[0][1] - p[1][1])[0];
  const west = side.filter((e) => len(e) > 15 && len(e) < 30).sort((p, q) => p[0][0] + p[1][0] - q[0][0] - q[1][0])[0];
  for (const e of side) {
    if (e === west || len(e) < 7) continue;
    const l = len(e), n = Math.round(l / 3.9);
    s.along(...e);
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * (l - 2.4), short = e === north && i > 3 && i < 7;
      pane(u, 1.55, short ? 8.1 : 4.8, 10.4, short ? 3 : 6);
      if (e === north && (i === 2 || i === 5)) wall(u - 0.78, u + 0.78, 9.5, 10.4, 0.07, BLIND);
      if (e !== north ? i % 2 : i < 4 && i !== 2) pane(u, 1.4, 1.3, 2.6, 2);
    }
  }
  // River front: the black box over the glass doors, a gate, a banner that says nothing.
  s.along(...north);
  s.box(-1.2, 10.3, -1.7, 0, 2.95, 7, TAR);
  for (const y of [3.02, 6.93]) s.box(-1.25, 10.35, -1.75, 0, y - 0.05, y + 0.05, FRAME);
  s.box(3, 6.2, -0.1, 0, 0, 2.9, FRAME); for (const u of [3.85, 5.35]) wall(u - 0.68, u + 0.68, 0.1, 2.75, 0.13, BRIGHT);
  for (const u of [0.6, 4.6, 8.6]) { s.box(u - 0.15, u + 0.15, -1.25, -0.95, 2.86, 2.95, LIGHT); s.lamp(u, -1.1, 2.8, 0, -1); }
  s.box(11, 13.4, -0.08, 0, 0, 3.2, FRAME); for (let y = 0.4; y < 3.2; y += 0.4) wall(11.05, 13.35, y - 0.02, y + 0.02, 0.1, EDGE);
  s.box(-17.6, -16, -0.35, -0.25, 4.1, 11.8, TAR); for (const y of [4.6, 8, 11.4]) s.beam([-16.8, 0, y], [-16.8, -0.3, y], 0.04, 0.04, FRAME, 4);
  // West end: one tall pale-framed window on each side of the annex, paint where people can reach and where they climbed.
  const art = (u0, u1, y0, y1, out, part, x0 = 0, x1 = 1) => s.art([[u0, -out, y0], [u1, -out, y0], [u1, -out, y1], [u0, -out, y1]], [[x0, 0], [x1, 0], [x1, 1], [x0, 1]].map((p) => uv(part, ...p)));
  if (west) {
    s.along(...west);
    for (const u of [-5.2, 5.6]) pane(u, 1.5, 2.6, 9.8, 7, PALE);
    art(-2.4, 2.4, 11, 13, 0.06, 'piece', 0, 0.5); art(5, 9.4, 10.6, 12.6, 0.06, 'second', 0, 0.5); art(-9.2, -2.2, 0.3, 1.9, 0.06, 'outline'); art(2.4, 8.9, 0.4, 2, 0.06, 'second', 0.35, 1);
  }
  for (const r of extra) {
    s.at(0, 0, 0);
    const hut = r.h > 14, top = hut ? 15.9 : 10.9;
    s.prism(r.ring, hut ? 5 : -3, top, hut ? BRICK : BLACK, ROOF);
    s.windows(r.ring, top - 0.15, top + 0.1, FRAME, { step: 1e3, gap: 0, out: 0.08 });
    r.ring.forEach((p, i) => {
      const q = r.ring[(i + 1) % r.ring.length], l = len([p, q]);
      if (!hut && west && i >= 0) { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [a, b] = west; if (Math.abs((b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0])) / len(west) < 0.6) return; }
      s.along(p, q);
      if (hut) art(-l / 2, l / 2, H + 0.35, top - 0.2, 0.05, 'piece', 0.5, 1); else art(-l / 2 + 0.1, l / 2 - 0.1, 0.2, 2.1, 0.05, 'outline', i % 2 ? 0 : 0.43, i % 2 ? 0.4 : 0.97);
    });
  }
  // The walls where anyone may paint, one with a round hole. That they stand here, on the grass behind the hall, is a guess.
  const solids = [ring, ...extra.map((r) => r.ring)], BOARD = '#b9c2b4';
  for (const [e, n, turn, l, hole, front, back] of [[-3876, -2042, 0.42, 6.4, true, 'tags', 'more'], [-3886.5, -2050.5, 0.42, 7.2, false, 'mural', 'tags'], [-3866, -2050, 1.9, 6.4, false, 'more', 'mural']]) {
    const h = 3.1, d = 0.2, R = 1.12, c = [0.35, 1.5], y = ground(e, n) - 0.05, u1 = l / 2;
    s.at(e, n, turn);
    for (const [q, part] of [[-1, front], [1, back]]) {
      const P = ([u, z]) => [u, q * (d + 0.004), y + z], T = ([u, z]) => uv(part, 0.5 - (q * u) / l, z / h);
      const lay = (pts) => { const p = q < 0 ? pts : pts.slice().reverse(); s.poly(p.map(([u, z]) => [u, q * d, y + z]), BOARD); s.art(p.map(P), p.map(T)); };
      if (!hole) { lay([[-u1, 0], [u1, 0], [u1, h], [-u1, h]]); continue; }
      // From the rim of the hole straight out to the edge of the board, corners included.
      const turns = [...Array.from({ length: 28 }, (_, i) => (i / 28) * TAU), ...[[-u1, 0], [u1, 0], [u1, h], [-u1, h]].map((p) => (Math.atan2(p[1] - c[1], p[0] - c[0]) + TAU) % TAU)].sort((a, b) => a - b);
      const rim = (t) => [c[0] + Math.cos(t) * R, c[1] + Math.sin(t) * R];
      const edge = (t) => { const x = Math.cos(t), z = Math.sin(t), k = Math.min(x > 1e-6 ? (u1 - c[0]) / x : x < -1e-6 ? (-u1 - c[0]) / x : 1e9, z > 1e-6 ? (h - c[1]) / z : z < -1e-6 ? -c[1] / z : 1e9); return [c[0] + x * k, c[1] + z * k]; };
      turns.forEach((t, i) => {
        const w = turns[(i + 1) % turns.length];
        lay([rim(t), edge(t), edge(w), rim(w)]);
        if (q < 0) { const [a, b] = [rim(t), rim(w)]; s.quad([a[0], -d, y + a[1]], [b[0], -d, y + b[1]], [b[0], d, y + b[1]], [a[0], d, y + a[1]], BLIND); }
      });
    }
    s.quad([-u1, -d, y + h], [u1, -d, y + h], [u1, d, y + h], [-u1, d, y + h], BLIND);
    s.quad([u1, -d, y], [u1, d, y], [u1, d, y + h], [u1, -d, y + h], BOARD); s.quad([-u1, d, y], [-u1, -d, y], [-u1, -d, y + h], [-u1, d, y + h], BOARD);
    solids.push([[-u1, -d], [u1, -d], [u1, d], [-u1, d]].map(([u, v]) => [e + u * Math.cos(turn) - v * Math.sin(turn), n + u * Math.sin(turn) + v * Math.cos(turn)]));
  }
  // The red stone the place is named after, on bare rock at the shore, with broken stone along the water. The spot is
  // worked out from a photo that has the hall in the background: about 120 m west of it.
  s.at(0, 0, 0);
  const E = -4005, N = -2052.4, y0 = ground(E, N), RED = ['#d3142c', '#c51027', '#dc2338'], STONES = ['#8f7f6c', '#7d766c', '#9b8063', '#6f6b66', '#a08c74'], SLAB = ['#80756a', '#776d64', '#887a6b'];
  s.finish(RED, 0.24);
  s.photo([...STONES, ...SLAB], 'rock', 0.85);
  /** A blasted block: a box with every corner pushed out of place, its edges broken off. */
  const block = (e, n, y, size, k, paint) => {
    const turn = chance(k) * TAU, tip = (chance(k + 0.4) - 0.5) * 0.9, c = [];
    for (let i = 0; i < 8; i++) {
      const j = (q) => 0.74 + 0.42 * chance(k * 1.3 + i * 2.7 + q * 7.1), [x, z, h] = [(i & 1 ? 1 : -1) * size[0] * j(1), (i & 2 ? 1 : -1) * size[1] * j(2), (i & 4 ? 1 : -1) * size[2] * j(3)];
      const u = x * Math.cos(tip) - h * Math.sin(tip), v = x * Math.sin(tip) + h * Math.cos(tip);
      c.push([e + u * Math.cos(turn) - z * Math.sin(turn), n + u * Math.sin(turn) + z * Math.cos(turn), y + v]);
    }
    const FACES = [[0, 1, 5, 4], [1, 3, 7, 5], [3, 2, 6, 7], [2, 0, 4, 6], [4, 5, 7, 6]], at = {}; // nobody sees the underside
    FACES.forEach((f, i) => {
      const mid = [0, 1, 2].map((q) => f.reduce((sum, p) => sum + c[p][q] / 4, 0));
      const p = f.map((p) => (at[`${i},${p}`] = c[p].map((v, q) => v + (mid[q] - v) * 0.17)));
      s.quad(...p, paint);
    });
    const edge = (f, g, p, q) => s.quad(at[`${f},${q}`], at[`${f},${p}`], at[`${g},${p}`], at[`${g},${q}`], paint);
    for (let i = 0; i < 4; i++) {
      const [, p, q] = FACES[i], g = (i + 1) % 4, low = p, high = q;
      s.quad(at[`${i},${low}`], at[`${g},${low}`], at[`${g},${high}`], at[`${i},${high}`], paint);
      edge(4, i, FACES[i][3], FACES[i][2]);
      s.tri(at[`${i},${high}`], at[`${g},${high}`], at[`4,${high}`], paint);
    }
  };
  // Bare rock, worn round by the ice: it dives into the grass on all sides and into the water in front.
  s.grid(Array.from({ length: 9 }, (_, j) => Array.from({ length: 27 }, (_, i) => {
    const t = -((i % 26) / 26) * TAU, q = -0.7 + (j / 8) * (Math.PI / 2 + 0.7), x = Math.cos(q) * Math.cos(t), z = Math.cos(q) * Math.sin(t), h = Math.sin(q);
    const w = 1 + 0.09 * (Math.sin(x * 2.7 + 1) + Math.sin(z * 3.1 + h * 2 + 2) + 0.6 * Math.sin(x * 5.3 - z * 4.1 + h * 3 + 3) + 0.35 * Math.sin(z * 9 + x * 7 + h * 6 + 1));
    return [E + 1 + 8.6 * w * x, N + 1.9 + 4.4 * w * z, y0 - 1.15 + 1.5 * w * h];
  })), () => SLAB[0]);
  // The stone: split sides that meet in blunt edges, under many coats of gloss paint. [direction, distance] of each side.
  const SIDES = [[[-1, -0.35, 0.12], 1.75], [[-0.35, -1, 0.3], 1.3], [[0.75, -0.8, -0.1], 1.5], [[1, 0.25, 0.35], 1.65], [[0.3, 1, 0.2], 1.35], [[-0.7, 0.8, 0.35], 1.45],
    [[-0.5, -0.1, 1], 1.55], [[0.45, -0.25, 1], 1.4], [[0.1, 0.6, 1], 1.45], [[-1, -0.4, -0.7], 1.45], [[0.6, -0.7, -0.8], 1.35], [[0.2, 1, -0.8], 1.3], [[0, 0, -1], 1.2]].map(([d, l]) => { const m = Math.hypot(...d); return [d.map((v) => v / m), l]; });
  s.grid(Array.from({ length: 17 }, (_, j) => Array.from({ length: 37 }, (_, i) => {
    const t = -((i % 36) / 36) * TAU, q = -1 + (j / 16) * (Math.PI / 2 + 1), d = [Math.cos(q) * Math.cos(t), Math.cos(q) * Math.sin(t), Math.sin(q)];
    // How far a ray gets before a side stops it; the sum of powers rounds off the edges.
    const far = SIDES.reduce((sum, [n, l]) => sum + Math.max(0, d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) ** 14 / l ** 14, 0) ** (-1 / 14);
    const w = far * (1 + 0.012 * (Math.sin(d[0] * 13 + d[2] * 9) + Math.sin(d[1] * 15 - d[2] * 11 + 2)));
    return [E + w * d[0] * 1.08, N + 0.7 + w * d[1], y0 + 1.15 + w * d[2]];
  })), () => RED[0]);
  // Broken stone from the edge of the grass down into the water: big blocks at the foot, smaller ones wedged on top.
  for (let i = 0; i < 74; i++) {
    const down = chance(i * 5.7), r = (0.42 + 0.4 * chance(i * 2.3)) * (0.75 + 0.5 * down);
    block(-4021 + 27 * ((i + 0.6 * chance(i + 0.5)) / 74), -2050.1 + 3.6 * down, y0 - 0.25 - 1.55 * down, [r * 1.35, r, r * 0.8], i * 1.9 + 3, STONES[i % STONES.length]);
  }
  return [...solids, Array.from({ length: 12 }, (_, i) => [E + 1 + 7 * Math.cos((i / 12) * TAU), N + 1.6 + 3.4 * Math.sin((i / 12) * TAU)])];
}
