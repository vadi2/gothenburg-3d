// What stands on Kaggeledstorget, Torpa's square (T67): a large weeping birch in a planted bed with a white rail and white benches round it, and iron bollards
// along the street. Where: src/yards/kaggeledstorget.js. The statue by the birch is in landmarks-city/varen.js.
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, LOD, MeshBasicMaterial, Object3D, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../core/geo.js';
import { SHADOW_LAYER } from '../core/perf-instances.js';
import { BENCHES, BIN, BIRCH, BOLLARDS, BUSHES, KERBS, RAILS } from '../yards/kaggeledstorget.js';

const WHITE = '#d9dad5', IRON = '#34373a', STONE = '#a9a59b', GREY = '#5c6062', BARK = '#cfccc2', DARK = '#3b362f';

/** A geometry in one colour, ready to be merged. */
const tinted = (g, hex) => {
  const { r, g: green, b } = new Color(hex);
  g.deleteAttribute('uv');
  return g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => [r, green, b]).flat(), 3));
};
const block = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y + h / 2, z);

/** A bench of white planks on iron legs, 1.9 m long, looking towards +z. */
const bench = () => [
  ...[-0.15, 0, 0.15].map((z) => tinted(block(1.9, 0.035, 0.12, 0, 0.42, z), WHITE)),
  ...[0.56, 0.72].map((y) => tinted(block(1.9, 0.11, 0.03, 0, y, -0.25), WHITE)),
  ...[-0.8, 0.8].flatMap((x) => [tinted(block(0.05, 0.42, 0.05, x, 0, 0.17), WHITE), tinted(block(0.05, 0.84, 0.05, x, 0, -0.21), WHITE), tinted(block(0.05, 0.04, 0.46, x, 0.62, 0), WHITE), tinted(block(0.05, 0.2, 0.05, x, 0.42, 0.19), WHITE)]),
];

/** The stem and the boughs, which arch over to where the twigs hang from. */
function wood() {
  const limb = (a, b, r0, r1, hex) => {
    const [dx, dy, dz] = b.map((v, i) => v - a[i]), l = Math.hypot(dx, dy, dz), g = new CylinderGeometry(r1, r0, l, 7, 1, true).translate(0, l / 2, 0);
    return tinted(g.rotateX(Math.acos(dy / l)).rotateY(Math.atan2(dx, dz)).translate(...a), hex);
  };
  const lot = rng(67), { high, reach } = BIRCH, parts = [limb([0, -0.3, 0], [0.05, 0.9, 0.04], 0.25, 0.19, DARK), limb([0.05, 0.9, 0.04], [0, 3, 0], 0.19, 0.15, BARK), limb([0, 3, 0], [-0.1, high - 0.6, 0.05], 0.15, 0.05, BARK)];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, y = 2.2 + i * 0.3, r = reach * (0.5 + 0.3 * lot()), mid = [Math.cos(a) * r * 0.5, Math.min(high - 1.1, y + 1.3), Math.sin(a) * r * 0.5], top = Math.min(high - 1.9, y + 1.2);
    parts.push(limb([0, y, 0], mid, 0.08, 0.05, BARK), limb(mid, [Math.cos(a) * r, top - 0.25, Math.sin(a) * r], 0.05, 0.02, DARK));
  }
  return mergeGeometries(parts);
}

/** Leaves on twigs that hang from a dome almost to the ground: `twigs` of them, a pair of leaves every `step` m, `size` times as large as they are. */
function leaves(twigs, step, size) {
  const lot = rng(twigs), pos = [], nor = [], col = [], index = [], { high, reach } = BIRCH, c = new Color();
  for (let i = 0; i < twigs; i++) {
    const a = i * 2.39996, out = Math.sqrt((i + 0.5) / twigs), r = reach * out * (0.92 + 0.16 * lot()), lump = 0.35 * Math.sin(a * 3 + 1) + 0.25 * Math.sin(a * 5);
    const x = Math.cos(a) * r, z = Math.sin(a) * r, top = high - 0.1 - 2.1 * out ** 2.4 + 0.3 * (lot() - 0.5) + lump * 0.4, end = 1 + 1.3 * lot() + (out < 0.55 ? 1.6 : 0) + lump * 0.5;
    const shade = (0.62 + 0.38 * out) * (0.85 + 0.3 * lot()), hue = 0.225 + 0.03 * lot();
    for (let y = top, n = 0; y > end; y -= step, n++) for (const side of [0, 1]) {
      const t = lot() * 6.283, w = 0.055 * size, h = 0.15 * size, s = 0.1 * size, u = Math.cos(t), v = Math.sin(t), k = pos.length / 3;
      const cx = x + (lot() - 0.5) * 0.12 + u * s, cz = z + (lot() - 0.5) * 0.12 + v * s, y1 = y - side * step * 0.5;
      const lie = n < 4 ? h : 0.03, hang = n < 4 ? h * 0.35 : h; // on top of the crown they lie, so that it is not bare from above
      pos.push(cx, y1, cz, cx - v * w + u * lie * 0.45, y1 - hang * 0.45, cz + u * w + v * lie * 0.45, cx + u * lie, y1 - hang, cz + v * lie, cx + v * w + u * lie * 0.45, y1 - hang * 0.45, cz - u * w + v * lie * 0.45);
      index.push(k, k + 1, k + 2, k, k + 2, k + 3);
      const up = 0.25 + 0.75 * Math.max(0, (y1 - high + 2.5) / 2.5), l = Math.hypot(out + 0.15, up) || 1;
      c.setHSL(hue, 0.42, 0.155 * shade * (0.88 + 0.24 * lot()));
      for (let q = 0; q < 4; q++) { nor.push(((Math.cos(a) * (out + 0.15)) / l) * 127, (up / l) * 127, ((Math.sin(a) * (out + 0.15)) / l) * 127); col.push(c.r * 255, c.g * 255, c.b * 255); }
    }
  }
  const g = new BufferGeometry().setIndex(index).setAttribute('position', new Float32BufferAttribute(pos, 3));
  return g.setAttribute('normal', new BufferAttribute(new Int8Array(nor), 3, true)).setAttribute('color', new BufferAttribute(new Uint8Array(col), 3, true));
}

/** Lit alike from both sides, by where they hang on the crown. */
function leafMaterial() {
  const m = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  m.customProgramCacheKey = () => 'weeping birch';
  return m;
}

export default {
  name: 'kaggeledstorget',
  order: 41,
  init(ctx) {
    const parts = [];
    const put = (geometries, x, z, turn = 0) => { for (const g of geometries) parts.push(g.rotateY(turn).translate(x, ctx.heightAt(x, z), z)); };

    for (const [x, z] of BOLLARDS) {
      put([tinted(new CylinderGeometry(0.1, 0.12, 0.9, 10).translate(0, 0.4, 0), IRON), tinted(new CylinderGeometry(0.03, 0.115, 0.07, 10).translate(0, 0.885, 0), IRON)], x, z);
    }
    for (const [[x, z], turn] of BENCHES) { put(bench(), x, z, turn); }
    put([tinted(block(0.42, 0.95, 0.42, 0, 0, 0), GREY), tinted(block(0.46, 0.05, 0.46, 0, 0.95, 0), IRON)], ...BIN);
    const along = ([ax, az], [bx, bz], make) => {
      const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 2)), turn = Math.atan2(bx - ax, bz - az);
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; put(make(l / n, i === n - 1), ax + (bx - ax) * t, az + (bz - az) * t, turn); }
    };
    for (const [a, b] of RAILS) along(a, b, (l, last) => [tinted(block(0.05, 0.05, l, 0, 0.68, 0), WHITE), ...(last ? [-l / 2, l / 2] : [-l / 2]).map((z) => tinted(block(0.06, 0.92, 0.06, 0, -0.1, z), WHITE))]);
    for (const [ring, h] of KERBS) ring.forEach((a, i) => along(a, ring[(i + 1) % 4], (l) => [tinted(block(0.16, h + 0.3, l + 0.16, 0, -0.3, 0), STONE)]));
    const things = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true }));
    things.name = 'kaggeledstorget';
    things.castShadow = things.receiveShadow = true;
    ctx.scene.add(things);

    // Solid for the bike, and no wall for the camera.
    const edges = KERBS.flatMap(([ring]) => ring.map(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % 4]; return { x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), half: Math.hypot(bx - ax, bz - az) / 2 }; }));
    const post = (r) => [[0, 0, 0, 0, r]], one = ([x, z], rot = 0) => ({ x, z, rot });
    ctx.posts.push({ kind: 'square-bollard', items: BOLLARDS.map((p) => one(p)), parts: post(0.11) }, { kind: 'square-bin', items: [one(BIN)], parts: post(0.23) },
      { kind: 'seat', items: BENCHES.map(([p, turn]) => one(p, turn)), parts: [[-0.75, 0, 0.75, 0, 0.25]] }, { kind: 'square-kerb', items: edges, parts: ({ half }) => [[0, -half, 0, half, 0.08]] });

    ctx.later('kaggeledstorget-birch', async ({ add, pause }) => {
      const [x, z] = BIRCH.at, birch = new LOD(), look = leafMaterial(), stem = new Mesh(wood(), things.material);
      stem.castShadow = true;
      for (const [far, ...how] of [[0, ...(ctx.quality === 'cinematic' ? [620, 0.17, 1.15] : [430, 0.3, 1.8])], [45, 250, 0.5, 3], [130, 170, 0.8, 4.4]]) {
        await pause();
        const m = new Mesh(leaves(...how), look); m.receiveShadow = true;
        birch.addLevel(m, far);
      }
      birch.addLevel(new Object3D(), 1200);
      // The coarsest leaves cast the shadow of all of them: a texel of the shadow map is wider than a leaf.
      const shade = new Mesh(birch.levels[2].object.geometry, new MeshBasicMaterial({ side: DoubleSide }));
      shade.castShadow = true; shade.layers.set(SHADOW_LAYER);
      birch.add(stem, shade); birch.position.set(x, ctx.heightAt(x, z), z);
      birch.name = 'kaggeledstorget-birch';
      await add(birch);
    }, { standard: true });

    (ctx.gardenHedges ??= []).push(...BUSHES.map(([[ax, az], [bx, bz], wide, h], n) => ({
      x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind: 'shrubs', luck: (n * 0.382) % 1,
    })));
  },
};
