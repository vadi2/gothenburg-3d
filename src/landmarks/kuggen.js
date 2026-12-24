// Kuggen, "the Cog", at Lindholmen (Wingårdhs, 2011), after its published plans, section and elevation and photos of every
// side. Five storeys of 34 to 42 bays, two more on each; every bay stands out at one end like the tooth of a cog. Seen from
// outside it has, from left to right, a sloping panel, a window that is wide at the ceiling and pointed at the floor, and an
// upright panel. Which bay has which colour, where the sunscreen stands and the steps' exact outline are guesses.
// Draws with the sculptor of landmarks-river.js, in world metres (east, north) with heights above the ground.

const glass = (hex, g = 1, lit = 0.35) => ({ hex, g, lit });
const TAU = Math.PI * 2;
const RED = ['#a3222c', '#8e1c2e', '#b22d2a', '#7a1a28', '#96263a'], WARM = ['#c8622c', '#c4705a'], PALE = ['#c08a92', '#b0606a'], DARK = ['#4f1f26', '#452833', '#56291f'], GREEN = ['#2f5746', '#6f9f45'];
const BLACK = '#1d1b1c', STEEL = '#33363a', SOFFIT = '#6b6e70', STEP = '#8a8a8c', RISER = '#4e4f53', FLOOR = '#7b7b7e', JOINT = '#6f706f', CONCRETE = '#a5a5a2', ROOF = '#7f8283';
const PANE = glass('#3a525e', 0.85, 0.5), HALL = glass('#4c626b', 0.9, 0.9), MIRROR = glass('#8b9aa2', 0.9, 0.7);
const LOW = 3.35, STOREY = 3.88, PARAPET = 2.25, COURSE = 0.55, DEEP = 0.85;
// The platform: corners from the plan, as east and north of the ground floor's middle.
const PLATFORM = [[-0.8, 23.7], [14, 17.9], [20.7, 1], [14.9, -15.2], [3.1, -22], [-14.7, -15], [-22.1, -4.1], [-15.7, 17.3]];

const chance = (a, b) => { const v = Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453); return v - Math.floor(v); };
const from = (set, q) => set[Math.min(set.length - 1, Math.floor(q * set.length))];
/** Counted roughly in the photos: about half reds, a fifth orange and salmon, the rest dark, pink and green. */
const colour = (a, b) => { const q = chance(a, b), k = chance(b + 3.7, a + 1.3); return from(q < 0.52 ? RED : q < 0.71 ? WARM : q < 0.8 ? PALE : q < 0.91 ? DARK : GREEN, k); };

export function kuggen(s, ring, ground) {
  if (!ring) return;
  s.finish([...RED, ...WARM, ...PALE, ...DARK, ...GREEN], 0.3); s.finish([STEEL], 0.45);
  const c = [0, 1].map((k) => { const v = ring.map((p) => p[k]); return (Math.min(...v) + Math.max(...v)) / 2; });
  const R = ring.reduce((t, p) => t + Math.hypot(p[0] - c[0], p[1] - c[1]), 0) / ring.length, TOPS = 42;
  // The square slopes: the floor lies half a metre above it on the high side, so there are steps all round.
  const off = [c[0], c[1] + (R * 8) / TOPS * 0.4], BASE = Math.max(...PLATFORM.map(([a, b]) => ground(off[0] + a, off[1] + b))) + 0.45, FOOT = Math.min(...PLATFORM.map(([a, b]) => ground(off[0] + a, off[1] + b)));
  // The storeys grow most to the south, so that the building shades itself.
  const storey = (i) => { const n = TOPS - 2 * (4 - i), r = (R * n) / TOPS; return { n, r, c: [c[0], c[1] + (R - r) * 0.4], y0: i ? BASE + LOW + (i - 1) * STOREY : BASE, y1: BASE + LOW + i * STOREY }; };
  const at = (f, a, d = 0) => [f.c[0] + Math.cos(a) * (f.r + d), f.c[1] + Math.sin(a) * (f.r + d)];
  const floors = [0, 1, 2, 3, 4].map(storey), top = floors[4], TOP = top.y1 + PARAPET, low = floors[0];
  s.at(0, 0, 0);

  // Steps all round; the top one is the floor in front of the doors.
  const platform = PLATFORM.map(([a, b]) => [low.c[0] + a, low.c[1] + b]), shrink = (k) => PLATFORM.map(([a, b]) => { const l = Math.hypot(a, b); return [low.c[0] + a * (1 - k / l), low.c[1] + b * (1 - k / l)]; }).reverse(); // counter-clockwise
  const rise = 0.15, count = Math.ceil((BASE - FOOT) / rise); // those the ground hides on the high side cost next to nothing
  for (let i = 0; i < count; i++) s.prism(shrink(i * 0.4), i ? BASE - (count - i) * rise - 0.02 : FOOT - 0.5, BASE - (count - 1 - i) * rise, RISER, i === count - 1 ? FLOOR : STEP);
  { // a low concrete wall along the ramp in the north-west
    const [a, b] = [platform[7], platform[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], P = (t, d) => [a[0] + u[0] * t + u[1] * d, a[1] + u[1] * t - u[0] * d];
    s.prism([P(0.3, -0.06), P(0.3, 0.4), P(10.5, 0.4), P(10.5, -0.06)].reverse(), -0.5, BASE + 0.75, CONCRETE, CONCRETE);
    for (const y of [BASE - 0.2, BASE + 0.28]) s.quad(P(10.5, -0.07).concat(y), P(0.3, -0.07).concat(y), P(0.3, -0.07).concat(y + 0.02), P(10.5, -0.07).concat(y + 0.02), JOINT, true); // boards of the formwork
  }

  floors.forEach((f, i) => {
    const w = TAU / f.n, turn = i * 0.37 * w, h = f.y1 - f.y0, wall = i === 4 ? TOP : f.y1, rows = Math.round((wall - f.y0) / COURSE), high = (wall - f.y0) / rows;
    for (let j = 0; j < f.n; j++) {
      const a = turn + j * w, L = at(f, a, -DEEP), Q = at(f, a + w, 0), N = at(f, a + w, -DEEP); // the face runs from L out to Q; N is where the next bay starts
      const len = Math.hypot(Q[0] - L[0], Q[1] - L[1]), n = [(Q[1] - L[1]) / len, -(Q[0] - L[0]) / len];
      const P = (u, y, d = 0) => [L[0] + (Q[0] - L[0]) * u + n[0] * d, L[1] + (Q[1] - L[1]) * u + n[1] * d, y];
      const face = (u0, u1, v0, v1, ya, yb, d, hex) => s.quad(P(u0, ya, d), P(u1, ya, d), P(v1, yb, d), P(v0, yb, d), hex);
      const slant = (y) => 0.05 + 0.6 * Math.max(0, Math.min(1, 1 - (y - f.y0) / h)); // right edge of the sloping panel
      const north = Math.abs(((a + w / 2 + TAU) % TAU) - TAU * 0.235), door = i === 0 && north < w * 1.1;
      face(-0.1, 1, -0.1, 1, f.y0, wall, -0.12, BLACK); // reaches in behind the tooth before it
      s.quad([...Q, f.y0], [...N, f.y0], [...N, wall], [...Q, wall], i ? from(DARK, chance(j, i + 9)) : BLACK); // the side of the tooth
      if (i) { // underside of the overhang
        const g = floors[i - 1], A = at(g, a, -DEEP - 0.4), B = at(g, a + w, -DEEP - 0.4);
        s.quad([...L, f.y0], [...A, f.y0], [...B, f.y0], [...Q, f.y0], BLACK, true); s.tri([...Q, f.y0], [...B, f.y0], [...N, f.y0], BLACK, true);
      }
      if (i) s.tri(P(0.655, f.y0 + 0.08, -0.08), P(0.655, f.y1 - 0.1, -0.08), P(0.07, f.y1 - 0.1, -0.08), PANE);
      else if (door) { for (const [p, q] of [[0.02, 0.32], [0.35, 0.65], [0.68, 0.98]]) { face(p, q, p, q, f.y0 + 0.06, f.y0 + 2.3, -0.08, HALL); face(p, q, p, q, f.y0 + 2.4, f.y1 - 0.12, -0.08, HALL); } } else face(0.05, 0.64, 0.05, 0.64, f.y0 + 0.08, f.y1 - 0.1, -0.08, HALL);
      if (door) continue;
      const upright = colour(j, i), slope = chance(j + 40, i) < 0.35 ? upright : colour(j + 70, i + 5);
      for (let k = 0; k < rows; k++) { // courses of glazed tile with an open joint between them
        const ya = f.y0 + k * high + 0.03, yb = f.y0 + (k + 1) * high, over = ya > f.y1 - 0.06;
        face(0.68, 1.01, 0.68, 1.01, ya, yb, 0.03, upright);
        if (!i) continue;
        if (over) face(0, 0.665, 0, 0.665, ya, yb, 0, slope); else face(0, slant(ya), 0, slant(yb), ya, yb, 0, slope);
      }
    }
  });
  // Roof behind the parapet, with the slanting top of the stairwell.
  s.prism(Array.from({ length: 48 }, (_, j) => at(top, (j / 48) * TAU, -DEEP - 0.02)), TOP - 1.3, TOP - 1.2, BLACK, ROOF);
  s.skin(Array.from({ length: 48 }, (_, j) => at(top, (-j / 48) * TAU, -DEEP - 0.14)), () => TOP - 1.2, Array.from({ length: 48 }, (_, j) => at(top, (-j / 48) * TAU, -DEEP - 0.14)), () => TOP, STEEL);
  s.prism(Array.from({ length: 16 }, (_, j) => at({ c: [top.c[0], top.c[1] + 8.5], r: 2.6 }, (j / 16) * TAU)), TOP - 1.2, TOP + 0.05, STEEL, ROOF);

  // Two rails round the top storey, and on them the screen that follows the sun: a mosaic of small tubes.
  const railY = [top.y0 + 0.15, TOP - 1.35], OUT = 1.05, seg = 60;
  for (const y of railY) for (let j = 0; j < seg; j++) { s.beam([...at(top, (j / seg) * TAU, OUT), y], [...at(top, ((j + 1) / seg) * TAU, OUT), y], 0.055, 0.055, STEEL, 4); if (j % 3 === 0) s.beam([...at(top, (j / seg) * TAU, OUT), y], [...at(top, (j / seg) * TAU, -0.5), y - 0.1], 0.04, 0.04, STEEL, 4); }
  { const a0 = TAU * 0.57, span = TAU * 0.24, cols = 44, rows = 17, y0 = top.y0 - 1.6, step = (TOP - 1.05 - y0) / rows, P = (t, y, d) => [...at(top, a0 + (span * t) / cols, OUT + 0.2 + d), y];
    for (let k = 0; k < rows; k++) for (let j = 0; j < cols; j++) { const q = chance(j + 11, k + 23), hex = q < 0.42 ? from(RED, chance(k, j)) : q < 0.84 ? from(DARK, chance(k, j)) : q < 0.92 ? from(GREEN, chance(k, j)) : from(PALE, chance(k, j)); s.quad(P(j, y0 + k * step, 0), P(j + 1, y0 + k * step, 0), P(j + 1, y0 + (k + 0.62) * step, 0.06), P(j, y0 + (k + 0.62) * step, 0.06), hex, true); }
    for (let j = 0; j <= cols; j += 4) s.beam(P(j, y0, -0.05), P(j, TOP - 1.05, -0.05), 0.04, 0.04, STEEL, 4); }

  // Closed footbridges at the second storey, clad in level strips of colour, black and mirror glass.
  const Y0 = floors[1].y0 - 0.05, Y1 = floors[1].y1 - 0.12;
  const bridge = (angle, start, to, w0, w1, seed) => {
    const f = floors[1], a = at(f, angle, start), l = Math.hypot(to[0] - a[0], to[1] - a[1]), u = [(to[0] - a[0]) / l, (to[1] - a[1]) / l];
    const P = (t, side, y, d = 0) => { const v = side * ((w0 + (w1 - w0) * (t / l)) / 2 + d); return [a[0] + u[0] * t + u[1] * v, a[1] + u[1] * t - u[0] * v, y]; };
    const cols = Math.round(l / 1.4), rows = 9, H = (Y1 - Y0) / rows, W = l / cols;
    for (const side of [1, -1]) {
      const wall = (t0, t1, ya, yb, d, hex) => { const q = [P(t0, side, ya, d), P(t1, side, ya, d), P(t1, side, yb, d), P(t0, side, yb, d)]; s.quad(...(side > 0 ? q : q.reverse()), hex); };
      wall(0, l, Y0 - 0.12, Y1 + 0.1, 0, BLACK);
      for (let j = 0; j < cols; j++) for (let k = 0; k < rows; k++) { const mirror = (j + k) % 2 === 0 && k > 0 && k < 8, q = chance(j + seed, k + 5); wall(j * W + 0.03, (j + 1) * W - 0.03, Y0 + k * H + 0.025, Y0 + (k + 1) * H - 0.025, 0.04, mirror ? MIRROR : q < 0.18 ? BLACK : colour(j + seed, k + 17)); }
    }
    s.quad(P(0, -1, Y1 + 0.1), P(0, 1, Y1 + 0.1), P(l, 1, Y1 + 0.1), P(l, -1, Y1 + 0.1), ROOF); s.quad(P(0, 1, Y0 - 0.12), P(0, -1, Y0 - 0.12), P(l, -1, Y0 - 0.12), P(l, 1, Y0 - 0.12), SOFFIT);
    return (t) => P(t, 0, 0).slice(0, 2);
  };
  const north = bridge(TAU * 0.172, -1.2, [-1640.6, -15.6], 2.7, 4.3, 3); bridge(TAU * 0.7314, -1.2, [-1668.5, -84.3], 2.4, 2.4, 60);
  // One concrete pillar carries the long one.
  const foot = north(22), pillar = Array.from({ length: 12 }, (_, j) => [foot[0] + Math.cos((j / 12) * TAU) * 0.6, foot[1] + Math.sin((j / 12) * TAU) * 0.6]);
  s.prism(pillar, ground(...foot) - 0.5, Y0 - 0.1, CONCRETE, CONCRETE);
  return [platform, pillar];
}
