// The green of Vasaplatsen: the fountain of 1897 in its round basin, and at the northern end the monument to Torgny Segerstedt (Ivar Johnsson, 1955), a three-sided
// granite pillar of 10 m. The rim of the basin is the city's survey's; the bowl and the pillar are drawn after two photographs by the city's news site, their sizes
// from their shadows on the aerial photos of 2021 to 2025 (docs/reference/vasaplatsen.md). The paving and the beds round the basin are in the map (pipeline/vasaplatsen.py).
// Guesses: the water that wells up in the bowl, how deep the basin is, the height of the pillar's foot, on which of its sides the words stand and how they are set, and
// where the lamps lie that light both stones at night.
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
  const f = facade(p), solid = (hex, rings) => rings.slice(1).forEach(([y, ring], k) => f.slope(rings[k][1], ring, rings[k][0], y, hex)); // rings: [height, corners], from the bottom up
  const { high } = PILLAR, top = high - 0.5;
  solid(PLINTH, [[-drop - 0.4, sides(2.5, 0.3)], [0.14, sides(2.5, 0.3)], [0.16, sides(2.46, 0.29)], [0.161, sides(1.94, 0.29)]]);
  solid(PLINTH, [[0.1, sides(1.9, 0.29)], [0.92, sides(1.86, 0.29)], [0.95, sides(1.8, 0.28)], [0.951, sides(1.36, 0.27)]]);
  solid(PINK, [[0.9, sides(1.34, 0.27)], [top - 0.07, sides(0.53, 0.2)], [top, sides(0.44, 0.17)], [top + 0.01, sides(0.22, 0.06)], [high, sides(0.004, 0.002)]]);
  // What is cut into the foot, on the side towards the crossing in the north
  const a = -Math.PI / 3, n = [Math.cos(a), Math.sin(a)], q = (1.9 + 2 * 0.29) / Math.sqrt(12) + 0.006; // m from the middle to the face
  const P = (y0) => (u, v, d) => { const y = y0 + v, o = q - y * 0.014 + d; return [n[0] * o + n[1] * u, y, n[1] * o - n[0] * u]; }; // the face leans in
  ['DE FRIA FÅGLARNA PLÖJA SIN VÄG', 'GENOM RYMDEN. MÅNGA AV DEM NÅ', 'KANSKE EJ SITT FJÄRRAN MÅL.', 'STOR SAK I DET. DE DÖ FRIA.']
    .forEach((words, i) => capitals(f, P(0.74 - i * 0.13), words, 0.0105, 0, WORDS));
  f.done();
}

/** Its outline on the ground, [x, z, …] in the world. */
export const pillarFoot = () => Float64Array.from(sides(2.5, 0.3).flatMap(([x, z]) => [PILLAR.x + x, PILLAR.z + z]));

/** Lets lamps near the ground light a material of materials.cover() after dark. A lamp: [x, y, z, its colour as a vec3, how fast it fades]. */
function litBy(material, night, lamps) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey.call(material), list = lamps.map(([x, y, z, colour, fade]) => `groundLamp(vec3(${[x, y, z].map((v) => v.toFixed(2))}), ${fade.toFixed(2)}, normal) * ${colour}`).join(' + ');
  material.onBeforeCompile = function (s, renderer) {
    before.call(this, s, renderer);
    s.uniforms.uNight = night;
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform float uNight;
      float groundLamp(vec3 lamp, float fade, vec3 n) {
        vec3 to = lamp - vPhotoAt;
        return max(dot(n, mat3(viewMatrix) * normalize(to)), 0.0) / (1.0 + fade * dot(to, to));
      }
      void main() {`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (uNight > 0.0) totalEmissiveRadiance += uNight * diffuseColor.rgb * (${list});`);
  };
  material.customProgramCacheKey = () => `${key}|${list}`;
  return material;
}

/** `sites`: what createSites() returned. */
export function addVasaplatsen(ctx, { group, site, solid }) {
  const { THREE, materials } = ctx, { x, z, rot } = BASIN, highest = (mean, max) => max, night = ctx.sky?.uniforms?.lamps ?? { value: 0 };
  const under = ctx.heightAt(x, z) + LEVEL + 0.05, grass = ctx.heightAt(PILLAR.x, PILLAR.z) + 0.1, COLD = 'vec3(2.2, 2.7, 2.3)', WARM = 'vec3(2.4, 1.7, 1.0)';
  const lamps = [[x - 0.6, under, z - 0.95, COLD, 0.8], [x + 0.65, under, z + 0.9, COLD, 0.8], [PILLAR.x + 1.4, grass, PILLAR.z - 2.4, WARM, 0.03], [PILLAR.x - 2.8, grass, PILLAR.z, WARM, 0.03]];
  const stone = (look, relief) => litBy(materials.cover(look, 'plaster-rough', { relief }), night, lamps), granite = stone(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.5); // that photo has its grain
  const rim = site('Vasaplatsen, basin', x, z, rot, solid(x, z, BASIN.r + 0.05, 24), buildRim, highest);
  rim.material = granite;
  const inside = (name, build) => site(name, x, z, rot, Float64Array.of(x, z), build, () => rim.position.y);
  group.add(waterMesh(ctx, bowlWater(), inside('Vasaplatsen, pools', buildPools)));
  inside('Vasaplatsen, bowl', buildBowl).material = stone(ctx.quality === 'cinematic' ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }) : new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: '#3a3a3a' }), 0); // polished
  const foot = pillarFoot();
  ctx.addCollider(foot, 'landmark');
  site('Vasaplatsen, Segerstedt monument', PILLAR.x, PILLAR.z, PILLAR.rot, foot, buildPillar, highest).material = granite;
}
