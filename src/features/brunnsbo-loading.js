// Behind the large shop in Brunnsbo a long roof on posts over its goods gates, and by the river the crane firm's mobile crane with its boom up, a loader, a round tank and the red bodies of three lorries (T72).
// Where they stand and how wide they are: the city's aerial photo of 2025, to about half a metre. How high they are is a guess.
import { BoxGeometry, Color, CylinderGeometry, Float32BufferAttribute, Matrix4, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LORRIES } from '../yards/brunnsbo-crane-yard.js';

const PALE = '#d5d6cf', STEEL = '#8b9195', WHITE = '#e2e3df', DARK = '#26292b', GREY = '#9ba1a4', YELLOW = '#d3a11c';
const SEEN = 600; // m: from how far away they are drawn
/** The roof: its two corners at the wall, from north to south, how far it stands out, how high it is. World metres. */
const ROOF = { a: [1054.1, -2452], b: [1046.9, -2429], out: 5.1, high: 4.6 };
/** The crane: the middle of its chassis, which way its cab looks (radians, 0 is south), its boom up to the north. */
const CRANE = { x: 1461.8, z: -2580.4, turn: 0.17 };
const BODY = { front: 2.6, back: -5.18, low: 1.1, top: 3.98, wide: 2.62 }; // m, in the frame of a lorry
const LOADER = { x: 1507.4, z: -2499.4, turn: 1.35 }, TANK = { x: 1482.8, z: -2535.6, r: 2.8, high: 1.6 };

/** Collects boxes and drums in one frame: x across, y up, z ahead, turned by `turn` round (x, z). */
function kit(x, y, z, turn) {
  const parts = [], place = new Matrix4().makeRotationY(turn).setPosition(x, y, z), s = Math.sin(turn), c = Math.cos(turn);
  const add = (g, col) => {
    const paint = new Color(col).toArray(), n = g.attributes.position.count;
    g.deleteAttribute('uv');
    g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n }, () => paint).flat(), 3));
    parts.push(g.applyMatrix4(place));
  };
  return {
    parts, part: add,
    world: (u, v) => [x + u * c + v * s, z - u * s + v * c], // where a point of the frame lies in the city
    box: (w, h, l, px, py, pz, col, tip = 0) => add(new BoxGeometry(w, h, l).rotateX(tip).translate(px, py, pz), col), // on its middle
    drum: (r, w, px, py, pz, col) => add(new CylinderGeometry(r, r, w, 14).rotateZ(Math.PI / 2).translate(px, py, pz), col),
  };
}

function roof(ctx) {
  const { a, b, out, high } = ROOF, dx = b[0] - a[0], dz = b[1] - a[1], long = Math.hypot(dx, dz), turn = Math.atan2(dx, dz); // ahead: along the wall
  const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, y = ctx.heightAt(x, z), k = kit(x, y, z, turn), items = [], px = out - 0.35;
  k.box(out, 0.35, long, out / 2, high, 0, PALE);
  k.box(out - 0.3, 0.06, long - 0.3, out / 2, high - 0.2, 0, STEEL);
  for (let i = 0; i < 5; i++) {
    const at = (i / 4 - 0.5) * (long - 1.2), [wx, wz] = k.world(px, at);
    k.box(0.18, high, 0.18, px, high / 2 - 0.2, at, STEEL);
    items.push({ x: wx, z: wz, rot: 0 });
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
  k.box(1.7, 0.3, 1.7, 0, 1.5, -0.8, DARK); // the ring it turns on
  k.box(2.4, 1.1, 4.2, 0, 2.1, -1.4, WHITE); // what turns: engine and weights, and the cab beside the boom
  k.box(2.6, 1.2, 0.9, 0, 2.2, 1.1, GREY);
  k.box(1, 0.75, 0.9, 0.3, 2.95, 0, GREY); // the boom's foot
  k.box(0.85, 1.4, 1.7, -0.85, 3.1, -2.6, WHITE);
  k.box(0.87, 0.75, 1.3, -0.85, 3.3, -2.7, DARK);
  // The boom slides out of itself in three parts, thinner and thinner, towards the north; the last piece is its head.
  const onBoom = (d) => [2.9 + d * Math.sin(up), -d * Math.cos(up)]; // height and z, d metres along it
  let along = 0;
  for (const [long, thick, col] of [[9, 0.72, WHITE], [7.5, 0.56, WHITE], [7, 0.42, WHITE], [0.7, 0.6, DARK]]) {
    k.box(thick, thick, long, 0.3, ...onBoom(along + long / 2), col, up);
    along += long;
  }
  k.box(0.24, 0.24, 5.4, 0.3, 4.95, -2.25, GREY, 1.75); // the ram under it
  const [tipY, tipZ] = onBoom(along);
  k.box(0.03, 6, 0.03, 0.3, tipY - 3.2, tipZ - 0.25, DARK); // the rope and its hook
  k.box(0.35, 0.6, 0.3, 0.3, tipY - 6.4, tipZ - 0.25, '#c9a227');
  ctx.addCollider(Float64Array.of(...k.world(-1.3, -5.8), ...k.world(1.3, -5.8), ...k.world(1.3, 6), ...k.world(-1.3, 6)), 'landmark');
  return k.parts;
}

/** In the east of the crane yard: a yellow loader with its bucket down, and a round concrete tank without a lid, and the bodies of the lorries. */
function yard(ctx) {
  const { x, z, turn } = LOADER, y = ctx.heightAt(x, z), k = kit(x, y, z, turn);
  for (const at of [1.45, -1.45]) for (const side of [-1, 1]) { k.drum(0.68, 0.5, side * 0.95, 0.68, at, DARK); k.drum(0.32, 0.52, side * 0.95, 0.68, at, YELLOW); }
  k.box(1.3, 0.5, 4.6, 0, 0.95, -0.2, DARK); // the frame
  k.box(1.5, 0.85, 2, 0, 1.55, -1.75, YELLOW); // the engine
  k.box(1.35, 1.5, 1.4, 0, 2.15, -0.1, DARK); // the cab: glass under a yellow roof
  k.box(1.5, 0.12, 1.6, 0, 2.95, -0.1, YELLOW);
  for (const side of [-0.45, 0.45]) k.box(0.16, 0.26, 2.3, side, 1.05, 1.9, YELLOW, 0.42); // the arms
  k.box(2.3, 0.12, 1, 0, 0.12, 3.35, GREY); // the bucket: floor and back
  k.box(2.3, 0.85, 0.12, 0, 0.5, 2.9, YELLOW);
  ctx.addCollider(Float64Array.of(...k.world(-1.2, -2.8), ...k.world(1.2, -2.8), ...k.world(1.2, 3.8), ...k.world(-1.2, 3.8)), 'landmark');

  const t = kit(TANK.x, ctx.heightAt(TANK.x, TANK.z), TANK.z, 0), n = 20, ring = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI, r = TANK.r - 0.12;
    t.part(new BoxGeometry(2 * Math.PI * TANK.r / n, TANK.high + 0.3, 0.24).translate(0, TANK.high / 2 - 0.15, r).rotateY(a), PALE);
    ring.push(...t.world(TANK.r * Math.sin(a), TANK.r * Math.cos(a)));
  }
  ctx.addCollider(Float64Array.from(ring), 'landmark');
  const bodies = LORRIES.flatMap(([x0, z0, x1, z1, colour]) => { // over the white box of the model (cars/lorry.js)
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, b = kit(mx, ctx.heightAt(mx, mz), mz, Math.atan2(x1 - x0, z1 - z0)), { front, back, low, top, wide } = BODY, long = front - back, mid = (front + back) / 2;
    b.box(wide, top - low, long, 0, (top + low) / 2, mid, colour);
    for (const side of [-1, 1]) for (const y of [low + 0.06, top - 0.06]) b.box(0.06, 0.12, long + 0.04, side * wide / 2, y, mid, WHITE);
    for (const at of [front, back]) for (const side of [-1, 1]) b.box(0.12, top - low, 0.06, side * (wide / 2 - 0.05), (top + low) / 2, at, WHITE);
    return b.parts;
  });
  return [...k.parts, ...t.parts, ...bodies];
}

export default {
  name: 'brunnsbo-loading',
  order: 41,
  init(ctx) {
    const material = new MeshLambertMaterial({ vertexColors: true, name: 'brunnsbo-loading' });
    for (const [name, make] of [['brunnsbo-roof', roof], ['brunnsbo-crane', crane], ['brunnsbo-yard', yard]]) {
      const mesh = new Mesh(mergeGeometries(make(ctx)), material);
      mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.geometry.computeBoundingSphere();
      ctx.scene.add(mesh);
      const { center } = mesh.geometry.boundingSphere;
      ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(center) < SEEN; });
    }
  },
};
