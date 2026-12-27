// What is paved round the homes beyond the old edge: drives, lanes between rows, car parks, patios and paths, read off the city's survey and its photo from the air (pipeline/far_drives.py, public/data/far-paving.json).
// In squares of CELL m, one mesh of asphalt and one of slabs each, which are drawn only from nearby. The streets of outskirts.js lie on top of it.
import { distSqToSegment, pointInRing, ringBounds, triangulateRings } from '../core/geo.js';
import { onGrid } from '../core/height-field.js';
import { Grid } from '../core/spatial.js';
import { YARD } from '../yards/far.js';
import { cut } from './far-yards.js';
import { linesOf, streetMaterial } from './outskirts.js';

const CELL = 400, SEEN = 2200; // m
const SLABS = ['#858179', '#8c867b', '#7d7972']; // their colours, by lot
const COURT = 0.2; // m above the ground, as in far-yards.js
const CLEAR = 1.5; // m beside it without a tree
const HEDGE = 0.5, TRUNK = 0.75; // m from its middle that no path comes nearer
const EDGES = ['wall', 'blocks', 'fence', 'steel', 'railing', 'hedge'];
const PATH = 1.2, AHEAD = 14, ASIDE = 9, OUT = 1.4, STEP = 0.5; // m: how wide a path to a door is, how long at most straight on and after a bend, how far before the door that bend is, and how fine it looks for its way

/** The pieces of far-paving.json: { kind: 0 asphalt or 1 slabs, rings: [x, z, ...] in m, the first the outline and the others holes }. */
export const piecesOf = ({ unit, paving }) => paving.map(([kind, ...rings]) => ({ kind, rings: rings.map((ring) => {
  const xz = new Float64Array(ring.length);
  for (let i = 0; i < ring.length; i++) xz[i] = (i > 1 ? xz[i - 2] : 0) + ring[i] * unit;
  return xz;
}) }));

/** The walls, fences and hedges of plot-edges.json: [[x, z], ...] in m each. A wall says first how high it is. */
const surveyedLines = (districts) => Object.values(districts).flatMap((d) => EDGES.flatMap((kind) => (d[kind] ?? []).map((p) => {
  const line = [];
  for (let i = p.length % 2; i < p.length; i += 2) line.push([p[i] / 10, -p[i + 1] / 10]);
  return line;
})));

export default {
  name: 'far-paving',
  order: 62, // after far-yards.js, whose farPaved() it goes on
  init(ctx) {
    if (!ctx.outskirtsBuilding) return; // no ground there
    const grid = new Grid(40), listed = ctx.farPaved;
    const on = (x, z) => grid.at(x, z).some(([xz, ...holes]) => pointInRing(x, z, xz) && !holes.some((h) => pointInRing(x, z, h)));
    const lay = (rings) => { const { minx, minz, maxx, maxz } = ringBounds(rings[0]); grid.insert(rings, minx, minz, maxx, maxz); };
    ctx.onFarPaving = on;
    ctx.farPaved = (x, z) => !!listed?.(x, z) || on(x, z) || on(x + CLEAR, z) || on(x - CLEAR, z) || on(x, z + CLEAR) || on(x, z - CLEAR);
    /** Outskirts waits for this before it plants its trees. */
    ctx.farPaving = ctx.load('far-paving').then((data) => {
      const pieces = piecesOf(data);
      for (const { rings } of pieces) lay(rings);
      return pieces;
    }).catch((err) => { console.warn('[far-paving] lawn up to the doors:', err.message); return []; });
    ctx.later('far-paving', async ({ add, pause, until }) => {
      const pieces = await ctx.farPaving;
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
      let paths = 0;
      const { THREE } = ctx, group = new THREE.Group(), cells = new Map(), over = { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 };
      group.name = 'far-paving';
      if (ctx.farHouses) {
        const doors = await ctx.farEntrances;
        const mapped = pieces.length, hedges = new Grid(20), trunks = new Grid(20);
        for (const [x, z] of ctx.edgeTrees ?? []) trunks.insert([x, z], x - TRUNK, z - TRUNK, x + TRUNK, z + TRUNK);
        const lines = await ctx.load('far-hedges').then(linesOf, () => []);
        const fences = await ctx.load('plot-edges').then(surveyedLines, () => []);
        for (const line of [...lines, ...fences.filter(([[x, z]]) => !onGrid(ctx.terrain, x, z))]) for (let i = 1; i < line.length; i++) { // no path goes through one
          const [[ax, az], [bx, bz]] = [line[i - 1], line[i]];
          hedges.insert([ax, az, bx, bz], Math.min(ax, bx) - HEDGE, Math.min(az, bz) - HEDGE, Math.max(ax, bx) + HEDGE, Math.max(az, bz) + HEDGE);
        }
        const blocked = (x, z) => ctx.blockedAt(x, z) || hedges.at(x, z).some((s) => distSqToSegment(x, z, ...s) < HEDGE ** 2) || trunks.at(x, z).some(([a, b]) => Math.hypot(a - x, b - z) < TRUNK);
        const lead = async (list, paved, near) => {
          for (let i = 0; i < list.length; i += 2) {
            const x = list[i], z = list[i + 1], ring = near(x, z) && pathTo(x, z, paved, blocked);
            if (ring) { pieces.push({ kind: 1, rings: [ring] }); lay([ring]); } // the path to the next door may end at this one
            if (i % 100 === 0) await pause();
          }
        };
        await lead(doors, on, (x, z) => grid.near(x, z, AHEAD).length);
        // The houses of the city's own map beyond the height grid: their drives and yards are those of src/yards/far
        await ctx.buildings?.ready;
        await lead(ctx.buildings?.entrances ?? [], (x, z) => on(x, z) || ctx.farLaid?.(x, z), (x, z) => !onGrid(ctx.terrain, x, z));
        paths = pieces.length - mapped;
      }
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
      ctx.stats.farPaths = paths;
    }, { standard: true });
  },
};

/** The outline of the path from a door to the nearest paving that nothing stands before, or null: `on` and `blocked` tell what is paved and what is built. */
export function pathTo(x, z, on, blocked) {
  let nx = 0, nz = 0;
  for (let a = 0; a < 6.28; a += Math.PI / 12) if (!blocked(x + 0.5 * Math.cos(a), z + 0.5 * Math.sin(a))) { nx += Math.cos(a); nz += Math.sin(a); }
  const len = Math.hypot(nx, nz);
  if (len < 1) return null; // no way out is known
  nx /= len; nz /= len;
  if (on(x + nx * 0.8, z + nz * 0.8)) return null;
  const shut = (px, pz, dx, dz, d) => [-0.7, 0.7].some((s) => blocked(px + dx * d - dz * s, pz + dz * d + dx * s));
  const reach = (px, pz, dx, dz, most) => {
    for (let d = STEP; d <= most; d += STEP) {
      if (shut(px, pz, dx, dz, d)) return 0;
      if (on(px + dx * d, pz + dz * d)) return d + STEP;
    }
    return 0;
  };
  const straight = reach(x, z, nx, nz, AHEAD), half = PATH / 2;
  const side = (px, pz, dx, dz, s) => [px - dz * s, pz + dx * s];
  const outline = (...at) => [...at.flatMap((p) => side(...p, half)), ...at.reverse().flatMap((p) => side(...p, -half))];
  if (straight) return outline([x, z, nx, nz], [x + nx * straight, z + nz * straight, nx, nz]);
  for (let d = STEP; d < OUT + STEP; d += STEP) if (shut(x, z, nx, nz, Math.min(d, OUT))) return null; // up to the bend
  const px = x + nx * OUT, pz = z + nz * OUT;
  let best = null;
  for (let turn = -7; turn <= 7; turn++) { // up to 105 degrees to either side
    const a = Math.atan2(nz, nx) + turn * Math.PI / 12, d = reach(px, pz, Math.cos(a), Math.sin(a), best ? best.d - STEP : ASIDE);
    if (d) best = { d, dx: Math.cos(a), dz: Math.sin(a) };
  }
  if (!best) return null;
  const { d, dx, dz } = best, mx = nx + dx, mz = nz + dz, fit = 2 / (mx * mx + mz * mz); // the corner points of a bend lie on its bisector
  return outline([x, z, nx, nz], [px, pz, mx * fit, mz * fit], [px + dx * d, pz + dz * d, dx, dz]);
}

/** One geometry of all these pieces, on the ground as it is drawn. */
function geometryOf(THREE, list, kind, high) {
  const pos = [], colour = [], index = [], tones = SLABS.map((c) => new THREE.Color(c).toArray().map((v) => Math.round(v * 255)));
  for (const rings of list) {
    const known = new Map(), tone = tones[Math.abs(Math.round(rings[0][0] * 7 + rings[0][1] * 13)) % tones.length]; // triangles share their corners
    for (const [x, , z] of cut(triangulateRings(rings.map((r) => Array.from(r, (v, i) => (i % 2 ? -v : v) * 10)), 0))) {
      const key = `${x} ${z}`;
      let i = known.get(key);
      if (i === undefined) {
        known.set(key, i = pos.length / 3);
        pos.push(x, high(x, z) + (kind ? COURT : YARD), z);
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
  if (kind) g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(colour), 3, true)); else g.setAttribute('lane', new THREE.BufferAttribute(new Int8Array(n * 3), 3)); // no paint on it
  g.computeBoundingSphere();
  return g;
}
