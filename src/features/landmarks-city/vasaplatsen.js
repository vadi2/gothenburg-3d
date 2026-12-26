// The green of Vasaplatsen: the fountain of 1897 in its round basin, and at the northern end the monument to Torgny Segerstedt (Ivar Johnsson, 1955), a three-sided
// granite pillar of 10 m. The rim of the basin is the city's survey's; the bowl and the pillar are drawn after two photographs by the city's news site, their sizes
// from their shadows on the aerial photos of 2021 to 2025 (docs/reference/vasaplatsen.md). The paving and the beds round the basin are in the map (pipeline/vasaplatsen.py).
// Guesses: the water that wells up in the bowl, how deep the basin is, the height of the pillar's foot, on which of its sides the words stand and how they are set.
import { KIND, paint } from '../../core/landmark-kit.js';
import { Drops, around, hash, thrown, waterMesh } from '../../landmarks/falling-water.js';
import { facade } from '../landmarks/facade.js';
import { capitals } from '../landmarks/stroke-letters.js';

/** r: m to the outside of the rim; over: its top above the ground. */
export const BASIN = { x: 172.6, z: 877.75, rot: 0.5, r: 4.72, wide: 0.32, over: 0.6 };
/** One corner points east. */
export const PILLAR = { x: 151.05, z: 828.3, rot: 0, high: 10 };
const LEVEL = 0.38, STREAMS = 4; // the water above the ground; thin jets out of the knob under the bowl

const RIM = '#a89c8f', POOL = paint('#46585a', KIND.water + 32), FULL = paint('#53656a', 'water');
const BROWN = '#5f554c', FOOT = '#6f655b', SPOUT = '#4a4640'; // polished
const PINK = '#b3a69a', PLINTH = '#a79b90', WORDS = '#6a5e56';

// The bowl and its stem, from the water up: [m from the middle, m above the water]
const STEM = [[0.35, 0.44], [0.35, 0.47], [0.3, 0.5], [0.22, 0.6], [0.165, 0.74], [0.13, 0.9], [0.12, 0.965], [0.135, 0.97], [0.135, 1], [0.15, 1.01], [0.205, 1.05], [0.215, 1.09], [0.195, 1.13], [0.13, 1.17], [0.105, 1.21], [0.105, 1.25], [0.15, 1.3], [0.15, 1.33]];
const BOWL = [[0.15, 1.33], [0.42, 1.35], [0.66, 1.4], [0.8, 1.455], [0.835, 1.475], [0.835, 1.505], [0.8, 1.52], [0.785, 1.56], [0.79, 1.62], [0.815, 1.665], [0.9, 1.7], [0.945, 1.725], [0.95, 1.755], [0.93, 1.785], [0.89, 1.795], [0.85, 1.78], [0.8, 1.7]];

export function buildRim(p, drop) {
  const { r, wide, over } = BASIN, foot = -drop - 0.4;
  p.lathe([[r, foot], [r, over - 0.03], [r - 0.03, over], [r - wide + 0.03, over], [r - wide, over - 0.03], [r - wide, LEVEL - 0.06]], 64, RIM, 0, 0, 0);
}

export function buildPools(p) {
  const { r, wide } = BASIN;
  p.cyl(r - wide + 0.02, r - wide + 0.02, 0.04, 64, POOL, 0, LEVEL - 0.02, 0);
  p.cyl(0.84, 0.84, 0.03, 40, FULL, 0, LEVEL + 1.745, 0); // in the bowl
}

export function buildBowl(p) {
  // The plinth: square, of two blocks on a slab that the water just covers
  p.block(-0.6, 0.6, LEVEL - 0.1, LEVEL + 0.015, -0.6, 0.6, FOOT);
  p.block(-0.42, 0.42, LEVEL, LEVEL + 0.3, -0.42, 0.42, FOOT);
  p.block(-0.44, 0.44, LEVEL + 0.3, LEVEL + 0.44, -0.44, 0.44, BROWN);
  const up = (line) => line.map(([a, y]) => [a, y + LEVEL]);
  p.lathe(up(STEM), 28, BROWN, 0, 0, 0);
  p.lathe(up(BOWL), 56, BROWN, 0, 0, 0);
  for (let i = 0; i < STREAMS; i++) p.limb(around(turn(i), 0.19, LEVEL + 1.09), around(turn(i), 0.27, LEVEL + 1.11), 0.018, 0.014, SPOUT, 6);
}
const turn = (i) => (i / STREAMS) * Math.PI * 2;

/** Four thin jets from the knob, a low spring in the bowl, and what drips over its edge. */
export function bowlWater() {
  const drops = new Drops();
  for (let i = 0; i < STREAMS; i++) {
    drops.jet(thrown(around(turn(i), 0.28, LEVEL + 1.11), around(turn(i), 1.7, LEVEL), 0.04), 110, 0.011, 0.018);
    drops.splash(around(turn(i), 1.7, LEVEL), 18, 0.25, 0.12);
  }
  drops.jet({ from: [0, LEVEL + 1.76, 0], speed: [0, 2.3, 0], floor: LEVEL + 1.76 }, 130, 0.02, 0.09);
  for (let i = 0; i < 90; i++) { const a = 6.2832 * hash(i % 23, 3); drops.drop(around(a, 0.955, LEVEL + 1.75), around(a, 0.12 * hash(i, 2), 0), LEVEL, 0.006 + 0.006 * hash(i, 5)); }
  return drops;
}

/** Corners [x, z] of a triangle with its points cut off: `face` m wide, the cuts `cut` m, one of them to the east. Every second side is a face. */
const sides = (face, cut) => [0, 1, 2].flatMap((k) => {
  const a = (k * 2 * Math.PI) / 3, far = (face + 2 * cut) / Math.sqrt(3) - (cut * Math.sqrt(3)) / 2, [c, s] = [Math.cos(a), Math.sin(a)];
  return [[c * far + (s * cut) / 2, s * far - (c * cut) / 2], [c * far - (s * cut) / 2, s * far + (c * cut) / 2]];
});

export function buildPillar(p, drop) {
  const f = facade(p), solid = (hex, rings) => { // rings: [height, corners], from the bottom up
    for (let k = 0; k + 1 < rings.length; k++) {
      const [y0, a] = rings[k], [y1, b] = rings[k + 1], n = a.length;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, [A, B, D, E] = [[a[i][0], y0, a[i][1]], [a[j][0], y0, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]]];
        f.quad(hex, A, B, D, E, [a[i][0] + a[j][0], (Math.hypot(...a[i]) - Math.hypot(...b[i])) / Math.max(0.01, y1 - y0), a[i][1] + a[j][1]]);
      }
    }
  };
  const { high } = PILLAR, top = high - 0.5;
  solid(PLINTH, [[-drop - 0.4, sides(2.5, 0.3)], [0.14, sides(2.5, 0.3)], [0.16, sides(2.46, 0.29)], [0.161, sides(1.94, 0.29)]]);
  solid(PLINTH, [[0.1, sides(1.9, 0.29)], [0.92, sides(1.86, 0.29)], [0.95, sides(1.8, 0.28)], [0.951, sides(1.36, 0.27)]]);
  solid(PINK, [[0.9, sides(1.34, 0.27)], [top - 0.07, sides(0.53, 0.2)], [top, sides(0.44, 0.17)], [top + 0.01, sides(0.22, 0.06)], [high, sides(0.004, 0.002)]]);
  // What is cut into the foot, on the side towards the crossing in the north
  const a = -Math.PI / 3, n = [Math.cos(a), Math.sin(a)], q = sides(1.9, 0.29).reduce((m, [x, z]) => Math.max(m, x * n[0] + z * n[1]), 0) + 0.006;
  const P = (y0) => (u, v, d) => [n[0] * (q - (y0 + v) * 0.014 + d) + n[1] * u, y0 + v, n[1] * (q - (y0 + v) * 0.014 + d) - n[0] * u];
  [['TORGNY SEGERSTEDT', 0.0125], ['DE FRIA FÅGLARNA PLÖJA SIN VÄG', 0.0098], ['GENOM RYMDEN. MÅNGA AV DEM NÅ', 0.0098], ['KANSKE EJ SITT FJÄRRAN MÅL.', 0.0098], ['STOR SAK I DET. DE DÖ FRIA.', 0.0098]]
    .forEach(([words, size], i) => capitals(f, P(0.78 - (i ? 0.03 : 0) - i * 0.115), words, size, 0, WORDS));
  f.done();
}

/** Its outline on the ground, [x, z, …] in the world. */
export const pillarFoot = () => Float64Array.from(sides(2.5, 0.3).flatMap(([x, z]) => [PILLAR.x + x, PILLAR.z + z]));

/** `sites`: what createSites() returned. */
export function addVasaplatsen(ctx, { group, site, solid }) {
  const { THREE, materials } = ctx, highest = (mean, max) => max;
  const granite = materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), 'plaster-rough', { relief: 0.5 }); // that photo has its grain
  const rim = site('Vasaplatsen, basin', BASIN.x, BASIN.z, BASIN.rot, solid(BASIN.x, BASIN.z, BASIN.r + 0.05, 24), buildRim, highest);
  rim.material = granite;
  const inside = (name, build) => site(name, BASIN.x, BASIN.z, BASIN.rot, Float64Array.of(BASIN.x, BASIN.z), build, () => rim.position.y);
  group.add(waterMesh(ctx, bowlWater(), inside('Vasaplatsen, pools', buildPools)));
  const polished = ctx.quality === 'cinematic' ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }) : new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: '#3a3a3a' });
  inside('Vasaplatsen, bowl', buildBowl).material = materials.cover(polished, 'plaster-rough', { relief: 0 });
  const foot = pillarFoot();
  ctx.addCollider(foot, 'landmark');
  site('Vasaplatsen, Segerstedt monument', PILLAR.x, PILLAR.z, PILLAR.rot, foot, buildPillar, highest).material = granite;
}
