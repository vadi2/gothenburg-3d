// The yards between the slabs of Landalabergen (T59): shrubs in the walled beds and front gardens, which yards.js plants, and squares laid with brick.
// Where: src/yards/landala-beds.js. The lawns, the beds of flowers and the asphalt are in the landuse layer.
import { triangulateRings } from '../core/geo.js';
import { drape } from '../core/drape.js';
import { likeMesh } from '../core/warm-programs.js';
import { LANDALA_ROWS, LANDALA_BRICK } from '../yards/landala-beds.js';
import { KARL_GUSTAV_ROWS } from '../yards/karl-gustavsgatan-court.js';
import { JOHANNEBERG_ROWS } from '../yards/johannebergsskolan-yard.js';
import { LOOKS } from '../buildings/districts/guldheden.js';

const LONGEST = 5;               // m, of one row: the ground bends
const WALLED = 1.2;              // m: narrower rows fill a bed between two walls
const BRICK = [0.28, 0.21, 0.185]; // linear; after the aerial photo of 2025
const LIFT = 0.04, SEEN = { standard: 700, cinematic: 1500 }; // m

export default {
  name: 'landala-yards',
  order: 42,
  init(ctx) {
    const { THREE, scene, terrain } = ctx;
    // The octagon of the care home stands on the ground, mostly outside the outline that the map has of the house: buildings.js makes only that one solid.
    ctx.addCollider(Float64Array.from(LOOKS.careOctagon.tower.ring, (v, i) => (i % 2 ? -v : v)), 'building');
    const items = [...LANDALA_ROWS, ...JOHANNEBERG_ROWS, ...KARL_GUSTAV_ROWS].flatMap(([[ax, az], [bx, bz], wide], n) => {
      const long = Math.hypot(bx - ax, bz - az), many = Math.ceil(long / LONGEST), rot = Math.atan2(bx - ax, bz - az);
      return Array.from({ length: many }, (_, i) => {
        const t = (i + 0.5) / many;
        return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, rot, len: long / many, wide, kind: 'shrubs', h: 0.75 + 0.3 * ((n * 0.618) % 1), luck: (n * 0.382) % 1 };
      });
    });
    (ctx.gardenHedges ??= []).push(...items);
    // Not in the narrow beds: their walls are solid, and surveyed-edges.js would leave out a wall that near to a plant.
    ctx.posts.push({ kind: 'planting', items: items.filter((r) => r.wide >= WALLED), shade: [], parts: ({ len }) => [[0, 0.4 - len / 2, 0, len / 2 - 0.4, 0.35]] });
    if (!terrain) return;

    const material = ctx.materials.cover(new THREE.MeshLambertMaterial({ color: new THREE.Color(...BRICK), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 'brick-red');
    ctx.prepare(likeMesh(material));
    ctx.sky?.onChange?.((sky) => material.color.setRGB(...BRICK).multiplyScalar(sky.rain ? 0.72 : 1));
    const reach = SEEN[ctx.quality] ?? SEEN.standard;
    const lay = () => {
      const made = drape({ position: LANDALA_BRICK.flatMap((rings) => triangulateRings(rings, 0)), lift: LIFT, tol: LIFT / 2 }, terrain), geometry = new THREE.BufferGeometry();
      for (const name of ['position', 'normal']) geometry.setAttribute(name, new THREE.BufferAttribute(made[name], 3));
      geometry.computeBoundingSphere();
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = 'roads'; // that keeps the grass away
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };
    let mesh = null;
    ctx.onUpdate(() => {
      if (!mesh && !ctx.spare(() => !!(mesh = lay()))) return;
      const { center, radius } = mesh.geometry.boundingSphere;
      mesh.visible = center.distanceTo(ctx.camera.position) < radius + reach;
    });
  },
};
