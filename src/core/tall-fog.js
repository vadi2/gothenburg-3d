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
//
// Direction: at sunrise and sunset the horizon glows on one side only. So the haze has a colour for every pixel, the same as `low` in the
// dome of environment.js, and not one for the whole picture, or houses to the side of the glow would stand orange against a blue sky.
import { BufferAttribute, ShaderChunk, ShaderLib } from 'three';
import { readQuality } from './quality.js';
import { numbers } from './far-shapes.js';

/** Metres that you see from the street on a dry day. It decides how much of the city is drawn. */
export const CLEAR = readQuality() === 'cinematic' ? 2200 : 1600;
export const SIGHT = 3.2;     // times fog.far; there even a tower is lost
export const HANDOVER = 0.58; // times fog.far: from here on only the far version, which carries the attribute
const TALL = 48;              // m from foot to top
const AT_ONCE = 4000;         // corners per step

/** Air over land, seen at a slope of `down` from `aloft`: darker and bluer than the horizon. Also the dome's, below the horizon. */
export const LOOK_DOWN = `vec3 lookDown( float down, float aloft ) { return 1.0 - vec3( 0.26, 0.19, 0.12 ) * smoothstep( 0.0, 0.3, down ) * aloft; }`;

// Shared by all materials: three.js copies vectors for each of them, but hands on a typed array as it is.
const airGlow = new Float32Array(4), airSun = new Float32Array(2);
for (const { uniforms } of Object.values(ShaderLib)) if (uniforms.fogColor) Object.assign(uniforms, { airGlow: { value: airGlow }, airSun: { value: airSun } });
/** The glow of the horizon under the sun: its colour as on the screen, how strong it is, and where the sun is. The colour of the fog is that of the horizon elsewhere. */
export function setAirGlow({ x: r, y: g, z: b }, strength, sunDir) {
  const flat = Math.hypot(sunDir.x, sunDir.z) || 1;
  airGlow.set([r, g, b, strength]);
  airSun.set([sunDir.x / flat, sunDir.z / flat]);
}

const patch = (chunk, from, to) => {
  if (!ShaderChunk[chunk].includes(from)) throw new Error(`tall-fog: ${chunk} has changed`);
  ShaderChunk[chunk] = ShaderChunk[chunk].replace(from, to);
};
patch('fog_pars_vertex', 'varying float vFogDepth;', 'varying float vFogDepth;\nattribute float aTall;\nvarying float vTall;\nvarying vec3 vAirWay;');
patch('fog_vertex', 'vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z;\nvTall = aTall;\nvAirWay = mvPosition.xyz * mat3( viewMatrix );');
patch('fog_pars_fragment', 'varying float vFogDepth;', 'varying float vFogDepth;\nvarying float vTall;\nvarying vec3 vAirWay; // from the eye, m east, up and south');
patch('fog_pars_fragment', 'uniform float fogFar;', `uniform float fogFar;
uniform vec4 airGlow;
uniform vec2 airSun;
// The colour of the horizon this way (in the city's axes), as low in the dome.
vec3 airColor( vec3 way ) {
  float toSun = max( 0.0, dot( normalize( way.xz + 1e-5 ), airSun ) );
  return mix( fogColor, airGlow.rgb, airGlow.a * toSun * toSun * toSun );
}
${LOOK_DOWN}
// 1 in dry weather, 0 in rain: environment.js brings the fog closer then, but also thins it with height.
float airDry() { return smoothstep( 0.65, 0.88, fogFar / ( ${CLEAR.toFixed(1)} + 2.5 * max( 0.0, cameraPosition.y - 15.0 ) ) ); }
// How high up the eye is, 0 to 1.
float airAloft() { return smoothstep( 80.0, 380.0, cameraPosition.y ) * airDry(); }
// The haze takes this off the colour of the horizon: over hills, and looking down from high up.
vec3 airShade() {
  float share = smoothstep( 22.0, 75.0, cameraPosition.y + vAirWay.y ) * airDry() * mix( 1.0, 0.45, smoothstep( 1.0, 3.2, vFogDepth / fogFar ) );
  return ( 1.0 - vec3( 0.2, 0.15, 0.1 ) * share ) * lookDown( -vAirWay.y / max( vFogDepth, 1.0 ), airAloft() );
}
// The land is never quite lost in dry air, until it ends: beyond the reach of the fog stand the plain houses of sky-far-city.js.
float airMost() {
  float street = OPEN * ( 1.0 - smoothstep( 1600.0, 6000.0, vFogDepth ) ), aloft = 0.18 * ( 1.0 - smoothstep( 2600.0, 4800.0, vFogDepth ) );
  return 1.0 - mix( street, aloft, smoothstep( 80.0, 380.0, cameraPosition.y ) ) * airDry();
}`.replace('OPEN', '0.4'));
// The colour of the horizon as light, for panes that mirror it. `without`: what they mirror in a scene without fog.
ShaderChunk.fog_pars_fragment += `
vec3 airMirrored( vec3 way, vec3 without ) {
  #ifdef USE_FOG
    return sRGBTransferEOTF( vec4( airColor( way ), 1.0 ) ).rgb;
  #else
    return without;
  #endif
}`;
patch('fog_fragment', 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `
  // In rain it shows against the clouds from the street, but from high up it would float in the grey.
  float tallShare = smoothstep( 6.0, 80.0, vTall ) * ( 1.0 - ( 1.0 - airDry() ) * smoothstep( 80.0, 250.0, cameraPosition.y ) );
  float tallMost = mix( 1.0, min( 1.0, 0.55 + 0.07 * vFogDepth / fogFar + 0.24 * ( 1.0 - airDry() ) ), tallShare );
  // Air in front of something dark is not as bright as the whole sky behind it.
  vec3 tallShade = 1.0 - vec3( 0.36, 0.29, 0.21 ) * smoothstep( tallMost, 1.0, fogFactor ) * tallShare * smoothstep( 1.0, 0.8, tallMost );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, airColor( vAirWay ) * min( tallShade, airShade() ), min( fogFactor, min( tallMost, airMost() ) ) );`);

const made = new WeakMap(); // position -> aTall; tiles of one mesh share their corners

/** Steps that give a geometry its heights over the ground if it is tall; returns whether it is. `m`: its world matrix. */
export function* markTall(geometry, m, heightAt) {
  const { index, attributes: { position: p } } = geometry;
  if (geometry.attributes.aTall) return true;
  if (!p?.array || p.isInterleavedBufferAttribute) return false;
  const e = m.elements, ix = index?.array, n = index ? index.count : p.count, c = numbers(p);
  const y = (v) => e[1] * c[3 * v] + e[5] * c[3 * v + 1] + e[9] * c[3 * v + 2] + e[13];
  const up = (v) => { const x = c[3 * v], h = c[3 * v + 1], z = c[3 * v + 2]; return y(v) - heightAt(e[0] * x + e[4] * h + e[8] * z + e[12], e[2] * x + e[6] * h + e[10] * z + e[14]); };
  let top = -Infinity, low = Infinity, best = 0;
  for (let i = 0; i < n; i++) {
    const v = ix ? ix[i] : i, h = y(v);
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
