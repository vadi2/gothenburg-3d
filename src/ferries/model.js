// The river ferry: double-ended, with a hall one walks or rides right through, from the open deck at one end to that at the other.
// Bow towards +z, waterline at y = 0, metres. `solid` below says where one can stand; it must fit what is drawn here.

export const DECK = 1.55;                 // m over the water: a hand's breadth under the pontoons
export const HALF_LENGTH = 15, SILL = 14.5; // m from the middle: end of the hull, and where the gangway begins
export const DOOR = 1.45;                 // half the width of the gates and the gangway
const HALL = 9, WALL = 3.3, DOORWAY = 1.9; // half the length of the hall, half its width, half the opening in its end walls
export const FLAP = { from: 0.72, drop: 0.17 }; // the last part of the gangway goes down to the pontoon, over its kerb
const HEAD = 2.55;                        // m from the deck to the ceiling
const BENCH = [3.1, 8.5];                 // from where to where along the hall, both ways
const RAIL = 0.3;                         // m the rail stands in from the edge
const HULL = [[8, 4], [12.5, 3.6], [15, 2.4]]; // [m from the middle, half the width]; straight between the first two of both ends
const WHITE = '#f2f4f5', STEEL = '#c3cace', YELLOW = '#e0b43c';
const LIT = 4;                            // tint of boatMaterial: a surface with lamps over it at night

/** Half the width of the hull at z. */
function half(z) {
  const e = Math.abs(z);
  let i = 1;
  if (e <= HULL[0][0]) return HULL[0][1];
  while (i < HULL.length - 1 && HULL[i][0] < e) i++;
  const [a, u] = HULL[i - 1], [b, v] = HULL[i];
  return u + ((v - u) * (e - a)) / (b - a);
}

/** Who is aboard: [x, z, way they look (0 = +z), pose of people-body.js]. */
export const PASSENGERS = [
  [2.72, 4.1, -Math.PI / 2, 5], [2.72, 6.4, -Math.PI / 2, 5], [-2.72, 7.6, Math.PI / 2, 5], [-2.72, -4.6, Math.PI / 2, 5], [-2.72, -5.3, Math.PI / 2, 5], [2.72, -7.2, -Math.PI / 2, 5],
  [2.75, 11.4, 1.3, 0], [-2.9, 10.2, -1.7, 1], [-2.8, -11.2, -1.4, 2], [-2.25, -11.6, 0.9, 2],
];
const STANDING = PASSENGERS.filter(([, , , pose]) => pose < 3);

/** Is there something in the way at x,z aboard? open: +1 or -1, the end whose gates are open; 0: none. */
export function solid(x, z, open = 0) {
  const a = Math.abs(x), e = Math.abs(z);
  if (e > SILL - 0.6 && (open * z <= 0 || a > DOOR)) return true;
  if (e > SILL - 0.6) return false;
  if (a > half(z) - RAIL) return true;
  if (e < HALL + 0.1 && (a > WALL - 0.1 || (e > HALL - 0.1 && a > DOORWAY))) return true;
  if (e > BENCH[0] && e < BENCH[1] && a > 2.1) return true;
  if (e < 2.5 && x < -1.9) return true; // stands for bikes
  return STANDING.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.3);
}
/** Is x,z over the hull? */
export const over = (x, z) => Math.abs(z) < HALF_LENGTH && Math.abs(x) < half(z);

export const HALL_ROOF = { under: HEAD, top: HEAD + 0.22 }; // m over the deck
export const UNDER_ROOF = [3.7, 10.8];     // m from the middle, to the sides and to the ends
export const underRoof = (x, z) => Math.abs(x) < UNDER_ROOF[0] && Math.abs(z) < UNDER_ROOF[1];

/** Hull, hall and all that does not move. k: the kit of boats.js. */
export function hull(k) {
  const D = DECK, top = D + HEAD;
  k.hull([[-15, 2.4, D + 0.02], [-12.5, 3.6, 1.62], [-8, 4, 1.6], [8, 4, 1.6], [12.5, 3.6, 1.62], [15, 2.4, D + 0.02]], { below: 0.8, flare: 0.85, band: WHITE, deck: D, deckHex: '#6f787d' });
  k.box(2 * WALL, 0.012, 2 * HALL, 0, D, 0, '#8b9698', LIT);
  for (const s of [-1, 1]) {
    k.box(0.05, 0.016, 28, s * 1.65, D, 0, YELLOW, LIT); // the way through
    k.box(0.12, 0.8, 2 * HALL, s * WALL, D, 0, WHITE, LIT); // sill, pillars, header
    k.box(0.12, 0.42, 2 * HALL, s * WALL, top - 0.42, 0, WHITE, LIT);
    for (let i = 0; i <= 8; i++) k.box(0.14, HEAD, 0.14, s * WALL, D, -HALL + (i * HALL) / 4, WHITE, LIT);
    k.box(0.03, 0.26, 2 * HALL + 0.1, s * (WALL + 0.07), D + 0.3, 0, '#ffffff', 1); // stripe in the livery colour
    k.box(0.05, 0.05, 2 * HALL - 0.5, s * (WALL - 0.12), D + 0.95, 0, STEEL, LIT); // something to lean on by the window
  }
  k.box(7.4, 0.22, 21.6, 0, top, 0, WHITE);
  k.box(7.38, 0.02, 21.58, 0, top - 0.02, 0, '#e4e7e6', LIT); // ceiling, out to the edge of the roof
  for (const x of [-1.3, 1.3]) for (let z = -7.5; z < 8; z += 2.5) k.box(0.16, 0.03, 1.2, x, top - 0.05, z, '#ffeccb', 5);
  for (const e of [-1, 1]) {
    k.box(2 * WALL, 0.36, 0.12, 0, top - 0.36, e * HALL, WHITE, LIT); // end wall, open in the middle
    for (const s of [-1, 1]) {
      const m = (WALL + DOORWAY) / 2, w = WALL - DOORWAY;
      k.box(w, 0.8, 0.12, s * m, D, e * HALL, WHITE, LIT);
      k.box(0.12, HEAD, 0.14, s * DOORWAY, D, e * HALL, STEEL, LIT);
      k.box(0.5, 0.5, 0.1, s * 2.6, D + 0.18, e * (HALL + 0.1), '#dd6a2c', LIT); // lifebuoy in its box
      k.box(0.5, 0.05, 0.3, s * 2.6, top - 0.05, e * 10.2, '#ffe2ae', 5); // deck lamps
      // Benches along the windows.
      const z = (BENCH[0] + BENCH[1]) / 2, l = BENCH[1] - BENCH[0];
      k.box(0.46, 0.06, l, s * 2.78, D + 0.42, e * z, '#a5714a', LIT);
      k.box(0.05, 0.4, l, s * 3.06, D + 0.52, e * z, '#a5714a', LIT);
      for (let q = BENCH[0] + 0.3; q < BENCH[1]; q += 1.6) k.box(0.4, 0.42, 0.06, s * 2.8, D, e * q, '#4b5358', LIT);
      // Rail round the open deck: posts, a handrail and two bars.
      const line = [[3.7, HALL + 0.1], [3.62, 10.2], [3.45, 11.4], [3.28, 12.5], [2.7, 13.7], [2.32, SILL], [1.55, SILL]];
      line.forEach(([x, q], i) => {
        k.pole(0.03, [s * x, D, e * q], [s * x, D + 1.1, e * q], WHITE);
        if (i) for (const [r, y] of [[0.032, 1.1], [0.014, 0.75], [0.014, 0.4]]) k.pole(r, [s * line[i - 1][0], D + y, e * line[i - 1][1]], [s * x, D + y, e * q], y > 1 ? '#a5714a' : WHITE);
      });
      k.box(0.2, 0.3, 0.2, s * 2.05, D, e * 14.1, '#2b2f33'); // bollards
      k.box(0.35, 0.8, 0.8, s * 4, 0.6, e * 5, '#23282c');    // fenders
    }
    k.box(4.6, 0.4, 0.2, 0, D - 0.62, e * 15.05, '#23282c');  // and one across each end
    k.box(1.2, 0.45, 2.4, 0, top + 0.22, e * 6, '#dd6a2c');   // life rafts
  }
  for (const z of [-1.9, -0.7, 0.5, 1.7]) { // stands for bikes
    for (const x of [-3.0, -2.2]) k.pole(0.025, [x, D, z], [x, D + 0.8, z], STEEL);
    k.pole(0.025, [-3.0, D + 0.8, z], [-2.2, D + 0.8, z], STEEL);
  }
  k.box(2.8, 0.7, 3.6, 0, top + 0.22, 0, WHITE); // wheelhouse
  k.box(2.7, 0.85, 3.5, 0, top + 0.92, 0, '#1c2a34');
  for (const s of [-1, 1]) for (const z of [-1.75, 0, 1.75]) k.box(0.1, 0.85, 0.1, s * 1.35, top + 0.92, z, WHITE);
  k.box(3.2, 0.18, 4.2, 0, top + 1.77, 0, '#ffffff', 1);
  k.pole(0.06, [0, top + 1.9, 0], [0, top + 4.2, 0], '#d5dadd');
  k.box(1.4, 0.1, 0.15, 0, top + 3.3, 0, '#d5dadd');
  k.box(0.28, 0.28, 0.28, 0, top + 4.15, 0, '#fff4dc', 3); // white all-round light: she runs both ways
  return k.done();
}

/** The panes, for a material one sees through. */
export function glass(k) {
  const y = DECK + 0.8, h = HEAD - 0.42 - 0.8;
  for (const s of [-1, 1]) {
    k.box(0.03, h, 2 * HALL, s * WALL, y, 0, '#8fa9b5', 2);
    for (const e of [-1, 1]) k.box(WALL - DOORWAY, HEAD - 0.36 - 0.8, 0.03, s * (WALL + DOORWAY) / 2, y, e * HALL, '#8fa9b5', 2);
  }
  return k.done();
}

/** The gangway: 1 long from z = 0, its top at y = 0. */
export function gangway(k) {
  const { from: f, drop } = FLAP;
  k.box(2 * DOOR, 0.05, f, 0, -0.05, f / 2, '#59626a');
  k.quad([-DOOR, 0, f], [-DOOR, -drop, 1], [DOOR, -drop, 1], [DOOR, 0, f], '#4d565d');
  for (const s of [-1, 1]) k.box(0.1, 0.07, f, s * (DOOR - 0.05), -0.02, f / 2, YELLOW);
  return k.done();
}
/** One leaf of a gate, from its hinge at x = 0 towards +x. */
export function gate(k) {
  const w = DOOR + 0.03;
  for (const y of [0.15, 0.6, 1.05]) k.pole(0.022, [0, y, 0], [w, y, 0], YELLOW);
  for (const x of [0.02, w * 0.35, w * 0.7, w - 0.02]) k.pole(0.018, [x, 0.15, 0], [x, 1.05, 0], YELLOW);
  return k.done();
}
