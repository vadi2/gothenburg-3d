// Light on the ground: from street lamps, headlights, trams and shop windows. Each of these is a flat sheet of light a little above the ground.
// Laid over the picture, whatever rose above the sheet cut it off in a straight line: steps, kerbs, a slope, the floor of a terrace. So near the
// rider the sheets are not laid over the picture: they are drawn from above into one small texture, light and height, and every lit material looks up
// there how much light falls on it, whatever it is: a step, a wall, a person. Further away, and from the air, they are the sheets they were.
// The material of a sheet says both, see `handedOver` and `castLight`; `lightFromAbove` makes the second one of it.
import * as THREE from 'three';
import { overGround } from './sun-shadow.js';

const SIZE = 256, REACH = 105;  // m: side of the texture; how far round its middle sheets are drawn into it. The rest is room for the largest of them, half a tram's
const AHEAD = 60;               // m from the camera to the middle, the way it looks
const HIGH = [35, 70];          // m of the camera above the ground over which it all goes back to sheets

// Shared by all materials: three.js copies vectors for each of them, but hands on a typed array as it is, and this texture is its own copy.
const place = new Float32Array(4); // west and south edge (m), 1 / SIZE, height that heights count from
const on = new Float32Array(1);
const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
target.texture.clone = () => target.texture;
target.texture.isRenderTargetTexture = false; // or three.js would give the materials no texture at all
for (const name of ['lambert', 'phong', 'standard', 'physical', 'toon']) {
  Object.assign(THREE.ShaderLib[name].uniforms, { groundLight: { value: target.texture }, groundLightPlace: { value: place }, groundLightOn: { value: on } });
}
THREE.ShaderChunk.lights_pars_begin = /* glsl */`
uniform sampler2D groundLight;
uniform vec4 groundLightPlace;
uniform float groundLightOn[ 1 ];
/** at: in the city, m. facing: which way the surface looks. */
vec3 lightOnGround( vec3 at, vec3 facing ) {
  vec2 spot = at.xz + facing.xz; // a wall has the light of the ground a metre in front of it
  spot = vec2( spot.x - groundLightPlace.x, groundLightPlace.y - spot.y ) * groundLightPlace.z;
  if ( spot != clamp( spot, 0.0, 1.0 ) ) return vec3( 0.0 );
  vec4 light = textureLod( groundLight, spot, 0.0 );
  float up = at.y - groundLightPlace.w - light.a / max( light.r + light.g + light.b, 1e-4 );
  // Not on what lies under a bridge, and less and less up a wall; hardly on what faces down.
  return light.rgb * smoothstep( -3.0, -1.2, up ) * ( 1.0 - smoothstep( 0.6, 6.0, up ) ) * mix( 0.45, facing.y > 0.0 ? 1.0 : 0.1, abs( facing.y ) );
}
${THREE.ShaderChunk.lights_pars_begin}`;
THREE.ShaderChunk.lights_fragment_begin += `
if ( groundLightOn[ 0 ] > 0.0 ) {
  mat3 cityAxes = mat3( viewMatrix ); // v * M turns back
  reflectedLight.directDiffuse += lightOnGround( cameraPosition + geometryPosition * cityAxes, geometryNormal * cityAxes ) * BRDF_Lambert( material.diffuseColor );
}`;

const round = { value: new THREE.Vector3() }, base = { value: 0 }; // the middle, x and z, and 0..1 how much is handed over
/** For the uniforms of a sheet's material. */
export const HANDOVER = { uLitRound: round, uLitBase: base };
/** For its vertex shader. handedOver: 0..1, how much of the light at this place comes by the texture. What is left is the sheet's own. */
export const HANDED_OVER = /* glsl */`
uniform vec3 uLitRound; uniform float uLitBase;
float handedOver(vec2 at) {
  float here = uLitRound.z * (1.0 - smoothstep(${(0.75 * REACH).toFixed(1)}, ${REACH.toFixed(1)}, distance(at, uLitRound.xy)));
  #ifdef FROM_ABOVE
    return here;
  #else
    return 1.0 - here;
  #endif
}`;
/** For the end of its fragment shader, `#ifdef FROM_ABOVE`. light: how much falls there; high: the height of the ground there, less uLitBase. */
export const CAST_LIGHT = /* glsl */`
vec4 castLight(vec3 light, float high) { return vec4(light, (light.r + light.g + light.b) * high); }`;

const above = new THREE.Scene(), twins = [];
above.matrixWorldAutoUpdate = false;
/** The same mesh, seen from above into the texture. Its material is a ShaderMaterial with all this in it. */
export function lightFromAbove(mesh) {
  const { uniforms, vertexShader, fragmentShader, name } = mesh.material;
  const material = mesh.material.userData.fromAbove ??= new THREE.ShaderMaterial({
    name: `${name}-from-above`, uniforms, vertexShader, fragmentShader, defines: { ...mesh.material.defines, FROM_ABOVE: '' }, side: THREE.DoubleSide,
    depthTest: false, depthWrite: false, toneMapped: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  });
  const twin = mesh.isInstancedMesh ? new THREE.InstancedMesh(mesh.geometry, material, 0) : new THREE.Mesh(mesh.geometry, material);
  if (mesh.isInstancedMesh) twin.instanceMatrix = mesh.instanceMatrix;
  twin.frustumCulled = twin.matrixAutoUpdate = false;
  above.add(twin);
  twins.push([mesh, twin]);
}

/** Call once. Draws the texture anew in every frame in the dark. */
export function installGroundLight(ctx) {
  const eye = new THREE.OrthographicCamera(-SIZE / 2, SIZE / 2, SIZE / 2, -SIZE / 2, -600, 600), way = new THREE.Vector3(), { renderer, camera, sky } = ctx;
  const pixels = ctx.quality === 'cinematic' ? 1024 : 512, texel = SIZE / pixels, clear = new THREE.Color();
  target.setSize(pixels, pixels);
  eye.rotation.x = -Math.PI / 2;
  ctx.onUpdate(() => {
    const share = sky.lamps > 0.02 ? 1 - THREE.MathUtils.smoothstep(overGround(ctx), ...HIGH) : 0;
    round.value.z = on[0] = share;
    if (!share) return;
    camera.getWorldDirection(way).setY(0).normalize().multiplyScalar(AHEAD).add(camera.position);
    const x = Math.round(way.x / texel) * texel, z = Math.round(way.z / texel) * texel; // whole pixels, or it would shimmer
    round.value.set(x, z, share);
    base.value = camera.position.y;
    place.set([x - SIZE / 2, z + SIZE / 2, 1 / SIZE, camera.position.y]);
    eye.position.set(x, camera.position.y, z); eye.updateMatrixWorld();
    for (const [mesh, twin] of twins) {
      twin.visible = mesh.visible && mesh.parent.visible;
      if (mesh.isInstancedMesh) twin.count = mesh.count;
    }
    const was = renderer.getRenderTarget(), alpha = renderer.getClearAlpha(); renderer.getClearColor(clear);
    renderer.setRenderTarget(target); renderer.setClearColor(0, 0);
    renderer.render(above, eye);
    renderer.setRenderTarget(was); renderer.setClearColor(clear, alpha);
  });
}
