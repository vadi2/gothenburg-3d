// What a material is to us:
//   'solid'  a surface: written into the surface pictures, lit afterwards
//   'laid'   something thin on a surface (markings, dirt, letters): changes its colour there
//   'over'   seen through or against the sky (glass, wires, nets): drawn over the finished light
//   'shine'  light that is added (glow of lamps, headlights seen from the front)
//   'depth'  nothing to be seen, only in the way
//   ''       not drawn. three.js' game paints the light of lamps and windows, and the shade under things, onto the ground: here the light is traced. The sky is ours too.
const PAINTED = /^(lamp-pool|contact|tram-beams|traffic-beams|shop-light|light-under-coping|stop-light-thrown|lit-facades|passage-floor|sky|ridge haze|depth-first)$/;
const PAINTED_BY = /^(sky-dome|dome)$/;

/** The game cuts large meshes into pieces for the culling, which hang under the mesh and have no name of their own. */
export const nameOf = (o) => o.name || (o.parent?.isMesh && o.parent.material === o.material ? nameOf(o.parent) : '');

const roles = new WeakMap();
export function roleOf(m, o) {
  const known = roles.get(m);
  if (known && known.version === m.version && known.transparent === m.transparent && known.colorWrite === m.colorWrite) return known.role;
  const role = find(m, o);
  roles.set(m, { version: m.version, transparent: m.transparent, colorWrite: m.colorWrite, role });
  return role;
}
/** Solid and yet without a depth of its own, as the game's lawns, so that the later of two at the same height wins: list.js and raster.js give it one afterwards, in the role 'height'. Not with holes in it. */
export const hasNoHeight = (role, m) => role === 'solid' && !m.depthWrite && m.depthTest && !m.alphaTest;

function find(m, o) {
  if (PAINTED.test(m.name) || PAINTED_BY.test(nameOf(o))) return '';
  if (!m.colorWrite) return 'depth';
  // CustomBlending with "what is there" as a factor: times twice the colour is dirt and wear (street-wear.js), times one plus it is light painted on.
  if (m.blending === 5 && m.blendSrc === 208) return m.blendDst === 202 ? 'laid' : '';
  // ShaderMaterials have none of our ends (glsl/chunks.js): over/ takes their one colour as it is
  if (m.isShaderMaterial) return m.blending === 2 || (m.blending === 5 && m.blendDst === 201) ? 'shine' : 'over';
  if (m.blending === 2) return 'shine';
  if (!m.transparent || m.blending === 0) return 'solid';
  return m.polygonOffset || m.depthWrite || o.renderOrder < 0 ? 'laid' : 'over';
}

/** Is an unlit material one that shines, or was it only drawn so to save work (wires, railings)? How brightly: 0, 1 as painted, more for lamps that are hardly brighter than the walls in their light. */
export const shines = (m, o) => (/^tunnel-lamps$/.test(nameOf(o)) ? 8 : +(m.isPointsMaterial || !m.toneMapped || /lamp|light|glow|screen|display|bulb|lit|led\b/i.test(`${m.name} ${nameOf(o)}`)));
