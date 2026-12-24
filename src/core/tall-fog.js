// Tall things far away: haze thins with height, and a tower stands against the sky long after the houses round its
// foot are gone. Without this the fog, whose colour is that of the horizon, paints it paler than the sky behind it.
// perf.js marks what is tall with an attribute `aTall`, metres over the ground (less for what is only just tall, or a
// block of fifteen floors would be a lone roof floating in the haze), and keeps it in view up to SIGHT times
// the reach of the fog. It works in every material with three's own fog: a mesh without the attribute reads 0 there
// (or 1, where a ShaderMaterial left three's default colour behind), which means no change.
//
// Hills: a wooded ridge in the haze is a little darker and bluer than the sky, not paler. So the haze itself takes that
// colour with height above the sea, on ground, houses and trees alike: what stands on a hill melts into the hill.
// The ground beyond the reach of the fog comes from sky-ridges.js.
import { BufferAttribute, ShaderChunk } from 'three';

export const SIGHT = 3.2;     // times fog.far; there even a tower is lost
export const HANDOVER = 0.58; // times fog.far: from here on only the far version, which carries the attribute
const TALL = 48;              // m from foot to top
const AT_ONCE = 4000;         // corners between two looks at the clock

const patch = (chunk, from, to) => {
  if (!ShaderChunk[chunk].includes(from)) throw new Error(`tall-fog: ${chunk} has changed`);
  ShaderChunk[chunk] = ShaderChunk[chunk].replace(from, to);
};
patch('fog_pars_vertex', 'varying float vFogDepth;', 'varying float vFogDepth;\nattribute float aTall;\nvarying float vTall;\nvarying float vSeaHeight;');
patch('fog_vertex', 'vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z;\nvTall = aTall;\nvSeaHeight = cameraPosition.y + dot( viewMatrix[ 1 ].xyz, mvPosition.xyz );');
patch('fog_pars_fragment', 'varying float vFogDepth;', 'varying float vFogDepth;\nvarying float vTall;\nvarying float vSeaHeight;');
patch('fog_pars_fragment', 'uniform float fogFar;', `uniform float fogFar;
vec3 hillShade() {
  float share = smoothstep( 22.0, 75.0, vSeaHeight ) * smoothstep( 0.6, 1.0, fogFar / 1600.0 ) * mix( 1.0, 0.45, smoothstep( 1.0, 3.2, vFogDepth / fogFar ) );
  return 1.0 - vec3( 0.2, 0.15, 0.1 ) * share;
}`);
patch('fog_fragment', 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `
  float tallShare = smoothstep( 6.0, 80.0, vTall );
  float tallMost = mix( 1.0, min( 1.0, 0.55 + 0.07 * vFogDepth / fogFar + 0.6 * max( 0.0, 1.0 - fogFar / 1600.0 ) ), tallShare );
  // Air in front of something dark is not as bright as the whole sky behind it.
  vec3 tallShade = 1.0 - vec3( 0.36, 0.29, 0.21 ) * smoothstep( tallMost, 1.0, fogFactor ) * tallShare * smoothstep( 1.0, 0.8, tallMost );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor * min( tallShade, hillShade() ), min( fogFactor, tallMost ) );`);

const made = new WeakMap(); // position -> aTall; tiles of one mesh share their corners

/** Steps that give a geometry its heights over the ground if it is tall; returns whether it is. `m`: its world matrix. */
export function* markTall(geometry, m, heightAt) {
  const { index, attributes: { position: p } } = geometry;
  if (geometry.attributes.aTall) return true;
  if (!p?.array || p.isInterleavedBufferAttribute) return false;
  const e = m.elements, n = index ? index.count : p.count, at = (i) => (index ? index.getX(i) : i);
  const y = (v) => e[1] * p.getX(v) + e[5] * p.getY(v) + e[9] * p.getZ(v) + e[13];
  const up = (v) => { const x = p.getX(v), h = p.getY(v), z = p.getZ(v); return y(v) - heightAt(e[0] * x + e[4] * h + e[8] * z + e[12], e[2] * x + e[6] * h + e[10] * z + e[14]); };
  let top = -Infinity, low = Infinity, best = 0;
  for (let i = 0; i < n; i++) {
    const v = at(i), h = y(v);
    if (h > top) { top = h; best = v; }
    if (h < low) low = h;
    if (i % AT_ONCE === 0) yield;
  }
  if (top - low < TALL || up(best) < TALL) return false;
  let tall = made.get(p);
  if (!tall) {
    const to = new Float32Array(p.count), share = Math.min(1, 0.3 + (up(best) - TALL) / 90);
    for (let v = 0; v < p.count; v++) { to[v] = Math.max(0, up(v)) * share; if (v % AT_ONCE === 0) yield; }
    made.set(p, (tall = new BufferAttribute(to, 1)));
  }
  geometry.setAttribute('aTall', tall);
  return true;
}
