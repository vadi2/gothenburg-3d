// The cleared plot before Kungsladugården's manor house at Klippan: low kerbs of concrete left from what stood there, and a railing of
// galvanised tube along the lane. The lines are read off the city's aerial photo of 2025 (CC0), the look off street photos (docs/reference/worst-first.md);
// the heights are guesses. Its bare stone is in the data: CLEARED in pipeline/asphalt_yards.py.
import { box, cylinder } from '../core/quick-shapes.js';
import { along, laidShapes } from '../yards/laid-shapes.js';

const RAILING = [-3430, 1945, -3421, 1952.4, -3412.6, 1959.4]; // x, z, x, z, ...
const KERBS = [
  [-3419.5, 1918.6, -3414, 1924.2, -3425.8, 1933.5],
  [-3428.5, 1940, -3420, 1946.6, -3411.5, 1953.3, -3402, 1959.6],
  [-3372.5, 1922.5, -3366.5, 1926.5, -3361.5, 1929.4],
  [-3386.8, 1936.5, -3382.2, 1930.8],
];
const HIGH = 1, TUBE = 0.024, BAY = 2.2, DEEP = 0.4; // m
const KERB = { wide: 0.16, high: 0.18, long: 1.0 };  // m
const ZINC = '#9aa0a1', CONCRETE = ['#a39f96', '#98948b', '#aca89f'];
const SEEN = 260; // m

export default {
  name: 'klippan-plot',
  order: 98.7, // the ground is level under the streets
  init(ctx) {
    const { THREE } = ctx, { lay, show } = laidShapes(THREE);
    const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), at = ([x, z], up) => new THREE.Vector3(x, ctx.heightAt(x, z) + up, z);
    const tube = (a, b) => lay(cylinder(TUBE, TUBE, a.distanceTo(b), 7), Y, a, b, ZINC);

    const posts = along(RAILING, BAY), items = [];
    posts.forEach((p, i) => {
      tube(at(p, -DEEP), at(p, HIGH));
      const next = posts[i + 1];
      if (!next) return;
      for (const h of [HIGH, HIGH / 2]) tube(at(p, h), at(next, h));
      const dx = next[0] - p[0], dz = next[1] - p[1];
      items.push({ x: p[0] + dx / 2, z: p[1] + dz / 2, rot: Math.atan2(-dz, dx), half: Math.hypot(dx, dz) / 2 });
    });
    ctx.posts?.push({ kind: 'fence', items, parts: ({ half }) => [[-half, 0, half, 0, 0.06]] });

    let laid = 0;
    for (const line of KERBS) {
      const stones = along(line, KERB.long);
      for (let i = 0; i + 1 < stones.length; i++) {
        const up = KERB.high / 2 - 0.12, a = at(stones[i], up), b = at(stones[i + 1], up); // half of it in the ground
        lay(box(KERB.wide, KERB.high + 0.24, a.distanceTo(b) - 0.012), Z, a, b, CONCRETE[laid++ % CONCRETE.length]);
      }
    }

    show(ctx, 'klippan-plot', SEEN);
  },
};
