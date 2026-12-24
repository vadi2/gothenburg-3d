// Kvillepiren: temporary homes of stacked wooden modules on the pier between Kvillebäcken's mouth and Frihamnen, with galleries on
// every floor. Six blocks, each in its own colours: brown wood and red, white, honey and olive, plain wood, turquoise, orange.
// Outlines and floors from the map data; shapes and colours read off photos listed in docs/reference/kvillepiren.md, which also
// says what is measured and what is assumed. Names and signs are left out.
// Drawn with the sculptor of landmarks-river.js. Heights are above the lowest ground under each house.

const DECK = '#87796b', SKIRT = '#86796a', GALV = '#9aa1a3', FELT = '#494d50', SOFFIT = '#b7a78f', DARK = '#2c2f31', TARRED = '#3b3733', SHEET = '#c3c8c9', PINE = '#a3927a';
const PANE = { hex: '#47555c', g: 1, lit: 0.45 }, CEILING = { hex: '#fff0cf', g: 0.05, lit: 1.15 };
const LOOKS = {
  // wall: long sides; end: short sides; rail and post: galleries; frame: round windows; door
  ostindia: { wall: '#775a4a', end: '#725545', rail: '#6f2d2c', post: '#753230', frame: '#50211f', door: '#4a2320', roof: '#6b3533', edge: '#762826' },
  ostindiaRed: { wall: '#693434', end: '#643032', rail: '#6f2d2c', post: '#753230', frame: '#50211f', door: '#4a2320', roof: '#6b3533', edge: '#762826' },
  newcastle: { wall: '#cbc0a9', end: '#d5d8d8', rail: '#dfe1e0', post: '#e2e4e2', frame: '#d9dcdb', door: '#c9cccb', roof: '#7e8384', edge: '#d9dbda', soffit: '#dcdcd6' },
  skagen: { wall: '#a18a6d', end: '#84887a', rail: '#35393a', post: '#a9ad97', frame: '#2f3435', door: '#3a4143', roof: '#3f4346', edge: '#5d6055', soffit: '#a3a596' },
  danske: { wall: '#a7967e', end: '#ab9b84', rail: '#292b2c', post: '#b59a72', frame: '#242728', door: '#2b2e2f', roof: '#3d4144', edge: '#4a4038' },
  caribbean: { wall: '#ab9678', end: '#a79477', rail: '#58ab9e', post: '#5fb3a6', frame: '#4f9b90', door: '#24282a', roof: '#6d7678', edge: '#58ab9e' },
  amerika: { wall: '#a1865f', end: '#a4644a', rail: '#3f2a26', post: '#a1865f', frame: '#33221f', door: '#3a2723', roof: '#40302b', edge: '#3f2a26' },
};
const paint = (s) => {
  s.detailsFirst = true;
  const of = (...k) => [...new Set(Object.values(LOOKS).flatMap((l) => k.map((q) => l[q])))];
  s.finish(of('rail', 'post', 'frame', 'door', 'roof', 'edge'), 0.55); s.finish([GALV, SHEET], 0.45); s.finish([DARK, FELT], 0.8);
  s.photo([...of('wall', 'end'), DECK, SKIRT, SOFFIT, TARRED, PINE], 'wood-panel');
};
const FULL = 3.8, PLAIN = 2.95, STEP_UP = 0.75; // storey with a loft bed, storey without, deck above the ground

/** Flat wall from a to b, seen from its right: `at(t, y, out)`. */
function side(s, a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / l, d = (b[1] - a[1]) / l, at = (t, y, o = 0) => [a[0] + c * t + d * o, a[1] + d * t - c * o, y];
  return { l, at, face: (t0, t1, y0, y1, k, o = 0) => s.quad(at(t0, y0, o), at(t1, y0, o), at(t1, y1, o), at(t0, y1, o), k) };
}
const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const sides = (s, r) => r.map((a, i) => side(s, a, r[(i + 1) % 4]));

/** Floor or roof edge round a house, from rectangle `o` in to `i`: nothing inside the walls, where it would be shaded and then hidden. */
function collar(s, o, i, y0, y1, edge, top, below) {
  const at = ([u, v], y) => [u, v, y];
  for (let j = 0; j < 4; j++) {
    const q = (j + 1) % 4, a = o[j], b = o[q], c = i[q], d = i[j];
    s.quad(at(a, y0), at(b, y0), at(b, y1), at(a, y1), edge);
    if (Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) < 0.5) continue; // no gallery on this side
    if (top) s.quad(at(a, y1), at(b, y1), at(c, y1), at(d, y1), top);
    if (below) s.quad(at(d, y0), at(c, y0), at(b, y0), at(a, y0), below);
  }
}

/** Railing on a wall's line from t0 to t1: bars, a hand rail and a rail at the feet. */
function rail(s, w, t0, t1, y, k, o = -0.05, y1 = y) {
  if (t1 - t0 < 0.15) return;
  s.bars(w.at(t0, y + 0.1, o), w.at(t1, y1 + 0.1, o), w.at(t1, y1 + 1.08, o), w.at(t0, y + 1.08, o), k);
  for (const h of [0.1, 1.1]) s.beam(w.at(t0, y + h, o), w.at(t1, y1 + h, o), 0.035, 0.035, k, 4);
}
/** Straight stair on a wall's line, `out` from it, climbing from t0 at y0 to t1 at y1. */
function flight(s, w, t0, t1, y0, y1, out, k) {
  const n = Math.round((y1 - y0) / 0.19), H = 0.5, d = Math.sign(t1 - t0);
  for (let i = 0; i < n; i++) { const a = t0 + ((t1 - t0) * i) / n, b = a + d * 0.27, y = y0 + ((y1 - y0) * (i + 1)) / n, lo = Math.min(a, b), hi = Math.max(a, b); s.quad(w.at(lo, y, out + H), w.at(hi, y, out + H), w.at(hi, y, out - H), w.at(lo, y, out - H), GALV, true); }
  const [a, b, ya, yb] = d > 0 ? [t0, t1, y0, y1] : [t1, t0, y1, y0];
  for (const o of [out - H, out + H]) { s.quad(w.at(a, ya - 0.12, o), w.at(b, yb - 0.12, o), w.at(b, yb + 0.2, o), w.at(a, ya + 0.2, o), k, true); rail(s, w, a, b, ya + 0.12, k, o, yb + 0.12); }
}
/** Wide wooden steps from the ground up to the deck. */
function steps(s, w, t, y0) {
  const n = Math.max(2, Math.round((STEP_UP - y0) / 0.18));
  for (let i = 0; i < n; i++) { const y = STEP_UP - ((i + 1) * (STEP_UP - y0)) / n, o = (i + 1) * 0.3; w.face(t - 1.1, t + 1.1, y - 0.4, y, SKIRT, o); s.quad(w.at(t - 1.1, y, o), w.at(t + 1.1, y, o), w.at(t + 1.1, y, 0), w.at(t - 1.1, y, 0), DECK); for (const d of [-1.1, 1.1]) s.quad(w.at(t + d, y - 0.4, 0), w.at(t + d, y - 0.4, o), w.at(t + d, y, o), w.at(t + d, y, 0), SKIRT, true); }
}
/** One home's front in a wall: a bay with a tall window, the door beside it with a light above; `m` mirrors them. */
function home(s, w, t0, t1, y, k, m, tall) {
  const d = t1 - t0, at = (q) => (m ? t1 - q * d : t0 + q * d), span = (a, b, y0, y1, c, o) => w.face(Math.min(at(a), at(b)), Math.max(at(a), at(b)), y0, y1, c, o);
  const B = 0.24, top = y + (tall ? 3.3 : 2.6), head = y + (tall ? 2.95 : 2.3), a = Math.min(at(0.06), at(0.54)), b = Math.max(at(0.06), at(0.54));
  if (tall) { w.face(a, b, y, top, k.wall, B); for (const [p, q, r] of [[a, 0, B], [b, B, 0]]) s.quad(w.at(p, y, q), w.at(p, y, r), w.at(p, top, r), w.at(p, top, q), k.wall); s.quad(w.at(a, top, B), w.at(b, top, B), w.at(b, top, 0), w.at(a, top, 0), k.wall); }
  const o = tall ? B : 0;
  span(0.12, 0.48, y + 0.28, head, k.frame, o + 0.03); span(0.14, 0.46, y + 0.36, head - 0.08, PANE, o + 0.05);
  if (tall) span(0.14, 0.46, y + 2.1, y + 2.18, k.frame, o + 0.07); else span(0.29, 0.31, y + 0.36, head - 0.08, k.frame, o + 0.07);
  span(0.62, 0.88, y, head, k.frame, 0.03); span(0.645, 0.855, y + 0.06, y + 2.1, tall ? k.door : PANE, 0.05); if (tall) { span(0.645, 0.855, y + 2.2, head - 0.07, PANE, 0.05); span(0.69, 0.81, y + 1.05, y + 1.95, PANE, 0.07); }
}

/**
 * One house. The map's outline is the edge of its decks. `front`: which way a long side looks; `floors`; `g`: depth of the galleries at
 * the front, right, back and left; `e`: more deck outside them on the ground only; `stairs`: [side, from the wall, where along it if not in the middle: then every flight climbs the same way]; `roof`: hip, ridge, saw or flat.
 */
function house(s, ring, Z, { front, floors: F, look, g = [1.7, 0, 1.7, 0], e = [0, 0, 0, 0], roof = 'ridge', stairs = [], posts = true, slats = false, pitch: P = FULL, lift = false }) {
  const k = LOOKS[look], tall = P > 3.2;
  let i = 0, best = -Infinity;
  ring.forEach((a, j) => { const b = ring[(j + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = ((b[1] - a[1]) * front[0] - (b[0] - a[0]) * front[1]) / l; if (q > best) { best = q; i = j; } });
  const n = ring.length, a = ring[i], b = ring[(i + 1) % n], c = ring[(i + 2) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), W = Math.hypot(c[0] - b[0], c[1] - b[1]);
  s.at(...a, Math.atan2(b[1] - a[1], b[0] - a[0]));
  const G = [e[3], L - e[1], e[0], W - e[2]], X = [G[0] + g[3], G[1] - g[1], G[2] + g[0], G[3] - g[2]], B = Z + STEP_UP, H = B + F * P;
  const wall = sides(s, rect(...X)), edge = sides(s, rect(...G)), rim = sides(s, rect(0, L, 0, W)), len = X[1] - X[0], N = Math.max(2, Math.round(len / (tall ? 4 : 3.6)));
  collar(s, rect(0, L, 0, W), rect(...X), Z - 1, B, SKIRT, DECK);
  // Walls; a saw roof takes the top down to its valleys
  const top = roof === 'saw' ? H - 0.8 : roof === 'ridge' ? H - 0.9 : H;
  wall.forEach((w, j) => w.face(0, w.l, B, top, j % 2 ? k.end : k.wall));
  for (let f = 0; f < F; f++) {
    const y = B + f * P;
    if (f) { // gallery floor right through the house, out of sight where there is no gallery
      const [u0, u1, v0, v1] = [G[0] + (g[3] ? 0 : 0.05), G[1] - (g[1] ? 0 : 0.05), G[2] + (g[0] ? 0 : 0.05), G[3] - (g[2] ? 0 : 0.05)];
      collar(s, rect(u0, u1, v0, v1), rect(...X), y - 0.28, y, k.edge, DECK, k.soffit ?? SOFFIT);
    }
    const line = f ? edge : rim, has = (j) => (f ? g[j] : g[j] + e[j]) > 0;
    line.forEach((w, j) => {
      if (!has(j)) return;
      if (f) rail(s, w, 0, w.l, y, k.rail);
      else { const gaps = [w.l * (j % 2 ? 0.5 : 0.27), ...(j % 2 || w.l < 24 ? [] : [w.l * 0.77])]; let t = 0; if (j % 2) gaps.length = 0; for (const q of gaps) { rail(s, w, t, q - 1.1, y, k.rail); steps(s, w, q, -0.02); t = q + 1.1; } rail(s, w, t, w.l, y, k.rail); }
      const d = (f ? g[j] : g[j] + e[j]); // ends of a gallery that does not turn the corner
      if (!has((j + 3) % 4)) rail(s, line[(j + 3) % 4], line[(j + 3) % 4].l - d, line[(j + 3) % 4].l, y, k.rail);
      if (!has((j + 1) % 4)) rail(s, line[(j + 1) % 4], 0, d, y, k.rail);
    });
    for (const j of [0, 2]) for (let q = 0; q < N; q++) {
      const t0 = (q * len) / N, t1 = ((q + 1) * len) / N, h = y + P - 0.29, m = (t0 + t1) / 2;
      home(s, wall[j], t0, t1, y, k, q % 2 === 1, tall);
      if (g[j] && f < F - 1) s.quad(wall[j].at(m - 0.14, h, 0.75), wall[j].at(m + 0.14, h, 0.75), wall[j].at(m + 0.14, h, 1.03), wall[j].at(m - 0.14, h, 1.03), CEILING); // lamp in the ceiling
    }
    if (look === 'newcastle' && f % 2 === 0) for (const j of [1, 3]) if (!g[j]) { const w = wall[j]; w.face(w.l * 0.2, w.l * 0.2 + 1.3, y + 0.9, y + 2.9, k.frame, 0.03); w.face(w.l * 0.2 + 0.08, w.l * 0.2 + 1.22, y + 0.98, y + 2.82, PANE, 0.05); }
  }
  // Posts along the galleries; the top gallery lies open, unless the roof reaches over it
  const over = roof === 'ridge' || roof === 'flat', up = over ? H - 0.75 : B + (F - 1) * P - 0.2;
  if (posts) edge.forEach((w, j) => { if (!g[j]) return; const m = j % 2 ? 3 : N; for (let q = j % 2 ? 1 : 0; q <= (j % 2 ? m - 1 : m); q++) { const t = Math.min(w.l - 0.17, Math.max(0.17, j % 2 ? (q * w.l) / m : 0.17 + (q * (w.l - 0.34)) / m)); s.beam(w.at(t, B, -0.17), w.at(t, up, -0.17), 0.13, 0.13, k.post, 4); } });
  else for (let f = 1; f < F; f++) for (const j of [0, 2]) for (let q = 0; q <= N; q++) { const y = B + f * P - 0.28, t = Math.min(len - 0.1, Math.max(0.1, (q * len) / N)); s.beam(wall[j].at(t, y - 0.12, 0), wall[j].at(t, y - 0.12, g[j] - 0.2), 0.12, 0.09, k.wall, 4); }
  // Stairs, one flight between two floors, turning back and forth
  for (const [j, out, part] of stairs) {
    const w = wall[j], r = Math.min(w.l - 2.4, P * 1.45), m = w.l * (part ?? 0.5);
    for (let f = 0; f < F - 1; f++) {
      const y = B + f * P, d = !part && f % 2 ? -1 : 1;
      flight(s, w, m - (d * r) / 2, m + (d * r) / 2, y, y + P - (e[j] ? 0 : 0.02), out, k.rail); if (e[j]) { s.quad(w.at(m + (d * r) / 2 - 0.6, y + P, out + 0.5), w.at(m + (d * r) / 2 + 0.9, y + P, out + 0.5), w.at(m + (d * r) / 2 + 0.9, y + P, 0), w.at(m + (d * r) / 2 - 0.6, y + P, 0), DECK, true); }
    }
  }
  roofs(s, roof, k, X, slats ? [G[0], G[1], X[2], X[3]] : G, H, top, wall, N);
  if (slats) canopy(s, k, wall, edge, H - 0.75, len, N, g);
  if (lift) { const m = (X[2] + X[3]) / 2; s.box(X[1] - 0.05, X[1] + 2.4, m - 1.3, m + 1.3, Z - 1, H + 1.1, LOOKS.amerika.end, FELT); }
  for (const j of [0, 2]) if (g[j]) { const w = wall[j]; for (const q of len > 24 ? [0.25, 0.75] : [0.5]) { const [u, v] = w.at(w.l * q, 0, 0.9), [u1, v1] = w.at(w.l * q, 0, 1.9); s.lamp(u, v, B + 3 - (tall ? 0 : 0.5), u1 - u, v1 - v); } }
  return ring;
}

/** Sheet roofs with a dark edge and wood underneath. X: walls, G: edge of the galleries. */
function roofs(s, kind, k, X, G, H, low, wall, N) {
  const plate = (a, b, c, d) => { const T = 0.2, up = (p) => [p[0], p[1], p[2] + T], q = [a, b, c, d]; s.quad(up(a), up(b), up(c), up(d), k.roof); s.quad(d, c, b, a, SOFFIT); q.forEach((p, i) => s.quad(p, q[(i + 1) % 4], up(q[(i + 1) % 4]), up(p), k.edge)); };
  const [x0, x1, y0, y1] = X;
  if (kind === 'hip') {
    const o = 1.05, r = rect(x0 - o, x1 + o, y0 - o, y1 + o), d = Math.min(x1 - x0, y1 - y0) / 2, long = x1 - x0 > y1 - y0, m = long ? (y0 + y1) / 2 : (x0 + x1) / 2, R = H + 1.15;
    collar(s, r, rect(...X), H, H + 0.2, k.edge, null, SOFFIT);
    const A = long ? [x0 + d, m, R] : [m, y0 + d, R], B = long ? [x1 - d, m, R] : [m, y1 - d, R], p = r.map((q) => [...q, H + 0.2]);
    if (long) { s.quad(p[0], p[1], B, A, k.roof); s.tri(p[1], p[2], B, k.roof); s.quad(p[2], p[3], A, B, k.roof); s.tri(p[3], p[0], A, k.roof); } else { s.tri(p[0], p[1], A, k.roof); s.quad(p[1], p[2], B, A, k.roof); s.tri(p[2], p[3], B, k.roof); s.quad(p[3], p[0], A, B, k.roof); }
    for (const q of [0.35, 0.62]) { const u = x0 + (x1 - x0) * q, v = y0 + (y1 - y0) * 0.45; s.box(u - 0.35, u + 0.35, v - 0.35, v + 0.35, H + 0.4, H + 1.9, k.edge, FELT); }
  } else if (kind === 'ridge') { // lopsided gable: ridge near the front, eaves over both galleries
    const vr = y0 + (y1 - y0) * 0.22, R = H + 0.5, a = G[2] - 0.35, b = G[3] + 0.35, f = H - 0.75, o = 0.3, at = (v) => (v < vr ? f + ((R - f) * (v - a)) / (vr - a) : R - ((R - f) * (v - vr)) / (b - vr));
    plate([x0 - o, a, f], [x1 + o, a, f], [x1 + o, vr, R], [x0 - o, vr, R]); plate([x0 - o, vr, R], [x1 + o, vr, R], [x1 + o, b, f], [x0 - o, b, f]);
    s.poly([[x1, y0, low], [x1, y1, low], [x1, y1, at(y1)], [x1, vr, R], [x1, y0, at(y0)]], k.end); s.poly([[x0, y1, low], [x0, y0, low], [x0, y0, at(y0)], [x0, vr, R], [x0, y1, at(y1)]], k.end);
    wall[0].face(0, wall[0].l, low, at(y0), k.wall); wall[2].face(0, wall[2].l, low, at(y1), k.wall);
  } else if (kind === 'flat') { // one low slope over the galleries too
    const o = 0.2, r = rect(x0 - o, x1 + o, G[2] - 0.2, G[3] + 0.2);
    collar(s, r, rect(...X), H - 0.5, H - 0.22, k.edge, null, k.soffit ?? SOFFIT); s.cap(r, H - 0.22, k.roof); s.box(x0 + 2, x1 - 2, y0 + 2, y1 - 2, H - 0.3, H - 0.05, k.roof, k.roof);
  } else { // a row of lopsided gables, two homes under each
    const M = Math.round(N / 2), w = (x1 - x0) / M, a = y0 - 0.5, b = y1 + 0.5, R = H + 0.75;
    for (let i = 0; i < M; i++) {
      const u0 = x0 + i * w, u1 = u0 + w, m = u0 + w * 0.62;
      plate([u0, a, low], [m, a, R], [m, b, R], [u0, b, low]); plate([m, a, R], [u1, a, low], [u1, b, low], [m, b, R]);
      s.tri([u0, y0, low], [u1, y0, low], [m, y0, R], k.wall); s.tri([u1, y1, low], [u0, y1, low], [m, y1, R], k.wall);
      s.beam([u0 + (i ? 0 : 0.1), y0 - 0.1, low - 3], [u0 + (i ? 0 : 0.1), y0 - 0.1, low], 0.07, 0.07, k.edge, 4);
      s.box(m - 0.25, m + 0.25, y0 + 4, y0 + 4.5, R - 0.6, R + 0.9, k.edge, FELT);
    }
  }
}

/** Open roof of slats over the upper galleries, on beams from the wall to the posts. */
function canopy(s, k, wall, edge, y, len, N, g) {
  for (const j of [0, 2]) {
    const w = wall[j], O = g[j] + 0.35;
    // Bars run along the house: the piece is drawn across it
    for (let q = 0; q < N; q++) { const a = (q * len) / N, b = ((q + 1) * len) / N; s.bars(w.at(a, y, 0.25), w.at(a, y + 0.05, O), w.at(b, y + 0.05, O), w.at(b, y, 0.25), k.rail); }
    for (let q = 0; q <= N; q++) { const t = Math.min(len - 0.1, Math.max(0.1, (q * len) / N)); s.beam(w.at(t, y - 0.1, 0), w.at(t, y - 0.1, O), 0.07, 0.07, k.post, 4); }
    s.beam(w.at(0, y, O), w.at(len, y, O), 0.09, 0.09, k.rail, 4); s.beam(w.at(0, y - 0.18, g[j] - 0.17), w.at(len, y - 0.18, g[j] - 0.17), 0.09, 0.09, k.post, 4);
  }
}

/** Picnic table of the yards: [e, n, turn]. */
function table(s, e, n, turn, z) {
  s.at(e, n, turn);
  s.box(-1.1, 1.1, -0.38, 0.38, z + 0.7, z + 0.76, DECK);
  for (const d of [-1, 1]) { s.box(-1.1, 1.1, d * 0.75 - 0.14, d * 0.75 + 0.14, z + 0.42, z + 0.47, DECK); for (const u of [-0.8, 0.8]) { s.beam([u, d * 0.62, z - 0.1], [u, d * 0.2, z + 0.7], 0.05, 0.05, SKIRT, 4); } }
  for (const u of [-0.8, 0.8]) s.beam([u, -0.86, z + 0.38], [u, 0.86, z + 0.38], 0.05, 0.05, SKIRT, 4);
  const c = Math.cos(turn), d = Math.sin(turn); return rect(-1.1, 1.1, -0.85, 0.85).map(([u, v]) => [e + u * c - v * d, n + u * d + v * c]);
}

/** Small one-storey shed: tarred boards or bare pine under a flat or sheet roof. */
function shed(s, ring, Z, { h = 3, wall = TARRED, top = FELT }) {
  s.at(0, 0, 0);
  s.prism(ring, Z - 1, Z + h, wall, top); s.prism(s.offset(ring, 0.3), Z + h, Z + h + 0.18, DARK, top, SOFFIT);
  return ring;
}

const inside = ([e, n], r) => r.reduce((c, [x, y], i) => { const [p, q] = r[(i + r.length - 1) % r.length]; return (y > n) !== (q > n) && e < ((p - x) * (n - y)) / (q - y) + x ? !c : c; }, false);
/** A block is one model, so that it is drawn in one go: `list` is [e, n, house or shed]. */
const block = (name, list, tables = []) => ({
  name, e: list[0][0], n: list[0][1], extra: list.slice(1).map(([e, n]) => [e, n]),
  build(s, first, ground, extra) {
    paint(s);
    const rings = [first, ...extra.map((x) => x.ring)].filter(Boolean);
    const solid = tables.map(([e, n, turn]) => table(s, e, n, turn, ground(e, n)));
    return solid.concat(list.map(([e, n, o]) => { const r = rings.find((q) => inside([e, n], q)); return r && (o.floors ? house : shed)(s, r, Math.min(...r.map(([x, y]) => ground(x, y))), o); }).filter(Boolean));
  },
});

const E = [1, -0.3], Wt = [-1, 0.3], So = [-0.3, -1], ALL = [1.75, 1.75, 1.75, 1.75], HUT = { h: 3 }, KIOSK = { h: 3.2, wall: PINE, top: SHEET };
const danske = { front: E, floors: 2, look: 'danske', e: [0, 1.3, 0, 0], stairs: [[1, 0.65]] }, turquoise = { floors: 2, look: 'caribbean', g: [1.6, 0, 1.6, 0], slats: true };
const amerika = { look: 'amerika', pitch: PLAIN, g: [1.4, 1.2, 1.4, 1.2], roof: 'hip', posts: false };
export const KVILLEPIREN = [
  block('Kvillepiren, brown and red', [
    [-729, 797, { front: So, floors: 6, look: 'ostindiaRed', g: ALL, roof: 'hip', stairs: [[1, 0.6]] }],
    [-736, 845, { front: So, floors: 6, look: 'ostindia', g: ALL, roof: 'hip', stairs: [[3, 0.6]] }],
    [-716, 828, { front: E, floors: 4, look: 'ostindia', g: ALL, roof: 'saw', stairs: [[3, 0.6]] }],
  ]),
  block('Kvillepiren, white', [
    [-726, 870, { front: So, floors: 4, look: 'newcastle', roof: 'flat', g: [1.6, 0, 1.6, 1.6], stairs: [[3, 0.6]] }],
    [-738, 906, { front: E, floors: 3, look: 'newcastle', roof: 'flat', e: [1.1, 0, 0, 0], stairs: [[0, 2.2]] }],
    [-731, 938, { front: [0, 1], floors: 3, look: 'newcastle', roof: 'flat', e: [1.1, 0, 0, 0], stairs: [[0, 2.2, 0.26], [0, 2.2, 0.72]] }],
    [-711, 892, { front: E, floors: 2, look: 'newcastle', roof: 'flat' }], [-700, 927, { front: E, floors: 2, look: 'newcastle', roof: 'flat', e: [1.1, 0, 0, 0], stairs: [[0, 2.2]] }],
  ]),
  block('Kvillepiren, honey and olive', [
    [-770, 876, { front: Wt, floors: 6, look: 'skagen', g: ALL, roof: 'hip', stairs: [[1, 0.6]] }], [-773, 853, { front: Wt, floors: 5, look: 'skagen', g: ALL, roof: 'hip', stairs: [[3, 0.6]] }],
    [-774, 897, { front: Wt, floors: 4, look: 'skagen', g: ALL, roof: 'hip', stairs: [[1, 0.6]] }],
    [-781, 832, { front: Wt, floors: 2, look: 'skagen', e: [0, 1.3, 0, 0], stairs: [[1, 0.65]] }], [-777, 812, { front: Wt, floors: 2, look: 'skagen', e: [0, 1.3, 0, 0], stairs: [[1, 0.65]] }],
    [-793, 860, HUT], [-800, 839, HUT],
  ], [[-801.5, 846.8, -0.3], [-798.3, 845.7, -0.3], [-803, 850, 1.27], [-796, 871, 1.27]]),
  block('Kvillepiren, plain wood', [
    [-814, 868, danske], [-779, 792, { ...danske, front: [0, 1] }], [-803, 797, { ...danske, front: [0, 1] }], [-827, 806, danske], [-823, 825, danske], [-821, 845, danske], [-803, 884, danske], [-795, 902, danske],
  ]),
  block('Kvillepiren, turquoise', [
    [-771, 935, { ...turquoise, front: Wt }], [-794, 939, { ...turquoise, front: E }], [-779, 983, { ...turquoise, front: E }], [-769, 965, HUT],
  ], [[-784, 938, 1.4], [-783.3, 941.5, 1.4], [-782.6, 945, 1.4], [-785, 928, 1.4]]),
  block('Kvillepiren, orange', [
    [-795, 755, { ...amerika, front: E, floors: 7, lift: true }], [-845, 748, { ...amerika, front: E, floors: 5, lift: true }], [-826, 731, { ...amerika, front: So, floors: 4 }], [-830, 775, { ...amerika, front: So, floors: 6, lift: true }],
  ]),
  block('Kvillepiren, small houses', [[-772, 1064, { h: 3.2, wall: PINE }], [-773, 1024, HUT], [-739, 973, KIOSK], [-723, 995, HUT], [-694, 965, KIOSK], [-757, 736, HUT], [-770, 720, HUT], [-807, 773, HUT]]),
];
