// What a material is to us:
//   'solid'  a surface: written into the surface pictures, lit afterwards
//   'laid'   something thin on a surface (markings, dirt, letters): changes its colour there
//   'over'   seen through or against the sky (glass, wires, nets): drawn over the finished light
//   'shine'  light that is added (glow of lamps, headlights seen from the front)
//   'depth'  nothing to be seen, only in the way
//   ''       not drawn. three.js' game paints the light of lamps and windows, and the shade under things, onto the ground: here the light is traced. The sky is ours too.
const PAINTED = /^(lamp-pool|contact|tram-beams|traffic-beams|shop-light|light-under-coping|lit-facades|bike-lamp|passage-floor|sky|ridge haze|depth-first)$/;
const PAINTED_BY = /^(sky-dome|dome)$/;

const roles = new WeakMap();
export function roleOf(m, o) {
  const known = roles.get(m);
  if (known && known.version === m.version && known.transparent === m.transparent && known.colorWrite === m.colorWrite) return known.role;
  const role = find(m, o);
  roles.set(m, { version: m.version, transparent: m.transparent, colorWrite: m.colorWrite, role });
  return role;
}
function find(m, o) {
  if (PAINTED.test(m.name) || PAINTED_BY.test(o.name)) return '';
  if (!m.colorWrite) return 'depth';
  if (m.isShaderMaterial) return m.blending === 2 || m.blending === 5 ? 'shine' : 'over'; // have none of our ends (glsl/chunks.js), so they can only be drawn as they are
  if (m.blending === 2) return 'shine';
  if (!m.transparent || m.blending === 0) return 'solid';
  return m.polygonOffset || m.depthWrite || o.renderOrder < 0 ? 'laid' : 'over';
}

/** Is an unlit material one that shines, or was it only drawn so to save work (wires, railings)? */
export const shines = (m, o) => m.isPointsMaterial || !m.toneMapped || /lamp|light|glow|screen|display|bulb|lit|led\b/i.test(`${m.name} ${o.name}`);
