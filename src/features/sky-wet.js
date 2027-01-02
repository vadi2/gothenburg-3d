// Wet streets: while it rains, the ground materials get darker, reflect the sky at low angles, collect puddles
// and mirror the street lamps. The shader patch is put on when it starts to rain and taken off when it stops,
// so dry weather costs nothing and the features that own the materials need not know about it.
// In Cinematic the ground also notes in the alpha of the picture how much of a mirror it is (1: none, 0: a perfect one).
// core/post.js then finds the houses, people and lamps that are seen in it. Without that, a street mirrors only the sky.
const GROUND = ['roads', 'paths', 'landuse', 'terrain', 'ground', 'bridge-surface', 'tram-platforms', 'track-beds', 'beyond-rails', 'ramp-islands', 'guldhedstorget-bands', 'doktor-fries-slabs'];

export function addWetGround(ctx) {
  const wet = new Map(); // material -> what to put back
  let raining = false, countdown = 0;
  const stop = () => { for (const [m, old] of wet) dry(m, old); wet.clear(); };
  ctx.sky.onChange((sky) => {
    if (!sky.rain) stop();
    raining = !!sky.rain;
  });
  // Looks for materials as long as it rains: streets are built around the rider, and some stone comes only with them.
  ctx.onUpdate((dt) => {
    if (!raining || (countdown -= dt) > 0) return;
    countdown = 0.5;
    soakAll();
  });
  const soakAll = () => {
    for (const name of GROUND) ctx.scene.getObjectByName(name)?.traverse((o) => add(o));
    // Pavements and road wear are built in tiles around the rider.
    for (const tile of ctx.scene.getObjectByName('street-details')?.children ?? []) for (const o of tile.children) if (!o.isInstancedMesh) add(o); // not lamps and bins
  };
  const add = ({ material: m }) => {
    if (!(m?.isMeshLambertMaterial || m?.isMeshStandardMaterial) || wet.has(m)) return;
    const old = { own: Object.hasOwn(m, 'onBeforeCompile') && m.onBeforeCompile, key: Object.hasOwn(m, 'customProgramCacheKey') && m.customProgramCacheKey };
    const compile = m.onBeforeCompile, key = m.customProgramCacheKey();
    wet.set(m, old);
    m.onBeforeCompile = function (shader, renderer) { compile.call(this, shader, renderer); patch(shader, ctx.sky.uniforms, ctx.quality === 'cinematic'); };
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

function patch(shader, sky, mirror) {
  shader.uniforms.wetZenith = sky.zenith;
  shader.uniforms.wetHorizon = sky.horizon;
  shader.uniforms.wetTime = sky.time;
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', /* glsl */`
      uniform vec3 wetZenith, wetHorizon;
      uniform float wetTime;
      float wetShine;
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
        // The rain runs over everything as a thin film, thicker towards the puddles, where it levels out joints and grain.
        float level = smoothstep(0.97, 0.995, (nonPerturbedNormal * mat3(viewMatrix)).y);
        float puddle = paved * smoothstep(0.64, 0.70, n) * level;
        float film = paved * mix(0.35, 1.0, smoothstep(0.30, 0.66, n));
        vec3 N = normalize(mix(normal, nonPerturbedNormal, max(film * 0.7, puddle)));
        float glint = 0.0;
        if (puddle > 0.01 && vViewPosition.z < 25.0) {
          vec2 ring = (wetRings(at * 2.0) + wetRings(at * 2.7 + 5.3)) * 0.22 * puddle * smoothstep(25.0, 8.0, vViewPosition.z);
          glint = (ring.x + ring.y) * 2.2; // the far side of a ring mirrors brighter sky, the near side darker
          N = normalize(N + (viewMatrix * vec4(ring.x, 0.0, ring.y, 0.0)).xyz);
        }
        // Wet stone is darker, and its colour stronger.
        outgoingLight *= mix(0.82, mix(mix(0.56, 0.38, film), 0.27, puddle), paved);
        // Its own colour, not the light's: strengthening that turned grey asphalt blue under grey clouds.
        float grey = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        outgoingLight *= max(vec3(0.0), 1.0 + 0.35 * paved * (1.0 - grey / max(diffuseColor.rgb, vec3(0.004))));
        float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
        vec3 up = reflect(-V, N) * mat3(viewMatrix);
        // The sky colours are display values; bring them back to linear light.
        vec3 mirrored = pow(mix(wetHorizon, wetZenith, 1.0 - exp(-max(up.y, 0.0) * 3.6)), vec3(2.2));
        // Seen at a low angle, a street mirrors mostly houses and trees, which are darker than the sky.
        mirrored *= mix(0.45, 1.0, smoothstep(0.02, 0.3, up.y));
        // The camera's curve pales the bright sky, not its dim image in a puddle, which came out twice as blue as the sky above it.
        mirrored = mix(vec3(dot(mirrored, vec3(0.2126, 0.7152, 0.0722))), mirrored, 0.4);
        mirrored *= max(0.0, 1.0 + glint);
        // The grain stands out of a thin film and scatters it: only puddles are a whole mirror, and so they show.
        wetShine = paved * mix((0.03 + 0.45 * fresnel) * film, 0.06 + 0.94 * fresnel, puddle);
        outgoingLight += mirrored * wetShine;
        #if NUM_POINT_LIGHTS > 0
          for (int i = 0; i < NUM_POINT_LIGHTS; i++) {
            vec3 H = normalize(normalize(pointLights[i].position + vViewPosition) + V);
            outgoingLight += pointLights[i].color * paved * mix(0.02 * film, 0.035, puddle) * pow(max(dot(N, H), 0.0), mix(140.0, 900.0, puddle));
          }
        #endif
      }
      #include <opaque_fragment>${mirror ? '\n#ifdef OPAQUE\n      gl_FragColor.a = 1.0 - clamp(wetShine, 0.0, 1.0);\n#endif' : ''}`);
}
