// Behind the large shop in Brunnsbo a long roof on posts over its goods gates, and by the river the crane firm's mobile crane with its boom up (T72).
// Where they stand and how wide they are: the city's aerial photo of 2025, to about half a metre. How high they are is judged from shadows.
import { BoxGeometry, Color, CylinderGeometry, Euler, Float32BufferAttribute, Matrix4, Mesh, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PALE = '#d5d6cf', STEEL = '#8b9195', WHITE = '#e2e3df', DARK = '#26292b', GREY = '#9ba1a4';
const SEEN = 600; // m: from how far away they are drawn
/** The roof: its two corners at the wall, from north to south, how far it stands out, how high it is. World metres. */
const ROOF = { a: [1054.1, -2452], b: [1046.9, -2429], out: 5.1, high: 4.6 };
/** The crane: the middle of its chassis, which way its cab looks (radians, 0 is south), its boom up to the north. */
const CRANE = { x: 1461.8, z: -2580.4, turn: 0.17 };

/** Collects boxes and drums in one frame: x across, y up, z ahead, turned by `turn` round (x, z). */
function kit(x, y, z, turn) {
  const parts = [], place = new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(0, turn, 0)), new Vector3(1, 1, 1));
  const add = (g, col) => {
    const c = new Color(col), n = g.attributes.position.count;
    g.deleteAttribute('uv');
    g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n }, () => c.toArray()).flat(), 3));
    parts.push(g.applyMatrix4(place));
  };
  return {
    parts,
    box: (w, h, l, px, py, pz, col, tip = 0) => add(new BoxGeometry(w, h, l).rotateX(tip).translate(px, py, pz), col), // on its middle
    drum: (r, w, px, py, pz, col) => add(new CylinderGeometry(r, r, w, 14).rotateZ(Math.PI / 2).translate(px, py, pz), col),
  };
}

function roof(ctx) {
  const { a, b, out, high } = ROOF, dx = b[0] - a[0], dz = b[1] - a[1], long = Math.hypot(dx, dz), turn = Math.atan2(dx, dz); // ahead: along the wall
  const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, y = ctx.heightAt(x, z), k = kit(x, y, z, turn), items = [];
  k.box(out, 0.35, long, out / 2, high, 0, PALE);
  k.box(out - 0.3, 0.06, long - 0.3, out / 2, high - 0.2, 0, STEEL);
  for (let i = 0; i < 5; i++) {
    const at = (i / 4 - 0.5) * (long - 1.2), px = out - 0.35;
    k.box(0.18, high, 0.18, px, high / 2 - 0.2, at, STEEL);
    items.push({ x: x + px * Math.cos(turn) + at * Math.sin(turn), z: z - px * Math.sin(turn) + at * Math.cos(turn), rot: 0 });
  }
  ctx.posts.push({ kind: 'post', items, parts: [[0, 0, 0, 0, 0.12]] });
  return k.parts;
}

function crane(ctx) {
  const { x, z, turn } = CRANE, y = ctx.heightAt(x, z), k = kit(x, y, z, turn), up = 1.25;
  k.box(2.5, 0.55, 11.4, 0, 1.15, 0, WHITE); // the chassis
  for (const at of [4, 2.4, -1.6, -3.2]) for (const side of [-1, 1]) { k.drum(0.62, 0.4, side * 1.02, 0.62, at, DARK); k.drum(0.3, 0.42, side * 1.02, 0.62, at, GREY); }
  k.box(2.45, 1.5, 1.9, 0, 1.75, 5, WHITE); // the driver's cab, with its glass
  k.box(2.25, 0.62, 0.06, 0, 2.05, 5.96, DARK);
  k.box(2.49, 0.55, 0.9, 0, 2.05, 5.2, DARK);
  for (const at of [3.1, -4.9]) { // the outriggers, on their feet
    k.box(6, 0.22, 0.4, 0, 0.95, at, WHITE);
    for (const side of [-1, 1]) { k.box(0.16, 0.85, 0.16, side * 2.9, 0.45, at, GREY); k.box(0.6, 0.08, 0.6, side * 2.9, 0.05, at, DARK); }
  }
  k.box(2.4, 1.1, 4.2, 0, 2.1, -1.4, WHITE); // what turns: engine and weights, and the cab beside the boom
  k.box(2.6, 1.2, 0.9, 0, 2.2, 1.1, GREY);
  k.box(0.85, 1.4, 1.7, -0.85, 3.1, -2.6, WHITE);
  k.box(0.87, 0.75, 1.3, -0.85, 3.3, -2.7, DARK);
  // The boom slides out of itself in three parts, thinner and thinner, towards the north.
  let along = 0;
  for (const [long, thick, col] of [[9, 0.72, WHITE], [7.5, 0.56, WHITE], [7, 0.42, WHITE], [0.7, 0.6, DARK]]) {
    const m = along + long / 2;
    k.box(thick, thick, long, 0.3, 2.9 + m * Math.sin(up), -m * Math.cos(up), col, up);
    along += long;
  }
  k.box(0.24, 0.24, 5, 0.3, 4.3, -2.2, GREY, 1); // the ram under it
  k.box(0.03, 6, 0.03, 0.3, 2.9 + along * Math.sin(up) - 3.2, -along * Math.cos(up) - 0.25, DARK); // the rope and its hook
  k.box(0.35, 0.6, 0.3, 0.3, 2.9 + along * Math.sin(up) - 6.4, -along * Math.cos(up) - 0.25, '#c9a227');
  const s = Math.sin(turn), c = Math.cos(turn), corner = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  ctx.addCollider(Float64Array.from([corner(-1.3, -5.8), corner(1.3, -5.8), corner(1.3, 6), corner(-1.3, 6)].flat()), 'landmark');
  return k.parts;
}

export default {
  name: 'brunnsbo-loading',
  order: 41,
  init(ctx) {
    const material = new MeshLambertMaterial({ vertexColors: true, name: 'brunnsbo-loading' });
    for (const make of [roof, crane]) {
      const mesh = new Mesh(mergeGeometries(make(ctx)), material);
      mesh.name = `brunnsbo-${make.name}`;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.geometry.computeBoundingSphere();
      ctx.scene.add(mesh);
      const { center } = mesh.geometry.boundingSphere;
      ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(center) < SEEN; });
    }
  },
};
