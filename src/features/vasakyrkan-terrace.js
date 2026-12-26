// The edge of Vasakyrkan's terrace towards Vasagatan: rounded stone posts with an iron rail between them, over the lawn that slopes to the street
// (docs/reference/city-parks.md). Where they stand is the fence line of the city's survey (Baskarta, CC0); their sizes and the distance between them are guesses.
import { cylinder } from '../core/quick-shapes.js';
import { along, laidShapes } from '../yards/laid-shapes.js';

const LINE = [361.1, 1114.2, 365.2, 1113.6, 369.2, 1112.5, 372.9, 1111.8, 376.5, 1111.4, 380.1, 1111.3, 385.2, 1111.9, 389, 1112.2, 392.9, 1112.3]; // x, z, x, z, ...
const BAY = 2.2, DEEP = 0.4, RAIL = 0.022, RAIL_AT = 0.62; // m
const POST = [[-DEEP, 0.17], [0.68, 0.155], [0.78, 0.13], [0.84, 0.08], [0.86, 0.02]]; // m over the ground, radius: round, with a dome on top
const GRANITE = ['#8d8a84', '#97948d', '#85827c'], IRON = '#1c1e1f';
const SEEN = 260; // m

export default {
  name: 'vasakyrkan-terrace',
  order: 98.7, // the ground is level under the streets
  init(ctx) {
    const { THREE } = ctx, { lay, show } = laidShapes(THREE), Y = new THREE.Vector3(0, 1, 0);
    const at = ([x, z], up) => new THREE.Vector3(x, ctx.heightAt(x, z) + up, z);
    const posts = along(LINE, BAY), items = [];
    posts.forEach((p, i) => {
      for (let k = 0; k + 1 < POST.length; k++) lay(cylinder(POST[k + 1][1], POST[k][1], POST[k + 1][0] - POST[k][0], 10), Y, at(p, POST[k][0]), at(p, POST[k + 1][0]), GRANITE[i % GRANITE.length]);
      const next = posts[i + 1];
      if (!next) return;
      const a = at(p, RAIL_AT), b = at(next, RAIL_AT), dx = next[0] - p[0], dz = next[1] - p[1];
      lay(cylinder(RAIL, RAIL, a.distanceTo(b), 6), Y, a, b, IRON);
      items.push({ x: p[0] + dx / 2, z: p[1] + dz / 2, rot: Math.atan2(-dz, dx), half: Math.hypot(dx, dz) / 2 });
    });
    ctx.posts?.push({ kind: 'fence', items, parts: ({ half }) => [[-half, 0, half, 0, 0.12]] });
    show(ctx, 'vasakyrkan-terrace', SEEN);
  },
};
