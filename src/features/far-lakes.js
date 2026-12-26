// The lakes and ponds beyond the map, Stora Delsjön and Rådasjön among them: level water, where the ground out there only had blue paint.
// Outlines, heights and the level ground under them: pipeline/far_lakes.py. Wet earth, reeds and sedge as on the ponds in the city, but only
// where somebody comes near: the shores are 56 km long.
import { flatToXZArray, triangulateRings } from '../core/geo.js';
import { growth, overgrow, random, walk } from './pond-shores.js';

const UP = 0.05;                 // m from the ground to the water, as in water.js
const PIECE = 60, NEAR = 260, GONE = 320; // points of a shore, some 100 m, that grow together; m from the eye to where they do, and to where they are no longer drawn

/** Their outlines [x, z, ...] in m, one list of rings per lake, `y`: the height of the ground there. Also the part out there of a lake that the edge of the map cuts. */
export async function farWater(ctx) {
  const [{ lakes }, { water }, { extent_m: [, south] }] = await Promise.all(['far-lakes', 'water', 'meta'].map((n) => ctx.load(n)));
  const across = water.filter((w) => w.r && w.c === 'lake' && w.r[0].some((v, i) => i % 2 && v < south * 10 - 10));
  return [...lakes, ...across].map(({ r }) => r.map((ring) => flatToXZArray(ring)));
}

export default {
  name: 'far-lakes',
  order: 62, // after pond-shores
  init(ctx) {
    if (!ctx.outskirtsBuilding || !ctx.water) return; // no ground there
    ctx.later('far-lakes', async ({ add, until, pause }) => {
      const { THREE } = ctx, { lakes } = await ctx.load('far-lakes'), pos = [], pieces = [];
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
      for (const { y, r } of lakes) {
        triangulateRings(r, y + UP, pos);
        ctx.addCollider(flatToXZArray(r[0]), 'water', { r, c: 'lake' });
        r.forEach((ring, hole) => {
          const shore = walk(flatToXZArray(ring), hole > 0);
          shore.push(shore[0]);
          for (let i = 0; i < shore.length - 1; i += PIECE) {
            const part = shore.slice(i, i + PIECE + 1), box = new THREE.Box3().setFromPoints(part.map(({ x, z }) => new THREE.Vector3(x, y, z)));
            pieces.push({ part, box, group: null });
          }
        });
        await pause();
      }
      const g = new THREE.BufferGeometry(), n = pos.length;
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(Float32Array.from({ length: n }, (_, i) => +(i % 3 === 1)), 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(Float32Array.from({ length: n }, (_, i) => +(i % 3 === 0)), 3)); // still water: see water.js
      const mesh = new THREE.Mesh(g, ctx.water.material);
      mesh.name = 'far-lakes';
      mesh.receiveShadow = false;
      mesh.userData.noTile = true;
      mesh.matrixAutoUpdate = false;
      await add(mesh);
      ctx.water.far = [g]; // for the mirror
      ctx.stats.farLakes = lakes.length;
      ctx.onUpdate(shores(ctx, pieces), 'far-lakes');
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
