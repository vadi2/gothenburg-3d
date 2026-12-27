// What is being built north of Brunnsbo, as it stood on the city's aerial photo of 2025 (T72): two houses by Selma Lagerlöfs torg, up to the deck over the ground floor, with their crane, the lorry and the
// cabins; and on the old quay by the river the rig that drives piles, an excavator and the heads of the piles that are down. Where things stand is seen, to about half a metre; their heights are judged from shadows.
// The ground there and the goods on it: yards/far/selma-site.js and backa-works.js.
import { CylinderGeometry, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pointInRing } from '../core/geo.js';
import { crawlerCrane, excavator, kit, loader, mixer, pileRig } from '../yards/machines.js';

const CAST = '#a4968e', HOLLOW = ['#b0aea3', '#a6a49a', '#b8b6ab'], WALL = '#a9a7a0', DARK = '#33363a', PLY = '#b29a72', STEEL = '#8b9195', YELLOW = '#d9a514', WHITE = '#dfe1df', FORM = '#2f5f5a';
const SEEN = 700; // m: from how far away they are drawn
const LIFT = 0.2;  // m: the paving there lies so high above the ground (features/far-yards.js)
const DECK = 3.4;  // m: the top of both decks

/** The heads of the piles on the quay: where they are down, and the rows they stand in. */
const PILED = [1533, -2832, 1545, -2790, 1555, -2790, 1564, -2822, 1572, -2850, 1581, -2887, 1546, -2893, 1552, -2866, 1556, -2850, 1546, -2836], ROWS = { along: [0.26, -0.966], step: 3.9, apart: 4.3 };

/** The northern house: an L of cast concrete on its props, x along the square, z away from it, in metres from its corner. */
function cast(ctx, at) {
  const k = at(400.5, -3945.5, -0.302), wings = [[0, 0, 32, 9.8], [21.7, 9.8, 32, 30]];
  const outline = [[0, 0], [32, 0], [32, 30], [21.7, 30], [21.7, 9.8], [0, 9.8]];
  const columns = [...[3, 9.5, 16, 22.5, 29.5].flatMap((x) => [[x, 2.6], [x, 7.2]]), ...[14.5, 20, 25.5].flatMap((z) => [[24.2, z], [29.5, z]])];
  for (const [x0, z0, x1, z1] of wings) {
    k.box(x1 - x0, 0.3, z1 - z0, (x0 + x1) / 2, DECK - 0.15, (z0 + z1) / 2, CAST);
    k.box(x1 - x0, 0.06, z1 - z0, (x0 + x1) / 2, DECK - 0.35, (z0 + z1) / 2, PLY); // the boards it was cast on
    k.box(x1 - x0, 0.35, z1 - z0, (x0 + x1) / 2, 0, (z0 + z1) / 2, WALL);
    for (let x = x0 + 0.8; x < x1; x += 1.7) {
      k.box(0.1, 0.18, z1 - z0, x, DECK - 0.47, (z0 + z1) / 2, YELLOW);
      for (let z = z0 + 0.8; z < z1; z += 1.7) k.box(0.07, DECK - 0.5, 0.07, x, DECK / 2 - 0.25, z, STEEL);
    }
  }
  for (const [x, z] of columns) {
    k.box(0.4, DECK - 0.4, 0.4, x, DECK / 2 - 0.2, z, WALL);
    for (const [u, v] of [[-0.12, -0.12], [0.12, -0.12], [0.12, 0.12], [-0.12, 0.12]]) k.box(0.03, 0.9, 0.03, x + u, DECK + 0.45, z + v, DARK); // the next one starts here
  }
  outline.forEach(([ax, az], i) => { // a gangway of boards with its rail all round
    const [bx, bz] = outline[(i + 1) % outline.length], along = ax !== bx, long = Math.abs(bx - ax) + Math.abs(bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2, sx = along ? 0 : Math.sign(bz - az), sz = along ? -Math.sign(bx - ax) : 0; // outwards
    const bar = (thick, high, y, out, col) => k.box(along ? long : thick, high, along ? thick : long, mx + sx * out, y, mz + sz * out, col);
    bar(0.7, 0.05, DECK - 0.25, 0.4, PLY);
    for (const y of [0.35, 0.85]) bar(0.04, 0.12, DECK + y - 0.2, 0.75, PLY);
    const n = Math.round(long / 1.9);
    for (let j = 0; j <= n; j++) k.box(0.05, 1.2, 0.05, ax + ((bx - ax) * j) / n + sx * 0.75, DECK + 0.25, az + ((bz - az) * j) / n + sz * 0.75, STEEL);
  });
  for (const [x0, z0, x1, z1] of wings) ctx.addCollider(Float64Array.from([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].flatMap((p) => k.world(...p))), 'landmark');
  return k.parts;
}

/** The western house: planks of hollow concrete on walls that came ready made, and south of them its floor with the shaft for stairs and lift. */
function planks(ctx, at) {
  const k = at(389.75, -3916.25, -0.445), half = [5, 12.2], n = 20;
  for (let i = 0; i < n; i++) k.box(10, 0.27, (2 * half[1]) / n - 0.03, 0, DECK - 0.135, (i + 0.5) * (2 * half[1] / n) - half[1], HOLLOW[(i * 2) % 3]);
  k.box(9.7, 0.3, 24.2, 0, 0, 0, DARK); // the floor in the shade
  for (const side of [-1, 1]) { // piers between openings, a band below them and one above
    k.box(0.2, DECK - 2.6, 24.4, side * 4.9, (DECK + 2.1) / 2 - 0.13, 0, WALL);
    k.box(0.2, 0.9, 24.4, side * 4.9, 0.3, 0, WALL);
    for (let i = 0; i <= 6; i++) k.box(0.2, 1.8, i % 6 ? 2.2 : 1.1, side * 4.9, 1.5, (i - 3) * 3.87 - Math.sign(i - 3) * (i % 6 ? 0 : -0.05), WALL);
    k.box(9.6, DECK - 0.27, 0.2, 0, (DECK - 0.27) / 2, side * 12.05, WALL);
  }
  for (const [x, z, wide, deep] of [[1.8, -6, 2.4, 1.8], [1.2, -1.4, 2.4, 0.9], [2.2, 5.6, 2.6, 0.9], [-2, 1.6, 0.8, 2.6]]) k.box(wide, 0.02, deep, x, DECK, z, DARK); // openings
  for (let i = 0; i < 40; i++) k.box(0.03, 0.8, 0.03, i % 2 ? 4.7 : -4.7, DECK + 0.35, (i >> 1) * 1.25 - 11.9, DARK);
  k.box(10.6, 0.4, 11.4, 0, 0.1, 18, CAST);
  for (let i = 0; i < 36; i++) k.box(0.03, 1, 0.03, i % 2 ? 5 : -5, 0.75, 12.6 + (i >> 1) * 0.62, DARK);
  k.box(6.4, 5.2, 5.4, 7.3, 2.6, 19.2, WALL); // the shaft, its forms still on top
  k.box(5.8, 0.5, 4.8, 7.3, 5.3, 19.2, FORM);
  for (let i = 0; i < 5; i++) k.box(0.12, 4.6, 5.5, 4.6 + i * 1.35, 2.5, 19.2, FORM);
  k.solid(ctx, 5, -12.2, 23.7);
  ctx.addCollider(Float64Array.from([[4.1, 16.5], [10.5, 16.5], [10.5, 21.9], [4.1, 21.9]].flatMap((p) => k.world(...p))), 'landmark');
  return k.parts;
}

/** Eight cabins on two floors, the doors of the upper ones on a gallery with yellow stairs. */
function cabins(ctx, at) {
  const k = at(414.2, -3890.2, -0.15);
  for (const y of [0.15, 2.95]) for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 2.52;
    k.box(6.4, 2.7, 2.46, 0, y + 1.35, z, '#c4c9c9');
    if (y > 2) k.box(6.5, 0.1, 2.5, 0, 5.7, z, i % 2 ? '#8fa9ba' : '#7f9cb0');
    for (const side of [-1, 1]) { k.box(0.05, 1, 1.3, side * 3.2, y + 1.6, z, DARK); k.box(0.06, 1.12, 0.08, side * 3.21, y + 1.6, z, WHITE); }
  }
  for (const y of [0.15, 2.95]) for (const x of [-1.8, 1.8]) k.box(0.95, 2.05, 0.06, x, y + 1.1, 5.04, '#5d6e7a');
  k.box(6.6, 0.1, 1.2, 0, 2.9, 5.65, YELLOW);
  for (const y of [3.45, 3.95]) k.box(6.6, 0.05, 0.05, 0, y, 6.2, YELLOW);
  for (let i = 0; i < 5; i++) k.box(0.07, 3.95, 0.07, (i - 2) * 1.62, 1.97, 6.2, YELLOW);
  for (let i = 0; i < 12; i++) k.box(0.28, 0.05, 1, -3.45 - i * 0.27, 2.7 - i * 0.23, 5.65, YELLOW); // the steps go down to the west
  k.solid(ctx, 3.3, -5.1, 6.3);
  ctx.addCollider(Float64Array.from([[-6.6, 5.1], [-3.3, 5.1], [-3.3, 6.3], [-6.6, 6.3]].flatMap((p) => k.world(...p))), 'landmark');
  return k.parts;
}

function machinesByTheSquare(ctx, at) {
  const crane = at(404.6, -3907.8, -2.58), lorry = at(404.8, -3917.6, 1.33), small = at(377.2, -3891.2, 2.1, 0.8);
  crawlerCrane(ctx, crane, { reach: 25.4, up: 17, rope: 9, colour: YELLOW });
  mixer(ctx, lorry, WHITE);
  loader(ctx, small);
  return [crane, lorry, small].flatMap((k) => k.parts);
}

function quay(ctx, at) {
  const rig = at(1513.2, -2797.2, -0.38), dig = at(1593.4, -2802.8, -2.94), small = [[1541.2, -2827.4, 0.5], [1558, -2862.4, 1.6], [1509.2, -2820.2, 1.2], [1533.6, -2818.4, 1.4]].map((p) => at(...p, 0.45));
  pileRig(ctx, rig, 24, '#3c4a66');
  excavator(ctx, dig, '#c9582c');
  for (const k of small) excavator(ctx, k, YELLOW);
  const heads = [], [ux, uz] = ROWS.along;
  for (let i = -20; i < 20; i++) for (let j = -20; j < 20; j++) {
    const luck = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1, u = (i + (luck - 0.5) * 0.4) * ROWS.step, v = (j + ((luck * 7) % 1 - 0.5) * 0.3) * ROWS.apart, x = 1558 + u * ux - v * uz, z = -2840 + u * uz + v * ux;
    if (luck < 0.1 || !pointInRing(x, z, PILED)) continue;
    const k = at(x, z, 0); // low enough to ride over
    k.part(new CylinderGeometry(0.17, 0.19, 0.75, 7).translate(0, 0.02 + luck * 0.1, 0), luck > 0.75 ? '#b9b7ae' : '#7d6a56');
    heads.push(...k.parts);
  }
  return [...rig.parts, ...dig.parts, ...small.flatMap((k) => k.parts), ...heads];
}

export default {
  name: 'backa-sites',
  order: 62, // after the ground there
  init(ctx) {
    if (!ctx.outskirtsBuilding) return; // no ground there
    ctx.later('backa-sites', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
      const at = (x, z, turn, size) => kit(x, ctx.terrain.drawnAt(x, z) + LIFT, z, turn, size), material = new MeshLambertMaterial({ vertexColors: true, name: 'backa-sites' });
      for (const [name, ...makers] of [['selma-site', cast, planks, cabins, machinesByTheSquare], ['quay-site', quay]]) {
        const mesh = new Mesh(mergeGeometries(makers.flatMap((make) => make(ctx, at))), material);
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
