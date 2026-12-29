// Who else is aboard: a few on the benches, a few on the open decks. The people of the streets (people-body.js), carried along with each ferry.
import { F_HAT, F_PACK, HAIR, LEGS_IN, POSE_GLSL, TOP, bodyGeometry, dress } from '../features/people-body.js';
import { clearLens } from '../core/lens-fade.js';
import { PASSENGERS } from './model.js';

const SEE = 220, CLOSE = 40; // metres
const SITS = 5;              // this pose and up: seated
const SEAT = 0.03;           // m the bench is higher than the chair of that pose
const TOPS = ['#26324a', '#7d8288', '#b9a888', '#3d5240', '#8a423c', '#dcd8cf', '#8b9dab', '#574e62', '#a08560'];
const LEGS = ['#2b3a55', '#3f5678', '#1f2a3d', '#3b3a38', '#6b6256'], SKINS = ['#f0c9ae', '#e6b795', '#d3a07a', '#a8744f', '#694836'];
const HAIRS = ['#d9b777', '#a57c48', '#6d4a2f', '#33241b', '#191615'];

/** ferries: { x, z, heading } each, moved by boats.js. */
export function addPassengers(ctx, ferries, deck) {
  const { THREE } = ctx;
  let state = 4711;
  const rand = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  const pick = (list) => list[Math.floor(rand() * list.length)], color = new THREE.Color();
  const packed = (hex) => color.set(hex).getHex(THREE.SRGBColorSpace);
  const people = ferries.flatMap((ferry) => PASSENGERS.map(([x, z, yaw, pose]) => {
    const woman = rand() < 0.5, tone = Math.floor(rand() * SKINS.length), sits = pose >= SITS, size = woman ? 0.94 : 1.01;
    const legs = rand() < 0.65 ? LEGS_IN.JEANS : LEGS_IN.TROUSERS, top = pick([TOP.SWEATER, TOP.HOODIE, TOP.OPEN]);
    return {
      ferry, seed: rand() * 100, pose,
      at: new THREE.Matrix4().makeRotationY(yaw).setPosition(x, sits ? SEAT : 0, z).scale(new THREE.Vector3(size, size, size)),
      look: [(rand() < 0.12 ? F_HAT : 0) | (!sits && rand() < 0.5 ? F_PACK : 0), 1, 1e6, 1e6],
      col: [packed(pick(TOPS)), packed(pick(LEGS)), packed(SKINS[tone]), packed(tone > 2 ? pick(HAIRS.slice(3)) : pick(HAIRS))],
      body: [woman ? 0.9 : 0.1, rand() ** 3, woman ? pick([HAIR.LONG, HAIR.TAIL, HAIR.BOB, HAIR.BUN]) : pick([HAIR.SHORT, HAIR.SWEPT]), top + 8 * legs],
    };
  }));

  ctx.later('ferry-passengers', async ({ add, pause }) => {
    const uniforms = { uTime: { value: 0 }, uWet: { value: 0 }, uNight: ctx.sky?.uniforms.night ?? { value: 0 } };
    const attribute = (size, of) => new THREE.InstancedBufferAttribute(Float32Array.from(people.flatMap(of)), size);
    const shared = { aAnim: attribute(4, (p) => [0, 0, p.pose, p.seed]), aLook: attribute(4, (p) => p.look), aCol: attribute(4, (p) => p.col), aBody: attribute(4, (p) => p.body) };
    const matrices = attribute(16, () => new Array(16).fill(0)).setUsage(THREE.DynamicDrawUsage);
    const depth = new THREE.MeshDepthMaterial(); // shadows take the pose too
    depth.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${POSE_GLSL}`)
        .replace('#include <begin_vertex>', 'vec3 transformed = position; vec3 pplN = vec3(0.0, 1.0, 0.0); pplPose(transformed, pplN);');
    };
    const both = new THREE.Group(), meshes = [];
    both.name = 'ferry-passengers';
    for (const level of [1, 0]) {
      await pause();
      const g = bodyGeometry(THREE, level);
      for (const key in shared) g.setAttribute(key, shared[key]);
      const m = new THREE.InstancedMesh(g, clearLens(dress(new THREE.MeshLambertMaterial({ name: `ferry-people-${level}` }), uniforms, level > 0, level > 0 && ctx.quality === 'cinematic')), people.length);
      m.instanceMatrix = matrices; m.name = level ? 'ferry-people' : 'ferry-people-far'; m.receiveShadow = m.castShadow = level > 0; m.customDepthMaterial = depth;
      m.frustumCulled = false; // distances below
      meshes.push(m);
    }
    both.add(...meshes);
    ctx.sky?.onChange((sky) => { uniforms.uWet.value = sky.rain ? 1 : 0; });
    const ship = new THREE.Matrix4(), place = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
    ctx.onUpdate((dt) => {
      const { x, y, z } = ctx.camera.position, away = (b) => Math.hypot(b.x - x, deck - y, b.z - z);
      const nearest = Math.min(...ferries.map(away));
      meshes[0].visible = nearest < CLOSE; meshes[1].visible = nearest >= CLOSE && nearest < SEE;
      if (nearest >= SEE) return;
      uniforms.uTime.value += dt;
      let last = null, seen = false;
      people.forEach((p, i) => {
        if (p.ferry !== last) { last = p.ferry; seen = away(last) < SEE; ship.makeRotationY(last.heading).setPosition(last.x, deck, last.z); }
        (seen ? place.multiplyMatrices(ship, p.at) : hidden).toArray(matrices.array, i * 16);
      });
      matrices.needsUpdate = true;
    }, 'ferry-passengers');
    await add(both);
  }, { standard: true });
}
