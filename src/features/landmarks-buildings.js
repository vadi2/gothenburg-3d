// Landmark buildings: hand-built models of the houses every Gothenburger knows, standing on their real outlines.
// The models live in src/features/landmarks/*.js, each file exporting a list of
//   { name, at: [x, z] inside the footprint, origin: [x, z], heading, door: [lx, lz], build(p, f, drop),
//     solids: rings of parts that stand outside the outline and stop the bike, open: true = only the solids stop it,
//     keep: height in dm = the outline stays in the list of buildings, for its shops and passages, and only is not extruded }
// Local frame: metres, +x along `heading` (degrees counter-clockwise from east), +z out of the main front, y = 0 at the door.
import { createSites } from '../core/landmark-kit.js';
import { facade, LIT, ROOM } from './landmarks/facade.js';

// Every file in landmarks/ whose default export is a list takes part; the others there are shared parts. Nothing to register here.
const FILES = import.meta.glob('./landmarks/*.js', { eager: true, import: 'default' });
const BUILDINGS = Object.keys(FILES).sort().flatMap((k) => (Array.isArray(FILES[k]) ? FILES[k] : []));

export default {
  name: 'landmarks-buildings',
  order: 9, // after terrain, before buildings: the extruded footprints we replace are taken out of the layer first
  async init(ctx) {
    const { replace, site, group, noGrass } = await createSites(ctx, 'landmarks-buildings', { closed: true, flood: 0.3 });
    let triangles = 0;
    BUILDINGS.forEach((b, i) => {
      const ring = replace(...b.at, { reach: 150, solid: !b.open, keep: b.keep });
      if (!ring) return; // the data changed: keep whatever stands there now
      for (const [x, z] of b.also ?? []) replace(x, z, { reach: 150 });
      for (const [x, z] of b.gone ?? []) replace(x, z, { solid: false }); // pulled down since the map was drawn
      const [x, z] = b.origin, rot = (b.heading * Math.PI) / 180, [lx, lz] = b.door ?? [0, 0];
      const world = (a, c) => [x + a * Math.cos(rot) + c * Math.sin(rot), z - a * Math.sin(rot) + c * Math.cos(rot)];
      const level = ctx.heightAt(...world(lx, lz));
      for (const r of b.solids ?? []) ctx.addCollider(Float64Array.from(r.flatMap((v) => world(...v))), 'landmark');
      let details;
      const m = site(b.name, x, z, rot, ring, (p, drop) => {
        const f = facade(p, i + 1, b.hall ? LIT : ROOM);
        if (b.fine) details = site(`${b.name}, details`, x, z, rot, ring, (q) => { // `fine`: window frames and the like in a mesh that casts no shadow
          f.fine = facade(q, i + 1);
          b.build(p, f, drop);
          f.fine.done();
        }, () => level);
        else b.build(p, f, drop);
        f.done();
      }, () => level);
      if (details) { m.add(details); details.position.set(0, 0, 0); details.rotation.set(0, 0, 0); details.castShadow = details.userData.depthFirst = false; triangles += details.geometry.attributes.position.count / 3; }
      triangles += m.geometry.attributes.position.count / 3;
    });
    noGrass();
    ctx.stats.landmarkBuildings = group.children.length;
    ctx.stats.landmarkBuildingsTriangles = triangles;
  },
};
