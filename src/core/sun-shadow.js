// Sun shadows in two cascades: a fine one around the rider and a coarse one behind it that fades out.
// Features keep using ctx.sun, a plain DirectionalLight (position - target = direction, colour, intensity,
// castShadow); during boot it is swapped for a SunLight that copies those values every frame.
//  - Each cascade is a sphere around its slice of the view (from the air: around the ground in it), so its size does not change when the camera turns,
//    and it moves in whole shadow texels, so edges do not crawl while riding.
//  - From the air the map is only redrawn after the view has moved a little, or four times a second. The cars one can follow with the eye
//    would run away from their shadows meanwhile: they are drawn in every frame, over a copy of the near half without them.
//  - While riding, the coarse cascade is redrawn in every other frame: it is about half of all that is drawn for shadows, and nearly all of it stands still.
//  - Things too small to show up in a cascade are not drawn into it.
import * as THREE from 'three';
import { SunLight } from 'three/addons/lights/SunLight.js';
import { SunLightShadow } from 'three/addons/lights/SunLightShadow.js';
import { MOVING_LAYER, SHADOW_LAYER, apparentSize } from './perf-instances.js';

// map: texels per cascade; near, far: m, end of each cascade at street level; radius: texels, blur of the edges;
// samples: lookups per pixel (three.js does 5, which turns to grain when each covers more than a texel)
const LEVELS = {
  standard: { map: 1536, near: 25, far: 150, radius: 1.5, samples: 5 },
  cinematic: { map: 4096, near: 45, far: 400, radius: 2.5, samples: 16 },
};
const FADE = [0.15, 0.25];   // part of each cascade that blends into the next one, or into no shadow
const AIR = 30;              // m above the ground from which the map is reused between frames
const CARS = 600;            // m above the ground up to which the shadows of traffic follow it in every frame; from there a car is 7 pixels long
const STILL = 1 | (1 << SHADOW_LAYER), MOVING = 1 << MOVING_LAYER, ALL = STILL | MOVING; // layers
const SLACK = 0.05;          // extra size of a cascade that is reused
const CASTER_REACH = 400;    // m towards the sun in which things can still cast into the view

// The coarse cascade is kept for one more frame, if that comes within `ms` and the camera has moved no further, m, nor turned more, cosine.
const KEEP = { ms: 50, moved: 1.5, turned: Math.cos(THREE.MathUtils.degToRad(1.5)) };

const dir = new THREE.Vector3(), up = new THREE.Vector3(), origin = new THREE.Vector3(), centre = new THREE.Vector3(), anchor = new THREE.Vector3();
const axis = new THREE.Vector3(), light = new THREE.Matrix4(), toLight = new THREE.Matrix4();

const ANCHOR = 32;           // m, the farthest that a cascade gets from the point round which its texels turn with the sun
const RIDE_FOV = 70;         // degrees, at least the widest view of the chase camera
const FAR_MIN = 1.4;         // m, smaller things are left out of the coarse cascade
const DROP = 10;             // m below the ground at the camera to which shadows are followed: slopes, quays, underpasses
// From the air, by height above the ground: between these heights the cascades change from the slices of the view to the ground in it.
const RISE = [30, 90];
const AIR_NEAR = 2.6, AIR_FAR = 6.5, AIR_REACH = [900, 2600]; // ends of the cascades: times that height; the far one within AIR_REACH, m
const STEP = 1.1;            // from one size of those cascades to the next
const ROOFS = 60;            // m, houses and hills that stand out of the level ground those cascades are measured on
// Part of the sky light lost in the shade seen from the air, and the height, m, over which it comes in. In three photos of the city from
// above in sunshine the darkest tenth of the picture ends at 45 of 255 or lower; here at 45 to 65, with 0.55 at 60 to 74. With 0.82 brown walls
// in shade are nearly black.
const SHADE = 0.7, SHADE_FROM = [20, 60];
// Sunlight on level ground over which it comes in. Under a low sun nearly all lies in shade: with full shade there, the city would grow
// dark at 20:00 and light again as the sun sets. The moon gives too little for more than a trace.
const SHADE_SUN = [0.1, 1.6];
const LIT = [0.02, 0.3];     // from which slope to the sun on a surface counts as lit: low sun, high sun
const GLOW = 1.4;            // under a low sun, what it still shines on gets this many times the shade as extra light, as if eye and camera adapt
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

const ground = new THREE.Vector3();
/** Radius of a sphere around the level ground seen between two depths, from `altitude` above it; its middle goes into `ground`. */
function groundIn(view, altitude, begin, end) {
  const t = Math.tan(THREE.MathUtils.degToRad(view.fov / 2)) / view.zoom, down = -axis.y, level = Math.hypot(axis.x, axis.z);
  const nearest = altitude / Math.max(down + t * level, 0.05), farthest = down - t * level > 0.01 ? altitude / (down - t * level) : Infinity;
  const from = THREE.MathUtils.clamp(begin, nearest, farthest), to = Math.max(from, Math.min(end, farthest));
  // Along the ground, from straight under the eye.
  const ahead = (depth) => depth * (level + down * THREE.MathUtils.clamp((down - altitude / depth) / Math.max(level, 1e-3), -t, t));
  const a = ahead(from), b = ahead(to), wide = t * view.aspect, p = wide * from, q = wide * to;
  // The middle is as far from the near corners as from the far ones, unless the far ones alone decide.
  const m = b > a ? THREE.MathUtils.clamp((b * b + q * q - a * a - p * p) / (2 * (b - a)), a, b) : b;
  ground.copy(view.position).y -= altitude;
  if (level > 1e-3) { ground.x += (axis.x / level) * m; ground.z += (axis.z / level) * m; }
  return Math.hypot(b - m, q) + ROOFS;
}

class RideShadow extends SunLightShadow {
  /** Camera height above the ground, m. Set every frame. */
  altitude = 0;
  /** While landing: camera height above the rider, m, who may stand on a high bridge. Otherwise null. */
  landing = null;
  /** Intensity of the light. Set every frame. */
  light = 0;
  /** Called with (index, frustum, mask of the layers drawn) for each cascade before it is drawn. */
  onCascade = null;
  /** May the coarse cascade be kept? Not while the city is being built. Set every frame. */
  settled = false;
  /** Set once. */
  renderer = null;
  /** From the air: a copy of the near half without what moves, and whether it belongs to the map in use. */
  _still = null;
  _stillFits = false;
  _onlyMoving = false; // nothing else is drawn in this frame
  _split = false; // is the near half drawn in two steps, first what stands still?
  _near = ALL; // the layers being drawn into the near cascade; the far one always gets all
  _far = { time: -Infinity, kept: true, eye: new THREE.Vector3(), axis: new THREE.Vector3() }; // when and from where the coarse cascade was drawn, and whether it was used again since
  _keep = false;
  _drawnAt = new THREE.Vector3();
  _drawnTime = -Infinity;
  _shade = null;
  _shadeTime = 0;
  _anchors = [new THREE.Vector3(), new THREE.Vector3()];

  /** Decide whether this frame needs a new shadow map. */
  schedule(view) {
    this.autoUpdate = false;
    const now = performance.now();
    this.shadeSky(now);
    // Too faint to see: keep the old map. The first one is always drawn, so that there is a map to bind.
    if (this.intensity === 0 && this.map) { this.needsUpdate = false; this._drawnTime = -Infinity; return; }
    centre.setFromMatrixColumn(view.matrix, 2).multiplyScalar(-1).normalize().multiplyScalar(this.altitude).add(view.position);
    const stale = this.altitude < AIR || now - this._drawnTime > 250
      || centre.distanceTo(this._drawnAt) > this.altitude * SLACK * 0.8;
    const asked = this.needsUpdate; // behind the loading screen several updates pass before the next picture
    if (stale) { this._drawnTime = now; this._drawnAt.copy(centre); }
    this._keep = this.canKeepFar(view, now);
    this._split = this.settled && this.map !== null && this.altitude >= AIR && this.altitude < CARS;
    this.needsUpdate = asked || stale || (this._split && this._stillFits);
    this._onlyMoving = this.needsUpdate && !asked && !stale;
  }

  canKeepFar(view, now) {
    const { time, kept, eye, axis: was } = this._far;
    return this.settled && this.altitude < AIR && this.map !== null && !kept && now - time < KEEP.ms
      && view.position.distanceToSquared(eye) < KEEP.moved ** 2 && -axis.setFromMatrixColumn(view.matrix, 2).normalize().dot(was) > KEEP.turned;
  }

  /** Calls draw(), which draws the map, once or twice. */
  drawMap(draw) {
    if (!this.needsUpdate) { draw(); return; }
    this._stillFits = this._onlyMoving;
    try {
      if (this._onlyMoving) this.drawNear(draw, MOVING);
      else if (this._split) {
        this.drawNear(draw, STILL);
        this.copyNear(this.map, this._still ??= this.nearHalf());
        this._stillFits = this.needsUpdate = true;
        this._near = MOVING;
        draw();
      } else if (this._keep) this.drawNear(draw, ALL);
      else draw();
    } finally { this._near = ALL; this._keep = false; }
  }

  /**
   * Only the near half. The other one and the matrix it was drawn with stay as they are: three.js clears the map first, but only within
   * the scissors. The shaders always need both cascades, so the count is 1 only in here.
   */
  drawNear(draw, layers) {
    const { map } = this;
    map.scissorTest = true;
    map.scissor.set(0, 0, map.width / 2, map.height);
    this._viewportCount = 1;
    this._near = layers;
    try { draw(); } finally { this._viewportCount = 2; map.scissorTest = false; }
  }

  nearHalf() {
    const { width, height, depthTexture } = this.map, half = new THREE.WebGLRenderTarget(width / 2, height, { format: THREE.RedFormat });
    half.depthTexture = new THREE.DepthTexture(width / 2, height, depthTexture.type); // of the same kind, or it cannot be copied
    this.renderer.initRenderTarget(half);
    return half;
  }

  copyNear(from, to) {
    this.renderer.copyTextureToTexture(from.depthTexture, to.depthTexture, new THREE.Box2(new THREE.Vector2(), new THREE.Vector2(this._still.width, this._still.height)));
  }

  /** three.js asks for this after it has cleared the map, just before it draws the cascade. */
  getViewport(i) {
    this.camera.layers.mask = i ? ALL : this._near;
    if (i === 0 && this._near === MOVING) {
      this.copyNear(this._still, this.map);
      this.renderer.setRenderTarget(this.map); // copying lets go of it
    }
    return super.getViewport(i);
  }

  /** The shade of the shaders below, in the last numbers of the cascades, which three.js leaves free. */
  shadeSky(now) {
    const wanted = SHADE * THREE.MathUtils.smoothstep(this.light * dir.y, ...SHADE_SUN) * THREE.MathUtils.smoothstep(this.landing ?? this.altitude, ...SHADE_FROM);
    const step = SHADE * (now - this._shadeTime) / 1000; // over a second: the height jumps at take-off
    // A landing falls smoothly by itself, but faster than that: the street would still be too dark on the ground.
    this._shade = this._shade === null || this.landing !== null ? wanted : THREE.MathUtils.clamp(wanted, this._shade - step, this._shade + step);
    this._shadeTime = now;
    this._cascadeData[0].w = this._shade;
    // From which angle on a surface counts as lit. Level ground does even when the sun is low.
    this._cascadeData[1].w = THREE.MathUtils.clamp(0.8 * dir.y, ...LIT);
  }

  constructor() {
    super();
    this._frustums = this._frustums.map((_, i) => new CascadeFrustum(i));
    this.camera.layers.mask = ALL;
  }

  fillCascade(i) {
    this.onCascade?.(i, this._frustums[i], i ? ALL : this._near);
  }

  updateMatrices(sun, view) {
    if (!view) return;
    const over = this._near === MOVING; // the near half has been begun: it stays where it is
    if (over) this.fillCascade(0);
    if (this._onlyMoving) return;
    const inset = (Math.ceil(this.radius) + 1) / this.mapSize.x; // filtering must not read the other cascade
    const res = this.mapSize.x * (1 - 2 * inset);
    // Seen from the air the nearest ground is far away: move the cascades out with it.
    const alt = Math.max(0, this.altitude - 8);
    const high = THREE.MathUtils.smoothstep(this.altitude, ...RISE);
    const ends = [this.near + alt * 1.25, this.far + alt * 2.2];
    if (high) {
      ends[0] += (this.altitude * AIR_NEAR - ends[0]) * high;
      ends[1] += (THREE.MathUtils.clamp(this.altitude * AIR_FAR, ...AIR_REACH) - ends[1]) * high;
      ends[1] = Math.max(ends[1], 1.5 * ends[0]); // from about 700 m up the near one catches up
    }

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

    const keep = this.getViewportCount() === 1;
    let begin = view.near;
    for (let i = 0; i < 2; i++) {
      if (i === 0 && over) { begin = this._cascadeData[0].z; continue; }
      const end = ends[i], fade = end - FADE[i] * (end - begin);
      this._cascadeData[i].set(i ? begin : -1e10, end, fade, this._cascadeData[i].w); // w: see shadeSky()
      if (i && keep) break;
      // Smallest sphere around the slice of the view between `begin` and `end`.
      const c = Math.min(end, ((begin + end) / 2) * (1 + tan * tan));
      let radius = Math.hypot(end - c, tan * end);
      centre.setFromMatrixPosition(view.matrixWorld).addScaledVector(axis, c);
      if (high) {
        // Most of that sphere is sky and what lies under the ground. The one around the ground in the slice is much smaller, and any
        // mixture of two spheres holds what is in both.
        const size = groundIn(view, this.altitude, i ? begin : 0, end);
        centre.lerp(ground, high);
        radius += (size - radius) * high;
        // Only every tenth: a size that followed each metre of climb or tilt would redraw every edge in every frame.
        radius = STEP ** Math.ceil(Math.log(radius) / Math.log(STEP));
      }
      radius *= (1 + 1 / res) * (this.altitude < AIR ? 1 : 1 + SLACK);
      const texel = (2 * radius) / res;
      centre.applyMatrix4(toLight);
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
      // Close to the ground this cascade is used for two frames at most, while the camera moves on: hence the 2 m. From the air it is reused for longer.
      this._frustums[i].used = i && this.altitude < AIR
        ? { eye: view.getWorldPosition(new THREE.Vector3()), axis, begin: begin - 2, ground: view.position.y - this.altitude } : null;
      this.fillCascade(i);
      if (i === 0) this.normalBias = 0.02 + texel * 0.5;
      begin = fade;
    }
    this._far.kept = keep;
    if (!keep) {
      this._far.time = performance.now();
      this._far.eye.setFromMatrixPosition(view.matrixWorld);
      this._far.axis.copy(axis);
    }
    this.bias = -0.06 / range;
  }
}

// Surfaces that face away from the sun get no light from it, so looking up their shadow is wasted work: in a street
// that is about half of all walls. The same goes for shadows faded out by FAINT. Runs at import, before any shader is compiled.
//
// From the air a second thing: the sky light fills a shadow so far that a street in shade is hardly darker than one in the sun, and the
// houses look pasted on. But what lies in shade between houses sees only a part of the sky and of the sunlit walls. So there, and on walls
// turned away from the sun, a part of that light is taken off (shadeSky() above); not under a cloud. What the sun shines on keeps its light,
// and gets more towards the evening. Not what takes no shadows, such as distant trees: it may well stand in one.
const patch = (from, to) => {
  if (!THREE.ShaderChunk.lights_fragment_begin.includes(from)) throw new Error('sun-shadow: three.js changed how it adds the sun');
  THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(from, to);
};
patch('IncidentLight directLight;', 'IncidentLight directLight;\nfloat openSky = 1.0;');
patch('directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;', `
    { // a block of its own: the loop is unrolled into main(), where cars and people have names like these
    float facing = dot( geometryNormal, directLight.direction );
    float sunny = ( directLight.visible && receiveShadow && sunLightShadow.shadowIntensity > 0.0 && facing > 0.0 ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
    float cloudless = directLight.color.g / max( sunLight.color.g, 1e-4 );
    float lit = sunny * smoothstep( 0.0, sunShadowCascade[ 1 ].w, facing ), glow = receiveShadow ? ${GLOW.toFixed(2)} * ( 1.0 - sunShadowCascade[ 1 ].w / ${LIT[1].toFixed(2)} ) : 0.0;
    openSky += sunShadowCascade[ 0 ].w * cloudless * ( ( 1.0 + glow ) * lit - 1.0 );
    directLight.color *= sunny;
    }`);
patch('#if NUM_LIGHT_PROBE_GRIDS > 0', 'irradiance *= openSky;\n\n\t#if NUM_LIGHT_PROBE_GRIDS > 0');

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

/** Height of the camera, m. In the air that is over the ground, or all shadows would jump where a high bridge passes below. */
export function overGround({ mode, camera: { position: { x, y, z } }, heightAt, groundAt }) {
  return y - (mode === 'ride' ? heightAt : groundAt ?? heightAt)(x, z);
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
    sun.shadow.light = src.intensity;
    sun.shadow.intensity = THREE.MathUtils.smoothstep(src.intensity, FAINT[0], FAINT[1]);
    sun.shadow.altitude = overGround(ctx);
    sun.shadow.landing = ctx.mode === 'landing' ? ctx.camera.position.y - ctx.player.position.y : null;
    dir.copy(sun.position).normalize();
    sun.shadow.settled = !ctx.loading.active;
    ctx.camera.updateMatrix();
    sun.shadow.schedule(ctx.camera);
  };
  sun.shadow.renderer = ctx.renderer;
  const { shadowMap } = ctx.renderer, render = shadowMap.render;
  // A picture without lights (the sky for the reflections, the light under the lamps) draws no map: no copy either, which would let go of its target.
  shadowMap.render = (...args) => {
    const draw = () => render.apply(shadowMap, args);
    if (args[0].length) sun.shadow.drawMap(draw); else draw();
  };
  sync();
  sun.shadow._shade = null; // starts at once: neither the sun nor the camera is in its place yet
  ctx.onUpdate(sync);
  return sun.shadow;
}
