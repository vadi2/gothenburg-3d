// The final image in Cinematic: contact shading (ambient occlusion), haze, light shafts, wet streets that mirror the houses, depth of field, bloom and a colour grade, in one chain.
// Standard draws straight to the screen, exactly as without this file.
//
// The city is drawn into a texture with its finished screen colours, not with linear light: the sky, the fog and
// every glow in src/features mix in screen colours. `isXRRenderTarget` is three's switch for that; it also means that
// the shaders are the very ones compiled for the canvas while loading.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const BLOOM_LEVELS = 5; // each half the size of the one before

/** Returns the function that draws a frame. */
export function createPost(ctx) {
  const { renderer, scene, camera, quality } = ctx;
  if (quality !== 'cinematic') return () => renderer.render(scene, camera);

  const target = (options) => new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, ...options });
  const city = target({ depthBuffer: true, samples: 4, colorSpace: THREE.SRGBColorSpace, depthTexture: new THREE.DepthTexture(1, 1, THREE.FloatType) });
  city.isXRRenderTarget = true;
  city.texture.internalFormat = 'RGBA8'; // as three makes the multisampled buffer; by itself it would pick sRGB for the texture
  const shade = [target(), target()]; // r: how open to the sky, gba: distance, so that the blur stops at edges
  const bloom = Array.from({ length: BLOOM_LEVELS }, () => target({ type: THREE.HalfFloatType }));
  const shafts = target();
  const mirror = target(); // what wet ground reflects; alpha: whether anything was found
  const soft = target({ type: THREE.HalfFloatType }); // what lies behind the rider, out of focus

  const size = new THREE.Vector2(), current = new THREE.Vector2();
  const texel = new THREE.Vector2(), shared = {
    depth: { value: city.depthTexture }, unproject: { value: camera.projectionMatrixInverse }, project: { value: camera.projectionMatrix },
  };
  const reachFar = { value: 0 };
  const occlusion = pass(OCCLUSION, { ...shared, reachFar, halfSize: { value: new THREE.Vector2() } });
  const blur = pass(BLUR, { reachFar, map: { value: null }, step_: { value: new THREE.Vector2() } });
  const bright = pass(BRIGHT, { map: { value: city.texture }, texel: { value: texel } });
  const down = pass(DOWN, { map: { value: null }, texel: { value: texel } });
  const up = pass(UP, { map: { value: null }, texel: { value: texel } });
  Object.assign(up.material, { blending: THREE.AdditiveBlending, transparent: true });
  const sunAt = { value: new THREE.Vector3() }; // x, y: where on the screen; z: how strong the shafts are
  const rays = pass(RAYS, { depth: shared.depth, sunAt, aspect: { value: 1 } });
  const wet = { value: 0 }; // 1 while it rains
  const reflect = pass(MIRROR, { ...shared, map: { value: city.texture }, world: { value: camera.matrixWorld } });
  reflect.material.name = 'wet mirror'; // tests/wet-streets.mjs looks for it
  const lens = { value: new THREE.Vector2() }; // where the blur starts (m), and how wide it gets (part of the screen height)
  const defocus = pass(DEFOCUS, { ...shared, lens, map: { value: city.texture }, aspect: { value: 1 } });
  const final = pass(FINAL, {
    soft: { value: soft.texture }, lens, shafts: { value: shafts.texture }, sunAt, world: { value: camera.matrixWorld }, ground: { value: 0 }, haze: { value: 0 },
    horizon: { value: new THREE.Vector3() }, glow: { value: new THREE.Vector3() }, sunDir: { value: new THREE.Vector3() },
    wet, mirror: { value: mirror.texture }, ...shared, reachFar, map: { value: city.texture }, shade: { value: shade[0].texture }, bloom: { value: bloom[0].texture },
    fog: { value: new THREE.Vector2() }, mood: { value: new THREE.Vector2() }, time: { value: 0 }, aspect: { value: 1 },
  });

  const rare = [[rays, shafts], [defocus, soft], [reflect, mirror]]; // not in every picture

  const resize = () => {
    renderer.getDrawingBufferSize(size); // follows both the window and perf.js, which lowers the pixel ratio
    if (size.equals(current)) return;
    current.copy(size);
    city.setSize(size.x, size.y);
    const half = (n, k) => Math.max(1, Math.ceil(n / 2 ** k));
    for (const t of shade) t.setSize(half(size.x, 1), half(size.y, 1));
    bloom.forEach((t, i) => t.setSize(half(size.x, i + 1), half(size.y, i + 1)));
    occlusion.material.uniforms.halfSize.value.set(shade[0].width, shade[0].height);
    shafts.setSize(half(size.x, 2), half(size.y, 2));
    soft.setSize(half(size.x, 1), half(size.y, 1));
    mirror.setSize(half(size.x, 1), half(size.y, 1));
    rays.material.uniforms.aspect.value = defocus.material.uniforms.aspect.value = final.material.uniforms.aspect.value = size.x / size.y;
  };
  const draw = (quad, to, from) => {
    if (from) {
      quad.material.uniforms.map.value = from.texture;
      texel.set(1 / from.width, 1 / from.height);
    }
    renderer.setRenderTarget(to);
    quad.render(renderer);
  };

  const sun = new THREE.Vector3(), view = new THREE.Vector3();
  /** Where the sun is on the screen, and whether it makes shafts: a low sun in clear weather, somewhere in front of you. */
  const placeSun = (sky) => {
    sunAt.value.z = 0;
    if (!sky || sky.rain) return;
    const ahead = camera.getWorldDirection(view).dot(sky.sunDir);
    const strength = THREE.MathUtils.smoothstep(ahead, 0.35, 0.8) * THREE.MathUtils.smoothstep(sky.sunDir.y, -0.02, 0.04)
      * (1 - 0.75 * THREE.MathUtils.smoothstep(sky.sunDir.y, 0.25, 0.6));
    if (!strength) return;
    sun.copy(camera.position).addScaledVector(sky.sunDir, 1000).project(camera);
    sunAt.value.set(sun.x / 2 + 0.5, sun.y / 2 + 0.5, strength);
  };

  /**
   * Focus on the rider. A lens that looks at something far away, as from the air, blurs nothing behind it; neither
   * does one that is nearly closed because the sun is high, as in every photo of a street at noon.
   */
  const focus = (noon) => {
    const away = camera.position.distanceTo(ctx.player.position);
    if (ctx.player.walking) { lens.value.set(20, 0); return; } // eyes look at one thing after another, and all of it is sharp
    lens.value.set(Math.max(20, away * 4), 0.0021 * (1 - THREE.MathUtils.smoothstep(away, 12, 40)) * (1 - noon));
  };

  renderer.info.autoReset = false; // count the whole frame, not only its last pass
  return () => {
    renderer.info.reset();
    resize();
    const { autoClear } = renderer;
    renderer.setRenderTarget(city);
    renderer.render(scene, camera);

    const ground = ctx.heightAt(camera.position.x, camera.position.z), { sky } = ctx;
    placeSun(sky);
    // 0 in the evening and at night, 1 under a high, clear sun: sunDir.y is the sine of its height, 16 to 33 degrees here.
    const noon = sky && !sky.rain ? THREE.MathUtils.smoothstep(sky.sunDir.y, 0.28, 0.54) * (1 - sky.night) : 0;
    focus(noon);
    // On the ground, far streets would only shimmer; from the air it is the blocks themselves that need it.
    reachFar.value = 400 + 4 * Math.max(0, camera.position.y - ground - 15);
    renderer.autoClear = false; // every pass covers its whole target, and `up` adds to what is there
    draw(occlusion, shade[0]);
    blur.material.uniforms.step_.value.set(1 / shade[0].width, 0);
    draw(blur, shade[1], shade[0]);
    blur.material.uniforms.step_.value.set(0, 1 / shade[0].height);
    draw(blur, shade[0], shade[1]);

    for (const [quad, to] of rare.splice(0)) draw(quad, to); // once behind the loading screen, or their programs hold up the ride
    if (sunAt.value.z) draw(rays, shafts);
    if (lens.value.y) draw(defocus, soft);
    wet.value = sky?.rain ? 1 : 0;
    if (wet.value) draw(reflect, mirror);
    draw(bright, bloom[0], city);
    for (let i = 1; i < BLOOM_LEVELS; i++) draw(down, bloom[i], bloom[i - 1]);
    for (let i = BLOOM_LEVELS - 1; i > 0; i--) draw(up, bloom[i - 1], bloom[i]);

    const u = final.material.uniforms;
    if (scene.fog) u.fog.value.set(scene.fog.near, scene.fog.far);
    if (sky) {
      u.mood.value.set(sky.uniforms.glowI.value, sky.night);
      for (const k of ['horizon', 'glow', 'sunDir']) u[k].value.copy(sky.uniforms[k].value);
      u.haze.value = 0.0007 * (sky.rain ? 1.8 : 1 + 0.5 * sky.uniforms.glowI.value - 0.65 * noon);
      u.ground.value = ground;
    }
    u.time.value = performance.now() / 1000 % 64;
    draw(final, null);
    renderer.autoClear = autoClear;
  };
}

function pass(fragmentShader, uniforms) {
  return new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false, toneMapped: false, fog: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 vUv;\n${fragmentShader}`,
  }));
}

const VIEW_POSITION = /* glsl */`
  uniform sampler2D depth; uniform mat4 unproject;
  vec3 viewAt(vec2 uv) {
    vec4 p = unproject * vec4(vec3(uv, textureLod(depth, uv, 0.0).r) * 2.0 - 1.0, 1.0);
    return p.xyz / p.w;
  }`;
// How wide a point is smeared, as a part of the screen height.
const LENS = /* glsl */`
  uniform vec2 lens;
  float smear(float dist) { float t = max(0.0, 1.0 - lens.x / dist); return lens.y * t * t; }`;
const PACK = /* glsl */`
  uniform float reachFar; // m, no contact shading beyond this
  vec2 pack(float z) { float v = clamp(z / reachFar, 0.0, 1.0) * 255.0; return vec2(floor(v) / 255.0, fract(v)); }
  float unpack(vec2 p) { return (p.x * 255.0 + p.y) / 255.0 * reachFar; }`;

// Scalable ambient obscurance (McGuire et al. 2012): how much of the hemisphere above a point is taken by what is near.
const OCCLUSION = /* glsl */`
  uniform mat4 project; uniform vec2 halfSize;
  ${VIEW_POSITION} ${PACK}
  const int SAMPLES = 14;
  void main() {
    vec3 P = viewAt(vUv);
    float dist = -P.z;
    if (dist > reachFar) { gl_FragColor = vec4(1.0); return; }
    // The normal, from the neighbours on the same surface.
    vec2 t = 1.0 / halfSize;
    vec3 l = P - viewAt(vUv - vec2(t.x, 0.0)), r = viewAt(vUv + vec2(t.x, 0.0)) - P;
    vec3 b = P - viewAt(vUv - vec2(0.0, t.y)), a = viewAt(vUv + vec2(0.0, t.y)) - P;
    vec3 N = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(a.z) ? b : a));

    // The bias also keeps paths, which lie a few centimetres above the ground, from drawing a dark line along their edge.
    float radius = max(1.6, dist * 0.05); // m; wider far away, or streets seen from the air get none
    float reach = min(radius * project[1][1] * 0.5 / dist, 0.25); // part of the screen height
    float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
    float bias = 0.07 + dist * 0.0025, r2 = radius * radius, sum = 0.0;
    for (int i = 0; i < SAMPLES; i++) {
      float k = (float(i) + 0.5) / float(SAMPLES), angle = k * 43.9823 + spin;
      vec3 v = viewAt(vUv + vec2(cos(angle) * halfSize.y / halfSize.x, sin(angle)) * reach * k) - P;
      float vv = dot(v, v), f = max(r2 - vv, 0.0) / r2;
      sum += f * f * f * max(dot(v, N) - bias, 0.0) / (vv + 0.06) * radius;
    }
    gl_FragColor = vec4(clamp(1.0 - sum * 1.5 / float(SAMPLES), 0.0, 1.0), pack(dist), 1.0);
  }`;

const BLUR = /* glsl */`
  uniform sampler2D map; uniform vec2 step_;
  ${PACK}
  void main() {
    vec4 c = texture2D(map, vUv);
    float z = unpack(c.gb), sum = c.r * 0.2, weight = 0.2;
    for (int i = -4; i <= 4; i++) {
      if (i == 0) continue;
      vec4 s = texture2D(map, vUv + step_ * float(i));
      float w = 0.16 * exp(-float(i * i) * 0.08) * max(0.0, 1.0 - abs(unpack(s.gb) - z) / (0.15 + z * 0.02));
      sum += s.r * w; weight += w;
    }
    gl_FragColor = vec4(sum / weight, c.gb, 1.0);
  }`;

// What is bright enough to glow, in linear light. The four samples are weighted against single sparkling pixels.
const BRIGHT = /* glsl */`
  uniform sampler2D map; uniform vec2 texel;
  void main() {
    vec4 sum = vec4(0.0);
    for (int i = 0; i < 4; i++) {
      vec3 c = texture2D(map, vUv + (vec2(i & 1, i >> 1) * 2.0 - 1.0) * texel).rgb;
      c *= c;
      float top = max(c.r, max(c.g, c.b));
      sum += vec4(c * smoothstep(0.55, 1.0, top), 1.0) / (1.0 + top);
    }
    gl_FragColor = vec4(sum.rgb / sum.a, 1.0);
  }`;
const DOWN = /* glsl */`
  uniform sampler2D map; uniform vec2 texel;
  void main() {
    vec4 d = vec4(1.0, 1.0, -1.0, 0.0) * texel.xyxy;
    vec3 c = texture2D(map, vUv).rgb * 4.0;
    c += texture2D(map, vUv + d.xy).rgb + texture2D(map, vUv - d.xy).rgb + texture2D(map, vUv + d.zy).rgb + texture2D(map, vUv - d.zy).rgb;
    gl_FragColor = vec4(c / 8.0, 1.0);
  }`;
const UP = /* glsl */`
  uniform sampler2D map; uniform vec2 texel;
  void main() {
    vec4 d = vec4(1.0, 1.0, -1.0, 0.0) * texel.xyxy;
    vec3 c = texture2D(map, vUv).rgb * 4.0;
    c += (texture2D(map, vUv + d.xw).rgb + texture2D(map, vUv - d.xw).rgb + texture2D(map, vUv + d.wy).rgb + texture2D(map, vUv - d.wy).rgb) * 2.0;
    c += texture2D(map, vUv + d.xy).rgb + texture2D(map, vUv - d.xy).rgb + texture2D(map, vUv + d.zy).rgb + texture2D(map, vUv - d.zy).rgb;
    gl_FragColor = vec4(c / 16.0, 0.85);
  }`;

// Looks from each point towards the sun: the more open sky on the way, the more light is in the air there.
const RAYS = /* glsl */`
  uniform sampler2D depth; uniform vec3 sunAt; uniform float aspect;
  const int STEPS = 40;
  void main() {
    vec2 way = (sunAt.xy - vUv) * 0.92 / float(STEPS);
    float start = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), sum = 0.0, fade = 1.0;
    for (int i = 0; i < STEPS; i++) {
      vec2 uv = vUv + way * (float(i) + start), off = (uv - sunAt.xy) * vec2(aspect, 1.0);
      float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(uv.y, 1.0) * step(0.0, uv.y);
      sum += step(1.0, textureLod(depth, uv, 0.0).r) * exp(-dot(off, off) * 14.0) * fade * inside;
      fade *= 0.985;
    }
    gl_FragColor = vec4(vec3(sum / float(STEPS)), 1.0);
  }`;

// The background out of focus. Only what is itself out of focus counts, so the sharp rider leaves no halo around them.
const DEFOCUS = /* glsl */`
  uniform sampler2D map; uniform float aspect;
  ${VIEW_POSITION} ${LENS}
  const int SAMPLES = 12;
  void main() {
    float own = smear(-viewAt(vUv).z);
    vec3 c = texture2D(map, vUv).rgb;
    float w = clamp(own / lens.y * 4.0, 0.0, 1.0) * 0.6 + 1e-4;
    vec4 sum = vec4(c * c, 1.0) * w; // in linear light, so that lamps stay bright discs
    float wide = own > 0.0 ? own : lens.y, spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
    for (int i = 0; i < SAMPLES; i++) {
      float k = sqrt((float(i) + 0.5) / float(SAMPLES)), angle = float(i) * 2.3999632 + spin;
      vec2 uv = vUv + vec2(cos(angle) / aspect, sin(angle)) * wide * k;
      float s = smear(-viewAt(uv).z);
      w = smoothstep(0.0, 0.5, s / (wide * k + 1e-6));
      c = texture2D(map, uv).rgb;
      sum += vec4(c * c, 1.0) * w;
    }
    gl_FragColor = vec4(sqrt(sum.rgb / sum.a), 1.0);
  }`;

// What wet ground mirrors: follows the reflected ray through the picture until it meets something. The ground is taken as
// level, a little uneven at random so that the picture in it is drawn out up and down, as on wet asphalt.
const MIRROR = /* glsl */`
  uniform sampler2D map; uniform mat4 project, world;
  ${VIEW_POSITION}
  const int STEPS = 28;
  vec2 onScreen(vec3 p) { vec4 c = project * vec4(p, 1.0); return c.xy / c.w * 0.5 + 0.5; }
  void main() {
    gl_FragColor = vec4(0.0);
    if (texture2D(map, vUv).a > 0.985) return;
    vec3 P = viewAt(vUv), up = transpose(mat3(world))[1], V = normalize(P);
    float r1 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), r2 = fract(r1 * 57.31 + gl_FragCoord.y * 0.37);
    vec3 R = reflect(V, up);
    R = normalize(R + up * (r2 * r2 * 0.10));
    float t = 0.15, last = 0.0;
    for (int i = 0; i < STEPS; i++) {
      last = t;
      t += (0.12 + t * 0.24) * (0.7 + 0.6 * r1);
      vec3 q = P + R * t;
      if (q.z > -0.1) return;
      vec2 uv = onScreen(q);
      if (uv.x < 0.0 || uv.x > 1.0 || uv.y > 1.0 || uv.y < 0.0) return;
      float behind = viewAt(uv).z - q.z; // how far the ray is behind what is seen there
      if (behind > 0.0 && behind < 0.4 + (t - last) * 1.6) {
        for (int k = 0; k < 4; k++) { // closer
          float m = (last + t) * 0.5;
          q = P + R * m; uv = onScreen(q);
          if (viewAt(uv).z > q.z) t = m; else last = m;
        }
        vec2 edge = smoothstep(vec2(0.0), vec2(0.08), uv) * smoothstep(vec2(0.0), vec2(0.08), 1.0 - uv);
        gl_FragColor = vec4(texture2D(map, uv).rgb, edge.x * edge.y);
        return;
      }
    }
  }`;

const FINAL = /* glsl */`
  uniform sampler2D mirror; uniform float wet;
  uniform sampler2D map, shade, bloom, shafts, soft; uniform vec3 sunAt, horizon, glow, sunDir; uniform mat4 world; uniform float ground, haze; uniform vec2 fog, mood; uniform float time, aspect;
  ${VIEW_POSITION} ${PACK} ${LENS}
  void main() {
    vec3 col = texture2D(map, vUv).rgb;
    vec3 at = viewAt(vUv);
    float dist = -at.z;
    if (lens.y > 0.0) col = mix(col, texture2D(soft, vUv).rgb, smoothstep(0.0002, 0.0009, smear(dist)));
    if (dist < reachFar) {
      // Contact shading takes away sky light. What the sun or a lamp lights keeps more of its colour, haze all of it.
      float open = texture2D(shade, vUv).r, luma = dot(col, vec3(0.299, 0.587, 0.114));
      float amount = (1.0 - 0.55 * smoothstep(0.35, 0.95, luma)) * (1.0 - smoothstep(fog.x, fog.y, dist)) * smoothstep(reachFar, reachFar * 0.6, dist);
      col *= mix(vec3(1.0), mix(vec3(0.24, 0.25, 0.30), vec3(1.0), open), amount);
    }
    float shine = wet > 0.0 ? 1.0 - texture2D(map, vUv).a : 0.0;
    if (shine > 0.015) {
      vec4 sum = vec4(0.0);
      vec2 step_ = 1.6 / vec2(textureSize(mirror, 0));
      for (int i = -4; i <= 4; i++) { // longer upwards and downwards than sideways
        vec4 m = texture2D(mirror, vUv + step_ * vec2(float(i & 1) - 0.5, float(i)));
        sum += vec4(m.rgb * m.a, m.a) * exp(-float(i * i) * 0.1);
      }
      float found = clamp(sum.a / 4.95, 0.0, 1.0);
      col = mix(col, sum.rgb / max(sum.a, 1e-3), min(1.0, shine * 1.25) * found * (1.0 - smoothstep(fog.x, fog.y, dist)));
    }
    // Haze that lies low over the ground, on top of the scene's own fog. The sky has its haze already.
    if (texture2D(depth, vUv).r < 1.0) {
      vec3 ray = mat3(world) * at;
      const float H = 28.0; // m, height over which it thins out
      float from = world[3].y - ground, dy = abs(ray.y) < 0.1 ? 0.1 : ray.y;
      float air = haze * length(ray) * (exp(-max(from, 0.0) / H) - exp(-max(from + dy, 0.0) / H)) * H / dy;
      float side = max(0.0, dot(normalize(ray.xz), normalize(sunDir.xz + 1e-5)));
      col = mix(col, mix(horizon, glow, mood.x * 0.85 * side * side * side), 1.0 - exp(-max(air, 0.0)));
    }
    vec3 light = col * col;
    if (sunAt.z > 0.0) { // there is more lit air in front of what is far away; the sky has its own glow
      float lit = texture2D(depth, vUv).r < 1.0 ? 1.0 - exp(-dist / 45.0) : 0.15;
      light += glow * glow * texture2D(shafts, vUv).r * sunAt.z * lit * (1.0 - min(light, 1.0));
    }
    light += texture2D(bloom, vUv).rgb * 0.09 * (1.0 - min(light, 1.0)); // less where it is bright already, or the sun becomes a white plate
    col = sqrt(light);
    col = mix(col, 1.0 - exp(-col * 2.2), smoothstep(0.85, 1.3, max(col.r, max(col.g, col.b)))); // no hard clipping

    // Grade: a gentle S-curve, cooler shadows, warmer highlights; more of it at golden hour, bluer shadows at night.
    float y = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, col * col * (3.0 - 2.0 * col), 0.16) + 0.012 * (1.0 - col);
        float split = 0.6 + 0.8 * clamp(mood.x, 0.0, 1.0) * (1.0 - mood.y) + 0.5 * mood.y;
    col *= 1.0 + split * mix(vec3(-0.012, 0.0, 0.018), vec3(0.028, 0.0, -0.04), smoothstep(0.1, 0.8, y));
    vec2 q = (vUv - 0.5) * vec2(min(aspect, 1.8) / 1.8, 1.0);
    col *= 1.0 - 0.3 * smoothstep(0.12, 0.62, dot(q, q));
    float grain = fract(sin(dot(gl_FragCoord.xy + time * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(col + grain * 0.012, 1.0);
  }`;
