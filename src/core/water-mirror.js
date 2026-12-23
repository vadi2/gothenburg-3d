// The river mirrors its banks, in Cinematic: the city is drawn once more, at half size, as seen from below the water.
// Only while level water is in view. Ponds and brooks up in the hills lie at other heights and mirror the sky alone.
import * as THREE from 'three';

const LEVEL = 0.1;     // m, height of the river and the canals after draping
const HIGHEST = 250;   // m, camera height above which only the sky is mirrored: from there the banks are a few pixels

/** Makes `material` (used by water only) mirror the scene. Returns the uniforms for its shader. */
export function mirrorScene(ctx, material) {
  const { scene, camera, renderer } = ctx;
  // Finished screen colours, like the main image in post.js, so that the same shader programs serve both.
  const target = new THREE.WebGLRenderTarget(1, 1, { colorSpace: THREE.SRGBColorSpace, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) });
  Object.assign(target.texture, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); // masts and rigging would sparkle
  target.isXRRenderTarget = true;
  target.texture.internalFormat = 'RGBA8';
  const uniforms = {
    uMirror: { value: target.texture }, uMirrorDepth: { value: target.depthTexture }, uMirrorOn: { value: 0 },
    uMirrorView: { value: new THREE.Matrix4() }, uMirrorBack: { value: new THREE.Matrix4() },
  };

  const eye = new THREE.PerspectiveCamera(), flip = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * LEVEL, 0, 0, 1, 0, 0, 0, 0, 1);
  const sideways = new THREE.Matrix4().makeScale(-1, 1, 1); // a mirror image has the other handedness: turn it back
  eye.matrixAutoUpdate = eye.matrixWorldAutoUpdate = false;
  const plane = new THREE.Plane(), clip = new THREE.Vector4(), corner = new THREE.Vector4(), size = new THREE.Vector2(), clear = new THREE.Color();
  let sky = null, frame = -1;

  const aim = () => {
    eye.matrixWorld.multiplyMatrices(flip, camera.matrixWorld).multiply(sideways);
    eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
    eye.matrixWorld.decompose(eye.position, eye.quaternion, eye.scale);
    eye.near = camera.near; eye.far = camera.far;
    // Near plane in the water surface, so that nothing below it shows (Lengyel 2005).
    const p = eye.projectionMatrix.copy(camera.projectionMatrix), e = p.elements;
    plane.set(new THREE.Vector3(0, 1, 0), 0.02 - LEVEL).applyMatrix4(eye.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    corner.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    clip.multiplyScalar(2 / clip.dot(corner));
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
    eye.projectionMatrixInverse.copy(p).invert();
    uniforms.uMirrorView.value.multiplyMatrices(p, eye.matrixWorldInverse);
    uniforms.uMirrorBack.value.copy(uniforms.uMirrorView.value).invert();
  };

  const draw = () => {
    renderer.getDrawingBufferSize(size).multiplyScalar(0.5).ceil();
    if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
    aim();
    sky ??= scene.getObjectByName('sky');
    const was = {
      target: renderer.getRenderTarget(), shadows: renderer.shadowMap.autoUpdate, alpha: renderer.getClearAlpha(),
      before: scene.onBeforeRender, matrices: scene.matrixWorldAutoUpdate, sky: sky?.visible,
    };
    renderer.getClearColor(clear);
    material.visible = false;
    if (sky) sky.visible = false; // the water shader has its own sky, wherever nothing was drawn
    renderer.shadowMap.autoUpdate = false;
    scene.matrixWorldAutoUpdate = false;
    scene.onBeforeRender = () => {}; // perf-instances.js has picked the instances for the main view: keep those
    renderer.setClearColor(0, 0);
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, eye);
    renderer.setRenderTarget(was.target);
    renderer.setClearColor(clear, was.alpha);
    scene.onBeforeRender = was.before;
    scene.matrixWorldAutoUpdate = was.matrices;
    renderer.shadowMap.autoUpdate = was.shadows;
    if (sky) sky.visible = was.sky;
    material.visible = true;
  };

  // Called for every piece of water that is in view. The first level one in a frame draws the mirror image.
  let now = 0;
  ctx.onUpdate(() => { now++; });
  material.onBeforeRender = (r, s, cam, geometry) => {
    if (cam !== camera || !camera.layers.isEnabled(0) || frame === now) return;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    if (geometry.boundingBox.min.y > LEVEL + 0.5) return;
    frame = now;
    const height = camera.position.y - LEVEL;
    uniforms.uMirrorOn.value = height > 0.3 ? 1 - THREE.MathUtils.smoothstep(height, HIGHEST * 0.6, HIGHEST) : 0;
    if (uniforms.uMirrorOn.value > 0) draw();
  };
  return uniforms;
}

/** GLSL: vec4 mirrored(vec3 p, vec3 eye, vec3 normal, float rough). rgb: what the water at p mirrors, a: how much of it is not sky. */
export const MIRROR_GLSL = /* glsl */`
  uniform sampler2D uMirror; uniform highp sampler2D uMirrorDepth;
  uniform mat4 uMirrorView, uMirrorBack; uniform float uMirrorOn;
  vec4 mirrored(vec3 p, vec3 eye, vec3 n, float rough) {
    vec4 q = uMirrorView * vec4(p, 1.0);
    vec2 uv = q.xy / q.w * 0.5 + 0.5;
    // How far behind the surface the mirrored thing is: at the foot of a quay the image is sharp, higher up waves tear it.
    // The nearest of a few, or the gaps in a ship's rigging would mirror another place than its ropes.
    float reach = 120.0;
    for (int i = 0; i < 5; i++) {
      vec2 at = uv + (i == 0 ? vec2(0.0) : vec2(i & 1, i >> 1 & 1) * 0.016 - 0.008);
      vec4 hit = uMirrorBack * vec4(vec3(at, textureLod(uMirrorDepth, at, 0.0).r) * 2.0 - 1.0, 1.0);
      reach = min(reach, distance(hit.xyz / hit.w, p));
    }
    reach = max(reach, 0.5);
    vec3 along = normalize(vec3(eye.x, 0.0, eye.z) + 1e-5);
    vec4 sum = vec4(0.0);
    // Waves too small to see lean the surface towards and away from the eye: they draw the image out downwards.
    for (int i = 0; i < 6; i++) {
      vec3 m = normalize(n + along * rough * (float(i) - 2.0) * 0.4);
      vec3 rd = reflect(-eye, m);
      rd.y = abs(rd.y);
      q = uMirrorView * vec4(p + rd * reach, 1.0);
      sum += texture2D(uMirror, clamp(q.xy / q.w * 0.5 + 0.5, 0.002, 0.998));
    }
    return vec4(sum.rgb / max(sum.a, 0.01), sum.a / 6.0);
  }`;
