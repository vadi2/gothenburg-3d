// Large paintings on house walls: src/landmarks/wall-paintings.js says where and what. A painting is a few triangles just in front of its wall and
// one texture, drawn in spare time when the rider first comes near; nothing is downloaded.
import { uploadCanvas } from '../core/upload-canvas.js';
import { PAINTINGS, paintWall } from '../landmarks/wall-paintings.js';

const NEAR = { standard: 450, cinematic: 900 }, OUT = 0.07; // m; in front of the wall, clear of frames and sills

export default {
  name: 'wall-paintings',
  order: 47,
  async init(ctx) {
    const { THREE, scene, camera, renderer } = ctx, near = NEAR[ctx.quality] ?? NEAR.standard;
    const { buildings } = await ctx.load('buildings');
    const wanted = new Map(PAINTINGS.filter((p) => p.house).map((p) => [p.house.join(), p])), found = new Set();
    for (const { r: [ring] } of buildings) for (let i = 0; i < ring.length; i += 2) { const p = wanted.get(`${ring[i]},${ring[i + 1]}`); if (p) found.add(p); }
    // A house that somebody has rebuilt since has other walls: better no painting than one in the air.
    const all = PAINTINGS.filter((p) => !p.house || found.has(p)).map((p) => ({ p, geo: outline(THREE, ctx, p) }));
    ctx.stats.wallPaintings = all.length;
    let job = null;
    ctx.onUpdate(() => {
      if (!job) {
        const next = all.find((a) => !a.mesh && camera.position.distanceTo(a.geo.boundingSphere.center) < near);
        if (!next) return;
        job = paint(next);
      }
      if (ctx.spare(() => job.next().done)) job = null;
    });

    function* paint(a) {
      a.mesh = new THREE.Mesh(a.geo, new THREE.MeshLambertMaterial({ transparent: !!a.p.bare, alphaTest: a.p.bare ? 0.5 : 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      const canvas = paintWall(a.p);
      yield;
      a.mesh.material.map = yield* uploadCanvas(THREE, renderer, canvas, { colorSpace: THREE.SRGBColorSpace, anisotropy: 8, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      a.mesh.name = `painting ${a.p.name}`; a.mesh.receiveShadow = true;
      scene.add(a.mesh);
    }
  },
};

function outline(THREE, ctx, { path, shape, strip, size, out = OUT }) {
  const pos = [], uv = [], index = [];
  const normal = ([ax, az], [bx, bz]) => { const l = Math.hypot(bx - ax, bz - az); return [-(bz - az) / l, (bx - ax) / l, l]; };
  if (shape) {
    const [a, b] = path, [nx, nz, l] = normal(a, b), y = ctx.heightAt((a[0] + b[0]) / 2 + nx * 0.5, (a[1] + b[1]) / 2 + nz * 0.5), [u0, v0] = shape[0];
    for (const [u, v] of shape) { const t = u / l; pos.push(a[0] + (b[0] - a[0]) * t + nx * out, y + v, a[1] + (b[1] - a[1]) * t + nz * out); uv.push((u - u0) / size[0], (v - v0) / size[1]); }
    for (let i = 1; i < shape.length - 1; i++) index.push(0, i, i + 1);
  } else {
    const mid = path[2], y = ctx.heightAt(...mid);
    let s = 0;
    path.forEach((q, i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], [nx, nz] = normal(a, b);
      if (i) s += Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1]);
      for (const [k, v] of strip.entries()) { pos.push(q[0] + nx * out, y + v, q[1] + nz * out); uv.push(s / size[0], k); }
      if (i) index.push(2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 2, 2 * i + 1, 2 * i - 1);
    });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(index);
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  return geo;
}
