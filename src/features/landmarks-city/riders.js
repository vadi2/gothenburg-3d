// People on the Ferris wheel: riders on the benches of the cabins, a few waiting on the deck and somebody minding the gate.
// Bodies, clothes and poses are those of the people in the streets (people-body.js), in two meshes of their own.
import { F_HAT, F_PACK, HAIR, LEGS_IN, POSE_GLSL, TOP, bodyGeometry, dress } from '../people-body.js';
import { clearLens } from '../../core/lens-fade.js';

const POSE = { stand: 0, phone: 1, talk: 2, bench: 5 };
const SEE = 260, CLOSE = 45, OPEN = [10, 23]; // metres; opening hours
const TOPS = ['#26324a', '#7d8288', '#b9a888', '#3d5240', '#8a423c', '#dcd8cf', '#8b9dab', '#574e62', '#a08560'];
const LEGS = ['#2b3a55', '#3f5678', '#1f2a3d', '#3b3a38', '#6b6256'], SKINS = ['#f0c9ae', '#e6b795', '#d3a07a', '#a8744f', '#694836'];
const HAIRS = ['#d9b777', '#a57c48', '#6d4a2f', '#33241b', '#191615'];
/** Along the deck, across it, and which way they look (radians, 0 = towards +z of the wheel); y of the deck is 1. */
const DECK = [[-5.6, 1.9, 2.4, POSE.stand], [-7.6, 2.7, 1.4, POSE.talk], [-8.2, 3.3, 1.9, POSE.phone], [2.2, -3.2, 0.3, POSE.talk], [3, -2.9, -1.2, POSE.stand]];
const FLOOR = -2.34, SEAT = 0.56; // of a cabin, from the pin it hangs on

/** `base`: the wheel's mesh; `angle()`: how far it has turned. */
export function addRiders(ctx, base, { r, hub, cabins }, angle) {
  const { THREE } = ctx;
  let state = 1621;
  const rand = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  const pick = (list) => list[Math.floor(rand() * list.length)], color = new THREE.Color();
  const packed = (hex) => color.set(hex).getHex(THREE.SRGBColorSpace);
  const people = [];
  const person = (place) => {
    const child = place.cabin !== undefined && rand() < 0.22, woman = rand() < 0.5, tone = Math.floor(rand() * SKINS.length);
    const legs = child || rand() < 0.65 ? LEGS_IN.JEANS : LEGS_IN.TROUSERS, top = pick([TOP.TEE, TOP.SWEATER, TOP.HOODIE, TOP.OPEN]);
    people.push({
      ...place, size: child ? 0.74 : woman ? 0.94 : 1.01, seed: rand() * 100,
      look: [(rand() < 0.1 && top !== TOP.TEE ? F_HAT : 0) | (place.cabin === undefined && rand() < 0.4 ? F_PACK : 0), child ? 1.2 : 1, 1e6, 1e6],
      col: [packed(pick(TOPS)), packed(pick(LEGS)), packed(SKINS[tone]), packed(tone > 2 ? pick(HAIRS.slice(3)) : pick(HAIRS))],
      body: [child ? 0.5 : woman ? 0.9 : 0.1, rand() ** 3, woman ? pick([HAIR.LONG, HAIR.TAIL, HAIR.BOB, HAIR.BUN]) : pick([HAIR.SHORT, HAIR.SWEPT]), top + 8 * legs],
    });
  };
  for (const [x, z, yaw, pose] of DECK) person({ x, y: 1, z, yaw, pose });
  for (let cabin = 0; cabin < cabins; cabin++) { // empty, one alone, two face to face, or two side by side and a third
    const party = [0, 2, 1, 2, 3, 0, 2][(cabin * 5) % 7], side = rand() < 0.5 ? -1 : 1;
    if (party === 1) person({ cabin, side, z: 0, pose: POSE.bench });
    if (party === 2) { person({ cabin, side, z: 0.24, pose: POSE.bench }); person({ cabin, side: -side, z: -0.24, pose: POSE.bench }); }
    if (party === 3) { person({ cabin, side, z: 0.31, pose: POSE.bench }); person({ cabin, side, z: -0.31, pose: POSE.bench }); person({ cabin, side: -side, z: 0, pose: POSE.bench }); }
  }

  ctx.later('wheel-riders', async ({ add, pause }) => {
    const uniforms = { uTime: { value: 0 }, uWet: { value: 0 }, uNight: ctx.sky?.uniforms.night ?? { value: 0 } };
    const attribute = (size, of) => new THREE.InstancedBufferAttribute(Float32Array.from(people.flatMap(of)), size);
    const shared = { aAnim: attribute(4, (p) => [0, 0, p.pose, p.seed]), aLook: attribute(4, (p) => p.look), aCol: attribute(4, (p) => p.col), aBody: attribute(4, (p) => p.body) };
    const matrices = attribute(16, () => new Array(16).fill(0));
    matrices.setUsage(THREE.DynamicDrawUsage);
    const depth = new THREE.MeshDepthMaterial(); // shadows take the pose too
    depth.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${POSE_GLSL}`)
        .replace('#include <begin_vertex>', 'vec3 transformed = position; vec3 pplN = vec3(0.0, 1.0, 0.0); pplPose(transformed, pplN);');
    };
    const meshes = [];
    for (const level of [1, 0]) {
      await pause();
      const g = bodyGeometry(THREE, level);
      for (const key in shared) g.setAttribute(key, shared[key]);
      const m = new THREE.InstancedMesh(g, clearLens(dress(new THREE.MeshLambertMaterial({ name: `wheel-people-${level}` }), uniforms, level > 0, level > 0 && ctx.quality === 'cinematic')), people.length);
      m.instanceMatrix = matrices; m.name = level ? 'wheel-people' : 'wheel-people-far'; m.receiveShadow = m.castShadow = level > 0; m.customDepthMaterial = depth;
      m.frustumCulled = false; // checked below, for the wheel as a whole
      meshes.push(m);
    }
    const ball = new THREE.Sphere(base.localToWorld(new THREE.Vector3(0, hub, 0)), r + 4), frustum = new THREE.Frustum(), view = new THREE.Matrix4();
    const at = new THREE.Matrix4(), turn = new THREE.Matrix4(), size = new THREE.Vector3();
    let open = true;
    ctx.sky?.onChange((sky) => { open = sky.time >= OPEN[0] && sky.time < OPEN[1]; uniforms.uWet.value = sky.rain ? 1 : 0; });
    const place = () => {
      const cam = ctx.camera, far = Math.max(0, cam.position.distanceTo(ball.center) - r);
      const seen = open && far < SEE && frustum.setFromProjectionMatrix(view.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).intersectsSphere(ball);
      meshes[0].visible = seen && far < CLOSE; meshes[1].visible = seen && far >= CLOSE;
      if (!seen) return;
      const a = angle();
      people.forEach((p, i) => {
        const inCabin = p.cabin !== undefined, q = a + (p.cabin / cabins) * Math.PI * 2;
        turn.makeRotationY(inCabin ? -p.side * Math.PI / 2 : p.yaw);
        if (inCabin) turn.setPosition(Math.cos(q) * r + p.side * SEAT, hub + Math.sin(q) * r + FLOOR, p.z);
        else turn.setPosition(p.x, p.y, p.z);
        at.multiplyMatrices(base.matrixWorld, turn).scale(size.setScalar(p.size)).toArray(matrices.array, i * 16);
      });
      matrices.needsUpdate = true;
    };
    ctx.onUpdate((dt) => { uniforms.uTime.value += dt; place(); });
    const both = new THREE.Group();
    both.name = 'wheel-people'; both.add(...meshes);
    await add(both);
  }, { standard: true });
}
