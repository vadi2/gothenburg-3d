// Wet earth, reeds and sedge along the lakes and ponds beyond the map (far-parks.json, laid by outskirts.js), as on the ponds in the city,
// but only where the eye is near: their shores are some 60 km long.
import { area } from '../yards/far-cemeteries.js';
import { farParks, lift } from '../yards/far-parks.js';
import { growth, overgrow, random, UP, walk } from './pond-shores.js';

const PIECE = 60, NEAR = 260, GONE = 320; // points of a shore that grow together; m from the eye where they begin to and where they are hidden

export default {
  name: 'far-shores',
  order: 62, // after pond-shores
  init(ctx) {
    if (!ctx.outskirtsBuilding || !ctx.water) return; // no ground there
    ctx.later('far-shores', async ({ until, pause }) => {
      const { waters } = await farParks(ctx), pieces = [];
      await until(() => !ctx.outskirtsBuilding);
      const { terrain } = ctx;
      if (!terrain?.surfaceAt) return; // the land around did not come
      const lakes = waters.filter(({ kind }) => kind === 'lake'), areas = lakes.map(({ rings }) => area(rings));
      const there = Object.create(ctx, { heightAt: { value: (x, z) => terrain.surfaceAt(x, z) + lift(terrain, x, z) - UP } }); // as far below the water as on the ponds in the city
      for (const lake of lakes) {
        lake.rings.forEach((ring, hole) => {
          const shore = walk(ring, hole > 0);
          for (const p of shore) p.cut = areas.some(({ has }, i) => lakes[i] !== lake && has(p.x + 0.3 * p.nx, p.z + 0.3 * p.nz)); // the map parts some lakes in two
          shore.push(shore[0]);
          for (let i = 0; i < shore.length - 1; i += PIECE) {
            const part = shore.slice(i, i + PIECE + 1), y = terrain.surfaceAt(part[0].x, part[0].z);
            pieces.push({ part, box: new ctx.THREE.Box3().setFromPoints(part.map(({ x, z }) => new ctx.THREE.Vector3(x, y, z))), group: null });
          }
        });
        await pause();
      }
      ctx.onUpdate(shores(ctx, there, pieces), 'far-shores');
    }, { standard: true });
  },
};

/** What has to be called in every frame: lets the shores near the eye grow, one piece after the other, and hides the far ones. */
function shores(ctx, there, pieces) {
  const { edge, plants } = growth(ctx), eye = ctx.camera.position, last = new ctx.THREE.Vector3(Infinity, 0, 0);
  let todo = [];
  const grow = () => {
    const piece = todo.pop();
    if (!piece) return true;
    const wet = { pos: [], col: [], idx: [] }, stands = [[], []], rnd = random(1 + Math.abs(Math.round(piece.part[0].x * 7 + piece.part[0].z * 13)));
    overgrow(there, piece.part, wet, stands, rnd, true);
    piece.group = new ctx.THREE.Group();
    piece.group.name = 'far-shore';
    piece.group.add(edge(wet), ...plants(stands, rnd));
    for (const mesh of piece.group.children) { mesh.matrixAutoUpdate = false; mesh.userData.noTile = true; mesh.receiveShadow = ctx.quality === 'cinematic'; }
    ctx.scene.add(piece.group);
    ctx.stats.farShores = (ctx.stats.farShores ?? 0) + 1;
    return !todo.length;
  };
  return () => {
    if (todo.length) ctx.spare(grow);
    if (eye.distanceToSquared(last) < 100) return;
    last.copy(eye);
    const far = (p) => p.box.distanceToPoint(eye);
    for (const p of pieces) if (p.group) p.group.visible = far(p) < GONE;
    todo = pieces.filter((p) => !p.group && far(p) < NEAR).sort((a, b) => far(b) - far(a));
  };
}
