// The side of the land at the outer edge of the map, where outskirts.bin ends: a cut through turf and earth. Without it one looks from beyond the edge, or from low in the air, under the last houses, whose walls go down below
// the lawn. None along the sea and the lakes, where the water goes on to the edge.
import { landBeyond } from '../core/land-beyond.js';

const STEP = 4;      // m between two points: the ground is drawn in squares of 48 m, in places with more in them
const OUT = 0.15;    // m it stands outside the edge: the walls of houses cut off there stand on the edge itself
const DEEP = 7;      // m: no wall goes further down below the ground beside it
const LAYERS = [[0, '#4c4a30'], [0.35, '#5a4d3b'], [DEEP, '#6f6558']]; // m below the edge, and the colour there

export default {
  name: 'land-edge',
  order: 13,
  init(ctx) {
    if (!ctx.outskirtsComing) return; // no land out there
    ctx.later('land-edge', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.beyond) return;
      const edge = edgeOf(await landBeyond()), [[west, north]] = edge, [east, south] = edge[edge.length >> 1]; // two corners across from each other
      const inside = (v, from, to) => Math.min(Math.max(v, from + 0.5), to - 0.5); // m: on the very edge a lake may or may not count
      const wet = (x, z) => ctx.blockedAt(inside(x, west, east), inside(z, north, south))?.kind === 'water';
      const mesh = new ctx.THREE.Mesh(geometry(ctx.THREE, edge, ctx.terrain.surfaceAt, wet), new ctx.THREE.MeshLambertMaterial({ vertexColors: true }));
      mesh.name = 'land-edge';
      mesh.matrixAutoUpdate = false;
      mesh.userData.noTile = true; // it goes all the way round
      await add(mesh);
    }, { standard: true });
  },
};

/** [x, z] every STEP m round the land and back to the first, clockwise on the map: whoever walks along it has the land on the right. */
export function edgeOf({ x0, z0, cols, rows, cell }) {
  const x1 = x0 + (cols - 1) * cell, z1 = z0 + (rows - 1) * cell, corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]], points = [[x0, z0]];
  corners.slice(1).forEach(([bx, bz], i) => {
    const [ax, az] = corners[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / STEP);
    for (let k = 1; k <= n; k++) points.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]);
  });
  return points;
}

export function geometry(THREE, edge, heightAt, wet) {
  const pos = [], nor = [], col = [], idx = [], colours = LAYERS.map(([, c]) => new THREE.Color(c).toArray()), many = LAYERS.length;
  const tops = edge.map(([x, z]) => (wet(x, z) ? null : heightAt(x, z)));
  for (let i = 1; i < edge.length; i++) {
    if (tops[i - 1] === null || tops[i] === null) continue;
    const [[ax, az], [bx, bz]] = [edge[i - 1], edge[i]], l = Math.hypot(bx - ax, bz - az), nx = (bz - az) / l, nz = (ax - bx) / l, at = pos.length / 3; // nx, nz: away from the land
    for (const [x, z, top] of [[ax, az, tops[i - 1]], [bx, bz, tops[i]]]) LAYERS.forEach(([down], k) => {
      pos.push(x + nx * OUT, top - down, z + nz * OUT);
      nor.push(nx, 0, nz);
      col.push(...colours[k]);
    });
    for (let k = 0; k < many - 1; k++) idx.push(at + k, at + many + k, at + k + 1, at + many + k, at + many + k + 1, at + k + 1);
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list] of Object.entries({ position: pos, normal: nor, color: col })) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  return g.setIndex(idx);
}
