// The rails, the sleepers and the loose iron in the railway's store by Malmsjögatan (T28). Where everything lies: yards/rail-store.js. Two shapes, each one instanced mesh.
import { BoxGeometry, Color, ExtrudeGeometry, InstancedMesh, Matrix4, MeshLambertMaterial, Shape, Vector2, Vector3 } from 'three';
import { PARTS, RAILS, SLEEPERS } from '../yards/rail-store.js';

const SEEN = 700;                  // m
const FOOT = 0.15, HIGH = 0.172;   // m: a common rail of 60 kg a metre
const GAP = 0.02, BEARER = 0.1;    // m between the feet of two rails; m: the wood under each layer
const RUST = ['#5f4637', '#6a4d3b', '#4f3a2f', '#70594a', '#62504a'], WOOD = '#5a4c3b';
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** One metre of rail along z, on its foot. */
function rail() {
  const half = [[0.075, 0], [0.075, 0.014], [0.009, 0.036], [0.009, 0.122], [0.036, 0.135], [0.034, HIGH]], shape = new Shape([...half, ...half.toReversed().map(([x, y]) => [-x, y])].map(([x, y]) => new Vector2(x, y)));
  return new ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
}

export default {
  name: 'rail-store',
  order: 21, // before terrain-yards.js, whose goods keep clear of what is solid
  init(ctx) {
    const lists = { rail: [], block: [] }, X = new Vector3(), Y = new Vector3(), Z = new Vector3(), up = new Vector3(0, 1, 0);
    /** From the middle of one end to that of the other, each [x, y, z]; w, h: how much wider and higher than the shape. */
    const lay = (shape, a, b, w, h, colour, light = 1) => {
      Z.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const long = Z.length(); Z.divideScalar(long); X.crossVectors(up, Z).normalize(); Y.crossVectors(Z, X);
      lists[shape].push([new Matrix4().makeBasis(X.multiplyScalar(w), Y.multiplyScalar(h), Z.multiplyScalar(long)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new Color(colour).multiplyScalar(light)]);
    };
    const solid = (x, z, across, along, turn) => { const s = Math.sin(turn), c = Math.cos(turn); ctx.addCollider(Float64Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, k]) => [x + i * across * c + k * along * s, z - i * across * s + k * along * c])), 'landmark'); };

    for (const [[ax, az], [bx, bz], wide, layers] of RAILS) {
      const long = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / long, dz = (bz - az) / long, n = Math.max(2, Math.round(wide / (FOOT + GAP))), low = ctx.heightAt(ax, az) + 0.03, high = ctx.heightAt(bx, bz) + 0.03;
      const at = (along, across, y) => [ax + dx * along + dz * across, low + ((high - low) * along) / long + y, az + dz * along - dx * across];
      for (let j = 0; j < layers; j++) {
        const y = j * (HIGH + BEARER), m = n - (j && j === layers - 1 ? Math.round(n * 0.35 * hash(ax, bz, 1)) : 0); // the uppermost layer is not full
        for (let k = 0; k < Math.max(2, Math.round(long / 3.5)); k++) { const u = long * ((k + 0.5) / Math.max(2, Math.round(long / 3.5))), half = (n * (FOOT + GAP)) / 2 + 0.05; lay('block', at(u, -half, y - (j ? 0 : 0.1)), at(u, half, y - (j ? 0 : 0.1)), 0.1, BEARER + (j ? 0 : 0.1), WOOD, 0.8 + 0.4 * hash(ax + k, az + j, 2)); }
        for (let i = 0; i < m; i++) {
          const r = (k) => hash(ax + i * 1.7, bz + j * 2.3, k), across = (i + 0.5 - n / 2) * (FOOT + GAP), start = 0.5 * r(3), end = long - (r(4) < 0.2 ? 0.35 * long * r(5) : 0.5 * r(5));
          lay('rail', at(start, across, y + BEARER), at(end, across, y + BEARER), 1, 1, RUST[Math.floor(r(6) * RUST.length)], 0.75 + 0.5 * r(7));
        }
      }
      solid((ax + bx) / 2, (az + bz) / 2, (n * (FOOT + GAP)) / 2, long / 2, Math.atan2(dx, dz));
    }
    for (const [x, z, turn, n, layers] of SLEEPERS) {
      const s = Math.sin(turn), c = Math.cos(turn), y = ctx.heightAt(x, z) + 0.03;
      for (let j = 0; j < layers; j++) for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * 0.33, at = (v) => [x + u * s + v * c, y + j * 0.29, z + u * c - v * s];
        lay('block', at(-1.25), at(1.25), 0.27, 0.21, '#a29d94', 0.85 + 0.25 * hash(x + i, z + j, 8));
        if (j) for (const v of [-0.7, 0.7]) { const [px, py, pz] = at(v); lay('block', [px - 0.16 * s, py - 0.08, pz - 0.16 * c], [px + 0.16 * s, py - 0.08, pz + 0.16 * c], 0.08, 0.08, WOOD); }
      }
      solid(x, z, 1.25, (n * 0.33) / 2, turn);
    }
    for (const [x, z, a, b, turn, count, colours] of PARTS) {
      const s = Math.sin(turn), c = Math.cos(turn), base = ctx.heightAt(x, z) + 0.03, cloth = colours[0] === '#d9cdb8';
      for (let i = 0; i < count; i++) {
        const r = (k) => hash(x + i * 1.3, z - i * 0.7, k), u = (2 * r(1) - 1) * a * 0.8, v = (2 * r(2) - 1) * b * 0.8, px = x + u * c + v * s, pz = z - u * s + v * c, way = turn + (r(3) < 0.7 ? Math.PI / 2 : 0) + (r(4) - 0.5) * 0.5;
        const y = base + (i < count * 0.6 ? 0 : 0.2 + 0.2 * r(5)), long = cloth ? 0.7 + 0.5 * r(6) : Math.min(0.6 + 2.2 * r(6), 2 * (a - Math.abs(u)) + 0.8), ex = (Math.sin(way) * long) / 2, ez = (Math.cos(way) * long) / 2, light = 0.75 + 0.5 * r(7), colour = colours[Math.floor(r(8) * colours.length)];
        if (!cloth && r(9) < 0.5) lay('rail', [px - ex, y, pz - ez], [px + ex, y, pz + ez], 1.2, 1.1, colour, light);
        else lay('block', [px - ex, y, pz - ez], [px + ex, y, pz + ez], cloth ? 0.6 + 0.3 * r(10) : 0.15 + 0.45 * r(10) ** 2, cloth ? 0.4 + 0.4 * r(11) : 0.1 + 0.25 * r(11), colour, light);
      }
      solid(x, z, a * 0.9, b * 0.9, turn);
    }

    const material = new MeshLambertMaterial(), shapes = { rail: rail(), block: new BoxGeometry(1, 1, 1).translate(0, 0.5, 0) };
    material.name = 'rail-store';
    const meshes = Object.entries(lists).map(([name, items]) => {
      const mesh = new InstancedMesh(shapes[name].deleteAttribute('uv'), material, items.length);
      items.forEach(([m, colour], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, colour); });
      mesh.name = `rail-store-${name}`; mesh.castShadow = mesh.receiveShadow = true;
      mesh.computeBoundingSphere(); ctx.scene.add(mesh);
      return mesh;
    });
    ctx.onUpdate(() => { for (const m of meshes) m.visible = ctx.camera.position.distanceTo(m.boundingSphere.center) < SEEN; });
  },
};
