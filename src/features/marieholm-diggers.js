// The diggers in the two yards by the river at Marieholm where waste is sorted (T74), as they stood on the city's aerial photo of 2025: their places and which way they look are seen, their size is a guess.
// The yards: src/yards/far/marieholm-scrap.js and marieholm-recycling.js.
import { Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { excavator, kit } from '../yards/machines.js';

const SEEN = 600;  // m: from how far away they are drawn
const YELLOW = '#b8923a', GREY = '#8d9092', DARK = '#5d6163';
/** `lift`: how high the paving lies above the ground, m (features/far-yards.js), gravel in one and asphalt in the other. Each digger: x, z, degrees from east, against the clock, in which the arm points, colour. */
const YARDS = {
  'marieholm-scrap': { lift: 0.2, at: [[2014.5, -3363, 60, GREY], [2020, -3372, 60, YELLOW], [2009.5, -3355, 20, GREY], [2024.5, -3386, 25, '#a08a5c'], [2043, -3372, -40, DARK], [2018, -3309, 20, '#8d8468']] },
  'marieholm-recycling': { lift: 0.12, at: [[2219, -4766, 70, YELLOW], [2265, -4798.5, 80, YELLOW]] },
};

export default {
  name: 'marieholm-diggers',
  order: 62, // after the ground there
  init(ctx) {
    if (!ctx.outskirtsBuilding) return; // no ground there
    ctx.later('marieholm-diggers', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
      const material = new MeshLambertMaterial({ vertexColors: true, name: 'marieholm-diggers' });
      for (const [name, { lift, at }] of Object.entries(YARDS)) {
        const mesh = new Mesh(mergeGeometries(at.flatMap(([x, z, turn, colour]) => {
          const k = kit(x, ctx.terrain.drawnAt(x, z) + lift, z, ((turn + 90) * Math.PI) / 180, 0.9);
          excavator(ctx, k, colour);
          return k.parts;
        })), material);
        mesh.name = name;
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.geometry.computeBoundingSphere();
        const { center } = mesh.geometry.boundingSphere;
        await add(mesh);
        ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(center) < SEEN; });
      }
    }, { standard: true });
  },
};
