// Sky dome, fog, sun/moon light and the ground plane.
//
// Other features can read and drive the weather through `ctx.sky`:
//   ctx.sky.time            local clock time 0..24       ctx.sky.setTime(h): and there the clock stands still
//   ctx.sky.running         does the clock run?          ctx.sky.run(on). It does by default, a whole day in DAY minutes
//   ctx.sky.rain            0 or 1                        ctx.sky.setRain(on)
//   ctx.sky.fog, .snow      0..1: fog, falling snow       ctx.sky.setWeather('clear' | 'rain' | 'fog' | 'snow'). Only the WebGPU renderer
//   ctx.sky.snowLies        0..1: snow on the ground      shows fog and snow (src/webgpu/weather/)
//   ctx.sky.night           0 (day) .. 1 (dark)           ctx.sky.uniforms.night (share it with shaders)
//   ctx.sky.lamps           0 .. 1: street lamps and windows, lit a little before it gets dark; ctx.sky.uniforms.lamps
//   ctx.sky.aloft           0 .. 1: how far the view is that of a camera high above the city at night
//   ctx.sky.onChange(fn)    called now and after every change: in every frame while the clock runs, so keep it cheap
//   ctx.sky.reflect(mat)    let a physically based material made after loading mirror the sky (see sky-env.js)
// URL params: ?t=22.5 (or ?t=22:30), a fixed time: the clock stands still. ?rain
//
// sky-photo.js lays a photographed sky over the drawn one once it has arrived.
// The sky-*.js files are parts of this feature, not features of their own: main.js renders a frame
// between features, so four features would load noticeably slower than one.
import { CLEAR, LOOK_DOWN, setAirGlow } from '../core/tall-fog.js';
import { overGround } from '../core/sun-shadow.js';
import { sunAt, paletteAt } from './sky-model.js';
import { addLampGlow } from './sky-lamps.js';
import { addRain } from './sky-rain.js';
import { addWetGround } from './sky-wet.js';
import { addWarmUp } from './sky-warm.js';
import { addControls } from './sky-controls.js';
import { addReflections } from './sky-env.js';
import { addPhotoSky, photoUniforms, PHOTO_GLSL } from './sky-photo.js';
import { nightExposure } from './sky-night.js';
import { addCloudShade } from './sky-cloud-shade.js';
import { addOpenSky } from './sky-open.js';
import { installGroundLight } from '../core/ground-light.js';

const DEFAULT_TIME = 19.25; // golden hour in mid-August
const DAY = 15;             // minutes that a whole day takes
// Metres. On a clear day the fog ends at CLEAR (tall-fog.js), and roofs a kilometre away are as sharp as those in front.
const FOG_NEAR = 600, RAIN_NEAR = 150, RAIN_FAR = 960;

export default {
  name: 'environment',
  order: 0,
  async init(ctx) {
    const { THREE, scene, camera } = ctx;
    const srgb = THREE.SRGBColorSpace;
    scene.fog = new THREE.Fog('#b7cbdc', FOG_NEAR, CLEAR);

    const hemi = new THREE.HemisphereLight('#ffffff', '#777777', 1.4);
    // One directional light plays both sun and moon: its intensity passes through 0 at dusk, where it swaps.
    const sun = new THREE.DirectionalLight('#ffffff', 2.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 10;
    scene.add(hemi, sun, sun.target);
    ctx.sun = sun;

    const uniforms = {
      zenith: { value: new THREE.Vector3() }, horizon: { value: new THREE.Vector3() }, glow: { value: new THREE.Vector3() },
      sunDir: { value: new THREE.Vector3() }, moonDir: { value: new THREE.Vector3(-0.35, 0.55, 0.75).normalize() },
      glowI: { value: 0 }, night: { value: 0 }, lamps: { value: 0 }, rain: { value: 0 }, time: { value: 0 },
      ...photoUniforms(),
    };
    const dome = makeDome(THREE, uniforms);
    dome.visible = false; // shown on the first game frame: no point shading it behind the loading screen
    scene.add(dome);

    // ---------- Time and weather
    const lightDir = new THREE.Vector3(), pal = {}, listeners = [];
    const grey = new THREE.Color(), cityLit = new THREE.Color(), hsl = {}, tmp = new THREE.Color();
    const toVec = (c, v) => { c.getRGB(tmp, srgb); v.set(tmp.r, tmp.g, tmp.b); };
    const sky = ctx.sky = {
      time: DEFAULT_TIME, rain: 0, night: 0, lamps: 0, aloft: 0, uniforms, sunDir: uniforms.sunDir.value,
      running: true, fog: 0, snow: 0, snowLies: 0,
      setTime(h) { if (Number.isFinite(h)) { sky.time = ((h % 24) + 24) % 24; sky.running = false; apply(); } },
      run(on) { sky.running = !!on; apply(); },
      setRain(on) { sky.rain = on ? 1 : 0; apply(); },
      setWeather(kind) { sky.fog = kind === 'fog' ? 1 : 0; sky.snow = sky.snowLies = kind === 'snow' ? 1 : 0; sky.setRain(kind === 'rain'); },
      onChange(fn) { listeners.push(fn); fn(sky); },
    };

    function apply() {
      const s = sunAt(sky.time);
      sky.sunDir.set(s.x, s.y, s.z);
      sky.night = uniforms.night.value = 1 - THREE.MathUtils.smoothstep(s.elevation, -7, 1);
      sky.lamps = uniforms.lamps.value = 1 - THREE.MathUtils.smoothstep(s.elevation, -3, 7);
      ctx.renderer.toneMappingExposure = nightExposure(sky.night);
      uniforms.rain.value = sky.rain;
      paletteAt(THREE, s.elevation, pal);
      if (sky.rain) {
        for (const [k, dim] of [['zenith', 1.05], ['horizon', 0.82], ['glow', 0.75], ['sky', 0.95], ['light', 1]]) {
          pal[k].getHSL(hsl, srgb);
          // Grey by day; at night the clouds have the brown of the city's lights on them.
          grey.setHSL(0.58, 0.08, Math.min(1, hsl.l * dim), srgb).lerp(cityLit.setHSL(0.07, k === 'sky' ? 0.05 : 0.2, Math.min(1, hsl.l * dim * 0.9), srgb), sky.night ** 3);
          pal[k].lerp(grey, 0.88);
        }
        pal.lightI *= 0.04; pal.glowI *= 0.25; pal.hemiI *= 1.22 + 0.13 * sky.night; // all the light there is comes from the clouds
      }
      toVec(pal.zenith, uniforms.zenith.value);
      toVec(pal.horizon, uniforms.horizon.value);
      toVec(pal.glow, uniforms.glow.value);
      uniforms.glowI.value = pal.glowI;
      // As `low` in the dome shader, so distant houses melt into the horizon.
      scene.fog.color.copy(pal.horizon);
      setAirGlow(uniforms.glow.value, pal.glowI * 0.85, sky.sunDir);
      hemi.color.copy(pal.sky); hemi.groundColor.copy(pal.ground); hemi.intensity = pal.hemiI;
      sun.color.copy(pal.light); sun.intensity = pal.lightI;
      lightDir.copy(s.elevation > -4 ? sky.sunDir : uniforms.moonDir.value);
      lightDir.y = Math.max(lightDir.y, 0.06); // keep the light above the ground at sunset
      lightDir.normalize();
      for (const fn of listeners) fn(sky);
    }

    // ---------- Per frame: shadows follow the action, and the haze is thinner from high up.
    const focus = new THREE.Vector3(), view = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
    let extent = 0, fittedY = 0, lightDist = 0, texelX = 1, texelY = 1;
    ctx.onUpdate((dt) => {
      if (sky.running && !ctx.loading.active) { sky.time = (sky.time + (dt * 24) / (DAY * 60)) % 24; apply(); }
      dome.visible = true;
      uniforms.time.value += dt;
      camera.getWorldDirection(view);
      const riding = ctx.mode === 'ride' && ctx.player;
      const height = Math.max(0, overGround(ctx));
      // Seen from high up at night, a camera is set for the street lamps: roofs and squares without lamps go nearly black.
      sky.aloft = sky.night * THREE.MathUtils.smoothstep(height, 50, 250);
      hemi.intensity = pal.hemiI * (1 - 0.45 * sky.aloft);
      sun.intensity = pal.lightI * (1 - 0.45 * sky.aloft);
      if (riding) focus.copy(ctx.player.position);
      else { // the point on the ground in the middle of the screen
        const d = Math.min(2000, height / Math.max(0.15, -view.y));
        focus.copy(camera.position).addScaledVector(view, d);
        focus.y = ctx.heightAt(focus.x, focus.z);
      }
      // 240 m of crisp shadow on the bike; wider from the air, in steps so shadows don't crawl.
      const want = riding ? 120 : 120 * 2 ** Math.min(3, Math.max(0, Math.round(Math.log2(height / 110))));
      const cam = sun.shadow.camera;
      if (want !== extent || lightDir.y !== fittedY) {
        extent = want; fittedY = lightDir.y;
        // Fit the box to the ground around the focus plus 70 m tall casters. A plain square would, with a
        // low sun, stretch over a kilometre of street and draw all of its buildings into the shadow map.
        const flat = Math.sqrt(1 - fittedY * fittedY);
        cam.left = -extent; cam.right = extent;
        cam.bottom = -extent * fittedY - 5; cam.top = extent * fittedY + 70 * flat;
        lightDist = 180 + extent * 1.5;
        cam.far = lightDist + extent * flat + 30;
        cam.updateProjectionMatrix();
        texelX = (2 * extent) / sun.shadow.mapSize.x;
        texelY = (cam.top - cam.bottom) / sun.shadow.mapSize.y;
        sun.shadow.normalBias = Math.max(texelX, texelY) * 1.2;
        sun.shadow.bias = -0.0003;
      }
      // Snap to whole shadow-map texels, otherwise edges shimmer while riding.
      right.set(lightDir.z, 0, -lightDir.x).normalize();
      up.crossVectors(lightDir, right);
      const r = focus.dot(right), u = focus.dot(up);
      focus.addScaledVector(right, Math.round(r / texelX) * texelX - r).addScaledVector(up, Math.round(u / texelY) * texelY - u);
      sun.target.position.copy(focus);
      sun.position.copy(focus).addScaledVector(lightDir, lightDist);

      // Thinner haze from high up, or a zoomed-out city would vanish in it.
      const high = Math.max(0, height - 15); // constant while riding: perf.js re-culls when fog.far changes
      scene.fog.near = sky.rain ? RAIN_NEAR + high * 0.72 : FOG_NEAR + high * 2;
      scene.fog.far = sky.rain ? RAIN_FAR + high * 1.5 : CLEAR + high * 2.5;
    });

    const params = new URLSearchParams(location.search);
    const [hh, mm = '0'] = (params.get('t') ?? '').split(':');
    if (hh !== '') sky.setTime(parseFloat(hh) + parseFloat(mm) / 60);
    sky.rain = params.has('rain') && params.get('rain') !== '0' ? 1 : 0;
    apply();
    addReflections(ctx, dome, { hemi, sun });
    addPhotoSky(ctx, apply);
    addCloudShade(ctx);
    addOpenSky(ctx);
    installGroundLight(ctx);
    const lamps = addLampGlow(ctx);
    addRain(ctx);
    const wet = addWetGround(ctx);
    addControls(ctx, addWarmUp(ctx, lamps, wet));

    const meta = await ctx.load('meta');
    const [minx, miny, maxx, maxy] = meta.extent_m;
    const w = maxx - minx + 4000, h = maxy - miny + 4000;
    const ground = new THREE.Mesh(
      // Two kilometre-wide triangles have too little depth precision: roads and water, only centimetres
      // above, sank into them at some viewport sizes. Hence the grid, and the offset pushing it back.
      new THREE.PlaneGeometry(w, h, Math.ceil(w / 250), Math.ceil(h / 250)),
      new THREE.MeshLambertMaterial({ color: '#8d8f7f', polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set((minx + maxx) / 2, 0, -(miny + maxy) / 2);
    ground.receiveShadow = true;
    ground.name = 'ground';
    ground.renderOrder = 900; // after everything standing on it, so hidden ground is never shaded
    scene.add(ground);
  },
};

// One triangle over the whole picture, drawn after all opaque geometry at the far plane, so only visible sky is shaded.
// Not a box around the camera: at 45 degrees two of its edges lie exactly beside the eye, where w is 0, and the sky covers the houses.
// Colours are display-referred like three's fog, which lets the horizon match the fog exactly.
function makeDome(THREE, uniforms) {
  const mat = new THREE.ShaderMaterial({
    name: 'sky', uniforms, side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false,
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() {
        // The way from the eye through this corner of the picture; viewMatrix only turns, so its transpose turns back.
        vec2 way = (position.xy + vec2(projectionMatrix[2][0], projectionMatrix[2][1])) / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
        vDir = transpose(mat3(viewMatrix)) * vec3(way, -1.0);
        gl_Position = vec4(position.xy, 1.0, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 zenith, horizon, glow, sunDir, moonDir;
      uniform float glowI, night, rain, time;
      varying vec3 vDir;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float s = 0.0, a = 0.5;
        for (int i = 0; i < 3; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
        return s;
      }
      ${PHOTO_GLSL}
      ${LOOK_DOWN}
      void main() {
        vec3 d = normalize(vDir);
        float y = max(d.y, 0.0);
        float toSun = max(0.0, dot(normalize(d.xz + 1e-5), normalize(sunDir.xz)));
        float band = glowI * 0.85 * toSun * toSun * toSun;
        vec3 low = mix(horizon, glow, band);
        // Haze near the horizon, deep blue above; the warm band hugs the horizon.
        vec3 col = mix(low, zenith, 1.0 - exp(-y * mix(3.6, 2.4, band)));

        float seen;
        col = photoSky(col, d, seen);
        float clear = 1.0 - rain;
        float c = max(0.0, dot(d, sunDir));
        float above = smoothstep(-0.03, 0.01, d.y);
        col += glow * clear * glowI * (0.16 * (1.0 - 0.6 * seen) * pow(c, 20.0) + 0.30 * pow(c, 400.0)) * above;
        col = mix(col, vec3(1.0, 0.97, 0.88), clear * above * smoothstep(0.99985, 0.99993, c) * (1.0 - photoMix.x - photoMix.y));

        if (d.y > 0.015 && seen < 1.0) {
          if (night > 0.3 && rain < 0.5) {
            vec2 sp = d.xz / (1.0 + d.y) * 170.0;
            vec2 cell = floor(sp);
            float h = hash(cell);
            float star = step(0.985, h) * smoothstep(0.22, 0.0, length(fract(sp) - 0.5)) * pow(fract(h * 731.0), 2.0) * 0.6 * (1.0 - seen); // city light drowns most of them
            col += star * smoothstep(0.3, 1.0, night) * smoothstep(0.05, 0.35, d.y);
            float m = dot(d, moonDir);
            col += night * (vec3(0.85, 0.88, 0.92) * smoothstep(0.99990, 0.99994, m) + vec3(0.13, 0.12, 0.12) * pow(max(m, 0.0), 300.0));
          }
          // Thin, wind-stretched cirrus; a closed grey deck when it rains.
          vec2 p = d.xz / (d.y + 0.12);
          float n = fbm(vec2(p.x * 0.9 + p.y * 0.5, p.y * 2.2 - p.x * 0.6) + time * 0.006);
          float cover = mix(smoothstep(0.46, 0.80, n) * 0.62, 0.55 * smoothstep(0.25, 0.75, n), rain);
          cover *= smoothstep(0.015, 0.22, d.y) * (1.0 - seen);
          vec3 lit = mix(mix(horizon, vec3(1.0), 0.45 * (1.0 - night)), glow, glowI * (0.35 + 0.5 * toSun) * (1.0 - night * 0.6));
          col = mix(col, mix(lit, horizon * 0.80, rain), cover);
        }
        col *= lookDown(-d.y, smoothstep(80.0, 380.0, cameraPosition.y) * (1.0 - rain)); // as the haze over the land
        col += (hash(gl_FragCoord.xy) - 0.5) / 255.0; // hide banding
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const screen = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const dome = new THREE.Mesh(screen, mat);
  dome.name = 'sky';
  dome.frustumCulled = false;
  dome.renderOrder = 1000;
  dome.raycast = () => {};
  return dome;
}
