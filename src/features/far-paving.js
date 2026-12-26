// What is paved round the homes beyond the old edge: drives, lanes between rows, car parks, patios and paths, read off the city's survey and its photo from the air (pipeline/far_paving.py, public/data/far-paving.json).
// In squares of CELL m, one mesh of asphalt and one of slabs each, which are drawn only from nearby. The streets of outskirts.js lie on top of it.
import { pointInRing, ringBounds, triangulateRings } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { COURT, LIFT, cut } from './far-yards.js';
import { streetMaterial } from './outskirts.js';

const CELL = 400, SEEN = 2200; // m
const SLABS = ['#a19d94', '#aaa396', '#99948c']; // their colours, by lot
const CLEAR = 1.5; // m beside it without a tree

/** The pieces of far-paving.json: { kind: 0 asphalt or 1 slabs, rings: [x, z, ...] in m, the first the outline and the others holes }. */
export const piecesOf = ({ unit, paving }) => paving.map(([kind, ...rings]) => ({ kind, rings: rings.map((ring) => {
  const xz = new Float64Array(ring.length);
  for (let i = 0; i < ring.length; i++) xz[i] = (i > 1 ? xz[i - 2] : 0) + ring[i] * unit;
  return xz;
}) }));

export default {
  name: 'far-paving',
  order: 62, // after far-yards.js, whose farPaved() it goes on
  init(ctx) {
    if (!ctx.outskirtsBuilding) return; // no ground there
    const grid = new Grid(40), listed = ctx.farPaved;
    const on = (x, z) => grid.at(x, z).some(([xz, ...holes]) => pointInRing(x, z, xz) && !holes.some((h) => pointInRing(x, z, h)));
    ctx.farPaved = (x, z) => !!listed?.(x, z) || on(x, z) || on(x + CLEAR, z) || on(x - CLEAR, z) || on(x, z + CLEAR) || on(x, z - CLEAR);
    /** Outskirts waits for this before it plants its trees. */
    ctx.farPaving = ctx.load('far-paving').then((data) => {
      const pieces = piecesOf(data);
      for (const { rings } of pieces) { const { minx, minz, maxx, maxz } = ringBounds(rings[0]); grid.insert(rings, minx, minz, maxx, maxz); }
      return pieces;
    }).catch((err) => { console.warn('[far-paving] lawn up to the doors:', err.message); return []; });
    ctx.later('far-paving', async ({ add, pause, until }) => {
      const pieces = await ctx.farPaving;
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
      const { THREE } = ctx, group = new THREE.Group(), cells = new Map(), over = { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 };
      group.name = 'far-paving';
      const materials = [Object.assign(streetMaterial(THREE), over), ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true, ...over }), 'granite-slabs')];
      for (const { kind, rings } of pieces) {
        const key = `${kind},${Math.floor(rings[0][0] / CELL)},${Math.floor(rings[0][1] / CELL)}`;
        if (!cells.has(key)) cells.set(key, { kind, list: [] });
        cells.get(key).list.push(rings);
      }
      for (const { kind, list } of cells.values()) {
        const mesh = new THREE.Mesh(geometryOf(THREE, list, kind, ctx.terrain.drawnAt), materials[kind]);
        mesh.name = kind ? 'far-paving-slabs' : 'far-paving-asphalt';
        mesh.matrixAutoUpdate = false;
        mesh.receiveShadow = true;
        mesh.visible = false;
        group.add(mesh);
        await pause();
      }
      await add(group);
      ctx.onUpdate(() => { for (const m of group.children) m.visible = m.geometry.boundingSphere.distanceToPoint(ctx.camera.position) < SEEN; }, 'far-paving');
      ctx.stats.farPaving = pieces.length;
    }, { standard: true });
  },
};

/** One geometry of all these pieces, on the ground as it is drawn. */
function geometryOf(THREE, list, kind, high) {
  const pos = [], colour = [], index = [], tones = SLABS.map((c) => new THREE.Color(c).toArray());
  for (const rings of list) {
    const known = new Map(), tone = tones[Math.abs(Math.round(rings[0][0] * 7 + rings[0][1] * 13)) % tones.length]; // triangles share their corners
    for (const [x, , z] of cut(triangulateRings(rings.map((r) => Array.from(r, (v, i) => (i % 2 ? -v : v) * 10)), 0))) {
      const key = `${x} ${z}`;
      let i = known.get(key);
      if (i === undefined) {
        known.set(key, i = pos.length / 3);
        pos.push(x, high(x, z) + (kind ? COURT : LIFT), z);
        if (kind) colour.push(...tone);
      }
      index.push(i);
    }
  }
  const g = new THREE.BufferGeometry(), n = pos.length / 3, up = new Int8Array(n * 3);
  for (let i = 1; i < up.length; i += 3) up[i] = 127;
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(up, 3, true));
  if (kind) g.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3)); else g.setAttribute('lane', new THREE.BufferAttribute(new Int8Array(n * 3), 3)); // no paint on it
  g.computeBoundingSphere();
  return g;
}
