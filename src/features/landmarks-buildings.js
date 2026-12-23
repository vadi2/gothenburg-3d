// Landmark buildings: hand-built models of the houses every Gothenburger knows, standing on their real outlines.
// The models live in src/features/landmarks/*.js, each file exporting a list of
//   { name, at: [x, z] inside the footprint, origin: [x, z], heading, door: [lx, lz], build(p, f, drop),
//     solids: rings of parts that stand outside the outline and stop the bike, open: true = only the solids stop it,
//     gates: false = no gateway where a street goes straight through the outline (landmarks/gateways.js),
//     keep: height in dm = the outline stays in the list of buildings, for its shops and passages, and only is not extruded }
// Local frame: metres, +x along `heading` (degrees counter-clockwise from east), +z out of the main front, y = 0 at the door.
import { createSites } from '../core/landmark-kit.js';
import { flatToXZArray } from '../core/geo.js';
import { carve, gateBlocks, gatesOf } from '../landmarks/gateways.js';
import { loadPassages, passageHeight, resample } from './passages.js';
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
import chalmers from './landmarks/chalmers.js';
import guldheden from './landmarks/guldheden.js';
import nordstan from './landmarks/nordstan.js';

const BUILDINGS = [...oldTown, ...packhusplatsen, ...hagaEdge, ...station, ...churches, ...parks, ...korsvagen, ...others, ...west, ...centre, ...roundTown, ...waterfrontPark, ...hillHarbour, ...torget, ...museumSchool, ...canalLundby, ...stampenLinne, ...hagaHarbour, ...villaHisingen, ...modernHalls, ...harlandaTerminal, ...schoolJarntorget, ...hagaCorners, ...chalmers, ...guldheden, ...nordstan];

export default {
  name: 'landmarks-buildings',
  order: 9, // after terrain, before buildings: the extruded footprints we replace are taken out of the layer first
  async init(ctx) {
    const { byBuilding } = await loadPassages(ctx); // before we take buildings out of the list
    const { replace, taken, site, group, noGrass } = await createSites(ctx, 'landmarks-buildings', { closed: true, flood: 0.3 });
    let triangles = 0;
    BUILDINGS.forEach((b, i) => {
      const ring = replace(...b.at, { reach: 150, solid: !b.open, keep: b.keep });
      if (!ring) return; // the data changed: keep whatever stands there now
      const rings = [ring, ...(b.also ?? []).map(([x, z]) => replace(x, z, { reach: 150 }))], gates = [];
      for (const r of rings) {
        const data = taken.get(r), entry = byBuilding.get(data);
        if (!entry) continue;
        const outline = data.r.map(flatToXZArray), open = b.open || b.gates === false ? null : gatesOf(entry, outline);
        if (!open) continue;
        byBuilding.set(data, open);
        data.carved = true; // so passages.js keeps it
        for (const run of open.runs) gates.push({ ...run, h: passageHeight(run.h, data.h / 10), outline });
      }
      const [x, z] = b.origin, rot = (b.heading * Math.PI) / 180, [lx, lz] = b.door ?? [0, 0];
      const world = (a, c) => [x + a * Math.cos(rot) + c * Math.sin(rot), z - a * Math.sin(rot) + c * Math.cos(rot)];
      const level = ctx.heightAt(...world(lx, lz));
      for (const r of b.solids ?? []) ctx.addCollider(Float64Array.from(r.flatMap((v) => world(...v))), 'landmark');
      const cos = Math.cos(rot), sin = Math.sin(rot), local = (wx, wz) => [(wx - x) * cos - (wz - z) * sin, (wx - x) * sin + (wz - z) * cos];
      const blocks = gates.flatMap((g) => gateBlocks(resample(g.p, 2), g.r, g.h, g.outline, (wx, wz) => ctx.heightAt(wx, wz) - level, local));
      let details;
      const m = site(b.name, x, z, rot, ring, (p, drop) => {
        const f = facade(p, i + 1, b.hall ? LIT : ROOM);
        f.gates = blocks;
        if (b.fine) details = site(`${b.name}, details`, x, z, rot, ring, (q) => { // `fine`: window frames and the like in a mesh that casts no shadow
          f.fine = facade(q, i + 1);
          f.fine.gates = blocks;
          b.build(p, f, drop);
          f.fine.done();
        }, () => level);
        else b.build(p, f, drop);
        f.done();
      }, () => level);
      if (details) { m.add(details); details.position.set(0, 0, 0); details.rotation.set(0, 0, 0); details.castShadow = details.userData.depthFirst = false; triangles += details.geometry.attributes.position.count / 3; }
      if (blocks.length) for (const part of [m, details]) if (part) carve(ctx.THREE, part.geometry, blocks);
      triangles += m.geometry.attributes.position.count / 3;
    });
    noGrass();
    ctx.stats.landmarkBuildings = group.children.length;
    ctx.stats.landmarkBuildingsTriangles = triangles;
  },
};
