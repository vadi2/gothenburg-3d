// The river mirrors its banks, in Cinematic: the city is drawn once more, at half size, as seen from below the water.
// Only while level water can be seen: the graphics card tells, a frame or two later, whether houses hide all of it.
// There is one mirror. It lies in the nearest pond in view, else in the river; other water mirrors the sky alone.
import * as THREE from 'three';
import { HEAD } from '../bridges/dammet.js';
import { DROP } from './low-water.js';

const RIVER = 0.05 - DROP; // m, height of the river and the canals after draping
const POND = 80;       // m², a smaller one is not worth a mirror
const POND_FAR = 140;  // m, from its edge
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
    uMirror: { value: target.texture }, uMirrorDepth: { value: target.depthTexture }, uMirrorOn: { value: 0 }, uMirrorLevel: { value: RIVER },
    uMirrorView: { value: new THREE.Matrix4() }, uMirrorBack: { value: new THREE.Matrix4() },
  };

  const eye = new THREE.PerspectiveCamera(), flip = new THREE.Matrix4().makeScale(1, -1, 1);
  const sideways = new THREE.Matrix4().makeScale(-1, 1, 1); // a mirror image has the other handedness: turn it back
  eye.matrixAutoUpdate = eye.matrixWorldAutoUpdate = false;
  const plane = new THREE.Plane(), clip = new THREE.Vector4(), corner = new THREE.Vector4(), size = new THREE.Vector2(), clear = new THREE.Color();
  let sky = null, frame = -1;

  const aim = () => {
    const level = uniforms.uMirrorLevel.value;
    flip.elements[13] = 2 * level;
    eye.matrixWorld.multiplyMatrices(flip, camera.matrixWorld).multiply(sideways);
    eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
    eye.matrixWorld.decompose(eye.position, eye.quaternion, eye.scale);
    eye.near = camera.near; eye.far = camera.far;
    // Near plane in the water surface, so that nothing below it shows (Lengyel 2005).
    const p = eye.projectionMatrix.copy(camera.projectionMatrix), e = p.elements;
    plane.set(new THREE.Vector3(0, 1, 0), 0.02 - level).applyMatrix4(eye.matrixWorldInverse);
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
    material.visible = probe.visible = false;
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
    material.visible = probe.visible = true;
  };

  // Can any of it be seen? The graphics card counts, when everything solid has been drawn, on an invisible copy of the
  // river or the pond. A pond that turns out to be hidden is left alone for a while, and the river gets its turn.
  const gl = renderer.getContext(), query = gl.createQuery();
  let now = 0, seen = -Infinity, open = false, asking = false, shown = 0, probe = null, bodies = null, body = null, asked = null, since = 0, wait = 0;
  const frustum = new THREE.Frustum(), view = new THREE.Matrix4();
  /** The pond to mirror in, or the river. */
  const choose = () => {
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let best = bodies[0], bd = POND_FAR;
    for (let i = 1; i < bodies.length; i++) {
      const b = bodies[i], d = b.box.distanceToPoint(camera.position) * (b === body ? 0.8 : 1); // the one in use stays a little longer
      if (d < bd && now >= b.hidden && camera.position.y - b.level > 0.3 && frustum.intersectsBox(b.box)) { best = b; bd = d; }
    }
    return best;
  };
  const addProbe = () => {
    probe = new THREE.Mesh(body.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
    probe.userData.noTile = true;
    probe.onBeforeRender = (r, s, cam) => {
      if (cam !== camera || open && !gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) return;
      if (open && asked === body && gl.getQueryParameter(query, gl.QUERY_RESULT)) seen = now;
      asked = body;
      gl.beginQuery(gl.ANY_SAMPLES_PASSED, query);
      open = asking = true;
    };
    probe.onAfterRender = () => {
      if (asking) gl.endQuery(gl.ANY_SAMPLES_PASSED);
      asking = false;
    };
    const last = new THREE.Group(); // groups are sorted before single meshes; the terrain is one too
    last.renderOrder = 5;
    scene.add(last.add(probe));
  };
  ctx.onUpdate((dt) => {
    if (!probe) { // by now the water lies at its final height
      bodies = levelBodies(ctx.water.mesh.geometry);
      body = bodies[0];
      addProbe();
    }
    while (ctx.water.far?.length) bodies.push(...levelBodies(ctx.water.far.pop(), true).slice(1)); // outskirts.js
    now++;
    if ((wait -= dt) < 0) {
      wait = 0.2;
      if (body !== bodies[0] && now - Math.max(seen, since) > 20) body.hidden = now + 180;
      const next = choose();
      if (next !== body) {
        body = next; since = now; seen = -Infinity;
        probe.geometry = body.geometry;
        uniforms.uMirrorLevel.value = body.level;
      }
    }
    shown = now - seen < 12 ? Math.min(1, shown + dt * 4) : 0; // fades in, because the answer comes late
  });

  // Called for every piece of water in the direction of view. The first one in a frame draws the mirror image.
  material.onBeforeRender = (r, s, cam) => {
    if (cam !== camera || !camera.layers.isEnabled(0) || frame === now) return;
    frame = now;
    const height = camera.position.y - uniforms.uMirrorLevel.value;
    uniforms.uMirrorOn.value = height > 0.3 ? shown * (1 - THREE.MathUtils.smoothstep(height, HIGHEST * 0.6, HIGHEST)) : 0;
    if (uniforms.uMirrorOn.value > 0) draw();
  };
  return uniforms;
}

/**
 * Water that lies level: first the river with its canals and what is dammed up by Ullevi, then each pond, as {geometry, level, box, hidden}.
 * Triangles belong together when they share a corner. What slopes after draping cannot be a mirror and is left out.
 * steep: some corners of it may climb a bank, as the coarse ground beyond the city makes them.
 */
export function levelBodies(geometry, steep = false) {
  const { array } = geometry.attributes.position, kind = geometry.attributes.color, river = [], still = [];
  const corners = new Map(), group = [];
  const root = (i) => { while (group[i] !== i) i = group[i] = group[group[i]]; return i; };
  for (let a = 0; a < array.length; a += 9) {
    if (kind.getX(a / 3) > 0.8) { // a pond is 1, canals and small rivers 0.6
      const n = group.push(group.length) - 1;
      still.push(a);
      for (let k = 0; k < 9; k += 3) {
        const key = Math.round(array[a + k] * 20) * 2 ** 24 + Math.round(array[a + k + 2] * 20), other = corners.get(key);
        if (other === undefined) corners.set(key, n); else group[root(n)] = root(other);
      }
    } else if (Math.max(array[a + 1], array[a + 4], array[a + 7]) < RIVER + HEAD + 0.05) for (let k = 0; k < 9; k++) river.push(array[a + k]);
  }
  const ponds = new Map();
  still.forEach((a, n) => {
    const at = root(n);
    if (!ponds.has(at)) ponds.set(at, []);
    for (let k = 0; k < 9; k++) ponds.get(at).push(array[a + k]);
  });
  const make = (points, level) => {
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    g.computeBoundingBox();
    return { geometry: g, box: g.boundingBox, level, hidden: 0 };
  };
  const out = [make(river, RIVER)];
  for (const p of ponds.values()) {
    let area = 0, sum = 0, even = 0, low = Infinity, high = -Infinity;
    for (let i = 0; i < p.length; i += 9) {
      const size = Math.abs((p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]) - (p[i + 6] - p[i]) * (p[i + 5] - p[i + 2])) / 2;
      area += size; sum += size * (p[i + 1] + p[i + 4] + p[i + 7]) / 3;
      low = Math.min(low, p[i + 1], p[i + 4], p[i + 7]); high = Math.max(high, p[i + 1], p[i + 4], p[i + 7]);
    }
    const heights = steep ? p.filter((_, i) => i % 3 === 1).sort((a, b) => a - b) : [], level = steep ? heights[heights.length >> 1] : sum / area;
    if (steep) for (const y of heights) even += Math.abs(y - level) < 0.3;
    if (area > POND && (steep ? even > 0.85 * heights.length : high - low < 0.4)) out.push(make(p, level));
  }
  return out;
}

/** GLSL: vec4 mirrored(vec3 p, vec3 eye, vec3 normal, float rough). rgb: what the water at p mirrors, a: how much of it is not sky. */
export const MIRROR_GLSL = /* glsl */`
  uniform sampler2D uMirror; uniform highp sampler2D uMirrorDepth;
  uniform mat4 uMirrorView, uMirrorBack; uniform float uMirrorOn, uMirrorLevel;
  vec4 mirrored(vec3 p, vec3 eye, vec3 n, float rough) {
    vec4 q = uMirrorView * vec4(p, 1.0);
    vec2 uv = q.xy / q.w * 0.5 + 0.5;
    // How far behind the surface the mirrored thing is: at the foot of a quay the image is sharp, higher up waves tear it.
    // The nearest of a few, or the gaps in a ship's rigging would mirror another place than its ropes.
    // They lie another way round for every pixel: in a fixed square, each pile of a jetty stood in a pale box with sharp edges.
    float reach = 120.0, turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), out1 = fract(turn * 7.31 + 0.5);
    for (int i = 0; i < 5; i++) {
      float way = 6.2832 * turn + 1.5708 * float(i);
      vec2 at = uv + (i == 0 ? vec2(0.0) : vec2(cos(way), sin(way)) * 0.011 * sqrt(fract(out1 + 0.25 * float(i))));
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
