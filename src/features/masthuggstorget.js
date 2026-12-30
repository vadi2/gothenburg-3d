// What stands in the garden on Masthuggstorget (T39): granite kerbs round the beds and the lawns, low black rails towards the round, a rail of planks outside the southern
// hedge, hedges and bushes. Where: src/yards/masthuggstorget.js. The masts in the middle are in landmarks-city/masterna.js.
import { BoxGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pointInRing } from '../core/geo.js';
import { BEDS, HEDGES, LAWNS, ROUND } from '../yards/masthuggstorget.js';

const KERB = '#a8a399', IRON = '#2b2d2f', WOOD = '#8c8071';
const HEDGE = { wide: 1.1, h: 1.05 }, BUSH = { wide: 1.15, h: 0.7 };
const POST = 1.6, KERB_H = 0.1; // m between the posts of a rail; the height of a kerb

const tinted = (g, hex) => {
  const { r, g: green, b } = new Color(hex);
  g.deleteAttribute('uv');
  return g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => [r, green, b]).flat(), 3));
};
const pairs = (line, closed) => (closed ? line : line.slice(0, -1)).map((a, i) => [a, line[(i + 1) % line.length]]);
const middle = (ring) => ring.reduce(([x, z], p) => [x + p[0] / ring.length, z + p[1] / ring.length], [0, 0]);
const fromRound = ([x, z]) => Math.hypot(x - ROUND.x, z - ROUND.z);

const toEdge = (x, z, ring) => Math.min(...pairs(ring, true).map(([a, b]) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}));

/** The planting of a bed: rows along its edge, one behind the other, of short pieces that all lie so deep in it, so that nothing grows over the kerb. */
function rowsIn(ring) {
  const out = [], within = (deep) => ([x, z]) => pointInRing(x, z, ring.flat()) && toEdge(x, z, ring) > deep - 0.12;
  for (const deep of [0.72, 1.7, 2.7, 3.7]) { // m from the kerb
    for (const [a, b] of pairs(ring, true)) {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / 1.1)), side = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long].map((v) => v * deep);
      const at = (k, s) => [a[0] + ((b[0] - a[0]) * k) / n + side[0] * s, a[1] + ((b[1] - a[1]) * k) / n + side[1] * s];
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const piece = [at(i, s), at(i + 1, s)]; if ([...piece, middle(piece)].every(within(deep))) out.push(piece); }
    }
  }
  return out;
}

export default {
  name: 'masthuggstorget',
  order: 41,
  init(ctx) {
    const parts = [], high = ctx.heightAt;
    /** Boxes from a to b that follow the ground: `y` above it, `h` high, `w` wide. */
    const along = ([ax, az], [bx, bz], w, y, h, hex, step = 1.2) => {
      const long = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(long / step)), l = long / n, turn = Math.atan2(bx - ax, bz - az);
      for (let i = 0; i < n; i++) {
        const at = (k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n], y0 = high(...at(i)), y1 = high(...at(i + 1)), [x, z] = at(i + 0.5);
        parts.push(tinted(new BoxGeometry(w, h, Math.hypot(l, y1 - y0) + 0.02), hex).rotateX(-Math.atan2(y1 - y0, l)).rotateY(turn).translate(x, (y0 + y1) / 2 + y + h / 2, z));
      }
    };
    const rail = (line, y, h, w, hex) => {
      for (const [a, b] of pairs(line)) {
        along(a, b, w, y, h, hex, POST);
        const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / POST));
        for (let i = 0; i < n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n; parts.push(tinted(new BoxGeometry(w, y + 0.3, w).translate(x, high(x, z) + (y - 0.3) / 2, z), hex)); }
      }
    };
    for (const ring of [...BEDS, ...LAWNS]) for (const [a, b] of pairs(ring, true)) along(a, b, 0.14, -0.2, 0.2 + KERB_H, KERB);
    for (const bed of BEDS) {
      const near = bed.map((p) => fromRound(p) < ROUND.outer + 0.6), first = near.findIndex((v, i) => v && !near[(i || bed.length) - 1]);
      const line = [...bed.slice(first), ...bed.slice(0, first)].filter((p) => fromRound(p) < ROUND.outer + 0.6);
      rail(line.map(([x, z]) => { const k = 1 + 0.25 / fromRound([x, z]); return [ROUND.x + (x - ROUND.x) * k, ROUND.z + (z - ROUND.z) * k]; }), 0.42, 0.05, 0.05, IRON);
    }
    const outside = (line, d) => line.map(([x, z]) => { const k = 1 + d / fromRound([x, z]); return [ROUND.x + (x - ROUND.x) * k, ROUND.z + (z - ROUND.z) * k]; });
    const fence = outside(HEDGES[1], HEDGE.wide / 2 + 0.25);
    rail(fence, 0.55, 0.12, 0.07, WOOD);
    for (const [a, b] of pairs(outside(HEDGES[1], HEDGE.wide / 2 + 0.5))) along(a, b, 0.16, -0.2, 0.2 + KERB_H, KERB);

    const things = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true }));
    things.name = 'masthuggstorget';
    things.castShadow = things.receiveShadow = true;
    ctx.scene.add(things);

    const row = ([[ax, az], [bx, bz]], kind, { wide, h }, n) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind, luck: (n * 0.382) % 1 });
    const hedges = HEDGES.flatMap((line) => pairs(line).map((p) => row(p, 'hedge', HEDGE, 0.5)));
    const bushes = BEDS.flatMap(rowsIn).map((p, n) => row(p, 'shrubs', BUSH, n));
    (ctx.gardenHedges ??= []).push(...hedges, ...bushes);
    // Solid for the bike, and no wall for the camera.
    const line = (r) => ({ len }) => [[0, 0.3 - len / 2, 0, len / 2 - 0.3, r]];
    ctx.posts.push({ kind: 'planting', items: hedges, shade: [], parts: line(0.4) }, { kind: 'planting', items: bushes, shade: [], parts: line(0.3) });
  },
};
