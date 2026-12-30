// The fisherfolk on Fisktorget, between Feskekörka and the quay: life-size bronzes without a plinth, on a low frame of granite slabs filled with setts. Place and
// size: the city's aerial photos of 2017 to 2025. Frame, setts and patina: a photograph (docs/reference/fisktorget.md). The figures are our own, not Svenrobert
// Lundquist's of 2003: pipeline/statues/fisherfolk.mjs. The setts of the quay round them are in the map: pipeline/fisktorget.py.
import { KIND, paint } from '../../core/landmark-kit.js';
import { hash } from '../../landmarks/falling-water.js';
import { rect } from '../landmarks/facade.js';

/** The middle of the frame; +z looks at the water. `half`: of its outer edge; `top`: of the slabs above the setts of the square. */
export const FISHERS = { x: -505.6, z: 703.4, rot: -0.229, half: [2.1, 1.8], wide: 0.72, top: 0.1 };
const [W, D] = FISHERS.half, IN = [W - FISHERS.wide, D - FISHERS.wide], TOP = FISHERS.top, BED = TOP - 0.012;

const SLABS = ['#a39b92', '#9d958d', '#a89f95', '#a19a93'], SETTS = ['#77736e', '#827b74', '#8b837a', '#6d6a68', '#85786f', '#918b84'], JOINT = '#5b5750';
export const FISHER_TONES = ['#5d776d', '#1f231f']; // patina, and dark metal in the folds
const BRONZE = paint(FISHER_TONES[0], KIND.bronze + 32), WORN = paint('#6f7f70', KIND.bronze + 32), DARK = paint('#2c352f', KIND.bronze + 32);
const SEAT = { x: -1.38, z: 0.1, yaw: 0.85 }, CATCH = { x: 0.2, z: 0.5, yaw: 0.25 };
/** The bronzes: [name in statues.bin, places]. */
export const FISHER_BRONZES = [
  ['netMender', [{ ...SEAT, k: 1, y: TOP }]],
  ['fishBuyer', [{ x: 1.2, z: -0.62, yaw: -0.75, k: 1, y: TOP }]],
  ['oarsman', [{ x: -0.25, z: -1.3, yaw: 0.35, k: 1, y: TOP }]],
  ['harbourCat', [{ x: 1.05, z: 0.75, yaw: -1.9, k: 1, y: BED }]],
];
/** The oar the third of them holds: from its foot to the end of the handle, in his own metres. */
const OAR = [[-0.37, 0, 0.2], [-0.27, 2.62, 0.09]];

/** A point of something that stands at x, z and is turned by `rot`, in the metres of what it stands in. */
export const placed = ({ x, z }, rot, [px, pz]) => { const c = Math.cos(rot), s = Math.sin(rot); return [x + px * c + pz * s, z - px * s + pz * c]; };

export function buildFishers(THREE, p) {
  // Slabs in a ring, each a little different, and the bed of setts inside
  const slab = (x0, x1, z0, z1, k) => p.block(x0 + 0.004, x1 - 0.004, -0.35, TOP - 0.003 * hash(k, 3), z0 + 0.004, z1 - 0.004, SLABS[k % SLABS.length]);
  const row = (a, b, n, put) => { for (let i = 0; i < n; i++) put(a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n, i); };
  for (const e of [-1, 1]) {
    row(-W, W, 3, (a, b, i) => slab(a, b, e > 0 ? IN[1] : -D, e > 0 ? D : -IN[1], i + (e > 0 ? 3 : 0)));
    row(-IN[1], IN[1], 2, (a, b, i) => slab(e > 0 ? IN[0] : -W, e > 0 ? W : -IN[0], a, b, 7 + i + (e > 0 ? 2 : 0)));
  }
  p.block(-W + 0.02, W - 0.02, -0.35, TOP - 0.03, -D + 0.02, D - 0.02, JOINT);
  const rows = Math.round((2 * IN[1]) / 0.105), deep = (2 * IN[1]) / rows;
  for (let j = 0; j < rows; j++) for (let x = -IN[0] + 0.004, i = 0; x < IN[0] - 0.03; i++) {
    const w = Math.min(0.085 + 0.06 * hash(i, j), IN[0] - x), z = -IN[1] + j * deep, y = BED - 0.007 * hash(j, i + 50), t = 0.012;
    if (w > 0.03) p.block(x, x + w - t, TOP - 0.05, y, z + t / 2, z + deep - t / 2, SETTS[Math.floor(hash(i + 9, j) * SETTS.length)]);
    x += w;
  }
  const at = ({ x, z, yaw }, build) => { // boxes of planks, in bronze
    const turn = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
    build((x0, x1, y0, y1, z0, z1, hex) => p.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), hex, new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).premultiply(turn)), turn);
  };
  at(SEAT, (box) => { // the upturned box he sits on: three boards a side, posts in the corners
    for (let i = 0; i < 3; i++) box(-0.29, 0.29, TOP + 0.02 + i * 0.125, TOP + 0.135 + i * 0.125, -0.24, 0.15, i % 2 ? WORN : BRONZE);
    box(-0.275, 0.275, TOP, TOP + 0.38, -0.225, 0.135, DARK); box(-0.3, 0.3, TOP + 0.38, TOP + 0.41, -0.25, 0.16, BRONZE);
  });
  at(CATCH, (box, turn) => { // the catch
    const [a, b, y0, y1] = [0.36, 0.23, BED, BED + 0.17];
    box(-a, a, y0, y0 + 0.03, -b, b, DARK);
    for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const y = y0 + 0.01 + i * 0.082; box(-a, a, y, y + 0.074, e * b - 0.011, e * b + 0.011, BRONZE); box(e * a - 0.012, e * a + 0.012, y, y + 0.074, -b, b, BRONZE); }
    for (const e of [-1, 1]) box(e * (a + 0.012) - (e < 0 ? 0.03 : 0), e * (a + 0.012) + (e > 0 ? 0.03 : 0), y1 - 0.07, y1 - 0.035, -0.09, 0.09, BRONZE); // handles
    const v = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(turn).toArray();
    for (let i = 0; i < 26; i++) { // herring, heads and tails to both sides
      const e = i % 2 ? 1 : -1, x = -0.29 + 0.58 * hash(i, 1), z = -0.13 + 0.26 * hash(i, 2), y = y0 + 0.07 + 0.075 * (i / 26), a0 = 0.9 * (hash(i, 4) - 0.5) + (hash(i, 7) > 0.6 ? 0 : 1.2), l = 0.105, u = [Math.cos(a0) * e, Math.sin(a0) * e];
      const clip = (q, m) => Math.max(-m, Math.min(m, q)), P = (t) => v(clip(x + u[0] * l * t, 0.33), y + 0.012 * t, clip(z + u[1] * l * t, 0.2));
      const hex = i % 3 ? WORN : BRONZE;
      p.limb(P(-1), P(-0.35), 0.009, 0.021, hex, 8); p.limb(P(-0.35), P(0.35), 0.021, 0.018, hex, 8); p.limb(P(0.35), P(0.95), 0.018, 0.006, hex, 8);
      p.limb(P(0.93), P(1.18), 0.005, 0.016, hex, 5);
    }
  });
  const [, [man]] = FISHER_BRONZES[2], world = ([x, y, z]) => { const [wx, wz] = placed(man, man.yaw, [x, z]); return [wx, man.y + y, wz]; };
  const [foot, end] = OAR.map(world), on = (t) => foot.map((q, i) => q + (end[i] - q) * t);
  p.limb(foot, on(0.03), 0.02, 0.022, BRONZE, 12); p.limb(on(0.03), on(0.6), 0.022, 0.024, BRONZE, 12); // the handle down, the blade up
  const lean = new THREE.Matrix4().lookAt(new THREE.Vector3(...foot), new THREE.Vector3(...end), new THREE.Vector3(Math.cos(man.yaw), 0, -Math.sin(man.yaw))), blade = new THREE.CylinderGeometry(1, 1, 1, 14, 1).rotateX(Math.PI / 2);
  for (const [t0, t1, w] of [[0.6, 0.68, 0.036], [0.68, 0.76, 0.055], [0.76, 1, 0.066]]) {
    const l = (t1 - t0) * Math.hypot(...end.map((q, i) => q - foot[i]));
    p.add(blade.clone().scale(0.014, w, l), w > 0.06 ? WORN : BRONZE, lean.clone().setPosition(...on((t0 + t1) / 2)));
  }
}

/** The outline that stops a bike, [x, z, …] in the world. */
export const fishersRing = () => Float64Array.from(rect(-W, W, -D, D).flatMap((q) => placed(FISHERS, FISHERS.rot, q)));

/** Where the ground is darker under them (sky-contact.js): x, z in the frame, half width, half length, turn, how dark. */
const SHADE = [[SEAT, 0.24, 0.17, 0.85], [{ x: SEAT.x + 0.38, z: SEAT.z + 0.36, yaw: SEAT.yaw }, 0.24, 0.16, 0.7], ...FISHER_BRONZES.slice(1).map(([name, [at]]) => (name === 'harbourCat' ? [at, 0.02, 0.05, 0.5] : [at, 0.14, 0.12, 0.8])), [CATCH, 0.3, 0.17, 0.85]];

/** `sites`: what createSites() returned, without floodlights. */
export function addFishers(ctx, { site }) {
  const ring = fishersRing();
  ctx.addCollider(ring, 'landmark');
  const group = site('Fisktorget, fisherfolk', FISHERS.x, FISHERS.z, FISHERS.rot, ring, (p) => { p.bare(...rect(-W, W, -D, D)); buildFishers(ctx.THREE, p); }, (mean, max) => max);
  const top = group.position.y + TOP - 0.03;
  ctx.posts.push({ kind: 'statue', items: [], parts: [], shade: SHADE.map(([at, w, l, dark]) => { const [x, z] = placed(FISHERS, FISHERS.rot, [at.x, at.z]); return { x, z, top, w, l, turn: at.yaw + FISHERS.rot, dark }; }) }); // what stops a bike is the frame
  return group;
}
