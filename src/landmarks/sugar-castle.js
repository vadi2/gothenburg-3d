// Two houses of the old sugar works at Klippan, by hand: Toppsockerfabriken on the rock (Hans Hedlund, 1901), like a castle over the car park,
// and the low steam hall of 1899 below it. Eaves from the city's base map, the rest from photos: docs/reference/klippan.md.
// Drawn with the sculptor of landmarks-river.js; frames and heights as in sugar-works.js.
export const RED = '#937769', TAN = '#a08873', DEEP = '#7d6458', SHEET = '#8a5647', SHEET_RIB = '#7a4a3d', MAROON = '#6e4540', PLASTER = '#d9d2c4', GREY = '#77838a', VERDIGRIS = '#8fb3a1', PATINA = '#5f8b79', STONE = '#a59f92', RUBBLE = '#7f7a70', GREEN = '#46654f', STEEL = '#33383a', CONCRETE = '#a9a297', SLATE = '#4a4d52', GALVANISED = '#8d9597', TIMBER = '#b3a894';
export const PANE = { hex: '#3c4a4d', g: 0.95, lit: 0.3 };
const BRIGHT = { ...PANE, lit: 0.6 };

/** Points of a round arch over a window: middle, springing line, radius; from right to left, so that it closes a polygon begun at the sill. */
const arc = (t, y, r, n = 8) => Array.from({ length: n + 1 }, (_, i) => [t + r * Math.cos((i / n) * Math.PI), y + r * Math.sin((i / n) * Math.PI)]);
const arched = (t, r, sill, spring, n) => [[t - r, sill], [t + r, sill], ...arc(t, spring, r, n)];
/** A wall from a to b with the outside on its right: `out` metres before it. */
function wallOf(s, a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, at = (t, y, out = 0) => [a[0] + du * t + dv * out, a[1] + dv * t - du * out, y];
  return { l, at, face: (t0, t1, y0, y1, k, out = 0.05) => s.quad(at(t0, y0, out), at(t1, y0, out), at(t1, y1, out), at(t0, y1, out), k), poly: (p, k, out = 0.05) => s.poly(p.map(([t, y]) => at(t, y, out)), k) };
}
/** Ring of bricks round an arch. */
const ringOf = (w, t, y, r0, r1, k, out, n = 8) => { const a = arc(t, y, r0, n), b = arc(t, y, r1, n); for (let i = 0; i < n; i++) w.poly([a[i], b[i], b[i + 1], a[i + 1]], k, out); };
/** Wedge stones in such a ring, at these angles: `h0` and `h1` = half their width at the inner and the outer end. */
const wedges = (w, t, y, angles, r0, r1, h0, h1, k, out) => { for (const a of angles) { const c = Math.cos((a * Math.PI) / 180), d = Math.sin((a * Math.PI) / 180), P = (r, e) => [t + r * c - e * d, y + r * d + e * c]; w.poly([P(r0, -h0), P(r1, -h1), P(r1, h1), P(r0, h0)], k, out); } };
/** Round-headed window with glazing bars, `out` metres before the wall. */
function archWindow(w, t, r, sill, spring, out, cols, rows) {
  w.poly(arched(t, r, sill, spring), GREEN, out); w.poly(arched(t, r - 0.09, sill + 0.09, spring), PANE, out + 0.03);
  const top = (x) => spring + Math.sqrt(Math.max(0, (r - 0.05) ** 2 - x * x));
  for (let i = 1; i < cols; i++) { const x = (2 * r * i) / cols - r; w.face(t + x - 0.03, t + x + 0.03, sill, top(x), GREEN, out + 0.05); }
  for (let y = sill + rows; y < spring + r - 0.2; y += rows) { const x = y > spring ? Math.sqrt(r * r - (y - spring) ** 2) : r; w.face(t - x, t + x, y - 0.03, y + 0.03, GREEN, out + 0.05); }
}
/** `n` narrow lights side by side, with square heads or round ones, on one stone sill. */
function lights(w, t, y0, y1, n, { W = 0.44, gap = 0.2, round = false, out = 0.05, sill = true, transom = 0 } = {}) {
  const all = n * W + (n - 1) * gap;
  for (let i = 0; i < n; i++) {
    const m = t - all / 2 + W / 2 + i * (W + gap);
    if (round) w.poly(arched(m, W / 2, y0, y1 - W / 2, 6), GREEN, out); else w.face(m - W / 2, m + W / 2, y0, y1, GREEN, out);
    if (round) w.poly(arched(m, W / 2 - 0.07, y0 + 0.07, y1 - W / 2, 6), PANE, out + 0.02); else w.face(m - W / 2 + 0.07, m + W / 2 - 0.07, y0 + 0.07, y1 - 0.07, PANE, out + 0.02);
  }
  if (transom) w.face(t - all / 2 - 0.12, t + all / 2 + 0.12, transom - 0.09, transom + 0.09, CONCRETE, out + 0.05);
  if (sill) w.face(t - all / 2 - 0.16, t + all / 2 + 0.16, y0 - 0.17, y0, CONCRETE, out + 0.05);
}
export const square = (u, v, a, b = a) => [[u - a, v - b], [u + a, v - b], [u + a, v + b], [u - a, v + b]];
const round = (u, v, r, n = 20) => Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * Math.PI * 2), v + r * Math.sin((i / n) * Math.PI * 2)]);

// ---- Toppsockerfabriken --------------------------------------------------------------------------------------------------------------
const FOOT = -1.2, BASE = 18.7, CORNICE = 32.6, PARAPET = 33.3, TOWER = 35.1; // top of the rubble stone, of the brick, of the parapet between the towers, of the towers' walls
const CASTLE = [[-4.6, 30.4], [-4, 0], [51.5, 0], [50.6, 18.1], [13.5, 18.2], [14.1, 30.2]];
const TOWERS = [[-1.9, 27.7], [48.7, 2.7]], WIDE = 2.65; // middles of the two corner towers, half their width
const batter = (y) => 0.1 + 0.3 * Math.min(1, Math.max(0, (BASE + 1 - y) / 18)); // the stone leans in towards the top

/** One bay of windows; `ground` = height of the ground at a place in this frame. `tall`: a pair of high lights over three low ones; otherwise two rows of pairs, as beside the north tower. `low`: with lights at the foot. */
function bay(w, t, ground, { tall, wide, low }) {
  const foot = ground(...w.at(t, 0, 0.8)), over = (y) => foot < y - 0.4, o = batter(18) + 0.02;
  if (low && over(15.8)) lights(w, t, 15.8, 16.7, 2, { gap: 0.4, W: 0.5, out: batter(16) + 0.02, sill: false });
  if (over(17.6)) {
    ringOf(w, t, 19.5, 1, 1.42, DEEP, o); archWindow(w, t, 1, 17.8, 19.5, o + 0.02, 4, 0.55); w.face(t - 1.15, t + 1.15, 17.6, 17.8, STONE, o + 0.08);
    wedges(w, t, 19.5, [35, 90, 145], 1.02, 1.75, 0.16, 0.2, RUBBLE, o + 0.03);
  }
  const pair = (y0, y1, transom) => { // two round-headed lights under one white field with a brick arch over it
    if (!over(y0)) return;
    const y = y1 - 0.3; ringOf(w, t, y, 0.8, 1.02, DEEP, 0.04); w.poly(arc(t, y, 0.8), PLASTER, 0.05); lights(w, t, y0, y1, 2, { W: 0.58, round: true, transom, out: 0.07 });
    for (const d of [-1, 1]) w.face(t + d * 1.1 - 0.28, t + d * 1.1 + 0.28, y - 0.2, y, CONCRETE, 0.07);
  };
  if (tall) {
    pair(25, 28.6, 26.2);
    if (over(21.7)) { lights(w, t, 21.7, 23, 3); w.face(t - 0.98, t + 0.98, 23.1, 23.26, CONCRETE, 0.1); w.poly([[t - 0.85, 23.26], [t + 0.85, 23.26], [t + 0.5, 23.6], [t, 23.72], [t - 0.5, 23.6]], PLASTER, 0.07); w.face(t - 0.8, t + 0.8, 23.95, 24.6, PLASTER, 0.05); }
  } else { pair(25.7, 28.1); pair(21.8, 24.2); }
  if (wide) { w.face(t - 0.8, t + 0.8, 29.6, 31.1, GREEN, 0.06); w.face(t - 0.7, t - 0.03, 29.7, 31, PANE, 0.09); w.face(t + 0.03, t + 0.7, 29.7, 31, PANE, 0.09); w.face(t - 0.95, t + 0.95, 29.4, 29.6, CONCRETE, 0.1); } else lights(w, t, 29.7, 31, 3);
  w.poly([[t - 0.95, 31.1], [t + 0.95, 31.1], [t + 0.6, 31.4], [t - 0.6, 31.4]], CONCRETE, 0.07);
}

/** Copper pyramid with a ball finial on a square brick tower that stands in the corner of the house. */
function cornerTower(s, u, v) {
  const r = WIDE, ring = square(u, v, r);
  s.skin(ring, () => PARAPET - 0.8, ring, () => TOWER, RED); s.skin(square(u, v, r + 0.14), () => TOWER - 0.45, square(u, v, r + 0.14), () => TOWER, DEEP);
  s.box(u - r - 0.4, u + r + 0.4, v - r - 0.4, v + r + 0.4, TOWER, TOWER + 0.2, VERDIGRIS); s.pyramid(u, v, r + 0.4, TOWER + 0.2, 40.2, VERDIGRIS);
  for (let i = 0; i < 4; i++) { const w = wallOf(s, ring[i], ring[(i + 1) % 4]); for (let t = 0.55; t < w.l - 0.3; t += 0.8) w.poly(arc(t, 33.7, 0.26, 5), PLASTER, 0.05); }
  for (const [y0, y1, a, b] of [[39.7, 40.5, 0.32, 0.16], [40.5, 40.7, 0.6, 0.5], [40.7, 41.2, 0.16, 0.2], [41.2, 41.4, 0.48, 0.42], [41.4, 41.9, 0.14, 0.14], [41.9, 42.15, 0.2, 0.36], [42.15, 42.4, 0.36, 0.36], [42.4, 42.65, 0.36, 0.14]]) s.beam([u, v, y0], [u, v, y1], a, b, VERDIGRIS, 8, true);
}

export function castle(s, ground) {
  const walls = CASTLE.map((a, i) => wallOf(s, a, CASTLE[(i + 1) % CASTLE.length]));
  s.cap(CASTLE, CORNICE, GREY);
  walls.forEach((w, n) => {
    const { l } = w, open = (t) => t < 34 || n !== 1; // the annexe stands against the south end of the wall towards the yard
    const lap = (t, d) => (t <= 0 && n !== 4 ? -d : t >= l && n !== 3 ? l + d : t); // what stands out from the wall goes round the corner, except in the inner one
    const clear = (t) => { const [x, y] = w.at(t, 0); return !TOWERS.some(([u, v]) => Math.max(Math.abs(x - u), Math.abs(y - v)) < WIDE + 0.5); };
    w.face(0, l, FOOT, CORNICE, RED, 0);
    // Rubble stone in blocks of uneven height, leaning a little
    for (let t = 0, i = 0; t < l; i++) { const e = Math.min(l, t + 1.1 + (i * 37 % 11) / 10), y = t === 0 || e === l ? BASE : BASE - 0.5 + ((i * 53 + n * 29) % 13) / 12, d = batter(FOOT), g = batter(y); s.quad(w.at(lap(t, d), FOOT, d), w.at(lap(e, d), FOOT, d), w.at(lap(e, g), y, g), w.at(lap(t, g), y, g), RUBBLE); s.quad(w.at(lap(t, g), y, g), w.at(lap(e, g), y, g), w.at(e, y, 0), w.at(t, y, 0), RUBBLE); t = e; }
    // Cornice: a stone string, two rows of white teeth, the parapet with short piers and spikes between them
    w.face(lap(0, 0.06), lap(l, 0.06), 31.4, 31.52, CONCRETE, 0.06); w.face(lap(0, 0.12), lap(l, 0.12), 32.35, CORNICE, DEEP, 0.12);
    for (const y of [31.85, 32.12]) for (let t = 0.3; t < l - 0.3; t += 0.42) w.face(t, t + 0.2, y, y + 0.14, PLASTER, 0.06);
    const lift = (t0, t1, y0, y1, k, cap) => { w.face(t0, t1, y0, y1, k, 0.1); s.quad(w.at(t1, y0, -0.35), w.at(t0, y0, -0.35), w.at(t0, y1, -0.35), w.at(t1, y1, -0.35), k); s.quad(w.at(t0, y1, 0.16), w.at(t1, y1, 0.16), w.at(t1, y1, -0.4), w.at(t0, y1, -0.4), cap); for (const [t, d] of [[t0, 1], [t1, -1]]) { const q = [w.at(t, y0, -0.35), w.at(t, y0, 0.1), w.at(t, y1, 0.1), w.at(t, y1, -0.35)]; s.quad(...(d > 0 ? q : q.reverse()), k); } };
    lift(lap(0, 0.1), lap(l, 0.1), CORNICE, PARAPET, RED, CONCRETE);
    const piers = Math.max(1, Math.round(l / 4.3));
    for (let i = 0; i < piers; i++) { const t = ((i + 0.5) * l) / piers; if (clear(t)) lift(t - 0.45, t + 0.45, PARAPET, PARAPET + 0.6, RED, CONCRETE); }
    for (let t = 0.5; t < l; t += 0.7) if (clear(t)) s.beam(w.at(t, PARAPET, -0.1), w.at(t, PARAPET + 0.5, -0.1), 0.03, 0.01, STEEL, 3);
    s.beam(w.at(0.2, PARAPET + 0.25, -0.1), w.at(l - 0.2, PARAPET + 0.25, -0.1), 0.02, 0.02, STEEL, 3);
    // Bays, 4 m apart; the blind north tower takes 5 m of the wall towards the river
    const from = n === 0 ? 5.4 : 0.6, to = l - (n === 1 || n === 0 ? 0.6 : n === 2 ? 0.8 : 0.4), count = Math.round((to - from) / 4);
    for (let i = 0; i < count; i++) {
      const t = from + ((i + 0.5) * (to - from)) / count;
      if (open(t)) bay(w, t, ground, { tall: n !== 0 || i > 1, wide: n === 1 && i === 1, low: n !== 1 || i > 0 }); else { lights(w, t, 29.7, 31, 3); lights(w, t, 25, 28.3, 2, { W: 0.58, round: true, transom: 26.2 }); }
      if (i % 2 === 1 && i < count - 1) { const d = t + (to - from) / count / 2, foot = Math.max(ground(...w.at(d, 0, 0.8)) - 0.2, open(d) ? FOOT : 22.4); s.beam(w.at(d, foot, 0.5), w.at(d, 32.3, 0.16), 0.07, 0.07, STEEL, 5); }
    }
  });
  // North tower: a blind wall with a stone panel and a white frieze, a slit in the stone
  const [river, yard] = walls;
  river.face(1.1, 3.9, 29.3, 30.9, STONE, 0.07); river.face(0.2, 4.9, 31, 31.15, CONCRETE, 0.08); river.face(1.1, 3.9, 27.6, 28.2, PLASTER, 0.06); river.face(0.8, 4.3, 28.6, 28.75, CONCRETE, 0.08); river.face(0.8, 4.3, 26.9, 27.05, CONCRETE, 0.08);
  river.poly(arched(2.6, 0.35, 17.4, 18.9, 6), DEEP, batter(18) + 0.03); lights(river, 2.6, 17.4, 19.1, 1, { round: true, out: batter(18) + 0.05 });
  for (const [u, v] of TOWERS) cornerTower(s, u, v);
  s.box(1.2, 3.4, 25.4, 29.6, CORNICE, 34.5, SHEET, MAROON);
  // The way in from the stair: a tall glazed door in a brick recess in the stone
  { const t = 9.6, g = batter(12) + 0.04; river.face(t - 0.95, t + 0.95, 8.8, 16.9, RED, g); river.face(t - 0.6, t + 0.6, 8.9, 12.6, STEEL, g + 0.03); river.face(t - 0.6, t + 0.6, 12.7, 16.6, GREEN, g + 0.03); for (const y of [12.85, 14.75]) river.face(t - 0.48, t + 0.48, y, y + 1.7, PANE, g + 0.05); }
  // Hipped copper roof over the middle of the long side
  s.box(21.6, 27.6, 0.4, 6, CORNICE, 34.6, RED); const hip = square(24.6, 3.2, 3.3, 3.1); s.cap(hip, 34.6, VERDIGRIS, true);
  { const [a, b, c, d] = hip, e = [23.2, 3.2, 38.2], f = [26, 3.2, 38.2], P = (p) => [...p, 34.6]; s.quad(P(a), P(b), f, e, VERDIGRIS); s.quad(P(c), P(d), e, f, VERDIGRIS); s.tri(P(b), P(c), f, VERDIGRIS); s.tri(P(d), P(a), e, VERDIGRIS); }
  for (const [u, v] of [[10, 9], [16, 13], [31, 12], [37, 7], [42, 12], [6, 21]]) s.box(u - 0.5, u + 0.5, v - 0.5, v + 0.5, CORNICE, CORNICE + 1.3, PLASTER);

  // The lookout on the west corner: a stone cone, brick, a stone roll that carries the balcony, windows between white fields, a flat copper roof
  const U = -2.9, V = 1.3, R = 2.5, ringAt = (r) => round(U, V, r, 24);
  s.loft([[ringAt(1.2), 31.2], [ringAt(R), 32]], CONCRETE, CONCRETE); s.loft([[ringAt(R), 32], [ringAt(R), 33.7]], RED, RED); s.loft([[ringAt(R + 0.03), 33.7], [ringAt(R + 0.45), 34], [ringAt(R + 0.45), 34.3], [ringAt(R + 0.1), 34.5]], CONCRETE, CONCRETE);
  for (let i = 0; i < 24; i++) { const a = ringAt(R + 0.04), w = wallOf(s, a[i], a[(i + 1) % 24]); w.poly([[0.12, 33], [w.l - 0.12, 33], [w.l / 2, 33.35]], PLASTER, 0.03); }
  // A block of brick behind it, with a small copper hood at each end
  const back = [[-3.7, 0.3], [3.4, 0.3], [3.4, 5.4], [1, 8], [-3.7, 8]];
  s.prism(back, PARAPET - 0.7, 37.4, RED, GREY); for (const [u, v] of [[2.7, 1], [-3, 7.3]]) { s.box(u - 0.75, u + 0.75, v - 0.75, v + 0.75, 37.4, 37.6, VERDIGRIS); s.pyramid(u, v, 0.75, 37.6, 39, VERDIGRIS); s.beam([u, v, 38.8], [u, v, 39.4], 0.1, 0.16, VERDIGRIS, 6); }
  { const a = wallOf(s, back[0], back[1]), b = wallOf(s, back[4], back[0]); for (const [w, t] of [[a, 6], [b, 1.1]]) { w.face(t - 0.42, t + 0.42, 34.6, 36.8, GREEN, 0.05); w.face(t - 0.32, t + 0.32, 34.7, 36.7, PANE, 0.07); } }
  const balcony = ringAt(4), drum = ringAt(R);
  s.prism(balcony, 34.5, 34.68, STEEL, CONCRETE, STEEL); s.skin(drum, () => 34.6, drum, () => 38.6, RED);
  s.railing(balcony, 34.68, 1.05, GALVANISED, 3); for (let i = 0; i < 24; i++) { const [a, b] = [balcony[i], balcony[(i + 1) % 24]]; s.bars([...a, 34.7], [...b, 34.7], [...b, 35.7], [...a, 35.7], GALVANISED); }
  drum.forEach((a, i) => { const w = wallOf(s, a, drum[(i + 1) % 24]), pane = i % 4 < 2; if (pane) { w.face(0, w.l, 36, 38.3, GREEN, 0.05); w.face(i % 4 ? 0 : 0.1, i % 4 ? w.l - 0.1 : w.l, 36.12, 38.18, BRIGHT, 0.08); } else w.face(0.08, w.l - 0.08, 36, 38, PLASTER, 0.05); if (i % 4 === 2) s.beam(w.at(0, 37.4, 0.05), w.at(0, 38.6, 0.8), 0.07, 0.07, STEEL, 4); });
  s.loft([[ringAt(R), 38.6], [ringAt(3.5), 38.62], [ringAt(3.6), 38.95], [ringAt(3.2), 39.1], [ringAt(1), 39.6]], VERDIGRIS, VERDIGRIS);

  // Door on the terrace at the foot of the corner, in place of the first bay's low lights, the terrace on its stone wall with a pale railing
  yard.face(2.2, 4.4, 14.7, 17.1, GREEN, batter(16) + 0.05);
  const terrace = [[-4, 0], [-6.7, -6.6], [-3.2, -7.8], [0.6, 0]];
  s.prism(terrace, FOOT, 14.7, RUBBLE, TIMBER); s.railing(terrace, 14.7, 1, TIMBER, 1.6, false, (a, b) => a[1] !== 0 || b[1] !== 0);
  // Stairs: from the low ground at the north to a landing, then to the door
  const [LAND, TREAD, RISE] = [5.7, 0.3, 0.19]; let n = 0; while (n < 20 && LAND - n * RISE > ground(-8.2, 21.9 + n * TREAD)) n++;
  const end = 21.9 + n * TREAD, low = LAND - n * RISE;
  for (let i = 0; i < n; i++) s.box(-9.2, -7.2, 21.9 + i * TREAD, 21.9 + (i + 1) * TREAD, FOOT, LAND - (i + 1) * RISE, STONE, CONCRETE);
  s.box(-9.2, -7.2, 19.8, 21.9, FOOT, LAND, RUBBLE, CONCRETE);
  for (let i = 0; i < 17; i++) s.box(-7.2 + (i * 2.6) / 17, -7.2 + ((i + 1) * 2.6) / 17, 19.8, 21.9, FOOT, LAND + ((i + 1) * 3.1) / 17, STONE, CONCRETE);
  for (const [a, b] of [[[-9.1, end, low], [-9.1, 21.9, LAND]], [[-9.1, 21.9, LAND], [-9.1, 19.9, LAND]], [[-9.1, 19.9, LAND], [-7.2, 19.9, LAND]], [[-7.3, end, low], [-7.3, 21.9, LAND]], [[-7.2, 21.8, LAND], [-4.6, 21.8, 8.8]], [[-7.2, 19.9, LAND], [-4.6, 19.9, 8.8]]]) {
    const up = (p, h) => [p[0], p[1], p[2] + h]; s.beam(up(a, 1), up(b, 1), 0.035, 0.035, STEEL, 4); for (const p of [a, b]) s.beam(p, up(p, 1), 0.04, 0.04, STEEL, 4); s.bars(a, b, up(b, 0.95), up(a, 0.95), STEEL);
  }
}
/** What stops the bike beyond the house's outline: the stairs, in the castle's frame. */
export const STAIRS = [[-9.2, 19.8], [-3.9, 19.8], [-3.9, 21.9], [-7.2, 21.9], [-7.2, 26.4], [-9.2, 26.4]];

// ---- The steam hall ------------------------------------------------------------------------------------------------------------------
const L = 38, B = 15.9, EAVES = 8.6, BAY = 3.8, DOOR = 7, GABLE = 5; // which bay from the river has the door, which one the gable

/** Bays with buttresses, on the walls that sugar-works.js has put up: a great round window over three small ones, white arcade and zigzag under the eaves. */
export function steamHall(s, ground, hidden) {
  const window = (w, t, sill = 4.05) => { w.face(t - 1.35, t + 1.35, sill - 0.22, sill, CONCRETE, 0.14); ringOf(w, t, 5.2, 1.15, 1.6, DEEP, 0.05); wedges(w, t, 5.2, [25, 57, 90, 123, 155], 1.17, 1.6, 0.12, 0.15, TAN, 0.07); };
  const whole = (w, t) => { window(w, t); archWindow(w, t, 1.15, 4.05, 5.2, 0.07, 6, 0.42); lights(w, t, 1.85, 3.25, 3, { W: 0.52, gap: 0.26, round: true, out: 0.06 }); };
  for (const [a, b, front] of [[[0, 0], [L, 0], true], [[L, B], [0, B], false]]) {
    const w = wallOf(s, a, b), seen = (t, y) => !hidden(w.at(t, y, 0.6), y);
    for (let i = 0; i < 10; i++) {
      const t = (i + 0.5) * BAY, door = front && i === DOOR; if (!seen(t, 4)) continue;
      if (door) {
        const sill = 4.75, foot = ground(...w.at(t, 0, 0.8));
        window(w, t, sill); w.poly(arched(t, 1.15, sill, 5.2), GREEN, 0.07); w.poly(arched(t, 1.06, sill + 0.08, 5.2), PANE, 0.1); for (const x of [-0.57, 0, 0.57]) w.face(t + x - 0.03, t + x + 0.03, sill, 6.15, GREEN, 0.12);
        const flat = (h, y, rise) => [[t - h, 1], [t + h, 1], ...arc(0, 0, 1).map(([x, q]) => [t + h * x, y + rise * q])]; w.poly(flat(1.6, 3.3, 0.6), TAN, 0.05); w.poly(flat(1.35, 3.2, 0.42), GREEN, 0.08); w.face(t - 0.03, t + 0.03, 1, 3.6, STEEL, 0.1);
        for (let k = 0; k < 5; k++) { const y = 1 - k * 0.19; if (y > foot - 0.1) s.box(t - 1.6, t + 1.6, -0.3 - (k + 1) * 0.28, 0, FOOT, y, STONE, CONCRETE); }
      } else {
        whole(w, t); w.face(t - 1.15, t + 1.15, 1.2, 1.6, PLASTER, 0.05); for (let k = 0; k < 5; k++) for (const [a, b] of [[0, 0.46], [0.46, 0]]) { const m = t - 1.15 + k * 0.46; w.poly([[m + a - 0.05, 1.2], [m + a + 0.05, 1.2], [m + b + 0.05, 1.6], [m + b - 0.05, 1.6]].map(([x, y]) => [Math.min(t + 1.15, Math.max(t - 1.15, x)), y]), RED, 0.07); }
      }
      for (let k = 0; k < 6; k++) w.poly(arched(t - 1.3 + k * 0.52, 0.17, 7.15, 7.5, 5), PLASTER, 0.05);
      for (let k = 0; k < 8; k++) { const m = t - 1.66 + k * 0.475; w.poly([[m - 0.2, 7.94], [m + 0.2, 7.94], [m, 8.16]], TAN, 0.06); }
    }
    for (let i = 0; i <= 10; i++) {
      const t = Math.min(L - 0.25, Math.max(0.25, i * BAY)); if (!seen(t, 4)) continue;
      const pier = (h, y0, y1, d, k, top) => { const p = [w.at(t - h, 0, 0), w.at(t - h, 0, d), w.at(t + h, 0, d), w.at(t + h, 0, 0)].map((q) => q.slice(0, 2)); s.prism(p, y0, y1, k, top); };
      pier(0.34, FOOT, 1.05, 0.45, CONCRETE, CONCRETE); pier(0.27, 1.05, 2.9, 0.38, RED, CONCRETE); pier(0.24, 2.9, 5.15, 0.28, RED, CONCRETE); pier(0.22, 5.15, 7.1, 0.12, RED, RED);
    }
    for (const [y0, y1, k, out] of [[FOOT, 1, CONCRETE, 0.12], [3.55, 3.66, TAN, 0.03], [6.95, 7.06, TAN, 0.04], [7.85, 7.93, DEEP, 0.06], [8.17, 8.27, TAN, 0.07]]) for (let i = 0; i < 10; i++) if (seen((i + 0.5) * BAY, 4)) w.face(i * BAY, (i + 1) * BAY, y0, y1, k, out);
    for (const t of [BAY * 6 + 0.42, BAY * 4 - 0.42]) if (seen(t, 4)) s.beam(w.at(t, Math.max(FOOT, ground(...w.at(t, 0, 0.8))), 0.16), w.at(t, 8.3, 0.16), 0.06, 0.06, STEEL, 5);
  }
  // The end towards the river: three of the same windows (a guess)
  const end = wallOf(s, [0, B], [0, 0]); for (const t of [3.4, B / 2, B - 3.4]) whole(end, t); end.face(0, B, FOOT, 1, CONCRETE, 0.12);
  // Lantern along the ridge, clad in black corrugated sheet under a red roof
  s.box(1.5, L - 1.5, 4.2, B - 4.2, 10, 12.1, STEEL, SHEET); for (let u = 1.7; u < L - 1.6; u += 0.4) for (const d of [-1, 1]) { const v = d < 0 ? 4.17 : B - 4.17, q = [[u, v, 10.2], [u + 0.14, v, 10.2], [u + 0.14, v, 11.95], [u, v, 11.95]]; s.quad(...(d < 0 ? q : q.reverse()), SLATE); }
  { const m = B / 2, e = 12.05, r = 12.9, a = 1.2, b = L - 1.2, f = 3.9, h = B - 3.9; s.quad([a, f, e], [b, f, e], [b, m, r], [a, m, r], SHEET); s.quad([b, h, e], [a, h, e], [a, m, r], [b, m, r], SHEET); for (const [u, d] of [[a, 1], [b, -1]]) { const p = [[u, h, e], [u, f, e], [u, m, r]]; s.tri(...(d > 0 ? p : p.reverse()), SHEET_RIB); } }
  // The stepped gable with its year, and behind it the shingled ventilation tower with a hood
  const g = (GABLE + 0.5) * BAY, step = (h, y1, y0 = EAVES - 0.1) => s.box(g - h, g + h, -0.12, 0.35, y0, y1, RED, CONCRETE);
  step(1.95, 9.2); step(1.35, 10.5); step(0.45, 11.8); for (const [d, y] of [[1.7, 9.2], [1.1, 10.5]]) for (const e of [-1, 1]) s.box(g + e * d - 0.28, g + e * d + 0.28, -0.14, 0.37, y, y + 0.42, RED, CONCRETE);
  for (const y of [9.35, 9.75, 10.2]) s.quad([g - 1.36, -0.14, y], [g + 1.36, -0.14, y], [g + 1.36, -0.14, y + 0.07], [g - 1.36, -0.14, y + 0.07], TAN);
  const D = { 1: [[0.12, 0, 0.12, 0.5]], 8: [[0, 0, 0, 0.5], [0.24, 0, 0.24, 0.5], [0, 0, 0.24, 0], [0, 0.25, 0.24, 0.25], [0, 0.5, 0.24, 0.5]], 9: [[0.24, 0, 0.24, 0.5], [0, 0.25, 0, 0.5], [0, 0, 0.24, 0], [0, 0.25, 0.24, 0.25], [0, 0.5, 0.24, 0.5]] };
  [1, 8, 9, 9].forEach((n, i) => D[n].forEach(([a, y0, b, y1]) => s.beam([g - 0.9 + i * 0.52 + a, -0.17, 9.85 + y0 * 0.62], [g - 0.9 + i * 0.52 + b, -0.17, 9.85 + y1 * 0.62], 0.028, 0.028, STEEL, 4)));
  const v = 2.9, at = (r, y) => [square(g, v, r), y];
  s.loft([at(2.1, 8.8), at(1.4, 13)], GALVANISED, GALVANISED); s.box(g - 1.25, g + 1.25, v - 1.25, v + 1.25, 13, 14.7, SLATE); for (const y of [13.2, 13.7, 14.2]) s.box(g - 1.5, g + 1.5, v - 1.5, v + 1.5, y, y + 0.09, STONE);
  s.box(g - 2, g + 2, v - 2, v + 2, 14.6, 14.85, STEEL); s.pyramid(g, v, 2, 14.85, 15.9, SLATE); s.beam([g, v, 15.7], [g, v, 18], 0.05, 0.02, GALVANISED, 4);
}
