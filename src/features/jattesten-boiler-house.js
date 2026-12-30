// By Jättesten's boiler house: its tall chimney stands beside the house, and its porch before it, so buildings.js does not make them solid; the floor and the plants of its terrace
// (../landmarks/jattesten-terrace.js draws it); and three flagpoles in the bed along the street.
import { LOOKS } from '../buildings/districts/jattesten.js';
import { JATTESTEN_TERRACE, POLES, PORCH, TERRACE_BOX, inBed, terraceFloor, terracePlants } from '../landmarks/jattesten-terrace.js';
import { model, cyl } from './street-models.js';

const TALL = 8; // m, the flagpoles: a guess

export default {
  name: 'jattesten-boiler-house',
  order: 10.5, // after landmarks-buildings.js, which sets ctx.terraceAt, and those that take it as a sign that it ran; before anything is planted
  init(ctx) {
    const { THREE, scene } = ctx, parts = [], base = ctx.heightAt(JATTESTEN_TERRACE.e, -JATTESTEN_TERRACE.n), others = ctx.terraceAt;
    ctx.terraceAt = (x, z) => !!others?.(x, z) || (x > TERRACE_BOX.minx && x < TERRACE_BOX.maxx && z > TERRACE_BOX.minz && z < TERRACE_BOX.maxz && terraceFloor(x, z) !== null); // nothing grows here, and the survey's walls are the model's
    // From the first frame on: street and lawn are laid by then, and stay under the paving. The pavement comes later: paveY in street-details.js keeps it down.
    ctx.onUpdate(function raise() {
      if (raise.done) return;
      raise.done = true;
      ctx.raiseGround((x, z, h) => Math.max(h, base + (terraceFloor(x, z) ?? -Infinity)), TERRACE_BOX);
    });
    (ctx.gardenHedges ??= []).push(...terracePlants(base));
    ctx.addCollider(Float64Array.from(LOOKS.jattClubSouth.tower[0].ring, (v, i) => (i % 2 ? -v : v)), 'building');
    ctx.addCollider(Float64Array.from(PORCH), 'building');
    const [x0, z0, y0] = inBed(POLES[0]);
    for (const u of POLES) {
      const [x, z] = inBed(u), dx = x - x0, dz = z - z0;
      parts.push([cyl(THREE, 0.032, 0.055, TALL, 10, dx, TALL / 2, dz), '#f2f2ee'], [cyl(THREE, 0.06, 0.06, 0.06, 8, dx, TALL, dz), '#d8d8d4']);
      ctx.addCollider(Float64Array.from([-1, -1, 1, -1, 1, 1, -1, 1].map((s, i) => (i % 2 ? z : x) + 0.1 * s)), 'building');
    }
    const poles = new THREE.Mesh(model(THREE, parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
    Object.assign(poles, { name: 'jattesten-flagpoles', castShadow: true });
    poles.position.set(x0, base + y0, z0);
    scene.add(poles);
  },
};
