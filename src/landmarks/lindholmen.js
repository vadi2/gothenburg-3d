// Karlatornet at Lindholmen. (Kuggen: kuggen.js.) Drawn with the sculptor of landmarks-river.js, in world metres (east, north) with heights above the ground.

const glass = (hex, g = 1, lit = 0.35) => ({ hex, g, lit });
const TAU = Math.PI * 2, clamp = (t) => Math.min(1, Math.max(0, t));

/**
 * Karlatornet (SOM, 2024): 246 m and 74 floors. After photographs: four square blocks with a deep slot of balconies
 * between them on each side. Between floors 38 and 58 every block turns a quarter round its own middle, a step per floor,
 * so that the sharp corners seem to wander across the tower. Full-height ribs of pale washed concrete, strips of glass between.
 * Interpreted: the number of bays, the depth of the slots and the ground floor.
 */
export function karlatornet(s, ring) {
  if (!ring) return;
  const WALL = '#c8c0b1', FRAME = '#33373a', ROOF = '#7d7a74', SLAB = '#a89f92', DEEP = glass('#2f3a41', 0.9, 0.35), PANE = glass('#4d6373', 1, 0.33), LOBBY = glass('#6b8590', 1, 1.05), CROWN = glass('#7f98a4', 1, 0), RAIL = glass('#8fa3ab', 0.8, 0);
  s.finish([WALL], 0.8); s.finish([FRAME], 0.45);
  const TOP = 246, FLOORS = 74, LOW = 9, H = (TOP - LOW) / (FLOORS - 2), HALF = 15.8, SLOT = 2.5, R = (HALF - SLOT) / 2, C = HALF - R, BACK = HALF - 4.8;
  const BAYS = 5, BAY = (2 * R) / BAYS, RIB = 1.5, DEPTH = 0.38, mid = [0, 1].map((k) => ring.reduce((t, p) => t + p[k], 0) / ring.length);
  const A = Math.atan2(ring[1][1] - ring[0][1], ring[1][0] - ring[0][0]), yOf = (f) => LOW + (f - 2) * H, roof = yOf(FLOORS - 2);

  /** Outline of a block turned by a, cut off at the slots: corners with the side they start (0-3, or -1 for a cut) and how far along it. */
  const outline = (a) => {
    const c = Math.cos(a), d = Math.sin(a), at = (x, y) => [C + x * c - y * d, C + x * d + y * c];
    let p = [[-R, -R], [R, -R], [R, R], [-R, R]].map(([x, y], i) => ({ p: at(x, y), side: i, t0: 0, t1: 2 * R }));
    for (const k of [0, 1]) {
      const out = [];
      p.forEach((v, i) => {
        const w = p[(i + 1) % p.length], g = v.p[k] - SLOT, h = w.p[k] - SLOT, e = 1e-6;
        if (g >= -e) out.push({ ...v });
        if ((g > e && h < -e) || (g < -e && h > e)) {
          const f = g / (g - h), q = [v.p[0] + (w.p[0] - v.p[0]) * f, v.p[1] + (w.p[1] - v.p[1]) * f], t = v.t0 + (v.t1 - v.t0) * f;
          if (g > 0) { out[out.length - 1].t1 = t; out.push({ p: q, side: -1, t0: 0, t1: 0 }); } else out.push({ ...v, p: q, t0: t });
        }
      });
      p = out;
    }
    return p;
  };
  /** Ribs and glass on a block from y0 to y1, with a window for every floor. */
  const block = (a, y0, y1, floors, pane, gap) => {
    const p = outline(a);
    p.forEach((v, i) => {
      const w = p[(i + 1) % p.length], l = Math.hypot(w.p[0] - v.p[0], w.p[1] - v.p[1]);
      if (l < 0.05) return;
      if (Math.max(v.p[0], w.p[0]) < BACK && Math.max(v.p[1], w.p[1]) < BACK) return; // inside the tower
      const du = [(w.p[0] - v.p[0]) / l, (w.p[1] - v.p[1]) / l], P = (t, d, y) => [v.p[0] + du[0] * (t - v.t0) - du[1] * d, v.p[1] + du[1] * (t - v.t0) + du[0] * d, y];
      const cut = v.side < 0 || (v.p[0] < SLOT + 0.01 && w.p[0] < SLOT + 0.01) || (v.p[1] < SLOT + 0.01 && w.p[1] < SLOT + 0.01);
      if (cut) { if (Math.max(v.p[0], v.p[1], w.p[0], w.p[1]) < BACK) return; const n = v.side < 0 ? 0 : v.t0; s.quad(P(n, 0, y0), P(n + l, 0, y0), P(n + l, 0, y1), P(n, 0, y1), WALL); return; }
      for (let b = 0; b <= BAYS; b++) {
        const r0 = Math.max(v.t0, b * BAY - RIB / 2), r1 = Math.min(v.t1, b * BAY + RIB / 2), g0 = Math.max(v.t0, r1), g1 = Math.min(v.t1, (b + 1) * BAY - RIB / 2), Y = y1 - gap;
        if (r1 - r0 > 0.02) {
          s.quad(P(r0, 0, y0), P(r1, 0, y0), P(r1, 0, Y), P(r0, 0, Y), WALL);
          if (r0 > v.t0 + 0.01) s.quad(P(r0, DEPTH, y0), P(r0, 0, y0), P(r0, 0, Y), P(r0, DEPTH, Y), WALL);
          if (r1 < v.t1 - 0.01) s.quad(P(r1, 0, y0), P(r1, DEPTH, y0), P(r1, DEPTH, Y), P(r1, 0, Y), WALL);
          if (gap || y0 === LOW) s.quad(P(r0, DEPTH, y0), P(r1, DEPTH, y0), P(r1, 0, y0), P(r0, 0, y0), SLAB);
          if (gap || y1 === TOP) s.quad(P(r0, 0, Y), P(r1, 0, Y), P(r1, DEPTH, Y), P(r0, DEPTH, Y), SLAB);
        }
        if (g1 - g0 < 0.02) continue;
        // One dark strip per bay; the panes stand just in front of it, so that floors and frames show between them.
        s.quad(P(g0, DEPTH, y0), P(g1, DEPTH, y0), P(g1, DEPTH, y1), P(g0, DEPTH, y1), FRAME);
        if (g1 - g0 > 0.3) for (let f = 0; f < floors; f++) {
          const h = (y1 - y0) / floors, y = y0 + f * h, d = DEPTH - 0.08;
          s.quad(P(g0, d, y + 0.14), P(g1, d, y + 0.14), P(g1, d, y + h - 0.3), P(g0, d, y + h - 0.3), pane);
        }
      }
      if (gap) s.quad(P(v.t0, DEPTH, y1 - gap), P(v.t1, DEPTH, y1 - gap), P(v.t1, DEPTH, y1), P(v.t0, DEPTH, y1), FRAME);
    });
    if (gap) { const q = p.map((v) => v.p); s.cap(q, y1 - 0.02, ROOF); s.cap(q, y0, SLAB, true); } // the steps between turned floors
  };

  const turn = (f) => { const t = clamp((f - 37.5) / 21); return ((t * 0.4 + t * t * (3 - 2 * t) * 0.6) * Math.PI) / 2; };
  for (let q = 0; q < 4; q++) {
    s.at(...mid, A + (q * Math.PI) / 2);
    const shaft = outline(0).map((v) => v.p), feet = [shaft[1], shaft[2], shaft[3]];
    s.prism(shaft, -3, 0.4, SLAB, SLAB);
    s.curtain(feet, 0.4, LOW, { step: BAY, rows: [4.2], glass: LOBBY, frame: WALL, depth: 0.3, filter: (a) => a !== feet[2] });
    s.cap(shaft, LOW, SLAB, true);
    for (const [m, n] of [[shaft[0], shaft[1]], [shaft[3], shaft[0]]]) s.quad([...m, 0], [...n, 0], [...n, LOW], [...m, LOW], WALL);
    block(0, LOW, yOf(38), 36, PANE, 0);
    for (let f = 38; f < 58; f++) block(turn(f + 0.5), yOf(f), yOf(f + 1), 1, PANE, 0.16);
    block(0, yOf(58), roof, FLOORS - 60, PANE, 0);
    // Crown: ribs and glass stand on round the sunken roof.
    block(0, roof, TOP, 1, CROWN, 0); s.cap(shaft, roof - 0.1, ROOF);
    const [a, b, c] = [[HALF - 0.6, SLOT], [HALF - 0.6, HALF - 0.6], [SLOT, HALF - 0.6]];
    for (const [m, n] of [[b, a], [c, b]]) s.quad([...m, roof - 0.1], [...n, roof - 0.1], [...n, TOP], [...m, TOP], SLAB);
    s.quad([...shaft[1], TOP], [...shaft[2], TOP], [...b, TOP], [...a, TOP], WALL); s.quad([...shaft[2], TOP], [...shaft[3], TOP], [...c, TOP], [...b, TOP], WALL);

    // The slot on this side, with a balcony on every floor up to the 62nd.
    s.at(...mid, A + (q * Math.PI) / 2 + Math.PI / 2);
    s.quad([-SLOT, -BACK, 0], [SLOT, -BACK, 0], [SLOT, -BACK, TOP - 3], [-SLOT, -BACK, TOP - 3], FRAME);
    for (let f = 0; f < FLOORS - 1; f++) {
      const y = f < 2 ? 0.4 + f * 4.2 : yOf(f);
      s.quad([-2.3, -BACK - 0.04, y + 0.3], [2.3, -BACK - 0.04, y + 0.3], [2.3, -BACK - 0.04, y + H - 0.3], [-2.3, -BACK - 0.04, y + H - 0.3], f < 2 ? LOBBY : DEEP);
      if (f < 2 || f > 62) continue;
      const v = -HALF + 1.3;
      s.quad([-SLOT, v, y - 0.15], [SLOT, v, y - 0.15], [SLOT, v, y + 0.15], [-SLOT, v, y + 0.15], WALL); s.quad([-SLOT, v, y + 0.15], [SLOT, v, y + 0.15], [SLOT, -BACK, y + 0.15], [-SLOT, -BACK, y + 0.15], SLAB); s.quad([-SLOT, -BACK, y - 0.15], [SLOT, -BACK, y - 0.15], [SLOT, v, y - 0.15], [-SLOT, v, y - 0.15], SLAB);
      s.quad([-SLOT, v + 0.03, y + 0.15], [SLOT, v + 0.03, y + 0.15], [SLOT, v + 0.03, y + 1.2], [-SLOT, v + 0.03, y + 1.2], RAIL, true);
    }
  }
  s.at(...mid, A);
  s.prism([[-BACK, -BACK], [BACK, -BACK], [BACK, BACK], [-BACK, BACK]], roof - 1, TOP - 3, FRAME, ROOF);
  s.box(-5, 5, -4, 5, TOP - 3, TOP - 0.6, SLAB, ROOF);
  const LIGHT = glass('#c8281c', 0.05, 1.2), E = HALF - 0.3;
  for (const [u, v] of [[-E, -E], [E, -E], [E, E], [-E, E]]) s.box(u - 0.2, u + 0.2, v - 0.2, v + 0.2, TOP, TOP + 0.6, LIGHT);
  s.at(0, 0, 0);
  const cos = Math.cos(A), sin = Math.sin(A), e = HALF + 0.1;
  return [[[-e, -e], [e, -e], [e, e], [-e, e]].map(([u, v]) => [mid[0] + u * cos - v * sin, mid[1] + u * sin + v * cos])];
}
