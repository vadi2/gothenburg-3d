// The big open-air stage by the pool in the amusement park, of about 1999: a pink front with a white cornice and a stepped gable, six white figures with
// trumpets, two small pagodas, a wine-red curtain under a canopy of green sheet, and lower wings with paired columns. Outline and depths from the map and the
// city's aerial photo, all else read off one photo from straight ahead, scaled by the front's 27.3 m. Guesses: sides and back, what is inside, the lamps' colour.
// Local frame: the middle of the front, +x to the right as the audience sees it, +z towards them, y = 0 on the paving. The stage's own floor lies at 1.5 m.
import * as THREE from 'three';
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';

const flat = (hex) => paint(hex, 0);
const PINK = flat('#b98b85'), GROOVE = flat('#a57a75'), WHITE = flat('#e6e2da'), SHADE = flat('#cbc6bc'), GREEN = flat('#7fa58f'), SEAM = flat('#688c79'), EAVE = flat('#7c9c86'), FELT = paint('#6d7174', 'roofing');
const CURTAIN = flat('#8c1c40'), FOLD = flat('#741636'), CLOTH = flat('#a99a98'), PALE = flat('#c0b4b0'), BLACK = flat('#17161a'), PIT = flat('#1f1e23'), BOARDS = flat('#2a272a'), CASE = flat('#24252a'), IRON = flat('#2e3033');
const GOLD = paint('#c9a552', 12), BULB = paint('#f8e2ae', 42), LEAF = ['#4f6b33', '#5d7a3c'].map(flat), BLOOM = [flat('#eceae2'), flat('#e6dfe0')];

const HALF = 13.6, WING = 19.5, BACK = -17.4, BESIDE = -3.1; // m: half the front, half of all, its back, the wings' front
const FLOOR = 1.5, HOLE = 10.2, SILL = 11.8, CAP = 13.1, PARAPET = 8.4, OPEN = 8.3, DEEP = -9.5, FENCE = 5.4;
const GABLE = [[7.7, 0], [7.7, 0.3], [6.5, 0.75], [6.5, 1.1], [3.35, 1.65], [3.35, 2.05], [0, 2.65]]; // right half, m above the cornice

const ballOf = (r) => new THREE.IcosahedronGeometry(r, 0), moved = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

export default [
  { name: 'Open-air stage', at: [1606, 1199], origin: [1602.4, 1200.65], heading: -68, door: [0, 8], build: stage, solids: [rect(-15.5, 15.5, -0.1, 1)], fences: [rect(-18.9, 18.9, FENCE - 0.06, FENCE + 0.06)] },
];

function stage(p, f, drop) {
  const both = (fn) => { fn(1); fn(-1); }, box = (x0, x1, y0, y1, z0, z1, hex) => p.block(Math.min(x0, x1), Math.max(x0, x1), y0, y1, Math.min(z0, z1), Math.max(z0, z1), hex);
  house(p, f, drop, box);
  both((s) => { wing(p, f, s, drop, box); bay(p, f, s, box); });
  // The hole: floor, back, sides and ceiling, all black; a curtain that is drawn aside.
  f.quad(BOARDS, [-OPEN, FLOOR, 0], [OPEN, FLOOR, 0], [OPEN, FLOOR, DEEP], [-OPEN, FLOOR, DEEP], [0, 1, 0]);
  f.quad(BLACK, [-OPEN, FLOOR, DEEP], [OPEN, FLOOR, DEEP], [OPEN, HOLE, DEEP], [-OPEN, HOLE, DEEP], [0, 0, 1]);
  f.quad(BLACK, [-OPEN, HOLE, 0], [OPEN, HOLE, 0], [OPEN, HOLE, DEEP], [-OPEN, HOLE, DEEP], [0, -1, 0]);
  both((s) => f.quad(PIT, [s * OPEN, FLOOR, 0], [s * OPEN, FLOOR, DEEP], [s * OPEN, HOLE, DEEP], [s * OPEN, HOLE, 0], [-s, 0, 0]));
  for (const z of [-3, -6]) box(-OPEN, OPEN, HOLE - 1.1, HOLE, z, z + 0.05, PIT);
  for (let i = 0; i < 40; i++) { // the pelmet, in folds
    const x = -OPEN + (i * 2 * OPEN) / 40, w = (2 * OPEN) / 40;
    f.quad(i % 2 ? CURTAIN : FOLD, [x, 8.15, -0.7], [x + w, 8.15, -0.7], [x + w, HOLE, -0.6], [x, HOLE, -0.6], [0, 0, 1]);
  }
  both((s) => { for (let i = 0; i < 6; i++) { // each half hangs wide at the top and gathered below
    const at = (k, wide) => s * (OPEN - (wide * k) / 6), hex = i % 2 ? CURTAIN : FOLD;
    f.quad(hex, [at(i, 1.1), FLOOR + 2.4, -0.62], [at(i + 1, 1.1), FLOOR + 2.4, -0.62], [at(i + 1, 1.35), 8.3, -0.62], [at(i, 1.35), 8.3, -0.62], [0, 0, 1]);
    f.quad(hex, [at(i, 0.45), FLOOR, -0.55], [at(i + 1, 0.45), FLOOR, -0.55], [at(i + 1, 1.1), FLOOR + 2.4, -0.62], [at(i, 1.1), FLOOR + 2.4, -0.62], [0, 0, 1]);
  } });
  canopy(p, f, box);
  // The edge of the stage, boxes of white flowers on it, and the fence before it.
  box(-15.5, 15.5, -drop, FLOOR - 0.08, -0.1, 1, BLACK); box(-7.6, 7.6, -drop, FLOOR - 0.08, 0.9, 3.2, BLACK);
  f.quad(BOARDS, [-7.6, FLOOR, 0], [7.6, FLOOR, 0], [7.6, FLOOR, 3.2], [-7.6, FLOOR, 3.2], [0, 1, 0]); box(-7.6, 7.6, FLOOR - 0.12, FLOOR - 0.001, 0, 3.2, IRON);
  both((s) => {
    box(s * 8.7, s * 15.6, FLOOR - 0.08, FLOOR + 0.3, 0.45, 1, BLACK);
    for (let i = 0; i < 46; i++) { const x = s * (8.85 + i * 0.146), r = 0.16 + 0.06 * ((i * 7) % 5) / 4; p.add(ballOf(r), i % 3 ? BLOOM[i % 2] : LEAF[i % 2], moved(x, FLOOR + 0.38 + 0.05 * ((i * 3) % 4), 0.62 + 0.09 * ((i * 5) % 4))); }
  });
  for (const y of [0.1, 1.08]) box(-18.9, 18.9, y, y + 0.06, FENCE - 0.04, FENCE + 0.04, WHITE);
  for (let i = 0; i <= 28; i++) {
    const x = -18.9 + i * 1.35, solid = i < 5 || i > 22;
    box(x - 0.05, x + 0.05, -drop, 1.2, FENCE - 0.05, FENCE + 0.05, WHITE);
    if (i === 28) break;
    if (solid) box(x + 0.05, x + 1.3, 0.16, 1.08, FENCE - 0.02, FENCE + 0.02, WHITE);
    else for (let k = 1; k < 9; k++) box(x + k * 0.15 - 0.02, x + k * 0.15 + 0.02, 0.16, 1.08, FENCE - 0.02, FENCE + 0.02, WHITE);
  }
}

/** The tall part: front wall with its white frame, cornice, gable; sides and back plain. */
function house(p, f, drop, box) {
  const WALL = -1.05; // the front wall is this thick
  for (const x of [-HALF, HALF]) f.quad(PINK, [x, -drop, BACK], [x, -drop, WALL], [x, SILL, WALL], [x, SILL, BACK], [x, 0, 0]); // no wall in front: that is where the stage is
  f.quad(PINK, [-HALF, -drop, BACK], [HALF, -drop, BACK], [HALF, SILL, BACK], [-HALF, SILL, BACK], [0, 0, -1]); f.quad(FELT, [-HALF, SILL, BACK], [HALF, SILL, BACK], [HALF, SILL, WALL], [-HALF, SILL, WALL], [0, 1, 0]);
  f.band(rect(-HALF, HALF, BACK, WALL), SILL - 0.25, SILL + 0.1, 0.12, EAVE);
  box(-HALF, HALF, HOLE, SILL, WALL, 0, PINK);
  for (const s of [-1, 1]) for (const [a, b] of [[OPEN, 9.25], [12.5, HALF]]) { // white piers
    box(s * a, s * b, -drop, FLOOR, WALL, 0, WHITE); box(s * a, s * b, FLOOR, SILL, WALL, 0.14, WHITE);
    box(s * (a - 0.1), s * (b + 0.1), FLOOR, FLOOR + 0.35, WALL, 0.26, WHITE); box(s * (a - 0.1), s * (b + 0.1), SILL - 0.4, SILL - 0.05, WALL, 0.26, WHITE);
    box(s * (a + 0.2), s * (b - 0.2), FLOOR + 0.8, SILL - 0.9, 0.14, 0.17, SHADE);
  }
  const r = (d) => rect(-HALF - d, HALF + d, WALL - d - 0.6, d);
  p.prism(r(0.2), SILL, 12.2, WHITE, WHITE); f.slope(r(0.35), r(1.25), 12.2, 12.75, WHITE); p.prism(r(1.32), 12.75, 12.98, WHITE, WHITE); p.prism(r(1.38), 12.98, CAP, EAVE, EAVE);
  for (let x = -14.4; x <= 14.5; x += 1.2) p.add(ballOf(0.075), BULB, moved(x, CAP + 0.07, 1.22));
  // Stepped gable under a strip of green sheet, with a white disc.
  const line = [...GABLE.map(([x, y]) => [-x, y]), ...GABLE.slice(0, -1).reverse()], at = ([x, y], z) => [x, CAP + y, z], Z0 = -0.9, Z1 = -0.45;
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]];
    if (a[0] !== b[0]) for (const [z, n] of [[Z0, -1], [Z1, 1]]) f.quad(PINK, [a[0], CAP, z], [b[0], CAP, z], at(b, z), at(a, z), [0, 0, n]);
    const up = a[0] === b[0] ? [Math.sign(a[0]), 0, 0] : [0, 1, 0];
    f.quad(EAVE, at(a, Z0 - 0.08), at(b, Z0 - 0.08), at(b, Z1 + 0.08), at(a, Z1 + 0.08), up);
    for (const z of [Z0 - 0.08, Z1 + 0.08]) f.quad(EAVE, [a[0], CAP + a[1] - 0.1, z], [b[0], CAP + b[1] - 0.1, z], at(b, z), at(a, z), [0, 0, z < -0.6 ? -1 : 1]);
  }
  disc(p, WHITE, 0, CAP + 1.15, 0.62, Z1, Z1 + 0.06);
  for (const x of [-8.2, -4.9, -1.6, 1.6, 4.9, 8.2]) figure(p, x, CAP, 0.55, x < 0 ? -1 : 1);
  for (const x of [-10.3, 10.3]) pagoda(p, f, x, box);
}

const disc = (p, hex, x, y, r, z0, z1) => p.add(new THREE.CylinderGeometry(r, r, z1 - z0, 24), hex, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, y, (z0 + z1) / 2));

/** A white figure, 2 m high: one arm on its hip, the other holds a gilded trumpet to the sky. */
function figure(p, x, y, z, s) {
  const up = (h) => y + h, W = WHITE;
  p.cyl(0.3, 0.34, 0.12, 10, W, x, up(0.06), z);
  for (const e of [-1, 1]) { p.limb([x + e * 0.1, up(0.1), z], [x + e * 0.13, up(0.55), z + 0.03], 0.075, 0.095, W, 7); p.limb([x + e * 0.13, up(0.55), z + 0.03], [x + e * 0.11, up(1.02), z], 0.1, 0.14, W, 7); }
  p.lathe([[0, 0.92], [0.21, 0.98], [0.2, 1.12], [0.17, 1.25], [0.23, 1.5], [0.24, 1.6], [0.1, 1.7], [0.07, 1.78], [0, 1.78]], 9, W, x, y, z);
  p.ball(0.135, W, x + s * 0.03, up(1.9), z);
  p.limb([x - s * 0.24, up(1.58), z], [x - s * 0.46, up(1.32), z], 0.065, 0.055, W, 6); p.limb([x - s * 0.46, up(1.32), z], [x - s * 0.2, up(1.1), z + 0.08], 0.055, 0.04, W, 6);
  p.limb([x + s * 0.24, up(1.58), z], [x + s * 0.4, up(1.86), z + 0.06], 0.065, 0.055, W, 6); p.limb([x + s * 0.4, up(1.86), z + 0.06], [x + s * 0.2, up(2.12), z + 0.14], 0.055, 0.04, W, 6);
  p.limb([x + s * 0.08, up(1.93), z + 0.14], [x + s * 0.3, up(2.6), z + 0.2], 0.02, 0.035, GOLD, 6); p.limb([x + s * 0.3, up(2.6), z + 0.2], [x + s * 0.34, up(2.72), z + 0.21], 0.04, 0.11, GOLD, 8);
}

/** A low pink block under a green tray whose corners turn up, with a gilded star on a stem. */
function pagoda(p, f, x, box) {
  const z = -0.45, y = CAP + 0.75, r = (d, e) => rect(x - d, x + d, z - e, z + e);
  box(x - 1.15, x + 1.15, CAP, y, z - 0.8, z + 0.8, PINK);
  f.slope(r(1.2, 0.85), r(1.42, 1.05), y, y + 0.18, EAVE); f.slope(r(1.44, 1.07), r(1.2, 0.85), y + 0.18, y + 0.42, GREEN);
  p.prism(r(1.2, 0.85), y + 0.4, y + 0.44, GREEN, GREEN);
  for (const a of [-1, 1]) for (const b of [-1, 1]) p.limb([x + a * 1.3, y + 0.16, z + b * 0.94], [x + a * 1.52, y + 0.55, z + b * 1.12], 0.1, 0.02, GREEN, 5);
  p.lathe([[0.3, 0.42], [0.1, 0.55], [0.07, 1], [0.24, 1.2], [0.26, 1.26], [0, 1.28]], 8, GREEN, x, y, z);
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 6; p.limb([x - Math.cos(a) * 0.24, y + 1.5 - Math.sin(a) * 0.24, z], [x + Math.cos(a) * 0.24, y + 1.5 + Math.sin(a) * 0.24, z], 0.025, 0.025, GOLD, 4); }
  p.ball(0.12, GOLD, x, y + 1.5, z);
}

/** Two steps of green sheet panels over the front of the stage, and the lamps hung under them. */
function canopy(p, f, box) {
  const step = (w, y0, z0, y1, z1, n) => { // from its front edge below to its back edge above
    f.quad(GREEN, [-w, y0, z0], [w, y0, z0], [w, y1, z1], [-w, y1, z1], [0, 0.6, 0.8]); f.quad(IRON, [-w, y0 - 0.02, z0], [w, y0 - 0.02, z0], [w, y0 - 0.02, z1], [-w, y0 - 0.02, z1], [0, -1, 0]);
    for (const s of [-1, 1]) f.tri(GREEN, [s * w, y0, z0], [s * w, y1, z1], [s * w, y0, z1], [s, 0, 0]);
    for (let i = 0; i <= n; i++) { const x = -w + (2 * w * i) / n; p.limb([x, y0, z0 + 0.02], [x, y1 + 0.02, z1], 0.035, 0.035, SEAM, 4); }
  };
  step(9.75, 10.15, 4.3, 11.1, 3.5, 24); f.quad(GREEN, [-9.75, 11.1, 3.5], [9.75, 11.1, 3.5], [9.75, 11.15, 0.15], [-9.75, 11.15, 0.15], [0, 1, 0]);
  for (const s of [-1, 1]) f.quad(GREEN, [s * 8.4, 11.12, 2.3], [s * 8.4, 11.12, 0.15], [s * 8.4, 11.78, 0.15], [s * 8.4, 11.75, 2.3], [s, 0, 0]);
  step(8.4, 11.12, 2.9, 11.75, 2.3, 21); f.quad(GREEN, [-8.4, 11.75, 2.3], [8.4, 11.75, 2.3], [8.4, 11.78, 0.15], [-8.4, 11.78, 0.15], [0, 1, 0]);
  for (const s of [-1, 1]) f.quad(GREEN, [s * 9.75, 10.15, 3.5], [s * 9.75, 10.15, 0.15], [s * 9.75, 11.12, 0.15], [s * 9.75, 11.1, 3.5], [s, 0, 0]);
  f.quad(IRON, [-9.75, 10.14, 4.3], [9.75, 10.14, 4.3], [9.75, 10.14, 0.1], [-9.75, 10.14, 0.1], [0, -1, 0]);
  for (const [y, z] of [[9.95, 3.9], [9.95, 3.4], [9.5, 3.65]]) p.limb([-9.4, y, z], [9.4, y, z], 0.04, 0.04, CASE, 5);
  for (let i = 0; i < 26; i++) { const x = -9.4 + i * 0.75; p.limb([x, 9.95, 3.9], [x + 0.37, 9.5, 3.65], 0.02, 0.02, CASE, 3); p.limb([x + 0.37, 9.5, 3.65], [x + 0.75, 9.95, 3.4], 0.02, 0.02, CASE, 3); }
  for (let i = 0; i < 14; i++) { const x = -8.6 + i * 1.32; p.limb([x, 9.45, 3.65], [x + 0.05, 9, 3.35], 0.13, 0.17, CASE, 8); }
  for (let i = 0; i < 8; i++) for (const [a, b] of [[-0.13, 0], [0.13, 0], [-0.13, 0.26], [0.13, 0.26]]) p.add(ballOf(0.09), BULB, moved(-8.2 + (i * 16.4) / 7 + a, 8.75 + b, 3.95));
}

/** Beside the opening: a painted cloth to the left, loudspeakers to the right. */
function bay(p, f, s, box) {
  const [lo, hi] = s < 0 ? [-12.5, -9.25] : [9.25, 12.5], mid = (lo + hi) / 2;
  f.quad(BOARDS, [lo, FLOOR, -1.04], [hi, FLOOR, -1.04], [hi, FLOOR, 0], [lo, FLOOR, 0], [0, 1, 0]);
  f.quad(BLACK, [lo, FLOOR, -1.04], [hi, FLOOR, -1.04], [hi, HOLE, -1.04], [lo, HOLE, -1.04], [0, 0, 1]);
  if (s < 0) {
    f.quad(CLOTH, [lo, FLOOR + 0.1, -0.2], [hi, FLOOR + 0.1, -0.2], [hi, HOLE - 0.8, -0.24], [lo, HOLE - 0.8, -0.24], [0, 0, 1]);
    box(mid - 1, mid + 1, FLOOR + 0.1, 5, -0.2, -0.17, PALE); disc(p, PALE, mid, 5, 1, -0.2, -0.17); disc(p, PALE, mid, 7.9, 0.85, -0.22, -0.18);
    return;
  }
  for (let i = 0; i < 10; i++) { const y = 9.1 - i * 0.55, back = 0.012 * i * i; box(mid - 0.75, mid + 0.75, y - 0.5, y, -0.85 - back, -0.3 - back, CASE); box(mid - 0.62, mid + 0.62, y - 0.42, y - 0.08, -0.3 - back, -0.285 - back, IRON); }
}

/** The lower wings: pink boards between white columns, one at the end and a pair, and a parapet with a white pattern. */
function wing(p, f, s, drop, box) {
  const [lo, hi] = s < 0 ? [-WING, -HALF] : [HALF, WING];
  f.walls(rect(lo, hi, BACK, BESIDE), -drop, 7.3, PINK);
  for (let x = lo + 0.25; x < hi; x += 0.42) box(x - 0.02, x + 0.02, 0.2, 7.2, BESIDE, BESIDE + 0.015, GROOVE);
  p.prism(rect(lo - (s < 0 ? 0.3 : 0), hi + (s > 0 ? 0.3 : 0), BACK, BESIDE + 0.75), 7.3, PARAPET, PINK, FELT);
  const z = BESIDE + 0.77, line = (x0, x1, y0, y1) => box(x0, x1, y0, y1, z - 0.02, z + 0.02, WHITE);
  line(lo, hi, 7.3, 7.42); line(lo, hi, PARAPET - 0.12, PARAPET);
  for (let x = lo + 0.3; x < hi - 0.5; x += 1.15) { line(x, x + 0.07, 7.55, 8.15); line(x + 0.16, x + 0.72, 7.62, 7.68); line(x + 0.16, x + 0.72, 8.02, 8.08); line(x + 0.16, x + 0.22, 7.62, 8.08); line(x + 0.66, x + 0.72, 7.62, 8.08); line(x + 0.82, x + 0.89, 7.55, 8.15); }
  for (const x of [19.1, 16.4, 15.75]) {
    p.cyl(0.23, 0.27, 7 + drop, 14, WHITE, s * x, (7 - drop) / 2, BESIDE + 0.4);
    p.cyl(0.36, 0.25, 0.18, 14, WHITE, s * x, 7.09, BESIDE + 0.4); box(s * x - 0.36, s * x + 0.36, 7.18, 7.3, BESIDE + 0.04, BESIDE + 0.76, WHITE); p.cyl(0.33, 0.36, 0.22, 14, WHITE, s * x, 0.11, BESIDE + 0.4);
  }
}
