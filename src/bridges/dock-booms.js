// The east side of Lindholmen's old dry dock: a low timber ledge in front of the quay and on it a row of mooring booms, light ladders with two
// buoys each, put up for the winter; one lies in the water. Where they stand and how wide the ledge is are read off the city's aerial photo of
// 2025 (0.05 m a pixel), their shape and that they lean along the quay off a photo (docs/reference/lindholmen-dock-slipway.md). How long they
// are, how far they lean and how high the ledge lies are estimates from the same photos. No three.js here but what is passed in.

const A = [-2091.9, 329.9], B = [-2122, 469.8];                      // the shore here is one straight line, from north to south: x, z
const LONG = Math.hypot(B[0] - A[0], B[1] - A[1]), S = [(B[0] - A[0]) / LONG, (B[1] - A[1]) / LONG], OUT = [-S[1], S[0]]; // southwards, out over the water
const WIDE = [[0.4, 68, 2.25], [68, 126, 1.25]];                   // m along the shore: from, to, how wide the ledge is
const LOW = 1, PIECE = 4, PILES = 2.4, BEAMS = 5;                    // m: below the street, a piece of ledge, from pile to pile; timbers above one another behind it
const LENGTH = 7.3, LEAN = 0.6, GAUGE = 0.34, BUOY = 0.25;           // m; radians from upright; from rail to rail; a buoy's radius
const FENCE = 2.1, FROM = 0.6, POSTS = 61;                           // on the quay: m from post to post, where the first one stands
const HANG = [LENGTH - 0.75, LENGTH - 2.25];                         // m up the boom, where the buoys hang
/** The middle between the two buoys of each boom, [east, north]. */
export const BUOYS = [[-2096.3, -339.6], [-2097.2, -344.4], [-2098.3, -348.8], [-2099.2, -352.8], [-2100.3, -357.1], [-2101.2, -361.4], [-2102.3, -365.6], [-2103.1, -370], [-2104, -374.2], [-2105, -378.1], [-2106.1, -382.6], [-2106.9, -386.8], [-2107.8, -391.1], [-2108.5, -394.9], [-2108.6, -401.8], [-2109.2, -406.8], [-2110.5, -411.8], [-2111.2, -416.1], [-2112.2, -421.2], [-2113.4, -425.9], [-2114.6, -430.8], [-2115.8, -435.5], [-2116.8, -440.1], [-2118, -444.8], [-2119.7, -448]];
const LOWERED = [[-2120.9, 457], [-2128.3, 451.1]];                  // the one in the water: x, z at its foot and at its end

const spot = (s, o) => [A[0] + S[0] * s + OUT[0] * o, A[1] + S[1] * s + OUT[1] * o];
/** How far along the shore and how far out from it. */
const along = (x, z) => [(x - A[0]) * S[0] + (z - A[1]) * S[1], (x - A[0]) * OUT[0] + (z - A[1]) * OUT[1]];
const wideAt = (s) => WIDE.find(([a, b]) => s >= a && s <= b)?.[2] ?? 0;

/** Nobody moors where the booms stand or lie. */
export const byBooms = (x, z) => { const [s, o] = along(x, z); return s > -5 && s < LONG && o > -2 && o < 9; };

/** The feet of the booms (the trestle reaches GAUGE to either side): x, z and how far each differs from the next, 0 to 1. */
export const FEET = BUOYS.map(([e, n], i) => {
  const [s, o] = along(e, -n), foot = s + Math.sin(LEAN) * (HANG[0] + HANG[1]) / 2;
  const [x, z] = spot(foot, Math.min(Math.max(o - 0.1, GAUGE + 0.22), wideAt(foot) - GAUGE - 0.05)), v = Math.sin(i * 127.1 + 3) * 43758.5453;
  return [x, z, v - Math.floor(v)];
});

/** The fence, for ctx.posts: it stops a wheel, not the camera. half: from the middle of a piece to its end. */
export const FENCE_ITEMS = Array.from({ length: Math.ceil(POSTS / 4) }, (_, i) => {
  const [a, b] = [i * 4, Math.min(i * 4 + 4, POSTS)].map((k) => FROM + k * FENCE), [x, z] = spot((a + b) / 2, -0.3);
  return { x, z, rot: 0, half: [(S[0] * (b - a)) / 2, (S[1] * (b - a)) / 2] };
});
/** Does the fence stand on this spot of the quay's edge? No bollards there. */
export const atFence = (x, z) => { const [s, o] = along(x, z); return Math.abs(o) < 1 && s > 0 && s < FROM + POSTS * FENCE + 0.5; };

/** The ledge with its piles, the timbers behind it, the fence above and the boom in the water. foot: how deep the piles go. */
export function drawLedge(structure, ground, water, foot) {
  const top = (s) => ground(...spot(s, -0.5)) - LOW, P = (s, o, y) => { const [x, z] = spot(s, o); return [x, y, z]; };
  const quad = (colour, ...c) => structure.quad(...c.reverse().flat(), colour);
  WIDE.forEach(([from, to, w], k) => {
    const n = Math.round((to - from) / PIECE);
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * i) / n, b = from + ((to - from) * (i + 1)) / n, ya = top(a), yb = top(b);
      quad('wood', P(a, 0, ya), P(b, 0, yb), P(b, w, yb), P(a, w, ya)); structure.across(...OUT); // boards along the quay
      quad('wood', P(a, w, ya - 0.3), P(a, w, ya), P(b, w, yb), P(b, w, yb - 0.3));
      quad('gap', P(a, 0, ya - 0.3), P(a, w, ya - 0.3), P(b, w, yb - 0.3), P(b, 0, yb - 0.3)); // from below
      for (let j = 0; j < BEAMS; j++) { // each timber a little out from the wall, with a dark joint above it
        const h = (LOW - 0.06) / BEAMS, lo = j * h, hi = lo + h - 0.035, o = 0.2;
        quad('wood', P(a, o, ya + lo), P(a, o, ya + hi), P(b, o, yb + hi), P(b, o, yb + lo));
        quad('wood', P(a, o, ya + hi), P(a, 0.1, ya + hi), P(b, 0.1, yb + hi), P(b, o, yb + hi));
        quad('gap', P(a, 0.13, ya + hi), P(a, 0.13, ya + lo + h), P(b, 0.13, yb + lo + h), P(b, 0.13, yb + hi));
      }
    }
    for (const [s, turned] of [[from, 1], [to, 0]]) { // both ends
      const y = top(s), end = [P(s, 0, y - 0.3), P(s, 0, y), P(s, w, y), P(s, w, y - 0.3)];
      quad('wood', ...(turned ? end : end.reverse()));
      if (k ? !turned : turned) { const side = [P(s, 0, y), P(s, 0, y + LOW - 0.06), P(s, 0.2, y + LOW - 0.06), P(s, 0.2, y)]; quad('wood', ...(turned ? side : side.reverse())); }
    }
    for (let s = from + 0.3; s < to; s += PILES) { const y = top(s) - 0.28; structure.beam(P(s, w - 0.25, foot), P(s, w - 0.25, y), 0.13, 0.13, 'pile'); }
  });
  const post = (i, h) => P(FROM + i * FENCE, -0.3, ground(...spot(FROM + i * FENCE, -0.6)) + h); // thin posts with two wires on the quay
  for (let i = 0; i <= POSTS; i++) {
    structure.beam(post(i, 0), post(i, 1.1), 0.022, 0.022, 'white');
    if (i < POSTS) for (const h of [0.62, 1.05]) structure.beam(post(i, h), post(i + 1, h), 0.006, 0.006, 'alu');
  }
  const [c, d] = LOWERED, y = water + 0.1, dx = d[0] - c[0], dz = d[1] - c[1], l = Math.hypot(dx, dz), g = GAUGE / 2 / l;
  const at = (t, side) => [c[0] + dx * t + dz * g * side, y, c[1] + dz * t - dx * g * side];
  for (const side of [-1, 1]) structure.beam(at(0, side), at(1, side), 0.03, 0.03, 'alu');
  for (let i = 1; i < l / 0.6; i++) structure.beam(at((i * 0.6) / l, -1), at((i * 0.6) / l, 1), 0.02, 0.02, 'alu');
}

/** One boom, foot at 0: x along the quay, the way it leans; y up; z towards land. pen: a Soup of features/bridges.js. */
export function drawBoom(pen) {
  const at = (m, side = 0, off = 0) => [Math.sin(LEAN) * m - Math.cos(LEAN) * off, Math.cos(LEAN) * m + Math.sin(LEAN) * off, side]; // off: m up from the boom
  const g = GAUGE / 2;
  for (const z of [-g, g]) {
    pen.beam(at(0, z), at(LENGTH, z), 0.028, 0.028, 'alu');
    for (const x of [0.45, 0.8, 1.15]) pen.beam([x, 0, z * 2], at(1.95, z), 0.018, 0.018, 'alu'); // the trestle
  }
  pen.beam([0.45, 0.06, -g * 2], [0.45, 0.06, g * 2], 0.02, 0.02, 'alu'); pen.beam([1.15, 0.06, -g * 2], [1.15, 0.06, g * 2], 0.02, 0.02, 'alu');
  for (let m = 0.35; m < LENGTH; m += 0.4) pen.beam(at(m, -g), at(m, g), 0.015, 0.015, 'alu');
  for (const z of [-g, g]) pen.beam(at(LENGTH - 0.75, z), at(LENGTH - 0.65, z, 0.45), 0.013, 0.013, 'alu'); // the hoop one holds on to
  pen.beam(at(LENGTH - 0.65, -g, 0.45), at(LENGTH - 0.65, g, 0.45), 0.013, 0.013, 'alu');
  pen.beam(at(LENGTH - 0.25), at(LENGTH + 0.12), 0.08, 0.08, 'white');
  for (const m of HANG) ball(pen, at(m, 0, -BUOY - 0.05), BUOY);
}

/** A buoy hanging from its eye: round below, drawn out above, faded towards the bottom. */
function ball(pen, [x, y, z], r) {
  const RINGS = 8, SIDES = 12, p = (i, k) => { const a = (Math.PI * i) / RINGS, b = (2 * Math.PI * k) / SIDES, h = Math.cos(a); return [Math.sin(a) * Math.cos(b), h * (h > 0 ? 1.12 : 1), Math.sin(a) * Math.sin(b)]; };
  for (let i = 0; i < RINGS; i++) for (let k = 0; k < SIDES; k++) {
    const c = [p(i, k), p(i, k + 1), p(i + 1, k + 1), p(i + 1, k)];
    pen.quad(...c.flatMap(([u, v, w]) => [x + u * r, y + v * r, z + w * r]), i < RINGS - 3 ? 'buoy' : 'faded');
    c.forEach(([u, v, w], j) => { const l = 127 / Math.hypot(u, v, w); pen.nor.set([u * l, v * l, w * l], (pen.n - 1) * 16 + 4 * j); }); // round, not faceted
  }
}

/** All that stand, in one mesh. geometry: of drawBoom(). */
export function booms(THREE, geometry, material, ground) {
  const mesh = new THREE.InstancedMesh(geometry, material, FEET.length), m = new THREE.Matrix4(), size = new THREE.Vector3(), tint = new THREE.Color();
  const north = new THREE.Vector3(-S[0], 0, -S[1]), up = new THREE.Vector3(0, 1, 0), land = new THREE.Vector3().crossVectors(north, up);
  FEET.forEach(([x, z, luck], i) => {
    const k = 0.95 + 0.1 * luck;
    m.makeBasis(north, up, land).scale(size.set(k * (0.92 + 0.16 * ((luck * 7) % 1)), k, 1)).setPosition(x, ground(x - OUT[0] * 3, z - OUT[1] * 3) - LOW, z); // the ledge follows the street behind it
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, tint.setScalar(0.86 + 0.2 * ((luck * 13) % 1)));
  });
  mesh.name = 'dock-booms'; mesh.castShadow = mesh.receiveShadow = true; mesh.userData.maxDist = 320;
  return mesh;
}
