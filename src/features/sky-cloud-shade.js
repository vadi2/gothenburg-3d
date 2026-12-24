// Shadows of the clouds, drifting over the city: soft patches a few hundred metres across in which the sun is weaker.
//
// The photographed skies show broken cloud, but the sun shone on every street alike. Every lit material gets the shade, as it is
// worked out where three.js adds the sun; `sunCloud` is the part of the sunlight left at a pixel, for shaders that use SUN_COLOR
// (core/sun-shadow.js). The pattern is made of a few sines: no texture, and nothing to load.
import * as THREE from 'three';
import '../core/sun-shadow.js'; // its SUN_COLOR comes first

const WIND = [5.5, -2.5];     // m/s, x and z: a breeze from the west-south-west
const LEFT = 0.12;            // part of the sunlight that comes through a cloud
const LOW = 9, HIGH = 22;     // degrees: below LOW the sun shines in under the clouds, from HIGH on they shade fully

// Shared by all materials: three.js copies vectors for each of them, but hands on a typed array as it is.
const state = new Float32Array(4); // how far it has drifted in x and z (m), strength, unused
for (const name of ['lambert', 'phong', 'standard', 'physical', 'toon']) THREE.ShaderLib[name].uniforms.cloudShade = { value: state };

THREE.ShaderChunk.lights_pars_begin = /* glsl */`
#if NUM_SUN_LIGHTS > 0
  uniform vec4 cloudShade;
  float sunCloud = 1.0;
  // About a quarter of the city lies in shade; the start of the game, Gustaf Adolfs torg, in the sun.
  float cloudSun( vec2 at ) {
    vec2 p = ( at - cloudShade.xy ) * 0.0082, q = p;
    p += 1.1 * sin( p.yx * vec2( 0.57, 0.71 ) + vec2( 1.3, 4.1 ) );
    p += 0.35 * sin( p.yx * vec2( 2.3, 2.9 ) + vec2( 0.4, 2.2 ) );
    return 1.0 - cloudShade.z * smoothstep( 0.2, 0.55, sin( p.x ) * sin( p.y * 0.83 ) + 0.3 * sin( q.x * 0.31 + 0.5 ) * sin( q.y * 0.37 + 1.0 ) );
  }
#endif
${THREE.ShaderChunk.lights_pars_begin}
#if NUM_SUN_LIGHTS > 0
  #undef SUN_COLOR
  #define SUN_COLOR ( sunLights[ 0 ].color * sunCloud )
#endif
`;
const SUN = 'getSunLightInfo( sunLight, directLight );';
if (!THREE.ShaderChunk.lights_fragment_begin.includes(SUN)) throw new Error('sky-cloud-shade: three.js changed how it adds the sun');
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(SUN, `${SUN}
    if ( cloudShade.z > 0.0 ) sunCloud = cloudSun( cameraPosition.xz + ( geometryPosition * mat3( viewMatrix ) ).xz );
    directLight.color *= sunCloud;`);

export function addCloudShade(ctx) {
  const { sky } = ctx;
  sky.onChange(() => {
    const high = Math.asin(sky.sunDir.y) * 180 / Math.PI;
    state[2] = sky.rain ? 0 : (1 - LEFT) * THREE.MathUtils.smoothstep(high, LOW, HIGH);
  });
  ctx.onUpdate((dt) => { state[0] += WIND[0] * dt; state[1] += WIND[1] * dt; });
}
