// Landmark buildings: hand-built models of the houses every Gothenburger knows, standing on their real outlines.
// The models live in src/features/landmarks/*.js, each file exporting a list of
//   { name, at: [x, z] inside the footprint, origin: [x, z], heading, door: [lx, lz], build(p, f, drop, ground, quality),
//     solids: rings of parts that stand outside the outline and stop the bike, open: true = only the solids stop it, tall: their height in m if no tree crown may grow through them,
//     unplanted: true = with `open`: still no tree or bush within the outline of the map, for a house that stands out over its ground floor,
//     hollow: true = a stadium: from afar it is no block (sky-far-city.js),
//     roofs: { ring, under, top, bays: true = cars park under it } over a footway the model itself leaves open: no landing starts there and the camera keeps out,
//     pits: [four corners] of a yard below the smooth ground: the ground is opened there and the model draws what lies in it,
//     fences: rings that stop the bike but are lower than the crowns of trees,
//     gates: false = no gateway where a street goes straight through the outline (landmarks/gateways.js),
//     trees: [[x, z, size]], hedges: rows as in ctx.hedges (yards.js), both local: the plants of its garden,
//     shops: where the game may open shops, see counter() in landmarks/haga-dragonen.js: the model draws windows and doors, shops.js the signs, awnings and wares,
//     deck: { ring, y } = a terrace at local height y that bikes and people use, where the ground is lower; with a bank of turf and steps down it: landmarks/bank.js,
//     lampsGone: [{ x, z }] = street lamps of the map that stand where the model has something else,
//     sea: how high its y = 0 lies above the sea, in m, for a model of measured heights: it then stays where it is when the ground at its door changes,
//     keep: height in dm = the outline stays in the list of buildings, for its shops and passages, and only is not extruded }
// Local frame: metres, +x along `heading` (degrees counter-clockwise from east), +z out of the main front, y = 0 at the door.
// When the site is published, the models are made once (core/near-pieces.js); without that a worker shapes them (core/worker-landmarks.js), two seconds of work, while the main thread goes on with the rest of the city.
// landmarks-ready.js waits for them before the first feature that looks where their steps are.
import { onLookout } from '../landmarks/lookout-court.js';
import { createSites, SEA } from '../core/landmark-kit.js';
import { createPiece, geometryOf, piecesOf } from '../core/near-pieces.js';
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { heightField } from '../core/height-field.js';
import { gateBlocks, gatesOf } from '../landmarks/gateways.js';
import { bankMesh, deckHeight, onFlight, waysDown } from '../landmarks/bank.js';
import { turfMaterial } from '../landmarks/turf.js';
import { clearLamps } from '../bridges/stone.js';
import { loadPassages, passageHeight, resample } from './passages.js';

// Started right away: it has to load its code and tell which houses there are before we can begin.
const modeller = startWorker();

export default {
  name: 'landmarks-buildings',
  order: 9, // after terrain, before buildings: the extruded footprints we replace are taken out of the layer first
  async init(ctx) {
    const { THREE } = ctx;
    const { byBuilding } = await loadPassages(ctx); // before we take buildings out of the list
    const { replace, taken, place, group, noGrass } = await createSites(ctx, 'landmarks-buildings', { closed: true, flood: 0.3 });
    const { cols, rows, cell, x0, z0, h, fine } = ctx.terrain ?? {}, grid = h ? { cols, rows, cell, x0, z0, h, fine } : null;
    const bare = ctx.heightAt; // the ground without the bridges, which come later
    const houses = await modeller.list, jobs = [], decks = [];
    houses.forEach((b, i) => {
      const ring = replace(...b.at, { reach: 150, solid: !b.open, keep: b.keep });
      if (!ring) return; // the data changed: keep whatever stands there now
      if (b.unplanted) (ctx.modelled ??= []).push(taken.get(ring)); // open below, but trees.js plants nothing within the outline
      else if (b.open) (ctx.openSites ??= []).push(taken.get(ring)); // no collider of its own, but no door of a neighbour may open onto it
      if (b.hollow) taken.get(ring).hollow = true; // sky-far-city.js draws no block for it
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
      for (const [x, z] of b.covers ?? []) { const r = replace(x, z, { reach: 150, solid: false }); if (r) (ctx.modelled ??= []).push(taken.get(r)); } // the model stands there too, within its own `solids`: no door of a neighbour, no tree
      for (const [x, z] of b.gone ?? []) replace(x, z, { solid: false }); // pulled down since the map was drawn
      if (b.lampsGone) ctx.load('furniture').then(({ points }) => clearLamps(points.street_lamp, b.lampsGone), () => {}); // reported by the furniture feature
      const [x, z] = b.origin, rot = (b.heading * Math.PI) / 180, [lx, lz] = b.door ?? [0, 0];
      const world = (a, c) => [x + a * Math.cos(rot) + c * Math.sin(rot), z - a * Math.sin(rot) + c * Math.cos(rot)];
      const level = b.sea === undefined ? bare(...world(lx, lz)) : b.sea - SEA;
      for (const r of b.solids ?? []) {
        const xz = r.flatMap((v) => world(...v));
        ctx.addCollider(Float64Array.from(xz), 'landmark');
        if (b.open || b.tall) (ctx.treeWalls ??= []).push({ r: [xz.map((v, k) => (k % 2 ? -v : v) * 10)], h: b.tall * 10 || taken.get(ring).h }); // trees.js: no crown grows through them
      }
      if (b.pits) (ctx.groundHoles ??= []).push(...b.pits.map((q) => q.flatMap((v) => world(...v)))); // terrain-trenches.js opens the ground
      for (const r of b.fences ?? []) ctx.addCollider(Float64Array.from(r.flatMap((v) => world(...v))), 'landmark');
      for (const r of b.roofs ?? []) { const over = Float64Array.from(r.ring.flatMap((v) => world(...v))), roof = { under: level + r.under, top: level + r.top, bays: r.bays }; ctx.addRoof((x, z) => (pointInRing(x, z, over) ? roof : null), ringBounds(over)); }
      for (const [a, c, s] of b.trees ?? []) (ctx.gardenTrees ??= []).push([...world(a, c), s]); // trees.js plants them
      for (const h of b.hedges ?? []) { const [hx, hz] = world(h.x, h.z); (ctx.gardenHedges ??= []).push({ ...h, x: hx, z: hz, rot: h.rot + rot, ...(h.top === undefined ? {} : { top: level + h.top }) }); } // yards.js does
      for (const { at, out, eave, head, ...s } of b.shops ?? []) { // shops.js opens them
        const [sx, sz] = world(...at), [ex, ez] = world(at[0] + out[0], at[1] + out[1]);
        (ctx.modelShops ??= []).push({ ...s, x: sx, z: sz, nx: ex - sx, nz: ez - sz, eave: level + eave, head: level + head });
      }
      if (b.deck) { const { ring: edge, y, bank, flight, ramps = [], walks = [] } = b.deck, laid = (w) => ({ ...w, from: world(...w.from), to: world(...w.to) }); decks.push({ ring: edge.flatMap((v) => world(...v)), y: level + y, bank, flight: flight && laid(flight), ramps: ramps.map(laid), walks: walks.map(laid) }); }
      const cos = Math.cos(rot), sin = Math.sin(rot), local = (wx, wz) => [(wx - x) * cos - (wz - z) * sin, (wx - x) * sin + (wz - z) * cos];
      const blocks = gates.flatMap((g) => gateBlocks(resample(g.p, 2), g.r, g.h, g.outline, (wx, wz) => bare(wx, wz) - level, local));
      jobs.push({ i, x, z, rot, ring, level, blocks });
    });

    const deckGrid = new Grid(40);
    for (const d of decks) { const b = d.box = ringBounds(d.ring); deckGrid.insert(d, b.minx, b.minz, b.maxx, b.maxz); }
    const banks = decks.filter((d) => d.bank);
    const laidGrid = new Grid(40); // the steps, ramps and paths beside the terraces: asked for every spot where a fence or a plant might go
    for (const w of decks.flatMap((d) => [...waysDown(d), ...d.walks])) {
      const { from: [ax, az], to: [bx, bz] } = w, m = Math.max(...w.half.map(([, half]) => half)) + 0.01;
      laidGrid.insert(w, Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m);
    }
    const onDeck = (x, z) => deckGrid.at(x, z).some(({ box: b, ring }) => x > b.minx && x < b.maxx && z > b.minz && z < b.maxz && pointInRing(x, z, ring));
    ctx.terraceAt = (x, z) => onLookout(x, z) || onDeck(x, z) || laidGrid.at(x, z).some((w) => onFlight(w, x, z) >= 0); // stone: nothing grows here
    // From the first frame on: streets and lawns are laid on the hill by then, and stay under the stone.
    ctx.onUpdate(function raise() {
      if (raise.done) return;
      raise.done = true;
      for (const d of decks) {
        const { minx, minz, maxx, maxz } = d.box, m = d.bank?.reach ?? Math.max(0, ...waysDown(d).map(({ from, to }) => Math.hypot(to[0] - from[0], to[1] - from[1])));
        ctx.raiseGround((x, z, h) => deckHeight(d, x, z, h), { minx: minx - m, minz: minz - m, maxx: maxx + m, maxz: maxz + m });
      }
    });
    if (ctx.terrain && banks.length) addBanks(ctx, banks);

    let triangles = 0;
    const made = new Map();
    const mesh = ({ attributes, index, sphere, ...rest }) => {
      const geometry = geometryOf({ attributes, index, sphere });
      triangles += (geometry.index ?? geometry.attributes.position).count / 3;
      return { ...rest, geometry };
    };
    /** The finished house of a job, if it stands where the job wants it: { house, details, bays, panes, piece }. */
    const ready = (job, h) => {
      if (!h || !['x', 'z', 'rot', 'level'].every((k) => Math.abs(h[k] - job[k]) < 0.01)) return null;
      const piece = createPiece('landmarks-buildings', h.file, h.parts, () => modeller.again(job, grid, ctx.quality));
      const [house, details] = h.parts.map((part, k) => { triangles += part.triangles; return { ...part, geometry: piece.geometries[k] }; });
      return { house, details, bays: h.bays, panes: h.panes, piece: h.file && piece };
    };
    ctx.landmarksReady = piecesOf('houses').then((finished) => {
      const missing = jobs.filter((job) => { const h = ready(job, finished.get(job.i)); if (h) made.set(job.i, h); return !h; });
      ctx.stats.landmarkBuildingsFetched = jobs.length - missing.length;
      return modeller.model({ jobs: missing, grid, quality: ctx.quality, keep: !!globalThis.__keepHouse && !finished.size }, ({ kept, ...one }) => {
        made.set(one.i, one);
        ctx.loading.stir(); // on a slow machine all of them take longer than the loading screen waits for something to happen
        if (kept) globalThis.__keepHouse({ group: 'houses', ...kept });
      });
    }).then(() => {
      const broken = [];
      for (const { i, x, z, rot } of jobs) { // in the order of the list, whichever way they came
        const { name } = houses[i], { house, details, bays, panes, error, piece } = made.get(i);
        made.delete(i); // ctx.terraceAt keeps the map, and with it over 100 MB that are merged into the city by then
        if (error) { broken.push(name); console.error(`[landmarks-buildings] ${name}: ${error}`); continue; }
        if (bays.length) (ctx.modelBays ??= []).push(...bays); // shops.js opens shops in them
        if (panes.length) (ctx.modelPanes ??= []).push(...panes.map((q) => ({ ...q, of: name }))); // and puts rooms behind these
        const put = (part, k, parent) => {
          const m = place(k ? `${name}, details` : name, x, z, rot, part.geometry ? part : mesh(part), parent);
          if (piece) Object.assign(m.userData, { piece, shape: piece.far[k] });
          return m;
        };
        const m = put(house, 0);
        m.userData.house = true; // for the rays of src/webgpu/
        if (houses[i].deck) m.userData.terrace = true; // people and bikes use its floor
        if (details) put(details, 1, m).userData.house = true;
      }
      noGrass(bare);
      ctx.stats.landmarkBuildings = group.children.length;
      ctx.stats.landmarkBuildingsTriangles = triangles;
      if (broken.length) throw new Error(`not built: ${broken.join(', ')}`);
    });
    ctx.background('landmarks-buildings', ctx.landmarksReady);
  },
};

/** The turf round the terraces, in one mesh. */
function addBanks(ctx, banks) {
  const { THREE } = ctx, position = [], normals = [], index = [], turf = new THREE.Color('#6a7744').toArray();
  for (const d of banks) { const m = bankMesh(d, ctx.terrain.heightAt), first = position.length / 3; for (const v of m.position) position.push(v); for (const v of m.normals) normals.push(v); for (const v of m.index) index.push(v + first); }
  const geometry = new THREE.BufferGeometry(), n = position.length / 3;
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: 3 * n }, (_, i) => turf[i % 3]), 3));
  geometry.setAttribute('bare', new THREE.Float32BufferAttribute(new Float32Array(n), 1));
  geometry.setIndex(index);
  const mesh = new THREE.Mesh(geometry, turfMaterial(ctx));
  mesh.name = 'landmark-banks';
  mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  ctx.scene.add(mesh);
}

/** { list: promise of the houses, model(job, each) }: calls each(one) for every house, and the promise it returns is fulfilled after the last. */
function startWorker() {
  let worker = null, told, failed;
  const first = new Promise((resolve, reject) => { told = resolve; failed = reject; });
  try {
    worker = new Worker(new URL('../core/worker-landmarks.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => told(data.list);
    worker.onerror = failed;
  } catch (err) { failed(err); }
  const here = (err) => {
    if (err) console.warn(`landmarks worker: ${err.message || 'did not start'}; building on the main thread`);
    worker?.terminate(); worker = null;
    return import('../landmarks/houses.js');
  };
  const list = first.catch(async (err) => (await here(err)).list);
  list.catch(() => {}); // init() reports it
  const model = async (job, each) => {
    const have = new Set();
    try {
      if (!worker) throw null; // here() has already said why
      await new Promise((resolve, reject) => {
        worker.onmessage = ({ data }) => { if (data.done) resolve(); else { have.add(data.i); each(data); } };
        worker.onerror = reject;
        worker.postMessage(job);
      });
      worker.terminate();
    } catch (err) {
      const { modelHouse } = await here(err);
      const heightAt = job.grid ? heightField(job.grid).heightAt : () => 0;
      for (const one of job.jobs) if (!have.has(one.i)) each({ i: one.i, ...modelHouse(one, heightAt, job.quality) });
    }
  };
  /** One house more, on the main thread: its fine shapes, as near-pieces.js wants them. */
  const again = async (job, grid, quality) => {
    const { modelHouse } = await import('../landmarks/houses.js'), { house, details } = modelHouse(job, grid ? heightField(grid).heightAt : () => 0, quality);
    return [house, details];
  };
  return { list, model, again };
}
