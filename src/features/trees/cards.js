// Trees in the middle distance: each is one upright card that faces the camera and shows a picture of the close-up model.
// The pictures are taken here, once, in the game: every species from VIEWS sides, in colour and with the direction of
// the surface, so that the sun lights a card like the model itself. trees.js places, lights and fades them.
import { SPECIES } from './close-up.js';

export const VIEWS = 8, WIDE = 8.4, HIGH = 12.6, FOOT = -0.15; // metres that a picture covers
export const ROWS = [0, 0.12, 0.24, 0.36, 0.55, 0.75, 0.9, 1]; // heights at which the card has its own width
export const CELL_W = 256, CELL_H = 384;

/** Two textures, a row per shape, a column per side. Colour is stored as its square root; alpha is coverage, and in the second one 1 on leaves only. */
export async function bakeCards(ctx, geometries, leafMap, { leaf, bark, covered, pause }) {
  const { THREE, renderer } = ctx, scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-WIDE / 2, WIDE / 2, FOOT + HIGH, FOOT, 1, 40);
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, glslVersion: THREE.GLSL3,
    uniforms: { uLeaves: { value: leafMap }, uLeaf: { value: null }, uBark: { value: null }, uTwig: { value: null } },
    vertexShader: `attribute vec2 aUv; attribute vec3 color; varying vec2 vCard; varying vec3 vAt, vNor, vShade, vEye;
      void main() { vCard = aUv; vAt = position; vNor = normal; vShade = color; vEye = (modelViewMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * vec4(vEye, 1.0); }`,
    fragmentShader: `uniform sampler2D uLeaves; uniform vec3 uLeaf, uBark, uTwig; varying vec2 vCard; varying vec3 vAt, vNor, vShade, vEye;
      layout(location = 0) out vec4 tone; layout(location = 1) out vec4 facing;
      ${covered}
      void main() {
        bool leafy = vCard.x >= 0.0;
        vec4 leaf = texture2D(uLeaves, vCard);
        if (leafy && (covered(leaf.a) < 0.5 || abs(normalize(cross(dFdx(vEye), dFdy(vEye))).z) < 0.2)) discard;
        vec3 c = vShade * (leafy ? uLeaf * leaf.rgb * 2.5 : mix(uBark, uTwig, smoothstep(0.5, 1.1, length(vAt.xz))));
        tone = vec4(sqrt(c), 1.0);
        facing = vec4(normalize(vNor) * 0.5 + 0.5, leafy ? 1.0 : 0.0);
      }`,
  });
  const rt = new THREE.WebGLRenderTarget(VIEWS * CELL_W, SPECIES.length * CELL_H, { count: 2, generateMipmaps: true, minFilter: THREE.LinearMipmapNearestFilter, depthBuffer: true });
  const meshes = geometries.map((g) => Object.assign(new THREE.Mesh(g, material), { frustumCulled: false }));
  for (const [row, sp] of SPECIES.entries()) {
    await pause(); // one shape per frame; the game goes on in between, so each leaves the renderer as it was
    const before = { target: renderer.getRenderTarget(), autoClear: renderer.autoClear, colour: renderer.getClearColor(new THREE.Color()), alpha: renderer.getClearAlpha(), shadows: renderer.shadowMap.autoUpdate, update: renderer.shadowMap.needsUpdate };
    renderer.setClearColor(0x000000, 0); // empty parts are 0 throughout, so that the shader can divide by the coverage
    renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;
    material.uniforms.uLeaf.value = new THREE.Color(leaf[sp]);
    material.uniforms.uBark.value = new THREE.Color(bark[sp]);
    material.uniforms.uTwig.value = sp === 1 ? new THREE.Color(0.13, 0.11, 0.1) : new THREE.Color(bark[sp]);
    scene.add(meshes[row]);
    for (let k = 0; k < VIEWS; k++) {
      const a = (k / VIEWS) * Math.PI * 2;
      camera.position.set(Math.cos(a) * 20, 0, Math.sin(a) * 20); camera.lookAt(0, 0, 0);
      rt.viewport.set(k * CELL_W, row * CELL_H, CELL_W, CELL_H); rt.scissor.copy(rt.viewport); rt.scissorTest = true;
      for (const t of rt.textures) t.generateMipmaps = k === VIEWS - 1 && row === SPECIES.length - 1; // once, at the end
      renderer.setRenderTarget(rt);
      renderer.clear(); renderer.render(scene, camera);
    }
    scene.remove(meshes[row]);
    renderer.setRenderTarget(before.target); renderer.autoClear = before.autoClear; renderer.setClearColor(before.colour, before.alpha);
    renderer.shadowMap.autoUpdate = before.shadows; renderer.shadowMap.needsUpdate = before.update;
  }
  const outline = meshes.flatMap((m) => widths(m.geometry.attributes.position.array));
  material.dispose();
  return { colour: rt.textures[0], facing: rt.textures[1], outline };
}

/** How far a tree reaches from its middle at each of the ROWS, m, whichever side one looks from. */
function widths(at) {
  const reach = new Array(ROWS.length - 1).fill(0);
  for (let i = 0; i < at.length; i += 9) {
    const r = Math.max(...[0, 3, 6].map((k) => Math.hypot(at[i + k], at[i + k + 2]))), ys = [1, 4, 7].map((k) => (at[i + k] - FOOT) / HIGH);
    for (let k = 0; k < reach.length; k++) if (Math.max(...ys) > ROWS[k] && Math.min(...ys) < ROWS[k + 1]) reach[k] = Math.max(reach[k], r);
  }
  return ROWS.map((_, k) => Math.min(WIDE / 2, 0.1 + Math.max(reach[k - 1] || 0, reach[k] || 0)));
}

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
  float row = abs(iKind.x - 0.25) < 0.1 ? 3.0 : floor(iKind.x + 0.5); // see FORKED in trees.js
  float across = position.x * uOutline[int(row) * ${ROWS.length} + int(position.z + 0.5)];
  transformed = vec3(side.y, 0.0, -side.x) * across;
  transformed.y = ${FOOT.toFixed(2)} + position.y * ${HIGH.toFixed(2)};
  float turn = fract(atan(side.y, side.x) / 6.2831853) * ${VIEWS}.0;
  vViews = vec3(floor(turn), mod(floor(turn) + 1.0, ${VIEWS}.0), smoothstep(0.35, 0.65, fract(turn)));
  vCard = vec2(across / ${WIDE.toFixed(2)} + 0.5, position.y); vKind = iKind.x;
  vTurn = vec3(normalize(instanceMatrix[0].xz), row);`;

/** Reads colour, coverage, normal (view space) and leafiness of a card. */
export const CARD_FRAGMENT = `
  vec2 cell = vec2(${(1 / VIEWS).toFixed(5)}, ${(1 / SPECIES.length).toFixed(5)}), pa = (vec2(vViews.x, floor(vTurn.z + 0.5)) + vCard) * cell, pb = (vec2(vViews.y, floor(vTurn.z + 0.5)) + vCard) * cell;
  vec2 px = fwidth(vCard) * vec2(${CELL_W}.0, ${CELL_H}.0);
  vec4 tones = mix(texture2D(uCards, pa), texture2D(uCards, pb), vViews.z); // plain reads: textureGrad took three times as long
  if (tones.a * (1.0 + 0.25 * max(0.0, log2(max(px.x, px.y)))) < 0.5) discard;
  vec4 facing = mix(texture2D(uFacing, pa), texture2D(uFacing, pb), vViews.z) / tones.a;
  vec3 tone = tones.rgb / tones.a;
  vec3 local = facing.xyz * 2.0 - 1.0;
  cardNormal = normalize(mat3(viewMatrix) * vec3(vTurn.x * local.x - vTurn.y * local.z, local.y, vTurn.y * local.x + vTurn.x * local.z));
  cardLeaf = facing.w;
  diffuseColor.rgb = vColor.rgb * tone * tone;`;
