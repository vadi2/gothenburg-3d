// Helmets for the photographed people who ride a bike (see `ride` in scanned.js): the scanned one of the player's rider, a colour each. Its straps are in kit.js.
// One instanced mesh, on the head as that is posed in this frame.
import { overLamplight } from '../../core/over-lamplight.js';
import { CHIN } from './kit.js';

const COLOURS = ['#d9dad6', '#d9dad6', '#34363a', '#34363a', '#34363a', '#5d6469', '#35506b', '#6c7a5a', '#8a2f2c'];
/** m, from the middle of the helmet at its front edge to the inside of its shell: hair is pressed in there (HELMET_VERTEX). */
const INSIDE = [0.088, 0.104, 0.112];
const FRONT = 0.103;  // m, from the middle to the forehead
const BROW = 0.042;   // m, its front edge above the eyes

/** Where it sits on somebody at rest. position: of the finest level; tall: m. */
export function helmetPlace(THREE, position, tall) {
  const eyes = tall * 0.935, edge = eyes + BROW; // as in face.js
  let ahead = 0;
  for (let i = 0; i < position.count; i++) if (Math.abs(position.getY(i) - edge) < 0.012 && Math.abs(position.getX(i)) < 0.03) ahead = Math.max(ahead, position.getZ(i));
  return new THREE.Vector3(0, edge, ahead - FRONT);
}

/** For the vertex shader: hair that would stick out of the shell lies under it; below the rim it stays as it is. */
export const HELMET_VERTEX = /* glsl */`
uniform vec3 uHelmet;
vec3 underHelmet(vec3 p) {
  if (((int(aDye.z + 0.5) >> 9) & 1) == 0 || aKit.x > 0.5) return p;
  vec3 r = vec3(${INSIDE}), q = (p - uHelmet) / r;
  return mix(p, uHelmet + r * q / max(1.0, length(q)), smoothstep(-0.25, 0.1, q.y));
}`;
/** In aDye.z of whoever wears one, above the bits of what is carried (kit.js) and the seed of the umbrella. */
export const HELMET = 1 << (CHIN - 1);
/** The same for everybody on a bike: tells the mirrors of src/webgpu how they sit. */
export const RIDES = 1024;

export async function createHelmets(ctx, tools, { most, night, clearLens }) {
  const { THREE } = ctx, { scene } = await tools.model('models/helmet.glb'), from = scene.getObjectByName('helmet');
  const lamp = new THREE.InstancedBufferAttribute(new Float32Array(most * 2), 2).setUsage(THREE.DynamicDrawUsage), geo = from.geometry.clone();
  const under = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(THREE.DynamicDrawUsage); // where the bike is, and how much of its rider is not there: the helmet goes with them
  geo.setAttribute('aLamp', lamp); geo.setAttribute('aUnder', under);
  const mat = from.material.clone(); // the player wears it too, with a rain of its own (photo-rider.js)
  mat.name = 'cyclists-helmets';
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = night;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aLamp; attribute vec4 aUnder; varying float vLamp, vGone;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vGone = aUnder.w;
        float away = min(1.0, dot(aLamp, aLamp) / 72.0); // the nearest street lamp, as on the people
        vLamp = (0.12 + 0.88 * max(0.0, dot(normalize(mat3(instanceMatrix) * objectNormal), normalize(vec3(aLamp.x, 4.2, aLamp.y))))) * (1.0 - away) * (1.0 - away) * 0.9;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLamp, vGone; uniform float uNight;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nif (vGone > 0.005 && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) < vGone) discard;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.70, 0.38) * vLamp * uNight;');
  };
  mat.customProgramCacheKey = () => 'cyclists-helmets';
  clearLens(mat, { foot: 'aUnder.xyz' });
  const mesh = new THREE.InstancedMesh(geo, mat, most);
  mesh.name = 'cyclists-helmets'; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = mesh.userData.moves = true;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const paints = COLOURS.map((c) => new THREE.Color(c));
  mesh.setColorAt(0, paints[0]); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage); mesh.count = 0;
  overLamplight(mesh);
  let n = 0;
  return {
    mesh,
    /** bike: its matrix; gone: 0 to 1; x, z: to the nearest lamp. */
    put(matrix, seed, bike, gone, x, z) {
      if (n === most) return;
      mesh.setMatrixAt(n, matrix); mesh.setColorAt(n, paints[Math.floor(((seed * 19.3) % 1) * paints.length)]);
      under.setXYZW(n, bike[12], bike[13], bike[14], gone); lamp.setXY(n++, x, z);
    },
    end() {
      mesh.count = n;
      for (const a of [mesh.instanceMatrix, mesh.instanceColor, lamp, under]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = n > 0; }
      n = 0;
    },
  };
}
