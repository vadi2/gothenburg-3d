// The fountains of Trädgårdsföreningen. The large one: a round stone basin level with the lawn, one strong jet in the middle and six that lean outwards round it, and round the basin
// a ring of plantain lilies (Hosta) in flower behind a thin white rope: after a photo of July 2023 (docs/reference/tradgardsforeningen.md) and the city's aerial photos of 2021
// and 2025 (CC0), which show how wide the ring is and the seven jets. Heights and all of the two small ones are guesses.
import { KIND, paint } from '../../core/landmark-kit.js';
import { Drops, around, hash, thrown } from '../../landmarks/falling-water.js';
import { bush, leafMaterial } from '../../yards/crop-models.js';
import { cyl, model } from '../street-models.js';

const RIM = paint('#99958d', KIND.granite + 64), PIPE = paint('#3d4442', 0), POOL = paint('#2f4a48', KIND.water + 32);
const LEVEL = 0.16, turn = (i, n, tier) => ((i + 0.5 * (tier % 2)) / n) * TAU; // of the water; where each jet stands in its ring
const TAU = Math.PI * 2;

/** r: m to the outside of the rim; jets: tiers of [how many, from r, height, to r, how thick (1: a thread)]; plants: m from the middle to the middle of their ring; rope: to the rope round them. */
export const PARK_FOUNTAINS = [
  { name: 'Trädgårdsföreningens fontän', x: 496.9, z: 257.4, r: 5.75, plants: { r: 6.6, wide: 1.5, h: 0.85, rope: 7.55 }, jets: [[16, 0.05, 3.9, 0.75, 2.2], [6, 0.3, 2.9, 2.7, 1.6]] },
  { name: 'Fontän vid direktörsvillan', x: 561.0, z: 87.7, r: 3.25, jets: [[7, 0.1, 1.9, 0.9], [14, 1.2, 0.8, 2]] },
  { name: 'Vattensnäckan', x: 599.0, z: 61.2, r: 3.25, jets: [[9, 0.1, 1.5, 1.2]] },
];

export function buildParkFountain(THREE, p, drop, { r, jets }) {
  const RIM_TOP = 0.32, foot = -drop - 0.4;
  p.lathe([[r, foot], [r, RIM_TOP - 0.05], [r - 0.05, RIM_TOP], [r - 0.4, RIM_TOP], [r - 0.44, RIM_TOP - 0.04], [r - 0.44, 0]], 56, RIM, 0, 0, 0);
  p.cyl(r - 0.42, r - 0.42, 0.04, 56, POOL, 0, LEVEL - 0.02, 0);
  jets.forEach(([n, from], tier) => {
    if (from < 0.5) return;
    p.add(new THREE.TorusGeometry(from, 0.035, 5, 48).rotateX(Math.PI / 2), PIPE, new THREE.Matrix4().makeTranslation(0, LEVEL + 0.03, 0));
    for (let i = 0; i < n; i++) { const [x, y, z] = around(turn(i, n, tier), from, LEVEL + 0.08); p.cyl(0.02, 0.03, 0.14, 6, PIPE, x, y, z); }
  });
}

/** Jets that fray on their way down. */
export function parkFountainWater({ jets }) {
  const drops = new Drops();
  jets.forEach(([n, from, high, to, thick = 1], tier) => {
    for (let i = 0; i < n; i++) {
      const a = turn(i, n, tier);
      drops.jet(thrown(around(a, from, LEVEL + 0.1), around(a, to, LEVEL), high * (0.95 + 0.1 * hash(i, tier))), Math.round(50 + 35 * high), 0.011 * thick, 0.018);
      drops.splash(around(a, to, LEVEL), 12, 0.25, 0.15);
    }
  });
  return drops;
}

/** The dark inside of the ring of plants: all that is seen from far away and from the air. In a plain material, for it fills much of the picture. */
export function plantCore(THREE, { plants: { r, wide, h } }) {
  const w = wide / 2 - 0.12, outline = [[r + w, -1.2], [r + w, 0.05], [r + w * 0.45, h * 0.55], [r - w * 0.45, h * 0.55], [r - w, 0.05], [r - w, -1.2]];
  const geometry = new THREE.LatheGeometry(outline.map((v) => new THREE.Vector2(...v)), 48).toNonIndexed(); // hard edges
  geometry.computeVertexNormals();
  const core = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: '#33421f' }));
  core.name = 'fountain-plants-core';
  core.castShadow = core.receiveShadow = true;
  return core;
}

const LEAVES = ['#6f8a3c', '#5f7a33', '#7f9a48', '#688240'], FLOWERS = ['#c3adc6', '#b39bbd', '#d6c6d3'], ROPE = '#dcdcd4';

/** The plants themselves, clump by clump in two rows, their flowers on thin stalks, and the rope on its posts: a fifth of the ring, five times over. For who is near. */
export function plantRing(THREE, { plants: { r, wide, h, rope } }) {
  const T = THREE, leaves = [], flowers = [], FIFTHS = 5, n = FIFTHS * Math.round((TAU * r) / 0.92 / FIFTHS), posts = 2 * FIFTHS;
  for (const row of [0, 1]) for (let i = 0; i < n / FIFTHS; i++) {
    const luck = hash(i, row + 3), [x, , z] = around(((i + row / 2) / n) * TAU + 0.05 * luck, r + (row - 0.5) * wide * 0.5 + 0.1 * (luck - 0.5), 0), high = h * (0.85 + 0.2 * luck);
    bush(T, leaves, x, 0.06, z, wide * 0.36, high, 34, 0.4, luck, LEAVES, 0.26);
    for (const k of [0, 1, 2, 3]) {
      const a = 6.28 * hash(i, row * 3 + k), fx = x + 0.28 * Math.sin(a), fz = z + 0.28 * Math.cos(a), top = high + 0.12 + 0.16 * hash(i + 7, k);
      flowers.push([cyl(T, 0.006, 0.008, top - 0.3, 3, fx, top / 2 + 0.15, fz), '#6d7d4e']);
      bush(T, flowers, fx, top - 0.18, fz, 0.06, 0.26, 8, 0.12, luck + k, FLOWERS, 0.35);
    }
  }
  const sag = new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new T.Vector3(...around((i / (posts * 4)) * TAU, rope, [0.82, 0.74, 0.7, 0.74][i % 4]))));
  const fence = [[new T.TubeGeometry(sag, 12, 0.008, 4), ROPE]];
  for (const i of [0, 1]) { const [x, , z] = around((i / posts) * TAU, rope, 0); fence.push([cyl(T, 0.014, 0.014, 1.2, 6, x, 0.25, z), ROPE]); }
  const mesh = new T.InstancedMesh(model(T, [...leaves, ...flowers, ...fence]), leafMaterial(T), FIFTHS);
  for (let i = 0; i < FIFTHS; i++) mesh.setMatrixAt(i, new T.Matrix4().makeRotationY((i / FIFTHS) * TAU));
  mesh.computeBoundingSphere();
  mesh.name = 'fountain-plants';
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
