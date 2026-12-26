// The fences of the race track in Åby, Mölndal (T59). Outside, as its maker describes it: panels of wire on a low wall of concrete round the whole track, with a rail of larch along the top.
// Inside a white rail on posts, guessed. Both have openings at the two bends. The ground: src/yards/far/aby-track.js. docs/reference/aby-east.md
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { INNER, OUTER } from '../yards/aby-track.js';
import { wireTexture } from '../yards/preschool.js';

const STEP = 2.5, WALL = 0.45, WIRE = 1.05, WHITE_RAIL = 1.05, MESH = 0.4; // m: from post to post; heights; what one picture of the wire covers
const GATES = [[2235.9, 6204.9], [1824.3, 6347.4], [2214.8, 6215.5], [1838, 6341]], GATE = 7; // m round them nothing stands
const SHEDS = [[1846.5, 6398.5, 5], [1872.5, 6421, 6], [1884.5, 6427, 4]]; // x, z, m: they stand in the line of the fence, which stops at their walls
const colour = (hex) => new THREE.Color(hex).toArray(), CONCRETE = colour('#a39d92'), LARCH = colour('#9a7550'), STEEL = colour('#6d7270'), WHITE = colour('#e6e6e0');

export default {
  name: 'aby-track',
  order: 41,
  init(ctx) {
    ctx.later('aby-track', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      const high = ctx.terrain?.drawnAt; // the ground out there as it is drawn
      if (!high) throw new Error('no ground beyond the map');
      await add(build(ctx, high));
    }, { standard: true });
  },
};

function build(ctx, high) {
  const parts = [], pos = [], uv = [], index = [];
  /** A box between two points on the ground, `wide` and `high`, its lower side `up` above it. It leans with the ground. */
  const bar = (a, b, wide, high, up, rgb) => {
    const g = new THREE.BoxGeometry(wide, high, Math.hypot(b[0] - a[0], b[2] - a[2])), p = g.attributes.position;
    g.rotateY(Math.atan2(b[0] - a[0], b[2] - a[2])).translate((a[0] + b[0]) / 2, up + high / 2, (a[2] + b[2]) / 2);
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (Math.hypot(p.getX(i) - a[0], p.getZ(i) - a[2]) < Math.hypot(p.getX(i) - b[0], p.getZ(i) - b[2]) ? a[1] : b[1]));
    g.deleteAttribute('uv');
    parts.push(g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: p.count * 3 }, (_, i) => rgb[i % 3]), 3)));
  };
  const post = ([x, y, z], wide, high, rgb) => bar([x - wide / 2, y, z], [x + wide / 2, y, z], wide, high + 0.3, -0.3, rgb);
  const panel = (a, b, from, to) => {
    const n = pos.length / 3, long = Math.hypot(b[0] - a[0], b[2] - a[2]) / MESH, high = (to - from) / MESH;
    pos.push(a[0], a[1] + from, a[2], b[0], b[1] + from, b[2], b[0], b[1] + to, b[2], a[0], a[1] + to, a[2]);
    uv.push(0, 0, long, 0, long, high, 0, high); index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  /** Steps along a ring, and what `make` puts on each; nobody rides through it. */
  const along = (ring, make) => ring.forEach(([x0, z0], i) => {
    const [x1, z1] = ring[(i + 1) % ring.length], long = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(long / STEP));
    const at = (k) => { const x = x0 + ((x1 - x0) * k) / n, z = z0 + ((z1 - z0) * k) / n; return [x, high(x, z), z]; };
    const ox = ((z1 - z0) / long) * 0.12, oz = ((x0 - x1) / long) * 0.12;
    for (let k = 0; k < n; k++) {
      const a = at(k), b = at(k + 1);
      if ([...GATES, ...SHEDS].some(([x, z, r = GATE]) => Math.hypot((a[0] + b[0]) / 2 - x, (a[2] + b[2]) / 2 - z) < r)) continue;
      make(a, b);
      ctx.addCollider(Float64Array.of(a[0] + ox, a[2] + oz, b[0] + ox, b[2] + oz, b[0] - ox, b[2] - oz, a[0] - ox, a[2] - oz), 'landmark');
    }
  });
  along(OUTER, (a, b) => {
    bar(a, b, 0.22, WALL + 0.4, -0.4, CONCRETE);
    post(a, 0.06, WALL + WIRE, STEEL);
    panel(a, b, WALL, WALL + WIRE);
    bar(a, b, 0.16, 0.06, WALL + WIRE, LARCH);
  });
  along(INNER, (a, b) => { post(a, 0.07, WHITE_RAIL, WHITE); bar(a, b, 0.07, 0.11, WHITE_RAIL - 0.08, WHITE); });

  const wires = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)).setIndex(index);
  wires.computeVertexNormals();
  const fence = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
  const wire = new THREE.Mesh(wires, new THREE.MeshLambertMaterial({ map: wireTexture(THREE), color: '#5f6563', transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  fence.name = 'aby-track'; wire.name = 'aby-track-wire';
  fence.castShadow = fence.receiveShadow = true;
  for (const m of [fence, wire]) m.matrixAutoUpdate = false;
  return new THREE.Group().add(fence, wire);
}
