// The fountains of Trädgårdsföreningen. The large one: a round stone basin level with the lawn, thin jets that fall in three
// tiers, and a broad low clipped hedge round it, after a photo of 2005 in the county's care plan. Places and widths are the
// map's (OpenStreetMap); heights, the number of jets and all of the two small ones are guesses.
import { KIND, paint } from '../../core/landmark-kit.js';
import { Drops, around, hash, thrown } from '../../landmarks/falling-water.js';

const RIM = paint('#99958d', KIND.granite + 64), PIPE = paint('#3d4442', 0), POOL = paint('#2f4a48', KIND.water + 32);
const LEVEL = 0.16, turn = (i, n, tier) => ((i + 0.5 * (tier % 2)) / n) * TAU; // of the water; where each jet stands in its ring
const TAU = Math.PI * 2;

/** r: m to the outside of the rim; jets: tiers of [how many, from r, height, to r]; hedge: m from the middle to the middle of the hedge. */
export const PARK_FOUNTAINS = [
  { name: 'Trädgårdsföreningens fontän', x: 496.9, z: 257.4, r: 5.75, hedge: { r: 7.7, wide: 1.7, h: 0.75 }, jets: [[7, 0.12, 3.4, 0.8], [18, 1.15, 2.1, 2.1], [30, 2.7, 1.15, 3.9]] },
  { name: 'Fontän vid direktörsvillan', x: 561.0, z: 87.7, r: 3.25, jets: [[7, 0.1, 1.9, 0.9], [14, 1.2, 0.8, 2]] },
  { name: 'Vattensnäckan', x: 599.0, z: 61.2, r: 3.25, jets: [[9, 0.1, 1.5, 1.2]] },
];

/** The hedge as pieces for yards.js, which owns the plants: { x, z, rot, len, kind, luck, h, wide }. */
export function hedgeRows({ x, z, hedge }) {
  const n = Math.round(TAU * hedge.r), len = (TAU * (hedge.r + hedge.wide / 2)) / n; // the outsides meet, the insides overlap
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU;
    return { x: x + Math.sin(a) * hedge.r, z: z + Math.cos(a) * hedge.r, rot: a + Math.PI / 2, len, kind: 'hedge', luck: 0.1, h: hedge.h, wide: hedge.wide };
  });
}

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

/** Thin jets that fray on their way down. */
export function parkFountainWater({ jets }) {
  const drops = new Drops();
  jets.forEach(([n, from, high, to], tier) => {
    for (let i = 0; i < n; i++) {
      const a = turn(i, n, tier);
      drops.jet(thrown(around(a, from, LEVEL + 0.1), around(a, to, LEVEL), high * (0.95 + 0.1 * hash(i, tier))), Math.round(50 + 35 * high), 0.011, 0.018);
      drops.splash(around(a, to, LEVEL), 12, 0.25, 0.15);
    }
  });
  return drops;
}

/** The dark inside of the hedge: all that is seen from far away and from the air. In a plain material, for it fills much of the picture. */
export function hedgeCore(THREE, { hedge: { r, wide, h } }) {
  const w = wide / 2 - 0.22, outline = [[r + w, -1.2], [r + w * 0.92, h - 0.24], [r - w * 0.92, h - 0.24], [r - w, -1.2]];
  const geometry = new THREE.LatheGeometry(outline.map((v) => new THREE.Vector2(...v)), 48).toNonIndexed(); // hard edges
  geometry.computeVertexNormals();
  const core = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: '#33421f' }));
  core.name = 'hedge-core';
  core.castShadow = core.receiveShadow = true;
  return core;
}
