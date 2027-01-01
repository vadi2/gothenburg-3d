// The bands of reddish slabs between the nine stone fields of Guldhedstorget, as in the city's aerial photos (docs/reference/norra-guldheden.md).
// The square itself is a plaza in public/data/landuse.json, see pipeline/guldhedstorget_square.py.
import { onCardOnly } from '../core/let-go.js';
const CORNER = [9.4, 1952.6], U = [0.8648, 0.5021], V = [-0.5021, 0.8648]; // north corner of the square; along the restaurant, and away from it
const SIZE = [39.4, 40], FIELDS = [[2.9, 11.9], [14.4, 23.4], [26, 35]], ROWS = [[2, 11], [13.4, 22.4], [25, 34]]; // metres along U and V
const NEAR = 350, STEP = 1.6, LIFT = 0.045, SLAB = 0.4, TILE = 6; // slabs along the side of the picture

export default {
  name: 'guldhedstorget',
  order: 52, // after street-stone-map.js: streets and squares lie by then
  init(ctx) {
    let mesh = null;
    ctx.onUpdate(() => {
      const c = ctx.camera.position, near = Math.hypot(c.x - 16, c.z - 1980) < NEAR;
      if (near && !mesh) ctx.scene.add((mesh = build(ctx)));
      if (mesh) mesh.visible = near;
    });
  },
};

function build({ THREE, heightAt }) {
  const position = [], uv = [], index = [];
  const strip = (u0, u1, v0, v1) => {
    const n = Math.ceil((u1 - u0) / STEP), m = Math.ceil((v1 - v0) / STEP), first = position.length / 3;
    for (let k = 0; k <= m; k++) for (let i = 0; i <= n; i++) {
      const u = u0 + ((u1 - u0) * i) / n, v = v0 + ((v1 - v0) * k) / m, x = CORNER[0] + U[0] * u + V[0] * v, z = CORNER[1] + U[1] * u + V[1] * v;
      position.push(x, heightAt(x, z) + LIFT, z); uv.push(u / (SLAB * TILE), v / (SLAB * TILE));
      if (i && k) { const d = first + k * (n + 1) + i, a = d - n - 2; index.push(a, d - 1, a + 1, a + 1, d - 1, d); }
    }
  };
  const gaps = (at, end) => [0, ...at.flat(), end];
  const us = gaps(FIELDS, SIZE[0]), vs = gaps(ROWS, SIZE[1]);
  for (let i = 0; i < us.length; i += 2) strip(us[i], us[i + 1], 0, SIZE[1]);
  for (const [u0, u1] of FIELDS) for (let k = 0; k < vs.length; k += 2) strip(u0, u1, vs[k], vs[k + 1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index);
  g.computeVertexNormals();
  const map = onCardOnly(new THREE.CanvasTexture(slabs()));
  map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8;
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  mesh.name = 'guldhedstorget-bands';
  mesh.receiveShadow = true;
  return mesh;
}

/** Slabs of 40 cm, each a little different, with dark joints. */
function slabs() {
  const PX = 384, s = PX / TILE, c = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), g = c.getContext('2d');
  let seed = 1945;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#6f655d'; g.fillRect(0, 0, PX, PX);
  for (let i = 0; i < TILE * TILE; i++) {
    const x = (i % TILE) * s, y = Math.floor(i / TILE) * s, d = 12 * (R() - 0.5);
    g.fillStyle = `rgb(${158 + d},${132 + d + 4 * R()},${117 + d})`; g.fillRect(x + 1, y + 1, s - 2, s - 2);
    for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '60,50,45' : '215,200,185'},0.12)`; g.fillRect(x + 1 + R() * (s - 4), y + 1 + R() * (s - 4), 2, 2); }
  }
  return c;
}
