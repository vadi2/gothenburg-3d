// The fountain on Slussplatsen, outside the hotel by the moat: a long basin of red sandstone with rough, riven coping, one course higher in its western half, and six
// low jets in a row. East of it six bare white flagpoles in a ring. Outline and level of the basin: the city's survey. Poles: the city's aerial photos of 2019 to
// 2023. Stone, coping and jets: a photograph (docs/reference/slussplatsen.md). Guesses: the depth of the water, the height of the poles (from their shadows).
// The lanterns round it are in the map: pipeline/slussplatsen.py.
import { KIND, paint } from '../../core/landmark-kit.js';
import { Drops, hash, waterMesh } from '../../landmarks/falling-water.js';
import { rect } from '../landmarks/facade.js';

/** The middle; +x runs along the basin to the east. `half`: to its outer edge. */
export const SLUSS = { x: 351.58, z: -2.3, rot: 0.291, half: [7.1, 1.55], wide: 0.42 };
const [L, W] = SLUSS.half, IN = [L - SLUSS.wide, W - SLUSS.wide], WATER = 0.05, LOW = 0.42, HIGH = 0.62, SLAB = 0.2; // m above the setts: water, the coping's two levels, how thick it is
const JETS = [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5];
/** The feet of the flagpoles, x, z in the world. */
export const FLAGPOLES = [[361.3, -7.6], [364.55, -8.1], [366.45, -5.5], [365.35, -2.3], [362.1, -2.1], [360.2, -4.7]];
const POLE = 9.6;

const RIVEN = ['#8b685c', '#926f62', '#977668', '#9b7d6f', '#a08577', '#a48d80', '#a89588', '#aa9b8e'], SAWN = ['#877068', '#8f786e', '#80685f', '#8f7f75']; // the coping from red to cream
const MORTAR = '#a19c93';
const FLOOR = paint('#41312a', KIND.water + 64); // the red floor seen through it; no lamp shines into it at night
const WHITE = '#eceae4', GILT = '#c79a3a', CABINET = '#4a4a47';
const pick = (list, a, b) => list[Math.floor(hash(a, b) * list.length)];
/** Red runs into cream in clouds of a hand's breadth, each stone lighter or darker as a whole. */
const cloud = (a, b, seed) => {
  const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, q = (x, y) => hash(x + 7 * seed, y + 3), mix = (x, y, t) => x + (y - x) * t;
  const k = 0.55 * mix(mix(q(i, j), q(i + 1, j), u), mix(q(i, j + 1), q(i + 1, j + 1), u), v) + 0.33 * hash(seed, 9) + 0.12 * hash(a * 5, b * 3 + seed);
  return RIVEN[Math.min(RIVEN.length - 1, Math.floor(k * RIVEN.length))];
};

/** A stone of the coping: sides in the layers of the sandstone, the top riven, so that no two spots are level. */
function riven(p, x0, x1, z0, z1, top, seed) {
  const nx = Math.max(2, Math.round((x1 - x0) / 0.09)), nz = Math.max(2, Math.round((z1 - z0) / 0.09)), tone = hash(seed, 1);
  const step = (i, j) => 0.022 * hash(Math.floor((i + 3 * tone) / 2.7), Math.floor(j / 1.6) + seed) + 0.012 * hash(i + seed, j); // broad flakes and small ones
  const P = (i, j) => { // the edge is broken too
    const edge = (k, n) => (k === 0 ? 1 : k === n ? -1 : 0) * 0.016 * hash(i * 7 + j, seed);
    return [x0 + ((x1 - x0) * i) / nx + edge(i, nx), top - step(i, j) - (i % nx && j % nz ? 0 : 0.014), z0 + ((z1 - z0) * j) / nz + edge(j, nz)];
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const [a, b, c, d] = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)];
    p.tris([...a, ...b, ...c, ...a, ...c, ...d], cloud(i / 3.3, j / 2.2, seed));
  }
  const y0 = top - SLAB, round = [...Array.from({ length: nx }, (_, i) => [i, nz]), ...Array.from({ length: nz }, (_, j) => [nx, nz - j]), ...Array.from({ length: nx }, (_, i) => [nx - i, 0]), ...Array.from({ length: nz }, (_, j) => [0, j])];
  round.forEach((at, k) => {
    const a = P(...at), b = P(...round[(k + 1) % round.length]);
    for (let l = 0; l < 4; l++) { // the layers
      const y = (q, t) => q[1] + (y0 - q[1]) * t, t0 = l / 4, t1 = (l + 1) / 4, A = [a[0], y(a, t0), a[2]], B = [b[0], y(b, t0), b[2]], C = [b[0], y(b, t1), b[2]], D = [a[0], y(a, t1), a[2]];
      p.tris([...A, ...D, ...C, ...A, ...C, ...B], cloud(k / 9, l * 1.4 + 20, seed));
    }
  });
}

/** Walls from u0 to u1 along the basin: sawn slabs below, coping above. `along`: does it run along x? */
function wall(p, along, u0, u1, v0, v1, top, seed) {
  const box = (a, b, y0, y1, c, d, hex) => (along ? p.block(a, b, y0, y1, c, d, hex) : p.block(c, d, y0, y1, a, b, hex)), under = top - SLAB;
  const courses = top > LOW ? [-0.45, LOW - SLAB, under] : [-0.45, under];
  box(u0 + 0.02, u1 - 0.02, -0.45, under - 0.001, v0 + 0.03, v1 - 0.03, MORTAR);
  courses.slice(1).forEach((y1, c) => {
    const n = Math.max(1, Math.round((u1 - u0) / 0.62)), d = (u1 - u0) / n;
    for (let i = 0; i < n; i++) box(u0 + i * d + 0.005, u0 + (i + 1) * d - 0.005, courses[c], y1 - 0.012, v0 + 0.02, v1 - 0.02, pick(SAWN, i + seed, c));
  });
  const n = Math.max(1, Math.round((u1 - u0) / 1.05)), cuts = Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * (i + (i % n ? 0.3 * (hash(i, seed) - 0.5) : 0))) / n);
  for (let i = 0; i < n; i++) { const a = cuts[i] + 0.006, b = cuts[i + 1] - 0.006; if (along) riven(p, a, b, v0, v1, top, seed + i); else riven(p, v0, v1, a, b, top, seed + i); }
}

export function buildBasin(p) {
  for (const e of [-1, 1]) {
    const [v0, v1] = e > 0 ? [IN[1], W] : [-W, -IN[1]];
    wall(p, true, -L, 0, v0, v1, HIGH, 20 + e * 10);
    wall(p, true, e > 0 ? 0 : 0.34, L, v0, v1, LOW, 50 + e * 10);
  }
  p.block(0, 0.34, -0.45, 0.17, -W + 0.02, -IN[1], SAWN[0]); // on the north side a gap at the step, with a low sill
  wall(p, false, -IN[1], IN[1], -L, -IN[0], HIGH, 80);
  wall(p, false, -IN[1], IN[1], IN[0], L, LOW, 90);
  p.block(L + 0.02, L + 0.34, -0.2, 0.44, -1.3, -0.78, CABINET); p.block(L + 0.01, L + 0.36, 0.44, 0.46, -1.32, -0.76, '#5b5b57'); // the switches of the pump
  p.bare(...rect(-L, L, -W, W));
}

export const buildBasinWater = (p) => {
  p.block(-IN[0], IN[0], WATER - 0.1, WATER, -IN[1], IN[1], FLOOR);
  for (const x of JETS) p.cyl(0.03, 0.03, 0.12, 10, CABINET, x, WATER + 0.03, 0);
};

/** Six low jets, white with air: thick at the foot, breaking up at the top. */
export function basinJets() {
  const drops = new Drops();
  for (const x of JETS) {
    drops.jet({ from: [x, WATER + 0.06, 0], speed: [0, 2.8, 0], floor: WATER }, 420, 0.027, 0.085);
    drops.splash([x, WATER, 0], 60, 0.3, 0.08);
  }
  return drops;
}

/** A tapering white pole with a gilt ball, its halyard, and the steel shoe it is folded down with. */
export function buildFlagpoles(p) {
  FLAGPOLES.forEach(([x, z], i) => {
    const u = x - FLAGPOLES[0][0], v = z - FLAGPOLES[0][1], y = p.ground(u, v), a = 0.9 * i, c = 0.075 * Math.cos(a), s = 0.075 * Math.sin(a);
    p.limb([u, y - 0.2, v], [u, y + POLE, v], 0.062, 0.032, WHITE, 14);
    p.cyl(0.1, 0.115, 0.34, 14, '#8f9496', u, y + 0.12, v);
    p.cyl(0.06, 0.03, 0.05, 12, GILT, u, y + POLE + 0.02, v); p.limb([u, y + POLE + 0.04, v], [u, y + POLE + 0.16, v], 0.065, 0.065, GILT, 12);
    p.limb([u + c, y + 1.3, v + s], [u + c, y + POLE - 0.05, v + s], 0.005, 0.005, '#d8d8d4', 4); p.block(u + c - 0.02, u + c + 0.02, y + 1.2, y + 1.36, v + s - 0.02, v + s + 0.02, '#8f9496');
  });
}

/** `sites`: what createSites() returned, without floodlights. */
export function addSlussplatsen(ctx, { group, site, solid }) {
  const { THREE, materials } = ctx, { x, z, rot } = SLUSS, c = Math.cos(rot), s = Math.sin(rot);
  const ring = Float64Array.from(rect(-L, L, -W, W).flatMap(([u, v]) => [x + u * c + v * s, z - u * s + v * c]));
  ctx.addCollider(ring, 'landmark');
  const basin = site('Slussplatsen, basin', x, z, rot, ring, buildBasin, (mean, max) => max);
  basin.material = materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), 'plaster-rough', { relief: 0.7 });
  group.add(waterMesh(ctx, basinJets(), site('Slussplatsen, water', x, z, rot, ring, buildBasinWater, () => basin.position.y), { colour: 'vec3(0.34, 0.27, 0.2)' }));
  const feet = FLAGPOLES.map(([px, pz]) => solid(px, pz, 0.13, 8)), [px, pz] = FLAGPOLES[0];
  site('Slussplatsen, flagpoles', px, pz, 0, feet[0], buildFlagpoles);
}
