// Trees in the middle distance: each is one upright card that faces the camera and shows a picture of the tree.
// The pictures come from Blender (docs/blender.md): the same trees with tens of thousands of single leaves, every shape from VIEWS sides.
// One file holds the colour under an even sky, with the shade inside the crown; the other how much sunlight comes back from every point for
// any place of the sun, which includes the shadow the crown throws on itself and the light through its leaves. trees.js places and fades them.
import { FOOT_OF, IN_LEAVES, IS_STEMLESS, STEMLESS, SHAPE_OF, SPECIES } from './close-up.js';

export const VIEWS = 8, WIDE = 8.4, HIGH = 12.6, FOOT = -0.15; // metres that a picture covers
export const ROWS = [0, 0.12, 0.24, 0.36, 0.55, 0.75, 0.9, 1]; // heights at which the card has its own width
const CELL_W = 256, CELL_H = 384;
export const PICTURES = ['materials/trees-colour.webp', 'materials/trees-sun.webp'];
/** How far a tree reaches from its middle at each of the ROWS, m, a line per shape. pack_pictures.py prints these. */
export const OUTLINE = [
  0.65, 0.65, 3.38, 3.77, 3.84, 3.84, 2.23, 0.08, // linden
  0.29, 0.29, 1.97, 2.36, 2.36, 2.29, 1.87, 0.08, // birch
  2.69, 2.69, 2.43, 2.33, 2.00, 1.64, 1.15, 0.72, // spruce
  0.46, 0.88, 3.48, 4.20, 4.20, 4.20, 0.08, 0.08, // linden-forked
  0.46, 4.10, 4.20, 4.20, 4.20, 3.67, 2.16, 0.08, // linden-full
  0.39, 0.92, 3.57, 4.07, 4.20, 4.20, 3.02, 0.08, // linden-oval
  0.36, 0.46, 0.52, 3.67, 3.84, 3.84, 2.29, 0.08, // pine
  0.26, 0.29, 0.69, 4.20, 4.20, 4.20, 3.48, 0.08, // woodland
];

/** One upright card: x = -1 or 1 for the side, y = 0..1 up, z = which row. The shader turns it and cuts it to the tree's outline. */
export function cardGeometry(THREE) {
  const g = new THREE.BufferGeometry(), at = ROWS.flatMap((y, k) => [-1, y, k, 1, y, k]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(at.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(at.map(() => 1), 3));
  g.setIndex(ROWS.slice(1).flatMap((_, k) => [0, 1, 3, 0, 3, 2].map((i) => i + k * 2)));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, FOOT + HIGH / 2, 0), Math.hypot(WIDE, HIGH) / 2);
  g.boundingBox = new THREE.Box3(new THREE.Vector3(-WIDE / 2, FOOT, -WIDE / 2), new THREE.Vector3(WIDE / 2, FOOT + HIGH, WIDE / 2));
  return g;
}

/** Turns the card to the camera and picks the two pictures nearest to that side. Needs uEye and uOutline. */
export const CARD_VERTEX = `
  vec2 side = ((uEye - instanceMatrix[3].xyz) * mat3(instanceMatrix)).xz; side /= max(length(side), 1e-4);
  float row = ${SHAPE_OF};
  float across = position.x * uOutline[int(row) * ${ROWS.length} + int(position.z + 0.5)];
  transformed = vec3(side.y, 0.0, -side.x) * across;
  float rise = ${IS_STEMLESS} ? max(position.y, ${((FOOT_OF - FOOT) / HIGH).toFixed(3)}) : position.y;
  transformed.y = ${FOOT.toFixed(2)} + rise * ${HIGH.toFixed(2)};
  float turn = fract(atan(side.y, side.x) / 6.2831853) * ${VIEWS}.0;
  vViews = vec3(floor(turn), mod(floor(turn) + 1.0, ${VIEWS}.0), smoothstep(0.35, 0.65, fract(turn)));
  vCard = vec2(across / ${WIDE.toFixed(2)} + 0.5, rise); vKind = iKind.x;
  vTurn = vec3(normalize(instanceMatrix[0].xz), row);`;

/** Where the two pictures are, and how many of their pixels one on the screen covers. */
export const CARD_CELL = `
  if (abs(vKind - ${STEMLESS}) < 0.05 && vCard.y < ${((IN_LEAVES - FOOT) / HIGH).toFixed(3)} && abs(vCard.x - 0.5) < ${(0.5 / WIDE).toFixed(3)}) discard; // the stem in the picture
  vec2 cell = vec2(${(1 / VIEWS).toFixed(5)}, ${(1 / SPECIES.length).toFixed(5)}), pa = (vec2(vViews.x, floor(vTurn.z + 0.5)) + vCard) * cell, pb = (vec2(vViews.y, floor(vTurn.z + 0.5)) + vCard) * cell;
  vec2 px = fwidth(vCard) * vec2(${CELL_W}.0, ${CELL_H}.0);`;

/** Reads colour, coverage and what comes back of the sun, at pa and pb; `more` may add further pictures: see above.js. one: only pa, for half the time. */
export const cardFragment = (more = { cover: '', sun: '' }, one = false) => `
  vec4 ta = texture2D(uCards, pa)${one ? '' : ', tb = texture2D(uCards, pb)'}; // plain reads: textureGrad took three times as long
  float wa = ta.a${one ? '' : ' * (1.0 - vViews.z), wb = tb.a * vViews.z'}, cover = wa${one ? '' : ' + wb'};
  ${more.cover}
  if (cover * (1.0 + 0.25 * max(0.0, log2(max(px.x, px.y)))) < 0.5) discard;
  vec3 tone = ta.rgb * wa${one ? '' : ' + tb.rgb * wb'};
  vec4 cardSun = texture2D(uCardSun, pa) * wa${one ? '' : ' + texture2D(uCardSun, pb) * wb'};
  ${more.sun}
  tone /= cover; cardSun /= cover;
  vec3 cardNormal = normalize(mat3(viewMatrix) * vec3(0.0, 1.0, 0.0) + vec3(0.0, 0.0, 0.8)); // for the sky: its shade is in the picture
  diffuseColor.rgb = vColor.rgb * tone * tone;`;

/** The sun as the picture has it, in the place of what the normal gave. Against the sun, leaves glow yellower. */
export const CARD_SUN = `#include <lights_fragment_end>
  #ifdef SUN_COLOR
    vec3 to = SUN_DIRECTION * mat3(viewMatrix); to = vec3(vTurn.x * to.x + vTurn.y * to.z, to.y, vTurn.x * to.z - vTurn.y * to.x);
    float back = max(0.0, cardSun.a * 2.0 - 0.4 + dot((cardSun.rgb - 0.5) * 3.2, to)), against = max(0.0, -dot(normalize(vViewPosition), SUN_DIRECTION));
    reflectedLight.directDiffuse += (back * mix(vec3(1.0), vec3(1.12, 1.05, 0.55), against) - saturate(dot(normal, SUN_DIRECTION))) * SUN_COLOR * BRDF_Lambert(diffuseColor.rgb);
  #endif`;
