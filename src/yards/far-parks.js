// Ponds, lakes and brooks beyond the city's own streets, and the golf course at Hökälla: far-parks.json, made by pipeline/far_parks.py.
// outskirts.js lays the water and plants the trees, far-yards.js lays the mown ground and the paths.
import { flatToXZArray, triangulateRings } from '../core/geo.js';
import { area, trees } from './far-cemeteries.js';

const LIFT = 0.12;               // m above the ground as it is drawn
const LAKE = [1, 0.2, 0], BROOK = [0.6, 0, 0]; // kinds of water, as features/water.js has them in the colour: still and dark, and running
const TWIST = 0.4;               // m that a corner of a square of the ground lies off the plane of the other three
const NOTHING = { waters: [], land: [], ground: [], paths: [], trees: [] };
const reads = new WeakMap();     // ctx -> what farParks() promised

/** Promises { waters: [{ kind, flats: rings of the layer, rings: [x, z, ...] in m }], land: [area], ground: [[surface, ...rings of the layer]], paths: [rings of the layer], trees: [[x, z, height, evergreen]] }; without the layer all are empty. */
export function farParks(ctx) {
  if (!reads.has(ctx)) reads.set(ctx, ctx.load('far-parks').then(unpack).catch((e) => { console.warn('[data] no ponds and no golf course beyond the city:', e.message); return NOTHING; }));
  return reads.get(ctx);
}

function unpack({ water, land, ground, paths, trees: planted }) {
  return {
    waters: water.map(([kind, ...flats]) => ({ kind, flats, rings: flats.map(flatToXZArray) })),
    land: land.map((flats) => area(flats.map(flatToXZArray))), ground, paths, trees: trees(planted),
  };
}

/**
 * The waters as a geometry for the material of water.js, laid on the ground: cut along the lines of the height grids, where the ground bends.
 * ring, inner: the grid of the land around and the city's in the middle of it, whose lines go on in those of the first; surfaceAt: the ground as it is drawn.
 */
export async function waterGeometry(THREE, waters, ring, inner, surfaceAt, pause) {
  const pos = [], kinds = [], x1 = inner.x0 + (inner.cols - 1) * inner.cell, z1 = inner.z0 + (inner.rows - 1) * inner.cell;
  for (const { kind, flats } of waters) {
    const flat = triangulateRings(flats, 0), from = pos.length;
    for (let i = 0; i < flat.length; i += 9) {
      const corners = [[flat[i], flat[i + 2]], [flat[i + 3], flat[i + 5]], [flat[i + 6], flat[i + 8]]];
      for (const [piece, x, z] of squares(corners, ring)) {
        const city = x >= inner.x0 && z >= inner.z0 && x < x1 && z < z1;
        for (const [part, px, pz] of city ? squares(piece, inner) : [[piece, x, z]]) {
          // A cell of the city's grid is a twisted face: cut finer where it is far from two flat triangles.
          const fine = city && twist(inner, px, pz) > TWIST ? { x0: px, z0: pz, cell: inner.cell / 4 } : null, { cell } = fine ?? (city ? inner : ring);
          for (const [bit, bx, bz] of fine ? squares(part, fine) : [[part, px, pz]]) for (const half of split(bit, ([a, b]) => a - bx + b - bz - cell)) {
            // On the line between the two grids each has a height of its own: ask a hair inside this piece.
            const mx = half.reduce((sum, p) => sum + p[0], 0) / half.length, mz = half.reduce((sum, p) => sum + p[1], 0) / half.length;
            const y = half.map(([a, b]) => surfaceAt(a + (mx - a) * 1e-4, b + (mz - b) * 1e-4) + LIFT);
            for (let k = 2; k < half.length; k++) for (const j of [0, k - 1, k]) pos.push(half[j][0], y[j], half[j][1]);
          }
        }
      }
    }
    for (let i = from; i < pos.length; i += 3) kinds.push(...(kind === 'lake' ? LAKE : BROOK));
    await pause();
  }
  const g = new THREE.BufferGeometry(), up = new Float32Array(pos.length);
  for (let i = 1; i < up.length; i += 3) up[i] = 1;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(up, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(kinds, 3));
  return g;
}

const twist = ({ cols, cell, x0, z0, h }, x, z) => { const i = Math.round((z - z0) / cell) * cols + Math.round((x - x0) / cell); return Math.abs(h[i] - h[i + 1] - h[i + cols] + h[i + cols + 1]); };

/** A convex shape cut along the lines of a grid: [piece, x, z of its square's first corner]. */
function* squares(shape, { x0, z0, cell }) {
  for (const [column, x] of strips(shape, 0, x0, cell)) for (const [piece, z] of strips(column, 1, z0, cell)) yield [piece, x, z];
}

function* strips(shape, axis, first, cell) {
  const v = shape.map((p) => p[axis]), end = Math.max(...v);
  let rest = shape, at = first + Math.floor((Math.min(...v) - first) / cell) * cell;
  for (; at + cell < end; at += cell) {
    const [below, above] = [-1, 1].map((side) => clip(rest, (p) => side * (p[axis] - at - cell)));
    if (below.length > 2) yield [below, at];
    rest = above;
  }
  if (rest.length > 2) yield [rest, at];
}

/** Both sides of the line where `side` is 0. */
const split = (shape, side) => [clip(shape, side), clip(shape, (p) => -side(p))].filter((s) => s.length > 2);

/** What is left of a convex shape where `side`, which is even along every line, is not below 0. */
function clip(shape, side) {
  const out = [];
  shape.forEach((p, i) => {
    const q = shape[(i + 1) % shape.length], a = side(p), b = side(q);
    if (a >= 0) out.push(p);
    if ((a > 0 && b < 0) || (a < 0 && b > 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return out;
}
