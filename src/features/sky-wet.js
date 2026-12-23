// Wet streets: while it rains, the ground materials get darker, reflect the sky at low angles, collect puddles
// and mirror the street lamps. The shader patch is put on when it starts to rain and taken off when it stops,
// so dry weather costs nothing and the features that own the materials need not know about it.
const GROUND = ['roads', 'paths', 'landuse', 'terrain', 'ground', 'bridge-surface', 'tram-platforms'];

export function addWetGround(ctx) {
  const wet = new Map(); // material -> what to put back
  let pending = false, countdown = 0;
  const stop = () => { for (const [m, old] of wet) dry(m, old); wet.clear(); };
  ctx.sky.onChange((sky) => {
    if (!sky.rain) stop();
    pending = !!sky.rain;
  });
  // Looks for materials during updates, as the first ones run after every feature has built its meshes.
  ctx.onUpdate((dt) => {
    if (!pending || (countdown -= dt) > 0) return;
    countdown = 0.5;
    if (soakAll()) pending = false;
  });
  const soakAll = () => {
    for (const name of GROUND) ctx.scene.getObjectByName(name)?.traverse((o) => add(o));
    // Pavements and road wear are built around the rider as they go; one tile that has both is enough
    // to find their shared materials.
    const tile = ctx.scene.getObjectByName('street-details')?.children.find((o) => o.isGroup && o.children.length > 2);
    tile?.children.forEach(add);
    return !!tile;
  };
  const add = ({ material: m }) => {
    if (!(m?.isMeshLambertMaterial || m?.isMeshStandardMaterial) || wet.has(m)) return;
    const old = { own: Object.hasOwn(m, 'onBeforeCompile') && m.onBeforeCompile, key: Object.hasOwn(m, 'customProgramCacheKey') && m.customProgramCacheKey };
    const compile = m.onBeforeCompile, key = m.customProgramCacheKey();
    wet.set(m, old);
    m.onBeforeCompile = function (shader, renderer) { compile.call(this, shader, renderer); patch(shader, ctx.sky.uniforms); };
    m.customProgramCacheKey = () => `wet|${key}`;
    m.needsUpdate = true;
  };
  // For sky-warm.js, which prepares the wet shaders ahead of the first rain.
  const soak = (on) => { if (on) soakAll(); else stop(); };
  return { soak, materials() { soakAll(); const all = new Set(wet.keys()); if (!ctx.sky.rain) stop(); return all; } };
}

function dry(m, { own, key }) {
  delete m.onBeforeCompile; delete m.customProgramCacheKey;
  if (own) m.onBeforeCompile = own;
  if (key) m.customProgramCacheKey = key;
  m.needsUpdate = true;
}

function patch(shader, sky) {
  shader.uniforms.wetZenith = sky.zenith;
  shader.uniforms.wetHorizon = sky.horizon;
  shader.uniforms.wetTime = sky.time;
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', /* glsl */`
      uniform vec3 wetZenith, wetHorizon;
      uniform float wetTime;
      float wetHash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float wetNoise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(wetHash(i), wetHash(i + vec2(1, 0)), f.x), mix(wetHash(i + vec2(0, 1)), wetHash(i + vec2(1, 1)), f.x), f.y);
      }
      // Rings spreading from raindrops: one drop per half-metre cell, each at its own moment and spot.
      vec2 wetRings(vec2 p) {
        vec2 cell = floor(p), f = fract(p);
        float h = wetHash(cell), beat = wetTime * 1.3 + h * 7.0, t = fract(beat);
        vec2 d = f - 0.3 - 0.4 * vec2(wetHash(cell + floor(beat)), h);
        float r = length(d), x = (r - t * 0.3) * 40.0;
        return d / max(r, 0.01) * sin(x) * exp(-0.35 * x * x) * (1.0 - t);
      }
      void main() {`)
    .replace('#include <opaque_fragment>', /* glsl */`
      {
        // Grass soaks it up; asphalt, slabs and gravel shine.
        float paved = 1.0 - smoothstep(0.012, 0.03, diffuseColor.g - max(diffuseColor.r, diffuseColor.b));
        vec3 V = normalize(vViewPosition);
        vec2 at = (cameraPosition - vViewPosition * mat3(viewMatrix)).xz;
        float n = wetNoise(at * 0.35) * 0.7 + wetNoise(at * 1.3 + 7.0) * 0.3;
        float puddle = paved * smoothstep(0.68, 0.73, n) * smoothstep(0.97, 0.995, (normal * mat3(viewMatrix)).y);
        vec3 N = normal;
        float glint = 0.0;
        if (puddle > 0.01 && vViewPosition.z < 25.0) {
          vec2 ring = (wetRings(at * 2.0) + wetRings(at * 2.7 + 5.3)) * 0.22 * puddle * smoothstep(25.0, 8.0, vViewPosition.z);
          glint = (ring.x + ring.y) * 2.2; // the far side of a ring mirrors brighter sky, the near side darker
          N = normalize(N + (viewMatrix * vec4(ring.x, 0.0, ring.y, 0.0)).xyz);
        }
        outgoingLight *= mix(0.82, mix(0.62, 0.45, puddle), paved);
        float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
        vec3 up = reflect(-V, N) * mat3(viewMatrix);
        // The sky colours are display values; bring them back to linear light.
        vec3 mirrored = pow(mix(wetHorizon, wetZenith, 1.0 - exp(-max(up.y, 0.0) * 3.6)), vec3(2.2));
        // Seen at a low angle, a street mirrors mostly houses and trees, which are darker than the sky.
        mirrored *= mix(0.32, 0.9, smoothstep(0.05, 0.5, up.y));
        mirrored *= max(0.0, 1.0 + glint);
        outgoingLight += mirrored * paved * mix(0.03 + 0.45 * fresnel, 0.12 + 0.88 * fresnel, puddle);
        #if NUM_POINT_LIGHTS > 0
          for (int i = 0; i < NUM_POINT_LIGHTS; i++) {
            vec3 H = normalize(normalize(pointLights[i].position + vViewPosition) + V);
            outgoingLight += pointLights[i].color * paved * mix(0.012, 0.03, puddle) * pow(max(dot(N, H), 0.0), mix(180.0, 900.0, puddle));
          }
        #endif
      }
      #include <opaque_fragment>`);
}
