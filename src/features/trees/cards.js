// Trees in the middle distance: each is one upright card that faces the camera and shows a picture of the tree.
// The pictures come from Blender (docs/blender.md): the same trees with tens of thousands of single leaves, every shape from VIEWS sides.
// One file holds the colour under an even sky, with the shade inside the crown; the other how much sunlight comes back from every point for
// any place of the sun, which includes the shadow the crown throws on itself and the light through its leaves. trees.js places and fades them.
import { FOOT_OF, IN_LEAVES, IS_STEMLESS, PINE, SHAPE_OF, SPECIES, STEMLESS } from './close-up.js';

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
  vTurn = vec3(normalize(instanceMatrix[0].xz), row);
  vMetres = vec3(across * length(mat3(instanceMatrix) * vec3(side.y, 0.0, -side.x)), transformed.y * length(instanceMatrix[1].xyz), iKind.y * 90.0);`; // the last: other leaves on every tree

/** Where the two pictures are, and how many of their pixels one on the screen covers. */
export const CARD_CELL = `
  if (abs(vKind - ${STEMLESS}) < 0.05 && vCard.y < ${((IN_LEAVES - FOOT) / HIGH).toFixed(3)} && abs(vCard.x - 0.5) < ${(0.5 / WIDE).toFixed(3)}) discard; // the stem in the picture
  vec2 cell = vec2(${(1 / VIEWS).toFixed(5)}, ${(1 / SPECIES.length).toFixed(5)}), pa = (vec2(vViews.x, floor(vTurn.z + 0.5)) + vCard) * cell, pb = (vec2(vViews.y, floor(vTurn.z + 0.5)) + vCard) * cell;
  vec2 px = fwidth(vCard) * vec2(${CELL_W}.0, ${CELL_H}.0);`;

/** Reads colour, coverage and what comes back of the sun, at pa and pb; `more` may add further pictures: see above.js. one: only pa, for half the time. */
export const cardFragment = (more, one = false) => `
  vec4 ta = texture2D(uCards, pa)${one ? '' : ', tb = texture2D(uCards, pb)'}; // plain reads: textureGrad took three times as long
  float wa = ta.a${one ? '' : ' * (1.0 - vViews.z), wb = tb.a * vViews.z'}, cover = wa${one ? '' : ' + wb'};
  ${more.cover}
  if (cover * (1.0 + 0.25 * max(0.0, log2(max(px.x, px.y)))) < ${more.least ?? '0.5'}) discard;
  vec3 tone = ta.rgb * wa${one ? '' : ' + tb.rgb * wb'};
  vec4 cardSun = texture2D(uCardSun, pa) * wa${one ? '' : ' + texture2D(uCardSun, pb) * wb'};
  ${more.sun}
  tone /= cover; cardSun /= cover;
  vec3 cardNormal = normalize(mat3(viewMatrix) * vec3(0.0, 1.0, 0.0) + vec3(0.0, 0.0, 0.8)); // for the sky: its shade is in the picture
  diffuseColor.rgb = vColor.rgb * tone * tone;
  ${more.after ?? ''}`;

/**
 * Close by, a pixel of the picture covers several on the screen, and on a tree that is wider than the one in the picture it is drawn out sideways: leaves
 * become streaks. There a patch of leaves from beside the stem of the full lime, in metres and so never stretched, is laid over it, mirrored at its edges;
 * they fray the outline too. Goes into cardFragment(); needs vMetres.
 */
const FULL_ROW = 4, PATCH = { x: 1.6, y: 5.6, w: 2.8, h: 4 }, SMALLER = 0.75, MEAN = 0.035; // m in the picture; how bright it is there on average
const leavesFrom = (pictures) => ({
  cover: `float large = vKind > 1.5 || abs(vKind - ${PINE}) < 0.05 ? 0.0 : smoothstep(0.9, 0.45, min(px.x, px.y)) * (vKind > 0.9 ? 0.6 : 1.0), leaves = 0.0; // not on needles; a birch has smaller leaves
  if (large > 0.0) {
    vec2 on = abs(fract((mat2(0.8, 0.6, -0.6, 0.8) * vMetres.xy + vMetres.z * vec2(1.7, 2.3)) / vec2(${(2 * PATCH.w * SMALLER).toFixed(2)}, ${(2 * PATCH.h * SMALLER).toFixed(2)})) * 2.0 - 1.0) - 0.5; // to and fro
    vec4 patch_ = texture2D(${pictures}, vec2(${((0.5 + PATCH.x / WIDE) / VIEWS).toFixed(5)}, ${((FULL_ROW + (PATCH.y - FOOT) / HIGH) / SPECIES.length).toFixed(5)}) + on * vec2(${(PATCH.w / WIDE / VIEWS).toFixed(5)}, ${(PATCH.h / HIGH / SPECIES.length).toFixed(5)}));
    leaves = large * clamp(dot(patch_.rgb * patch_.rgb, vec3(0.3333)) * patch_.a / ${MEAN} - 1.0, -1.0, 1.2);
  }`,
  least: '0.5 - 0.25 * leaves',
  sun: '',
  after: 'diffuseColor.rgb *= 1.0 + 0.75 * leaves * step(tone.r, tone.g); // not on the bark, which has more red than green',
});
export const CARD_LEAVES = leavesFrom('uCards');
/** The same on the crowns of above.js, whose own pictures are three times as coarse: their shader has the upright ones as uUpright. */
export const ABOVE_LEAVES = leavesFrom('uUpright');

/**
 * The stem in the picture is as smooth as clay: the photographed bark goes over it, the same as on the full model, until a pixel is wider than its cracks. Only near
 * the stem: it stands upright, and further out it would run across the limbs.
 * Goes at the end of cardFragment() for the upright pictures; needs vMetres and the library's bark().
 */
export const CARD_BARK = `
  vec2 barkX = dFdx(vMetres.xy), barkY = dFdy(vMetres.xy);
  float barked = photoOn * smoothstep(0.08, 0.03, max(length(barkX), length(barkY))) * smoothstep(1.0, 0.6, abs(vMetres.x)) * smoothstep(1.0, 1.06, tone.r / max(tone.g, 1e-3)); // bark has more red than green
  if (barked > 0.0 && (vKind < 0.5 || vKind > 1.5)) { // not the white of a birch
    Photo b = bark(vMetres.xy + vMetres.z, barkX, barkY);
    diffuseColor.rgb *= max(vec3(0.2), 1.0 + 1.5 * barked * (b.tint * b.occlusion - 1.0)); // more than on the full model, whose cracks have light and shade of their own
  }`;

/** The sun as the picture has it, in the place of what the normal gave. Against the sun, leaves glow yellower. */
export const CARD_SUN = `#include <lights_fragment_end>
  #ifdef SUN_COLOR
    vec3 to = SUN_DIRECTION * mat3(viewMatrix); to = vec3(vTurn.x * to.x + vTurn.y * to.z, to.y, vTurn.x * to.z - vTurn.y * to.x);
    float back = max(0.0, cardSun.a * 2.0 - 0.4 + dot((cardSun.rgb - 0.5) * 3.2, to)), against = max(0.0, -dot(normalize(vViewPosition), SUN_DIRECTION));
    reflectedLight.directDiffuse += (back * mix(vec3(1.0), vec3(1.12, 1.05, 0.55), against) - saturate(dot(normal, SUN_DIRECTION))) * SUN_COLOR * BRDF_Lambert(diffuseColor.rgb);
  #endif`;
