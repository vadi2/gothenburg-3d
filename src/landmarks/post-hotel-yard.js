// The yard of the post hotel at Drottningtorget and what stands in it: the lower tower, the lid of glass, the ridges and lanterns over the
// halls below, and the open top floor of the tall tower with its pool. Seen from the air only: the old wings hide it from the street.
// Places and colours: the city's aerial photos of 2021 and 2025, put right for how far each height leans in them. Pool, deck, table side and
// openings: the architects' plan of the 13th floor and photographs. Interpreted: how high the glass lid and the lanterns stand, what the lower
// tower's western wall and the box in the corner are made of, and the furniture.
// Drawn with the sculptor of landmarks-river.js, like post-office.js, which calls it.

const WOOD = '#8a7362', DECK = '#7a5c47', COPPER = '#7fa895', IRON = '#23231f', PAVING = '#877c71', RIM = '#e9e7de', POOL = '#3fb9d0', FELT = '#7b8080', HOOD = '#34373a', REED = '#5d7440';
const LID = { hex: '#3a4f57', g: 0.45, lit: 0 }, PANE = { hex: '#4d6068', g: 1, lit: 0.6 }, DOOR = { hex: '#4f6572', g: 1, lit: 1.05 };
export const SHEET = '#4b3b33';

/** What the colours here are made of; to be said before anything is drawn in them. */
export function yardMaterials(s) {
  s.photo([PAVING], 'granite-slabs'); s.photo([WOOD, DECK], 'wood-panel');
  s.finish([POOL], 0.12); s.finish([RIM], 0.4); s.finish([SHEET], 0.6);
}

/** Everything on the floor of the yard, at the height `y`. `front`: puts the sculptor along the hotel's front, u to the south, v into the yard. */
export function hotelYard(s, y, ring, { front, clad, rows, brick, planks, tiles }) {
  s.at(0, 0, 0); s.cap(ring, y, PAVING);

  /** A long glazed roof: upright sides `foot` high and two slopes, of glass in green copper or (`shut`) of copper alone. */
  const ridge = (u0, u1, v0, v1, foot, rise, n, shut) => {
    const u = (u0 + u1) / 2, e = y + foot, t = e + rise;
    s.box(u0, u1, v0, v1, y, e, COPPER);
    s.tri([u0, v0, e], [u1, v0, e], [u, v0, t], COPPER); s.tri([u1, v1, e], [u0, v1, e], [u, v1, t], COPPER);
    for (const [a, d] of [[u0, 1], [u1, -1]]) {
      const P = (f, v, o) => [a + (u - a) * f - d * o * rise, v, e + rise * f + o * Math.abs(u - a)], tile = (p, k) => s.quad(...(d > 0 ? [p[1], p[0], p[3], p[2]] : p), k);
      tile([P(0, v0, 0), P(0, v1, 0), P(1, v1, 0), P(1, v0, 0)], COPPER);
      for (let i = 0; i < n; i++) {
        const w = (v1 - v0 - 0.5) / n, b = v0 + 0.25 + i * w + 0.14, c = b + w - 0.28;
        if (!shut) tile([P(0.16, b, 0.02), P(0.16, c, 0.02), P(0.86, c, 0.02), P(0.86, b, 0.02)], PANE);
        else s.quad(...(d > 0 ? [[a - 0.03, c, y + 0.3], [a - 0.03, b, y + 0.3], [a - 0.03, b, e - 0.15], [a - 0.03, c, e - 0.15]] : [[a + 0.03, b, y + 0.3], [a + 0.03, c, y + 0.3], [a + 0.03, c, e - 0.15], [a + 0.03, b, e - 0.15]]), PANE);
      }
    }
  };
  front();
  for (const u of [-22.7, -18.4, -14.2, -9.9, 4.6, 9, 13.3, 17.7, 22.1, 26.5]) ridge(u - 1.75, u + 1.75, 15.5, 24.7, 0.9, 1, 6);
  s.box(-7.6, 0.1, 16.6, 25.4, y - 0.5, y + 13.3, '#8b8d88', FELT); // the lift tower
  for (const [e, n, long] of [[498.9, 67.6, 6.6], [507.3, 68.8, 9], [515.8, 70, 11]]) { s.at(e, n, 0.11); ridge(-1.75, 1.75, -long / 2, long / 2, 1.2, 0.8, Math.round(long / 1.5), true); }

  // The lower tower, close against the tall one, with four hoods on its roof.
  const T = [[476.9, 110.1], [481.5, 94.9], [499.8, 100.5], [495.4, 115.1]], top = y + 15.3, mid = [479.2, 102.5], roof = y - 10.3;
  for (const [a, b, tones, step, seed] of [[T[1], T[2], planks, 3.4, 21], [T[3], T[0], tiles, 3.4, 22], [T[0], mid, tiles, 7, 23], [mid, T[1], planks, 7, 24]]) clad(a, b, 10.3, top - roof, tones, rows, step, seed);
  s.at(0, 0, 0); s.cap(T, top - 0.5, FELT); for (const [a, b] of [[T[1], T[0]], [T[2], T[1]], [T[0], T[3]]]) s.quad([...a, top - 0.5], [...b, top - 0.5], [...b, top], [...a, top], IRON); // no edge along the tall tower
  for (const [e, n] of [[486.5, 109], [489.9, 110], [487.9, 104.6], [491.1, 105.6]]) { s.beam([e, n, top - 0.5], [e, n, top + 0.9], 0.95, 0.95, HOOD, 14, true); s.beam([e, n, top + 0.9], [e, n, top + 1], 0.75, 0.75, FELT, 14, true); }

  // The lid of dark glass over the great hall, falling a little to the south, and four hatches between it and the tower.
  const G = [[494.2, 80.1], [517.2, 86.5], [514.2, 98.9], [492, 92.3]], S0 = y + 0.6, N0 = y + 1.3;
  s.skin(G, () => y, G, (i) => (i < 2 ? S0 : N0), IRON); s.poly(G.map((p, i) => [...p, i < 2 ? S0 : N0]), IRON);
  const at = (f, g) => { const [a, b, c, d] = G, m = (i) => (a[i] * (1 - f) + b[i] * f) * (1 - g) + (d[i] * (1 - f) + c[i] * f) * g; return [m(0), m(1), S0 + (N0 - S0) * g + 0.03]; };
  for (let i = 0; i < 22; i++) for (let j = 0; j < 3; j++) { const [f0, f1, g0, g1] = [(i + 0.07) / 22, (i + 0.93) / 22, (j + 0.03) / 3, (j + 0.97) / 3]; s.quad(at(f0, g0), at(f1, g0), at(f1, g1), at(f0, g1), LID); }
  for (const [e, n] of [[492.8, 94.9], [497, 96], [501, 97.1], [505.2, 98.3]]) { s.at(e, n, 0.25); s.box(-1.35, 1.35, -1.1, 1.1, y, y + 1.7, FELT); s.box(-1.1, 1.1, -0.85, 0.85, y + 1.7, y + 1.75, IRON); }

  // Benches along the lid, and two rows of low wooden decks west of it.
  s.along(G[0], G[1]); for (let i = 0; i < 7; i++) s.box(-10.6 + i * 3.1, -8.4 + i * 3.1, -1.7, -1, y, y + 0.45, DECK);
  s.at(488.4, 84.7, 0.27); for (const u of [-4.4, 0.9]) for (const v of [-5.6, -2.7, 0.2, 3.1]) s.box(u, u + 3, v, v + 2.4, y, y + 0.42, DECK);

  // The box in the south-western corner, nearly as high as the wings.
  s.at(0, 0, 0); s.prism([[481, 63], [493.3, 63], [492.3, 69.8], [481, 66.5]], y - 0.5, y + 11.6, brick, FELT);
}

/** The open deck on the tall tower: `y` its floor, `x` where the closed part begins (u from the middle of the south wall), `v1` its depth. */
export function poolDeck(s, y, u0, x, v1, top) {
  s.poly([[u0 + 0.35, 0.35, y], [x, 0.35, y], [x, v1 - 0.35, y], [u0 - 0.35, v1, y]], PAVING);
  s.quad([x, v1, y], [x, 0, y], [x, 0, top - 0.6], [x, v1, top - 0.6], SHEET); s.box(x, x + 0.3, 0.1, v1, top - 0.6, top, SHEET, IRON); // the wall of the closed part, with a way in
  s.quad([x - 0.04, 11.8, y], [x - 0.04, 9.9, y], [x - 0.04, 9.9, y + 2.4], [x - 0.04, 11.8, y + 2.4], DOOR);
  // The pool stands in a raised deck with slanting sides; a white rim, the water just below it.
  const [a, b, c, d] = [u0 + 3.4, x - 1, 3.4, 8.3], h = y + 0.95, ring = (o) => [[a - o, c - o], [b + Math.min(o, 1), c - o], [b + Math.min(o, 1), d + Math.min(o, 0.5)], [a - o, d + Math.min(o, 0.5)]];
  const flat = (r0, r1, y0, y1, k) => s.skin(ring(r0), () => y0, ring(r1), () => y1, k);
  flat(1.7, 1.2, y, h, WOOD); flat(1.2, 0.3, h, h, WOOD); flat(0.3, 0, h + 0.03, h + 0.03, RIM);
  s.cap(ring(0), h - 0.02, POOL);
  for (const u of [a + 1.2, a + 1.9]) { s.beam([u, c - 0.2, h], [u, c - 0.2, h + 0.8], 0.03, 0.03, RIM, 5); s.beam([u, c - 0.2, h + 0.8], [u, c + 0.4, h], 0.03, 0.03, RIM, 5); }
  // A glazed screen in a dark frame towards the tables.
  for (let u = a - 1.6; u < x - 0.1; u += 1.9) { s.box(u, u + 0.07, 9.4, 9.47, y, y + 2, IRON); }
  s.box(a - 1.6, x, 9.4, 9.47, y + 1.95, y + 2.02, IRON);
  for (const u of [u0 + 2.2, u0 + 4, x - 3.6, x - 2]) { s.box(u, u + 0.7, 0.6, 1.55, y, y + 0.35, RIM); }
  for (const u of [u0 + 1.4, u0 + 4.6, u0 + 7.8, u0 + 11]) for (const v of [11.2, 14]) {
    s.box(u, u + 0.9, v, v + 0.9, y + 0.68, y + 0.74, WOOD); s.box(u + 0.4, u + 0.5, v + 0.4, v + 0.5, y, y + 0.68, IRON);
    for (const o of [-0.75, 1.05]) { s.box(u + o, u + o + 0.6, v + 0.15, v + 0.75, y, y + 0.44, IRON); }
  }
  for (const [u, v] of [[u0 + 1, 1.2], [u0 + 1, 9.6], [x - 0.9, 15.2]]) { s.box(u - 0.35, u + 0.35, v - 0.35, v + 0.35, y, y + 0.6, IRON); for (let i = 0; i < 5; i++) s.pyramid(u + 0.28 * Math.cos(i * 2.4), v + 0.28 * Math.sin(i * 2.4), 0.14, y + 0.6, y + 1.7 + 0.2 * (i % 3), REED); }
}
