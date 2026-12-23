// Light from the sky and from the houses opposite, for every place in the streets near the rider.
//
// Without it, every wall and every stretch of ground gets the same even light wherever it is: the hemisphere light. In a real
// street the foot of a wall sees far less sky than its cornice, a lane less than a square, and a wall in the shade gets warm light
// from the sunny one opposite. A coarse 3D grid around the rider knows that. Everything lit reads it: walls, ground, people,
// cars. The sun, its shadows and the lamps stay as they are.
//
// The grid was first baked in Blender. A map of roof heights gives nearly the same light in a fraction of a second, everywhere
// and without a download, so the game works it out itself, in a worker. Blender remains the yardstick: docs/blender.md.
//
//   ?baked=0   without it, to compare
//
// Below, `light(n) = even + slope . n` for a surface that looks towards n.
import * as THREE from 'three';
import { INSIDE, REACH, SCALE } from '../core/street-light.js';

const SIDE = 256, CELL = 2, LEVELS = 22; // m, m (all three ways), cells
const BELOW = 12;                        // m under the ground at the middle that the grid begins
const AGAIN = 24;                        // m from the middle after which the next grid is made
// m from the rider between which it fades, well inside the grid. So nothing changes at the moment the next grid takes over:
// the cells of all grids lie in the same places.
const FADE = [50, 90];
const HIGH = [60, 110];                  // m above the ground between which it fades: from up there one sees far beyond the grid
const NIGHT = 0.3;                       // how much of it counts at night: then the even light stands for lamps and windows low down, not for the sky
// Eyes and cameras open up in a narrow street. OPEN: the even part under an open sky; below that, part of what is missing is given back.
// PAVING: so much of the light of an open square is what the paving round the rider gets at least, by opening up for the whole
// picture. Photos of streets in shade show asphalt of #6b6465 to #727678 (docs/reference/streets-and-paving.md).
const OPEN = 0.52, OPENS_UP = 0.35, MOST = 1.6, PAVING = 0.72, WIDEST = 5;
const ROUND = 4;                         // cells each way over which that is measured

/** The same object in every material: three copies the uniforms of its shaders for each. */
const shared = (value) => Object.assign(value, { clone() { return this; } });
const volume = () => {
  const t = shared(new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1));
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
};
const skyMap = volume(), sunMap = volume();
const from = shared(new THREE.Vector4()); // corner of the grid; w: how much of it to use, 0 to 1
const eye = shared(new THREE.Vector2(1, 0)); // x: how far eyes have opened up, 0: not known yet
const uniforms = { streetFrom: { value: from }, streetEye: { value: eye }, streetSky: { value: skyMap }, streetSun: { value: sunMap } };
for (const name of ['lambert', 'phong', 'standard', 'physical']) Object.assign(THREE.ShaderLib[name].uniforms, uniforms);

const HEMI = /#if \( NUM_HEMI_LIGHTS > 0 \)[\s\S]*?irradiance \+= getHemisphereLightIrradiance[\s\S]*?#pragma unroll_loop_end\s*#endif/;
const chunk = THREE.ShaderChunk.lights_fragment_begin, OURS = 'NUM_HEMI_LIGHTS > 0 && ( defined( LAMBERT ) || defined( PHONG ) || defined( STANDARD ) )';
if (!HEMI.test(chunk)) throw new Error('baked-light: three.js changed how it adds up the even light');
THREE.ShaderChunk.lights_fragment_begin = chunk.replace(HEMI, (all) => `${all}
  #if ${OURS}
    if ( streetFrom.w > 0.0 ) irradiance = streetLight( irradiance, geometryPosition, geometryNormal );
  #endif`);
THREE.ShaderChunk.lights_pars_begin += `
#if ${OURS}
  uniform vec4 streetFrom;
  uniform vec2 streetEye;
  uniform mediump sampler3D streetSky, streetSun;
  float streetRead( vec4 v, vec3 n ) { return max( 0.0, v.x + dot( v.yzw * 2.0 - 1.0, n ) ); }
  vec3 streetLight( vec3 even, vec3 position, vec3 normal ) {
    vec3 n = normal * mat3( viewMatrix ); // into world space
    vec3 at = position * mat3( viewMatrix ) + cameraPosition + n * 0.6 - streetFrom.xyz;
    vec2 edge = min( at.xz, ${SIDE.toFixed(1)} - at.xz );
    float inside = streetFrom.w * ( 1.0 - smoothstep( ${FADE[0].toFixed(1)}, ${FADE[1].toFixed(1)}, distance( at.xz + streetFrom.xz, cameraPosition.xz ) ) )
      * clamp( min( edge.x, edge.y ), 0.0, 1.0 ) * clamp( at.y * 0.25 + 1.0, 0.0, 1.0 );
    if ( inside <= 0.0 ) return even;
    at = at.xzy / vec3( ${SIDE.toFixed(1)}, ${SIDE.toFixed(1)}, ${(LEVELS * CELL).toFixed(1)} );
    vec4 sky = textureLod( streetSky, at, 0.0 );
    vec3 light = hemisphereLights[ 0 ].skyColor * streetRead( sky, n );
    #if NUM_SUN_LIGHTS > 0
      light += sunLights[ 0 ].color * streetRead( textureLod( streetSun, at, 0.0 ), n ) / ${SCALE.sun.toFixed(1)};
    #endif
    return mix( even, light * clamp( pow( ${OPEN} / max( sky.x, 0.02 ), ${OPENS_UP.toFixed(2)} ), 1.0, ${MOST} ) * streetEye.x, inside );
  }
#endif
`;

export default {
  name: 'baked-light',
  order: 97, // after what moves the rider
  init(ctx) {
    if (new URLSearchParams(location.search).get('baked') === '0') return;
    const light = ctx.streetLight = { amount: 1 }; // 0: as without it. For comparisons.
    ctx.later('street-light', async () => {
      await ctx.buildings?.ready;
      const { camera } = ctx, sun = new THREE.Vector3(), centre = new THREE.Vector2(Infinity, 0), map = heightMap(ctx);
      const worker = new Worker(new URL('../core/worker-street-light.js', import.meta.url), { type: 'module', name: 'street-light' });
      let id = 0, busy = false, dark = true, wait = 0, use = 0, next = null, failed = false, sky = null;
      worker.onerror = (e) => { console.warn('[street light]', e.message); failed = true; };
      worker.onmessage = ({ data }) => {
        busy = false;
        fill(skyMap, data.sky); fill(sunMap, data.back);
        sky = data.sky;
        from.x = next.x; from.y = next.base; from.z = next.z;
        ctx.stats.streetLight = { solved: id, ms: Math.round(performance.now() - next.began), held: next.held };
        if (use < 0 || next.jumped) use = eye.x = 0; // from now on it fades in
      };
      use = -1;
      ctx.sky.onChange(() => { dark = true; wait = 0.3; }); // once the time slider rests
      const direction = () => { const { x, y, z } = ctx.sun.position, t = ctx.sun.target.position; return sun.set(x - t.x, y - t.y, z - t.z).normalize(); };

      ctx.onUpdate((dt) => {
        const { x, z } = camera.position, up = camera.position.y - ctx.heightAt(x, z);
        const wanted = 1 - THREE.MathUtils.smoothstep(up, HIGH[0], HIGH[1]);
        if (use >= 0) use = Math.min(1, use + dt);
        if (sky && use >= 0) {
          const wide = opening(sky, x - from.x, ctx.heightAt(x, z) + 1 - from.y, z - from.z);
          eye.x = eye.x ? eye.x + (wide - eye.x) * Math.min(1, dt * 1.5) : wide;
        }
        from.w = Math.max(0, use) * wanted * light.amount * (1 - (1 - NIGHT) * ctx.sky.night);
        if (busy || failed || !wanted) return;
        const far = Math.max(Math.abs(x - centre.x), Math.abs(z - centre.y)) > AGAIN;
        if (!far && !(dark && (wait -= dt) <= 0)) return;
        busy = true; dark = false;
        const { x: sx, y: sy, z: sz } = direction(), began = performance.now();
        if (!far) { next = { ...next, began, jumped: false }; worker.postMessage({ id: ++id, sun: { x: sx, y: sy, z: sz } }); return; }
        const jumped = Math.hypot(x - centre.x, z - centre.y) > SIDE / 2; // a street clicked on the map
        centre.set(x, z);
        const snap = (v) => Math.round(v / CELL) * CELL;
        next = { x: snap(x - SIDE / 2), z: snap(z - SIDE / 2), base: snap(ctx.heightAt(x, z) - BELOW), began, jumped };
        map(next.x - REACH, next.z - REACH).then(({ heights, ground, held }) => {
          next.held = held;
          const n = SIDE / CELL, size = SIDE + 2 * REACH;
          worker.postMessage({
            id: ++id, sun: { x: sx, y: sy, z: sz }, heights, ground, width: size, depth: size,
            grid: { nx: n, nz: n, ny: LEVELS, cell: CELL, high: CELL, base: next.base },
          }, [heights.buffer, ground.buffer]);
        }).catch((e) => { console.warn('[street light]', e); failed = true; });
      });
    }, { standard: true });
  },
};

/** How far eyes open up for the paving round this place in the grid, m. */
function opening(sky, x, y, z) {
  const n = SIDE / CELL, i = Math.floor(x / CELL), j = Math.floor(y / CELL), k = Math.floor(z / CELL);
  if (j < 0 || j >= LEVELS) return 1;
  let sum = 0, count = 0;
  for (let b = Math.max(0, k - ROUND); b <= Math.min(n - 1, k + ROUND); b++) for (let a = Math.max(0, i - ROUND); a <= Math.min(n - 1, i + ROUND); a++) {
    const o = ((j * n + b) * n + a) * 4;
    if (INSIDE.every((v, c) => sky[o + c] === v)) continue;
    const even = sky[o] / 255, up = Math.max(0, even + (sky[o + 2] / 255) * 2 - 1);
    sum += up * Math.min(MOST, Math.max(1, (OPEN / Math.max(even, 0.02)) ** OPENS_UP));
    count++;
  }
  return count ? Math.min(WIDEST, Math.max(1, (PAVING * count) / Math.max(sum, 1e-3))) : 1;
}

function fill(texture, data) {
  const n = SIDE / CELL;
  if (texture.image.width !== n) texture.dispose();
  texture.image = { data, width: n, height: n, depth: LEVELS };
  texture.needsUpdate = true;
}

/** Looks straight down on the ground, and then on the ground with its houses: one pixel per metre, its colour the height. */
function heightMap(ctx) {
  const { scene, renderer } = ctx, size = SIDE + 2 * REACH, LOW = -100, RANGE = 400;
  const target = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const eye = new THREE.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 1, RANGE + 1);
  eye.rotation.x = -Math.PI / 2; // north, -z, is at the top
  const paint = new THREE.ShaderMaterial({
    name: 'height-map', side: THREE.DoubleSide, toneMapped: false, fog: false,
    vertexShader: 'varying float h; void main() { vec4 p = modelMatrix * vec4( position, 1.0 ); h = p.y; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying float h; void main() { float v = clamp( ( h - ${LOW.toFixed(1)} ) / ${RANGE.toFixed(1)}, 0.0, 1.0 ) * 255.0; gl_FragColor = vec4( floor( v ) / 255.0, fract( v ), 0.0, 1.0 ); }`,
  });
  const solid = (m) => m.isMesh && !m.isInstancedMesh && !m.geometry.isInstancedBufferGeometry && [m.material].flat().every((k) => !k.transparent && !k.isShaderMaterial && !k.isMeshBasicMaterial);
  const old = new THREE.Color();
  let held = 0; // ms that the game had to wait
  const look = async (roots, x, z) => {
    let began = performance.now();
    const view = new THREE.Scene();
    view.matrixWorldAutoUpdate = false;
    for (const root of roots) root.traverse((o) => {
      if (!solid(o)) return;
      const copy = new THREE.Mesh(o.geometry, paint);
      copy.matrixWorld.copy(o.matrixWorld);
      view.add(copy);
    });
    eye.position.set(x + size / 2, LOW + RANGE + 1, z + size / 2);
    eye.updateMatrixWorld();
    const before = renderer.getRenderTarget(), alpha = renderer.getClearAlpha();
    renderer.getClearColor(old);
    renderer.setRenderTarget(target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(view, eye);
    renderer.setRenderTarget(before);
    renderer.setClearColor(old, alpha);
    const px = new Uint8Array(size * size * 4), out = new Float32Array(size * size);
    const read = renderer.readRenderTargetPixelsAsync(target, 0, 0, size, size, px);
    held += performance.now() - began;
    await read;
    began = performance.now();
    for (let row = 0, q = 0; row < size; row++) for (let o = (size - 1 - row) * size * 4, i = 0; i < size; i++, q++, o += 4) {
      out[q] = px[o + 3] ? ((px[o] + px[o + 1] / 255) / 255) * RANGE + LOW : 0; // nothing there: water and open country, at about 0
    }
    held += performance.now() - began;
    return out;
  };
  return async (x, z) => {
    held = 0;
    const ground = await look(scene.children.filter((o) => o.name === 'terrain'), x, z);
    const heights = await look(scene.children.filter((o) => o.name === 'buildings' || /^landmarks-(buildings|city)/.test(o.name)), x, z);
    for (let q = 0; q < heights.length; q++) heights[q] = Math.max(heights[q], ground[q]);
    return { heights, ground, held };
  };
}
