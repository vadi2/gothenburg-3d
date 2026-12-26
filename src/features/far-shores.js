// Wet earth, reeds and sedge along the lakes and ponds beyond the map (far-parks.json, laid by outskirts.js), as on the ponds in the city,
// but only where the eye is near: their shores are some 60 km long.
import { farParks } from '../yards/far-parks.js';
import { growth, overgrow, random, walk } from './pond-shores.js';

const PIECE = 60, NEAR = 260, GONE = 320; // points of a shore that grow together; m from the eye where they begin to and where they are hidden

export default {
  name: 'far-shores',
  order: 62, // after pond-shores
  init(ctx) {
    if (!ctx.outskirtsBuilding || !ctx.water) return; // no ground there
    ctx.later('far-shores', async ({ until, pause }) => {
      const { waters } = await farParks(ctx), pieces = [];
      await until(() => !ctx.outskirtsBuilding);
      for (const { kind, rings } of waters) if (kind === 'lake') {
        rings.forEach((ring, hole) => {
          const shore = walk(ring, hole > 0);
          shore.push(shore[0]);
          for (let i = 0; i < shore.length - 1; i += PIECE) {
            const part = shore.slice(i, i + PIECE + 1), y = ctx.heightAt(part[0].x, part[0].z);
            pieces.push({ part, box: new ctx.THREE.Box3().setFromPoints(part.map(({ x, z }) => new ctx.THREE.Vector3(x, y, z))), group: null });
          }
        });
        await pause();
      }
      ctx.onUpdate(shores(ctx, pieces), 'far-shores');
    }, { standard: true });
  },
};

/** What has to be called in every frame: lets the shores near the eye grow, one piece after the other, and hides the far ones. */
function shores(ctx, pieces) {
  const { edge, plants } = growth(ctx), eye = ctx.camera.position, last = new ctx.THREE.Vector3(Infinity, 0, 0);
  let todo = [];
  const grow = () => {
    const piece = todo.pop();
    if (!piece) return true;
    const wet = { pos: [], col: [], idx: [] }, stands = [[], []], rnd = random(1 + Math.abs(Math.round(piece.part[0].x * 7 + piece.part[0].z * 13)));
    overgrow(ctx, piece.part, wet, stands, rnd, true);
    piece.group = new ctx.THREE.Group();
    piece.group.name = 'far-shore';
    piece.group.add(edge(wet), ...plants(stands, rnd));
    for (const mesh of piece.group.children) { mesh.matrixAutoUpdate = false; mesh.userData.noTile = true; }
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
