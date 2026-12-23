// In the dark, eyes and cameras lose colour: a lawn by moonlight is nearly grey, while lamplight and lit windows stay warm.
// Done where every material turns light into screen colours, so it costs no extra pass and works at both quality levels.
// Not a feature itself (no default export). Import before the first material is drawn.
import * as THREE from 'three';

const STEP = 0.1;
/** The renderer hands its exposure to every shader. Ours never changes, so it carries how dark it is instead: 1 by day, 0.9 at night. */
export const nightExposure = (night) => 1 - STEP * night;

const ACES = 'vec3 ACESFilmicToneMapping( vec3 color ) {';
const chunk = THREE.ShaderChunk.tonemapping_pars_fragment;
if (!chunk.includes(ACES)) throw new Error('sky-night: three.js changed its tone mapping');
THREE.ShaderChunk.tonemapping_pars_fragment = chunk.replace(ACES, `${ACES}
  float night = clamp( ( 1.0 - toneMappingExposure ) * ${(1 / STEP).toFixed(1)}, 0.0, 1.0 );
  color /= toneMappingExposure; // undo the signal, see sky-night.js
  // Strong colours come out calmer, as in a photograph; the blue of the sky is right as it is.
  float top = max( color.r, max( color.g, color.b ) ), low = min( color.r, min( color.g, color.b ) );
  float strong = smoothstep( 0.4, 1.0, ( top - low ) / max( top, 1e-4 ) ) * ( 1.0 - smoothstep( 1.0, 1.3, color.b / max( color.g, 1e-4 ) ) * step( color.r, color.g ) );
  strong *= 1.0 - 0.6 * night;
  color = mix( color, vec3( dot( color, vec3( 0.2126, 0.7152, 0.0722 ) ) ), 0.12 * strong ) * ( 1.0 - 0.2 * strong ); // darker rather than paler
  if ( night > 0.0 ) {
    float seen = dot( color, vec3( 0.18, 0.66, 0.16 ) );
    float warm = smoothstep( 0.9, 1.3, color.r / max( color.g, 1e-4 ) ); // lamplight and what it falls on
    float dim = night * mix( 0.55, 0.12, warm ) * ( 1.0 - smoothstep( 0.0, 0.8, seen ) );
    dim *= 1.0 - smoothstep( 1.15, 1.6, color.b / max( color.g, 1e-4 ) ); // blue is seen longest; the night sky in glass and water stays as it is
    float lamp = smoothstep( 0.02, 0.16, seen ) * ( 1.0 - smoothstep( 0.4, 0.9, color.b / max( color.g, 1e-4 ) ) );
    // Moonlit things fade to a cold grey, brighter ones, near a lamp, to a warm one.
    color = mix( color, seen * mix( vec3( 0.88, 0.98, 1.22 ), vec3( 1.25, 0.98, 0.5 ), lamp ), dim );
  }`);
