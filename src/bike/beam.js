// The light of the bike's headlamp. It falls on whatever is drawn in front of it: every lit material works out for each pixel where that is and how
// it faces the lamp. (It was a sheet laid over the ground, which steps, kerbs and paving cut off in straight lines.) Not a light of three.js:
// adding one would recompile every material in the city at dusk. It throws no shadows. By day it costs one comparison.
import * as THREE from 'three';

export const FAR = 20; // m that the beam reaches
const HALF_WIDTH = [0.7, 0.42]; // m at the lamp, and more with every metre

// Shared by all materials: three.js copies vectors for each of them, but hands on a typed array as it is.
const from = new Float32Array(3), ahead = new Float32Array(3); // the lamp; the way it points, flat (x, z), and how bright it is
for (const name of ['lambert', 'phong', 'standard', 'physical', 'toon']) Object.assign(THREE.ShaderLib[name].uniforms, { beamFrom: { value: from }, beamAhead: { value: ahead } });

THREE.ShaderChunk.lights_pars_begin = /* glsl */`
uniform vec3 beamFrom;
uniform vec3 beamAhead;
/** way: from the lamp, m. facing: which way the surface looks. Both in the city's axes. */
float beamOn( vec3 way, vec3 facing ) {
  float d = dot( way.xz, beamAhead.xy ), side = dot( way.xz, vec2( -beamAhead.y, beamAhead.x ) ) / ( ${HALF_WIDTH[0]} + ${HALF_WIDTH[1]} * max( d, 0.0 ) );
  float across = max( 0.0, 1.0 - side * side );
  float along = smoothstep( 0.7, 3.0, d ) * ( 1.0 - smoothstep( 3.0, ${FAR.toFixed(1)}, d ) );
  // Dipped, so as not to blind anyone: above the lamp it soon ends. Nor does it reach the street under a bridge.
  float height = ( 1.0 - smoothstep( 0.0, 0.14, way.y / max( d, 1.0 ) ) ) * smoothstep( -6.0, -3.5, way.y );
  // The road is lit at a flat angle and a wall straight on. The eye evens that out, and so does this.
  float straight = max( 0.0, - dot( normalize( way ), facing ) );
  return beamAhead.z * across * across * across * along * height * straight / ( straight + 0.06 );
}
${THREE.ShaderChunk.lights_pars_begin}`;
THREE.ShaderChunk.lights_fragment_begin += `
if ( beamAhead.z > 0.0 ) {
  mat3 cityAxes = mat3( viewMatrix ); // v * M turns back
  float beam = beamOn( cameraPosition + geometryPosition * cityAxes - beamFrom, geometryNormal * cityAxes );
  reflectedLight.directDiffuse += beam * vec3( 1.0, 0.93, 0.76 ) * BRDF_Lambert( material.diffuseColor );
}`;

/** lamp: where it is. heading: as the player's. bright: 0 is off. */
export function pointBeam(lamp, heading, bright) {
  from.set([lamp.x, lamp.y, lamp.z]);
  ahead.set([Math.sin(heading), Math.cos(heading), bright]);
}
