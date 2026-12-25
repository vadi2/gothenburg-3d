// Street lamps glow at night: a halo at every lamp head and a pool of light under it.
// Two draw calls for the mapped lamps and two for those of sky-hung-lamps.js, built while the city loads and hidden during the day.
// The two lamps nearest to the rider are also real lights, so walls, trees and the bike catch their glow.
import { LAMPLIGHT } from '../core/over-lamplight.js';
import { CAST_LIGHT, HANDED_OVER, HANDOVER, isRaised, lightFromAbove } from '../core/ground-light.js';
import { M_RAIL } from './street-index.js';

const REAL_LIGHTS = 2, REACH = 34; // m from the rider within which a lamp can be a real light
const CANDELA = 60;
const STILL = 15;                  // steps without a new lamp until those that came are built
const POOL = 8.5;                  // m, radius of the pool of light under a lamp
const OVER_KERB = 0.32, OVER_DRIVE = 0.23, OVER_PATH = 0.18; // m above the ground: over pavements (0.22) and platforms (0.3); streets without a kerb; paths
const FOOTWAY = 2.1;               // m, kerb and pavement beside a street
const LOW = new Set(['footway', 'path', 'cycleway', 'steps', 'bridleway', 'track', 'service', 'unknown']); // have no pavement

export const hasKerb = (road) => !LOW.has(road.cls);

export function addLampGlow(ctx) {
  let group = null;
  // Updates only run once every feature (terrain included) is ready, so ctx.heightAt is final here.
  const prepare = () => {
    // furniture.js sets ctx.lampHeads some time after the start, once it knows which way every lamp points. It builds the posts
    // after that: until it is done, the lights would hang in the air.
    if (!group && ctx.lampHeads?.length && ctx.furniture?.done !== false) { group = build(ctx.THREE, ctx); group.visible = false; }
    return group;
  };
  ctx.onUpdate(() => {
    prepare();
    if (group) group.visible = ctx.sky.lamps > 0.05;
  });
  return { prepare };
}

function build(THREE, ctx) {
  const uniforms = { ...HANDOVER, night: ctx.sky.uniforms.lamps, pxPerM: { value: 600 }, fade: { value: 700 }, aloft: { value: 0 } };
  const group = new THREE.Group(), size = new THREE.Vector2();
  group.name = 'lamp-glow';
  const settling = [];
  let shown = 0, last = null, still = 0;
  /** More lamps can be added at the end of ctx.lampHeads: only those get new meshes. */
  const catchUp = () => {
    if (ctx.lampHeads.length <= shown) return;
    for (const o of glow(THREE, ctx, ctx.lampHeads.subarray(shown), uniforms, shown / 3)) {
      o.frustumCulled = false; o.raycast = () => {}; group.add(o);
      if (o.isMesh) lightFromAbove(o);
      const { at, slope } = o.geometry.attributes;
      if (at) settling.push(settle(ctx, at, slope));
    }
    shown = ctx.lampHeads.length;
  };
  catchUp();
  ctx.waitFor('lamplight', () => ctx.lampHeads.length > shown);
  ctx.scene.add(group);
  addNearbyLights(THREE, ctx, group);
  ctx.onUpdate(() => {
    // By day too, behind the loading screen: at nightfall it would be a hitch, and the pools would sink while one looks. Not lamp by lamp, as every catching up costs two draw calls.
    still = ctx.lampHeads === last ? still + 1 : 0;
    last = ctx.lampHeads;
    if (still >= STILL) catchUp();
    if (settling.length && ctx.spare(() => settling[0].next().done)) settling.shift();
    if (!group.visible) return;
    ctx.renderer.getDrawingBufferSize(size);
    uniforms.pxPerM.value = (size.y * ctx.camera.projectionMatrix.elements[5]) / 2;
    uniforms.fade.value = 450 + Math.max(0, ctx.camera.position.y) * 2;
    uniforms.aloft.value = ctx.sky.aloft;
  });
  return group;
}

/**
 * Lowers the pools that need not lie OVER_KERB: they are flat sheets, and whatever is lower than the sheet, grass, flowers or
 * the foot of a gravestone, looks washed out. Generator, a lamp at a time.
 */
function* settle(ctx, pools, slopes) {
  const at = pools.array;
  for (let i = 0; i < pools.count; i++) {
    if (at[3 * i + 1] > -1e4) at[3 * i + 1] += poolLift(ctx, at[3 * i], at[3 * i + 2], slopes.array[2 * i], slopes.array[2 * i + 1]) - OVER_KERB;
    yield;
  }
  pools.needsUpdate = true;
}

/** How far above the ground the pool of a lamp at x,z must lie to clear all it shines on. */
function poolLift(ctx, x, z, sx, sz) {
  const kerb = ctx.nearestRoad(x, z, POOL + FOOTWAY + 4, (s) => s.bridge || hasKerb(s));
  if (kerb && kerb.dist < POOL + FOOTWAY + kerb.seg.width / 2) return OVER_KERB;
  const streets = ctx.streetIndexJob?.result; // there since the lamps are; it knows the tracks too, with platforms beside them
  if (!streets || streets.nearest(x, z, POOL + 4, M_RAIL)) return OVER_KERB;
  const drive = ctx.nearestRoad(x, z, POOL + 4, (s) => s.top > 0.11), y = ctx.heightAt(x, z);
  const lift = drive && drive.dist < POOL + drive.seg.width / 2 ? OVER_DRIVE : OVER_PATH;
  let bulge = 0; // where the ground rises above the slope at the lamp, a sheet this low would dip into it
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4, r = POOL * (k & 1 ? 0.7 : 0.4), dx = Math.cos(a) * r, dz = Math.sin(a) * r;
    bulge = Math.max(bulge, ctx.heightAt(x + dx, z + dz) - y - dx * sx - dz * sz);
  }
  return Math.min(OVER_KERB, lift + bulge);
}

/** Halos and pools of light for these lamps (x, y, z each), `first` being the number of the first one.
 * Lamps on a wall or a raised deck, numbered in the set ctx.lampsNoPool, get no pool: it would cut through the stone. */
function glow(THREE, ctx, lights, uniforms, first) {
  const n = lights.length / 3;
  const heads = new Float32Array(n * 3), pools = new Float32Array(n * 3), slopes = new Float32Array(n * 2), raised = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = lights[3 * i], z = lights[3 * i + 2], y = ctx.heightAt(x, z);
    heads.set([x, lights[3 * i + 1] - 0.05, z], 3 * i);
    raised[i] = isRaised(ctx, x, y, z);
    slopes[2 * i] = (ctx.heightAt(x + 4, z) - ctx.heightAt(x - 4, z)) / 8;
    slopes[2 * i + 1] = (ctx.heightAt(x, z + 4) - ctx.heightAt(x, z - 4)) / 8;
    pools.set([x, ctx.lampsNoPool?.has(first + i) || ctx.bridges?.humped(x, z) ? -1e5 : y + OVER_KERB, z], 3 * i); // far away = not drawn
  }
  const common = { uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };

  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(heads, 3));
  const halos = new THREE.Points(haloGeo, new THREE.ShaderMaterial({
    ...common,
    vertexShader: /* glsl */`
      uniform float pxPerM, fade; varying float vA, vPx;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float dist = length(mv.xyz);
        mv.xyz *= 1.0 - min(0.5, 0.6 / dist); // in front of its own lamp head
        gl_Position = projectionMatrix * mv;
        float px = 2.6 * pxPerM / max(0.1, -mv.z);
        gl_PointSize = clamp(px, 4.0, 160.0);
        vPx = 2.0 / gl_PointSize; // a pixel, as a share of the radius
        vA = min(1.0, 0.7 + px / 12.0) * (1.0 - smoothstep(fade, fade * 3.0, dist));
      }`,
    fragmentShader: /* glsl */`
      uniform float night; varying float vA, vPx;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        if (r > 1.0) discard;
        // Far away the lamp itself is smaller than a pixel: it spreads over those around it, or it would fall between them.
        float halo = (1.0 - r) * (1.0 - r);
        gl_FragColor = vec4(mix(vec3(1.0, 0.62, 0.28), vec3(1.0, 0.93, 0.78), smoothstep(0.35, 0.0, r)), (halo * 0.55 + smoothstep(max(0.22, 1.5 * vPx), max(0.08, 0.3 * vPx), r)) * vA * night);
      }`,
  }));

  const poolGeo = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  poolGeo.index = quad.index;
  poolGeo.setAttribute('position', quad.attributes.position);
  poolGeo.setAttribute('at', new THREE.InstancedBufferAttribute(pools, 3));
  poolGeo.setAttribute('slope', new THREE.InstancedBufferAttribute(slopes, 2));
  poolGeo.setAttribute('raised', new THREE.InstancedBufferAttribute(raised, 1));
  poolGeo.instanceCount = n;
  const pool = new THREE.Mesh(poolGeo, new THREE.ShaderMaterial({
    ...common, name: 'lamp-pool', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    vertexShader: /* glsl */`
      attribute vec3 at; attribute vec2 slope; attribute float raised; uniform float fade, aloft; varying vec2 vP; varying float vA, vHigh;
      ${HANDED_OVER}
      void main() {
        vP = position.xz;
        float dist = distance(cameraPosition, at);
        vA = (1.0 - smoothstep(fade * 0.5, fade, dist)) * handedOver(at.xz, raised);
        vec2 o = position.xz * (${POOL.toFixed(1)} + 3.0 * aloft);
        vec3 spot = at + vec3(o.x, dot(o, slope), o.y);
        vHigh = spot.y - uLitBase;
        // Lamps too far away to matter collapse to nothing and cost no pixels.
        gl_Position = vA <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0)
          : projectionMatrix * viewMatrix * vec4(spot, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float night, aloft; varying vec2 vP; varying float vA, vHigh;
      ${CAST_LIGHT}
      void main() {
        float f = max(0.0, 1.0 - dot(vP, vP));
        #ifdef FROM_ABOVE
          gl_FragColor = castLight(vec3(1.0, 0.61, 0.3) * 3.5 * pow(f, 2.0) * vA * night, vHigh);
        #else
          // From the air the light of a row of lamps runs together: a flatter curve does that with fewer pixels than larger pools.
          gl_FragColor = vec4(1.0, 0.70, 0.38, pow(f, 2.0 - 0.5 * aloft) * (0.34 + 0.04 * aloft) * vA * night);
        #endif
      }`,
  }));

  pool.renderOrder = LAMPLIGHT;
  return [pool, halos];
}

/** Point lights that hop between the lamps around the rider. They sit in `group`, so by day they cost nothing. */
function addNearbyLights(THREE, ctx, group) {
  const lights = Array.from({ length: REAL_LIGHTS }, () => new THREE.PointLight('#ffcd98', 0, 24, 2));
  group.add(...lights);
  let known = null;
  const near = [], centre = new THREE.Vector3(), last = new THREE.Vector3(Infinity, 0, 0);
  ctx.onUpdate(() => {
    if (!group.visible) return;
    if (ctx.mode !== 'ride' || !ctx.player) { for (const l of lights) l.intensity = 0; return; }
    const { position, heading } = ctx.player, heads = ctx.lampHeads;
    // What the rider sees is ahead, so look for lamps around a point in front of the bike.
    centre.set(position.x + Math.sin(heading) * 9, 0, position.z + Math.cos(heading) * 9);
    if (heads !== known || centre.distanceToSquared(last) > 4) { // gather candidates only every 2 m
      known = heads; last.copy(centre); near.length = 0;
      for (let i = 0; i < heads.length; i += 3) {
        const dx = heads[i] - centre.x, dz = heads[i + 2] - centre.z;
        if (dx * dx + dz * dz < (REACH + 2) ** 2) near.push({ i, d: 0 });
      }
    }
    for (const c of near) c.d = Math.hypot(heads[c.i] - centre.x, heads[c.i + 2] - centre.z);
    near.sort((a, b) => a.d - b.d);
    // A light fades to nothing by the distance of the first lamp left out, so none ever pops on or off.
    const limit = Math.min(REACH, near[REAL_LIGHTS]?.d ?? REACH);
    lights.forEach((l, k) => {
      const c = near[k];
      // A lantern hung lower than 4 m is a small one: a street lamp's light that close would burn out the wall behind it.
      const low = c ? Math.min(1, Math.max(0, heads[c.i + 1] - ctx.heightAt(heads[c.i], heads[c.i + 2])) / 4) ** 4 : 0;
      l.intensity = c ? CANDELA * low * ctx.sky.lamps * Math.min(1, Math.max(0, limit - c.d) / 6) : 0;
      if (c) { // a metre further out than the head, away from the pole, or its top would burn out to white
        const a = ctx.lampDirs[c.i / 3];
        if (ctx.lampsRound?.has(c.i / 3)) l.position.set(heads[c.i], heads[c.i + 1] + 0.5, heads[c.i + 2]); // a globe: right above its pole, all of which stays dim
        else l.position.set(heads[c.i] + Math.sin(a), heads[c.i + 1] - 0.55, heads[c.i + 2] + Math.cos(a));
      }
    });
  });
}
