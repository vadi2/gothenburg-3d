// What streets, paths and squares are made of: worn asphalt, gravelly paths, granite setts on plazas.
//
// The meshes of roads.js and landuse.js have no texture coordinates, so the pattern is laid out in world
// metres by a small addition to their material. Overlapping pieces of street therefore match exactly.
// What follows the street (wheel tracks, gutters, patches) is in street-wear.js.
import { rng } from '../core/geo.js';
import { PER_METRE } from '../core/ribbons.js';
import { KUGGEN_PAVING } from '../core/kuggen-paving.js';
import { PIER_PAVING } from '../core/pier-paving.js';
import { STIGBERG_PAVING } from '../core/stigberg-paving.js';
import { ASPHALT_GREY, ASPHALT_TINT, asphaltAge } from '../core/asphalt-look.js';
import { ARSENAL, fromArsenal, GREY_ARCS, settStreet } from '../core/street-stone.js';

const N = 512; // px per side of the pattern
const PHOTOS = ['asphalt-worn', 'asphalt-new', 'gravel', 'setts', 'concrete-slabs', 'setts-arcs', 'granite-slabs', 'cobbles']; // core/materials.js; the pattern is there until they arrive

export default {
  name: 'street-surfaces',
  order: 36, // after terrain-drape.js, which replaces the geometry
  init(ctx) {
    const { THREE, scene } = ctx;
    const [look, slopes] = patternTextures(THREE, ctx.quality === 'cinematic' ? 16 : 2), pattern = { value: look }, bumps = { value: slopes }, noise = { value: noiseTexture(THREE) };

    const photo = ctx.materials.use(PHOTOS);
    ctx.materials.near('cobbles', (x, z) => { const [along, out] = fromArsenal(x, z); return (Math.abs(along) < 120 && Math.abs(out - 10) < 110) || Math.hypot(x + 1944, z - 935) < 100; }); // Kronhuset's yard, Stigbergstorget
    ctx.materials.near('setts-arcs', (x, z) => GREY_ARCS.some((m) => Math.hypot(x - m[0], z - m[1]) < 160) || !!ctx.nearestRoad(x, z, 100, (s) => ['haga', 'dark'].includes(settStreet(s.way))));

    // Cinematic: a low sun glints on grit and stone. In Standard only what lies on the street does (street-wear.js).
    const shiny = ctx.quality === 'cinematic';
    const surface = (name, glsl, tweak) => {
      const mesh = scene.getObjectByName(name);
      if (!mesh?.isMesh) return;
      const old = mesh.material, mat = shiny ? physical(THREE, old) : old.clone();
      mat.userData.maps = [look, slopes, noise.value];
      mat.onBeforeCompile = (sh, renderer) => {
        old.onBeforeCompile(sh, renderer); // the parks already have grass and rock from terrain.js
        Object.assign(sh.uniforms, photo.uniforms);
        sh.uniforms.pattern = pattern;
        sh.uniforms.bumps = bumps;
        sh.uniforms.noise = noise;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vStreet;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvStreet = (modelMatrix * vec4(position, 1.0)).xz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${photo.glsl}${SLAB_JOINTS}${COMMON(shiny)}`)
          .replace('#include <color_fragment>', `#include <color_fragment>\npx_ = dFdx(vStreet); py_ = dFdy(vStreet);\n{ ${glsl} }`)
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
            normal = normalize(normal - (viewMatrix * vec4(slope.x, 0.0, slope.y, 0.0)).xyz);`)
          .replace('#include <aomap_fragment>', `#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= nook;
            ${shiny ? `#ifdef SUN_DIRECTION
              { float lit = reached(SUN_DIRECTION); reflectedLight.directDiffuse *= lit; reflectedLight.directSpecular *= lit; }
            #endif` : ''}`)
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;');
      };
      mat.customProgramCacheKey = () => `street-surface-${name}-${old.customProgramCacheKey()}`;
      tweak?.(mat);
      mesh.material = mat;
    };

    surface('roads', `if (vColor.r > 0.3) diffuseColor.rgb = driveway(diffuseColor.rgb); else { diffuseColor.rgb *= ${ASPHALT_TINT} * asphalt(1.0, 1); diffuseColor.rgb += stones; }`);
    // roads.js paints plazas and pedestrian streets a little lighter than footpaths.
    surface('paths', 'if (vColor.r > 0.44) diffuseColor.rgb *= laid(diffuseColor.rgb); else diffuseColor.rgb = footpath(diffuseColor.rgb);');
    // Squares only: greyish, unlike lawns (green), playgrounds (little blue) and bunkers (brighter).
    surface('landuse', 'if (abs(vColor.r - 0.366) < 0.006 && abs(vColor.b - 0.168) < 0.006) diffuseColor.rgb = playground(); else if (abs(vColor.r - 0.95) < 0.02) diffuseColor.rgb = crushedYard(); else if (abs(vColor.r - 0.913) < 0.012) diffuseColor.rgb = clearedLand(vColor.b); else if (vColor.r > 0.84) diffuseColor.rgb = court(diffuseColor.rgb); else if (vColor.r > 0.75) diffuseColor.rgb = yard(vColor.b); else if (vColor.b > 0.25 && vColor.r < 0.65) diffuseColor.rgb *= laid(diffuseColor.rgb);');
    // Rail heads are polished by the wheels; the colours come from roads.js.
    // Near the camera street-wear.js lays tram rails with a head and a groove, bent through the curves: the plain ones of roads.js make way.
    const laid = (ctx.railsLaid = { value: 0 }); // metres around the camera; street-details.js knows
    surface('rails', `if (distance(vStreet, cameraPosition.xz) < railsLaid && all(lessThan(abs(vColor.rgb - vec3(0.2, 0.19, 0.18)), vec3(0.004)))) discard;
      rough = mix(0.95, 0.4, smoothstep(0.12, 0.35, vColor.g));`, (mat) => {
      const before = mat.onBeforeCompile;
      mat.onBeforeCompile = (sh, renderer) => { before(sh, renderer); sh.uniforms.railsLaid = laid; sh.fragmentShader = `uniform float railsLaid;\n${sh.fragmentShader}`; };
    });
  },
};

/** The same material, but physically based. */
export function physical(THREE, m) {
  const { color, map, vertexColors, side, transparent, depthWrite, polygonOffset, polygonOffsetFactor, polygonOffsetUnits } = m;
  const p = new THREE.MeshStandardMaterial({ color, map, vertexColors, side, transparent, depthWrite, polygonOffset, polygonOffsetFactor, polygonOffsetUnits, metalness: 0, roughness: 0.9 });
  p.name = m.name;
  if (Object.hasOwn(m, 'onBeforeCompile')) p.onBeforeCompile = m.onBeforeCompile;
  return p;
}

// The pattern repeats every 2.4 m, which would show. So asphalt mixes two copies at different scales and angles,
// and soft blotches, looked up at two sizes that never line up, decide which one wins and how light it is.
// `noise` holds four independent blotch patterns, so one lookup gives all that is needed at one size.
/** For the photo of concrete slabs, 35 cm: dirt in the joints and a tone for each slab. at, px, py: metres, as for the photo. */
export const SLAB_JOINTS = /* glsl */`
  float slabJoints(vec2 at, vec2 px, vec2 py) {
    vec2 q = at / 0.35, cell = floor(q), f = 0.35 * min(fract(q), 1.0 - fract(q)), wide = abs(px) + abs(py);
    float soft = 0.5 * (wide.x + wide.y), pick = fract(sin(dot(mod(cell, 289.0), vec2(12.99, 78.23))) * 437.58);
    float joint = mix(min(0.92, 0.42 + 8.0 * soft), 1.0, smoothstep(0.002, 0.008 + soft, min(f.x, f.y)));
    return joint * (0.88 + 0.24 * pick - 0.2 * step(0.95, pick));
  }`;

// Cinematic: the joints of the setts in arcs lie deeper than the stones, so they hide behind them as you ride past, and the
// stones throw shadows into them. The shade in the photo's relief tells how deep a joint is.
const DEPTH = /* glsl */`
  #define JOINTS 0.014 // metres
  struct Sunken { vec2 at, wide; float deep, down, lod; mat2 way; } sunk = Sunken(vec2(0.0), vec2(1.0), 0.0, 0.0, 0.0, mat2(1.0));
  float below(vec2 at) { return 1.0 - smoothstep(0.42, 0.7, textureLod(photoRelief, vec3(at, photoList[5].z), sunk.lod).z); } // 0 on a stone, 1 at the bottom
  // Follows the line of sight down to the stone or joint it really meets. at: metres of the photo, m: from the world to those.
  vec2 sink(vec2 at, mat2 m) {
    vec3 to = transpose(mat3(viewMatrix)) * vViewPosition; // to the camera
    float away = length(to);
    sunk.deep = JOINTS * photoOn * photoReady(5) * (1.0 - smoothstep(10.0, 18.0, away));
    if (sunk.deep <= 0.0) return at;
    sunk.wide = photoList[5].xy; sunk.way = m;
    vec2 px = max(abs(px_), abs(py_)) * sunk.wide, on = at * sunk.wide, over = m * to.xz / max(to.y, 0.2 * away) * sunk.deep * sunk.wide;
    sunk.lod = max(0.0, log2(max(px.x, px.y) * float(textureSize(photoRelief, 0).x)));
    float gap = 0.0;
    for (float k = 0.0; k <= 12.0; k++) {
      float next = below(on - over * k / 12.0) - k / 12.0;
      if (next <= 0.0) { sunk.down = k == 0.0 ? 0.0 : (k - 1.0 + gap / max(gap - next, 1e-4)) / 12.0; break; }
      gap = next; sunk.down = k / 12.0;
    }
    sunk.at = on - over * sunk.down;
    return sunk.at / sunk.wide;
  }
  // How much of the light from there (view space) gets past the stones around.
  float reached(vec3 light) {
    if (sunk.deep <= 0.0 || sunk.down < 0.05) return 1.0;
    vec3 to = transpose(mat3(viewMatrix)) * light;
    vec2 over = sunk.way * to.xz / max(to.y, 0.15) * sunk.deep * sunk.wide * sunk.down;
    float shade = 0.0;
    for (float k = 1.0; k <= 5.0; k++) shade = max(shade, sunk.down * (1.0 - k / 5.5) - below(sunk.at + over * k / 5.5));
    return 1.0 - smoothstep(0.03, 0.25, shade);
  }`;

const COMMON = (deep) => /* glsl */`
  // How bright the drawn stones are on average: the photos take over at the same.
  #define ASPHALT 1.0
  #define SETTS 0.94
  #define SLABS 0.87
  varying vec2 vStreet; uniform sampler2D pattern, bumps, noise;
  vec2 slope = vec2(0.0);
  float rough = 0.95; // used in Cinematic only
  float nook = 1.0;   // how much of the sky reaches into the joints
  vec2 px_, py_;      // how vStreet changes per pixel
  ${deep ? DEPTH : ''}
  // Photo number i of PHOTOS, laid along dir (unit vector): the slope and so on are set, the tint comes back.
  vec3 lay(int i, vec2 at, vec2 dir) {
    mat2 m = mat2(-dir.y, dir.x, dir.x, dir.y); // its own opposite
    ${deep ? 'if (i == 5 && photoOn > 0.0) at = sink(at, m);' : ''}
    Photo p = photoPick(i, at, m * px_, m * py_);
    float on = photoOn * photoReady(i);
    slope = mix(slope, -(m * p.tilt), on); rough = mix(rough, p.roughness, on); nook = mix(1.0, p.occlusion, on);
    return p.tint${deep ? ' * (1.0 - 0.6 * sunk.down)' : ''}; // dirt down in the joints
  }
  ${deep ? '' : /* glsl */`
  // Standard reads a photo at one sharpness (core/materials.js), so at a low angle too much of the grain is left, drawn out sideways: from the saddle
  // the asphalt looked like felt. How much of it would be left if all the ground in a pixel counted.
  float calm() {
    float a = log2(max(dot(px_, px_), 1e-12)), b = log2(max(dot(py_, py_), 1e-12)), most = 0.5 * max(a, b);
    return exp2(-clamp(min(0.25 * abs(a - b), most + 8.3), 0.0, 1.5)); // 8.3: from pixels as large as those of the photo, 3 mm
  }`}
  #define FIRM 0.65 // of the grain: every stone in the photo has a dark and a bright rim, as sharpened pictures have
  vec3 stones = vec3(0.0); // pale stones that show in worn asphalt, to be added by those who want them
  vec3 asphalt(float cracked, int made) {
    vec4 far = textureLod(noise, vStreet * 0.0016, 0.0), close = textureLod(noise, vStreet * 0.0081, 0.0);
    vec2 one = vStreet * 0.4167, two = mat2(0.8, 0.6, -0.6, 0.8) * vStreet * 0.25 + 0.2 * close.zw;
    // Fine cracks where the asphalt is oldest, which is also where it has gone pale.
    float cracks = cracked * smoothstep(0.5, 0.75, far.x * 0.6 + close.x * 0.4) * smoothstep(0.35, 0.65, close.y);
    vec2 wide = abs(px_) + abs(py_);
    vec4 b = photoOn < 1.0 || cracks > 0.0 ? textureLod(pattern, two, 7.0 + log2(max(wide.x, wide.y))) : vec4(0.0);
    vec3 tone = vec3(1.0);
    if (photoOn < 1.0) {
      vec4 a = texture2D(pattern, one);
      slope = texture2D(bumps, one).rg * 0.5 - 0.25;
      rough = 0.92 - 0.3 * a.r;
      // Blotches of a hand's width, which keep the ground alive between the grit at your feet and the large ones further off.
      float mottle = mix(1.0, 0.9 + 0.2 * texture2D(noise, two * 0.7).y, 1.0 - smoothstep(0.03, 0.12, fwidth(one.x) + fwidth(one.y)));
      stones = vec3(0.2, 0.185, 0.165) * smoothstep(0.66, 0.78, a.r) * (0.3 + 0.7 * far.x) * (1.0 - photoOn);
      tone *= (0.45 + 1.1 * mix(a.r, b.r, smoothstep(0.3, 0.7, close.x))) * mottle;
    }
    if (photoOn > 0.0) {
      vec3 grain = lay(made, vStreet, vec2(0.0, 1.0));
      float firm = made < 2 ? FIRM${deep ? '' : ' * calm()'} : 1.0; // 2: gravel
      slope *= mix(1.0, firm, photoOn);
      tone = mix(tone, ASPHALT * mix(vec3(1.0), grain, firm), photoOn);
    }
    cracks *= b.a;
    if (cracks > 0.0) cracks *= smoothstep(0.42, 0.62, textureLod(noise, vStreet * 0.047, 0.0).z); // open ends, not a net
    return tone * (cracked > 0.0 ? ${asphaltAge('far.x', 'close.x')} : 0.6 + 0.42 * far.x + 0.38 * close.x) * (1.0 - 0.5 * cracks);
  }
  // Setts of their own colour in some places (STONE_RED in core/street-stone.js); all others as roads.js painted them.
  // Paving on a square or a street: which of the two and its direction are packed into the blue of the colour (see
  // squareBlue in geo.js), which gets its own value back here. Rows of slabs divide it, on squares both ways.
  // Kungsgatan: rows of large granite slabs across the street, 75 cm wide and 1.2 m long. x across the street, y along it, m. Other sizes elsewhere.
  vec3 slabRows(inout vec3 colour, vec2 at, vec2 dir, float worn, vec2 size) {
    float row = floor(at.y / size.y); at.x += size.x * fract(row * 0.618);
    vec2 cell = vec2(floor(at.x / size.x), row), fit = 0.6 / size, wide = abs(px_) + abs(py_);
    float pick = fract(sin(dot(mod(cell, 289.0), vec2(12.99, 78.23))) * 437.58), soft = 0.5 * (wide.x + wide.y);
    vec2 f = min(fract(at / size), 1.0 - fract(at / size)) * size;
    float joint = mix(min(0.9, 0.4 + 8.0 * soft), 1.0, smoothstep(0.003, 0.01 + soft, min(f.x, f.y)));
    colour = vec3(0.385, 0.36, 0.32) * mix(vec3(1.0), pick < 0.3 ? vec3(1.05, 0.98, 0.93) : vec3(0.97, 1.0, 1.03), 0.8);
    vec3 tone = vec3(joint * (0.8 + 0.3 * texture2D(pattern, at * 0.71).r));
    slope = vec2(0.0); rough = 0.75;
    float on = photoOn * photoReady(6);
    if (on > 0.0) { // one slab of the picture is 60 cm square; each row takes them from another column
      mat2 m = mat2(-dir.y, dir.x, dir.x, dir.y);
      Photo p = photoPick(6, at * fit + vec2(0.6 * floor(3.0 * fract(row * 0.377)), 0.0), m * px_ * fit, m * py_ * fit);
      tone = mix(tone, p.tint, on); slope = -(m * p.tilt) * on; rough = mix(rough, p.roughness, on); nook = mix(1.0, p.occlusion, on);
    }
    return tone * (0.86 + 0.28 * pick) * worn;
  }
  // Götaplatsen: a field of dark, rough slabs round the fountain, of uneven length and never one tone. x across the axis, y along it, m.
  vec3 darkField(inout vec3 colour, vec2 at, vec2 dir) {
    at.x *= 0.78 + 0.62 * fract(floor(at.y / 2.25) * 0.618);
    vec3 tone = slabRows(colour, at, dir, 1.0, vec2(1.2, 0.75));
    vec4 far = textureLod(noise, vStreet * 0.012, 0.0), close = textureLod(noise, vStreet * 0.075, 0.0);
    colour = mix(vec3(0.2, 0.189, 0.176), vec3(0.168, 0.165, 0.163), far.y);
    return tone * (0.62 + 0.42 * far.x + 0.34 * close.x);
  }
  // Setts or round cobbles laid along dir; drawn: where the drawn stones are, until the photos are there.
  vec3 settsOrCobbles(bool cobbled, vec2 at, vec2 dir, vec2 drawn) {
    slope = (texture2D(bumps, drawn * 0.4167).ba - 0.5) * 0.8;
    float stone = texture2D(pattern, drawn * 0.4167).b;
    rough = 0.95 - 0.5 * stone;
    vec3 tone = vec3(0.4 + 0.85 * stone);
    int laying = cobbled ? 7 : 3; float on = photoOn * photoReady(laying);
    return on > 0.0 ? mix(tone, SETTS * lay(laying, at, dir), on) : tone;
  }
  // Kronhuset's yard: fields of worn grey setts with lines of cobbles between them, and cobbles along the arsenal, left open at its door.
  vec3 arsenalYard(inout vec3 colour, vec4 blotch) {
    const vec2 dir = vec2(${ARSENAL.ux}, ${ARSENAL.uz}); // along the house
    vec2 to = vStreet - vec2(${ARSENAL.x.toFixed(1)}, ${ARSENAL.z.toFixed(1)}), at = vec2(dot(to, dir), dot(to, vec2(-dir.y, dir.x)) - ${ARSENAL.half.toFixed(2)});
    vec4 mixed = texture2D(noise, vStreet * 0.45);
    float strip = min(min(4.0 - at.y, 24.0 - abs(at.x)), abs(at.x) - 1.7);
    float line = 0.2 - min(abs(fract(at.x / 4.7 + 0.5) - 0.5) * 4.7, abs(at.y - 12.6));
    bool cobbled = max(strip, line) + 0.3 * (texture2D(noise, vStreet * 0.13).x - 0.5) > 0.0;
    colour = cobbled ? mix(vec3(0.195, 0.18, 0.167), vec3(0.235, 0.18, 0.152), mixed.x) : mix(vec3(0.235, 0.226, 0.218), vec3(0.275, 0.235, 0.213), smoothstep(0.3, 0.7, mixed.x));
    return settsOrCobbles(cobbled, vec2(at.y, at.x), dir, vStreet) * (0.66 + 0.35 * blotch.x + 0.35 * blotch.y);
  }
  ${PIER_PAVING}
  ${KUGGEN_PAVING}
  ${STIGBERG_PAVING}
  // A street with a kerb: large worn setts in rows from side to side.
  vec3 carriageway(inout vec3 colour, vec2 at, vec2 dir, vec4 blotch) { // at: across the street and along it, m
    vec4 mixed = texture2D(noise, at * 0.45);
    colour = mix(vec3(0.2, 0.193, 0.186), vec3(0.268, 0.236, 0.21), smoothstep(0.25, 0.7, mixed.x));
    at.y += 0.05 * sin(at.x * 0.7 + 2.0 * sin(at.y * 0.1)) + 0.03 * sin(at.x * 1.3 + at.y * 0.17); // laid by hand
    return settsOrCobbles(false, at * 0.75, dir, at * 0.75) * (0.66 + 0.35 * blotch.x + 0.35 * blotch.y);
  }
  float away(vec2 a, vec2 b) { vec2 to = vStreet - a, way = b - a; return length(to - way * clamp(dot(to, way) / dot(way, way), 0.0, 1.0)); }
  // Liseberg, by the aerial photo of 2025: a greyish pink walk from the gate, a clearly pink terrace by the pool with the lane south of it, elsewhere beige grey.
  vec3 lisebergStone() {
    float walk = min(away(vec2(1449.0, 1132.0), vec2(1498.0, 1250.0)), min(away(vec2(1498.0, 1250.0), vec2(1534.0, 1332.0)), away(vec2(1534.0, 1332.0), vec2(1575.0, 1412.0))));
    float terrace = min(away(vec2(1512.0, 1217.0), vec2(1592.0, 1184.0)), away(vec2(1516.0, 1258.0), vec2(1600.0, 1226.0)) + 2.0);
    vec3 stone = mix(vec3(0.33, 0.268, 0.252), vec3(0.33, 0.313, 0.287), smoothstep(12.0, 13.0, walk));
    return mix(vec3(0.41, 0.285, 0.24), stone, smoothstep(12.0, 13.0, terrace));
  }
  // Concrete pavers of 21 x 14 cm, every second row half a stone further. at: across the street and along it, m
  vec3 pavers(inout vec3 colour, vec2 at, vec2 dir, float trodden) {
    colour = colour.r < 0.5095 ? vec3(0.262, 0.248, 0.238) : colour.r < 0.5125 ? vec3(0.262, 0.187, 0.158) : colour.r < 0.5155 ? vec3(0.375, 0.318, 0.245) : lisebergStone();
    const vec2 size = vec2(0.21, 0.14);
    at.x += 0.105 * mod(floor(at.y / size.y), 2.0);
    vec2 cell = floor(at / size), in_ = (at / size - cell) * size, wide = abs(px_) + abs(py_), f = min(in_, size - in_);
    float soft = 0.5 * (wide.x + wide.y), near = 1.0 - smoothstep(0.04, 0.2, soft), pick = pierDice(cell);
    // The wider a pixel, the wider and the fainter a joint, so that all of the ground stays as dark as it is up close.
    float joint = 1.0 - mix(0.035, 0.4 * 0.005 / (0.005 + 0.6 * soft) * (1.0 - smoothstep(0.002, 0.008 + soft, min(f.x, f.y))), near);
    vec4 dirt = textureLod(noise, vStreet * 0.037, 0.0), lots = textureLod(noise, vStreet * 0.11, 0.0); // trodden and driven on, and not all from one lot
    vec3 tone = vec3(0.9 + 0.2 * texture2D(pattern, at * 1.3).r);
    slope = vec2(0.0); rough = 0.85;
    float on = photoOn * photoReady(1);
    if (on > 0.0) { // the grain of fine asphalt, for that of concrete
      vec3 grain = ASPHALT * lay(1, at, dir);
      tone = mix(tone, mix(vec3(1.0), grain, 0.45), on); slope *= 0.5; rough = mix(rough, 0.85, 0.5);
    }
    return tone * joint * mix(1.0, 0.84 + 0.32 * pick, near) * (0.76 + 0.3 * dirt.x + 0.18 * lots.y) * (0.6 + 0.4 * trodden);
  }
  vec3 laid(inout vec3 colour) {
    vec2 field = vec2(dot(vStreet - vec2(805.49, 1173.34), vec2(-0.7913, 0.6114)), dot(vStreet - vec2(805.49, 1173.34), vec2(-0.6114, -0.7913)));
    if (abs(field.x) < 13.5 && abs(field.y - 67.0) < 18.5) return darkField(colour, field, vec2(-0.6114, -0.7913));
    float blue = colour.b;
    bool square = blue < 0.405;
    float t = floor((blue - (square ? 0.3 : 0.41)) * 3600.0 + 0.5) / 360.0 * (square ? 1.5708 : 3.14159);
    colour.b = 0.8 * colour.g;
    vec2 dir = vec2(cos(t), sin(t)), at = vec2(dot(vStreet, vec2(-dir.y, dir.x)), dot(vStreet, dir)) * 0.4167;
    vec4 blotch = textureLod(noise, at * 0.025, 0.0);
    if (colour.r > 0.643) return arsenalYard(colour, blotch);
    if (colour.r > 0.631) return pierSlabs(colour, blotch);
    if (colour.r > 0.622) return stigbergSetts(colour, blotch);
    if (colour.r > 0.614) return kuggenSlabs(colour, blotch);
    float trodden = 0.7 + 0.3 * blotch.x + 0.3 * blotch.y;
    if (colour.r > 0.605) return slabRows(colour, at * 2.4, dir, trodden, vec2(1.2, 0.75));
    if (colour.r > 0.59) { // in front of Scandinavium: long narrow grey ones
      vec3 tone = slabRows(colour, at * 2.4, dir, trodden, vec2(1.05, 0.3));
      colour = vec3(0.34, 0.333, 0.325);
      return tone;
    }
    if (colour.r > 0.4975 && colour.r < 0.505) return carriageway(colour, at * 2.4, dir, blotch);
    if (colour.r > 0.505 && colour.r < 0.5185) return pavers(colour, at * 2.4, dir, trodden);
    bool dark = false, broken = colour.r > 0.575, quay = colour.r > 0.565 && !broken; vec3 slabs = colour; // broken: Gustaf Adolfs torg; quay: Packhuskajen
    float size = quay ? 0.55 : 1.0; // its stones are nearly twice as large
    if (colour.r > 0.505) {
      vec4 mixed = texture2D(noise, at * 1.1); // stones from different quarries, side by side
      dark = colour.r < 0.565;
      colour = colour.r < 0.535 ? mix(vec3(0.18, 0.175, 0.17), vec3(0.25, 0.23, 0.21), mixed.x)
        : dark ? mix(vec3(0.25, 0.235, 0.215), vec3(0.33, 0.28, 0.23), mixed.x) : mix(vec3(0.25, 0.235, 0.22), vec3(0.275, 0.195, 0.16), smoothstep(0.25, 0.65, mixed.x));
      if (quay) colour = mix(vec3(0.232, 0.19, 0.162), vec3(0.2, 0.182, 0.168), smoothstep(0.3, 0.7, texture2D(noise, at * 0.6).x));
      // Here and there a rusty stone or one that is nearly black.
      colour *= mix(vec3(1.0), mix(vec3(1.0), vec3(1.1, 0.96, 0.88), smoothstep(0.62, 0.7, mixed.y)) * (1.0 - 0.24 * smoothstep(0.66, 0.78, mixed.z)), 1.0 - smoothstep(0.02, 0.08, fwidth(vStreet.x) + fwidth(vStreet.y)));
      slabs = vec3(0.36, 0.35, 0.335);
    } else { // all other squares: grey granite with some pink, in the sun #aaa095 (docs/reference/browser-finds.md), hardly paler than old asphalt
      colour = mix(vec3(0.216, 0.202, 0.186), vec3(0.28, 0.246, 0.217), texture2D(noise, at * 1.1).x);
      slabs = vec3(0.34, 0.33, 0.315);
    }
    // Rows laid by hand wander: up to 9 cm to either side within some metres. The slabs between them lie straight.
    vec2 rows = dark ? at : at + vec2(0.0, 0.024 * sin(at.x * 1.7 + 2.0 * sin(at.y * 0.23)) + 0.013 * sin(at.x * 3.1 + at.y * 0.4));
    slope = (texture2D(bumps, rows * size).ba - 0.5) * 0.8;
    int laying = dark ? 5 : 3; float on = photoOn * photoReady(laying);
    float stone = on < 1.0 ? texture2D(pattern, rows * size).b : 1.0;
    rough = 0.95 - 0.5 * stone; // worn smooth on top, dirt in the joints
    vec3 tone = vec3(0.4 + 0.85 * stone);
    if (on > 0.0) tone = mix(tone, SETTS * lay(laying, rows * 2.4 * size, dir), on);
    vec2 pier = vStreet - vec2(-520.5, -6.4); pier = vec2(dot(pier, vec2(0.5305, -0.8477)), dot(pier, vec2(0.8477, 0.5305))); // src/landmarks/flood-wall.js
    if (quay && pier.x > 7.5 && pier.x < 252.0 && pier.y > 2.7 && pier.y < 5.3) { // Packhuskajen: large slabs of granite along the wall
      vec3 face = slabRows(colour, pier + vec2(0.0, 0.1), vec2(0.8477, 0.5305), trodden, vec2(1.4, 0.7));
      colour *= vec3(0.98, 0.99, 1.02);
      return face;
    }
    if (quay) { // one field without bands; moss in the joints, thick where few people walk
      colour = mix(colour, vec3(0.17, 0.185, 0.075), smoothstep(0.85, 0.45, tone.g) * smoothstep(0.35, 0.65, textureLod(noise, vStreet * 0.031, 0.0).y));
      return tone * (0.66 + 0.35 * blotch.x + 0.35 * blotch.y);
    }
    // Every 7.2 m a row of slabs, 60 cm wide and 1.2 m long. They cut the wandering rows as they come.
    vec2 m = abs(fract(at / 3.0) - 0.5) * 7.2, px = fwidth(vStreet);
    float soft = 0.5 * (px.x + px.y) + 0.004, across = square ? min(m.x, m.y) : m.y, along = (square && m.x < m.y ? at.y : at.x) * 2.0;
    float wide = 0.3;
    if (broken) { // narrower bands with gaps, so that they make open rectangles and corners instead of a grid
      wide = 0.2;
      vec2 band = floor(at / 3.0), piece = floor(at / 3.0 + 0.5);
      if (fract(sin(dot(vec2(band.x, piece.y), vec2(12.99, 78.23))) * 437.58) < 0.42) m.x = 9.0;
      if (fract(sin(dot(vec2(piece.x, band.y), vec2(39.35, 11.13))) * 437.58) < 0.42) m.y = 9.0;
      across = min(m.x, m.y); along = (m.x < m.y ? at.y : at.x) * 2.0;
    }
    float slab = 1.0 - smoothstep(wide - soft, wide + soft, across);
    if (slab > 0.0 && !dark) { // streets of setts have none
      colour = mix(colour, slabs, slab);
      float joint = min(0.6 * (1.0 - abs(2.0 * fract(along) - 1.0)), abs(across - wide));
      float face = (0.72 + 0.3 * texture2D(pattern, at * 1.7).r) * (0.9 + 0.2 * fract(floor(along) * 0.618));
      tone = mix(tone, vec3(face * mix(min(0.85, 0.4 + 6.0 * soft), 1.0, smoothstep(0.004, 0.012 + soft, joint))), slab);
      slope *= 1.0 - slab; nook = mix(nook, 1.0, slab);
      rough = mix(rough, 0.7, slab);
    }
    return tone * (0.66 + 0.35 * blotch.x + 0.35 * blotch.y);
  }
  // Footpaths and driveways: the colour holds direction, centre line, width and kind (see footpathColor in ribbons.js).
  // x = metres from the centre line, y = metres along it.
  vec2 dir_; // along the path
  void ribbon(vec3 code, out float x, out float y, out float hw, out float kind) {
    float t = floor((code.g - 0.33) / 0.03 * 4096.0 + 0.5) / 4096.0 * 3.14159265;
    vec2 dir = vec2(cos(t), sin(t));
    kind = floor((code.b - 0.2) / 0.03 + 0.01); hw = (code.b - 0.2 - 0.03 * kind) * ${(0.5 / PER_METRE).toFixed(3)};
    dir_ = dir;
    x = mod(dot(vStreet, vec2(-dir.y, dir.x)) - (code.r - 0.36) * 1600.0 + 32.0, 64.0) - 32.0; y = dot(vStreet, dir);
  }
  // Driveways and service roads have no kerb: asphalt that wears off at the sides, with two wheel tracks.
  vec3 driveway(vec3 code) {
    float x, y, hw, kind; ribbon(code, x, y, hw, kind);
    float edge = hw - abs(x); vec3 tone = asphalt(1.0, 1);
    float ragged = 0.2 * textureLod(noise, vStreet * 0.021, 0.0).y + 0.16 * texture2D(noise, vStreet * 0.13).x + 0.14 * texture2D(noise, vStreet * 0.55).y;
    vec3 c = ${ASPHALT_GREY} * tone * (1.0 - 0.14 * (1.0 - smoothstep(0.1, 0.5, abs(abs(x) - 0.75)))) + stones;
    if (kind > 0.5) return c * mix(0.68, 1.0, smoothstep(0.0, 0.3, edge + 0.25 - ragged)); // dirt where it meets a yard
    float rim = edge - ragged + 0.08;
    if (rim < 0.0) discard;
    return mix(vec3(0.17, 0.155, 0.09) * (0.45 + 0.6 * tone), c, smoothstep(0.05, 0.3, rim)); // grit and moss
  }
  // Sand and grit, trodden dark in places. Where few children run, grass comes back: what is green here, terrain.js makes a lawn.
  vec3 playground() {
    vec4 far = textureLod(noise, vStreet * 0.0081, 0.0), mid = texture2D(noise, vStreet * 0.043), fine = texture2D(noise, vStreet * 0.21);
    float green = smoothstep(0.57, 0.63, 0.5 * far.x + 0.35 * mid.y + 0.15 * fine.x);
    vec3 sand = mix(vec3(0.2, 0.16, 0.108), vec3(0.3, 0.25, 0.172), smoothstep(0.3, 0.7, 0.6 * mid.x + 0.4 * fine.y)) * (0.85 + 0.3 * far.z);
    return mix(sand, vec3(0.15, 0.22, 0.07), green);
  }
  // Gravel of a yard, raked and trodden, a little darker where it stays damp: pink-beige, or grey.
  vec3 yard(float reddish) {
    vec3 grain = asphalt(0.0, 2);
    vec4 far = textureLod(noise, vStreet * 0.013, 0.0), mid = textureLod(noise, vStreet * 0.06, 0.0);
    bool pink = reddish > 0.3;
    vec3 damp = pink ? vec3(0.4, 0.3, 0.22) : vec3(0.255, 0.235, 0.205), dry = pink ? vec3(0.56, 0.43, 0.325) : vec3(0.36, 0.335, 0.295);
    return mix(damp, dry, smoothstep(0.3, 0.65, 0.65 * far.x + 0.35 * mid.y)) * (0.42 + 0.6 * grain) * (0.92 + 0.16 * mid.z);
  }
  // A courtyard among old houses: rolled gravel of one tone, a little darker where it stays damp, or setts with grit and moss in the joints. Or asphalt.
  // The dark is wide and soft, without an edge: from the air a yard is even ground, and stains with an outline look like camouflage.
  vec3 court(vec3 code) {
    if (code.r < 0.87) return ${ASPHALT_GREY} * asphalt(1.0, 1) + stones; // as a street
    vec4 far = textureLod(noise, vStreet * 0.011, 0.0), mid = textureLod(noise, vStreet * 0.05, 0.0), fine = texture2D(noise, vStreet * 0.31);
    float damp = smoothstep(0.25, 0.85, 0.6 * far.y + 0.3 * mid.z + 0.1 * fine.y), shade = 0.92 + 0.16 * fine.x;
    vec3 grit = mix(vec3(0.296, 0.262, 0.217), vec3(0.232, 0.204, 0.168), damp) * shade;
    if (code.r < 0.96) return grit * (0.42 + 0.6 * asphalt(0.0, 2));
    float t = (code.b - 0.3) * 15.708, on = photoOn * photoReady(3);
    vec2 dir = vec2(cos(t), sin(t)), at = vec2(dot(vStreet, vec2(-dir.y, dir.x)), dot(vStreet, dir)) * 0.4167;
    vec3 tone = vec3(0.4 + 0.85 * (on < 1.0 ? texture2D(pattern, at).b : 1.0));
    if (on > 0.0) tone = mix(tone, SETTS * lay(3, at * 2.4, dir), on);
    vec3 stone = mix(vec3(0.25, 0.235, 0.215), vec3(0.285, 0.255, 0.222), texture2D(noise, at * 1.1).x) * tone * mix(1.06, 0.84, damp) * shade;
    float joint = smoothstep(0.85, 0.45, tone.g);
    return mix(stone, mix(grit * 0.6, vec3(0.13, 0.15, 0.06), smoothstep(0.35, 0.7, 0.6 * mid.x + 0.4 * far.z)), 0.45 * joint);
  }
  // Building sites and cleared land: crushed granite, reddish or grey, rolled by lorries, pale where they drive, dark where water stood, with weeds at the edges of that.
  vec3 clearedLand(float reddish) {
    vec4 far = textureLod(noise, vStreet * 0.0063, 0.0), mid = textureLod(noise, vStreet * 0.037, 0.0), fine = texture2D(noise, vStreet * 0.23);
    float wet = smoothstep(0.52, 0.76, 0.6 * far.y + 0.3 * mid.z + 0.1 * fine.y), driven = smoothstep(0.32, 0.7, 0.55 * mid.x + 0.45 * far.x);
    vec3 c = reddish > 0.3 ? mix(vec3(0.262, 0.207, 0.176), vec3(0.318, 0.258, 0.225), driven) : mix(vec3(0.215, 0.205, 0.188), vec3(0.262, 0.253, 0.236), driven);
    c *= (0.4 + 0.62 * asphalt(0.0, 2)) * (0.84 + 0.3 * fine.x) * (1.0 - 0.3 * wet);
    if (reddish < 0.15) c *= 0.72; // between railway tracks: two thirds as bright as a street in the sun, on the aerial photo
    float weeds = smoothstep(0.6, 0.7, 0.5 * far.w + 0.3 * mid.w + 0.2 * fine.z) * smoothstep(0.4, 0.6, fine.w);
    return mix(c, vec3(0.16, 0.165, 0.075) * (0.7 + 0.6 * fine.z), 0.6 * weeds * (1.0 - driven));
  }
  // Trädgårdsföreningen: fine crushed stone, pink-grey, rolled flat. walked: 1 where it is trodden pale.
  vec3 gardenStone(float walked, float shade) {
    return mix(vec3(0.345, 0.255, 0.213), vec3(0.435, 0.325, 0.277), walked) * (0.38 + 0.66 * asphalt(0.0, 2)) * (0.94 + 0.12 * shade);
  }
  // Its wide yards: paler and darker in patches some metres across.
  vec3 crushedYard() {
    vec4 far = textureLod(noise, vStreet * 0.0093, 0.0), mid = textureLod(noise, vStreet * 0.047, 0.0);
    return gardenStone(smoothstep(0.25, 0.7, 0.6 * far.x + 0.4 * mid.y), mid.z) * (0.88 + 0.2 * far.w);
  }
  vec3 footpath(vec3 code) {
    float x, y, hw, kind; ribbon(code, x, y, hw, kind);
    vec2 px = fwidth(vStreet);
    float edge = hw - abs(x), soft = 0.5 * (px.x + px.y) + 0.003;
    vec4 blotch = textureLod(noise, vStreet * 0.021, 0.0), fine = texture2D(noise, vStreet * 0.13), tufts = texture2D(noise, vStreet * 0.55);
    bool reddish = kind > 7.5; // asphalt: as kind 3, but for its colour, and without moss at the sides
    if (reddish) kind = 3.0;
    bool crushed = kind > 6.5; // beside a highway: grey granite, dark with road dirt
    if (kind < 0.5 || crushed) { // gravel, trodden pale in the middle; soil and grass creep in from the sides
      vec3 grain = asphalt(0.0, 2); float rim = edge - 0.36 * blotch.y - 0.2 * fine.x - 0.22 * tufts.y + 0.14;
      if (rim < 0.0) discard;
      vec3 c;
      if (crushed) c = mix(vec3(0.17, 0.16, 0.144), vec3(0.258, 0.249, 0.236), smoothstep(0.2, 0.7, 0.5 * blotch.z + 0.5 * tufts.z)) * (0.2 + 0.95 * grain);
      else { // a little lighter and warmer than old asphalt, greyer in one block, browner in the next: measured in docs/reference/city-parks.md
        float worn = smoothstep(0.0, 0.9, edge - 0.5 * blotch.x) * (0.72 + 0.56 * smoothstep(0.3, 0.7, 0.6 * blotch.z + 0.4 * fine.y));
        float brown = smoothstep(0.35, 0.65, textureLod(noise, vStreet * 0.00023, 0.0).y);
        c = mix(vec3(0.18, 0.163, 0.138), vec3(0.272, 0.25, 0.222), worn) * mix(vec3(0.98, 1.0, 1.04), vec3(1.03, 0.985, 0.9), brown) * (0.3 + 0.75 * grain);
      }
      return mix(vec3(0.15, 0.17, 0.065) * (0.5 + 0.6 * grain), c, smoothstep(0.0, 0.3, rim + 0.1 * tufts.x - 0.03));
    }
    if (kind > 4.5) { // Seminarieparken: pale crushed stone between flat granite edging, which is the ribbon below
      if (kind < 5.5 && edge < 0.3) {
        float cell = floor(y / 1.1), pick = fract(sin(mod(cell, 289.0) * 12.99 + step(0.0, x) * 78.23) * 437.58), gap = min(fract(y / 1.1), 1.0 - fract(y / 1.1)) * 1.1;
        float joint = mix(min(0.9, 0.4 + 8.0 * soft), 1.0, smoothstep(0.003, 0.01 + soft, gap)) * mix(0.75, 1.0, smoothstep(0.0, 0.02 + soft, edge));
        rough = 0.8;
        return vec3(0.4, 0.385, 0.36) * joint * (0.84 + 0.24 * pick) * (0.7 + 0.5 * texture2D(pattern, vStreet * 0.71).r) * (0.85 + 0.3 * fine.x);
      }
      vec3 grain = asphalt(0.0, 2);
      float walked = smoothstep(0.1, 1.0, edge - 0.6 * blotch.x + 0.5 * (fine.y - 0.5)); // paler where people walk, damp and leaf-stained at the sides
      return mix(vec3(0.29, 0.255, 0.21), vec3(0.435, 0.392, 0.332), walked) * (0.2 + 0.88 * grain) * (0.76 + 0.32 * blotch.z + 0.2 * tufts.z);
    }
    if (kind > 3.5) { // Trädgårdsföreningen: fine crushed stone, pink-grey, rolled flat; the lawn is cut sharp and stands a little higher
      float rim = edge - 0.03 * tufts.y - 0.02 * fine.x;
      if (rim < 0.0) discard;
      return gardenStone(smoothstep(0.1, 1.2, edge - 0.5 * blotch.x), blotch.z) * mix(0.84, 1.0, smoothstep(0.02, 0.16 + soft, rim)); // in the shade of the cut edge; not darker, for paths cross each other
    }
    if (kind > 2.5) { // asphalt, a little warmer than that of the streets, as 666 of them are in the aerial photo of 2025, but not beige: grass creeps over its sides, and moss and grit lie where nobody walks
      vec3 tone = asphalt(1.0, 0); float rim = edge - 0.14 * blotch.y - 0.1 * fine.x - 0.12 * tufts.y + 0.1;
      if (rim < 0.0) discard;
      vec3 c = (reddish ? vec3(0.23, 0.172, 0.152) : vec3(0.168, 0.165, 0.159)) * tone * mix(0.8, 1.06, smoothstep(0.1, 0.7, edge)) + stones;
      return reddish ? c : mix(vec3(0.15, 0.145, 0.08) * (0.45 + 0.6 * tone), c, smoothstep(0.0, 0.2, rim - 0.12 * tufts.x)); // no moss on the reddish: paving of the same colour goes on beside it
    }
    float grit = texture2D(pattern, vStreet * 0.71).r, wear = 0.72 + 0.3 * blotch.x + 0.26 * blotch.z;
    if (kind > 1.5) { // steps: treads of 32 cm, worn pale at the front, dark where one meets the next
      float s = fract(y / 0.32), w = soft / 0.32;
      float tread = mix(1.0, 0.62 + 0.38 * smoothstep(0.0, 0.3 + w, s), 1.0 / (1.0 + 3.0 * w)) + 0.2 * smoothstep(0.86 - w, 0.92, s) / (1.0 + 6.0 * w);
      if (edge < 0.16) tread = 1.12 * mix(1.0, smoothstep(0.0, 0.02, 0.16 - edge), 0.5 / (1.0 + 20.0 * soft)); // side stones
      return vec3(0.33, 0.315, 0.29) * tread * wear * (0.75 + 0.45 * grit);
    }
    if (edge < 0.22) { // two rows of setts along each side
      vec2 at = vec2(edge, y) * 0.4167;
      float stone = texture2D(pattern, at).b;
      slope = (texture2D(bumps, at).ba - 0.5) * 0.5;
      rough = 0.95 - 0.5 * stone;
      vec3 tone = vec3(0.4 + 0.85 * stone);
      if (photoOn > 0.0) tone = mix(tone, SETTS * lay(3, vec2(x, y), dir_), photoOn);
      return vec3(0.29, 0.28, 0.265) * tone * wear;
    }
    // Concrete slabs, 35 cm, every other row shifted by half.
    vec2 q = vec2(x, y) / 0.35; q.y += 0.5 * mod(floor(q.x), 2.0);
    vec2 cell = floor(q), f = 0.35 * min(fract(q), 1.0 - fract(q));
    float pick = fract(sin(dot(mod(cell, 289.0), vec2(12.99, 78.23))) * 437.58), gap = min(min(f.x, f.y), edge - 0.22);
    float face = (0.84 + 0.2 * pick - 0.22 * step(0.94, pick)) * (0.72 + 0.5 * grit) * (0.92 + 0.16 * fine.y);
    float joint = mix(min(0.88, 0.35 + 8.0 * soft), 1.0, smoothstep(0.002, 0.008 + soft, gap));
    slope = (texture2D(bumps, vStreet * 0.71).rg - 0.5) * 0.25;
    rough = 0.85;
    vec3 tone = vec3(face * joint);
    if (photoOn > 0.0) {
      mat2 m = mat2(-dir_.y, dir_.x, dir_.x, dir_.y);
      tone = mix(tone, SLABS * lay(4, vec2(x, y), dir_) * slabJoints(vec2(x, y), m * px_, m * py_), photoOn);
    }
    return vec3(0.36, 0.345, 0.315) * tone * wear;
  }`;

/**
 * Two textures of N x N px for 2.4 m. The first: red = stones in the asphalt, green = unused, blue = 10 cm
 * granite setts, alpha = cracks. The second: how the ground slopes, red/green for asphalt, blue/alpha for setts.
 */
function patternTextures(THREE, anisotropy) {
  const n = N, rows = 24, rand = rng(7);
  const d = new Uint8Array(n * n * 4), e = new Uint8Array(n * n * 4), high = new Float32Array(n * n), stone = new Float32Array(n * n);
  const tone = Array.from({ length: rows * rows }, () => 0.55 + 0.45 * rand()), shift = Array.from({ length: rows }, rand);
  // Stones: grit of two sizes, on a finer and a coarser grid.
  const speck = Float32Array.from({ length: n * n }, rand), half = n / 2;
  // Cracks: along the borders of cells around random points, as dried mud has them.
  const cr = 5, px = Array.from({ length: cr * cr }, rand), py = Array.from({ length: cr * cr }, rand);
  for (let y = 0, i = 0; y < n; y++) {
    const w = (y / n) * rows, row = Math.floor(w), ry = w - row;
    const cv = (y / n) * cr, cy = Math.floor(cv);
    for (let x = 0; x < n; x++, i++) {
      const k = 4 * i, grit = 0.55 * speck[i] + 0.45 * speck[(y >> 1) * half + (x >> 1)];
      d[k] = 255 * (0.18 + 0.64 * grit);
      high[i] = grit;
      const q = (x / n) * rows + shift[row], col = Math.floor(q), rx = q - col;
      const edge = Math.min(rx, 1 - rx, ry, 1 - ry); // 0 in the joint
      const dome = Math.min(1, Math.max(0, (edge - 0.05) / 0.2));
      stone[i] = Math.sqrt(dome) + 0.12 * speck[i];
      d[k + 2] = 255 * Math.min(1, edge < 0.07 ? 0.26 + 0.1 * speck[i] : tone[row * rows + (col % rows)] * (0.78 + 0.16 * dome + 0.12 * speck[i]));
      // Distance to the two nearest points; equal means on a border.
      const cu = (x / n) * cr, cx = Math.floor(cu);
      let near = 9, next = 9;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const c = ((cy + b + cr) % cr) * cr + ((cx + a + cr) % cr), dx = cx + a + px[c] - cu, dy = cy + b + py[c] - cv, dd = dx * dx + dy * dy;
        if (dd < near) { next = near; near = dd; } else if (dd < next) next = dd;
      }
      const gap = Math.sqrt(next) - Math.sqrt(near);
      d[k + 3] = 255 * Math.max(0, 1 - gap / (0.012 + 0.03 * speck[(y >> 3) * half + (x >> 3)]));
    }
  }
  for (let y = 0, i = 0; y < n; y++) {
    const down = ((y + 1) % n) * n;
    for (let x = 0; x < n; x++, i++) {
      const right = y * n + ((x + 1) % n), k = 4 * i, s = (v) => 127.5 + 127.5 * Math.max(-1, Math.min(1, v));
      e[k] = s((high[right] - high[i]) * 0.9); e[k + 1] = s((high[down + x] - high[i]) * 0.9);
      e[k + 2] = s((stone[right] - stone[i]) * 0.9); e[k + 3] = s((stone[down + x] - stone[i]) * 0.9);
    }
  }
  return [d, e].map((data) => repeating(THREE, data, n, anisotropy));
}

/** Four soft random patterns of 32 x 32 blotches, 4 px each so that they have round edges. */
function noiseTexture(THREE) {
  const rand = rng(3), cells = 32, k = 4, n = cells * k, data = new Uint8Array(n * n * 4);
  const soft = Float32Array.from({ length: cells * cells * 4 }, rand), ease = [0, 0.156, 0.5, 0.844];
  for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const x0 = x >> 2, y0 = y >> 2, x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells, fx = ease[x & 3], fy = ease[y & 3];
    for (let c = 0; c < 4; c++) {
      const v = (cx, cy) => soft[4 * (cy * cells + cx) + c];
      data[o++] = 255 * ((v(x0, y0) * (1 - fx) + v(x1, y0) * fx) * (1 - fy) + (v(x0, y1) * (1 - fx) + v(x1, y1) * fx) * fy);
    }
  }
  return repeating(THREE, data, n);
}

function repeating(THREE, data, n, anisotropy) {
  const t = new THREE.DataTexture(data, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = anisotropy ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.generateMipmaps = !!anisotropy;
  t.anisotropy = anisotropy || 1;
  t.needsUpdate = true;
  return t;
}
