// The lamps that move: cars, buses, trams and the player's bike. Their places are read off the objects with which the three.js game paints this light onto the road.
// We do not draw those: here the lamps shine themselves. For lamps.wgsl, eight numbers each: place, reach, light (red, green, blue) and which way it points.
import { MOVING } from './lamps.js';

const FAR = 110; // m from the camera: further away one sees the lamp, not what it lights
// Candela, in the unit of lamps.js, where a street lamp six metres up has about 550: two dipped headlamps together, the two cabs' lamps of a tram, a good bike lamp, tail lamps
const CANDELA = 0.0288 / 550, HEAD = 16000 * CANDELA, TRAM = 9000 * CANDELA, BIKE = 1500 * CANDELA, TAIL = 9 * CANDELA;
const WHITE = [1.08, 0.99, 0.82], RED = [3.4, 0.22, 0.08];
const AHEAD = 4, SPOT = 12; // + the angle from the z axis: a headlamp, a bike's; less is a lamp that shines to all sides, see lamps.wgsl

export function createMoving() {
  const found = [], out = new Float32Array(8 * MOVING), objects = new Set();
  let used = 0, eye = null, pictures = 0;
  const add = (x, y, z, reach, tint, power, way) => {
    const d = Math.hypot(x - eye.x, y - eye.y, z - eye.z);
    if (d > FAR || power <= 0) return;
    const f = (found[used++] ??= {});
    f.x = x; f.y = y; f.z = z; f.reach = reach; f.tint = tint; f.power = power; f.way = way; f.d = d;
  };
  /** m: a matrix in an array, from its number at: x to the left, z forward. x, y, z: the lamp in it. */
  const place = (m, at, x, y, z, reach, tint, power, kind = AHEAD) => {
    const dx = m[at + 8], dz = m[at + 10];
    if (!(dx * dx + dz * dz > 0.01)) return; // hidden: no size
    add(m[at] * x + m[at + 4] * y + dx * z + m[at + 12], m[at + 1] * x + m[at + 5] * y + m[at + 9] * z + m[at + 13], m[at + 2] * x + m[at + 6] * y + dz * z + m[at + 14],
      reach, tint, power, !kind ? 0 : kind + ((Math.atan2(dx, dz) + 2 * Math.PI) % (2 * Math.PI)));
  };
  const KINDS = {
    'traffic-beams'(mesh) {
      const m = mesh.instanceMatrix.array, { head, rear } = mesh.geometry.attributes;
      for (let i = 0; i < mesh.count; i++) {
        place(m, 16 * i, 0, head.getY(i), head.getZ(i) + 0.15, 60, WHITE, HEAD * head.getW(i));
        place(m, 16 * i, 0, rear.getY(i), rear.getZ(i) - 0.15, 7, RED, TAIL * 3 * rear.getW(i), 0);
      }
    },
    'tram-beams'(mesh) { // two each: the front, then the rear, which looks backwards
      const m = mesh.instanceMatrix.array, { tint } = mesh.geometry.attributes;
      for (let i = 0; i < mesh.count; i++) {
        if (i % 2) place(m, 16 * i, 0, 1.1, 5.15, 7, RED, TAIL * 2 * tint.getX(i), 0);
        else place(m, 16 * i, 0, 1.1, 5.15, 55, WHITE, TRAM);
      }
    },
    'bike-lamp'(mesh) {
      for (let o = mesh; o; o = o.parent) if (!o.visible) return;
      const ahead = mesh.material.uniforms.facing.value > 0;
      place(mesh.matrixWorld.elements, 0, 0, 0, ahead ? 0.4 : -0.1, ahead ? 35 : 4, ahead ? WHITE : RED, ahead ? BIKE : TAIL * 0.025, ahead ? SPOT : 0);
    },
  };
  /** The lamps near the camera now: { numbers, count }. */
  return (scene, camera) => {
    if (pictures++ % 100 === 0) scene.traverse((o) => { if (KINDS[o.name] && (o.isInstancedMesh || o.name === 'bike-lamp')) objects.add(o); }); // what is hidden is not found (core/skip-hidden.js), so look again
    used = 0; eye = camera.position;
    for (const o of objects) if (o.visible) KINDS[o.name](o);
    const near = found.slice(0, used).sort((a, b) => a.d - b.d), count = Math.min(MOVING, used), end = near[MOVING]?.d ?? FAR; // the furthest fade: none may go out at once
    for (let i = 0; i < count; i++) {
      const f = near[i], power = f.power * Math.min(1, Math.max(0, (end - f.d) / (0.25 * end)));
      out.set([f.x, f.y, f.z, f.reach, f.tint[0] * power, f.tint[1] * power, f.tint[2] * power, f.way], 8 * i);
    }
    return { numbers: out.subarray(0, 8 * count), count };
  };
}
