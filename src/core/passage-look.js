// What the inside of a gateway looks like: materials for src/features/passages.js, which explains aAt and aRun.
// Old houses get plaster over a dado of dressed stone, with plaster ribs between the lamps; later ones get tiles or
// concrete panels under a panelled ceiling. Everything is drawn from the position along the way; once the photos of
// materials.js are there they take over the grain of plaster, stone and concrete, and the joints between the stones.

const VERTEX = /* glsl */`
  attribute vec2 aAt; attribute vec4 aRun; varying vec2 vAt; flat varying vec4 vRun;`;

const COMMON = /* glsl */`
  varying vec2 vAt; flat varying vec4 vRun; uniform float uNight;
  bool has(float bit) { return mod(floor(vRun.w / bit), 2.0) > 0.5; }
  /** 0..1: how much of the open sky's light gets this far in from the ends. */
  float daylight(vec3 run) {
    float reach = 0.8 * (run.z + 0.5 * run.y);
    vec2 d = max(vec2(vAt.x, run.x - vAt.x), 0.0) / reach;
    vec2 e = 1.0 / (1.0 + d * d);
    return min(1.0, 0.05 + (has(8.0) ? e.x : 0.0) + (has(16.0) ? e.y : 0.0));
  }
  /** Light from the lamps under the ceiling on a point (along, across, above the floor) that faces n. */
  float lamplight(vec3 run, vec3 p, vec3 n) {
    float count = max(1.0, floor(run.x / 7.0 + 0.5)), gap = run.x / count, first = floor(p.x / gap - 0.5), sum = 0.0;
    for (int i = 0; i < 2; i++) {
      float k = first + float(i);
      if (k < 0.0 || k > count - 0.5) continue;
      vec3 to = vec3((k + 0.5) * gap, 0.0, run.y - 0.2) - p;
      float d2 = dot(to, to);
      sum += (max(0.0, dot(to, n)) / sqrt(d2) + 0.12) / (d2 + 0.5);
    }
    return sum;
  }
  /** Lamps burn at night, and all day where little daylight gets in. */
  float burning(float len) { return max(uNight, 0.45 * smoothstep(14.0, 30.0, len)); }
  const vec3 LAMP = vec3(1.0, 0.68, 0.36);`;

const FRAGMENT = /* glsl */`
  float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 17.17); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
  }
  /** Share of the pixel covered by a band w wide around at. */
  float band(float x, float at, float w, float px) { return clamp((w * 0.5 - abs(x - at)) / px + 0.5, 0.0, 1.0) * min(1.0, w / px); }
  /** The same for bands that repeat every p. */
  float joint(float x, float p, float w, float px) { return band(abs(fract(x / p + 0.5) - 0.5) * p, 0.0, w, px); }

  int photoOf = -1; // which of PHOTOS lies here; surface() decides

  /** Colour of the surface; a = how far it stands out, in m. */
  vec4 surface(vec3 run, bool side, bool modern, float seed) {
    float u = vAt.x, v = vAt.y, relief = 0.0, drawn = 1.0 - photoOn;
    vec2 px = max(fwidth(vAt), 1e-4);
    vec2 cell = vec2(u, v) + (side ? vec2(has(64.0) ? 370.0 : 0.0, 0.0) : vec2(0.0, 40.0)); // every side its own stains
    float blur = noise(cell * 0.9 + seed * 50.0), grain = drawn > 0.0 ? noise(cell * 7.0) : 0.5;
    float spots = side && v < 0.85 ? noise(cell * vec2(2.3, 0.7) + 9.0) : 0.0; // only the splashes near the ground need it
    float count = max(1.0, floor(run.x / 7.0 + 0.5)), gap = run.x / count;
    vec3 c;
    if (modern) {
      bool tiles = seed < 0.5;
      if (!side) { // metal ceiling panels
        float j = max(joint(u, 1.2, 0.02, px.x), joint(v, 0.6, 0.02, px.y));
        c = vec3(0.52, 0.52, 0.50) * (0.92 + 0.12 * hash(floor(vec2(u / 1.2 + 0.5, v / 0.6 + 0.5)))) * (1.0 - 0.6 * j);
        relief = -0.01 * j;
      } else if (tiles) {
        float j = max(joint(u, 0.3, 0.008, px.x), joint(v, 0.15, 0.008, px.y));
        c = (v < 1.35 ? vec3(0.16, 0.24, 0.23) : vec3(0.58, 0.57, 0.52)) * (0.88 + 0.2 * hash(floor(vec2(u / 0.3 + 0.5, v / 0.15 + 0.5))));
        c = mix(c, vec3(0.30, 0.29, 0.27), j);
        relief = -0.004 * j;
      } else {
        float j = max(joint(u, 2.4, 0.02, px.x), band(v, 2.6, 0.02, px.y));
        vec2 hole = abs(fract(vec2(u / 1.2 + 0.25, v / 1.3 + 0.5)) - 0.5) * vec2(1.2, 1.3); // tie holes of the formwork
        float dots = 1.0 - smoothstep(0.02, 0.03 + px.x, length(hole));
        photoOf = 2;
        c = vec3(0.40, 0.39, 0.37) * (0.82 + 0.3 * blur) * (0.9 + 0.12 * hash(vec2(floor(u / 2.4 + 0.5), step(2.6, v)))) * (1.0 - 0.6 * max(j, dots));
        relief = -0.012 * max(j, dots);
      }
    } else {
      vec3 plaster = seed < 0.3 ? vec3(0.62, 0.50, 0.30) : seed < 0.55 ? vec3(0.60, 0.55, 0.45) : seed < 0.8 ? vec3(0.50, 0.50, 0.42) : vec3(0.60, 0.43, 0.32);
      // Plaster ribs across, halfway between two lamps.
      float ribs = abs(fract(u / gap + 0.5) - 0.5) * gap;
      float rib = count > 1.5 && u > gap * 0.5 && u < run.x - gap * 0.5 ? band(ribs, 0.0, 0.5, px.x) : 0.0;
      float shadow = count > 1.5 && u > gap * 0.5 && u < run.x - gap * 0.5 ? band(ribs, 0.27, 0.05, px.x) : 0.0;
      c = side ? plaster : vec3(0.62, 0.59, 0.52);
      c = mix(c, vec3(0.64, 0.60, 0.51), rib) * (1.0 - 0.35 * shadow);
      relief = 0.06 * rib;
      photoOf = 0;
      // Rubbed plaster with a few repairs in a fresher tone, and damp that has run down from the ceiling.
      c *= 0.86 + 0.2 * blur + 0.08 * mix(0.5, grain, drawn);
      if (!side || v > 1.2) {
        float mended = noise(cell * vec2(0.55, 0.75) + seed * 90.0) + 0.05 * grain;
        c *= 1.0 + 0.09 * smoothstep(0.70, 0.72 + px.x, mended);
      }
      if (side && v > 0.35 * run.y) { // no damp lower down
        float run1 = noise(vec2(cell.x * 3.1, seed * 40.0)) * noise(vec2(cell.x * 0.7, seed * 70.0));
        c *= 1.0 - 0.42 * smoothstep(0.30, 0.65, run1) * smoothstep(0.35 + 0.9 * run1, 1.0, v / run.y);
      }
      if (side) {
        if (v < 1.2) { // dressed stone, each block its own shade
          float row = floor(v / 0.4), at = u + mod(row, 2.0) * 0.45;
          float j = drawn * max(joint(at, 0.9, 0.014, px.x), joint(v, 0.4, 0.014, px.y));
          photoOf = 1; // has joints of its own
          float speck = drawn > 0.0 ? noise(cell * 45.0) : 0.5;
          c = mix(vec3(0.27, 0.26, 0.25), vec3(0.35, 0.29, 0.25), step(0.5, fract(seed * 7.0))) * (0.8 + 0.35 * mix(0.5, hash(vec2(floor(at / 0.9 + 0.5) + (has(64.0) ? 57.0 : 0.0), row + floor(seed * 99.0))), drawn));
          c *= mix(1.0, 0.78 + 0.44 * speck, drawn * clamp(1.0 - px.x * 30.0, 0.0, 1.0)) * (0.9 + 0.2 * blur);
          c *= 1.0 - 0.62 * j + 0.25 * drawn * joint(v + 0.02, 0.4, 0.012, px.y);
          relief = 0.05 - 0.02 * j;
        }
        float lip = band(v, 1.25, 0.1, px.y); // the moulding on top of it
        c = mix(c, vec3(0.42, 0.40, 0.36), lip) * (1.0 - 0.4 * band(v, 1.185, 0.03, px.y));
        relief = mix(relief, 0.08, lip);
        if (lip > 0.5) photoOf = 0;
        float top = run.y - v;
        c *= 1.0 - 0.35 * band(top, 0.24, 0.03, px.y) + 0.12 * band(top, 0.12, 0.2, px.y); // cornice
        // The door to the stairs, by every other lamp and on one side only.
        float k = floor(u / gap), x = u - (k + 0.5) * gap;
        if (run.x > 6.0 && run.y > 2.6 && has(64.0) == (seed > 0.5) && mod(k, 2.0) < 0.5 && v < 2.3 && abs(x) < 0.64) {
          float leaf = step(abs(x), 0.5) * step(v, 2.12);
          vec3 paint = seed < 0.35 ? vec3(0.055, 0.10, 0.075) : seed < 0.7 ? vec3(0.17, 0.085, 0.04) : vec3(0.05, 0.07, 0.10);
          vec2 q = vec2(abs(x), v < 0.95 ? abs(v - 0.52) - 0.05 : abs(v - 1.52) - 0.17);
          float panel = max(band(q.x, 0.34, 0.03, px.x) * step(q.y, 0.31), band(q.y, 0.30, 0.03, px.y) * step(q.x, 0.35));
          bool pane = v > 1.05 && q.x < 0.32 && q.y < 0.28;
          c = leaf > 0.5 ? (pane ? vec3(0.03, 0.035, 0.04) : paint * (0.85 + 0.3 * grain) * (1.0 - 0.55 * panel)) : vec3(0.42, 0.40, 0.36) * (0.9 + 0.2 * blur);
          c *= 1.0 - 0.6 * max(band(abs(x), 0.5, 0.03, px.x) * step(v, 2.12), band(v, 2.12, 0.03, px.y) * step(abs(x), 0.5));
          c = mix(c, vec3(0.5, 0.36, 0.14), step(length(vec2(x - 0.42, v - 1.02)), 0.032)); // brass knob
          relief = leaf > 0.5 ? -0.06 : 0.04;
          photoOf = -1;
        }
      }
    }
    if (side) {
      // Splashes and road dirt near the ground, and the grey streak that handlebars and shoulders leave.
      c *= mix(vec3(0.50, 0.46, 0.41), vec3(1.0), smoothstep(-0.05, 0.35 + 0.5 * spots, v));
      c *= 1.0 - 0.10 * band(v, 1.0 + 0.3 * blur, 0.5, 0.3);
      c *= 0.62 + 0.38 * smoothstep(0.0, 0.55, run.y - v); // less light gets into the corners
      c *= 0.72 + 0.28 * smoothstep(0.0, 0.5, v);
    } else c *= 0.6 + 0.4 * smoothstep(0.0, 0.7, run.z - abs(v));
    return vec4(c, relief);
  }`;

/** What to ask ctx.materials for: surface() counts on this order. */
export const PHOTOS = ['plaster-smooth', 'granite-blocks', 'concrete'];

export function interiorMaterial(THREE, night, fine, photo) {
  const m = new THREE.MeshLambertMaterial();
  m.name = 'passage-interior';
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = night;
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERTEX}`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = aAt; vRun = aRun;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${photo.glsl}\n${COMMON}\n${FRAGMENT}`)
      .replace('#include <color_fragment>', /* glsl */`
        float kind = mod(vRun.w, 8.0), seed = floor(vRun.w / 128.0) / 256.0;
        vec3 run = vRun.xyz * 0.01;
        bool side = kind < 2.5 && kind > 1.5, lampPart = kind > 2.5;
        float day = 1.0, lit = 0.0, burn = burning(run.x), relief = 0.0;
        vec2 photoX = dFdx(vAt), photoY = dFdy(vAt);
        Photo photo = PHOTO_NONE;
        if (lampPart) diffuseColor.rgb = kind < 3.5 ? vec3(0.75, 0.72, 0.65) : vec3(0.05);
        else {
          vec4 look = surface(run, side, has(32.0), seed);
          diffuseColor.rgb = look.rgb; relief = look.a;
          day = daylight(run);
          if (photoOn > 0.0 && photoOf >= 0${fine ? '' : ' && side'}) { // the ceiling is too dark to be worth it in Standard
            photo = ${fine ? 'photoPick' : 'photoFixed'}(photoOf, vAt + (side && has(64.0) ? vec2(37.3, 0.0) : vec2(0.0)), photoX, photoY);
            diffuseColor.rgb *= mix(vec3(1.0), photo.tint, photoOn);
            photo.tilt *= photoOn;
          }
          // The lamps shine along the walls, so they show every bump.
          if (burn > 0.0) lit = side ? lamplight(run, vec3(vAt.x, run.z, vAt.y), normalize(vec3(photo.tilt.x, -1.0, photo.tilt.y)))
            : lamplight(run, vec3(vAt.x, vAt.y, run.y), normalize(vec3(photo.tilt, -1.0)));
        }`)
      .replace('#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
        if (dot(photo.tilt, photo.tilt) > 1e-4) normal = photoBend(normal, -vViewPosition, photoX, photoY, photo.tilt);${!fine ? '' : /* glsl */`
        if (!lampPart) { // mortar joints, ribs and mouldings catch the light
          vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition), rx = cross(dy, normal), ry = cross(normal, dx);
          float det = dot(dx, rx);
          vec3 slope = sign(det) * (dFdx(relief) * rx + dFdy(relief) * ry);
          normal = normalize(max(abs(det), 1e-9) * normal + clamp(1.0 - length(vViewPosition) / 25.0, 0.0, 1.0) * slope);
        }`}`)
      .replace('#include <lights_fragment_end>', /* glsl */`#include <lights_fragment_end>
        reflectedLight.indirectDiffuse *= day * mix(1.0, photo.occlusion, photoOn);
        // Light that came in and went from wall to wall is warmer than the sky.
        reflectedLight.indirectDiffuse *= mix(vec3(1.12, 1.0, 0.86), vec3(1.0), day);
        if (kind > 2.5 && kind < 3.5) reflectedLight.indirectDiffuse += LAMP * burn * 2.2 + vec3(0.5, 0.42, 0.3) * burn;
        else reflectedLight.indirectDiffuse += diffuseColor.rgb * LAMP * (lit * burn * 2.6);`);
  };
  m.customProgramCacheKey = () => `passage-interior ${fine}`;
  return m;
}

/** Lies over whatever street runs through: takes away the light of the sky and adds that of the lamps. */
export function floorMaterial(THREE, night) {
  return new THREE.ShaderMaterial({
    name: 'passage-floor',
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uNight: night }, fog: true,
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, toneMapped: false,
    // picture = colour + picture * alpha
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `${VERTEX}
      varying float vFar;
      void main() { vAt = aAt; vRun = aRun; vec4 mv = modelViewMatrix * vec4(position, 1.0); vFar = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${COMMON}
      varying float vFar;
      #ifdef USE_FOG
        uniform float fogNear, fogFar;
      #endif
      void main() {
        vec3 run = vRun.xyz * 0.01;
        float day = daylight(run), corner = smoothstep(0.0, 0.7, run.z - abs(vAt.y));
        float inside = smoothstep(0.0, 1.0, min(has(8.0) ? vAt.x : 1.0, has(16.0) ? run.x - vAt.x : 1.0)); // no line at the gateway
        float keep = mix(1.0, mix(0.35, 1.0, sqrt(day)) * (0.6 + 0.4 * corner), inside);
        float lit = lamplight(run, vec3(vAt, 0.0), vec3(0.0, 0.0, 1.0)) * burning(run.x) * (0.6 + 0.4 * corner);
        float clear = 1.0;
        #ifdef USE_FOG
          clear -= smoothstep(fogNear, fogFar, vFar); // or it darkens the haze itself: a dark speck kilometres away
        #endif
        gl_FragColor = vec4(LAMP * lit * 1.6 * inside * clear, mix(1.0, keep, clear));
      }`,
  });
}
