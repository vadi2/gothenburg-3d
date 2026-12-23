// Two buildings at Lindholmen that everyone in Gothenburg knows by their shape: Karlatornet and Kuggen.
// Both draw with the sculptor of landmarks-river.js, in world metres (east, north) with heights above the ground.

const glass = (hex, g = 1, lit = 0.35) => ({ hex, g, lit });
const TAU = Math.PI * 2, clamp = (t) => Math.min(1, Math.max(0, t));

/**
 * Karlatornet (SOM): 246 m and 74 floors. Four upright volumes with a step where they meet on each side; between floors
 * 38 and 58 each one slides round its corner, so the step changes sides and the tower seems to twist.
 * The depth of the step, the window grid, the exact colour and the crown are interpreted.
 */
export function karlatornet(s, ring) {
  if (!ring) return;
  const WALL = '#b9aa96', PALE = '#d3c7b5', SOFFIT = '#8f8476', ROOF = '#7d7a74', PANE = glass('#46565f', 0.9, 0.3), LOBBY = glass('#6b8590', 1, 0.95), CROWN = glass('#6b8590', 1, 0.6);
  const TOP = 246, FLOORS = 74, LOW = 9, H = (TOP - LOW) / (FLOORS - 2), HALF = 14, STEP = 3.2;
  const mid = [0, 1].map((k) => ring.reduce((t, p) => t + p[k], 0) / ring.length);
  const A = Math.atan2(ring[1][1] - ring[0][1], ring[1][0] - ring[0][0]), cos = Math.cos(A), sin = Math.sin(A);
  s.at(...mid, A);

  /** Outline at storey f: twelve corners, three per side. */
  const plan = (f, grow = 0) => {
    const t = clamp((f - 38) / 20), a = (t * t * (3 - 2 * t) * Math.PI) / 2;
    const x = HALF + grow + STEP * Math.cos(a), y = HALF + grow + STEP * Math.sin(a), out = [];
    for (let q = 0, c = 1, d = 0; q < 4; q++, [c, d] = [-d, c]) for (const [u, v] of [[y, 0], [x, 0], [x, y]]) out.push([u * c - v * d, u * d + v * c]);
    return out;
  };
  const yOf = (f) => LOW + (f - 2) * H;

  // Tall glazed ground floor under the first slab.
  const foot = plan(0);
  s.prism(foot, -3, 0.4, SOFFIT, SOFFIT);
  s.curtain(foot, 0.4, LOW - 0.6, { step: 2.4, rows: [4.2], glass: LOBBY, frame: PALE, depth: 0.3 });
  s.prism(plan(0, 0.25), LOW - 0.6, LOW, PALE, PALE, SOFFIT);

  // Walls: long strips while the outline is constant, one per storey through the twist.
  const cuts = [2, ...Array.from({ length: 21 }, (_, i) => 38 + i), FLOORS];
  for (let i = 1; i < cuts.length; i++) s.skin(plan(cuts[i - 1]), () => yOf(cuts[i - 1]), plan(cuts[i]), () => yOf(cuts[i]), WALL);
  for (let f = 2; f < FLOORS; f++) {
    const p = plan(f + 0.5), y = yOf(f), crown = f >= FLOORS - 5;
    s.windows(p, y + 0.55, y + H - (crown ? 0.1 : 0.35), crown ? CROWN : PANE, { step: 2.45, gap: crown ? 0.25 : 0.75, out: 0.13, inset: 0.35 });
  }
  // Crown: a pale rim round a sunken roof with the lift machinery.
  const rim = plan(FLOORS, 0.12), inner = plan(FLOORS, -0.6);
  s.skin(rim, () => TOP - 0.2, rim, () => TOP + 1.6, PALE);
  s.skin(rim, () => TOP + 1.6, inner, () => TOP + 1.6, PALE);
  s.skin(inner, () => TOP + 1.6, inner, () => TOP, WALL);
  s.cap(inner, TOP, ROOF);
  s.box(-6, 5, -5, 6, TOP, TOP + 3.2, WALL, ROOF);
  const LIGHT = glass('#c8281c', 0.05, 1.2);
  for (const [u, v] of [[-14, -14], [14, -14], [14, 14], [-14, 14]]) s.box(u - 0.25, u + 0.25, v - 0.25, v + 0.25, TOP + 1.6, TOP + 2.3, LIGHT);
  s.at(0, 0, 0);
  return [plan(0, 0.3).map(([u, v]) => [mid[0] + u * cos - v * sin, mid[1] + u * sin + v * cos])];
}

/**
 * Kuggen, "the Cog" (Wingårdhs, 2011): a round tower whose storeys each have two bays more than the one below, shifted
 * so that they overhang most to the south. Triangular windows sit between folded triangles of glazed terracotta in
 * reds, greens and black, and a sunscreen travels round the two top floors. Bay counts and the screen's place are interpreted.
 */
export function kuggen(s, ring, ground) {
  if (!ring) return;
  const REDS = ['#8e2a22', '#a23a2b', '#78211f', '#b0503a', '#611b1c'], DARKS = ['#4d5b34', '#6d7a3e', '#2a2422'];
  const PANE = glass('#34505e', 0.7, 0.5), FRAME = '#3a3d3e', SOFFIT = '#d8d0c4', ROOF = '#85898a', SCREEN = '#b9bfc0', PAVING = '#7b7770', DOOR = glass('#6b8590', 1, 0.95);
  s.finish([FRAME, SCREEN], 0.4);
  let c = [0, 1].map((k) => { const v = ring.map((p) => p[k]); return (Math.min(...v) + Math.max(...v)) / 2; });
  const R = ring.reduce((t, p) => t + Math.hypot(p[0] - c[0], p[1] - c[1]), 0) / ring.length;
  const FLOORS = 5, TOP = 16.5, H = TOP / FLOORS, BAYS = 32, W = TAU * R / BAYS;
  const floor = (i) => {
    const n = BAYS - 2 * (FLOORS - 1 - i), r = (n * W) / TAU;
    // The south edge steps out most; the north wall stays nearly upright.
    return { n, r, c: [c[0], c[1] + (R - r) * 0.75] };
  };
  const at = (f, a, d = 0) => [f.c[0] + Math.cos(a) * (f.r + d), f.c[1] + Math.sin(a) * (f.r + d)];
  // Corners fall behind the terracotta, so the windows lie flat on the wall.
  const circle = (f, d = 0) => Array.from({ length: f.n }, (_, j) => at(f, ((j + 0.5) / f.n) * TAU, d));
  s.at(0, 0, 0);
  s.prism(circle(floor(0), 0.1), -2, 0.25, FRAME, FRAME);
  // Paving under the overhang, following the ground.
  for (let j = 0, N = 48, f = floor(0), rim = { c, r: R + 0.4 }; j < N; j++) {
    const [a, b] = [j, j + 1].map((k) => (k / N) * TAU), P = (g, t) => { const [e, n] = at(g, t); return [e, n, ground(e, n) + 0.06]; };
    s.quad(P(f, a), P(rim, a), P(rim, b), P(f, b), PAVING);
  }
  for (let i = 0; i < FLOORS; i++) {
    const f = floor(i), y0 = i * H + 0.25, y1 = (i + 1) * H - 0.2;
    // Slab edge, with the soffit of the overhang under it.
    if (i) s.prism(circle(f, 0.12), i * H - 0.2, i * H + 0.25, REDS[2], REDS[2], SOFFIT);
    s.skin(circle(f), () => y0, circle(f), () => y1, FRAME);
    for (let j = 0; j < f.n; j++) {
      const a = (j / f.n) * TAU, w = TAU / f.n, m = a + w / 2, P = (t, y, d) => [...at(f, t, d), y];
      const pick = (k, set) => set[Math.floor(Math.abs(Math.sin(k * 12.9898 + i * 78.233) * 43758.5453) % 1 * set.length)];
      const first = Math.round(f.n * 0.36), door = i === 0 && (j === first || j === first + 1);
      if (door) {
        // Glazed doors in a shallow porch, proud of the windows on either side.
        const D = 0.4, e0 = a - w * 0.1 * (j === first), e1 = a + w * (1 + 0.1 * (j > first));
        s.quad(P(e0, y0, D), P(e1, y0, D), P(e1, y1, D), P(e0, y1, D), FRAME);
        for (const [p, q] of [[0.1, 0.48], [0.52, 0.9]]) s.quad(P(a + w * p, y0 + 0.1, D + 0.06), P(a + w * q, y0 + 0.1, D + 0.06), P(a + w * q, y1 - 0.15, D + 0.06), P(a + w * p, y1 - 0.15, D + 0.06), DOOR);
        if (j === first) s.quad(P(e0, y0, 0), P(e0, y0, D), P(e0, y1, D), P(e0, y1, 0), FRAME);
        else s.quad(P(e1, y0, D), P(e1, y0, 0), P(e1, y1, 0), P(e1, y1, D), FRAME);
        continue;
      }
      // Window: wide under the ceiling, where daylight reaches furthest in, and pointed at the floor.
      const pane = [P(m, y0 + 0.12, 0.07), P(a + w * 1.42, y1 - 0.08, 0.07), P(a + w * 0.58, y1 - 0.08, 0.07)];
      s.quad(P(m + w * 0.5 - 0.004, y0 + 0.05, 0.06), P(m + w * 0.5 + 0.004, y0 + 0.05, 0.06), pane[1], pane[2], PANE);
      // Terracotta: standing on the floor, folded outwards along the middle like the tooth of a cog.
      const tip = P(m, y1, 0.06), ridge = P(m, y0, 0.55), l = P(a, y0, 0.06), r = P(a + w, y0, 0.06);
      s.tri(l, ridge, tip, pick(j, REDS));
      s.tri(ridge, r, tip, (j * 7 + i * 3) % 5 < 2 ? pick(j + 50, DARKS) : pick(j + 90, REDS));
      s.tri(l, r, ridge, FRAME);
    }
  }
  const top = floor(FLOORS - 1);
  s.prism(circle(top, 0.25), TOP - 0.2, TOP + 0.7, REDS[2], ROOF, SOFFIT);
  s.prism(Array.from({ length: 16 }, (_, j) => at({ c: top.c, r: 6 }, (j / 16) * TAU)), TOP + 0.7, TOP + 2.6, ROOF, '#6f7475');
  // Sunscreen on rails outside the two top floors, parked in the south-west.
  const from = TAU * 0.6, span = TAU * 0.17, N = 18, P = (t, y, d) => [...at(top, from + span * t, d), y];
  for (let k = 0; k < 14; k++) {
    const y = TOP - 2 * H + 0.4 + k * 0.45;
    for (let j = 0; j < N; j++) s.quad(P(j / N, y, 1.15), P((j + 1) / N, y, 1.15), P((j + 1) / N, y + 0.2, 1.05), P(j / N, y + 0.2, 1.05), SCREEN, true);
  }
  for (let j = 0; j <= N; j += 3) s.beam(P(j / N, TOP - 2 * H + 0.2, 1), P(j / N, TOP + 0.5, 1), 0.06, 0.06, FRAME, 4);
  for (let j = 0; j <= N; j += 6) for (const y of [TOP - H, TOP + 0.4]) s.beam(P(j / N, y, 1), P(j / N, y, 0.1), 0.05, 0.05, FRAME, 4);
  return [circle(floor(0), 0.55)];
}
