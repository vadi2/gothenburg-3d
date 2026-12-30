// The light of the sky between the houses. The hemisphere light shines on everything alike, so a shaded wall was as bright at the
// pavement as under the eaves, and a yard as bright as a square. But low in a narrow street most of the sky is hidden behind houses.
// core/open-sky.js works out for every 5 m of ground how much of it is gone, on which side, and how high the houses around are; every lit material looks itself up
// there. Up to the height of the roofs around the sky opens. What houses hide is not black: they send some light back, and it is warmer.
// From the air core/sun-shadow.js has a shade of its own instead. A part of the environment feature, in both levels.
import * as THREE from 'three';
import './sky-bounce.js'; // it changes the same line: the light from sunlit walls stays as it is
import { onCardOnly } from '../core/let-go.js';
import { overGround } from '../core/sun-shadow.js';
import { CELL, GROUND_BASE, GROUND_CELL, GROUND_STEP, SIDE, TOP_STEP, gridOf } from '../core/open-sky.js';

const HIDDEN = [0.42, 0.37, 0.31]; // light from a wall, as part of that from the sky it hides
const LOW = 0.85;                  // the most of a wall's sky that houses across the street can hide
const OUT = 2.5;                   // m in front of a wall at which its light is looked up
const HIGH = [30, 150];            // m of the camera above the ground, over which the shade seen from the air takes over (SHADE_FROM in core/sun-shadow.js)

// Shared by all materials: three.js copies vectors for each of them, but hands on a typed array as it is, and this texture is its own copy.
const place = new Float32Array(4); // west and north edge (m), 1 / width, 1 / height
const amount = new Float32Array(1);
const map = new THREE.DataTexture(new Uint8Array([0, 128, 128, 255]), 1, 1);
map.minFilter = map.magFilter = THREE.LinearFilter;
map.clone = () => map;
for (const name of ['lambert', 'phong', 'standard', 'physical', 'toon']) {
  Object.assign(THREE.ShaderLib[name].uniforms, { openSkyMap: { value: map }, openSkyPlace: { value: place }, openSkyAmount: { value: amount } });
}

const replace = (chunk, from, to) => {
  if (!THREE.ShaderChunk[chunk].includes(from)) throw new Error(`sky-open: ${chunk} has changed`);
  THREE.ShaderChunk[chunk] = THREE.ShaderChunk[chunk].replace(from, to);
};
const HEMI = 'vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );';
replace('lights_pars_begin', HEMI, `${HEMI}\n  irradiance *= skyBetween;`);
THREE.ShaderChunk.lights_pars_begin = /* glsl */`
uniform sampler2D openSkyMap;
uniform vec4 openSkyPlace;
uniform float openSkyAmount[ 1 ];
vec3 skyBetween = vec3( 1.0 );
/** at: in the city, m. facing: which way the surface looks. */
vec3 skyLeft( vec3 at, vec3 facing ) {
  vec2 spot = clamp( ( at.xz + facing.xz * ${OUT.toFixed(1)} - openSkyPlace.xy ) * openSkyPlace.zw, 0.002, 0.998 );
  vec3 here = texture2D( openSkyMap, spot * vec2( 1.0, 2.0 / 3.0 ) ).xyz * 255.0;
  vec2 heights = texture2D( openSkyMap, vec2( 0.0, 2.0 / 3.0 ) + spot * vec2( 0.5, 1.0 / 3.0 ) ).xy * 255.0;
  float hidden = here.x / 255.0;
  // Only what is hidden in front of a wall counts, not the wall itself. And low in the sky counts most, where the house across the street is.
  // 1.57 is pi / 2: with all of the half in front hidden, ahead is 1 (see SIDE).
  float ahead = clamp( hidden + 1.57 / ${SIDE.toFixed(1)} * dot( here.yz - 128.0, facing.xz ), 0.0, 1.0 );
  hidden = mix( ${LOW.toFixed(2)} * sqrt( ahead ), hidden, max( facing.y, 0.0 ) );
  float up = ( at.y - heights.y * ${GROUND_STEP.toFixed(2)} - ${GROUND_BASE.toFixed(1)} ) / max( heights.x * ${TOP_STEP.toFixed(2)}, 1.0 );
  return mix( vec3( 1.0 ), vec3( ${HIDDEN.join(', ')} ), hidden * clamp( 1.0 - up, 0.0, 1.0 ) );
}
${THREE.ShaderChunk.lights_pars_begin}`;
const AMBIENT = 'vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );';
replace('lights_fragment_begin', AMBIENT, `if ( openSkyAmount[ 0 ] > 0.0 ) {
    mat3 toCity = mat3( viewMatrix ); // v * M turns back
    skyBetween = mix( vec3( 1.0 ), skyLeft( cameraPosition + geometryPosition * toCity, geometryNormal * toCity ), openSkyAmount[ 0 ] );
  }
  ${AMBIENT}`);

export function addOpenSky(ctx) {
  let ready = false, asked = false;
  ctx.onUpdate(() => {
    // Not before every feature is up: until then houses are still taken from the list or made higher.
    if (!asked) { asked = true; ctx.background('light between the houses', make(ctx).then(() => { ready = true; })); }
    amount[0] = ready ? (1 - ctx.sky.night) * (1 - THREE.MathUtils.smoothstep(overGround(ctx), ...HIGH)) : 0;
  });
}

async function make(ctx) {
  const { buildings } = await ctx.load('buildings'), ground = ctx.groundAt ?? ctx.heightAt;
  const houses = [], box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const b of [...buildings, ...(ctx.modelled ?? [])]) {
    if (!(b.h > 0) || b.mh || b.open || b.c === 'roof') continue; // no height, or open below
    const rings = b.r.map((r) => r.map((v, i) => (i % 2 ? -v : v) / 10));
    for (let i = 0; i < rings[0].length; i += 2) {
      const x = rings[0][i], z = rings[0][i + 1];
      box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], z); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], z);
    }
    houses.push({ rings, height: b.h / 10 });
  }
  if (!houses.length) return;
  const grid = gridOf(box), { x0, z0, w, h, gw, gh } = grid;
  const levels = Float32Array.from({ length: gw * gh }, (_, i) => ground(x0 + (i % gw) * GROUND_CELL, z0 + Math.floor(i / gw) * GROUND_CELL));
  const data = await inWorker({ grid, houses, ground: levels });
  map.dispose(); // another size
  map.image = { data, width: w, height: h * 1.5 };
  onCardOnly(ctx.renderer, map);
  map.needsUpdate = true;
  place.set([x0, z0, 1 / (w * CELL), 1 / (h * CELL)]);
}

function inWorker(job) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../core/worker-open-sky.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { worker.terminate(); resolve(data); };
    worker.onerror = (err) => { worker.terminate(); reject(err); };
    worker.postMessage(job, [job.ground.buffer]);
  });
}
