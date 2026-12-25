// Landmarks B: hand-built low-poly models on the hills and squares —
// Masthuggskyrkan, Götaplatsen (Poseidon, the stairs and the four halls around it),
// the Gustaf II Adolf statue and a generic Ferris wheel.
// Footprints are measured from Overture (see public/credits.html). Each site is modelled in a local frame
// (metres, y = 0 at mean ground level, +x/+z rotated by `rot`) and merged into a single vertex-coloured mesh.
import { C, KIND, createSites, paint } from '../core/landmark-kit.js';
import { GUSTAF, GUSTAF_LAMPS, KING, buildGustaf } from './landmarks-city/gustaf.js';
import { inflate } from '../core/unpack.js';
import { BASIN, FIGURES, buildFountain, fountainWater } from './landmarks-city/fountain.js';
import { Drops, hash, shot, thrown, waterMesh } from '../landmarks/falling-water.js';
import { BRONZES, JOHANNA, johannaWater, buildJohanna } from './landmarks-city/johanna.js';
import { KARL, MASKS, RIDER, buildKarl } from './landmarks-city/karl.js';
import { PARK, bowlAt, buildPark, buildReliefs, parkRows, parkSolids, parkWater, wrestlersAt } from './landmarks-city/baltespannarna.js';
import { PARK_FOUNTAINS, buildParkFountain, hedgeCore, hedgeRows, parkFountainWater } from './landmarks-city/park-fountains.js';
import { NAIAD, buildNaiad } from './landmarks-city/mirror-pool.js';
import { buildMasthuggTower } from './landmarks-city/masthugg-tower.js';
import { GOTA, buildGotaplatsen, gotaLocal, gotaWorld } from './landmarks-city/gotaplatsen.js';
import { bronzes as terraceBronzes } from './landmarks-city/square-details.js';
import { POSTS, buildTheatre } from './landmarks-city/theatre.js';
import { addRiders } from './landmarks-city/riders.js';
import { addLisebergBridge } from '../landmarks/liseberg-bridge.js';

const PANE = paint('#33424e', 'paneLit'), PORT = paint('#24282c', 'pane'); // windows that mirror the sky
const CAB = paint('#4a5a66', 'paneLit'); // cabin and booth windows
const ROOF = paint('#7d4a3a', 'tile'), LEAD = '#4d5352', RIM = paint('#a29c8f', 'step'), STEP = paint('#99938a', 'step');
const oblong = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const PAVING = paint('#9b9588', 'paving');
const MARBLE = paint('#b9b3a6', KIND.granite + 64), GREY = paint('#a9a598', KIND.granite + 64), CONCRETE = '#b5afa1', BRASS = '#7a6236', FRAME = '#4f5254', OAK = paint('#8a6a48', 'wood');
const COPPER = paint('#3d463f', 'copper'), PATINA = paint('#74877c', 'copper'); // young or sheltered, and old

/** Capitals as pen strokes on a grid 2 wide and 4 tall: x, y, x, y ... */
const STROKES = {
  A: [[0, 0, 1, 4, 2, 0], [0.4, 1.4, 1.6, 1.4]], B: [[0, 0, 0, 4, 1.4, 4, 2, 3.4, 2, 2.6, 1.4, 2.1, 0, 2.1], [1.4, 2.1, 2, 1.5, 2, 0.6, 1.4, 0, 0, 0]],
  D: [[0, 0, 0, 4, 1.1, 4, 2, 3, 2, 1, 1.1, 0, 0, 0]], E: [[2, 4, 0, 4, 0, 0, 2, 0], [0, 2.1, 1.5, 2.1]], F: [[2, 4, 0, 4, 0, 0], [0, 2.1, 1.5, 2.1]],
  G: [[2, 3.3, 1.4, 4, 0.6, 4, 0, 3.2, 0, 0.8, 0.6, 0, 1.4, 0, 2, 0.7, 2, 1.8, 1.2, 1.8]], H: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 2.1, 2, 2.1]], I: [[1, 0, 1, 4]], K: [[0, 0, 0, 4], [2, 4, 0, 1.7], [0.7, 2.4, 2, 0]], L: [[0, 4, 0, 0, 1.9, 0]], M: [[0, 0, 0, 4, 1, 1.6, 2, 4, 2, 0]], N: [[0, 0, 0, 4, 2, 0, 2, 4]],
  O: [[0.6, 0, 0, 0.8, 0, 3.2, 0.6, 4, 1.4, 4, 2, 3.2, 2, 0.8, 1.4, 0, 0.6, 0]], R: [[0, 0, 0, 4, 1.4, 4, 2, 3.4, 2, 2.6, 1.4, 2, 0, 2], [1, 2, 2, 0]],
  S: [[2, 3.4, 1.4, 4, 0.6, 4, 0, 3.4, 0, 2.7, 0.5, 2.2, 1.5, 1.8, 2, 1.3, 2, 0.6, 1.4, 0, 0.6, 0, 0, 0.6]], T: [[0, 4, 2, 4], [1, 4, 1, 0]], U: [[0, 4, 0, 0.8, 0.6, 0, 1.4, 0, 2, 0.8, 2, 4]],
  1: [[0.4, 3.2, 1.1, 4, 1.1, 0]], 2: [[0, 3.3, 0.6, 4, 1.4, 4, 2, 3.3, 2, 2.6, 0, 0, 2, 0]], 6: [[1.8, 4, 0.8, 3.4, 0, 1.8, 0, 0.7, 0.6, 0, 1.4, 0, 2, 0.7, 2, 1.5, 1.4, 2.2, 0.6, 2.2, 0, 1.5]],
};
STROKES['Ö'] = [...STROKES.O.map((s) => s.map((v, i) => (i % 2 ? v * 0.88 : v))), [0.5, 4.3, 0.6, 4.3], [1.4, 4.3, 1.5, 4.3]];

// Poseidon's bronze basin on its round stone steps: `r` = outer radius, `top` = height of the terrace it stands on,
// `edge` = radius of that terrace. As many steps follow as the slope of the square leaves room for.
const FOUNTAIN = { r: 6.5, top: 0.45, edge: 9.4, rise: 0.15, tread: 0.42, steps: 6, water: 1.6 };
const POSEIDON = { k: 3.6, y: 1.95 };
const CREATURES = Array.from({ length: 6 }, (_, i) => { // mermaids and fishes by turns, looking inward past the figure
  const a = ((i + 0.5) / 6) * Math.PI * 2, x = Math.cos(a) * 4.6, z = Math.sin(a) * 4.6, fish = i % 2;
  return { k: fish ? 1.6 : 1.75, x, y: FOUNTAIN.water + (fish ? 0.12 : 0.3), z, yaw: Math.atan2(-x, -z) + (fish ? 0.35 : -0.3), mouth: fish ? [0, 0.68, 0.43] : [0.19, 0.62, 0.38] };
});
/** Six jets from the edge of the basin that hit him at the hips and burst into a veil of drops, a bow from every creature, the fish on his
 * arm that spouts over his shoulder, and a shower from the shell in his hand: after photos. */
function poseidonWater() {
  const drops = new Drops(), { water } = FOUNTAIN, { k, y } = POSEIDON, polar = (a, r, h) => [Math.cos(a) * r, h, Math.sin(a) * r];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, c = CREATURES[i], hit = 5.3 + 0.7 * hash(i, 3);
    drops.jet(shot(polar(a, 4.7, water), polar(a, 0.55, hit), 0.5), 150, 0.018, 0.008);
    for (let j = 0; j < 260; j++) { // thrown back and to the sides
      const b = a + (hash(i, j) - 0.5) * 2.2, out = 0.2 + 2 * hash(j, i + 7) ** 1.5;
      drops.drop(polar(b, 0.6, hit + 0.3 * (hash(j, 5) - 0.5)), [Math.cos(b) * out, 2.2 * hash(j, i) - 0.4, Math.sin(b) * out], water, 0.007 + 0.011 * hash(i + j, 4) ** 2);
    }
    const s = Math.sin(c.yaw), o = Math.cos(c.yaw), [mx, my, mz] = c.mouth.map((v) => v * c.k);
    drops.jet(thrown([c.x + mx * o + mz * s, c.y + my, c.z - mx * s + mz * o], polar(a + Math.PI / 6, 2.3, water), 0.35), 90, 0.016, 0.03);
  }
  drops.jet(thrown([-0.385 * k, 1.9 * k + y, 0.13 * k], [-0.1 * k, water, 0.42 * k], 0.5), 260, 0.024, 0.045);
  for (let j = 0; j < 620; j++) {
    const a = hash(j, 8) * Math.PI * 2, r = 0.16 * k * (0.35 + 0.65 * Math.sqrt(hash(j, 9)));
    drops.drop([0.6 * k + Math.cos(a) * r, 1.86 * k + y, 0.1 * k + Math.sin(a) * r], [0.35 * Math.cos(a) * hash(j, 3), 0, 0.35 * Math.sin(a) * hash(j, 3)], water, 0.007 + 0.012 * hash(j, 4) ** 2);
  }
  return drops;
}
const POOL = paint('#2d4d50', KIND.water + 32); // Poseidon's basin
const FLOODLIT = KIND.bronze + 32, UNLIT = KIND.bronze + 64; // green light on the figures at night, next to none on the basin
const WHEEL = { r: 27, hub: 31, cabins: 28, spin: 0.035 };

export default {
  name: 'landmarks-city',
  order: 9, // after terrain, before buildings: the extruded footprints we replace are taken out of the layer first
  async init(ctx) {
    const { THREE } = ctx;
    const bronzes = loadStatues(THREE); // small file, fetched while the buildings load
    bronzes.catch(() => {}); // reported below, once the plinths stand
    const { kit, mat, group, replace, taken, site, circle, solid } = await createSites(ctx, 'landmarks-city');

    const lights = []; // lanterns of our own: [site, local x, y, z, and which way they shine]
    const gotaRing = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => gotaLocal(flat[2 * i], flat[2 * i + 1]));

    site('Masthuggskyrkan', -1736, 1130, -0.0745, replace(-1736, 1130) ?? circle(-1736, 1130, 15), buildMasthugg, (mean) => mean - 0.5);
    const poseidon = site('Poseidon', 760.8, 1115.5, Math.atan2(-0.61, -0.79), solid(760.8, 1115.5, FOUNTAIN.r + 0.1, 24), buildPoseidon); // looks down Avenyn
    const water = (site, drops) => group.add(waterMesh(ctx, drops, site));
    water(poseidon, poseidonWater());
    const square = (h) => [[-h, -h], [h, -h], [h, h], [-h, h]].flatMap(([a, b]) => { const c = Math.cos(GUSTAF.rot), n = Math.sin(GUSTAF.rot); return [GUSTAF.x + a * c + b * n, GUSTAF.z - a * n + b * c]; });
    ctx.addCollider(Float64Array.from(square(GUSTAF.ring)), 'landmark'); // the chain round him
    const gustaf = site('Gustaf II Adolf', GUSTAF.x, GUSTAF.z, GUSTAF.rot, square(GUSTAF.slab), (p, drop) => buildGustaf(THREE, p, drop, letters), (mean, max) => max); // centred between its four lamps, facing the canal
    lights.push(...GUSTAF_LAMPS.map((l) => ['Gustaf II Adolf', ...l]));
    const brunnen = site('Järntorgsbrunnen', BASIN.x, BASIN.z, BASIN.rot, solid(BASIN.x, BASIN.z, BASIN.solid, 20), (p, drop) => buildFountain(THREE, p, drop), (mean, max) => max);
    water(brunnen, fountainWater());
    const pool = solid(JOHANNA.x, JOHANNA.z, JOHANNA.solid, 20), high = (mean, max) => max;
    const johanna = site('Johanna', JOHANNA.x, JOHANNA.z, JOHANNA.rot, pool, (p, drop) => buildJohanna(THREE, p, drop), high);
    water(johanna, johannaWater());
    const karl = site('Karl IX', KARL.x, KARL.z, KARL.rot, solid(KARL.x, KARL.z, KARL.solid, 12), (p, drop) => buildKarl(THREE, p, drop), (mean, max) => max);
    for (const f of PARK_FOUNTAINS) {
      const basin = site(f.name, f.x, f.z, 0, solid(f.x, f.z, f.hedge ? f.hedge.r + f.hedge.wide / 2 - 0.1 : f.r, 24), (p, drop) => buildParkFountain(THREE, p, drop, f));
      water(basin, parkFountainWater(f));
      if (!f.hedge) continue;
      const core = hedgeCore(THREE, f);
      core.position.copy(basin.position);
      group.add(core);
    }
    site('Mirror pool, bronze', NAIAD.x, NAIAD.z, NAIAD.rot, circle(NAIAD.x, NAIAD.z, 0.5, 8), buildNaiad);
    const jets = solid(PARK.x, PARK.z, PARK.solid, 20), middle = () => ctx.heightAt(PARK.x, PARK.z);
    const park = site('Bältespännarparken', PARK.x, PARK.z, PARK.rot, jets, (p) => buildPark(THREE, p), middle);
    const reliefs = site('Bältespännarparken, reliefs', PARK.x, PARK.z, PARK.rot, jets, (p) => buildReliefs(THREE, p), middle);
    reliefs.castShadow = reliefs.userData.depthFirst = false;
    water(park, parkWater());
    for (const ring of parkSolids()) ctx.addCollider(ring, 'landmark');
    ctx.onUpdate(function raise() { // from the first frame on: the setts are laid by then, and stay under it
      if (raise.done) return;
      raise.done = true;
      ctx.raiseGround((x, z, h) => h + bowlAt(x, z), { minx: PARK.x - PARK.bowl, maxx: PARK.x + PARK.bowl, minz: PARK.z - PARK.bowl, maxz: PARK.z + PARK.bowl });
    });
    (ctx.hedges ??= []).push(...PARK_FOUNTAINS.flatMap((f) => (f.hedge ? hedgeRows(f) : [])), ...parkRows(ctx.heightAt, (await ctx.load('furniture')).points.bench)); // yards.js plants them
    const furniture = await ctx.load('furniture'); // the map's two walls at the foot of Götaplatsen's terraces are part of the model
    furniture.lines = furniture.lines.filter(({ c, p }) => !(c === 'wall' && [0, p.length - 2].some((k) => { const [x, z] = gotaLocal(p[k] / 10, -p[k + 1] / 10); return Math.abs(x) < 45 && z > 30 && z < 41; })));
    const level = ctx.heightAt(780.2, 1140.6) - GOTA.street - 0.15; // the paving starts from the street behind Poseidon
    const lines = []; // walls washed with light from a line under their coping: sky-facades.js
    const museum = replace(840, 1180, { solid: false }); // one can ride up to the arches: gotaplatsen.js knows which walls are solid
    if (museum) (ctx.modelled ??= []).push(taken.get(museum));
    replace(765, 1190); // Konsthallen
    replace(772.8, 1134, { solid: false }); // a 12 x 3 m outline with a guessed height: nothing stands there on the way to the museum
    const basin = { at: poseidon.position, edge: FOUNTAIN.edge, reach: FOUNTAIN.steps * FOUNTAIN.tread, top: FOUNTAIN.top, slope: FOUNTAIN.rise / FOUNTAIN.tread };
    const gota = site('Götaplatsen', GOTA.x, GOTA.z, GOTA.rot, circle(GOTA.x, GOTA.z, 14), (p) => buildGotaplatsen(THREE, p, { ctx, level, face, letters, lines, lights, poseidon: basin }), () => level);
    ctx.lightLines = { base: gota, lines };
    replace(744, 1143, { solid: false }); replace(787, 1103, { solid: false }); // entrance canopies: rebuilt as roofs on columns
    replace(-1226, 1960, { solid: false }); // Plikta's whale, on the map as a shed: yards/plikta-models.js
    for (const [name, x, z, build] of [['Göteborgs konserthus', 703, 1165, buildConcertHall], ['Göteborgs stadsteater', 815, 1080, (p, drop, ring) => buildTheatre(THREE, p, drop, ring, { face, letters, lights })]]) {
      const outline = replace(x, z);
      if (outline) site(name, GOTA.x, GOTA.z, GOTA.rot, outline, (p, drop) => build(p, drop, gotaRing(outline)), () => Math.max(...[53, 63, 73].map((v) => ctx.heightAt(...gotaWorld((x < 760 ? 1 : -1) * 29, v)))) + 0.45);
    }
    for (const [x, z, r, round] of POSTS) solid(...gotaWorld(x, z), r + 0.05, round ? 8 : 4); // the theatre's porch
    buildWheel(1458, 1353, 0.6435);
    addLisebergBridge(ctx, site);
    // They join the street lamps (halo, and real light near the rider) once sky-hung-lamps.js has made its list.
    ctx.onUpdate(() => {
      if (!lights.length || ctx.stats.hungLamps === undefined) return;
      const n = ctx.lampHeads.length, heads = new Float32Array(n + 3 * lights.length), dirs = new Float32Array(heads.length / 3);
      heads.set(ctx.lampHeads); dirs.set(ctx.lampDirs);
      ctx.lampsNoPool = new Set([...(ctx.lampsNoPool ?? []), ...lights.map((_, i) => n / 3 + i)]);
      lights.splice(0).forEach(([name, x, y, z, dx, dz], i) => {
        const base = group.getObjectByName(name), a = base.localToWorld(new THREE.Vector3(x, y, z)), b = base.localToWorld(new THREE.Vector3(x + dx, y, z + dz));
        heads.set([a.x, a.y, a.z], n + 3 * i); dirs[n / 3 + i] = Math.atan2(b.x - a.x, b.z - a.z);
      });
      ctx.lampDirs = dirs; ctx.lampHeads = heads;
    });
    try {
      const figures = await bronzes;
      poseidon.add(statue(THREE, mat, figures.poseidon, [POSEIDON], '#88ad98', FLOODLIT));
      poseidon.add(statue(THREE, mat, figures.frieze, [0, 1, 2].map((i) => ({ k: 1, y: FOUNTAIN.top + 0.02, yaw: (i / 3) * Math.PI * 2 })), '#94b8a3', UNLIT));
      for (const [i, name] of ['mermaid', 'dolphin'].entries()) poseidon.add(statue(THREE, mat, figures[name], CREATURES.filter((_, k) => k % 2 === i), C.bronze, FLOODLIT));
      for (const [name, places] of FIGURES) brunnen.add(statue(THREE, mat, figures[name], places, '#86b8a2'));
      for (const [name, places] of BRONZES) johanna.add(statue(THREE, mat, figures[name], places, '#7fae9b'));
      for (const [name, places] of terraceBronzes) gota.add(statue(THREE, mat, figures[name], places, '#5f7364', UNLIT));
      gustaf.add(statue(THREE, mat, figures.gustaf, [KING], '#4a7667'));
      karl.add(statue(THREE, mat, figures.karl, [RIDER], '#82bda9'));
      park.add(statue(THREE, mat, figures.wrestlers, [wrestlersAt(ctx.heightAt)], '#7d9c8d'));
      karl.add(statue(THREE, mat, figures.mask, MASKS, '#82bda9'));
    } catch (e) { console.warn('[landmarks-city] no statues', e); }
    ctx.stats.landmarksCity = group.children.length;

    // ---------------------------------------------------------------- Masthuggskyrkan (tower 60 m)
    function face(...a) { return faceOf(THREE, ...a); }
    /** Lantern on an iron bracket, `u` metres along the wall from (x, z), which faces (nx, nz). */
    function bracket(p, name, x, z, nx, nz, u, y) {
      const f = face(p, x, z, nx, nz);
      f.box(u, y + 0.53, 0.1, 0.07, 0.07, 1, C.dark); f.box(u, y + 0.4, 0.5, 0.05, 0.22, 0.05, C.dark); lantern(f, u, y, 0.5);
      lights.push([name, x + nx * 0.5 + nz * u, y, z + nz * 0.5 - nx * u, nx, nz]);
    }
    /** Glazed iron lantern centred at (u, y), `out` metres from the face; lit after dark. */
    function lantern(f, u, y, out) {
      f.box(u, y, out, 0.26, 0.42, 0.26, C.glass); f.box(u, y + 0.25, out, 0.38, 0.08, 0.38, C.dark); f.box(u, y - 0.23, out, 0.32, 0.06, 0.32, C.dark);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.box(u + a * 0.13, y, out + b * 0.13, 0.035, 0.46, 0.035, C.dark);
    }
    function buildMasthugg(p, drop) {
      const b = -drop;
      // Brick gable: strips running up to a toothed band under the verge, so the wall reads as tall shallow niches.
      const gableFront = (x, z, nx, nz, half, y0, eave, ridge, strips) => {
        const f = face(p, x, z, nx, nz), under = (u) => ridge - ((ridge - eave) * Math.abs(u)) / half;
        for (const u of strips) for (const s of u ? [-1, 1] : [1]) f.box(s * u, (y0 + under(u + 0.3) - 0.7) / 2, 0.1, 0.62, under(u + 0.3) - 0.7 - y0, 0.24, C.brick);
        for (const s of [-1, 1]) {
          f.box(s * (half - 0.45), (y0 + eave - 0.6) / 2, 0.1, 0.9, eave - 0.6 - y0, 0.24, C.brick);
          f.rake(s, half, eave - 0.32, ridge - 0.32, 0.62, 0.32, C.brick);
          f.rake(s, half, eave + 0.05, ridge + 0.05, 0.16, 0.46, C.granite);
          for (let u = 0.35; u < half - 0.2; u += 0.62) f.box(s * u, under(u) - 0.98, 0.12, 0.3, 0.44, 0.24, C.brickDark);
        }
      };
      const nave = (x0, x1, z0, z1, eave, ridge, along, foot = 0.8) => { // `foot`: the hill rises to the north-east, and the stone base with it
        p.block(x0 - (foot > 1 ? 0.15 : 0), x1 + (foot > 1 ? 0.15 : 0), b, foot, z0 - 0.15, z1 + 0.15, C.rubbleDark);
        p.gable(x0, x1, z0, z1, foot, eave, ridge, along, C.brick, ROOF);
      };
      nave(-32.9, 11.6, -8.2, 10.9, 9.5, 20, 'x');            // nave
      nave(-7, 6.6, 10.9, 19.2, 8.5, 15.5, 'z', 1.8);             // south transept
      nave(-8.1, 13.6, -35.4, -23, 6, 11.5, 'x', 1.9);            // low parish wing to the north
      p.apse(11.6, 1.2, 7.6, 4.6, b, 9, 14, C.brick, ROOF, C.brickDark, PANE); // choir
      p.walls(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 7 - 0.5); return i > 7 ? [11, 1.2] : [11.6 + Math.cos(a) * 4.8, 1.2 + Math.sin(a) * 7.8]; }), b, 2.3, C.rubbleDark);
      p.block(11, 11.75, b, 2.3, -8.35, 11.05, C.rubbleDark);
      for (let x = -28; x <= -10; x += 4.5) for (const s of [-1, 1]) {
        p.window(x, s < 0 ? -8.2 : 10.9, 0, s, 3, 1.3, 4.8, true, PANE, 0.06, C.brickDark, 3);
        // Buttress in two stages with sloping granite weatherings.
        const f = face(p, x + 2.25, s < 0 ? -8.2 : 10.9, 0, s);
        f.box(0, (b + 4.2) / 2, 0.55, 0.9, 4.2 - b, 1.1, C.brick); f.slope(0, 4.2, 1, 1.16, 0.6, 0.5, C.granite);
        f.box(0, 5.8, 0.3, 0.8, 3.2, 0.6, C.brick); f.slope(0, 7.4, 0.9, 0.68, 0, 0.75, C.granite);
        face(p, x, s < 0 ? -8.2 : 10.9, 0, s).box(0, 2.74, 0.16, 1.9, 0.16, 0.5, C.granite); // sill
      }
      // Eaves: corbel course, brick band, gutter and downpipes.
      for (const s of [-1, 1]) for (const [x0, x1] of s < 0 ? [[-32.9, -8.2]] : [[-32.9, -7], [6.6, 11.6]]) {
        const w = x1 - x0, f = face(p, (x0 + x1) / 2, s < 0 ? -8.2 : 10.9, 0, s);
        f.teeth(w, 8.72, 0.3, 0.3, 0.24, C.brickDark); f.box(0, 9.05, 0.09, w, 0.36, 0.3, C.brick);
        f.gutter(w + 0.8, 9.2, 0.5); f.pipe((w / 2 - 0.35) * s, 9.1, b, 0.44);
      }
      gableFront(-32.9, 1.35, -1, 0, 9.55, 0.8, 9.5, 20, [2.45, 5.6, 8.6]);
      gableFront(-0.2, 19.2, 0, 1, 6.8, 1.8, 8.5, 15.5, [0, 5.4]);
      gableFront(11.6, 1.35, 1, 0, 9.55, 2.3, 9.5, 20, []);
      for (const s of [-1, 1]) { // parish wing: gables with a pair of windows, and its eaves
        const x = s < 0 ? -8.1 : 13.6, f = face(p, x, -29.2, s, 0);
        gableFront(x, -29.2, s, 0, 6.2, 1.9, 6, 11.5, [0]);
        for (const u of [-2.5, 2.5]) { p.window(x, -29.2 + u, s, 0, 2.9, 1.2, 2.5, true, PANE, 0.06, C.brickDark, 3); f.box(u, 2.7, 0.16, 1.8, 0.16, 0.5, C.granite); }
      }
      const eaves = face(p, 2.75, -35.4, 0, -1);
      eaves.teeth(21.7, 5.25, 0.3, 0.3, 0.24, C.brickDark); eaves.box(0, 5.57, 0.09, 21.7, 0.34, 0.3, C.brick); eaves.gutter(22.5, 5.72, 0.5);
      for (const u of [-10.4, 10.4]) eaves.pipe(u, 5.65, b, 0.44);
      for (let x = -4; x <= 10; x += 3.5) eaves.box(2.75 - x, 2.05, 0.16, 1.9, 0.16, 0.5, C.granite);
      // West portal: stepped brick orders round a double door with a granite tympanum.
      const door = face(p, -32.9, 1.35, -1, 0);
      for (let i = 0; i < 4; i++) door.arch(2.6 + i * 0.5, 4 + i * 0.25, 0.8, 0.25, 0.14 + i * 0.17, i % 2 ? C.brick : C.brickDark);
      door.panel(2.6, 4, 0.8, 0.03, C.granite); door.doors(2.6, 2.7, 0.8, 0.05);
      door.box(0, 3.6, 0.1, 2.6, 0.2, 0.2, C.graniteDark);
      door.box(0, 4.15, 0.06, 0.12, 0.7, 0.06, C.graniteDark); door.box(0, 4.27, 0.06, 0.42, 0.12, 0.06, C.graniteDark);
      for (const u of [-3.4, 3.4]) bracket(p, 'Masthuggskyrkan', -32.9, 1.35, -1, 0, u, 3.7);
      p.terrace(-32.9, 1.35, -1, 0, 2.1, 2.6, 0.8, [-1]); // a footway passes on the south side
      p.window(-32.9, 1.35, -1, 0, 8, 2.2, 5.5, true, PANE, 0.06, C.brickDark, 3);
      door.arch(2.68, 5.74, 8, 0.3, 0.4, C.brick); door.box(0, 7.7, 0.24, 3.4, 0.2, 0.5, C.granite);
      for (const x of [-3.2, 2.8]) p.window(x, 19.2, 0, 1, 2.5, 1.3, 5, true, PANE, 0.06, C.brickDark, 3);
      for (let x = -4; x <= 10; x += 3.5) p.window(x, -35.4, 0, -1, 2.2, 1.4, 2, false, PANE, 0.06, C.brickDark, 3);
      buildMasthuggTower(THREE, p, b, 0, -16.6, PANE);
    }

    // ---------------------------------------------------------------- Poseidon at Götaplatsen
    function buildPoseidon(p, drop) {
      const { r, top, edge, rise, tread, steps, water } = FOUNTAIN, polar = (a, q, y) => new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q);
      for (let i = 0; i < steps; i++) {
        const y = top - i * rise, q = edge + i * tread;
        p.lathe([[q, -drop - 0.8], [q, y - 0.03], [q - 0.03, y], [i ? q - tread - 0.1 : r - 0.4, y]], 72, i ? (i % 2 ? RIM : STEP) : PAVING, 0, 0, 0);
      }
      const bronze = paint('#708f7d', UNLIT);
      p.lathe([[r - 0.23, top], [r - 0.23, 1.9], [r - 0.04, 1.9], [r - 0.02, 1.96], [r - 0.3, 1.97], [r - 0.34, 1.9], [r - 0.36, 1.2]], 72, bronze, 0, 0, 0); // behind and above the frieze
      p.cyl(r - 0.35, r - 0.35, 0.05, 72, POOL, 0, water - 0.025, 0);
    }

    // The square's two sides. `s` = -1 when the front faces -x. Canopies stand where the data has a "roof" outline.
    /** A wall standing `deep` metres in front of the hall behind it, facing s along x: solid up to `foot`, then an open
     *  gallery (z0..z1, up to `head`) with square or round pillars, a railing and tall glass at the back, then wall up to `top`. */
    function gallery(p, s, x, deep, za, zb, drop, { z0, z1, foot, head, top, bays, stone, upper = stone, pier, column, transoms, sill = 0.8 }) {
      const back = x - s * deep, wide = (z1 - z0) / bays, X = (o) => x + s * o, slab = (o0, o1, y0, y1, c, d, hex) => p.block(Math.min(X(o0), X(o1)), Math.max(X(o0), X(o1)), y0, y1, c, d, hex);
      slab(-deep, 0, -drop, foot, za, zb, stone); slab(-deep, 0, head, top, za, zb, upper);
      slab(-deep, 0, foot, head, za, z0, upper); slab(-deep, 0, foot, head, z1, zb, upper);
      slab(0, sill, foot - 0.32, foot, z0 - 0.3, z1 + 0.3, stone); // the balcony
      for (let i = 0; i < bays; i++) {
        const m = z0 + (i + 0.5) * wide;
        p.window(back, m, s, 0, foot, wide - 0.3, head - foot, false, PANE, 0.08);
        for (const e of [-1, 0.2, 1]) p.box(0.1, head - foot, 0.09, FRAME, back + s * 0.12, (head + foot) / 2, m + e * (wide / 2 - 0.12));
        for (const y of transoms) p.box(0.1, 0.09, wide, FRAME, back + s * 0.12, y, m);
      }
      for (let i = 0; i < bays; i++) {
        const z = z0 + i * wide;
        if (!i) continue;
        pier?.(p, X, z, foot, head); column?.(p, X, z, foot, head);
      }
      const rail = X(sill - 0.08), n = Math.round((z1 - z0) / 0.3);
      for (let i = 0; i <= n; i++) p.box(0.025, 1.02, 0.025, C.dark, rail, foot + 0.55, z0 - 0.2 + ((z1 - z0 + 0.4) * i) / n);
      p.box(0.08, 0.06, z1 - z0 + 0.5, C.wood, rail, foot + 1.08, (z0 + z1) / 2); p.box(0.04, 0.04, z1 - z0 + 0.4, C.dark, rail, foot + 0.1, (z0 + z1) / 2);
      for (const e of [z0 - 0.22, z1 + 0.22]) slab(0, sill - 0.05, foot + 1.05, foot + 1.11, e - 0.03, e + 0.03, C.dark);
    }
    /** Thin canopy on the wall at x, facing s, with round lamps under it. */
    function canopy(p, name, s, x, z0, z1, deep, y, thick, hex) {
      const X = (o) => x + s * o;
      p.block(Math.min(x, X(deep)), Math.max(x, X(deep)), y, y + thick, z0, z1, hex);
      p.block(Math.min(x, X(deep + 0.06)), Math.max(x, X(deep + 0.06)), y + thick, y + thick + 0.06, z0 - 0.06, z1 + 0.06, COPPER);
      const n = Math.round((z1 - z0) / 2.4);
      for (let i = 0; i < n; i++) {
        const z = z0 + ((z1 - z0) * (i + 0.5)) / n;
        p.cyl(0.24, 0.17, 0.16, 12, C.glass, X(deep * 0.6), y - 0.08, z);
        if (i % 3 === 1) lights.push([name, X(deep * 0.6), y - 0.2, z, s, 0]);
      }
    }
    /** Pairs of glazed brass doors at each z, on the wall at x facing s. */
    function brassDoors(p, s, x, places, h = 2.15) {
      for (const z of places) for (const e of [-0.86, 0.86]) {
        p.window(x, z + e, s, 0, 0, 1.6, h, false, PANE, 0.05);
        for (const o of [-0.8, 0, 0.8]) p.box(0.1, h, 0.1, BRASS, x + s * 0.07, h / 2, z + e + o);
        for (const y of [0.12, h - 0.05]) p.box(0.1, y < 1 ? 0.24 : 0.12, 1.66, BRASS, x + s * 0.07, y, z + e);
        for (const o of [-0.09, 0.09]) p.box(0.05, 0.5, 0.03, C.gold, x + s * 0.17, 1.05, z + e + o);
      }
    }

    // The concert hall, after the drawings of 1934 (elevations in Higab's care plan) and photographs: eaves 14.5 m above the lowest corner,
    // nine bays between eight marble pillars, a canopy over the doors, and the copper-clad auditorium in overlapping shells.
    function buildConcertHall(p, drop) {
      const x0 = 32.1, x1 = 120, z0 = 49.75, z1 = 88.45, TOP = 13.1, body = oblong(x0 + 1.9, x1, z0, z1);
      p.prism(p.grow(body, 0.1), -drop, 0.45, C.graniteDark, C.graniteDark);
      p.prism(body, 0.45, TOP, C.yellow, C.roofing);
      gallery(p, -1, x0, 1.9, z0, z1, drop, { z0: 51.15, z1: 87.05, foot: 5, head: 11.75, top: TOP, bays: 9, stone: MARBLE, transoms: [7.55, 9.65],
        column: (_, X, z, a, b) => p.cyl(0.33, 0.35, b - a, 20, MARBLE, X(-0.5), (a + b) / 2, z) });
      const all = oblong(x0, x1, z0, z1);
      p.prism(p.grow(all, 0.35), TOP, TOP + 0.28, C.granite, C.granite); p.prism(p.grow(all, 0.5), TOP + 0.28, TOP + 0.4, COPPER, COPPER);
      p.roof(p.grow(all, 0.45), TOP + 0.4, TOP + 1.9, PATINA, 0.72);
      p.prism(oblong(44.5, 107.5, 55.2, 83), TOP + 1.7, TOP + 1.9, PATINA, PATINA);

      // Stairs of granite along the whole front.
      p.steps(x0, (z0 + z1) / 2, -1, 0, z1 - z0, 0, 3.4);
      canopy(p, 'Göteborgs konserthus', -1, x0, 50.3, 74.4, 3.6, 2.75, 0.4, COPPER);
      brassDoors(p, -1, x0, [53.1, 65.1, 69.2, 73]);
      p.window(x0, 81.6, -1, 0, 0, 2.2, 2.3, false, PANE, 0.05, BRASS, 1); // box office
      for (const [z, w, hex] of [[58, 3, '#d8d2c2'], [77.6, 3.6, '#2f4a5c']]) { p.box(0.08, 1.3, w, FRAME, x0 - 0.05, 1.5, z); for (let i = 0; i < 4; i++) p.box(0.04, 1.1, w / 4 - 0.12, i % 2 ? hex : '#8d5648', x0 - 0.1, 1.5, z - w / 2 + (w * (i + 0.5)) / 4); }
      letters(face(p, x0 - 3.62, 69.2, -1, 0), 'KONSERTHUSET', 3.62, 0.72, 0, C.white, 1.5, 0.08);

      // Long sides and back: small oak windows under the eaves, and slits along the foyer towards the street.
      const small = (x, z, nx, nz, y, w, h, bars = 0) => p.window(x, z, nx, nz, y, w, h, false, PANE, 0.03, OAK, bars);
      for (let i = 0; i < 19; i++) small(45.3 + i * 3.96, z1, 0, 1, 9.1, 1.5, 2.1);
      for (let i = 0; i < 50; i++) { p.window(44.3 + i * 1.08, z1, 0, 1, 4.9, 0.46, 3, false, PANE, 0.03); p.box(0.07, 3, 0.1, OAK, 44.3 + i * 1.08 - 0.26, 6.4, z1 + 0.05); }
      for (let i = 0; i < 5; i++) for (const y of [5.4, 1.7]) small(101 + i * 3.96, z1, 0, 1, y, 1.5, 2);
      for (let i = 0; i < 8; i++) p.window(47.5 + i * 6.6, z1, 0, 1, 0.55, 4.6, 2.5, false, PANE, 0.06, FRAME, 1);
      for (let i = 0; i < 13; i++) small(75.3 + i * 3.55, z0, 0, -1, 9.5, 1.5, 2);
      for (let i = 0; i < 8; i++) small(93.2 + i * 3.55, z0, 0, -1, 5.3, 1.5, 2.3);
      for (let i = 0; i < 21; i++) small(47 + i * 3.55, z0, 0, -1, 1.2, 1.5, 1.4);
      p.block(74.2, 90.8, 3.6, 8.6, z0 - 0.8, z0, CONCRETE);
      for (let i = 0; i < 5; i++) p.window(76.1 + i * 3.1, z0 - 0.8, 0, -1, 5.1, 2.8, 3, false, PANE, 0.03, FRAME, 0);
      for (let i = 0; i < 9; i++) for (const y of [10.1, 6.9, 3.6]) small(x1, 56.2 + i * 3.25, 1, 0, y, 1.4, 1.65);

      // What stands on the roof behind the auditorium.
      p.block(98.6, 112.4, TOP + 0.6, 17.8, 57, 82, COPPER); p.roof(oblong(98.4, 112.6, 56.8, 82.2), 17.8, 18.6, PATINA, 0.5);
      p.block(88, 98.7, TOP + 0.6, 16.9, 60, 78, COPPER); p.cyl(0.75, 0.75, 9, 12, C.yellowDark, 114.4, 17.5, 58.4);

      // The auditorium: every shell starts a little outside the one before it and narrows towards the back. [x, half width at its start, at its end]
      const shells = [[41.2, 11.3, 11.5], [48.7, 12.3, 11.9], [56.1, 12.8, 12.2], [64.2, 13.1, 12.4], [72.4, 13.1, 9], [89.2]], mid = 69.1;
      const eave = (x) => 21.4 - (x < 66 ? 0.0036 : 0.0068) * (x - 66) ** 2, crown = (x) => eave(x) + 2 - 0.0007 * (x - 66) ** 2;
      const profile = (x, w) => { // from the foot of one wall over the top to the other
        const e = eave(x), c = crown(x), half = [[w + 0.15, TOP + 0.5], [w, e - 1.7], [w - 0.05, e - 1.35]];
        for (const a of [0.3, 0.6, 0.9, 1.2]) half.push([w - 1.35 + 1.3 * Math.cos(a), e - 1.3 + 1.3 * Math.sin(a)]);
        for (const k of [0.8, 0.55, 0.28]) half.push([(w - 1.35) * k, e + (c - e) * (1 - k * k)]);
        return [...half, [0, c], ...half.map(([z, y]) => [-z, y]).reverse()].map(([z, y]) => [x, y, mid + z]);
      };
      const skin = (rows, hex) => {
        const g = new THREE.BufferGeometry(), n = rows[0].length, ids = [];
        for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i + 1 < n; i++) { const a = r * n + i, b = a + n; ids.push(a, b, a + 1, a + 1, b, b + 1); }
        g.setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3)); g.setIndex(ids); g.computeVertexNormals();
        p.add(g, hex);
      };
      let last = profile(41.2, 10).map(([x, y, z]) => [x + 0.9, Math.min(y, 19.2), z]); // rounded over at the front
      skin([last.map(([x, y, z]) => [x - 0.8, Math.min(y, 18.2), mid + (z - mid) * 0.97]), last], COPPER);
      p.tris(last.slice(1).flatMap((v, i) => [...last[i], ...v, 41.8, TOP + 0.5, mid]), COPPER);
      for (let k = 0; k + 1 < shells.length; k++) {
        const [a, w0, w1] = shells[k], [b] = shells[k + 1], rows = [];
        for (let i = 0; i <= 4; i++) { const t = i / 4; rows.push(profile(k || i ? a + (b - a) * t : 43, w0 + (w1 - w0) * t)); }
        skin([last, rows[0]], COPPER); skin(rows, COPPER);
        last = rows.at(-1);
      }
      p.tris(last.slice(1).flatMap((v, i) => [...v, ...last[i], 89.2, TOP + 0.5, mid]), COPPER);
    }

    // The city theatre: brick over a loggia of granite piers with small-capped columns behind them, and a pale band over the doors.
    // ---------------------------------------------------------------- Gustaf II Adolf
    /** Raised letters centred on x = 0, `h` metres tall, standing on the plane z; y = middle of the line. */
    function letters(p, line, y, h, z, hex = C.gold, spread = 1, depth = 0.012) {
      const u = h / 4, step = 3.1 * u * spread, x0 = -((line.length - 1) * step + 2 * u) / 2;
      [...line].forEach((ch, i) => {
        for (const stroke of STROKES[ch] ?? []) for (let k = 0; k + 3 < stroke.length; k += 2) {
          const [ax, ay, bx, by] = [stroke[k], stroke[k + 1], stroke[k + 2], stroke[k + 3]].map((v) => v * u), turn = Math.atan2(by - ay, bx - ax);
          p.add(new THREE.BoxGeometry(Math.hypot(bx - ax, by - ay) + 0.5 * u, 0.62 * u, depth), hex,
            new THREE.Matrix4().makeRotationZ(turn).setPosition(x0 + i * step + (ax + bx) / 2, y - h / 2 + (ay + by) / 2, z));
        }
      });
    }

    // ---------------------------------------------------------------- Ferris wheel (generic, no logos)
    function buildWheel(x, z, rot) {
      const { r, hub, cabins, spin } = WHEEL, cos = Math.cos(rot), sin = Math.sin(rot);
      const world = (lx, lz) => [x + lx * cos + lz * sin, z - lx * sin + lz * cos];
      const deck = [[-9, -4], [9, -4], [9, 4], [-9, 4]].flatMap(([a, b]) => world(a, b));
      ctx.addCollider(Float64Array.from(deck), 'landmark');
      for (const lx of [-11, 11]) for (const lz of [-6, 6]) solid(...world(lx, lz), 1.1, 8);
      ctx.addCollider(Float64Array.from([[-11.6, 1.7], [-9, 1.7], [-9, 4.1], [-11.6, 4.1]].flatMap(([a, b]) => world(a, b))), 'landmark'); // ticket booth
      const base = site('Pariserhjul', x, z, rot, deck, (p, drop) => {
        p.block(-9, 9, -drop, 0.9, -4, 4, C.graniteDark); // boarding deck
        p.block(-9, 9, 0.9, 1, -4, 4, paint('#857a6c', 'wood')); // grey from the weather
        for (const s of [-1, 1]) p.steps(-6.5, s * 4, 0, s, 3, 1, 0.4);
        for (const s of [-1, 1]) {
          for (const lx of [-11, 11]) {
            p.limb([lx, 0.5, s * 6], [0, hub, s * 2.6], 0.62, 0.42, C.white);
            p.box(2.2, 0.8 + drop, 2.2, C.graniteDark, lx, (0.8 - drop) / 2, s * 6);
            p.cyl(0.85, 0.95, 0.25, 12, C.steel, lx, 0.92, s * 6); // bolted shoe under the leg
          }
          p.limb([-7, 11.5, s * 4.76], [7, 11.5, s * 4.76], 0.25, 0.25, C.white);
          for (const [a, b] of [[-9, -8.1], [-4.9, 9]]) { // railing, open at the steps
            for (const y of [1.5, 2]) p.limb([a, y, s * 3.9], [b, y, s * 3.9], 0.04, 0.04, C.steel, 5);
            for (let i = 0, n = Math.max(1, Math.round((b - a) / 2)); i <= n; i++) p.limb([a + ((b - a) * i) / n, 0.9, s * 3.9], [a + ((b - a) * i) / n, 2, s * 3.9], 0.04, 0.04, C.steel, 5);
          }
        }
        p.limb([0, hub, -3.1], [0, hub, 3.1], 0.8, 0.8, C.red);
        for (const lx of [-3.6, 6.4]) for (const s of [-1, 1]) { // lamp posts along the railing
          p.cyl(0.05, 0.07, 2.8, 8, C.dark, lx, 2.4, s * 3.9); p.box(0.3, 0.12, 0.3, C.dark, lx, 1.06, s * 3.9);
          lantern(face(p, lx, s * 3.9, 0, -s), 0, 4.02, 0); lights.push(['Pariserhjul', lx, 4.02, s * 3.9, 0, -s]);
        }
// Ticket booth: beside the wheel's path, serving the deck.
        p.block(-11.6, -9, -drop, 1, 1.7, 4.1, C.graniteDark);
        p.block(-11.5, -9.1, 1, 3.3, 1.8, 4, paint('#9c3d33', 'wood')); // boarded walls
        for (const [cx, cz] of [[-11.5, 1.8], [-9.1, 1.8], [-11.5, 4], [-9.1, 4]]) p.box(0.16, 2.3, 0.16, C.white, cx, 2.15, cz);
        p.block(-11.8, -8.8, 3.3, 3.5, 1.55, 4.3, C.white);
        p.window(-9.1, 2.9, 1, 0, 1.95, 1.3, 1, false, CAB, 0.06, C.white);
        p.box(0.4, 0.07, 1.5, C.white, -8.95, 1.88, 2.9); // counter
        p.window(-11.5, 2.9, -1, 0, 1.95, 1.3, 1, false, CAB, 0.06, C.white);
        p.window(-10.3, 4, 0, 1, 1.95, 1.3, 1, false, CAB, 0.06, C.white);
      }, (mean, max) => max);

      const parts = kit.parts();
      for (const s of [-1.3, 1.3]) {
        for (const [rr, t] of [[r, 0.17], [r * 0.86, 0.1]]) parts.add(new THREE.TorusGeometry(rr, t, 6, cabins * 4), C.rim, new THREE.Matrix4().makeTranslation(0, 0, s));
        for (let i = 0; i < cabins; i++) {
          const a = (i / cabins) * Math.PI * 2, n = a + Math.PI / cabins, c = Math.cos(a), q = Math.sin(a);
          parts.limb([0, 0, s * 1.7], [c * r, q * r, s], 0.07, 0.07, C.spoke, 4);
          parts.limb([c * r, q * r, s], [Math.cos(n) * r * 0.86, Math.sin(n) * r * 0.86, s], 0.06, 0.06, C.spoke, 4);
          if (s > 0) parts.limb([c * r, q * r, -1.3], [c * r, q * r, 1.3], 0.1, 0.1, C.spoke, 4);
        }
      }
      const rotor = new THREE.Mesh(parts.merge(), mat);
      rotor.position.set(0, hub, 0); rotor.castShadow = true;
      base.add(rotor);

      const cab = kit.parts();
      // An open cabin with cut corners: two benches, a door on each side, a lamp in the ceiling.
      // White takes the cabin's own colour; greys are darker shades of it.
      const own = paint('#fdfdfd', 'enamel'), shade = paint('#a6a6a6', 'enamel'), pale = paint('#c9c9c9', 'enamel');
      const cut = (h, k) => [[-h + k, -h], [h - k, -h], [h, -h + k], [h, h - k], [h - k, h], [-h + k, h], [-h, h - k], [-h, -h + k]];
      cab.prism(cut(0.78, 0.24), -2.5, -2.34, shade, C.wood); // floor
      for (let i = 0; i < 4; i++) {
        const side = new THREE.Matrix4().makeRotationY((i * Math.PI) / 2), corner = new THREE.Matrix4().makeRotationY(((i + 0.5) * Math.PI) / 2);
        const put = (turn, w, h, d, hex, x, y, z) => cab.add(new THREE.BoxGeometry(w, h, d), hex, turn.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)));
        put(side, 1.24, 0.94, 0.05, own, 0, -1.95, 0.84); put(corner, 0.36, 0.94, 0.05, own, 0, -1.95, 1.03);
        put(side, 1.26, 0.07, 0.12, pale, 0, -1.47, 0.84); put(corner, 0.38, 0.07, 0.12, pale, 0, -1.47, 1.03); // rail to lean on
        for (const o of [-1, 1]) put(corner, 0.07, 0.92, 0.07, own, o * 0.14, -1, 1.02); // posts
        put(side, 1.24, 0.12, 0.05, own, 0, -0.62, 0.84); // valance
        put(side, 1.3, 0.05, 0.02, pale, 0, -2.22, 0.87); // moulding
        if (i % 2) continue;
        for (const o of [-0.36, 0.36]) put(side, 0.025, 0.8, 0.02, '#4a4a4a', o, -1.94, 0.862); // door
        put(side, 0.05, 0.05, 0.16, C.steel, 0.27, -1.68, 0.91); put(side, 0.16, 0.05, 0.03, C.steel, 0.21, -1.68, 0.97);
        for (const y of [-2.15, -1.75]) put(side, 0.05, 0.12, 0.04, '#4a4a4a', -0.36, y, 0.875); // hinges
      }
      for (const e of [-1, 1]) { cab.box(0.42, 0.06, 1.3, C.wood, e * 0.56, -1.9, 0); cab.box(0.05, 0.34, 1.2, C.wood, e * 0.79, -1.62, 0); cab.box(0.3, 0.38, 0.05, '#4a4a4a', e * 0.56, -2.12, 0); }
      cab.prism(cut(1, 0.3), -0.56, -0.47, pale, pale); cab.box(0.9, 0.04, 0.9, C.cabGlass, 0, -0.575, 0);
      cab.cyl(0.62, 1.02, 0.17, 8, own, 0, -0.385, 0); cab.cyl(0.14, 0.62, 0.13, 8, own, 0, -0.235, 0);
      cab.limb([0, -0.3, 0], [0, 0, 0], 0.07, 0.07, '#8a8a8a');
      const im = new THREE.InstancedMesh(cab.merge(), mat, cabins);
      const colors = ['#a8392f', '#ddd6c6', '#33685a', '#c4933a'].map((c) => new THREE.Color(c));
      for (let i = 0; i < cabins; i++) im.setColorAt(i, colors[i % colors.length]);
      im.castShadow = true; im.frustumCulled = false;
      im.position.set(0, hub, 0);
      base.add(im);
      const m = new THREE.Matrix4();
      let angle = 0;
      const turn = (dt) => {
        angle = (angle + dt * spin) % (Math.PI * 2);
        rotor.rotation.z = angle;
        for (let i = 0; i < cabins; i++) { const a = angle + (i / cabins) * Math.PI * 2; im.setMatrixAt(i, m.makeTranslation(Math.cos(a) * r, Math.sin(a) * r, 0)); }
        im.instanceMatrix.needsUpdate = true;
      };
      turn(0);
      ctx.onUpdate(turn);
      addRiders(ctx, base, WHEEL, () => angle);
    }
  },
};

/** Bronze figures sculpted and baked by pipeline/statues (file layout: see bake.mjs there). */
async function loadStatues(THREE) {
  const res = await fetch(`${import.meta.env.BASE_URL}data/statues.bin`);
  if (!res.ok) throw new Error(`statues.bin: ${res.status}`);
  const buf = await inflate(await res.arrayBuffer()), size = new DataView(buf).getUint32(0, true), out = {};
  let at = 4 + size;
  const take = (Type, n) => { const a = new Type(buf, at, n); at += Math.ceil(a.byteLength / 4) * 4; return a; };
  for (const { name, scale, lods } of JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size)))) {
    out[name] = lods.map(({ vertices, indices }) => {
      const g = new THREE.BufferGeometry(), p = take(Int16Array, vertices * 3), xyz = new Float32Array(p.length);
      for (let i = 0; i < p.length; i++) xyz[i] = (p[i] / 32767) * scale;
      g.setAttribute('position', new THREE.BufferAttribute(xyz, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(take(Int8Array, vertices * 3), 3, true));
      g.userData.shade = take(Uint8Array, vertices);
      g.setIndex(new THREE.BufferAttribute(take(Uint16Array, indices), 1));
      return g;
    });
  }
  return out;
}

/** Bronzes of one kind in a single mesh: `k` metres per unit, feet at height y; a light version takes over from across the square. */
function statue(THREE, mat, lods, places, hex, kind = KIND.bronze) {
  const lod = new THREE.LOD(), patina = new THREE.Color(hex), metal = new THREE.Color('#33291c'), c = new THREE.Color(), move = new THREE.Matrix4(), one = new THREE.Matrix4();
  lods.forEach((g, i) => {
    const { shade } = g.userData, n = g.attributes.normal, col = new Uint8Array(shade.length * 3), count = shade.length, all = new THREE.BufferGeometry();
    for (let v = 0; v < count; v++) { // green where rain reaches, dark metal in the folds and underneath
      const open = shade[v] / 255;
      c.lerpColors(metal, patina, Math.min(1, (0.25 + 0.75 * open * open) * (0.86 + 0.2 * n.getY(v))));
      col[3 * v] = c.r * 255; col[3 * v + 1] = c.g * 255; col[3 * v + 2] = c.b * 255;
    }
    const pos = new Float32Array(count * 3 * places.length), nor = new Int8Array(pos.length), cols = new Uint8Array(pos.length), ids = new Uint16Array(g.index.count * places.length);
    places.forEach(({ k, wide = 1, x = 0, y, z = 0, yaw = 0 }, m) => { // baked in: the shader's floodlight and patterns use local metres
      const copy = new THREE.BufferGeometry(), at = m * count * 3;
      copy.setAttribute('position', g.attributes.position.clone()); copy.setAttribute('normal', n.clone());
      copy.applyMatrix4(move.makeRotationY(yaw).setPosition(x, y, z).multiply(one.makeScale(k * wide, k, k * wide)));
      pos.set(copy.attributes.position.array, at); nor.set(copy.attributes.normal.array, at); cols.set(col, at);
      for (let q = 0; q < g.index.count; q++) ids[m * g.index.count + q] = g.index.array[q] + m * count;
    });
    all.setAttribute('position', new THREE.BufferAttribute(pos, 3)); all.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); all.setAttribute('color', new THREE.BufferAttribute(cols, 3, true));
    all.setAttribute('aKind', new THREE.BufferAttribute(new Uint8Array(count * places.length).fill(kind), 1)); all.setIndex(new THREE.BufferAttribute(ids, 1));
    const m = new THREE.Mesh(all, mat);
    m.castShadow = m.receiveShadow = true;
    lod.addLevel(m, i * (places.length > 1 ? 35 : 60));
  });
  return lod;
}

/** Relief on a wall at (x, z) facing (nx, nz): u runs along the wall, y is height, `out` metres stand proud of it. */
function faceOf(THREE, p, x, z, nx, nz) {
  const put = new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz)).setPosition(x, 0, z), M = () => new THREE.Matrix4();
  const outline = (w, h) => { // round-headed opening, from the right foot over the top to the left foot
    const r = w / 2, l = [[r, 0]];
    for (let i = 0; i <= 10; i++) l.push([Math.cos((i / 10) * Math.PI) * r, h - r + Math.sin((i / 10) * Math.PI) * r]);
    return [...l, [-r, 0]].map((v) => new THREE.Vector2(...v));
  };
  const f = {
    add(geo, hex, matrix) { p.add(geo, hex, put.clone().multiply(matrix)); },
    box(u, y, out, w, h, d, hex) { f.add(new THREE.BoxGeometry(w, h, d), hex, M().makeTranslation(u, y, out)); },
    /** Row of small blocks, as wide as the gaps between them. */
    teeth(width, y, w, h, d, hex) {
      const n = Math.floor(width / (w * 2)), step = width / n;
      for (let i = 0; i < n; i++) f.box(-width / 2 + (i + 0.5) * step, y, d / 2, w, h, d, hex);
    },
    /** Band up one side (s = -1 or 1) of a gable, from the eave at `half` to the ridge at 0. */
    rake(s, half, y0, y1, h, d, hex) {
      const a = Math.atan2(y1 - y0, half), len = Math.hypot(half, y1 - y0) + h * Math.sin(a) * 0.5;
      f.add(new THREE.BoxGeometry(len, h, d), hex, M().makeRotationZ(-s * a).setPosition((s * half) / 2, (y0 + y1) / 2, d / 2 - 0.02));
    },
    /** Sloping weathering of width w: from the wall side (`back`, y + rise) down to `front`, y. */
    slope(u, y, w, front, back, rise, hex) {
      const a = [u - w / 2, y, front], b = [u + w / 2, y, front], c = [u + w / 2, y + rise, back], d = [u - w / 2, y + rise, back], e = [u + w / 2, y, back], g = [u - w / 2, y, back];
      p.tris([a, b, c, a, c, d, b, e, c, g, a, d, g, e, b, g, b, a].flat(), hex, put.clone());
    },
    /** Raised round arch of thickness t round an opening w by h that starts at y. */
    arch(w, h, y, t, d, hex) {
      f.add(new THREE.ExtrudeGeometry(new THREE.Shape([...outline(w + t * 2, h + t), ...outline(w, h).reverse()]), { depth: d, bevelEnabled: false }), hex, M().makeTranslation(0, y, 0));
    },
    panel(w, h, y, out, hex) { f.add(new THREE.ShapeGeometry(new THREE.Shape(outline(w, h))), hex, M().makeTranslation(0, y, out)); },
    /** Pair of panelled door leaves with iron handles. */
    doors(w, h, y, out) {
      f.box(0, y + h / 2, out, w, h, 0.06, C.wood);
      for (const s of [-1, 1]) {
        for (const [at, tall] of [[0.2, 0.26], [0.63, 0.5]]) {
          const pw = w / 2 - 0.36, ph = h * tall, u = (s * w) / 4, v = y + h * at;
          f.box(u, v, out + 0.05, pw, ph, 0.06, C.wood); f.box(u, v, out + 0.08, pw - 0.26, ph - 0.26, 0.06, C.wood);
        }
        f.box(s * 0.12, y + h * 0.4, out + 0.1, 0.04, 0.34, 0.08, C.gold);
      }
      f.box(0, y + h / 2, out + 0.05, 0.1, h, 0.08, C.wood); f.box(0, y + 0.09, out + 0.05, w, 0.18, 0.06, C.dark);
    },
    gutter(width, y, out) { f.add(new THREE.CylinderGeometry(0.1, 0.1, width, 6, 1), LEAD, M().makeRotationZ(Math.PI / 2).setPosition(0, y, out)); },
    pipe(u, y1, y0, out) { f.box(u, (y0 + y1) / 2, out - 0.24, 0.13, y1 - y0, 0.13, LEAD); },
  };
  return f;
}
