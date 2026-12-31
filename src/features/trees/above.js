// Trees from the air and in the distance: each is one card that faces the camera wherever it is, with a picture of the tree seen from about that
// height. The pictures are made like those of cards.js (docs/blender.md), so a tree keeps its shape, its colours and its shade when one takes over
// from the other. trees.js places and fades them.
import { IS_STEMLESS, IN_LEAVES, SHAPE_OF, SPECIES } from './close-up.js';
import { ABOVE_LEAVES, VIEWS } from './cards.js';
import { CLEAR } from '../../core/tall-fog.js';

export const UPS = [5, 22, 42, 66]; // degrees above the horizon that the pictures are taken from
export const ABOVE = ['materials/trees-above-colour.webp', 'materials/trees-above-sun.webp'];
const SQUARE = 13.6, MIDDLE = 6.15, CELL = 128; // metres that a picture covers, what height it has in its middle, pixels
/** What a tree fills of its square: half its width, its lower and upper end, m from the middle; a line per shape, by UPS. pack_pictures.py prints these. */
export const BOXES = [
  3.87, -6.53, 3.77, 3.87, -6.11, 3.98, 3.87, -5.04, 3.98, 3.87, -3.87, 3.98, // linden
  2.39, -6.21, 4.83, 2.39, -5.89, 4.72, 2.39, -4.83, 4.09, 2.39, -2.81, 3.24, // birch
  2.60, -6.53, 5.79, 2.60, -6.64, 5.47, 2.60, -6.32, 4.51, 2.71, -4.83, 2.81, // spruce
  4.72, -6.32, 3.34, 4.72, -5.89, 3.88, 4.72, -4.94, 4.72, 4.72, -4.19, 5.04, // linden-forked
  4.51, -6.21, 3.98, 4.51, -5.89, 4.19, 4.51, -5.47, 4.09, 4.41, -5.04, 3.88, // linden-full
  4.19, -6.32, 4.51, 4.19, -5.89, 4.51, 4.19, -4.83, 4.62, 4.19, -3.98, 4.51, // linden-oval
  3.77, -6.21, 4.09, 3.77, -5.89, 4.19, 3.77, -4.83, 4.30, 3.77, -3.34, 4.41, // pine
  4.41, -6.21, 4.94, 4.41, -5.89, 5.15, 4.41, -4.72, 4.83, 4.30, -3.77, 4.94, // woodland
];
const ROWS = UPS.length * SPECIES.length;
const between = (k) => { const m = (UPS[k] + UPS[k + 1]) / 2; return `smoothstep(${(m - 4).toFixed(1)}, ${(m + 4).toFixed(1)}, up)`; };

export function aboveGeometry(THREE) {
  const g = new THREE.BufferGeometry(), at = [-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(at.map(() => 1), 3));
  g.setIndex([0, 1, 3, 0, 3, 2]);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, MIDDLE, 0), SQUARE * 0.71);
  g.boundingBox = new THREE.Box3(new THREE.Vector3(-SQUARE / 2, 0, -SQUARE / 2), new THREE.Vector3(SQUARE / 2, SQUARE, SQUARE / 2));
  return g;
}

const HAZY = 0.5;
/** From high up one sees further than from the street. From CLEAR on fewer and fewer trees are drawn, at last this share of them, d m away; each is so much wider that a wood stays as closed (`spread`). */
export const hazy = (d) => Math.max(HAZY, Math.min(1, 1 - (d - CLEAR) / (2 * CLEAR)));

/** Turns the card to the camera and picks the pictures: two sides, two heights. Needs uBoxes. (cameraPosition: in the mirror image of the water it is another one.) */
export const ABOVE_VERTEX = `
  mat3 own = mat3(instanceMatrix);
  vec3 size = vec3(length(own[0]), length(own[1]), length(own[2])), toEye = normalize(cameraPosition - instanceMatrix[3].xyz - own[1] * ${MIDDLE.toFixed(2)});
  float up = degrees(asin(clamp(toEye.y, -1.0, 1.0))), shape = ${SHAPE_OF};
  float level = ${UPS.slice(1).map((_, k) => between(k)).join(' + ')};
  vLevels = vec2(floor(level), fract(level));
  int one = (int(shape) * ${UPS.length} + int(vLevels.x)) * 3, two = (int(shape) * ${UPS.length} + int(vLevels.x) + 1) * 3;
  vec3 box = vec3(uBoxes[one], uBoxes[one + 1], uBoxes[one + 2]);
  if (vLevels.y > 0.0) box = vec3(max(box.x, uBoxes[two]), min(box.y, uBoxes[two + 1]), max(box.z, uBoxes[two + 2]));
  if (${IS_STEMLESS}) box.y = max(box.y, ${(IN_LEAVES - MIDDLE).toFixed(2)} * cos(radians(up)) - 2.6 * sin(radians(up))); // the near side of its foot
  float spread = inversesqrt(clamp(1.0 - (distance(cameraPosition, instanceMatrix[3].xyz) - ${CLEAR.toFixed(1)}) / ${(2 * CLEAR).toFixed(1)}, ${HAZY}, 1.0));
  vec2 on = vec2(position.x * box.x, mix(box.y, box.z, position.y));
  vCard = on / ${SQUARE.toFixed(2)} + 0.5; vKind = iKind.x;
  vec3 across = normalize(vec3(toEye.z, 0.0, -toEye.x) + vec3(1e-5, 0.0, 0.0)), along = cross(toEye, across);
  vec3 off = own[1] * ${MIDDLE.toFixed(2)} + across * on.x * 0.5 * (size.x + size.z) * spread + along * on.y * length(vec2(size.y * along.y, size.x * spread * toEye.y));
  transformed = off * own / (size * size); // back into the tree's own axes
  vec2 side = normalize((toEye * own).xz / size.xz + 1e-5);
  float turn = fract(atan(side.y, side.x) / 6.2831853) * ${VIEWS}.0;
  vViews = vec3(floor(turn), mod(floor(turn) + 1.0, ${VIEWS}.0), smoothstep(0.35, 0.65, fract(turn)));
  vTurn = vec3(normalize(instanceMatrix[0].xz), shape);`;
export const ABOVE_METRES = `
  vMetres = vec3(on.x * 0.5 * (size.x + size.z), on.y * length(vec2(size.y * along.y, size.x * toEye.y)), iKind.y * 90.0);`; // for ABOVE_LEAVES

/**
 * Is the tree in the shade of a house or a hill? One answer for all of it, asked just above its top: there neither its own shadow nor that of
 * its neighbours reaches. Two corners of the crown are asked, so that it does not change in one go.
 */
export const ABOVE_SHADE_PARS = `varying float vShade;
#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
  uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
  uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * 2 ];
  uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * 2 ];
#endif`;
export const ABOVE_SHADE = `
  vShade = 0.0;
  #if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
    vec3 top = instanceMatrix[3].xyz + own[1] * 12.5;
    float ahead = -(viewMatrix * vec4(top, 1.0)).z;
    if (ahead < sunShadowCascade[1].y) {
      mat4 into = ahead < sunShadowCascade[0].y ? sunShadowMatrix[0] : sunShadowMatrix[1];
      vec3 corner = vec3(2.5, 0.0, 2.5) * size.x, p = (into * vec4(top - corner, 1.0)).xyz, q = (into * vec4(top + corner, 1.0)).xyz;
      vShade = 1.0 - 0.5 * (texture(sunShadowMap[0], p) + texture(sunShadowMap[0], q));
      vShade *= 1.0 - smoothstep(sunShadowCascade[1].z, sunShadowCascade[1].y, ahead);
    }
  #endif`;
/** After the light of the sun has been added: takes it away again. Of the sky's light less is lost than on the ground: a crown stands up into it. */
export const ABOVE_IN_SHADE = `
  #if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
    float shade = vShade * sunLightShadows[0].shadowIntensity;
    reflectedLight.directDiffuse *= 1.0 - shade;
    reflectedLight.indirectDiffuse *= mix(1.0, (1.0 - 0.3 * sunShadowCascade[0].w) / max(openSky, 0.01), shade); // openSky: what sun-shadow.js has taken
  #endif`;

/** Finds the pictures; the reading is that of cards.js. */
export const ABOVE_CELL = `
  vec2 cell = vec2(${(1 / VIEWS).toFixed(5)}, ${(1 / ROWS).toFixed(5)}), line = vec2(0.0, floor(vTurn.z + 0.5) * ${UPS.length}.0) + vCard;
  vec2 pa = (line + vec2(vViews.x, floor(vLevels.x + 0.5))) * cell, pb = (line + vec2(vViews.y, floor(vLevels.x + 0.5))) * cell;
  vec2 pc = pa + vec2(0.0, cell.y), pd = pb + vec2(0.0, cell.y); // the same sides from the next height
  vec2 px = fwidth(vCard) * ${CELL}.0;`;

/** Between two heights both are read. (Leaves that change over one by one tear holes: next to the edges of such patches the smallest mipmap is read.) */
export const ABOVE_MORE = {
  cover: `vec4 tc = vec4(0.0), td = vec4(0.0); float wc = 0.0, wd = 0.0;
  if (vLevels.y > 0.0) {
    tc = texture2D(uCards, pc); td = texture2D(uCards, pd);
    wa *= 1.0 - vLevels.y; wb *= 1.0 - vLevels.y; wc = tc.a * (1.0 - vViews.z) * vLevels.y; wd = td.a * vViews.z * vLevels.y;
    cover = wa + wb + wc + wd;
  }
  ${ABOVE_LEAVES.cover}`,
  least: ABOVE_LEAVES.least,
  sun: `if (vLevels.y > 0.0) { tone += tc.rgb * wc + td.rgb * wd; cardSun += texture2D(uCardSun, pc) * wc + texture2D(uCardSun, pd) * wd; }`,
  after: ABOVE_LEAVES.after,
};
/** The same from the nearer of the two sides only: for trees so far away that nobody sees one side change into the next. */
export const ABOVE_ONE = {
  cell: `${ABOVE_CELL}
  if (vViews.z > 0.5) { pa = pb; pc = pd; }`,
  cover: `vec4 tc = vec4(0.0); float wc = 0.0;
  if (vLevels.y > 0.0) { tc = texture2D(uCards, pc); wa *= 1.0 - vLevels.y; wc = tc.a * vLevels.y; cover = wa + wc; }`,
  sun: 'if (vLevels.y > 0.0) { tone += tc.rgb * wc; cardSun += texture2D(uCardSun, pc) * wc; }',
};
