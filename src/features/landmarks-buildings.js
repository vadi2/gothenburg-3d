// Landmark buildings: hand-built models of the houses every Gothenburger knows, standing on their real outlines.
// The models live in src/features/landmarks/*.js, each file exporting a list of
//   { name, at: [x, z] inside the footprint, origin: [x, z], heading, door: [lx, lz], build(p, f, drop),
//     solids: rings of parts that stand outside the outline and stop the bike, open: true = only the solids stop it,
//     keep: height in dm = the outline stays in the list of buildings, for its shops and passages, and only is not extruded }
// Local frame: metres, +x along `heading` (degrees counter-clockwise from east), +z out of the main front, y = 0 at the door.
import { createSites } from '../core/landmark-kit.js';
import { facade, LIT, ROOM } from './landmarks/facade.js';
import oldTown from './landmarks/old-town.js';
import station from './landmarks/station.js';
import churches from './landmarks/churches.js';
import parks from './landmarks/parks.js';
import korsvagen from './landmarks/korsvagen.js';
import others from './landmarks/others.js';
import west from './landmarks/west.js';
import centre from './landmarks/centre.js';
import roundTown from './landmarks/round-town.js';
import waterfrontPark from './landmarks/waterfront-park.js';
import hillHarbour from './landmarks/hill-harbour.js';
import canalLundby from './landmarks/canal-lundby.js';
import torget from './landmarks/torget.js';
import villaHisingen from './landmarks/villa-hisingen.js';
import stampenLinne from './landmarks/stampen-linne.js';
import museumSchool from './landmarks/museum-school.js';
import hagaHarbour from './landmarks/haga-harbour.js';
import hagaEdge from './landmarks/haga-edge.js';
import modernHalls from './landmarks/modern-halls.js';
import harlandaTerminal from './landmarks/harlanda-terminal.js';
import packhusplatsen from './landmarks/packhusplatsen.js';
import schoolJarntorget from './landmarks/school-jarntorget.js';
import hagaCorners from './landmarks/haga-corners.js';
import liseberg from './landmarks/liseberg.js';
import chalmers from './landmarks/chalmers.js';
import guldheden from './landmarks/guldheden.js';
import parkTheatre from './landmarks/park-theatre.js';
import nordstan from './landmarks/nordstan.js';
import hisingsbron from './landmarks/hisingsbron.js';

const BUILDINGS = [...oldTown, ...packhusplatsen, ...hagaEdge, ...station, ...churches, ...parks, ...korsvagen, ...others, ...west, ...centre, ...roundTown, ...waterfrontPark, ...hillHarbour, ...torget, ...museumSchool, ...canalLundby, ...stampenLinne, ...hagaHarbour, ...villaHisingen, ...modernHalls, ...harlandaTerminal, ...schoolJarntorget, ...hagaCorners, ...chalmers, ...guldheden, ...nordstan, ...hisingsbron, ...liseberg, ...parkTheatre];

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
