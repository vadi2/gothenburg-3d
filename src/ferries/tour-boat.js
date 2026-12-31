// The open sightseeing boats that go round the moat, the canals and the harbour: long, low and white with a black rim, a broad yellow stripe, blue seats in rows and
// forty or so people on them, heads and shoulders over the side. After two photos described in docs/reference/moat-bridge-and-vasaplatsen.md; size and seats as the moored ones in landmarks/moat-boat.js.
// Drawn with the kit of features/boats.js: bow towards +z, port is +x, y up from the water.
// Everybody sits, also the skipper (on the photo they stand): nothing may be higher than 1.55 m, the canal's bridges are low (tests/canal-dam.mjs).
export const TOUR = { long: 16.8, beam: 4.2 };

const WHITE = '#eeefec', BLACK = '#1b1d20', STRIPE = '#e2b024', FLOOR = '#6d7276', DECK = '#a9aeae', SEAT = '#3c638f', LIFE = '#d9622b';
const TOPS = ['#e9e6de', '#b8463a', '#35557f', '#d9c9a4', '#7fa3bd', '#3d4148', '#c78a92', '#6f8a5c', '#d8d9da', '#a56a3c'], LEGS = ['#3b5474', '#2b2f38', '#b5a88c', '#5d6570'];
const SKINS = ['#e6bb9a', '#d8a580', '#a8744f', '#edc9ae', '#694836'], HAIRS = ['#4a3323', '#a9814d', '#1f1a17', '#cdb27a', '#8c8a86'];
const L = TOUR.long / 2, W = TOUR.beam / 2;
const PLAN = [[-1, 0.86], [-0.85, 0.98], [-0.4, 1], [0.35, 1], [0.55, 0.94], [0.7, 0.82], [0.82, 0.65], [0.92, 0.4], [1, 0.05]]; // along, half width
const FLAT = 0.18, BENCH = 0.52, SIDE = 0.66; // m over the water: floor, seats, the edge amidships

/** One seated person facing the bow, hips at height y; `r` picks clothes, hair and where they look. */
function sitter(THREE, k, x, y, z, r, { top = TOPS[r % TOPS.length], legs = LEGS[(r >> 5) % LEGS.length], hat = null, size = 1 } = {}) {
  const at = (g) => g.scale(size, size, size).translate(x, y, z), skin = SKINS[(r >> 3) % SKINS.length];
  const body = [[0.15, 0], [0.185, 0.36], [0.15, 0.48], [0.055, 0.53], [0.05, 0.6]].map((p) => new THREE.Vector2(...p));
  k.add(at(new THREE.LatheGeometry(body, 6).scale(1.12, 1, 0.72)), top);
  const turn = (((r >> 7) % 9) - 4) * 0.16; // they look about
  k.add(at(new THREE.SphereGeometry(0.108, 6, 4).scale(0.92, 1.18, 1).translate(0, 0.69, 0.02)), skin);
  const long = (r >> 4) % 3 === 0; // hair to the shoulders
  k.add(at(new THREE.SphereGeometry(0.123, 6, 3, 0, Math.PI * 2, 0, long ? 2 : 1.5).scale(0.94, long ? 1.3 : 1.15, 1).rotateX(-0.5).rotateY(turn).translate(0, 0.705, 0)), hat ?? HAIRS[(r >> 6) % HAIRS.length]);
  if (hat) k.add(at(new THREE.BoxGeometry(0.17, 0.02, 0.12).translate(0, 0, 0.13).rotateY(turn).translate(0, 0.745, 0)), hat); // the peak of the cap
  for (const s of [-1, 1]) {
    const limb = (r0, r1, a, b, hex) => { const p = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(p); k.add(at(new THREE.CylinderGeometry(r1, r0, d.length(), 4, 1, true).translate(0, d.length() / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(p.x, p.y, p.z)), hex); };
    limb(0.055, 0.045, [s * 0.2, 0.42, 0], [s * 0.2, 0.15, 0.1], top); limb(0.045, 0.035, [s * 0.2, 0.16, 0.08], [s * 0.1, 0.13, 0.32], skin);
    limb(0.08, 0.06, [s * 0.09, 0.05, 0.02], [s * 0.1, 0.05, 0.42], legs);
  }
}

export function tourBoat(THREE, k) {
  const strip = (rows, colour, out) => { for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i + 1 < rows[r].length; i++) { const q = [rows[r][i], rows[r][i + 1], rows[r + 1][i + 1], rows[r + 1][i]]; k.quad(...(out ? q : q.toReversed()), colour(r)); } };
  const rise = (t) => 0.32 * Math.max(0, (t - 0.45) / 0.55) ** 1.5; // the edge climbs a little towards the bow
  for (const d of [-1, 1]) {
    const row = (y, f) => PLAN.map(([t, w]) => [d * W * w * f, y + (y > 0 ? rise(t) * (y / SIDE) : 0), L * (t - Math.max(0, t - 0.5) * (1 - f) * 0.5)]);
    strip([row(-0.3, 0.84), row(0.06, 0.92), row(0.2, 0.945), row(0.47, 0.985), row(0.5, 0.988), row(0.52, 0.99), row(0.6, 0.995), row(SIDE, 1)], (r) => [BLACK, WHITE, STRIPE, WHITE, BLACK, WHITE, BLACK][r], d < 0);
    strip([row(FLAT, 0.88), row(SIDE, 0.95)], () => DECK, d > 0); strip([row(SIDE, 0.95), row(SIDE, 1)], () => BLACK, d > 0);
    for (const t of [-0.6, -0.2, 0.2, 0.5]) k.pole(0.08, [d * W * 0.99, 0.08, L * t], [d * W * 1.01, 0.5, L * t], BLACK); // fenders
    for (let i = 0; i < 9; i++) k.box(0.07, 0.06, 0.14, d * W * 0.93, SIDE - 0.08, L * (-0.62 + i * 0.13), '#ffd38a', 3); // lamps along the edge
  }
  const slab = (from, to, y, f, hex) => { const p = PLAN.filter(([t]) => t >= from && t <= to); for (let i = 0; i + 1 < p.length; i++) { const [[a, v], [b, w]] = [p[i], p[i + 1]], up = (t) => y(t); k.quad([W * v * f, up(a), L * a], [-W * v * f, up(a), L * a], [-W * w * f, up(b), L * b], [W * w * f, up(b), L * b], hex); } };
  slab(-1, 0.55, () => FLAT, 0.88, FLOOR); slab(0.55, 1, (t) => SIDE - 0.02 + rise(t), 0.96, DECK); slab(-1, -0.85, () => BENCH, 0.9, DECK);
  k.quad([W * 0.72, -0.3, -L], [-W * 0.72, -0.3, -L], [-W * 0.86, SIDE, -L], [W * 0.86, SIDE, -L], WHITE);
  k.box(W * 1.8, BENCH - FLAT, L * 0.13, 0, FLAT, -L * 0.785, DECK); // the stern deck's front
  k.box(3.3, SIDE - FLAT, 0.04, 0, FLAT, L * 0.55, DECK); // and the bow's

  let n = 311;
  const next = () => (n = (n * 73 + 41) % 1009);
  for (let r = 0; r < 14; r++) for (const d of [-1, 1]) { // two benches of three seats in each row, a gangway between them
    const z = L * 0.5 - r * 0.76, wide = r ? 3 : 2;
    k.box(wide * 0.5, 0.06, 0.4, d * (0.24 + wide * 0.25), BENCH - 0.06, z, SEAT);
    for (let i = 0; i < wide; i++) {
      const x = d * (0.48 + i * 0.5);
      k.box(0.45, 0.36, 0.05, x, BENCH, z - 0.24, SEAT);
      if (next() % 9 < 5) sitter(THREE, k, x, BENCH, z - 0.03, next() * 7 + i, { size: n % 11 === 0 ? 0.8 : 0.96, top: n % 17 === 0 ? LIFE : undefined });
    }
  }
  k.box(0.5, 0.08, 0.4, 0.6, SIDE, L * 0.6 - 0.05, SEAT); sitter(THREE, k, 0.6, SIDE + 0.08, L * 0.6, 37, { top: '#28406a', size: 0.92 }); // the guide
  k.box(0.9, 0.62, 0.45, 0, BENCH, -L * 0.76, '#2c3136'); k.box(0.8, 0.04, 0.3, 0, BENCH + 0.62, -L * 0.755, DECK); // helm
  k.box(0.45, 0.14, 0.4, 0, BENCH, -L * 0.86, '#2c3136'); sitter(THREE, k, 0, BENCH + 0.14, -L * 0.86, 71, { top: '#f2f2ee', legs: LEGS[1], hat: '#e4e6e6', size: 0.96 }); // the skipper: white shirt and cap
  for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.24, 0.24, 0.8, 10).rotateZ(Math.PI / 2).translate(s * 0.95, BENCH + 0.24, -L * 0.94), WHITE); // rafts in their drums
  k.add(new THREE.TorusGeometry(0.27, 0.06, 5, 12).rotateX(0.25).translate(1.35, BENCH + 0.32, -L * 0.72), LIFE);
  k.pole(0.02, [0, SIDE, -L * 0.985], [0, 1.3, -L], '#d9d4c7'); k.box(0.13, 0.13, 0.13, 0, 1.28, -L, '#fff4dc', 3); // stern light; red to port, green to starboard
  k.box(0.12, 0.1, 0.2, 0.9, SIDE + 0.12, L * 0.8, '#ff2a1c', 3); k.box(0.12, 0.1, 0.2, -0.9, SIDE + 0.12, L * 0.8, '#17d04a', 3);
  return k.done();
}
