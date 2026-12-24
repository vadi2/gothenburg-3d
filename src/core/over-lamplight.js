// The light of a street lamp on the ground is a flat sheet 0.32 m up (sky-lamps.js), above kerbs and platforms. Seen from
// above it also lay over shoes, wheels and the feet of lamp posts, and cut them off with a hard line. So the sheet is drawn first of all
// see-through things, and what stands in it comes right after: solid as ever, only later in the frame.
import * as THREE from 'three';

export const LAMPLIGHT = -0.75; // renderOrder: after contact shadows and wear (-1 and lower), before glass and water (0)
const OVER = -0.5;

/** For solid meshes. Things that are see-through already keep their place. Call before the material is first compiled. */
export function overLamplight(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (m.transparent && m.blending !== THREE.NoBlending) return;
      m.transparent = true; m.forceSinglePass = true; m.blending = THREE.NoBlending; // three.js draws `transparent` after everything solid
    }
    o.renderOrder = OVER;
  });
  return root;
}
