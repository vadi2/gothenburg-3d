// The estates east of the map, with their real outlines, heights and roofs instead of the boxes of outskirts.js: Stabbegatan, Robertshöjd, Spåntorget and the houses between them; and the works south-west of Grimmered.
// The houses are in public/data/far-houses.json (pipeline/far_houses.py), how they look in src/buildings/districts/eastern-estates.js. They stand beyond the height grid of the city, so they
// are not in buildings.json: their ground is only there once outskirts.js has brought it.
import { flatToXZArray } from '../core/geo.js';
import { landBeyond, mappedLines } from '../core/land-beyond.js';
import { createPiece, keepTiles, piecesOf, shapeOf } from '../core/near-pieces.js';
import { markTall } from '../core/tall-fog.js';
import { applyChanges, watchChanges } from '../buildings/changes.js';
import { settleHeights } from '../buildings/classify.js';
import { extruder, tileOf } from '../buildings/extrude.js';
import { garageLanes, openStores } from '../buildings/open-stores.js';
import { LOOKS } from '../buildings/suburbs.js';
import { stepRows } from '../buildings/stepped-rows.js';
import { clearTheSlope } from '../buildings/uphill.js';
import { toGeometry } from '../buildings/tile-buffer.js';
import { withoutWrong } from '../buildings/without-wrong.js';
import { STRIPS, YARDS } from './far-yards.js';

// Houses beyond the height grid stand on the ground as it is drawn south of z 5168, south of z 4190 in the east (Mölndal), north of z -3565 in Tuve, and on the hill north of Skälltorp; the others in the east were fitted to ctx.heightAt, with their yards, and only their walls go down to the drawn ground.
const onDrawnGround = (x, z) => z > 5168 || (x > 4784 && z > 4190) || (x < -1880 && z < -3565) || (x > -1000 && x < 0 && z < -3562);
const AROUND = 1500; // dm round a square: no house further away has a say in how those within it look
// From "tertiary" to "service" in STREETS of pipeline/build_outskirts.py, as in far_lanes.py: no garage opens onto a larger one.
const DRIVES = new Set([4, 5, 6, 7, 8, 9]);

export default {
  name: 'eastern-estates',
  order: 12, // after the buildings, whose walls and roofs these share
  init(ctx) {
    if (!ctx.outskirtsComing || !ctx.buildings) return; // no ground there
    /** The ground that these houses stand on, once the land beyond the map is there: whoever puts something on their roofs asks the same (far-yards.js). */
    ctx.farGround = (x, z) => (onDrawnGround(x, z) || inTheWest(x, z) ? ctx.terrain.surfaceAt : ctx.heightAt)(x, z);
    /** Outskirts waits for this before it sets down its boxes: none where one of these houses stands. */
    ctx.farHouses = ctx.load('far-houses').then(({ buildings }) => {
      for (const b of buildings) {
        b.rc = b.read = b.k;
        if (b.way !== undefined) b.lane = [Math.cos(b.way * Math.PI / 180), Math.sin(b.way * Math.PI / 180)]; // to its drive, see pipeline/garage_fronts.py
        b.open = (b.c === 'carport' || b.c === 'roof') && !!ctx.addCanopies; // a roof on posts, see canopies.js; without that feature a box
        ctx.addCollider(flatToXZArray(b.r[0]), b.open || b.mh ? 'canopy' : 'building', b); // `mh`: above a street, which goes on below
      }
      return buildings;
    });
    ctx.farHouses.catch(() => {}); // the job below says so
    let told;
    /** x, z of every door, once the houses are built; none if that failed: far-paving.js leads paths to them. */
    ctx.farEntrances = new Promise((resolve) => { told = resolve; });
    let failed = null; // the houses that nobody will see: one rides through them
    ctx.addPassRule((x, z, c) => !!failed?.has(c.data));
    const estates = async ({ add, until }) => {
      const all = await ctx.farHouses;
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.beyond) failed = new Set(all);
      if (failed) throw new Error('no ground beyond the map');
      const build = (houses) => extruder.build({ THREE: ctx.THREE, heightAt: ctx.farGround, footAt: (x, z) => Math.min(ctx.farGround(x, z), ctx.terrain.surfaceAt(x, z)) }, houses, new Map());
      const group = new ctx.THREE.Group();
      group.name = 'eastern-estates';
      const show = async (built, open) => {
        ctx.buildings.draw(group, built);
        told(built.entrances);
        ctx.addCanopies?.(open, ctx.farGround, built.entrances);
        await add(group);
      };
      /** As a file has it, also with the heights by which tall houses stay in view. */
      const finish = (geometry) => {
        const marking = markTall(geometry, new ctx.THREE.Matrix4(), ctx.heightAt);
        while (!marking.next().done);
        return shapeOf(geometry);
      };
      const keysOf = (houses) => [...new Set(houses.map(tileOf))]; // in the order of the extruder's tiles
      const finished = await piecesOf('estates'), common = finished.get('common');
      if (common?.of === all.length) { // built when the site was published: near-pieces.js
        finished.delete('common');
        applyChanges(all, common.settled);
        openStores(all);
        applyChanges(all, common.rest);
        // Should a file not come, its square is built here, with the houses round it: they decide where walls and doors are.
        const again = async (key) => {
          const within = all.filter(({ r: [ring] }) => ring.some((x, k) => k % 2 === 0 && tileOf({ r: [[x, ring[k + 1]]] }) === key)); // of a row on a slope any piece may be the one in the square
          const [x0, x1, y0, y1] = [0, 1].flatMap((k) => { const at = within.map((b) => b.r[0][k]); return [Math.min(...at) - AROUND, Math.max(...at) + AROUND]; });
          const around = stepRows(all.filter(({ r: [[x, y]] }) => x >= x0 && x <= x1 && y >= y0 && y <= y1), ctx.farGround);
          return [finish(toGeometry(ctx.THREE, build(around).tiles[keysOf(around).indexOf(key)]))];
        };
        const tiles = Array.from({ length: finished.size }, (_, i) => { const { file, parts, key } = finished.get(i); return createPiece('eastern-estates', file, parts, () => again(key)); });
        await show({ ...common.built, tiles }, all.filter((b) => b.open));
        Object.assign(ctx.stats, { easternEstates: common.houses, easternEstatesFetched: tiles.length });
        return;
      }
      const keep = globalThis.__keepHouse && !finished.size ? watchChanges(all) : null;
      settleHeights({ stats: {} }, all);
      const known = all.filter((b) => !b.look || LOOKS[b.look]); // the others are named below. Asked now: some districts name only a kind in the data, and settle() makes a look of it
      clearTheSlope(known, (x, z) => Math.max(ctx.farGround(x, z), ctx.terrain.surfaceAt(x, z)));
      const settled = keep?.();
      openStores(known);
      const rest = keep && watchChanges(all);
      await Promise.all([ctx.load('roads'), landBeyond()]).then(([{ segments }, land]) => {
        const drives = Array.from(mappedLines(land)).filter(([, kind]) => DRIVES.has(kind)).map(([, , line]) => line);
        garageLanes(known, segments, drives, [...YARDS, ...STRIPS]);
      }).catch((err) => console.warn('[eastern-estates] no streets for the garages:', err.message)); // they open at either end then
      const pieces = stepRows(known, ctx.farGround), { built, houses, wrong } = withoutWrong(pieces, build);
      if (houses.length < pieces.length || known.length < all.length) {
        const asked = new Set(known), there = new Set(houses), missing = [...all.filter((b) => !asked.has(b)), ...pieces.filter((b) => !there.has(b))];
        failed = new Set(missing.map((b) => b.of ?? b));
        console.error(`[eastern-estates] ${failed.size} houses left out, their looks are missing or wrong: ${[...failed].slice(0, 9).map((b) => `(${b.r[0][0] / 10}, ${-b.r[0][1] / 10}) ${b.look}`).join(', ')}`, ...wrong.slice(0, 3));
      }
      if (keep && !failed) {
        const { stacks, glazed, irons, entrances, tiles } = built, shapes = tiles.map((t) => finish(toGeometry(ctx.THREE, t)));
        await keepTiles('estates', shapes, { of: all.length, houses: houses.length, settled, rest: rest(), built: { stacks, glazed, irons, entrances } }, keysOf(houses));
      }
      await show(built, houses.filter((b) => b.open));
      ctx.stats.easternEstates = houses.length;
    };
    ctx.later('eastern-estates', (tools) => estates(tools).finally(() => told([])), { standard: true }); // whoever waits for the doors goes on
  },
};

/** From Hagen to the sea, west of the height grid: these too stand on the ground as it is drawn. */
function inTheWest(x, z) { return x < -5008 && z > 2400; }
