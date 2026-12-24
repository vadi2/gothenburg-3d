import * as THREE from 'three';

// What cars catch of a street after dark: the light of the street lamps round them, the lamps themselves as glints in lacquer
// and glass, and the lit windows of shops and homes. The lamps are the real ones (ctx.lampHeads), the nearest to the camera; the
// windows are drawn, as many as there are shops and lamps near by. One set of uniforms for every car, filled only when it is dark.
const LAMPS = 6, REACH = 60;  // m from the camera
const WARM = 'vec3(1.0, 0.70, 0.38)'; // as the pools of light in sky-lamps.js

let shared;
export function streetAtNight(ctx) {
  if (shared || !ctx) return shared;
  const lamps = Array.from({ length: LAMPS }, () => new THREE.Vector4()), shine = new Float32Array(LAMPS), lit = new THREE.Vector3();
  shared = { uNearLamps: { value: lamps }, uLampShine: { value: shine }, uLit: { value: lit } };
  const from = new THREE.Vector3(Infinity, 0, 0), ahead = new THREE.Vector3(), near = [];
  let known = null, shops = 0, real = null;
  ctx.onUpdate(() => {
    const on = lit.x = ctx.sky.lamps > 0.02 ? ctx.sky.lamps : 0, heads = ctx.lampHeads;
    if (!on || !heads) return;
    const eye = ctx.camera.position;
    ctx.camera.getWorldDirection(ahead).multiplyScalar(12).add(eye); // most of what is seen is in front
    if (heads !== known || ahead.distanceToSquared(from) > 9) {
      known = heads; from.copy(ahead); near.length = 0;
      for (let i = 0; i < heads.length; i += 3) if (Math.abs(heads[i] - ahead.x) < REACH + 3 && Math.abs(heads[i + 2] - ahead.z) < REACH + 3) near.push({ i, d: 0 });
      shops = 0;
      for (const s of ctx.shops ?? []) if (Math.abs(s.x - ahead.x) < 45 && Math.abs(s.z - ahead.z) < 45) shops++;
    }
    for (const c of near) c.d = Math.hypot(heads[c.i] - ahead.x, heads[c.i + 2] - ahead.z);
    near.sort((a, b) => a.d - b.d);
    const limit = Math.min(REACH, near[LAMPS]?.d ?? REACH); // faded out where the first one left out would be: none pops
    real ??= ctx.scene.getObjectByName('lamp-glow')?.children.filter((o) => o.isPointLight) ?? null;
    for (let k = 0; k < LAMPS; k++) {
      const c = near[k];
      lamps[k].w = shine[k] = 0;
      if (!c || c.d >= limit) continue;
      const x = heads[c.i], z = heads[c.i + 2], w = on * Math.min(1, (limit - c.d) / (0.25 * limit));
      lamps[k].set(x, heads[c.i + 1], z, w);
      let there = 0; // two lamps are lights of three.js already
      for (const l of real ?? []) if (Math.hypot(l.position.x - x, l.position.z - z) < 1.5) there = Math.max(there, l.intensity / 60);
      shine[k] = w * Math.max(0, 1 - there);
    }
    // Eased, so that a corner turned does not switch the windows.
    lit.y += (Math.min(1, shops / 14) - lit.y) * 0.05;
    lit.z += (Math.min(1, near.length / 8) - lit.z) * 0.05;
  });
  return shared;
}

/** at: the place, n: its normal, away: the look mirrored in it, all in the world. */
export const STREET_AT_NIGHT = /* glsl */`
uniform vec4 uNearLamps[${LAMPS}];
uniform float uLampShine[${LAMPS}];
uniform vec3 uLit; // lamps on, shops near by, homes near by
float litHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
/** Lit panes in a row of houses 9 m away on all sides: they slide over a body as it passes. */
vec3 litWindows(vec3 at, vec3 away) {
  float flat_ = max(length(away.xz), 1e-3);
  vec2 d = away.xz / flat_;
  vec2 here = at.xz - cameraPosition.xz;
  here *= min(1.0, 6.0 / max(length(here), 1e-3)); // slides as one rides past, without shrinking the panes
  float e = 0.12 + 9.0 * length(fwidth(d)) + 9.0 * fwidth(away.y), y = 1.0 + 9.0 * away.y / flat_, s = 9.0 * atan(d.y, d.x) + dot(here, vec2(-d.y, d.x));
  if (y < 0.3 || y > 20.0) return vec3(0.0);
  bool shop = y < 3.4;
  vec2 size = shop ? vec2(3.2, 3.4) : vec2(2.5, 3.3), q = vec2(s, shop ? y : y - 3.4) / size, cell = floor(q);
  if (!shop) cell.y += 7.0;
  float r = litHash(cell);
  if (r > (shop ? 0.85 * uLit.y : 0.3 * uLit.z)) return vec3(0.0);
  vec2 off = abs(fract(q) - 0.5) * size, half_ = shop ? vec2(1.35, 1.15) : vec2(0.55, 0.8);
  float pane = (1.0 - smoothstep(half_.x - e, half_.x + e, off.x)) * (1.0 - smoothstep(half_.y - e, half_.y + e, off.y)) * min(1.0, 1.2 / e);
  if (!shop) return pane * vec3(0.8, 0.48, 0.22);
  // Glazing bars, a darker foot where the goods stand, lamps under the ceiling; every pane has something else in it.
  vec2 in_ = (fract(q) - 0.5) * size;
  float bar = mix(1.0, smoothstep(0.03, 0.05 + e, abs(abs(in_.x) - 0.45)), 0.85), part = floor((in_.x + 1.35) / 0.9);
  float goods = smoothstep(-0.9 + 0.9 * litHash(cell + part * 0.37), -0.7 + 0.9 * litHash(cell + part * 0.37) + e, in_.y);
  return pane * bar * (0.35 + 0.65 * goods) * (0.45 + 0.75 * smoothstep(-0.2, 1.1, in_.y)) * mix(vec3(1.6, 1.12, 0.62), vec3(1.15, 1.2, 1.14), litHash(cell + 3.0));
}
/** light: falls on it; broad: the same from paint with metal flakes; returns what lacquer mirrors. */
vec3 streetAtNight(vec3 at, vec3 n, vec3 away, out vec3 light, out vec3 broad) {
  vec3 windows = litWindows(at, away), seen = vec3(0.0);
  light = broad = vec3(0.0);
  for (int i = 0; i < ${LAMPS}; i++) {
    if (uNearLamps[i].w <= 0.0) continue;
    vec3 to = uNearLamps[i].xyz - at;
    float r = dot(to.xz, to.xz), far = r + to.y * to.y;
    to *= inversesqrt(far);
    float g = 1.0 - dot(away, to), reach = max(0.0, 1.0 - r / 150.0);
    if (g < 0.5) { // the lamp, and a sheen round it: no car is spotless
      float wide = exp(-g * 9.0), sheen = wide * wide * wide;
      sheen *= sheen;
      seen += uNearLamps[i].w * (0.35 * sheen + (g < 0.03 ? 9.0 * exp(-g / (0.0007 + 0.06 / far)) : 0.0));
      broad += uNearLamps[i].w * wide * reach;
    }
    light += uLampShine[i] * (0.1 + 0.9 * max(0.0, dot(n, to))) * reach * reach;
  }
  light *= ${WARM}; broad *= ${WARM};
  return windows * uLit.x + seen * ${WARM};
}`;
