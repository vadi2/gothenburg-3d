// Puts Odinsplatsen into the city: what it looks like is in landmarks/odinsplatsen.js.
import { createSites } from '../core/landmark-kit.js';
import { waterMesh } from '../landmarks/falling-water.js';
import { CAFE, DEEP, HUTS, OUTER, SOLID, SQUARE, STEPS, TABLE_ROOM, buildCafe, buildHut, buildSquare, buildTables, gravel, holes, roundAt, solids, squareWater, tablesInWorld } from '../landmarks/odinsplatsen.js';

const PINK = [0.95, 0.58, 0.41]; // by its red street-surfaces.js knows the gravel of Trädgårdsföreningen: core/landuse-mesh.js

export default {
  name: 'odinsplatsen',
  order: 9.5, // after landmarks-buildings.js, which sets ctx.terraceAt; before buildings: ours are taken out of the layer first
  async init(ctx) {
    if (!ctx.terrain) return;
    const { THREE } = ctx, { x, z } = SQUARE, { site, solid, circle, group, replace, noGrass } = await createSites(ctx, 'odinsplatsen', { flood: 0.4 });
    const level = ctx.heightAt(x, z);
    (ctx.groundHoles ??= []).push(...holes()); // terrain-trenches.js opens the ground
    const square = site('Odinsplatsen', x, z, 0, circle(x, z, OUTER.r), (p) => { buildSquare(THREE, p); buildTables(p); }, () => level);
    group.add(waterMesh(ctx, squareWater(), square));
    solid(x, z, SOLID, 32);
    for (const ring of solids()) ctx.addCollider(ring, 'landmark');
    for (const [tx, tz] of tablesInWorld()) solid(tx, tz, TABLE_ROOM, 8);

    const house = (name, at, build) => {
      const ring = replace(...at);
      if (!ring) return; // the data changed: keep whatever stands there now
      const corners = Array.from({ length: ring.length / 2 }, (_, i) => [ring[2 * i], ring[2 * i + 1]]), [cx, cz] = [0, 1].map((k) => corners.reduce((s, c) => s + c[k], 0) / corners.length);
      site(name, cx, cz, 0, ring, (p, drop) => build(p, corners.map(([px, pz]) => [px - cx, pz - cz]), drop), (mean, max) => max);
    };
    house('Odinsplatsen, café', CAFE, (p, ring, drop) => buildCafe(THREE, p, ring, drop));
    HUTS.forEach(([hx, hz, h, green], i) => house(`Odinsplatsen, hut ${i + 1}`, [hx, hz], (p, ring, drop) => buildHut(THREE, p, ring, h, drop, green)));

    // The gravel goes on without a seam: the same material as that of the map, which is ready when the first frame comes.
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(gravel(), 3));
    g.computeVertexNormals();
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => PINK).flat(), 3));
    const floor = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    floor.name = 'odinsplatsen-gravel';
    floor.position.set(x, level, z);
    floor.receiveShadow = floor.userData.terrace = true;
    // That material writes no depth: on the map the terrain below does it. Here is a hole, so a sheet that is only depth follows at once, or the sky covers the gravel.
    const depth = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false }));
    depth.name = 'odinsplatsen-gravel-depth';
    depth.position.copy(floor.position);
    depth.userData.terrace = true;
    floor.renderOrder = -2;
    depth.renderOrder = -1;
    group.add(floor, depth);

    const others = ctx.terraceAt;
    ctx.terraceAt = (wx, wz) => !!others?.(wx, wz) || roundAt(wx, wz) !== null; // nothing grows here
    const reach = STEPS.out, box = { minx: x - reach, minz: z - reach, maxx: x + reach, maxz: z + reach };
    ctx.onUpdate(function lower() { // from the first frame on, when everything on the ground has been laid on the ground of the map
      if (lower.done) return;
      lower.done = true;
      ctx.raiseGround((wx, wz, h) => { const y = roundAt(wx, wz); return y === null ? h : level + y; }, box);
      const sunk = ctx.sunkAt; // landuse.js still knows the gravel of the map, which was cut out here: wheels and feet would hang where it lay
      if (sunk) ctx.sunkAt = (wx, wz) => (roundAt(wx, wz) === null ? sunk(wx, wz) : 0);
      let laid = null;
      ctx.scene.getObjectByName('landuse')?.traverse((m) => { laid ??= m.isMesh ? m.material : null; });
      if (laid) floor.material = laid;
    });
    noGrass();
    ctx.stats.odinsplatsen = { level, deep: DEEP };
  },
};
