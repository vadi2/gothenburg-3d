// Light in the shade. By day a wall the sun does not reach still faces a street and houses that it does reach, and gets
// some of their warm light back. Without it every shaded wall has the same grey. Worked out from the light directions the
// shaders have anyway, so it needs no pass, texture or uniform, and is the same at both quality levels.
// Not a feature itself (no default export). Import before the first material is drawn.
import * as THREE from 'three';
import './sky-cloud-shade.js'; // sunCloud

const AMOUNT = [0.21, 0.17, 0.12]; // part of the sunlight that comes back, after the colour of an average facade

const DONE = 'vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );';
const chunk = THREE.ShaderChunk.lights_pars_begin;
if (!chunk.includes(DONE)) throw new Error('sky-bounce: three.js changed its hemisphere light');
THREE.ShaderChunk.lights_pars_begin = chunk.replace(DONE, `${DONE}
  #if NUM_SUN_LIGHTS > 0 // the sun after sun-shadow.js has swapped it; its SUN_DIRECTION is defined further down
    // The level part of the way to the sun: nothing with the sun straight above, most when it is low and shines on whole walls.
    vec3 sunward = sunLights[ 0 ].direction;
    sunward -= hemiLight.direction * dot( sunward, hemiLight.direction );
    irradiance += sunLights[ 0 ].color * sunCloud * vec3( ${AMOUNT.join(', ')} ) * max( 0.0, - dot( normal, sunward ) );
  #endif`);
