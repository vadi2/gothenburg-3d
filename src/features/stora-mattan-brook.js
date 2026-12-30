// What stands in and along the brook across Stora mattan in Slottsskogen: pale sills across its wide part; along the narrow one edges of rusty steel, slabs to step over, and a rim of
// stone round the spiral it ends in. Where: src/yards/stora-mattan-brook.js. The water: water.js.
import { flatToXZArray } from '../core/geo.js';
import { along, brookHalves, isBrook, SILLS, SLABS } from '../yards/stora-mattan-brook.js';

const SEEN = 260;                 // m: from further away its edges are thinner than a pixel
const STEEL = 0.05, THICK = 0.03; // m that the edge stands above the lawn, and how thick
const DEEP = 0.35;                // m into the ground, for slopes
const PALE = '#b4aea1', RUST = '#5d3f2d', RIM = '#aaa395';
const NARROW_FROM = [-1170, 2397], SPIRAL_FROM = [-1258.8, 2550]; // where the steel begins, and the rim of stone

export default {
  name: 'stora-mattan-brook',
  order: 44,
  async init(ctx) {
    const { THREE, scene, camera } = ctx, { water } = await ctx.load('water'), brook = water.find(isBrook);
    if (!brook) { console.warn('[stora-mattan-brook] the brook is not in water.json'); return; }
    const xz = flatToXZArray(brook.l), halves = brookHalves(xz), { at, near } = along(xz), pos = [], col = [], c = new THREE.Color();
    const quad = (hex, a, b, d, e) => { c.set(hex); for (const p of [a, b, d, a, d, e]) { pos.push(...p); col.push(c.r, c.g, c.b); } };

    /** The middle of the water there, which way it runs, and half its width. */
    const place = (d) => {
      let i = at.findIndex((s) => s > d);
      if (i < 1) i = at.length - 1;
      const t = (d - at[i - 1]) / (at[i] - at[i - 1] || 1), [x0, z0, x1, z1] = xz.slice(2 * i - 2, 2 * i + 2), l = at[i] - at[i - 1] || 1;
      return { x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, ux: (x1 - x0) / l, uz: (z1 - z0) / l, half: halves[i - 1] + (halves[i] - halves[i - 1]) * t };
    };
    /** A block across the brook: how long along it, how far over its edge on either side, how high above the ground. */
    const across = ([px, pz], long, over, high, hex) => {
      const { x, z, ux, uz, half } = place(near(px, pz)), w = half + over, y = ctx.heightAt(x, z) + high;
      const p = (u, v, h) => [x + ux * u - uz * v, h, z + uz * u + ux * v], [a, b] = [long / 2, w], low = y - high - DEEP;
      quad(hex, p(-a, -b, y), p(-a, b, y), p(a, b, y), p(a, -b, y));
      for (const [[u0, v0], [u1, v1]] of [[[-a, b], [-a, -b]], [[a, -b], [a, b]], [[-a, -b], [a, -b]], [[a, b], [-a, b]]]) quad(hex, p(u1, v1, y), p(u1, v1, low), p(u0, v0, low), p(u0, v0, y));
    };
    for (const s of SILLS) across(s, 0.28, 0.25, 0.1, PALE);
    for (const s of SLABS) across(s, 1.4, 0.4, 0.15, PALE); // the map's footpaths cross there: above them, 0.1 m

    // Both edges of the narrow part, metre by metre; in the spiral closer.
    const spiral = near(...SPIRAL_FROM), end = at.at(-1), steps = [];
    for (let d = near(...NARROW_FROM); d < end; d += d < spiral ? 1.2 : 0.35) steps.push(place(d));
    steps.push(place(end));
    const from = steps.findIndex(({ x, z }) => near(x, z) >= spiral);
    const mitred = steps.map((s, i) => { const o = steps[Math.max(0, i - 1)], n = steps[Math.min(steps.length - 1, i + 1)], l = Math.hypot(n.x - o.x, n.z - o.z) || 1; return { ...s, ux: (n.x - o.x) / l, uz: (n.z - o.z) / l, y: ctx.heightAt(s.x, s.z) }; });
    const beside = ({ x, z, ux, uz, half, y }, side, out, high) => [x - uz * side * (half + out), y + high, z + ux * side * (half + out)];
    for (let i = 1; i < mitred.length; i++) for (const side of [-1, 1]) {
      const [a, b] = side > 0 ? [mitred[i - 1], mitred[i]] : [mitred[i], mitred[i - 1]], strip = (hex, o0, h0, o1, h1) => quad(hex, beside(a, side, o0, h0), beside(a, side, o1, h1), beside(b, side, o1, h1), beside(b, side, o0, h0));
      strip(RUST, 0, -DEEP, 0, STEEL); // towards the water, on top, and towards the lawn
      strip(RUST, 0, STEEL, THICK, STEEL);
      strip(RUST, THICK, STEEL, THICK, -DEEP);
      if (i > from) { strip(RIM, THICK, STEEL - 0.01, 0.45, STEEL - 0.01); strip(RIM, 0.45, STEEL - 0.01, 0.45, -DEEP); }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
    mesh.name = 'stora-mattan-brook';
    mesh.receiveShadow = true;
    mesh.visible = false;
    scene.add(mesh);
    const { center, radius } = geometry.boundingSphere;
    ctx.onUpdate(() => { mesh.visible = camera.position.distanceTo(center) < radius + SEEN; });
  },
};
