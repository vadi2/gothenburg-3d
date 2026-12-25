// The cars on the roof of the black hall by the motorway in Krokslätt (buildings/districts/molndal.js), where they stood on the city's aerial photo of 2021.
// Nobody gets up there, so they are plain shapes in one mesh. Those of traffic/parked.js are solid from the ground up, and would stand in the hall.
import { Color, Float32BufferAttribute, BufferGeometry, InstancedMesh, Matrix4, MeshLambertMaterial } from 'three';
import { boxes } from '../traffic/parked-far.js';

// x, z, how far the car is turned from east to south, number of its paint.
const DECK_CARS = [
  [2576.7, 3782.7, 1.4, 0], [2579.1, 3782.5, 1.4, 0], [2581.5, 3782.3, 1.4, 3], [2584, 3782, 1.4, 4], [2586.4, 3781.8, 1.4, 0], [2588.8, 3781.6, 1.4, 1], [2591.2, 3781.4, 1.4, 4],
  [2593.7, 3781.1, 1.4, 0], [2571.9, 3787.1, -0.17, 1], [2573.1, 3789.2, -0.2, 1], [2572.8, 3792.9, -0.55, 0], [2573.5, 3795.5, -0.55, 0], [2573.8, 3798.2, -0.55, 1], [2574.2, 3801.3, -0.55, 0],
  [2574.9, 3803.7, -0.55, 1], [2575.2, 3806.5, -0.55, 0], [2575.8, 3809.4, -0.55, 0], [2576.1, 3812.1, -0.55, 0], [2577, 3814.7, -0.55, 2], [2587.1, 3796, 0.05, 1], [2583, 3802.5, 0.05, 1],
  [2583.5, 3805.3, 0.05, 1], [2588.4, 3803.9, 0.05, 1], [2588.3, 3806.8, 0.05, 0], [2584.1, 3810.9, 0.05, 0], [2585.4, 3813.3, 0.05, 2], [2594.8, 3792.9, -0.55, 0], [2596, 3798.1, -0.55, 1],
  [2596.3, 3800.9, -0.55, 1], [2596.5, 3803.6, -0.55, 0], [2597.1, 3806.4, -0.55, 1], [2597.5, 3809, -0.55, 2], [2597.9, 3811.5, -0.55, 0], [2616.9, 3809.4, -0.17, 1],
  [2617.5, 3811.9, -0.17, 1], [2618.4, 3815.4, -0.17, 1], [2618.3, 3818.1, -0.17, 0], [2619, 3820.3, -0.17, 1], [2619.7, 3825.2, -0.17, 0], [2620.2, 3827.9, -0.17, 0],
  [2620.5, 3830.6, -0.17, 1], [2621.3, 3832.7, -0.17, 0], [2582.1, 3821.6, 1.4, 1], [2584.2, 3821.3, 1.4, 1], [2586.5, 3821.1, 1.4, 0], [2588.9, 3820.7, 1.4, 0], [2591.4, 3820.5, 1.4, 1],
  [2593.6, 3820, 1.4, 4], [2595.9, 3819.1, 1.4, 4], [2598.4, 3818.6, 1.4, 0], [2601, 3818, 1.4, 0], [2603.4, 3817.7, 1.4, 1], [2605.5, 3817.4, 1.4, 1], [2608, 3817.2, 1.4, 0],
  [2613.6, 3837.3, 1.4, 0], [2616.2, 3837, 1.4, 1], [2618.7, 3836.5, 1.4, 2],
];
const PAINT = ['#d9dadb', '#3a3f44', '#7d8387', '#a5281f', '#3c566f'].map((c) => new Color(c).lerp(new Color('#7f8c9a'), 0.12)); // white, black, grey, red, blue, each with a little of the sky in it
const CORNER = [2596.4, 3808.8], DECK = 4.9; // m: the roof above the ground at that spot, measured in the game

/** A car of 4.5 x 1.8 x 1.45 m: wheels, body, bonnet and boot, windows, roof. */
function shape() {
  const { position, normal, color, box } = boxes();
  for (const [back, front] of [[-1.7, -1.06], [1.0, 1.64]]) box([0.86, back, front, 0], [0.86, back + 0.08, front - 0.08, 0.6], 0.02, undefined, false);
  box([0.82, -2.18, 2.18, 0.2], [0.9, -2.25, 2.25, 0.5], 0.75, undefined, false);
  box([0.9, -2.25, 2.25, 0.5], [0.82, -2.15, 2.05, 0.88], 1);
  box([0.79, -2.0, 1.0, 0.88], [0.62, -1.55, 0.2, 1.4], 0.06, undefined, false);
  box([0.62, -1.55, 0.2, 1.4], [0.58, -1.45, 0.1, 1.45], 1);
  const geo = new BufferGeometry();
  for (const [name, a] of [['position', position], ['normal', normal], ['color', color]]) geo.setAttribute(name, new Float32BufferAttribute(a, 3));
  return geo;
}

export default {
  name: 'krokslatt-deck-cars',
  order: 12, // after the buildings
  init(ctx) {
    if (!ctx.buildings) return; // ?only=
    const mesh = new InstancedMesh(shape(), new MeshLambertMaterial({ vertexColors: true }), DECK_CARS.length), to = new Matrix4(), y = ctx.heightAt(...CORNER) + DECK;
    DECK_CARS.forEach(([x, z, turn, paint], i) => {
      mesh.setMatrixAt(i, to.makeRotationY((i % 3 ? 0.5 : -0.5) * Math.PI - turn).setPosition(x, y, z));
      mesh.setColorAt(i, PAINT[paint]);
    });
    mesh.name = 'krokslatt-deck-cars';
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    ctx.scene.add(mesh);
  },
};
