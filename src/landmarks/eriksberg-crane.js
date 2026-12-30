// The Eriksberg gantry crane (PHB, Cologne 1968-69) over the old dry dock, after photos: docs/reference/shipyard-cranes.md.
// Known: beam 120 m long and 8 m high, 107.85 m between the rails, 73 m clear below it, red since 2021. The rest is measured in the photos.
// Drawn with the sculptor of landmarks-river.js: u runs along the beam to the east, v across it to the north.

const RED = '#d04c3e', DEEP = '#a53a30', SEAM = '#bb4337', IRON = '#59617a', STEEL = '#5a5f61', PALE = '#e6e2da', YELLOW = '#c79a35', ORANGE = '#cf6a2c', WALKWAY = '#c9c6bf';
const GLASS = { hex: '#3c4c58', g: 1, lit: 0 };
const A = 0.1045, E = -3440.45, N = -1091.8, UNDER = 73, TOP = 81, HALF = 4.2, RAIL = 107.85 / 2, SILL = 4.6;

const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const mix = (a, b, t) => a + (b - a) * t;

// Block letters for the district's name, as bars [x0, y0, x1, y1, x2, y2, x3, y3] in a cell 1 high and 0.62 wide.
const W = 0.62, T = 0.2, bar = (a, b, c, d) => [a, b, c, b, c, d, a, d];
const STEM = bar(0, 0, T, 1), LOW = bar(T, 0, W, T), MID = bar(T, 0.4, W * 0.9, 0.6), HIGH = bar(T, 0.8, W, 1);
export const LETTERS = {
  E: [STEM, LOW, MID, HIGH], I: [STEM],
  R: [STEM, HIGH, MID, bar(W - T, 0.6, W, 0.8), [W - T, 0, W + 0.02, 0, W - 0.1, 0.4, W - T - 0.1, 0.4]],
  K: [STEM, [T, 0.36, T + 0.13, 0.62, W, 1, W - 0.24, 1], [W - 0.23, 0, W + 0.02, 0, T + 0.15, 0.66, T, 0.44]],
  S: [bar(0, 0, W, T), bar(W - T, T, W, 0.4), bar(0, 0.4, W, 0.6), bar(0, 0.6, T, 0.8), bar(0, 0.8, W, 1)],
  B: [STEM, LOW, MID, HIGH, bar(W - T, T, W, 0.4), bar(W - T, 0.6, W, 0.8)],
  G: [STEM, LOW, HIGH, bar(W - T, T, W, 0.52), bar(W * 0.5, 0.4, W - T, 0.52), bar(W - T, 0.7, W, 0.8)],
  // The rest spells the name on the terminal at Stenpiren.
  C: [STEM, LOW, HIGH], P: [STEM, HIGH, MID, bar(W - T, 0.6, W, 0.8)], U: [STEM, LOW, bar(W - T, T, W, 1)],
  T: [HIGH, bar(0, 0.8, T, 1), bar(W / 2 - T / 2, 0, W / 2 + T / 2, 0.8)], N: [STEM, bar(W - T, 0, W, 1), [T, 0.62, W - T, 0, W - T, 0.38, T, 1]],
  M: [bar(0, 0, 0.17, 1), bar(W - 0.17, 0, W, 1), [0.17, 0.66, W / 2, 0.3, W / 2, 0.62, 0.17, 1], [W / 2, 0.3, W - 0.17, 0.66, W - 0.17, 1, W / 2, 0.62]],
};

export function eriksbergCrane(s, ring, ground) {
  if (!ring) return;
  s.finish([RED, DEEP, SEAM, PALE, YELLOW, ORANGE], 0.55); s.finish([IRON], 0.6); s.finish([STEEL], 0.45, true);
  s.at(E, N, A);
  const world = ([u, v]) => [E + u * Math.cos(A) - v * Math.sin(A), N + u * Math.sin(A) + v * Math.cos(A)];
  const h = (u, v) => ground(...world([u, v]));
  const solids = [];

  // One deep box beam. Its west end runs into the stiff leg; in the east the top reaches out over the slender one.
  const low = rect(-57.4, 56.2, -HALF, HALF), high = rect(-56.6, 60, -HALF, HALF);
  s.loft([[low, UNDER], [high, TOP]], RED, DEEP); s.cap(low, UNDER, DEEP, true);
  s.cap(rect(-56.2, 59.6, -3.5, 3.5), TOP + 0.03, WALKWAY); // pale between red edges, seen from above
  for (const d of [-1, 1]) {
    const v = d * (HALF + 0.04), side = (u0, u1, y0, y1, k) => d < 0 ? s.quad([u0, v, y0], [u1, v, y0], [u1, v, y1], [u0, v, y1], k) : s.quad([u1, v, y0], [u0, v, y0], [u0, v, y1], [u1, v, y1], k);
    for (let u = -46; u < 56; u += 11.3) side(u, u + 0.16, UNDER + 1.4, TOP - 0.1, SEAM);
    side(-56.6, 57, UNDER + 3.9, UNDER + 4.02, SEAM);
    s.box(-49, 52, d > 0 ? HALF : -HALF - 0.5, d > 0 ? HALF + 0.5 : -HALF, UNDER + 0.75, UNDER + 1.15, DEEP); // the ledge the hook's trolley runs on
    s.railing([[-56.2, d * 4.05], [59.6, d * 4.05]], TOP, 1.1, DEEP, 3, true);
    // The name of the district, readable from both sides.
    const size = 4.3, WIDE = 1.5, name = 'ERIKSBERG', wide = (c) => (c === 'I' ? 0.42 : 0.8) * size * WIDE, all = [...name].reduce((n, c) => n + wide(c), 0);
    let x = -all / 2;
    for (const c of name) {
      for (const q of LETTERS[c]) s.quad(...[0, 1, 2, 3].map((i) => [-d * (x + q[i * 2] * size * WIDE), d * (HALF + 0.09), UNDER + 1.95 + q[i * 2 + 1] * size]), PALE);
      x += wide(c);
    }
  }
  for (const u of [-56.2, 59.6]) s.railing([[u, -4.05], [u, 4.05]], TOP, 1.1, DEEP, 2, true);

  // West: a stiff leg, a solid slab below the beam that forks into two branches. Broad along the beam at the top, narrow at the foot.
  const FORK = 66, t = (y) => (UNDER - y) / (UNDER - SILL);
  const outer = (y) => mix(HALF, 7.4, t(y)), inner = (y) => mix(0.35, 5, (FORK - y) / (FORK - SILL));
  const east = (y) => mix(-49.6, -RAIL + 1.35, t(y)), west = (y) => mix(-57.4, -RAIL - 1.35, t(y));
  const slab = (y) => rect(west(y), east(y), -outer(y), outer(y));
  s.loft([[slab(FORK), FORK], [slab(UNDER), UNDER]], RED, DEEP); s.cap(slab(FORK), FORK, DEEP, true);
  for (const d of [-1, 1]) {
    const branch = (y) => (d < 0 ? rect(west(y), east(y), -outer(y), -inner(y)) : rect(west(y), east(y), inner(y), outer(y)));
    s.loft([[branch(SILL), SILL], [branch(FORK), FORK]], RED, DEEP);
    for (let y = 14; y < FORK; y += 11) s.windows(branch(y), y, y + 0.14, SEAM, { step: 99, gap: 0, out: 0.05 });
  }
  // Stairs between the branches up to the driver's cab, as far as there is room for them.
  const U = (y) => east(y) - 1.1, CAB = 55;
  let y = SILL + 0.9, d = -1;
  while (y < CAB - 6) {
    const a = inner(y) - 0.7, b = inner(y + 4.2) - 0.7, up = y + 4.2, u = U(y), from = [u, d * a, y], to = [u, -d * b, up];
    for (const o of [-0.5, 0.5]) {
      s.beam([u + o, from[1], y], [u + o, to[1], up], 0.13, 0.13, IRON, 4);
      s.beam([u + o, from[1], y + 1.05], [u + o, to[1], up + 1.05], 0.04, 0.04, IRON, 4);
    }
    s.quad([u - 0.45, from[1], y], [u + 0.45, from[1], y], [u + 0.45, to[1], up], [u - 0.45, to[1], up], IRON, true);
    const v0 = Math.min(to[1], -d * inner(up)), v1 = Math.max(to[1], -d * inner(up));
    s.box(u - 0.9, u + 0.9, v0, v1, up - 0.12, up, IRON);
    s.railing([[u + 0.9, v0], [u + 0.9, v1]], up, 1.05, IRON, 2, true);
    y = up; d = -d;
  }
  for (const o of [-0.25, 0.25]) s.beam([U(y), o, y], [U(CAB), o, CAB], 0.06, 0.06, IRON, 4);
  s.box(U(SILL) - 1.1, U(SILL) + 1.1, -5, 5, SILL + 0.7, SILL + 0.9, IRON);
  const cab = rect(east(CAB) - 0.6, east(CAB) + 2, -1.7, 1.7);
  s.prism(cab, CAB, CAB + 3.2, IRON, STEEL, IRON);
  s.windows(cab, CAB + 0.8, CAB + 2.9, GLASS, { step: 1.2, gap: 0.12, out: 0.05 });
  // An open stair on the north side leads from the head of the leg round to its west face.
  const v = outer(68) + 0.75, flight = (a, b) => {
    for (const o of [-0.4, 0.4]) { s.beam([a[0], a[1] + o, a[2]], [b[0], b[1] + o, b[2]], 0.1, 0.1, STEEL, 4); s.beam([a[0], a[1] + o, a[2] + 1.05], [b[0], b[1] + o, b[2] + 1.05], 0.035, 0.035, STEEL, 4); }
    s.quad([a[0], a[1] - 0.4, a[2]], [b[0], b[1] - 0.4, b[2]], [b[0], b[1] + 0.4, b[2]], [a[0], a[1] + 0.4, a[2]], STEEL, true);
  };
  for (const [u0, u1, up] of [[-53, -51, 71.2], [-59, -56.6, 67]]) { const p = rect(u0, u1, outer(up) - 0.1, v + 0.5); s.prism(p, up - 0.12, up, STEEL, STEEL, STEEL); s.railing(p, up, 1.05, STEEL, 1.5); }
  flight([-53, v, 71.2], [-56.7, v, 67]);

  // East: two slender legs that meet in a hinge under the beam, tied together near the ground.
  const lean = (h0) => (UNDER - 1.9 - h0) / (UNDER - 1.9 - 2.4);
  for (const q of [-1, 1]) {
    const at = (h0) => { const c = q * mix(1.75, 10.6, lean(h0)), u = mix(1.75, 1.1, lean(h0)), w = mix(1.45, 1.2, lean(h0)); return rect(RAIL - u, RAIL + u, c - w, c + w); };
    s.loft([[at(2.4), 2.4], [at(UNDER - 1.9), UNDER - 1.9]], RED, DEEP); s.cap(at(2.4), 2.4, DEEP, true);
    for (let k = 14; k < 70; k += 11) s.windows(at(k), k, k + 0.14, SEAM, { step: 99, gap: 0, out: 0.05 });
    s.beam([RAIL - 1.5, q * 1.9, UNDER - 0.75], [RAIL + 1.5, q * 1.9, UNDER - 0.75], 0.5, 0.5, STEEL, 10, true);
    for (const o of [-1.1, 1.1]) s.box(RAIL + o - 0.2, RAIL + o + 0.2, q * 1.9 - 0.9, q * 1.9 + 0.9, UNDER - 1.9, UNDER, DEEP);
  }
  s.box(RAIL - 0.6, RAIL + 0.6, -9.6, 9.6, 4.9, 6.3, RED, DEEP);
  s.box(-RAIL - 1.5, -RAIL + 1.5, -11.5, 11.5, 2.4, SILL, RED, DEEP); // the west leg's heavy sill, longer than the leg is wide

  // Bogies, and the crane rails flush with the quay so a bike can cross them.
  for (const [foot, spread] of [[-RAIL, 9.4], [RAIL, 10.6]]) {
    for (const q of [-1, 1]) {
      for (const o of [-1.95, 1.95]) {
        const c = q * spread + o, g = h(foot, c);
        s.box(foot - 0.55, foot + 0.55, c - 1.65, c + 1.65, g + 0.6, g + 1.5, YELLOW);
        for (const w of [-0.95, 0.95]) s.beam([foot - 0.24, c + w, g + 0.5], [foot + 0.24, c + w, g + 0.5], 0.45, 0.45, STEEL, 12, true);
      }
      s.box(foot - 0.7, foot + 0.7, q * spread - 2.2, q * spread + 2.2, h(foot, q * spread) + 1.4, 2.5, YELLOW);
      solids.push(rect(foot - 1.1, foot + 1.1, q * spread - 3.6, q * spread + 3.6).map(world));
    }
    for (let k = -26; k < 26; k += 4) for (const w of [-0.3, 0.3]) {
      const a = h(foot, k) + 0.06, b = h(foot, k + 4) + 0.06;
      s.quad([foot + w - 0.12, k, a], [foot + w + 0.12, k, a], [foot + w + 0.12, k + 4, b], [foot + w - 0.12, k + 4, b], STEEL);
    }
  }

  // On the beam: a winch with its short jib. Below it: the hook's trolley with a yellow block and an orange lifting beam.
  const X = -34, H = 27;
  s.box(X - 4.5, X + 4.5, -3.4, 3.4, TOP + 0.3, TOP + 1.2, IRON);
  s.loft([[rect(X - 3, X + 3, -2.4, 2.4), TOP + 1.2], [rect(X - 2.2, X + 3, -2.4, 2.4), TOP + 3.5]], IRON, STEEL);
  for (const o of [-1, 1]) { s.beam([X + 1, o, TOP + 3.4], [X - 6.5, o * 0.4, TOP + 5.2], 0.18, 0.12, IRON, 4); s.beam([X + 2, o, TOP + 1.2], [X + 1, o, TOP + 4.6], 0.12, 0.12, IRON, 4); }
  for (const o of [-1, 1]) for (const u of [-1.7, 1.7]) s.box(H + u - 0.3, H + u + 0.3, o * (HALF + 0.65) - 0.3, o * (HALF + 0.65) + 0.3, UNDER - 1, UNDER + 3.2, IRON);
  s.box(H - 2.4, H + 2.4, -HALF - 1, HALF + 1, UNDER - 1.1, UNDER - 0.5, IRON);
  const house = rect(H - 2.7, H + 2.7, -2.6, 2.6);
  s.prism(house, UNDER - 3.8, UNDER - 1.1, IRON, STEEL, IRON);
  s.windows(house, UNDER - 2.7, UNDER - 1.6, GLASS, { step: 1.5, gap: 0.4 });
  for (const u of [-0.5, 0.5]) for (const o of [-0.4, 0.4]) s.rope([H + u, o, UNDER - 3.8], [H + u, o, 59.6]);
  s.box(H - 0.7, H + 0.7, -0.55, 0.55, 57.8, 59.6, YELLOW);
  for (const o of [-1, 1]) {
    s.beam([H, 0, 57.6], [H + o * 3.4, 0, 54.9], 0.3, 0.22, ORANGE, 6);
    s.box(H + o * 3.4 - 0.9, H + o * 3.4 + 0.9, -0.35, 0.35, 54, 54.9, ORANGE);
  }
  s.beam([H - 3.4, 0, 54.9], [H + 3.4, 0, 54.9], 0.22, 0.22, ORANGE, 6);
  for (const u of [-3.4, 0, 3.4]) s.beam([H + u, 0, 54.6], [H + u, 0, 53.2], 0.2, 0.1, STEEL, 6);
  return solids;
}
