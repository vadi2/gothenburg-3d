// Rain: thousands of fine drops that are hard to see one by one, as in a photo, and splashes on the ground close by.
// By day drops are a faint veil. In the dark they show where a street lamp or the light of the bike catches them.
// The drops live in a box that wraps around the camera and are moved in the vertex shader. Two draw calls, built the
// first time it rains.
import { UNDER_ROOF } from '../ferries/model.js';

const DROPS = 14000, SPLASHES = 420;
const LAMPS = 3;       // that light the drops
const REACH = 11;      // m from the camera where splashes can still be seen
const LIFE = 0.22;     // s a splash lasts

export function addRain(ctx) {
  let rain = null;
  ctx.sky.onChange((sky) => {
    if (sky.rain) rain ??= build(ctx);
    if (rain) rain.visible = !!sky.rain;
  });
}

function build(ctx) {
  const { THREE, scene, sky } = ctx, group = new THREE.Group();
  const lights = Array.from({ length: LAMPS + 1 }, () => new THREE.Vector4()); // xyz, w: how strong; the last is the bike's
  const uniforms = { time: sky.uniforms.time, night: sky.uniforms.night, lights: { value: lights }, dry: { value: new THREE.Vector4() }, dryTop: { value: -1e4 } };
  const splashes = addSplashes(ctx, uniforms);
  group.name = 'rain';
  group.add(drops(THREE, uniforms), splashes.points);
  for (const o of group.children) { o.frustumCulled = false; o.raycast = () => {}; }
  scene.add(group);

  const last = new THREE.Vector3(Infinity, 0, 0);
  let known = null;
  ctx.onUpdate((dt) => {
    if (!group.visible) return;
    const eye = ctx.camera.position, riding = ctx.mode === 'ride' && !ctx.player?.walking && ctx.player;
    if (sky.lamps > 0.05 && ctx.lampHeads && (known !== ctx.lampHeads || last.distanceToSquared(eye) > 9)) {
      known = ctx.lampHeads; last.copy(eye);
      nearest(known, eye, lights);
    }
    for (let i = 0; i < LAMPS; i++) lights[i].w = known ? sky.lamps : 0;
    if (riding) {
      const { position: p, heading: h } = ctx.player;
      lights[LAMPS].set(p.x + Math.sin(h) * 2.2, p.y + 0.8, p.z + Math.cos(h) * 2.2, 0.35 * sky.night);
    } else lights[LAMPS].w = 0;
    uniforms.dryTop.value = ctx.ferry?.hall(uniforms.dry.value) ?? -1e4;
    splashes.update(dt, eye);
  });
  return group;
}

/** Puts the lamps closest to `eye` into the first LAMPS of `lights`. */
function nearest(heads, eye, lights) {
  const found = [];
  for (let i = 0; i < heads.length; i += 3) {
    const d = (heads[i] - eye.x) ** 2 + (heads[i + 2] - eye.z) ** 2;
    if (d > 900 || (found.length === LAMPS && d >= found[LAMPS - 1].d)) continue;
    found.push({ i, d });
    found.sort((a, b) => a.d - b.d);
    found.length = Math.min(found.length, LAMPS);
  }
  for (let k = 0; k < LAMPS; k++) {
    const f = found[k];
    if (f) lights[k].set(heads[f.i], heads[f.i + 1], heads[f.i + 2], 1); else lights[k].set(0, -1e4, 0, 1);
  }
}

// How much light of the lamps reaches a point: 1 close under a lamp.
const LIT = /* glsl */`
  uniform vec4 lights[${LAMPS + 1}];
  float lit(vec3 at) {
    float sum = 0.0;
    for (int i = 0; i < ${LAMPS + 1}; i++) { vec3 d = at - lights[i].xyz; sum += lights[i].w * 9.0 / (9.0 + dot(d, d)); }
    return min(sum, 1.0);
  }`;

function drops(THREE, uniforms) {
  const seeds = new Float32Array(DROPS * 8);
  for (let i = 0; i < DROPS; i++) {
    const s = [Math.random(), Math.random(), Math.random()];
    seeds.set([...s, 0, ...s, 1], i * 8);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('seed', new THREE.BufferAttribute(seeds, 4));
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DROPS * 6), 3)); // three needs one for the draw count
  return new THREE.LineSegments(geo, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: /* glsl */`
      attribute vec4 seed; uniform float time, night, dryTop; uniform vec4 dry; // the hall of a ferry: x, z, sine and cosine of its heading
      varying vec4 vC;
      ${LIT}
      const vec3 BOX = vec3(30.0, 15.0, 30.0);
      const vec3 FALL = vec3(1.0, -7.5, 0.5);
      const vec2 HALF = vec2(${UNDER_ROOF.map((m) => m.toFixed(1)).join()});
      void main() {
        vec3 p = mod(seed.xyz * BOX + FALL * time * (0.85 + 0.3 * seed.x) - cameraPosition, BOX) - BOX * 0.5;
        float d = length(p), lamp = lit(p + cameraPosition);
        p -= FALL * 0.022 * seed.w; // as far as a drop falls while the shutter is open
        float day = 0.20 * (1.0 - night) + 0.05 * night;
        vC = vec4(mix(vec3(0.84, 0.87, 0.90), vec3(1.0, 0.86, 0.66), min(1.0, lamp * 3.0) * night),
          (day * smoothstep(15.0, 7.0, d) + 0.7 * lamp * smoothstep(15.0, 12.0, d)) * smoothstep(0.8, 2.5, d) * (1.0 - 0.7 * seed.w));
        vec3 q = p + cameraPosition - vec3(dry.x, dryTop, dry.y);
        if (q.y < 0.0 && abs(q.x * dry.w - q.z * dry.z) < HALF.x && abs(q.x * dry.z + q.z * dry.w) < HALF.y) vC.a = 0.0;
        gl_Position = projectionMatrix * viewMatrix * vec4(p + cameraPosition, 1.0);
      }`,
    fragmentShader: /* glsl */`
      varying vec4 vC;
      void main() { gl_FragColor = vC; }`,
  }));
}

/** Drops that burst on the ground: each lives for a moment, then moves to another spot near the camera. */
function addSplashes(ctx, { night, lights }) {
  const { THREE } = ctx, at = new Float32Array(SPLASHES * 3), age = new Float32Array(SPLASHES);
  for (let i = 0; i < SPLASHES; i++) { at[3 * i + 1] = -1e4; age[i] = Math.random() * LIFE; }
  const geo = new THREE.BufferGeometry(), place = new THREE.BufferAttribute(at, 3), old = new THREE.BufferAttribute(age, 1);
  place.setUsage(THREE.DynamicDrawUsage); old.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', place); geo.setAttribute('age', old);
  const size = new THREE.Vector2(), pxPerM = { value: 600 };
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: { night, lights, pxPerM }, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: /* glsl */`
      attribute float age; uniform float pxPerM, night; varying vec4 vC; varying float vAge;
      ${LIT}
      void main() {
        vec4 mv = viewMatrix * vec4(position, 1.0);
        float t = age / ${LIFE.toFixed(2)}, lamp = lit(position);
        vAge = t;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((0.05 + 0.07 * t) * pxPerM / max(0.5, -mv.z), 2.0, 32.0);
        vC = vec4(mix(vec3(0.88, 0.91, 0.94), vec3(1.0, 0.88, 0.70), min(1.0, lamp * 3.0) * night),
          (0.75 * (1.0 - night) + 0.12 * night + 0.8 * lamp) * (1.0 - t) * smoothstep(${REACH.toFixed(1)}, 5.0, -mv.z));
      }`,
    fragmentShader: /* glsl */`
      varying vec4 vC; varying float vAge;
      void main() { // a drop bursts upwards, then a faint ripple spreads flat over the wet ground
        vec2 p = (gl_PointCoord - vec2(0.5, 0.7)) * 2.0;
        float up = max(0.0, -p.y), burst = exp(-(p.x * p.x * (60.0 - 40.0 * vAge) + (p.y > 0.0 ? p.y * p.y * 90.0 : up * up * 7.0))) * (1.0 - smoothstep(0.2, 0.6, vAge));
        float ripple = smoothstep(0.3, 0.0, abs(length(p * vec2(1.0, 3.2)) - 0.25 - 0.6 * vAge)) * 0.22;
        gl_FragColor = vec4(vC.rgb, vC.a * min(1.0, burst + ripple));
      }`,
  }));
  const view = new THREE.Vector3();
  return {
    points,
    update(dt, eye) {
      const ground = ctx.heightAt(eye.x, eye.z);
      points.visible = eye.y - ground < 15;
      if (!points.visible) return;
      ctx.renderer.getDrawingBufferSize(size);
      pxPerM.value = (size.y * ctx.camera.projectionMatrix.elements[5]) / 2;
      ctx.camera.getWorldDirection(view);
      const facing = Math.atan2(view.x, view.z);
      for (let i = 0; i < SPLASHES; i++) {
        if ((age[i] += dt) < LIFE) continue;
        age[i] = Math.random() * Math.min(dt, LIFE); // not all in step
        // In front of the camera only, evenly over the ground.
        const a = facing + (Math.random() - 0.5) * 2, r = 1.5 + (REACH - 1.5) * Math.sqrt(Math.random());
        const x = eye.x + Math.sin(a) * r, z = eye.z + Math.cos(a) * r, h = ctx.heightAt(x, z, ground + 1);
        at[3 * i] = x; at[3 * i + 1] = (ctx.ferry?.sheltered(x, z) ? -1e4 : h) + (ctx.floor?.above(x, z, h) ?? 0.05) + 0.012; at[3 * i + 2] = z;
      }
      place.needsUpdate = old.needsUpdate = true;
    },
  };
}
