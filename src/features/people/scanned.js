// People modelled and photographed for the Microsoft Rocketbox library take the place of the built figures near the camera
// (see pipeline/build_people.mjs; scripts/people-standard.mjs makes the small set for Standard). people.js decides who is where; this file dresses, moves and draws them.
//
//  * One InstancedMesh per person and detail level, so each has its own shape and texture. perf.js culls them one by one.
//  * Movements are recorded ones. For everybody in view the CPU blends the turns of the joints (walk, stand, sit), works out
//    the bones, and writes them to one row of a texture; the vertex shader reads that. Further away this happens less often.
//  * What they carry is in kit.js, lids, eyes and mouths in face.js. Everybody's head may turn to the rider.
//  * A step is as long as the recorded one, so feet do not slide.
import { GRIP } from './pram.js';
import { HAND } from './luggage.js';
import { withKit, KIT_VERTEX, KIT_FRAGMENT, PHONE, PACK, BAG, TOTE, UMBRELLA, DOWN } from './kit.js';
import { DRINK_TALL } from './tableware.js';
import { FACE_TEXELS, FACE_VERTEX, createFace, faceAt, lookFrom, moveFace } from './face.js';
import { HELMET, HELMET_VERTEX, RIDES, createHelmets, helmetPlace } from './helmets.js';
import { BIKE } from '../../cyclists/pose.js';
import { overLamplight } from '../../core/over-lamplight.js';

const SETS = {
  // rows: people moving at once; room: per person and detail level; shapes: which of the detail levels in the file, and to how many
  // metres each is used. Beyond the last one stands the built figure in the same colours. often: m, to where everybody moves
  // in every frame, and in every second one. walks ...: how many of each movement there are for each sex.
  cinematic: { dir: 'cinematic/people/', rows: 256, room: 48, shapes: [['level0', 13], ['level1', 32], ['level2', 75]], often: [25, 45], walks: 5, idles: 4, talks: 3, listens: 2, sits: 3 },
  standard: { dir: 'models/people/', rows: 160, room: 24, shapes: [['level1', 9], ['level2', 60]], often: [10, 26], walks: 3, idles: 2, talks: 2, listens: 1, sits: 2 },
};
const RIDERS = 60;                      // on bikes at once, as in cyclists.js
const STRIDE = 1.42;                    // as in people.js: metres per turn of g.phase

// What can be dyed without looking odd. look: [hair style, top, legs] of the built figure,
// by the names in people-body.js. sporty: may go for a run. coat: colour of what is worn over a shirt; only that is dyed. boots: up to where they reach, m.
// dress: one piece; how far down it goes in the picture of the legs. sleeved: cloth of the hue of skin, which its place in the picture tells apart; 2: with a bare chest.
// scarf: hangs over the shoulders, where straps would stick out of it. hood: down on the back, where a backpack's straps would stand on it; a shoulder bag goes under it.
// hair: its place in hair.webp (see pipeline/hair_masks.py) and its colour; not where it is a scarf, shaved, grey, or black curls. male_03 keeps his jacket: its shirt has the same hue.
const CAST = {
  female_01: { top: 1, legs: 1, hair: [0, '#956d48'], look: ['TAIL', 'TEE', 'JEANS'] },
  female_04: { top: 1, legs: 1, boots: 0.34, sleeved: 2, hair: [1, '#b99364'], look: ['BUN', 'OPEN', 'TROUSERS'] },
  female_05: { top: 1, legs: 1, coat: '#d9a89e', sleeved: 1, hair: [2, '#18110e'], look: ['BOB', 'OPEN', 'JEANS'] },
  female_06: { top: 1, dress: 1, scarf: 1, look: ['LONG', 'COAT', 'TROUSERS'] },
  female_07: { top: 1, legs: 1, coat: '#34221b', boots: 0.34, hair: [3, '#301e14'], look: ['TAIL', 'OPEN', 'JEANS'] },
  female_09: { top: 1, legs: 1, coat: '#5e5142', hair: [4, '#3c281c'], look: ['BUN', 'COAT', 'TROUSERS'] },
  female_11: { top: 1, dress: 0.68, boots: 0.34, hair: [5, '#1a130f'], look: ['BUN', 'SWEATER', 'SKIRT'] },
  female_13: { top: 1, legs: 1, coat: '#51504a', hair: [6, '#b49066'], look: ['CROPPED', 'TEE', 'JEANS'] },
  female_14: { top: 1, legs: 1, coat: '#8b8070', hair: [7, '#37261b'], look: ['BOB', 'SWEATER', 'JEANS'] },
  female_15: { top: 1, hair: [8, '#5b3923'], look: ['LONG', 'SWEATER', 'SKIRT'] },
  female_17: { top: 1, legs: 1, hair: [9, '#916b48'], sporty: 1, look: ['BUN', 'TEE', 'JEANS'] },
  business_female_02: { top: 1, legs: 1, coat: '#4c2520', hair: [10, '#73563c'], look: ['BOB', 'OPEN', 'TROUSERS'] },
  male_02: { top: 1, legs: 1, hair: [11, '#211812'], look: ['SWEPT', 'SWEATER', 'TROUSERS'] },
  male_03: { legs: 1, look: ['SHORT', 'COAT', 'TROUSERS'] },
  male_04: { top: 1, legs: 1, coat: '#262723', look: ['SHORT', 'OPEN', 'TROUSERS'] },
  male_06: { top: 1, legs: 1, hair: [12, '#3b281a'], sporty: 1, look: ['SWEPT', 'SWEATER', 'JEANS'] },
  male_07: { top: 1, legs: 1, coat: '#40403b', hair: [13, '#261a12'], look: ['SHORT', 'OPEN', 'JEANS'] },
  male_08: { top: 1, legs: 1, hair: [14, '#483122'], look: ['SHORT', 'SWEATER', 'TROUSERS'] },
  male_11: { top: 1, legs: 1, hair: [15, '#5d3c29'], look: ['CROPPED', 'TEE', 'JEANS'] },
  male_12: { top: 1, legs: 1, coat: '#373f4b', look: ['CROPPED', 'OPEN', 'JEANS'] },
  male_13: { top: 1, legs: 1, look: ['CROPPED', 'SWEATER', 'JEANS'] },
  male_14: { top: 1, legs: 1, look: ['CROPPED', 'SWEATER', 'TROUSERS'] },
  male_20: { top: 1, legs: 1, hair: [16, '#331f17'], sporty: 1, look: ['SHORT', 'HOODIE', 'JEANS'] },
  business_male_04: { top: 1, legs: 1, coat: '#626258', look: ['CROPPED', 'SWEATER', 'TROUSERS'] },
  woman_01: { top: 1, legs: 1, look: ['BOB', 'SWEATER', 'JEANS'] },
  man_01: { top: 1, legs: 1, look: ['SHORT', 'SWEATER', 'TROUSERS'] },
  woman_02: { legs: 1, look: ['CROPPED', 'SWEATER', 'TROUSERS'] },
  woman_03: { top: 1, legs: 1, hood: 1, look: ['TAIL', 'HOODIE', 'JEANS'] },
  man_02: { top: 1, legs: 1, look: ['SWEPT', 'SWEATER', 'TROUSERS'] },
  man_03: { top: 1, legs: 1, look: ['CROPPED', 'SWEATER', 'JEANS'] },
  woman_04: { top: 1, legs: 1, look: ['BOB', 'TEE', 'JEANS'] },
  woman_05: { top: 1, legs: 1, look: ['BOB', 'SWEATER', 'TROUSERS'] },
  woman_06: { top: 1, legs: 1, look: ['BOB', 'TEE', 'JEANS'] },
  man_04: { top: 1, legs: 1, look: ['SHORT', 'TEE', 'JEANS'] },
  man_05: { top: 1, legs: 1, look: ['SWEPT', 'TEE', 'TROUSERS'] },
  man_06: { top: 1, legs: 1, look: ['CROPPED', 'OPEN', 'TROUSERS'] },
  female_child_01: { top: 1, legs: 1, hair: [17, '#856440'], always: 1, look: ['TAIL', 'SWEATER', 'JEANS'] },
  male_child_01: { top: 1, legs: 1, hair: [18, '#22160f'], always: 1, look: ['SHORT', 'SWEATER', 'JEANS'] },
};
// Mostly quiet colours, now and then a strong one, as in a Swedish street.
const TOP_DYES = ['#3a4252', '#5b6660', '#7a7468', '#6d4a44', '#a9a49a', '#4b4a4d', '#7f8b96', '#8c7a5e', '#c9c5bb', '#c9c5bb', '#262d3a', '#262d3a', '#26272a', '#26272a', '#7d2a2c', '#a8823a', '#566a7c', '#3f5a45', '#b58f8a', '#9fb0bd'];
const LEG_DYES = ['#2e3440', '#4a5361', '#5c6675', '#2f2e30', '#212226', '#333c4a', '#8b7d66', '#55564a'];
const HAIR_DYES = ['#a98a5e', '#8a6a45', '#6b4c33', '#6b4c33', '#4a3324', '#4a3324', '#2b1e17', '#7a4426', '#8d8880'];

const BAGS = { // bags of all kinds: mostly black, brown, beige and dark blue
  [PACK]: ['#17181b', '#17181b', '#1f2a3d', '#4a4d50', '#3d4433', '#6b2a2c', '#8f6d2c'],
  [BAG]: ['#151312', '#151312', '#4a2f20', '#7a5233', '#a58a68', '#2c2a2b', '#5a1f22'],
  [TOTE]: ['#cfc5ae', '#cfc5ae', '#a98a62', '#1b1b1d', '#d8d6d0', '#36425a'],
};

const HEAD_GLSL = /* glsl */`
attribute vec4 aJoint, aWeight, aWho;  // aWho: row of bones, share dissolved, lamp x and z from here
attribute vec4 aDye;                    // packed colours of top and legs, or -1; what is carried: a bit each, whether the bag is put down, and which umbrella; colour of the bag
attribute float aHair;                  // packed colour of hair, or -1
uniform highp sampler2D uBones;
mat4 scanBone(float j) {
  int x = int(j + 0.5) * 3, y = int(aWho.x + 0.5);
  vec4 a = texelFetch(uBones, ivec2(x, y), 0), b = texelFetch(uBones, ivec2(x + 1, y), 0), c = texelFetch(uBones, ivec2(x + 2, y), 0);
  return mat4(a.x, b.x, c.x, 0.0, a.y, b.y, c.y, 0.0, a.z, b.z, c.z, 0.0, a.w, b.w, c.w, 1.0);
}
mat4 scanPose() { return scanBone(aJoint.x) * aWeight.x + scanBone(aJoint.y) * aWeight.y + scanBone(aJoint.z) * aWeight.z + scanBone(aJoint.w) * aWeight.w; }
${KIT_VERTEX}${HELMET_VERTEX}`;

// Arms and trunk hide the sky from each other, and how much depends on the pose. people_shade.mjs knows the pose at rest: here comes what is hidden
// more than then. Each limb is a stick with round ends: [bone, where its other end is, radius in m].
const LIMBS = ['L', 'R'].flatMap((s) => [[`Bip01_${s}_UpperArm`, `Bip01_${s}_Forearm`, 0.055], [`Bip01_${s}_Forearm`, `Bip01_${s}_Hand`, 0.05], [`Bip01_${s}_Hand`, `Bip01_${s}_Finger2`, 0.045]]).concat([['Bip01_Spine1', 'Bip01_Neck', 0.13]]);
const LIMB_VERTEX = /* glsl */`
uniform vec4 uLimbA[${LIMBS.length}], uLimbB[${LIMBS.length}]; // at rest: one end and the number of the bone, the other end and the radius
float limbHides(vec3 p, vec3 n, vec3 a, vec3 b, float r) {
  vec3 ba = b - a, to = a + ba * clamp(dot(p - a, ba) / dot(ba, ba), 0.0, 1.0) - p;
  float d = max(length(to), r);
  return clamp(dot(n, to) / d, 0.0, 1.0) * r * r / (d * d) * 1.4; // a stick hides more than the ball at its nearest point
}
float limbsHide(vec3 at, vec3 n, vec3 atRest, vec3 nRest) {
  float open = 1.0;
  for (int i = 0; i < ${LIMBS.length}; i++) {
    mat4 bone = scanBone(uLimbA[i].w); vec3 a = uLimbA[i].xyz, b = uLimbB[i].xyz; float r = uLimbB[i].w;
    float now = limbHides(at, n, (bone * vec4(a, 1.0)).xyz, (bone * vec4(b, 1.0)).xyz, r);
    open *= 1.0 - clamp(now - limbHides(atRest, nRest, a, b, r), 0.0, 0.9);
  }
  return 1.0 - open;
}`;

// Standard has no photo of denim: bags are plain there.
const NO_PHOTO = { uniforms: {}, glsl: `struct Photo { vec3 tint; vec2 tilt; }; const float photoOn = 0.0;
  Photo denimLoose(vec2 p, vec2 px, vec2 py) { return Photo(vec3(1.0), vec2(0.0)); }` };

/** Of the light from all around, how much gets under a chin or a crossed arm. Bright things light each other there, which keeps skin from turning grey. */
const AROUND = /* glsl */`
  vec3 open_ = vec3(1.0 - (eyeball ? 0.0 : vHidden)), skin_ = diffuseColor.rgb;
  open_ = max(open_, ((open_ * (2.0404 * skin_ - 0.3324) - 4.7951 * skin_ + 0.6417) * open_ + 2.7552 * skin_ + 0.6903) * open_);
  reflectedLight.indirectDiffuse *= open_; reflectedLight.indirectSpecular *= open_;`;

// What hair, skin and cloth do with light besides, which the plain materials do not know. Not for the people built in Blender: see FINE.
const BODY_LIGHT = (rich) => /* glsl */`
  ${rich ? `vec3 strands = mix(vec3(1.0), min(vec3(1.0), 0.08 + diffuseColor.rgb), hairy); // they do not mirror the sky or the sun as one sheet
  reflectedLight.indirectSpecular *= strands; reflectedLight.directSpecular *= strands;` : `
  #if NUM_HEMI_LIGHTS > 0
    vec3 eye = normalize(vViewPosition), skyward = hemisphereLights[0].direction;
    float along = 1.0 - saturate(dot(normal, eye)), rim = along * along * along;
    vec3 round_ = mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, 0.5 + 0.5 * dot(reflect(-eye, normal), skyward));
    vec3 sheen = open_ * round_ * RECIPROCAL_PI * (vEye.x * (0.03 + 0.5 * rim) + bareSkin * (0.012 + 0.16 * rim * along) + hairy * (0.006 + 0.03 * rim) + (cloth_ + (kit ? 1.0 : 0.0)) * (0.25 * rim + 0.1 * along) * (0.08 + diffuseColor.rgb)); // fibres stand up from cloth: a pale edge
    #ifdef SUN_DIRECTION
      vec3 half_ = normalize(eye + SUN_DIRECTION);
      float sunny = directLight.color.g / max(SUN_COLOR.g, 1e-5) * saturate(dot(normal, SUN_DIRECTION) * 20.0); // the sun comes last of the lights: this is what its shadow leaves
      vec3 strand = normalize(skyward - normal * dot(skyward, normal) + 1e-4); // hair hangs: a band of light across it
      float across = dot(strand, half_), band = pow(max(1.0 - across * across, 0.0), 24.0) * saturate(dot(normal, SUN_DIRECTION) + 0.2);
      sheen += SUN_COLOR * sunny * (bareSkin * 0.03 * pow(saturate(dot(normal, half_)), 22.0) + hairy * band * (0.004 + 0.4 * diffuseColor.rgb));
    #endif
    reflectedLight.directDiffuse += sheen;
  #endif`}`;

// The sky lights hair in a wide band too: without it, black hair in the shade is one flat shape.
const SKY_ON_HAIR = /* glsl */`
  if (hairy > 0.0) {
    vec3 toEye = normalize(vViewPosition), up_ = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), thread_ = normalize(up_ - normal * dot(up_, normal) + 1e-4);
    reflectedLight.indirectSpecular *= mix(0.3, 3.0, strandBand(thread_, up_, toEye, strandShift, 6.0));
  }`;

// The people built in Blender (`fine` in people.json, see pipeline/blender/people/) say with their place in the picture what a surface is.
// Eyes are wet, foreheads and noses shine more than cheeks.
const FINE = `const vec4 fineFace = vec4(0.6667, 0.0, 1.0, 0.5), fineShirt = vec4(0.9141, 0.342, 1.0, 0.5), fineHands = vec4(0.25, 0.625, 0.6667, 1.0), fineEyes = vec4(0.896, 0.8438, 1.0, 1.0);
      bool fineIn(vec4 r) { return vMapUv.x > r.x && vMapUv.y > r.y && vMapUv.x < r.z && vMapUv.y < r.w; }`;
// Hair is a bundle of threads: light falls across it in a band, whitish where it mirrors, and in the colour of the hair a little lower where it went through (Kajiya and Kay).
const STRANDS = /* glsl */`
float strandBand(vec3 thread, vec3 toLight, vec3 toEye, float shift, float sharp) {
  float along = dot(thread, normalize(toLight + toEye)) + shift;
  return pow(max(1.0 - along * along, 0.0), sharp);
}
vec3 strandLight(vec3 normal, vec3 toLight, vec3 toEye, vec3 colour) {
  vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), thread = normalize(up - normal * dot(up, normal) + 1e-4);
  return vec3(0.02) * strandBand(thread, toLight, toEye, 0.08 + strandShift, 90.0) + (0.008 + 0.35 * colour) * strandBand(thread, toLight, toEye, -0.1 + strandShift, 18.0);
}
`;
const acrossHair = (chunk) => STRANDS + chunk.replace('reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;', `if (hairy > 0.0) reflectedLight.directSpecular += irradiance * strandLight(geometryNormal, directLight.direction, geometryViewDir, material.diffuseColor) * hairy;
	else reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;`);
// Skin lets light through: towards the edge of the shadow it turns red. For each light by itself, a street lamp as well as the sun.
const throughSkin = (chunk) => chunk.replace('reflectedLight.directDiffuse += irradiance *', `// red falls off late, blue early; all reach nothing at the edge, where the shadow map cuts
	reflectedLight.directDiffuse += pow(vec3(dotNL), mix(vec3(1.0), vec3(0.8, 0.96, 1.04), bareSkin)) * directLight.color *`);

const lum = (c) => c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;

/** lives: the nearest level says how lids, eyes and mouth move (face.js); far: m, to where it is drawn; grips: uniforms with places on the body. */
function materials(ctx, person, lives, far, texture, bones, night, wet, grips, photo, joints) {
  const hand = (s) => `* step(${joints.indexOf(`Bip01_${s}_Hand`) - 0.5}, aJoint) * step(aJoint, vec4(${joints.indexOf(`Bip01_${s}_Finger41`) + 0.5}))`; // the hand and its fingers stand in one row
  const { THREE } = ctx, rich = !!photo, fine = rich && !!person.fine, own = CAST[person.name];
  const linear = (hex) => new THREE.Color(hex);
  const skin = linear(person.skin), k = skin.r + skin.g + skin.b;
  const coat = linear(own.coat ?? person.top);
  const uniforms = { ...grips, uBones: bones, uNight: night, uWet: wet, uSkin: { value: new THREE.Vector2(skin.r / k, skin.g / k) },
    uLum: { value: new THREE.Vector3(lum(coat), lum(linear(person.legs)), lum(skin)) },
    uCoat: { value: coat }, uCoatOnly: { value: own.coat ? 1 : 0 }, uBoots: { value: own.boots ?? 0 }, uDress: { value: own.dress ?? 0 }, uSleeved: { value: own.sleeved ?? 0 }, uSkirt: { value: own.look[2] === 'SKIRT' ? 1 : 0 },
    // Where the trousers lie in the picture of a Rocketbox person: left of x and right of y; below z for women and girls, above it for men and boys.
    uLegs: { value: person.sex === 'f' ? new THREE.Vector4(0.215, 0.45, 0.545, 1) : new THREE.Vector4(0.2, 0.472, 0.43, -1) }, uHips: { value: person.tall * 0.62 }, uHead: { value: own.hair ? own.hair[0] : -1 }, uHairLum: { value: own.hair ? lum(linear(own.hair[1])) : 1 } };
  const darkHands = !fine && lum(skin) < 0.2;
  photo ||= NO_PHOTO;
  const look = { name: 'people-scanned', map: texture.map, side: THREE.DoubleSide };
  const mat = rich ? new THREE.MeshStandardMaterial({ ...look, normalMap: texture.normalMap, roughness: 0.86, alphaToCoverage: true }) : new THREE.MeshLambertMaterial(look);
  const lit = `lights_${rich ? 'physical' : 'lambert'}_pars_fragment`;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms, photo.uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${HEAD_GLSL}${lives ? FACE_VERTEX(joints.length) + LIMB_VERTEX : ''}
      varying vec2 vEye; varying float vHidden; varying vec4 vScan; varying vec3 vTop, vLegs, vLamp, vBag, vHair; varying vec2 vKit; varying float vUmbrella; ${darkHands ? 'varying float vHand;' : ''}
      vec3 scanUnpack(float v) { return pow(vec3(floor(v / 65536.0), floor(mod(v, 65536.0) / 256.0), mod(v, 256.0)) / 255.0, vec3(2.2)); }`)
      .replace('#include <beginnormal_vertex>', `mat4 pose = scanPose();
        vec3 objectNormal = kitNormal(pose, ${lives ? 'faceNormal()' : 'normal'}), scanAt = kitAway() ? vec3(0.0) : kitPlace(pose, underHelmet(${lives ? 'facePlace()' : 'position'}));
        vScan = vec4(position.y, aWho.y, aDye.xy);
        vEye = ${lives ? 'faceEyeball()' : 'vec2(0.0)'};
        vHidden = 0.0;
        ${darkHands ? `vHand = dot(aWeight ${hand('L')} + aWeight ${hand('R')}, vec4(1.0));` : ''}
        ${!lives ? '' : `float close = 1.0 - smoothstep(${(far * 0.65).toFixed(1)}, ${far.toFixed(1)}, distance(cameraPosition, (modelMatrix * instanceMatrix * vec4(scanAt, 1.0)).xyz)); // nothing jumps when the next level comes
        if (close > 0.0 && aKit.y < 0.5 && faceKind() < 100) vHidden = close * (1.0 - (1.0 - faceHidden()) * (1.0 - limbsHide(scanAt, normalize(objectNormal), position, normal)));`}
        vKit = aKit; vBag = scanUnpack(aDye.w); vUmbrella = floor(aDye.z / 64.0) / 8.0;
        vTop = aDye.x < 0.0 ? vec3(0.0) : scanUnpack(aDye.x); vLegs = aDye.y < 0.0 ? vec3(0.0) : scanUnpack(aDye.y); vHair = aHair < 0.0 ? vec3(-1.0) : scanUnpack(aHair);
        vec3 toLamp = vec3(aWho.z, 5.9 - scanAt.y, aWho.w);
        float away = min(1.0, dot(aWho.zw, aWho.zw) / 72.0);
        vLamp = vec3(1.0, 0.70, 0.38) * (0.12 + 0.88 * max(0.0, dot(normalize(mat3(instanceMatrix) * objectNormal), normalize(toLamp)))) * (1.0 - away) * (1.0 - away) * 0.9;`)
      .replace('#include <begin_vertex>', 'vec3 transformed = scanAt;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying float vHidden; // share of the sky that the body keeps from here
      varying vec2 vEye; // is it an eye, and how high up on it
      ${darkHands ? 'varying float vHand; // 1 on hands and fingers' : ''}
      varying vec4 vScan; varying vec3 vTop, vLegs, vLamp, vHair;
      uniform float uNight, uWet, uCoatOnly, uBoots, uDress, uSleeved, uSkirt, uHips, uHairLum, uHead; uniform sampler2D uHairs; uniform vec2 uSkin; uniform vec3 uLum, uCoat; uniform vec4 uLegs;
      ${photo.glsl}
      ${KIT_FRAGMENT}`)
      .replace('#include <map_pars_fragment>', `#include <map_pars_fragment>
      float bareSkin, cloth_, hairy, strandShift; ${fine ? FINE : ''}`)
      .replace('#include <map_fragment>', `
        float grain = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))));
        if (vScan.y > 0.005 && grain < vScan.y) discard;
        vec3 kitColour; float kitRough, kitGlow; vec2 kitTilt, kitX = dFdx(vMapUv), kitY = dFdy(vMapUv);
        bool kit = vKit.y > 0.5;
        if (kit) kitLook(vMapUv * 2.0, kitX * 2.0, kitY * 2.0, kitColour, kitRough, kitTilt, kitGlow);
        vec4 photo = texture2D(map, vMapUv);
        if (kit) photo = vec4(kitColour, 1.0);
        ${rich ? `float cover = kit ? 1.0 : clamp((photo.a - 0.5) / max(fwidth(photo.a), 0.05) + 0.5, 0.0, 1.0); // Cinematic draws four samples per pixel: as many as the hair covers
        if (uWet > 0.0) cover = step(0.5, cover); // post.js reads a clear pixel as wet ground then
        if (cover < 0.06 + 0.12 * grain) discard;` : 'else if (photo.a < 0.25 + 0.5 * grain) discard; // tips of hair, softly'}
        ${fine ? `bareSkin = !kit && (fineIn(fineFace)${person.bare ? '' : ' && !fineIn(fineShirt)'} || fineIn(fineHands)) ? 1.0 : 0.0;` : `bareSkin = kit ? 0.0 : vMapUv.x > 0.6667 ? step(vMapUv.y, 0.5) : 1.0 - smoothstep(0.02, 0.05, distance(photo.rg / max(photo.r + photo.g + photo.b, 0.001), uSkin));
        bareSkin *= smoothstep(0.02, 0.08, photo.r); // eyebrows and beards are not skin`}
        if (!kit && vMapUv.x < 0.6667${fine ? ' && vMapUv.y < 0.625' : ''}) {
          ${fine ? 'bool corner = false, upper = vMapUv.x < 0.4167;' : 'bool corner = (vMapUv.x < uLegs.x || vMapUv.x > uLegs.y) && (vMapUv.y - uLegs.z) * uLegs.w > 0.0 && vScan.x < uHips, upper = !corner || vMapUv.y < uDress;'}
          vec3 dye = upper ? vTop : vLegs;
          float s = photo.r + photo.g + photo.b, light = dot(photo.rgb, vec3(0.2126, 0.7152, 0.0722)), l = light / (upper ? uLum.x : uLum.y);
          float cloth = smoothstep(0.035, 0.075, distance(photo.rg / max(s, 0.001), uSkin));
          cloth = max(cloth, 1.0 - smoothstep(0.12, 0.25, light / uLum.z)); // the hue of what is nearly black says little
          ${fine ? 'cloth = 1.0; // the place in the picture says it' : ''}
          ${fine ? '' : 'if (uSleeved > 0.5 && (vMapUv.y > 0.28 || abs(vMapUv.x - 0.3333) < 0.13) && (uSleeved < 1.5 || length((vMapUv - vec2(0.3333, 0.43)) / vec2(0.035, 0.08)) > 1.0)) cloth = 1.0;'}
          cloth *= (upper ? vScan.z : vScan.w) < 0.0${fine ? '' : ' || vScan.x < (corner ? uBoots : 0.13)'} ? 0.0 : 1.0; // shoes keep their colour
          ${fine ? '' : `if (upper && uCoatOnly > 0.5) { // the shirt under it is much brighter, or of another hue
            vec2 off = photo.rg / max(s, 0.001) - uCoat.rg / (uCoat.r + uCoat.g + uCoat.b);
            cloth *= (1.0 - smoothstep(4.5, 6.5, l)) * (1.0 - smoothstep(0.1, 0.16, length(off)) * smoothstep(0.02, 0.05, light));
          }`}
          vec3 dyedCloth = dye * min(l, 1.9);
          ${fine ? 'photo.rgb = mix(photo.rgb, dyedCloth, cloth * 0.9);' : `dyedCloth /= 1.0 + max(max(dyedCloth.r, dyedCloth.g), dyedCloth.b) * 0.25; // folds of white cloth are not lost in white
          photo.rgb = mix(photo.rgb, dyedCloth, cloth * 0.97); bareSkin *= 1.0 - cloth;
          if (uSkirt > 0.5 && !upper && vScan.x > uBoots) bareSkin = max(bareSkin, smoothstep(0.02, 0.08, photo.r) * smoothstep(1.8, 2.0, photo.r / max(photo.g, 0.001))); // knees and shins are redder than the face`}
        }
        float hair = 0.0;
        ${fine ? '' : `if (!kit && uHead >= 0.0 && vMapUv.x > 0.6667 && vEye.x < 0.5) {
          vec2 at = vec2(vMapUv.x - 0.6667, vMapUv.y) * vec2(3.0, 2.0); // 0 to 1 in the picture of the head; the locks lie below it
          hair = at.y > 1.0 ? 1.0 : textureLod(uHairs, (vec2(mod(uHead, 5.0), floor(uHead / 5.0)) + clamp(at, 0.005, 0.995)) / vec2(5.0, 4.0), 0.0).g;
        }`}
        if (bareSkin > 0.0) { // skin in the pictures is up to twice as orange as measured skin, necks most of all: red over green is about 1.7 there, more on lips and ears
          float grey = dot(photo.rgb, vec3(0.2126, 0.7152, 0.0722)), red = photo.r / max(photo.g, 0.001), least = min(red, 1.5 + max(red - 1.5, 0.0) * 0.4);
          photo.rgb = mix(photo.rgb, mix(vec3(grey), photo.rgb, grey * (least - 1.0) / max(photo.r - least * photo.g + grey * (least - 1.0), 1e-4)), bareSkin * (1.0 - hair) * step(1.5, red));
        }
        if (vHair.r >= 0.0) photo.rgb = mix(photo.rgb, vHair * min(pow(dot(photo.rgb, vec3(0.2126, 0.7152, 0.0722)) / uHairLum, 0.8), 2.2), hair * 0.92);
        // The pictures have black clothes and shoes at 1% and less. Real black cloth sends back 3 to 5%, and its folds can be seen.
        cloth_ = !kit && vEye.x <= 0.5 && (vMapUv.x < 0.6667${fine ? ' || fineIn(fineShirt)' : ''}) ? (1.0 - bareSkin)${darkHands ? ' * (1.0 - smoothstep(0.3, 0.6, vHand) * smoothstep(1.15, 1.4, photo.r / max(photo.g, 0.001)))' : ''} : 0.0; // the back of a dark hand has the hue of brown cloth; a black cuff is less red
        float dark = max(dot(photo.rgb, vec3(0.2126, 0.7152, 0.0722)), 0.002);
        if (dark < 0.11) photo.rgb = mix(photo.rgb, mix(vec3(dark), photo.rgb, 0.25 + 0.75 * smoothstep(0.003, 0.05, dark)) * pow(0.11 / dark, 0.42), cloth_); // the hue of what is nearly black says little
        bool eyeball = vEye.x > 0.5;
        hairy = kit || eyeball || vMapUv.x < 0.6667 ? 0.0 : ${fine ? 'vMapUv.y > 0.5 && vMapUv.y < 0.8438 ? 1.0 : 0.0' : 'vMapUv.y > 0.5 ? 1.0 : 1.0 - bareSkin'}; // the scalp under it and beards too
        strandShift = 0.25 * (sqrt(dot(photo.rgb, vec3(0.33))) - 0.4); // no two locks shine at the same height
        if (eyeball) { bareSkin = 0.0; ${fine ? '' : 'photo.rgb *= mix(1.0, 0.45, smoothstep(0.1, 0.55, vEye.y)); // the shadow of the upper lid and the lashes, which Blender has put into its pictures'}
        }
        diffuseColor *= vec4(photo.rgb, ${rich ? 'cover' : '1.0'});`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness;
        if (kit) roughnessFactor = kitRough;
        else if (eyeball${fine ? ' || fineIn(fineEyes)' : ''}) roughnessFactor = 0.12; // wet
        ${!fine ? '' : `else if (bareSkin > 0.0) roughnessFactor = mix(0.62, 0.4, smoothstep(0.25, 0.6, photo.g));
        else if (vMapUv.x < 0.6667) roughnessFactor = vMapUv.y > 0.625 ? 0.6 : 0.95; // shoes, cloth
        else roughnessFactor = vMapUv.y < 0.5 ? 0.95 : 0.72; // T-shirt, hair`}
        ${fine ? '' : 'else if (vMapUv.x > 0.6667) roughnessFactor = vMapUv.y < 0.5 ? 0.58 : 0.5; // skin, hair'}`)
      .replace(`#include <${lit}>`, throughSkin(fine ? acrossHair(THREE.ShaderChunk[lit]) : THREE.ShaderChunk[lit]))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${AROUND}${fine ? SKY_ON_HAIR : BODY_LIGHT(rich)}`)
      .replace('#include <normal_fragment_begin>', fine ? THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ?', 'gl_FrontFacing || hairy > 0.5 ?') : '#include <normal_fragment_begin>') // a tuft seen from behind is as bright as the hair round it, not black
      .replace('#include <normal_fragment_maps>', !rich ? `
        if (!kit) { // no map of the folds here: the photo is darker where cloth lies deeper
          float h = dot(sqrt(photo.rgb), vec3(0.33)) * 0.012 * (1.0 - smoothstep(0.004, 0.012, length(fwidth(vViewPosition)))) * (vMapUv.x > 0.6667 ? 0.35 : 1.0);
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), a = cross(py, normal), b = cross(normal, px);
          float det = dot(px, a); vec3 slope = sign(det) * (dFdx(h) * a + dFdy(h) * b);
          slope /= max(abs(det), 1e-12); normal = normalize(normal - slope / max(1.0, length(slope) * 1.6)); // no steeper than folds are
        }` : `vec3 plain = normal;
        #include <normal_fragment_maps>
        if (kit) {
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), east = px * kitY.y - py * kitX.y, south = py * kitX.x - px * kitY.x;
          float turned = sign(kitX.x * kitY.y - kitX.y * kitY.x);
          normal = dot(east, east) * dot(south, south) > 0.0 ? photoBend(plain, normalize(east) * turned, normalize(south) * turned, kitTilt) : plain;
        }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * (vLamp * uNight + (kit ? kitGlow : 0.0));');
  };
  mat.customProgramCacheKey = () => `scanned${fine}${!!person.bare}${lives}${darkHands}`;
  const depth = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  depth.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, grips, { uBones: bones });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${HEAD_GLSL}\nvarying float vThing;`)
      .replace('#include <begin_vertex>', 'vec3 transformed = kitAway() ? vec3(0.0) : kitPlace(scanPose(), underHelmet(position)); vThing = aKit.x;');
    // Hair is cut out of the shadow by the picture (three does that with alphaToCoverage); an umbrella is not in it.
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vThing;').replace('#include <alphatest_fragment>', 'if (vThing < 0.5) {\n#include <alphatest_fragment>\n}');
  };
  depth.customProgramCacheKey = () => 'scanned-depth';
  return { mat, depth };
}

/** How far the front of the thighs, trousers included, is from the line between hip and knee: at the hip, halfway and so on (m). On the surface itself: a coarse net has few corners there. */
function thighs(THREE, { position, index, joint, weight }, place, legs) {
  const STEPS = 4, front = new Array(STEPS + 1).fill(0), ends = ['L', 'R'].map((side) => [place(`Bip01_${side}_Thigh`), place(`Bip01_${side}_Calf`)]);
  const corners = [0, 1, 2].map(() => new THREE.Vector3()), p = new THREE.Vector3();
  const ofLeg = (v) => legs.includes(joint.getX(v)) && weight.getX(v) >= 0.4;
  for (let i = 0; i < index.count; i += 3) {
    if (![0, 1, 2].some((k) => ofLeg(index.getX(i + k)))) continue;
    const [a, b, c] = corners.map((corner, k) => corner.fromBufferAttribute(position, index.getX(i + k)));
    const twice = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
    if (Math.abs(twice) < 1e-9) continue; // seen edge on
    for (const [H, K] of ends) for (let n = 0; n <= STEPS; n++) {
      p.lerpVectors(H, K, n / STEPS);
      const u = ((p.x - a.x) * (c.y - a.y) - (c.x - a.x) * (p.y - a.y)) / twice, v = ((b.x - a.x) * (p.y - a.y) - (p.x - a.x) * (b.y - a.y)) / twice;
      if (u >= 0 && v >= 0 && u + v <= 1) front[n] = Math.max(front[n], a.z + (b.z - a.z) * u + (c.z - a.z) * v - p.z);
    }
  }
  return front.map((r, n) => r || front.slice(n).find(Boolean) || 0.09); // no surface of the leg there: as further down
}

/** Downloads everybody. Returns { cast(p), draw(...), begin(dt), end() } once they can be drawn. */
export async function createScanned(ctx, tools, { night, seconds, wet, photo, clearLens }) {
  const { THREE } = ctx, set = SETS[ctx.quality] ?? SETS.standard, { rows: ROWS, room: ROOM, shapes } = set;
  const info = await (await fetch(`${import.meta.env.BASE_URL}${set.dir}people.json`)).json();
  const [hairs, { scene: rig, animations }, ...models] = await Promise.all([new THREE.TextureLoader().loadAsync(`${import.meta.env.BASE_URL}models/people/hair.webp`), ...['moves', ...info.people.map((p) => p.name)].map((n) => tools.model(`${set.dir}${n}.glb`))]);
  hairs.flipY = hairs.generateMipmaps = false; hairs.minFilter = THREE.LinearFilter;

  // ---------- Joints, parents first, and the recorded movements as plain arrays.
  const joints = [];
  rig.traverse((o) => { if (/^Bip01/.test(o.name)) joints.push(o.name); });
  const J = joints.length, order = new Map(joints.map((n, i) => [n, i]));
  const parent = joints.map((n) => order.get(rig.getObjectByName(n).parent.name) ?? -1);
  const FPS = 15, clips = {};
  let since = performance.now();
  const breathe = async () => { if (performance.now() - since > 6) { await tools.pause(); since = performance.now(); } };
  for (const a of animations) {
    await breathe();
    const m = info.moves[a.name], frames = Math.max(2, Math.round(m.seconds * (m.loop ? 24 : FPS))), turn = new Float32Array((frames + 1) * J * 4), hip = new Float32Array((frames + 1) * 3);
    for (const t of a.tracks) {
      const [node, what] = t.name.split('.'), j = order.get(node), at = t.createInterpolant();
      for (let f = 0; f <= frames; f++) {
        const v = at.evaluate(((f / frames) * m.seconds));
        if (what === 'position') hip.set(v, f * 3); else if (what === 'quaternion') turn.set(v, (f * J + j) * 4);
      }
    }
    clips[a.name] = { ...m, frames, turn, hip };
  }

  // ---------- Bones of everybody in one texture: three texels (rows of a 3x4 matrix) per joint and then the face, one row per person.
  const WIDE = J * 3 + FACE_TEXELS, data = new Float32Array(WIDE * 4 * ROWS), tex = new THREE.DataTexture(data, WIDE, ROWS, THREE.RGBAFormat, THREE.FloatType);
  tex.needsUpdate = true;
  const bones = { value: tex }, free = Array.from({ length: ROWS }, (_, i) => ROWS - 1 - i), holders = new Set();

  // ---------- People.
  const group = new THREE.Group(); group.name = 'people-scans';
  const everybody = [];
  for (const [i, person] of info.people.entries()) {
    const { scene } = models[i];
    const parts = shapes.map(([name]) => scene.getObjectByName(name)), { skeleton, material } = parts[0];
    material.map.anisotropy = 4;
    const rest = new Map(skeleton.bones.map((b, i) => [b.name, [order.get(b.name), new THREE.Matrix4().copy(skeleton.boneInverses[i]).invert()]]));
    const grip = (side) => ({ value: new THREE.Vector3(0.085, 0.024, 0).applyMatrix4(rest.get(`Bip01_${side}_Hand`)[1]) }); // where fingers close
    const foot = { value: null }, helmet = { value: null }, joint = (name) => new THREE.Vector3().setFromMatrixPosition(rest.get(name)[1]);
    const limbs = { uLimbA: { value: LIMBS.map(([bone]) => new THREE.Vector4(...joint(bone), rest.get(bone)[0])) }, uLimbB: { value: LIMBS.map(([, end, r]) => new THREE.Vector4(...joint(end), r)) } };
    const lives = !!parts[0].geometry.attributes._ways;
    const { mat, depth } = materials(ctx, person, lives, shapes[0][1], material, bones, night, wet, { ...limbs, uHairs: { value: hairs }, uFoot: foot, uHelmet: helmet, uGripL: grip('L'), uGripR: grip('R') }, photo, joints);
    if (photo) ctx.sky?.reflect?.(mat);
    clearLens(mat);
    const index = skeleton.bones.map((b) => order.get(b.name)), offset = new Float32Array(J * 3), inverse = new Float32Array(J * 16);
    skeleton.bones.forEach((b, i) => { b.position.toArray(offset, index[i] * 3); skeleton.boneInverses[i].toArray(inverse, index[i] * 16); });
    const plain = parts.map((part) => {
      const from = part.geometry, joint = from.attributes.skinIndex, own = new Uint8Array(joint.count * 4);
      for (let i = 0; i < own.length; i++) own[i] = index[joint.getComponent(i >> 2, i & 3)];
      return { ...from.attributes, index: from.index, joint: new THREE.BufferAttribute(own, 4), weight: from.attributes.skinWeight };
    });
    helmet.value = helmetPlace(THREE, plain[0].position, person.tall);
    const levels = [];
    for (const [l, body] of plain.entries()) { // all levels of a person in one go: a pause in between can take half a second
      const geo = withKit(THREE, body, plain[0], (name) => rest.get(name), { child: person.child, detail: shapes.length - 1 - l, helmet: helmet.value });
      const who = new THREE.InstancedBufferAttribute(new Float32Array(ROOM * 4), 4).setUsage(THREE.DynamicDrawUsage), dye = new THREE.InstancedBufferAttribute(new Float32Array(ROOM * 4), 4).setUsage(THREE.DynamicDrawUsage);
      const hair = new THREE.InstancedBufferAttribute(new Float32Array(ROOM), 1).setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('aWho', who); geo.setAttribute('aDye', dye); geo.setAttribute('aHair', hair);
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, person.tall / 2, 0), person.tall / 2 + 0.45);
      geo.boundingBox = new THREE.Box3(new THREE.Vector3(-0.35, 0, -0.35), new THREE.Vector3(0.35, person.tall, 0.35));
      if (!l) foot.value = [PACK, BAG, TOTE].map((k) => geo.userData.foot[k]);
      const mesh = new THREE.InstancedMesh(geo, mat, ROOM);
      mesh.name = `${person.name}-${l}`;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = depth; mesh.frustumCulled = false; mesh.count = 0;
      group.add(mesh);
      levels.push({ mesh, who, dye, hair, n: 0 });
    }
    const own = CAST[person.name];
    everybody.push({ ...person, top: 0, legs: 0, hair: 0, photo: person, ...own, hairDyes: own?.hair && HAIR_DYES.filter((c) => lum(new THREE.Color(c)) < lum(new THREE.Color(own.hair[1])) * 5 + 0.01), offset, inverse, levels, lives, helmet: helmet.value, thigh: thighs(THREE, plain[0], joint, ['Bip01_L_Thigh', 'Bip01_R_Thigh', 'Bip01_L_Calf', 'Bip01_R_Calf'].map((n) => order.get(n))) });
    // To the graphics card, a few per frame.
    ctx.renderer.initTexture(material.map); if (photo) ctx.renderer.initTexture(material.normalMap);
    if (i % 3 === 2) await tools.frame();
  }
  overLamplight(group);
  const helmets = await createHelmets(ctx, tools, { most: RIDERS, night, clearLens });
  group.add(helmets.mesh);
  await ctx.renderer.compileAsync(group, ctx.camera, ctx.scene);
  ctx.scene.add(group);

  // ---------- Who plays whom: everybody has a turn before anyone comes back, so twins rarely meet.
  const casts = { f: [], m: [], fc: [], mc: [], fs: [], ms: [], fr: [], mr: [] }, next = {}; // c: children, s: may run, r: may ride a bike
  for (const e of everybody) {
    casts[e.sex + (e.child ? 'c' : '')].push(e);
    if (e.sporty) casts[e.sex + 's'].push(e);
    if (!e.child && !e.scarf && e.look[2] !== 'SKIRT') casts[e.sex + 'r'].push(e);
  }
  const int = (hex) => parseInt(hex.slice(1), 16);
  /** A colour of clothes as the shader shows it, where it lifts what is nearly black (see cloth_). */
  const worn = (hex) => {
    const c = new THREE.Color(hex), dark = Math.max(c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722, 0.002);
    return dark < 0.11 ? new THREE.Color(dark, dark, dark).lerp(c, 0.25 + 0.75 * THREE.MathUtils.smoothstep(dark, 0.003, 0.05)).multiplyScalar((0.11 / dark) ** 0.42).getHex() : hex;
  };
  /** Gives p a body. Returns the size, colours and look of the built figure that stands in for it in the distance. */
  function cast(p, running, rides) {
    const key = (p.woman ? 'f' : 'm') + (p.child ? 'c' : rides ? 'r' : running ? 's' : ''), list = casts[key];
    const i = (next[key] = (next[key] ?? 0) + 1), e = list[(i * (list.length % 7 ? 7 : 5)) % list.length]; // steps that reach everybody
    const r = (k) => (p.seed * k) % 1, pick = (l, k) => int(l[(r(k) * l.length) | 0]);
    const top = e.top && (e.always || r(3.71) < 0.7) ? pick(TOP_DYES, 7.13) : -1, legs = e.legs && r(5.37) < 0.6 ? pick(LEG_DYES, 9.91) : -1, hair = e.hair && r(6.17) < 0.65 ? pick(e.hairDyes, 8.53) : -1;
    p.scan = { e, scale: e.child ? (p.size * 1.75) / e.tall : 0.965 + 0.065 * r(11.3), row: -1, seen: 0, wait: 0, clip: null, was: null, mix: 1,
      walk: `${e.sex}_walk${1 + ((r(2.9) * set.walks) | 0)}`, dye: [top, legs, hair], bag: 0, bagColour: 0, carry: 0, say: 0, sip: 0, idle: 0, heeds: 0, bored: 0, turn: 0, face: null, raise: [-1, -1] }; // raise: how far the hands are lifted off the thighs (m), -1: not sitting
    // In the flags too, for the simple figure in the distance carries the same.
    if (e.scarf && p.flags & 5) p.flags = (p.flags & ~5) | 2;
    if (e.hood && p.flags & 4) p.flags = (p.flags & ~4) | (rides ? 0 : 1);
    p.scan.bag = running ? 0 : p.flags & 4 ? PACK : p.flags & 1 ? BAG : p.flags & 2 ? TOTE : 0;
    if (p.scan.bag) p.scan.bagColour = pick(BAGS[p.scan.bag], 13.7);
    const { photo } = e;
    return { size: (p.scan.scale * e.tall) / 1.75, look: e.look, shirt: worn(top < 0 ? int(photo.top) : top), trousers: worn(legs >= 0 ? legs : e.dress && top >= 0 ? top : int(photo.legs)), skin: int(photo.skin), hair: hair < 0 ? int(photo.hair) : hair };
  }

  // ---------- Movement.
  const A = new Float32Array(J * 4), B = new Float32Array(J * 4), ha = [0, 0, 0], hb = [0, 0, 0], world = new Float32Array(J * 12);
  /** Reads a clip at a moment into q and h. Walks go round; the rest goes to and fro. */
  function sample(clip, t, q, h, leg) {
    let u = t / clip.seconds;
    if (clip.loop) u -= Math.floor(u); else { u %= 2; if (u > 1) u = 2 - u; }
    const x = u * clip.frames, f = Math.min(clip.frames - 1, x | 0), k = x - f, a = f * J * 4, b = a + J * 4, src = clip.turn;
    for (let i = 0; i < J * 4; i += 4) { // neighbours in time are close: a straight line will do
      const dot = src[a + i] * src[b + i] + src[a + i + 1] * src[b + i + 1] + src[a + i + 2] * src[b + i + 2] + src[a + i + 3] * src[b + i + 3], w = dot < 0 ? -k : k;
      for (let c = 0; c < 4; c++) q[i + c] = src[a + i + c] * (1 - k) + src[b + i + c] * w;
    }
    const s = leg / clip.leg;
    for (let c = 0; c < 3; c++) h[c] = (clip.hip[f * 3 + c] * (1 - k) + clip.hip[f * 3 + 3 + c] * k) * s;
  }
  function blend(q, h, q2, h2, w) {
    for (let i = 0; i < J * 4; i += 4) {
      const v = q[i] * q2[i] + q[i + 1] * q2[i + 1] + q[i + 2] * q2[i + 2] + q[i + 3] * q2[i + 3] < 0 ? -w : w;
      for (let c = 0; c < 4; c++) q[i + c] = q[i + c] * (1 - w) + q2[i + c] * v;
    }
    for (let c = 0; c < 3; c++) h[c] += (h2[c] - h[c]) * w;
  }
  function write(row, q, h, { offset, inverse }) {
    for (let j = 0; j < J; j++) {
      let x = q[j * 4], y = q[j * 4 + 1], z = q[j * 4 + 2], w = q[j * 4 + 3];
      const l = 1 / Math.sqrt(x * x + y * y + z * z + w * w || 1); x *= l; y *= l; z *= l; w *= l;
      const a = 1 - 2 * (y * y + z * z), b = 2 * (x * y - z * w), c = 2 * (x * z + y * w), d = 2 * (x * y + z * w), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z - x * w), g = 2 * (x * z - y * w), i = 2 * (y * z + x * w), k = 1 - 2 * (x * x + y * y);
      const o = j * 12, p = parent[j] * 12;
      if (p < 0) { world[o] = a; world[o + 1] = b; world[o + 2] = c; world[o + 3] = h[0]; world[o + 4] = d; world[o + 5] = e; world[o + 6] = f; world[o + 7] = h[1]; world[o + 8] = g; world[o + 9] = i; world[o + 10] = k; world[o + 11] = h[2]; }
      else for (let r = 0; r < 12; r += 4) {
        const m0 = world[p + r], m1 = world[p + r + 1], m2 = world[p + r + 2];
        world[o + r] = m0 * a + m1 * d + m2 * g; world[o + r + 1] = m0 * b + m1 * e + m2 * i; world[o + r + 2] = m0 * c + m1 * f + m2 * k;
        world[o + r + 3] = m0 * offset[j * 3] + m1 * offset[j * 3 + 1] + m2 * offset[j * 3 + 2] + world[p + r + 3];
      }
      const n = j * 16, out = row * WIDE * 4 + o;
      for (let r = 0; r < 12; r += 4) {
        const m0 = world[o + r], m1 = world[o + r + 1], m2 = world[o + r + 2];
        for (let s = 0; s < 4; s++) data[out + r + s] = m0 * inverse[n + s * 4] + m1 * inverse[n + s * 4 + 1] + m2 * inverse[n + s * 4 + 2] + (s === 3 ? world[o + r + 3] : 0);
      }
    }
  }
  // Arms that hold something: the right one lifts an umbrella as if it were a phone, the left one hangs down with a bag.
  const arm = (side) => joints.flatMap((n, i) => (new RegExp(`_${side}_(UpperArm|Forearm|Hand)`).test(n) ? [i] : [])), ARM = { L: arm('L'), R: arm('R') };
  const FINGERS = joints.flatMap((n, i) => (/Finger/.test(n) ? [i] : [])), LOOK = joints.flatMap((n, i) => (/Neck|Head/.test(n) ? [i] : []));
  const fist = ['L', 'R'].reduce((o, side) => ({ ...o, [side]: joints.flatMap((n, i) => (new RegExp(`_${side}_Finger[1-4]`).test(n) ? [[i, /\d\d$/.test(n) ? 0.72 : 0.6]] : [])) }), {});
  const HOLD = {};
  for (const sex of ['f', 'm']) for (const [side, clip, t] of [['R', 'phone1', 6], ['L', 'idle1', 1]]) { sample(clips[`${sex}_${clip}`], t, A, ha, 1); HOLD[sex + side] = A.slice(); }
  function take(q, from, list, share) { // these joints as they are in another pose
    for (const j of list) {
      const i = j * 4, v = (q[i] * from[i] + q[i + 1] * from[i + 1] + q[i + 2] * from[i + 2] + q[i + 3] * from[i + 3] < 0 ? -1 : 1) * share;
      for (let c = 0; c < 4; c++) q[i + c] = q[i + c] * (1 - share) + from[i + c] * v;
    }
  }
  /** Bends the fingers of a hand about their z: 0 straight, 1 a fist. */
  function curl(q, side, share) {
    for (const [j, half] of fist[side]) { q[j * 4] = q[j * 4 + 1] = 0; q[j * 4 + 2] = Math.sin(half * share); q[j * 4 + 3] = Math.cos(half * share); }
  }
  const loose = joints.flatMap((n, i) => { const [, k, end] = /_Finger([1-4])(\d?)$/.exec(n) ?? []; return k ? [[i * 4, end ? 0.2 + 0.05 * k : 0.04 + 0.05 * k]] : []; });
  /** A hand that hangs down curls by itself, the little finger most; in the recorded walks the women's are nearly straight, the men's half bent. */
  function relax(q, share) {
    for (const [i, half] of loose) {
      const s = Math.sin(half * share), c = Math.cos(half * share), x = q[i], y = q[i + 1], z = q[i + 2], w = q[i + 3];
      q[i] = x * c + y * s; q[i + 1] = y * c - x * s; q[i + 2] = z * c + w * s; q[i + 3] = w * c - z * s;
    }
  }
  function hold(q, sex, side, share) {
    take(q, HOLD[sex + side], ARM[side], share);
    curl(q, side, 1);
  }
  // Both hands on the handle of a pram, wherever the body sways: two bones and a target for each arm.
  const V = () => new THREE.Vector3(), at = joints.map(V), turned = joints.map(() => new THREE.Quaternion());
  const own = new THREE.Quaternion(), sole = new THREE.Quaternion(), swing = new THREE.Quaternion(), goal = V(), bent = V(), way = V(), side = V(), from = V(), to = V();
  const find = (s, name) => joints.findIndex((n) => n.endsWith(`_${s}_${name}`)), LIMB = ['L', 'R'].map((s) => ({ s, list: ['UpperArm', 'Forearm', 'Hand'].map((n) => find(s, n)) }));
  const lineage = LIMB.map(({ list }) => { const up = []; for (let j = list[2]; j >= 0; j = parent[j]) up.unshift(j); return up; });
  function locate(j, q, h, offset) {
    const p = parent[j];
    own.fromArray(q, j * 4).normalize();
    if (p < 0) { at[j].fromArray(h); turned[j].copy(own); return; }
    at[j].fromArray(offset, j * 3).applyQuaternion(turned[p]).add(at[p]); turned[j].copy(turned[p]).multiply(own);
  }
  const settle = (j, q) => { turned[j].premultiply(swing); own.copy(turned[parent[j]]).invert().multiply(turned[j]).toArray(q, j * 4); };
  /** size: how much larger than a body of size 1 this one is, in its own metres; higher: than usual, the handle. */
  function push(q, h, e, size, higher) {
    for (const i of [0, 1]) reach(q, h, e, i, (out) => goal.set(out * GRIP.half, GRIP.y + higher + 0.04, GRIP.z - 0.075).multiplyScalar(size), 1.2); // the wrist, behind and above what the fingers hold
  }
  /** One hand on a suitcase; stand: 0 pulled along behind, 1 upright beside its owner. */
  function pull(q, h, e, size, stand) {
    const t = stand * stand * (3 - 2 * stand), mix = (i) => HAND.pull[i] + (HAND.stand[i] - HAND.pull[i]) * t;
    reach(q, h, e, 1, (out) => goal.set(out * -HAND.x, mix(0) + 0.075 - 0.03 * t, mix(1) + 0.03 - 0.1 * t).multiplyScalar(size), 0.5 + 0.7 * t);
  }
  /** Bends an arm or a leg so that its end comes to `goal`; `side`: to which side of the straight way the joint between goes. */
  function fold(q, h, offset, first, middle, end) {
    const S = at[first], E = at[middle], W = at[end], a = S.distanceTo(E), b = E.distanceTo(W);
    way.subVectors(goal, S);
    const l = Math.min(way.length(), (a + b) * 0.995), along = (a * a - b * b + l * l) / (2 * l);
    way.normalize(); goal.copy(S).addScaledVector(way, l);
    side.addScaledVector(way, -side.dot(way)).normalize();
    bent.copy(S).addScaledVector(way, along).addScaledVector(side, Math.sqrt(Math.max(0, a * a - along * along)));
    swing.setFromUnitVectors(from.subVectors(E, S).normalize(), to.subVectors(bent, S).normalize()); settle(first, q);
    locate(middle, q, h, offset); locate(end, q, h, offset);
    swing.setFromUnitVectors(from.subVectors(W, E).normalize(), to.subVectors(goal, E).normalize()); settle(middle, q);
  }
  /** Bends arm i so that its wrist comes to where aim() puts `goal`. */
  function reach(q, h, { offset }, i, aim, palm) {
    const { s, list: [shoulder, elbow, hand] } = LIMB[i];
    for (const j of lineage[i]) locate(j, q, h, offset);
    const out = Math.sign(at[shoulder].x);
    aim(out);
    side.set(out * 0.35, -1, -0.25); // elbows down and a little out
    fold(q, h, offset, shoulder, elbow, hand);
    swing.setFromAxisAngle(to, out * palm); settle(elbow, q); // palms down
    curl(q, s, 1);
  }
  // How somebody sits on a bench, made from the recorded ways of sitting: hands on the thighs in all of them, which gives a row of benches away.
  const joint = (name) => joints.indexOf(`Bip01_${name}`), BACK = joint('Spine1'), NECK = joint('Neck'), KNEE = [joint('L_Calf'), joint('R_Calf')], THIGH = joint('R_Thigh'), HIP = [joint('L_Thigh'), THIGH], FEET = [joint('L_Foot'), joint('R_Foot')], FOOT = FEET[1];
  const ancestry = (j) => { const up = []; for (; j >= 0; j = parent[j]) up.unshift(j); return up; }, SPINE = [BACK, NECK, joint('Spine'), joint('Head')].map(ancestry), LEGS = [...new Set(KNEE.flatMap(ancestry))], X = V().set(1, 0, 0), Y = V().set(0, 1, 0);
  /** Turns the upper body (i: 0), the head and with it the shoulders (1), all from the hips up (2) or the head alone (3) about an axis of the body; everything above goes along. */
  function bend(q, h, { offset }, i, axis, angle) {
    for (const j of SPINE[i]) locate(j, q, h, offset);
    swing.setFromAxisAngle(axis, angle); settle(SPINE[i].at(-1), q);
  }
  /** Looks to the side: the skull does most of it. The shoulders hang from the neck and turn only a little. */
  function turnHead(q, h, e, yaw) { bend(q, h, e, 1, Y, 0.3 * yaw); bend(q, h, e, 3, Y, 0.7 * yaw); }
  const chance = (p, k) => (p.seed * k) % 1;
  const crosses = (p, e) => e.look[2] !== 'SKIRT' && !e.child && chance(p, 17.3) < 0.4, texting = (g, p) => g.members.length < 2 && chance(p, 23.9) < 0.42;
  const bowed = (g, p, e) => g.members.length < 2 && !crosses(p, e) && !texting(g, p) && chance(p, 41.7) < 0.5; // forearms on the thighs
  const GRASP = LIMB.map(({ s }) => fist[s].map(([j]) => j));
  const lap = [V(), V()], C = new Float32Array(J * 4); // where the wrists of the one at hand rest
  /** Lays hand i in the lap, or only partly. */
  function rest(q, h, e, i, share, palm) {
    C.set(q); reach(C, h, e, i, () => goal.copy(lap[i]), palm); take(q, C, ARM[LIMB[i].s], share);
  }
  /** Moves both feet of somebody who sits forwards (m), as flat on the ground as they were; the knees give. */
  function stretch(q, h, { offset }, far) {
    for (const i of [0, 1]) {
      for (const j of LEGS) locate(j, q, h, offset);
      locate(FEET[i], q, h, offset); sole.copy(turned[FEET[i]]);
      const H = at[HIP[i]], K = at[KNEE[i]], F = at[FEET[i]], leg = 0.994 * (H.distanceTo(K) + K.distanceTo(F));
      goal.copy(F); goal.z = Math.min(F.z + far, Math.max(F.z, H.z + Math.sqrt(Math.max(0, leg * leg - (F.x - H.x) ** 2 - (F.y - H.y) ** 2)))); // not further than the leg reaches along the ground
      side.subVectors(K, H);
      fold(q, h, offset, HIP[i], KNEE[i], FEET[i]);
      own.copy(turned[KNEE[i]]).invert().multiply(sole).toArray(q, FEET[i] * 4);
    }
  }
  /** Lifts the hands of somebody who sits out of the thighs: the recorded people had others, and the arms of ours are as long as they are. */
  function onThighs(q, h, { offset, thigh }, share, s, step) {
    const { smoothstep, clamp } = THREE.MathUtils;
    for (const j of LEGS) locate(j, q, h, offset);
    for (const [i, { list: [shoulder, elbow, hand] }] of LIMB.entries()) {
      for (const j of lineage[i]) locate(j, q, h, offset);
      let up = 0;
      for (const along of [0, 0.045, 0.09]) for (const l of [0, 1]) { // wrist, palm and the roots of the fingers, over either leg
        const H = at[HIP[l]], K = at[KNEE[l]];
        to.set(along, 0, 0).applyQuaternion(turned[hand]).add(at[hand]); way.subVectors(K, H);
        const t = from.subVectors(to, H).dot(way) / way.lengthSq();
        const k = clamp(t, 0, 1) * (thigh.length - 1), n = Math.min(thigh.length - 2, k | 0), r = thigh[n] + (thigh[n + 1] - thigh[n]) * (k - n) + 0.018; // half a hand
        const aside = to.x - H.x - way.x * t, high = to.y - H.y - way.y * t;
        // Less and less past the hip, the knee and the side of the leg, or a hand that rests there jumps up and down with every breath.
        const over = smoothstep(t, -0.12, 0.05) * (1 - smoothstep(t, 0.95, 1.1)) * (1 - smoothstep(Math.abs(aside), 0.7 * r, r)) * smoothstep(high, -0.1, -0.04);
        if (over > 0) up = Math.max(up, (Math.sqrt(r * r - aside * aside) - high) * over);
      }
      up = s.raise[i] = s.raise[i] < 0 ? up : s.raise[i] + (up - s.raise[i]) * Math.min(1, step * (up > s.raise[i] ? 12 : 5)); // up sooner than down: a hand that swings over the leg must not go through it
      if (up < 0.0005) continue;
      sole.copy(turned[hand]); goal.copy(at[hand]); goal.y += up * share; side.subVectors(at[elbow], at[shoulder]);
      fold(q, h, offset, shoulder, elbow, hand);
      own.copy(turned[elbow]).invert().multiply(sole).toArray(q, hand * 4);
    }
  }
  function sitting(q, h, g, p, e) {
    const { offset } = e;
    for (const i of [0, 1]) { for (const j of lineage[i]) locate(j, q, h, offset); lap[i].copy(at[LIMB[i].list[2]]); }
    if (g.members.length > 1) { // towards each other; model and member count their sides the opposite way
      const to = Math.sign(p.side);
      bend(q, h, e, 0, Y, to * (0.12 + 0.2 * chance(p, 9.1))); turnHead(q, h, e, to * 0.42);
    } else if (bowed(g, p, e)) { bend(q, h, e, 0, X, 0.62 + 0.16 * chance(p, 9.1)); bend(q, h, e, 1, X, -0.45); }
    else bend(q, h, e, 0, X, -0.16 * chance(p, 9.1)); // against the back of the bench
    for (const j of LEGS) locate(j, q, h, offset);
    const [L, R] = KNEE;
    if (crosses(p, e)) { // the right knee over the left one, the foot in the air
      goal.copy(at[L]); goal.y += 0.125; goal.x -= 0.01; goal.z += 0.03;
      swing.setFromUnitVectors(from.subVectors(at[R], at[THIGH]).normalize(), to.subVectors(goal, at[THIGH]).normalize()); settle(THIGH, q);
      locate(R, q, h, offset); locate(FOOT, q, h, offset);
      swing.setFromUnitVectors(from.subVectors(at[FOOT], at[R]).normalize(), to.set(0.3, -1, 0.42).normalize()); settle(R, q);
      const x = at[R].x, y = at[R].y, z = at[R].z;
      for (const i of [0, 1]) { lap[i].set(x + (i ? -0.01 : 0.09), y + 0.085, z - 0.1 - i * 0.07); rest(q, h, e, i, 1, 1.2); }
    } else if (bowed(g, p, e)) {
      const y = (at[L].y + at[R].y) / 2, z = (at[L].z + at[R].z) / 2, x = (at[L].x + at[R].x) / 2;
      for (const i of [0, 1]) reach(q, h, e, i, (out) => goal.set(x + out * 0.07, y + 0.1, z + 0.02), 0.5);
    } else for (const i of [0, 1]) rest(q, h, e, i, 1, 0); // the hands stay where they were when the back moves
  }
  // At a table: a forearm on it, a hand by the glass, and now and then a sip. Tableware.js notes in p.glass where the glass stands, in the world.
  const palms = [0, 0], HEAD = joint('Head'), SKULL = ancestry(HEAD), cup = V(), lips = V(), hips = V(), ease = (k) => k * k * (3 - 2 * k), SIP = 3.6;
  const LEAN = { back: [-0.05, -0.09], folded: [0.08, 0.16], chin: [0.36, 0.16], upright: [0.08, 0.16] }, TAKE = 0.8, SLIDE = 0.08; // forwards at least, and up to so much more (radians); seconds from the lap to the glass; m
  function atTable(q, h, g, p, e, x, y, z, turn, step, alone) {
    const s = p.scan, { glass } = p, sin = Math.sin(turn), cos = Math.cos(turn), dx = glass.x - x, dz = glass.z - z;
    palms[0] = palms[1] = s.lift = 0;
    for (const i of [0, 1]) { for (const j of lineage[i]) locate(j, q, h, e.offset); lap[i].copy(at[LIMB[i].list[2]]); }
    if (chance(p, 29.3) < 0.15) return; // hands in the lap
    const m = chance(p, 47.9), manner = m < 0.3 ? 'back' : m < 0.45 ? 'folded' : m < 0.6 && !alone ? 'chin' : 'upright', back = manner === 'back', chin = manner === 'chin'; // who is alone looks at a phone
    cup.set(dx * cos - dz * sin, glass.y - y, dx * sin + dz * cos).divideScalar(s.scale);
    const i = cup.x < 0 ? 1 : 0, out = i ? -1 : 1, tall = DRINK_TALL[p.meal.drink] / s.scale, every = 24 + 22 * chance(p, 5.7), early = back ? TAKE : 0, end = SIP + 2 * early;
    if (s.sip > 0) { s.sip += step; if (s.sip > end) s.sip = 0; }
    else if (s.say === 0 && !(alone && i) && speaker(g) !== p && (seconds.value + p.seed * 97) % every < 0.4) s.sip = 0.001;
    const w = ease(Math.max(0, Math.min(1, (s.sip - early) / 1.1, (end - early - s.sip) / 1.1))); // how far the glass is on its way to the lips
    s.lift = w;
    const near = back ? ease(Math.max(0, Math.min(1, s.sip / TAKE, (end - s.sip) / TAKE))) : 1; // who leans back has the hands in the lap, and comes forward for a sip
    const [least, more] = LEAN[manner], lean = (least + more * chance(p, 9.1)) * (back ? 1 - near : 1) + (back ? 0.2 * near : 0);
    if (chin) { // from the hips up; the thighs hang from the spine, but stay on the chair
      for (const j of LEGS) locate(j, q, h, e.offset);
      hips.copy(at[HIP[0]]); bend(q, h, e, 2, X, lean);
      for (const j of LEGS) locate(j, q, h, e.offset);
      hips.sub(at[HIP[0]]); h[0] += hips.x; h[1] += hips.y; h[2] += hips.z;
      for (const j of HIP) { for (const l of LEGS) locate(l, q, h, e.offset); swing.setFromAxisAngle(X, -lean); settle(j, q); }
    } else bend(q, h, e, 0, X, lean);
    if (back) { h[2] += SLIDE; for (const l of lap) l.z += SLIDE; } // forwards on the seat, or the shoulders would go through the back of the chair
    if (!alone) bend(q, h, e, 1, X, -0.12 - Math.max(0, lean)); // eyes on the others, not on the table
    const f = chance(p, 53.1), far = f < 0.35 ? -0.12 : f < 0.6 ? 0.09 : 0; // feet under the chair, or stretched out
    if (far) stretch(q, h, e, far);
    if (w > 0) {
      for (const j of SKULL) locate(j, q, h, e.offset);
      lips.copy(at[HEAD]); lips.y += 0.005 - tall; lips.z += 0.155;
      cup.lerp(lips, w);
      const up = (glass.up ||= [0, 0, 0]); glass.when = seconds.value;
      up[0] = x + (cup.x * cos + cup.z * sin) * s.scale; up[1] = y + cup.y * s.scale; up[2] = z + (cup.z * cos - cup.x * sin) * s.scale;
    }
    goal.set(cup.x + out * (0.05 + 0.03 * w), cup.y + Math.min(0.07, tall * 0.6) * (1 - w) + (tall * 0.5 - 0.12) * w, cup.z - 0.09 + 0.12 * w);
    lap[i].lerp(goal, near); palms[i] = 0.3 * near; // raised, the hand points up from the wrist
    const down = Math.max(w, ease(s.say)); // the fist leaves the chin for a sip and to speak
    if (!back) { // the other hand
      lap[1 - i].set(-out * (0.05 + 0.06 * chance(p, 3.3)), (glass.y - y) / s.scale + 0.035, glass.far / s.scale - 0.27); palms[1 - i] = 1.2;
      if (manner === 'folded') lap[1 - i].x = out * 0.06; // across, before the arm with the glass
      else if (chin) { // on the elbow, the fist under the chin
        for (const j of SKULL) locate(j, q, h, e.offset);
        lips.copy(at[HEAD]); lips.x -= out * 0.02; lips.y -= 0.14; lips.z += 0.05; lap[1 - i].lerp(lips, 1 - down); palms[1 - i] = 1.2 - 1.8 * (1 - down);
      }
    }
    if (!chin) { // short arms: they lean in as far as is missing to the glass
      const [shoulder, elbow, hand] = LIMB[i].list;
      for (const j of lineage[i]) locate(j, q, h, e.offset);
      const short = at[shoulder].distanceTo(lap[i]) - 0.99 * (at[shoulder].distanceTo(at[elbow]) + at[elbow].distanceTo(at[hand]));
      if (short > 0) {
        const extra = Math.min(0.4, short / 0.4) * near;
        bend(q, h, e, 0, X, extra);
        if (!alone) bend(q, h, e, 1, X, -extra);
      }
    }
    for (const k of [0, 1]) rest(q, h, e, k, 1, palms[k]);
    if (near > 0) { C.set(q); curl(C, LIMB[i].s, 0.55); take(q, C, GRASP[i], near); } // round the glass
    if (chin) curl(q, LIMB[1 - i].s, 0.9 * (1 - down));
  }
  /** Hand i in the trouser pocket: the wrist at the opening, the hand down inside the leg, where the cloth hides it. */
  function pocket(q, h, e, i, share, k) {
    const { s, list: [, elbow, hand] } = LIMB[i], thigh = HIP[i];
    for (const j of LEGS) locate(j, q, h, e.offset);
    lap[i].copy(at[thigh]); lap[i].x += (i ? -1 : 1) * 0.04 * k; lap[i].y += 0.015 * k; lap[i].z += 0.005 * k;
    C.set(q); reach(C, h, e, i, () => goal.copy(lap[i]), 0);
    for (const j of lineage[i]) locate(j, C, h, e.offset);
    swing.setFromUnitVectors(from.subVectors(at[hand], at[elbow]).normalize(), to.set(i ? 0.12 : -0.12, -1, 0.05).normalize()); settle(hand, C);
    take(q, C, ARM[s], share);
  }
  /** What the hands of somebody who just stands there do: folded arms, in the pockets, or nothing. */
  function idling(q, h, p, e, share) {
    const way = chance(p, 31.7), skirt = e.look[2] === 'SKIRT', k = e.tall / 1.75;
    if (e.child || way > (skirt ? 0.4 : 0.66)) return;
    if (way < 0.3 || skirt) {
      lap[0].set(-0.03, 1.13, 0.2).multiplyScalar(k); lap[1].set(0.03, 1.17, 0.235).multiplyScalar(k);
      for (const i of [0, 1]) rest(q, h, e, i, share, 0.9);
    } else for (const i of way < 0.52 ? [0, 1] : [way < 0.59 ? 0 : 1]) {
      pocket(q, h, e, i, share, k);
    }
  }
  const TALKING = [...ARM.L, ...ARM.R, ...FINGERS], speaker = (g) => g.members[Math.floor(seconds.value / 7 + g.id * 0.37) % g.members.length];
  function stance(g, p, sex) {
    const n = (k) => 1 + Math.floor(((p.seed * 1.37) % 1) * k);
    if (g.mode === 'sit') return `${sex}_sit${n(set.sits)}`;
    if (p.pose === 2 || (g.mode === 'stand' && g.members.length > 1)) { // they take turns to talk
      return speaker(g) === p ? `${sex}_talk${n(set.talks)}` : `${sex}_listen${n(set.listens)}`;
    }
    if (!p.pram && !p.luggage && (p.pose === 1 || g.pause > 1)) return `${sex}_phone1`;
    return `${sex}_idle${n(set.idles)}`;
  }

  // Whoever has the rider in front of them, within NOTICE metres, may look for a moment, and again after a while: the eyes first, then the head.
  const NOTICE = 14, GREET = 5, glance = [0, 0]; // GREET: for a visitor on foot, so that they look when they pass and not long before
  /** Where the rider is for somebody at x, z who faces h: to the left (radians), or null when there is nothing to see. */
  function riderSeen(x, z, h) {
    const { position } = ctx.player, dx = position.x - x, dz = position.z - z;
    if (ctx.mode !== 'ride' || dx * dx + dz * dz > (ctx.player.walking ? GREET : NOTICE) ** 2) return null;
    const yaw = Math.atan2(dx * Math.cos(h) - dz * Math.sin(h), dx * Math.sin(h) + dz * Math.cos(h));
    return Math.abs(yaw) < 1.35 ? yaw : null;
  }
  /** s.heeds: seconds they go on looking; s.bored: seconds until they may look again; s.turn: how far the head is turned (radians). */
  function heed(s, step, yaw, looks) { // looks: 1 to the left or -1 to the right before they cross
    s.heeds -= step; s.bored -= step;
    if (looks) { s.heeds = 0; s.turn += (looks - s.turn) * Math.min(1, step * 6); return; }
    if (yaw === null) s.heeds = 0;
    else if (s.bored < 0) { s.bored = 7 + Math.random() * 8; if (Math.random() < (ctx.player.walking ? 0.8 : 0.65)) s.heeds = 1.4 + Math.random() * 2.2; }
    s.turn += ((s.heeds > 0 ? Math.max(-0.85, Math.min(0.85, yaw * 0.75)) : 0) - s.turn) * Math.min(1, step * 5);
  }
  /** The face, once the bones of this row are written: the eyes find the rider from where the head now is. */
  function express(s, g, p, x, y, z, h, step, phone) {
    const { e } = s, talks = s.say > 0.5 || s.clip.includes('_talk');
    let look = null;
    if (phone) { glance[0] = 0; glance[1] = 0.32; look = glance; }
    else if (s.heeds > 0) {
      const { position } = ctx.player, dx = (position.x - x) / s.scale, dz = (position.z - z) / s.scale, sin = Math.sin(h), cos = Math.cos(h);
      look = lookFrom(data, s.row * WIDE * 4 + HEAD * 12, e.tall, dx * cos - dz * sin, (position.y + 1.6 - y) / s.scale, dx * sin + dz * cos, glance);
    }
    const friendly = 0.05 + 0.25 * chance(p, 19.9) + (g.members.length > 1 && !phone ? 0.2 : 0) + (s.heeds > 0 ? 0.35 * chance(p, 7.7) : 0);
    moveFace((s.face ??= createFace()), step, look, talks ? 1 : 0, friendly, data, faceAt(s.row, J));
  }

  // On a bike (cyclists.js): hips on the saddle, feet on the pedals, hands on the grips, in the measures the bike is built in.
  const PEDAL = 0.02, BALL = 0.13, HIPS = [BIKE.saddle.y + 0.085, BIKE.saddle.z - 0.04], soles = [V(), V()].map((ankle) => ({ ankle, turn: new THREE.Quaternion() })); // m: half a pedal; from the ankle to the ball of the foot; the hip joints, up and ahead
  function riding(q, h, r, e, yaw) { // yaw: how far the head is turned
    const { offset } = e, k = e.tall / 1.75, { stand, sport } = r, lerp = THREE.MathUtils.lerp, lean = lerp(0.19 + 0.3 * sport, 0.22, stand);
    for (const j of LEGS) locate(j, q, h, offset);
    for (const i of [0, 1]) { locate(FEET[i], q, h, offset); soles[i].ankle.copy(at[FEET[i]]); soles[i].turn.copy(turned[FEET[i]]); } // flat on the ground, here
    swing.setFromAxisAngle(X, 0.5 * lean); own.fromArray(q, 0).premultiply(swing).toArray(q, 0); // the whole pelvis tips on the saddle
    const round = 0.14 * (1 - stand); // no straight back
    bend(q, h, e, 2, X, 0.2 * lean); bend(q, h, e, 0, X, 0.3 * lean + round);
    bend(q, h, e, 1, X, -0.85 * (lean + round)); // the head stays up
    turnHead(q, h, e, yaw); // before the hands take hold: the shoulders go along
    for (const j of LEGS) locate(j, q, h, offset);
    hips.addVectors(at[HIP[0]], at[HIP[1]]).multiplyScalar(0.5);
    h[0] += 0.008 * Math.sin(r.crank) * (1 - stand) - hips.x; h[1] += lerp(HIPS[0], 0.89, stand) * k - hips.y; h[2] += lerp(HIPS[1], 0.02, stand) * k - hips.z;
    for (const i of [0, 1]) {
      const out = i ? -1 : 1, a = r.crank + i * Math.PI, down = i ? 0 : stand, pitch = (0.16 + 0.14 * Math.cos(a - 0.9)) * (1 - down), { ankle, turn } = soles[i], c = Math.cos(pitch), s = Math.sin(pitch);
      goal.set(out * BIKE.pedal * k, (BIKE.crank.y + BIKE.crank.r * Math.cos(a) + PEDAL) * k + ankle.y * c + BALL * k * s, (BIKE.crank.r * Math.sin(a) - BALL * c) * k + ankle.y * s);
      if (down) goal.lerp(from.set(0.2 * k, ankle.y, 0.06 * k), down); // the left one on the ground
      for (const j of LEGS) locate(j, q, h, offset);
      locate(FEET[i], q, h, offset);
      side.set(out * 0.1, 0, 1);
      fold(q, h, offset, HIP[i], KNEE[i], FEET[i]);
      sole.setFromAxisAngle(X, pitch).multiply(turn);
      own.copy(turned[KNEE[i]]).invert().multiply(sole).toArray(q, FEET[i] * 4);
      reach(q, h, e, i, () => goal.set(out * BIKE.grip.x, BIKE.grip.y + 0.04, BIKE.grip.z - 0.075).multiplyScalar(k), 1.2);
    }
  }
  const ALONE = { members: [null] }, onHead = new THREE.Matrix4(), helmetAt = new THREE.Matrix4();

  let frame = 0, dt = 0, moved = false, open = false; // open: this frame's people are drawn, riders may join them
  // sky-contact.js puts a soft shadow under everybody listed here, and traffic.js stops for them.
  const feet = Object.assign(new THREE.Object3D(), { name: 'people-scanned', count: 0, instanceMatrix: { array: new Float32Array(ROWS * 16), count: ROWS } });
  feet.userData.bones = { joints, data, stride: WIDE * 4, get frame() { return frame; } }; // for tests/people-feet.mjs and cyclists.mjs
  /** Takes a row of bones for s, or keeps its own. Returns whether it has one. */
  function board(s) {
    if (s.row < 0) { if (!free.length) return false; s.row = free.pop(); s.raise[0] = s.raise[1] = -1; s.clip = null; holders.add(s); }
    s.seen = frame; s.wait += dt;
    return true;
  }
  const upload = (list, n) => { for (const a of list) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = n > 0; } };
  const levelAt = (e, d) => e.levels[Math.max(0, shapes.findIndex(([, far]) => d < far))];
  function clothe(level, i, s, gone, lx, lz) {
    const w = level.who.array; w[i * 4] = s.row; w[i * 4 + 1] = gone; w[i * 4 + 2] = lx; w[i * 4 + 3] = lz;
    const c = level.dye.array; c[i * 4] = s.dye[0]; c[i * 4 + 1] = s.dye[1]; c[i * 4 + 2] = s.carry; c[i * 4 + 3] = s.bagColour; level.hair.array[i] = s.dye[2];
  }
  return {
    everybody, cast, feet, reach: shapes.at(-1)[1],
    begin(step) { frame++; dt = step; moved = false; feet.count = 0; for (const e of everybody) for (const l of e.levels) l.n = 0; },
    /** Draws p, or returns false if there is no room (the built figure is drawn then). d: metres from the camera. */
    draw(g, p, x, y, z, h, d) {
      const s = p.scan, { e } = s, level = levelAt(e, d), fresh = s.row < 0;
      if (level.n === ROOM || !board(s)) return false;
      const every = d < set.often[0] ? 1 : d < set.often[1] ? 2 : 3;
      if (fresh || (frame + s.row) % every === 0) {
        const want = stance(g, p, e.sex), step = s.wait; s.wait = 0;
        if (want !== s.clip) { s.was = fresh ? null : s.clip; s.clip = want; s.mix = s.was ? 0 : 1; }
        s.mix = Math.min(1, s.mix + step * 2.2);
        const leg = e.leg, t = seconds.value + p.seed * 7, up = g.mode === 'sit' ? g.up : 0, go = g.run ? 1 : Math.min(1, g.v / 0.75);
        if (up < 1 && go < 1) {
          sample(clips[s.clip], t, A, ha, leg);
          if (s.mix < 1 && s.was) { sample(clips[s.was], t, B, hb, leg); blend(A, ha, B, hb, 1 - s.mix * s.mix * (3 - 2 * s.mix)); }
          if (g.bench) sitting(A, ha, g, p, e); else if (g.table && p.glass) atTable(A, ha, g, p, e, x, y, z, h, step, g.members.length < 2);
        } else sample(clips[`${e.sex}_idle1`], t, A, ha, leg);
        if (up > 0 && up < 1) { sample(clips[`${e.sex}_idle1`], t, B, hb, leg); blend(A, ha, B, hb, up); }
        if (go > 0.02 && (g.mode !== 'sit' || up > 0.5)) {
          const clip = clips[g.run ? `${e.sex}_run1` : s.walk], way = clip.way * (leg / clip.leg) * s.scale;
          const far = ((g.phase / (Math.PI * 2)) * (g.run ? 2 : STRIDE)) / way + p.seed;
          sample(clip, far * clip.seconds, B, hb, leg); blend(A, ha, B, hb, go);
          if (!g.run && g.hurry > 0.01) { // over the street at red: the same way in the steps of a runner
            const fast = clips[`${e.sex}_run1`];
            sample(fast, (((g.phase / (Math.PI * 2)) * STRIDE) / (fast.way * (leg / fast.leg) * s.scale) + p.seed) * fast.seconds, B, hb, leg); blend(A, ha, B, hb, g.hurry * go);
          }
          if (!g.run) relax(A, go * (1 - g.hurry) * (e.sex === 'm' ? 0.25 + 0.4 * chance(p, 61.7) : 0.6 + 0.5 * chance(p, 61.7))); // runners have fists
          if (!g.run) bend(A, ha, e, 1, X, go * ((e.sex === 'm' ? -0.11 : 0) + 0.12 * (chance(p, 41.3) - 0.5))); // in every recorded walk the men look 7 to 9 degrees down; and nobody holds the head quite like the next
        }
        // At a café table or on a bench: the arms talk while the rest sits; whoever is alone looks at a phone, on a bench not everybody.
        const talks = (g.table || (g.bench && up === 0)) && g.members.length > 1 && speaker(g) === p && !s.sip, texts = g.table ? g.members.length < 2 : g.bench && up < 0.5 && texting(g, p);
        const lift = (g.table && s.lift) || 0;
        s.say = Math.max(0, Math.min(1, s.say + step * (talks ? 1.6 : -1.6)));
        if (s.say > 0) {
          const k = s.say * s.say * (3 - 2 * s.say);
          sample(clips[`${e.sex}_talk${1 + Math.floor(((p.seed * 1.37) % 1) * set.talks)}`], t, B, hb, leg);
          take(A, B, TALKING, k); take(A, B, LOOK, k * 0.6);
          if (g.bench || p.glass) for (const i of [0, 1]) {
            for (const j of lineage[i]) locate(j, A, ha, e.offset);
            const hand = at[LIMB[i].list[2]];
            if (g.table && palms[i]) { // recorded in the air, where the table is now: the hand goes up from the table as far as it goes up there
              const high = k * k * Math.max(0, Math.min(1, (hand.y - 0.66) / 0.14));
              lap[i].x += (hand.x - lap[i].x) * 0.5 * high; lap[i].y += 0.17 * high; lap[i].z -= 0.05 * high;
              rest(A, ha, e, i, 1 - up, palms[i] * k * (1 - 0.7 * high)); // k: at first the palm is still as atTable turned it
              continue;
            }
            const low = Math.max(0, Math.min(1, (lap[i].y + 0.2 - hand.y) / 0.17)); // an arm that would hang down goes back to the lap
            if (low) rest(A, ha, e, i, low * low * (3 - 2 * low) * (1 - up) * Math.min(1, 3 * k), 0);
          }
        }
        if (texts) { const k = g.table ? 1 : 1 - 2 * up; sample(clips[`${e.sex}_phone1`], t, B, hb, leg); take(A, B, ARM.R, k); take(A, B, LOOK, 0.8 * k * (1 - lift)); } // the head comes up for a sip
        // Whoever stands and listens or waits.
        const idle = g.mode !== 'sit' && go < 0.3 && !p.pram && !p.luggage && s.bag !== TOTE && /_(idle|listen)/.test(s.clip);
        s.idle = Math.max(0, Math.min(1, s.idle + step * (idle ? 1.1 : -1.8)));
        if (s.idle > 0) idling(A, ha, p, e, ease(s.idle));
        const rain = wet.value > 0.5 && p.flags & 16 && g.mode !== 'sit';
        if (rain) hold(A, e.sex, 'R', 1);
        if (s.bag === TOTE && (g.mode !== 'sit' || up >= 0.5)) hold(A, e.sex, 'L', 0.6);
        if (p.pram) push(A, ha, e, p.size / s.scale, p.pram.hands);
        if (p.luggage) pull(A, ha, e, p.size / s.scale, p.luggage.stand);
        const phone = texts || (s.clip.endsWith('phone1') && go < 0.5);
        s.carry = (s.bag ? 1 << (s.bag - 1) : 0) | (g.mode === 'sit' && up < 0.5 ? DOWN : 0) | (rain ? 1 << (UMBRELLA - 1) : phone ? 1 << (PHONE - 1) : 0) | (((p.seed * 3.3) % 1) * 8 << 6);
        if (d < NOTICE + 6) { heed(s, step, phone || s.sip || rain ? null : riderSeen(x, z, h), g.looks); if (Math.abs(s.turn) > 0.004) turnHead(A, ha, e, s.turn); }
        // The arms hang from the neck: who has turned it to the phone or the rider puts the hands back on the table.
        if (g.table && p.glass && up < 1) for (const i of [0, 1]) if (palms[i] && !(texts && i)) rest(A, ha, e, i, 1 - up, 0);
        if (g.mode === 'sit' && up < 1) onThighs(A, ha, e, 1 - up, s, step); else s.raise[0] = s.raise[1] = -1;
        write(s.row, A, ha, e); moved = true;
        if (e.lives && d < shapes[0][1] + 1) express(s, g, p, x, y, z, h, step, phone && lift < 0.5);
      }
      const m = level.mesh.instanceMatrix.array, i = level.n++, o = i * 16, sin = Math.sin(h) * s.scale, cos = Math.cos(h) * s.scale;
      m[o] = cos; m[o + 1] = 0; m[o + 2] = -sin; m[o + 3] = 0; m[o + 4] = 0; m[o + 5] = s.scale; m[o + 6] = 0; m[o + 7] = 0;
      m[o + 8] = sin; m[o + 9] = 0; m[o + 10] = cos; m[o + 11] = 0; m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
      clothe(level, i, s, 1 - g.shown * (1 - p.gone), g.lx - x, g.lz - z);
      if (feet.count < ROWS) { const f = feet.instanceMatrix.array, q = feet.count++ * 16; for (let k = 0; k < 16; k++) f[q + k] = m[o + k]; }
      return true;
    },
    end() {
      for (const s of holders) if (frame - s.seen > 30) { free.push(s.row); s.row = -1; holders.delete(s); }
      if (moved) tex.needsUpdate = true;
      let n = 0;
      for (const e of everybody) for (const l of e.levels) {
        l.mesh.count = l.n; n += l.n;
        upload([l.mesh.instanceMatrix, l.who, l.dye, l.hair], l.n);
      }
      open = true;
      return n;
    },
    /** Draws r of cyclists.js, whom cast() has given a body, after end(); or returns false, and the built figure is drawn. matrix: of the bike, whose size r.size is. */
    ride(r, matrix, d) {
      const s = r.scan, { e } = s, level = levelAt(e, d), fresh = s.row < 0;
      if (!open || d >= shapes.at(-1)[1] || level.n === ROOM || !board(s)) return false;
      const every = d < set.often[1] ? 1 : 2; // legs that go round show every step
      if (fresh || (frame + s.row) % every === 0) {
        const step = s.wait, t = seconds.value + r.seed * 7; s.wait = 0; s.clip = 'ride';
        sample(clips[`${e.sex}_idle1`], t, A, ha, e.leg);
        if (d < NOTICE + 6) heed(s, step, riderSeen(r.x, r.z, r.h), 0);
        riding(A, ha, r, e, Math.max(-0.9, Math.min(0.9, s.turn + 0.4 * Math.sin((t + r.seed) * 0.4) * Math.sin((t + r.seed) * 0.17)))); // round them now and then
        s.carry = (s.bag ? 1 << (s.bag - 1) : 0) | (r.helmet ? HELMET : 0) | RIDES;
        write(s.row, A, ha, e); moved = true;
        if (e.lives && d < shapes[0][1] + 1) express(s, ALONE, r, r.x, r.height, r.z, r.h, step, false);
      }
      const i = level.n++, k = s.scale / r.size, m = level.mesh.instanceMatrix.array, o = i * 16;
      for (let c = 0; c < 16; c++) m[o + c] = matrix.elements[c] * (c < 12 ? k : 1);
      clothe(level, i, s, 1 - r.shown, r.lx - r.x, r.lz - r.z);
      if (r.helmet) {
        const b = s.row * WIDE * 4 + HEAD * 12;
        onHead.set(...data.subarray(b, b + 12), 0, 0, 0, 1);
        helmets.put(helmetAt.fromArray(m, o).multiply(onHead).multiply(onHead.makeTranslation(e.helmet)), r.seed, matrix.elements, 1 - r.shown, r.lx - r.x, r.lz - r.z);
      }
      return true;
    },
    /** After the last ride() of this frame. */
    rode() {
      if (moved) tex.needsUpdate = true;
      for (const e of everybody) for (const l of e.levels) if (l.mesh.count !== l.n) { l.mesh.count = l.n; upload([l.mesh.instanceMatrix, l.who, l.dye, l.hair], l.n); }
      helmets.end(); open = false;
    },
  };
}
