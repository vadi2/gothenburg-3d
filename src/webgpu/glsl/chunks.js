// Our own ends for three.js' materials: chunks that take the place of three's own while assemble.js puts a program together. Nothing is lit here.
// A surface writes down what it is, into the pictures of gbuffer.js:
//   0 colour    rgb: how much light it gives back; a: how solid it is, for what is laid over something else
//   1 shape     xy: normal, zw: the flat normal of the triangle; both in the city's axes, folded into two numbers each (folded() below)
//   2 kind      r: how open it is to the sky (its own nooks, 0..1), in the picture of a tree half of how much of the sun it throws back, g: metal, b: how much of a mirror it is besides (panes, water), a: roughness
//   3 glow      rgb: light of its own; a: how solid
//   4 way       xy: where it was in the picture before, minus where it is now, in widths and heights; z: 1 if it moved by itself; w: how solid
//
// What is rough, metal or a mirror: kinds.js.
//
// The features' shaders change `reflectedLight` and `outgoingLight` in their own ways. We let them do so with an even white light all round, and read off
// what they did: darker than the plain colour is a darker surface (wet, soiled), brighter is light of its own.
import { GLOBALS } from './kinds.js';

const VARYINGS = /* glsl */`
varying vec4 vClipNow;
varying vec4 vClipWas;
`;

const OUTPUTS = /* glsl */`
layout(location = 1) out highp vec4 gShape;
layout(location = 2) out highp vec4 gKind;
layout(location = 3) out highp vec4 gGlow;
layout(location = 4) out highp vec4 gWay;
${VARYINGS}
${GLOBALS}/** Does it point anywhere? Not if it has no length, or was divided by none: relief on a triangle seen exactly edge-on comes out so, in a pixel here and there. (By its bits: a compiler may take it for granted that all is a number.) */
bool points_(vec3 n) { return floatBitsToUint(abs(n.x) + abs(n.y) + abs(n.z)) - 1u < 0x7f7fffffu; }
vec2 folded(vec3 n) {
  if (!points_(n)) return vec2(0.0); // straight up
  n /= abs(n.x) + abs(n.y) + abs(n.z);
  vec2 f = n.y >= 0.0 ? n.xz : (1.0 - abs(n.zx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.z >= 0.0 ? 1.0 : -1.0);
  return f;
}
`;

/** After the features' own work on the light. */
const READ_OFF = /* glsl */`
{
  vec3 lit = max(outgoingLight, vec3(0.0));
  float open = 1.0, rough = 0.9, metal = 0.0, mirror = 0.0;
  vec3 light_ = vec3(0.0), plain, facing_, flat_;
  #ifdef G_LIT
    plain = max(plain_, vec3(0.0)); vec3 own = max(plain, vec3(1e-4));
    // (without three's own shine, painted environment among it: that is traced)
    vec3 rest = max(lit - max(totalEmissiveRadiance, vec3(0.0)) - reflectedLight.directSpecular - reflectedLight.indirectSpecular, vec3(0.0)), even = max(reflectedLight.indirectDiffuse + reflectedLight.directDiffuse, vec3(0.0));
    open = clamp(dot(even, vec3(1.0)) / dot(own, vec3(1.0)), 0.0, 1.0);
    vec3 changed = rest / max(even, vec3(1e-4));
    light_ = max(totalEmissiveRadiance, vec3(0.0)) + max(rest - even, vec3(0.0));
    plain *= clamp(changed, 0.0, 1.0);
    #if defined( STANDARD )
      rough = material.roughness; metal = metalnessFactor;
      #ifdef USE_CLEARCOAT
        mirror = 0.5 * material.clearcoat; // a coat of paint mirrors like a pane
      #endif
    #elif defined( PHONG )
      rough = clamp(sqrt(2.0 / (shininess + 2.0)), 0.05, 1.0);
    #endif
    facing_ = normal; flat_ = nonPerturbedNormal;
  #else
    if (gUnlit > 0.5) { light_ = lit * gUnlit; plain = vec3(0.0); } else plain = min(lit, vec3(1.0)); // wires and the like are drawn unlit for speed; what shines is drawn so because it shines
    facing_ = flat_ = vec3(0.0, 0.0, 1.0);
  #endif
  if (gSurface.w > 0.5) { rough = gSurface.x; metal = gSurface.y; mirror = gSurface.z; if (mirror > 1.5) { mirror = 0.0; gThin = 1.0; } }
  if (gRough >= 0.0) rough = gRough;
  if (gMetal >= 0.0) metal = gMetal;
  mirror = max(mirror, gMirror) * gStraight * 4.0; light_ += gOwn;
  vec3 across = dFdx(vViewPosition_), up_ = dFdy(vViewPosition_), side = cross(across, up_);
  if (dot(side, side) > 0.0) flat_ = normalize(side);
  #ifndef G_LIT
    facing_ = flat_;
  #endif
  if (!points_(facing_)) facing_ = flat_;
  mat3 toCity_ = mat3(viewMatrix); // v * M turns back
  gl_FragColor = vec4(plain, diffuseColor.a);
  gShape = vec4(folded(facing_ * toCity_), folded(flat_ * toCity_));
  if (gThin > 1.5) open = 0.5 * gBack;
  gKind = vec4(open, metal, gThin > 1.5 ? 0.992 : gThin > 0.5 ? 1.0 : min(mirror, 0.98), rough); // mirror: four times what it throws back seen straight on, to use all of the 8 bits; 1 is a leaf, 0.992 the picture of a tree
  gGlow = vec4(light_, diffuseColor.a);
  gWay = vec4((vClipWas.xy / vClipWas.w - vClipNow.xy / vClipNow.w) * vec2(0.5, -0.5), gMoves, diffuseColor.a);
}
`;

/** What dissolves does so in a grid of dots that stands still on the screen. Added to its grain (kinds.js), this gives another grid in every picture, and the film makes one even veil of them. */
const TURN = 'float gTurn() { return 0.618034 * mod(gShake.z, 64.0); }';

/** The even white light, with the names that the features' shaders know. */
const EVEN_LIGHT = /* glsl */`
#define G_LIT
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
IncidentLight directLight;
directLight.color = vec3( 0.0 ); directLight.direction = vec3( 0.0, 1.0, 0.0 ); directLight.visible = false;
float openSky = 1.0;
vec3 irradiance = vec3( PI ), iblIrradiance = vec3( 0.0 ), radiance = vec3( 0.0 ), clearcoatRadiance = vec3( 0.0 );
vec3 lampLight = vec3( 0.0 );
// The colour as three.js lights it. What features add to it later is no colour: the ground says so to sky-wet.js that it soaks up rain, by 0.1 more green (terrain.js).
vec3 plain_ = diffuseColor.rgb;
reflectedLight.indirectDiffuse += plain_;
`;

/** ShaderChunk: three's chunks as the features have changed them. Returns those to put in their place. */
export function surfaceChunks(ShaderChunk) {
  return {
    common: `${ShaderChunk.common}\n${GLOBALS}`,
    // Vertex: where the point is now and was in the picture before, without the shake that smooths edges.
    clipping_planes_pars_vertex: `${VARYINGS}\nuniform mat4 gClipNow;\nuniform mat4 gClipWas;\nuniform mat4 gModelWas;\nvarying vec3 vViewPosition_;`,
    clipping_planes_vertex: /* glsl */`
      {
        vec4 at_ = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          at_ = instanceMatrix * at_;
        #endif
        vClipNow = gClipNow * modelMatrix * at_;
        vClipWas = gClipWas * gModelWas * at_;
        vViewPosition_ = - mvPosition.xyz;
      }`,
    logdepthbuf_vertex: '', shadowmap_vertex: '', shadowmap_pars_vertex: '',
    // Fragment
    clipping_planes_pars_fragment: `${OUTPUTS}\nuniform float gUnlit;\nuniform float gMoves;\nuniform vec4 gShake;\nvarying vec3 vViewPosition_;\n${TURN}`,
    logdepthbuf_fragment: '', logdepthbuf_pars_fragment: '',
    shadowmap_pars_fragment: 'const vec4 sunShadowCascade[ 2 ] = vec4[ 2 ]( vec4( 0.0 ), vec4( 0.0 ) );',
    lights_fragment_begin: EVEN_LIGHT,
    lights_fragment_maps: '', lights_fragment_end: '', envmap_fragment: '',
    tonemapping_fragment: '', colorspace_fragment: '', dithering_fragment: '', dithering_pars_fragment: '',
    fog_fragment: '',
    premultiplied_alpha_fragment: READ_OFF,
  };
}
