// Sun shadows in two cascades: a fine one around the rider and a coarse one behind it that fades out.
// Features keep using ctx.sun, a plain DirectionalLight (position - target = direction, colour, intensity,
// castShadow); during boot it is swapped for a SunLight that copies those values every frame.
//  - Each cascade is a sphere around its slice of the view, so its size does not change when the camera turns,
//    and it moves in whole shadow texels, so edges do not crawl while riding.
//  - From the air the map is only redrawn after the view has moved a little, or four times a second.
//  - Things too small to show up in a cascade are not drawn into it.
import * as THREE from 'three';
import { SunLight } from 'three/addons/lights/SunLight.js';
import { SunLightShadow } from 'three/addons/lights/SunLightShadow.js';
import { SHADOW_LAYER, apparentSize } from './perf-instances.js';

// map: texels per cascade; near, far: m, end of each cascade at street level; radius: texels, blur of the edges;
// samples: lookups per pixel (three.js does 5, which turns to grain when each covers more than a texel)
const LEVELS = {
  standard: { map: 1536, near: 25, far: 150, radius: 1.5, samples: 5 },
  cinematic: { map: 4096, near: 45, far: 400, radius: 2.5, samples: 16 },
};
const FADE = [0.15, 0.25];   // part of each cascade that blends into the next one, or into no shadow
const AIR = 30;              // m above the ground from which the map is reused between frames
const SLACK = 0.05;          // extra size of a cascade that is reused
const CASTER_REACH = 400;    // m towards the sun in which things can still cast into the view

const dir = new THREE.Vector3(), up = new THREE.Vector3(), origin = new THREE.Vector3(), centre = new THREE.Vector3(), anchor = new THREE.Vector3();
const axis = new THREE.Vector3(), light = new THREE.Matrix4(), toLight = new THREE.Matrix4();

const ANCHOR = 32;           // m, the farthest that a cascade gets from the point round which its texels turn with the sun
const RIDE_FOV = 70;         // degrees, at least the widest view of the chase camera
const FAR_MIN = 1.4;         // m, smaller things are left out of the coarse cascade
const DROP = 10;             // m below the ground at the camera to which shadows are followed: slopes, quays, underpasses
const FAINT = [0.15, 0.35]; // light intensity over which shadows fade in; in rain (0.13) they change no pixel by more than 6 of 255

/**
 * Skips objects too small for the cascade, those whose shadow only shows where the finer cascade is used, and the
 * instance copies made for the other one.
 */
class CascadeFrustum extends THREE.Frustum {
  minSize = 0;
  /** {eye, axis, begin, ground}: this cascade is only looked at from `begin` m in front of the eye. null: draw everything. */
  used = null;
  constructor(index) { super(); this.index = index; }
  intersectsObject(o) {
    if (o.userData.cascade !== undefined) return o.userData.cascade === this.index; // already culled per instance
    let size = o.userData.shadowSize; // set by perf.js on instance tiles
    if (size === undefined) {
      const g = o.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      size = o.isInstancedMesh ? apparentSize(g) : 2 * g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis();
    }
    return !(size < this.minSize) && super.intersectsObject(o);
  }
  intersectsSphere(sphere) { // also called for every object and instance
    return !(this.used && this.shadowEndsBefore(sphere)) && super.intersectsSphere(sphere);
  }
  /** Does the shadow end before this cascade begins? It runs from the object, away from the sun, to well below the ground. */
  shadowEndsBefore({ center, radius }) {
    const { eye, axis, begin, ground } = this.used;
    const depth = (center.x - eye.x) * axis.x + (center.y - eye.y) * axis.y + (center.z - eye.z) * axis.z;
    if (depth + radius >= begin) return false;
    const length = Math.max(0, center.y + radius - ground + DROP) / Math.max(dir.y, 1e-3);
    return depth + radius - length * dir.dot(axis) < begin;
  }
}

class RideShadow extends SunLightShadow {
  /** Camera height above the ground, m. Set every frame. */
  altitude = 0;
  /** Called with (index, frustum) for each cascade before it is drawn. */
  onCascade = null;
  _drawnAt = new THREE.Vector3();
  _drawnTime = -Infinity;
  _anchors = [new THREE.Vector3(), new THREE.Vector3()];

  /** Decide whether this frame needs a new shadow map. */
  schedule(view) {
    this.autoUpdate = false;
    // Too faint to see: keep the old map. The first one is always drawn, so that there is a map to bind.
    if (this.intensity === 0 && this.map) { this.needsUpdate = false; this._drawnTime = -Infinity; return; }
    const now = performance.now();
    centre.setFromMatrixColumn(view.matrix, 2).multiplyScalar(-1).normalize().multiplyScalar(this.altitude).add(view.position);
    const stale = this.altitude < AIR || now - this._drawnTime > 250
      || centre.distanceTo(this._drawnAt) > this.altitude * SLACK * 0.8;
    this.needsUpdate = stale;
    if (stale) { this._drawnTime = now; this._drawnAt.copy(centre); }
  }

  constructor() {
    super();
    this._frustums = this._frustums.map((_, i) => new CascadeFrustum(i));
    this.camera.layers.enable(SHADOW_LAYER);
  }

  updateMatrices(sun, view) {
    if (!view) return;
    const inset = (Math.ceil(this.radius) + 1) / this.mapSize.x; // filtering must not read the other cascade
    const res = this.mapSize.x * (1 - 2 * inset);
    // Seen from the air the nearest ground is far away: move the cascades out with it.
    const alt = Math.max(0, this.altitude - 8);
    const ends = [this.near + alt * 1.25, this.far + alt * 2.2];

    dir.setFromMatrixPosition(sun.matrixWorld).normalize();
    up.set(0, 1, 0);
    if (Math.abs(dir.y) > 0.99) up.set(0, 0, 1);
    light.lookAt(dir, origin, up);
    toLight.copy(light).transpose();

    // The bike widens the field of view with speed; a cascade that grew with it would make the edges crawl.
    const fov = Math.max(RIDE_FOV, Math.ceil(view.fov / 10) * 10);
    const tan = Math.hypot(1, view.aspect) * Math.tan(THREE.MathUtils.degToRad(fov / 2)) / view.zoom;
    axis.setFromMatrixColumn(view.matrixWorld, 2).negate();
    // Same depth range for both, so that one bias suits both.
    const range = 2 * ends[1] * Math.hypot(1, tan) + CASTER_REACH;

    let begin = view.near;
    for (let i = 0; i < 2; i++) {
      const end = ends[i], fade = end - FADE[i] * (end - begin);
      this._cascadeData[i].set(i ? begin : -1e10, end, fade, 0);
      // Smallest sphere around the slice of the view between `begin` and `end`.
      const c = Math.min(end, ((begin + end) / 2) * (1 + tan * tan));
      const radius = Math.hypot(end - c, tan * end) * (1 + 1 / res) * (this.altitude < AIR ? 1 : 1 + SLACK);
      const texel = (2 * radius) / res;
      centre.setFromMatrixPosition(view.matrixWorld).addScaledVector(axis, c).applyMatrix4(toLight);
      // Whole texels, counted from a point nearby: the sun moves, and counted from the middle of the city, 2 km away, they would
      // be somewhere else in every frame. The next point is one of the same texels, so nothing jumps there.
      const from = this._anchors[i];
      anchor.copy(from).applyMatrix4(toLight);
      centre.x = anchor.x + Math.round((centre.x - anchor.x) / texel) * texel;
      centre.y = anchor.y + Math.round((centre.y - anchor.y) / texel) * texel;
      if (Math.hypot(centre.x - anchor.x, centre.y - anchor.y) > ANCHOR) from.copy(centre).applyMatrix4(light);
      centre.z += radius + CASTER_REACH;
      centre.applyMatrix4(light);

      const cam = this._cameras[i];
      cam.position.copy(centre);
      cam.quaternion.setFromRotationMatrix(light);
      cam.left = cam.bottom = -radius; cam.right = cam.top = radius;
      cam.near = 0; cam.far = range;
      cam.coordinateSystem = this.camera.coordinateSystem;
      cam._reversedDepth = this.camera.reversedDepth;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      this._viewports[i].set(i + inset, inset, 1 - 2 * inset, 1 - 2 * inset);
            this._updateMatrix(cam, this._matrices[i], this._frustums[i], this._viewports[i]);
      this._frustums[i].minSize = this.altitude > AIR ? texel * 2 : i * FAR_MIN;
      // Close to the ground the map is redrawn every frame; from the air it is reused while the camera moves.
      this._frustums[i].used = i && this.altitude < AIR
        ? { eye: view.getWorldPosition(new THREE.Vector3()), axis, begin: begin - 1, ground: view.position.y - this.altitude } : null;
      this.onCascade?.(i, this._frustums[i]);
      if (i === 0) this.normalBias = 0.02 + texel * 0.5;
      begin = fade;
    }
    this.bias = -0.06 / range;
  }
}

// Surfaces that face away from the sun get no light from it, so looking up their shadow is wasted work: in a street
// that is about half of all walls. The same goes for shadows faded out by FAINT. Runs at import, before any shader is compiled.
const LOOKUP = '( directLight.visible && receiveShadow ) ? getSunShadow(';
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin
  .replace(LOOKUP, '( directLight.visible && receiveShadow && sunLightShadow.shadowIntensity > 0.0 && dot( geometryNormal, directLight.direction ) > 0.0 ) ? getSunShadow(');

// For feature shaders that need the sun itself. `directionalLights[0]` does not exist once the light has been swapped, and
// a block behind `#if NUM_DIR_LIGHTS > 0` disappears without an error. Use `#ifdef SUN_DIRECTION` instead.
THREE.ShaderChunk.lights_pars_begin += `
#if NUM_SUN_LIGHTS > 0
  #define SUN_DIRECTION sunLights[ 0 ].direction
  #define SUN_COLOR sunLights[ 0 ].color
#elif NUM_DIR_LIGHTS > 0
  #define SUN_DIRECTION directionalLights[ 0 ].direction
  #define SUN_COLOR directionalLights[ 0 ].color
#endif
`;

const FIVE_SAMPLES = /shadow = \(\s*texture\( shadowMap[\s\S]*?\) \* 0\.2;/;
const useSamples = (n) => {
  THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(FIVE_SAMPLES, `
    for ( int i = 0; i < ${n}; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, ${n}, phi ) * radius, shadowCoord.z ) );
    shadow = ( shadow - 1.0 ) / ${n}.0; // it starts at 1`);
};

const swapped = new WeakMap(); // ctx -> { src, sun }

/** Swap the light. Every shader depends on it, so do this before features compile theirs, or all of them are built twice. */
export function swapSun(ctx) {
  const src = ctx.sun;
  if (swapped.has(ctx) || !src?.isDirectionalLight || !src.castShadow || !src.parent) return;
  const sun = new SunLight(src.color, src.intensity);
  sun.name = 'sun';
  sun.castShadow = true;
  sun.shadow = new RideShadow();
  const { map, near, far, radius, samples } = LEVELS[ctx.quality];
  const size = Math.min(map, ctx.renderer.capabilities.maxTextureSize / 2); // both cascades share one texture
  sun.shadow.mapSize.set(size, size);
  Object.assign(sun.shadow, { near, far, radius });
  if (samples !== 5) useSamples(samples);
  src.parent.add(sun);
  src.removeFromParent();
  src.shadow.dispose();
  swapped.set(ctx, { src, sun });
}

/** Start following ctx.sun. Call after all features: the shadows must see the camera and sun of the same frame. */
export function installSunShadow(ctx) {
  swapSun(ctx);
  if (!swapped.has(ctx)) return null;
  const { src, sun } = swapped.get(ctx);
  const sync = () => {
    sun.position.subVectors(src.position, src.target.position);
    sun.color.copy(src.color);
    sun.intensity = src.intensity;
    sun.visible = src.visible;
    sun.castShadow = src.castShadow;
    sun.shadow.intensity = THREE.MathUtils.smoothstep(src.intensity, FAINT[0], FAINT[1]);
    const c = ctx.camera.position;
    sun.shadow.altitude = c.y - ctx.heightAt(c.x, c.z);
    ctx.camera.updateMatrix();
    sun.shadow.schedule(ctx.camera);
  };
  sync();
  ctx.onUpdate(sync);
  return sun.shadow;
}
