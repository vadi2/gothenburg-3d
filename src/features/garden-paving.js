// Drives, forecourts and patios in the gardens of villas, as the city's aerial photos show them: public/data/garden-paving.json, from
// pipeline/garden_paving.py. The terraces by the big pond in Slottsskogen too. Laid on the lawns once, a little per frame. The plants and things of the villa gardens (all but letterboxes and gates) keep off them: src/yards/paving.js.
import { triangulateRings } from '../core/geo.js';
import { drape } from '../core/drape.js';
import { likeMesh } from '../core/warm-programs.js';

const TILE = 160, SEEN = { standard: 900, cinematic: 1800 }; // m: one mesh for each square of this size and kind; from how far it is drawn
const LIFT = 0.045; // m above the ground: over the lawns, under the asphalt of streets and car parks
// Where paving lies is read off the photos; which kind it is, and the colours, are guesses in their tone. Linear.
const KINDS = [['asphalt-worn', [0.16, 0.158, 0.155]], ['concrete-slabs', [0.33, 0.315, 0.29]], ['concrete-slabs', [0.32, 0.262, 0.228]], ['asphalt-worn', [0.23, 0.172, 0.152]], ['concrete-slabs', [0.3, 0.29, 0.275]]]; // two reddish ones, pipeline/pond_terraces.py and the lanes of Grimmereds by, pipeline/grimmered_grounds.py; paths to front doors, pipeline/garden_paths.py
const LAID = 0.12; // from yard to yard the tone differs by as much

export default {
  name: 'garden-paving',
  order: 94, // before the grass
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx, seen = SEEN[ctx.quality] ?? SEEN.standard, tiles = [];
    if (!terrain) return;
    const materials = KINDS.map(([photo]) => ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), photo));
    for (const m of materials) ctx.prepare(likeMesh(m));
    ctx.sky?.onChange?.((sky) => { for (const m of materials) m.color.setScalar(sky.rain ? 0.72 : 1); });
    const lay = function* ({ paved }) {
      const squares = new Map();
      for (const [kind, ...rings] of paved) {
        const key = `${kind},${Math.floor(rings[0][0] / 10 / TILE)},${Math.floor(rings[0][1] / 10 / TILE)}`;
        squares.get(key)?.push(rings) ?? squares.set(key, [rings]);
      }
      for (const [key, yards] of squares) {
        const kind = +key[0], position = [], color = [];
        for (const [i, rings] of yards.entries()) {
          const flat = triangulateRings(rings, 0), tone = 1 + LAID * Math.sin(rings[0][0] * 12.9 + rings[0][1] * 78.2);
          position.push(...flat);
          for (let v = 0; v < flat.length; v += 3) color.push(...KINDS[kind][1].map((c) => c * tone));
          if (i % 20 === 19) yield;
        }
        const made = drape({ position, color, lift: LIFT, tol: LIFT / 2 }, terrain), geo = new THREE.BufferGeometry();
        for (const name of ['position', 'normal', 'color']) geo.setAttribute(name, new THREE.BufferAttribute(made[name], 3));
        geo.computeBoundingSphere();
        const mesh = new THREE.Mesh(geo, materials[kind]);
        mesh.name = 'roads'; // that keeps the grass away
        mesh.receiveShadow = true;
        scene.add(mesh);
        tiles.push(mesh);
        yield;
      }
    };
    const work = lay(await ctx.load('garden-paving'));
    const last = new THREE.Vector3(Infinity, 0, 0); // where the camera was when the squares within sight were last chosen
    let busy = true;
    ctx.onUpdate(() => {
      if (busy && ctx.spare(() => work.next().done)) busy = false;
      if (!busy && last.distanceToSquared(camera.position) < 25) return;
      last.copy(camera.position);
      for (const m of tiles) { const { center, radius } = m.geometry.boundingSphere; m.visible = center.distanceTo(last) < seen + radius; }
    });
  },
};
