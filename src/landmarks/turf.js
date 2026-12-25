// Ground that a landmark brings along: banks and slopes of turf. It wears the same photographed grass, rock and gravel as the terrain round it
// (groundSurface() in terrain.js), so that you cannot see where one ends and the other begins.
import { groundSurface } from '../features/terrain.js';

/** Material for a mesh in world coordinates with the attributes position, normal, color and `bare`. The terrain shows rock where it is steep; here `bare` says where, 0 = turf, for turf holds on such a slope too. */
export function turfMaterial(ctx) {
  const material = new ctx.THREE.MeshLambertMaterial({ vertexColors: true });
  groundSurface(ctx, material, false);
  const look = material.onBeforeCompile;
  material.onBeforeCompile = (s, renderer) => {
    look(s, renderer);
    s.vertexShader = s.vertexShader.replace('varying vec4 vGround;', 'varying vec4 vGround; attribute float bare;').replace('vec4(position.x, normal.y,', 'vec4(position.x, 1.0 - bare,');
  };
  material.customProgramCacheKey = () => 'ground-landmark-turf';
  return material;
}
