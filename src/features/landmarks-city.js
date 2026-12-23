// Landmarks B: hand-built low-poly models on the hills and squares — Skansen Kronan,
// Masthuggskyrkan, Göteborgs domkyrka, Götaplatsen (Poseidon, the stairs and the four halls around it),
// the Gustaf II Adolf statue and a generic Ferris wheel.
// Footprints are measured from Overture (see public/credits.html). Each site is modelled in a local frame
// (metres, y = 0 at mean ground level, +x/+z rotated by `rot`) and merged into a single vertex-coloured mesh.
import { C, KIND, createSites, paint } from '../core/landmark-kit.js';
import { inflate } from '../core/unpack.js';
import { BASIN, FIGURES, buildFountain } from './landmarks-city/fountain.js';
import { BRONZES, JOHANNA, buildJohanna } from './landmarks-city/johanna.js';
import { KARL, MASKS, RIDER, buildKarl } from './landmarks-city/karl.js';
import { PARK_FOUNTAINS, buildParkFountain, hedgeCore, hedgeRows } from './landmarks-city/park-fountains.js';
import { TREES, bronzes as terraceBronzes, buildSquareDetails } from './landmarks-city/square-details.js';
import { addRiders } from './landmarks-city/riders.js';

const PANE = paint('#33424e', 'paneLit'), PORT = paint('#24282c', 'pane'); // windows that mirror the sky
const CAB = paint('#4a5a66', 'paneLit'); // cabin and booth windows
const ROOF = paint('#7d4a3a', 'tile'), LEAD = '#4d5352', RIM = paint('#a29c8f', 'step'), STEP = paint('#99938a', 'step');
const PAVING = paint('#9b9588', 'paving');
const MARBLE = paint('#b9b3a6', KIND.granite + 64), GREY = paint('#a9a598', KIND.granite + 64), CONCRETE = '#b5afa1', BRASS = '#7a6236', FRAME = '#4f5254', OAK = paint('#8a6a48', 'wood');
const COPPER = paint('#3d463f', 'copper'), PATINA = paint('#74877c', 'copper'); // young or sheltered, and old
const GLOW = paint('#bda680', KIND.brick + 32), DIM = paint('#b6a588', KIND.brick + 64), NICHE = paint('#bda681', KIND.brick + 96); // the museum at night: niches in yellow light, the wall round them dark. By day the deep niches are dark
const oblong = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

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

// Overture outlines, world metres [x, z].
const SKANSEN = [[-695.5, 1251.3], [-681.9, 1261.3], [-674.8, 1259.7], [-666.5, 1246.3], [-667, 1240.1], [-680.8, 1230.6], [-687.5, 1232.2], [-696.3, 1246.6]];
// Götaplatsen in its own frame: the origin is the middle of the museum's arcade, +z runs down the axis to Poseidon and
// Avenyn, +x is west. In front of the arcade: steps over the full width down to a terrace that ends in a wall with the lower
// entrance, a stair along that wall on either side, and a forecourt between two low terraces that slopes to the street.
const GOTA = { x: 805.49, z: 1173.34, rot: Math.atan2(-0.6114, -0.7913), half: 14.2, street: -5.9 };
const STEPS = { z0: 3, z1: 9.4, n: 8 }, TERRACE = -1.3, EDGE = 17.6; // the steps from the arcade (0), the terrace and where it ends
const STAIR = { z1: 20.2, top: 12.2, foot: 7, n: 16 };               // the stairs along the wall: down from x = top to x = foot
const COURT = { half: 8.2, y: -3.75, z1: 36.4, y1: -5.1, end: 39.6, yEnd: -5.72 }; // level at the wall, then falling to z1, then three short flights
const BEDS = [{ s: 1, x: 16.5, y: -3.35 }, { s: -1, x: 19, y: -3.7 }], BED = 35; // the low terraces: s = side, x = how far out, y = height; BED = front
const SIDE = { z0: 14.6, z1: 17.6, slope: 0.155 / 0.32 }; // flight down to the footway on the east side
// Poseidon's bronze basin on its round stone steps: `r` = outer radius, `top` = height of the terrace it stands on,
// `edge` = radius of that terrace. As many steps follow as the slope of the square leaves room for.
const FOUNTAIN = { r: 6.5, top: 0.45, edge: 9.4, rise: 0.15, tread: 0.42, steps: 6, water: 1.6 };
const JETS = [C.spray, paint('#dfeaef', KIND.spray + 32), paint('#dfeaec', KIND.spray + 64)]; // running outward, inward, straight down
const POSEIDON = { k: 3.6, y: 1.95 };
const CREATURES = Array.from({ length: 6 }, (_, i) => { // mermaids and fishes by turns, looking inward past the figure
  const a = ((i + 0.5) / 6) * Math.PI * 2, x = Math.cos(a) * 4.6, z = Math.sin(a) * 4.6, fish = i % 2;
  return { k: fish ? 1.6 : 1.75, x, y: FOUNTAIN.water + (fish ? 0.12 : 0.3), z, yaw: Math.atan2(-x, -z) + (fish ? 0.35 : -0.3), mouth: fish ? [0, 0.68, 0.43] : [0.19, 0.62, 0.38] };
});
const GARLAND = paint('#5e5240', KIND.granite + 64);
const POOL = paint('#2d4d50', KIND.water + 32); // where those jets land
const FLOODLIT = KIND.bronze + 32, UNLIT = KIND.bronze + 64; // green light on the figures at night, next to none on the basin
const WHEEL = { r: 27, hub: 31, cabins: 28, spin: 0.035 };

export default {
  name: 'landmarks-city',
  order: 9, // after terrain, before buildings: the extruded footprints we replace are taken out of the layer first
  async init(ctx) {
    const { THREE } = ctx;
    const bronzes = loadStatues(THREE); // small file, fetched while the buildings load
    bronzes.catch(() => {}); // reported below, once the plinths stand
    const { kit, mat, group, replace, site, circle, solid } = await createSites(ctx, 'landmarks-city');

    const lights = []; // lanterns of our own: [site, local x, y, z, and which way they shine]
    const gCos = Math.cos(GOTA.rot), gSin = Math.sin(GOTA.rot);
    const gotaWorld = (lx, lz) => [GOTA.x + lx * gCos + lz * gSin, GOTA.z - lx * gSin + lz * gCos];
    const gotaLocal = (wx, wz) => [(wx - GOTA.x) * gCos - (wz - GOTA.z) * gSin, (wx - GOTA.x) * gSin + (wz - GOTA.z) * gCos];
    const gotaRing = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => gotaLocal(flat[2 * i], flat[2 * i + 1]));

    const skansen = SKANSEN.flat();
    site('Skansen Kronan', -681, 1246, 0, replace(-681, 1246) ?? skansen, buildSkansen);
    site('Masthuggskyrkan', -1736, 1130, -0.0745, replace(-1736, 1130) ?? circle(-1736, 1130, 15), buildMasthugg, (mean) => mean - 0.5);
    site('Göteborgs domkyrka', -111.7, 299.1, 0.1155, replace(-90, 297) ?? circle(-90, 297, 15), buildDomkyrka, (mean) => mean - 1);
    const poseidon = site('Poseidon', 760.8, 1115.5, Math.atan2(-0.61, -0.79), solid(760.8, 1115.5, FOUNTAIN.r + 0.1, 24), buildPoseidon); // looks down Avenyn
    const gustaf = site('Gustaf II Adolf', 0.95, 9.2, 0.314, solid(0.95, 9.2, 2.3, 8), buildGustaf); // centred between its four lamps, facing the canal
    const brunnen = site('Järntorgsbrunnen', BASIN.x, BASIN.z, BASIN.rot, solid(BASIN.x, BASIN.z, BASIN.solid, 20), (p, drop) => buildFountain(THREE, p, drop), (mean, max) => max);
    const johanna = site('Johanna', JOHANNA.x, JOHANNA.z, JOHANNA.rot, solid(JOHANNA.x, JOHANNA.z, JOHANNA.solid, 20), (p, drop) => buildJohanna(THREE, p, drop), (mean, max) => max);
    const karl = site('Karl IX', KARL.x, KARL.z, KARL.rot, solid(KARL.x, KARL.z, KARL.solid, 12), (p, drop) => buildKarl(THREE, p, drop), (mean, max) => max);
    for (const f of PARK_FOUNTAINS) {
      const basin = site(f.name, f.x, f.z, 0, solid(f.x, f.z, f.hedge ? f.hedge.r + f.hedge.wide / 2 - 0.1 : f.r, 24), (p, drop) => buildParkFountain(THREE, p, drop, f));
      if (!f.hedge) continue;
      const core = hedgeCore(THREE, f);
      core.position.copy(basin.position);
      group.add(core);
    }
    ctx.hedges = PARK_FOUNTAINS.flatMap((f) => (f.hedge ? hedgeRows(f) : [])); // yards.js plants them
    const { segments } = await ctx.load('roads'); // the map's path runs straight through the terrace wall: lead it down the stair beside the entrance
    const near = (s, k, x, z) => { const [a, b] = gotaLocal(s.p[k] / 10, -s.p[k + 1] / 10); return Math.hypot(a - x, b - z) < 1; };
    for (const s of segments) if (s.c === 'footway' && s.p.length > 3 && near(s, 0, 1.8, 27.2) && near(s, 2, 1.6, 16.4)) {
      const by = [[4.6, 19], [13.2, 19], [13.2, 16.4]].flatMap(([x, z]) => { const [a, b] = gotaWorld(x, z); return [Math.round(a * 10), Math.round(-b * 10)]; });
      s.p = [...s.p.slice(0, 2), ...by, ...s.p.slice(2)];
    }
    const level = ctx.heightAt(780.2, 1140.6) - GOTA.street - 0.15; // the stairs start from the street behind Poseidon
    let arcade = null;
    const museum = replace(840, 1180), hall = replace(765, 1190);
    replace(772.8, 1134); // a 12 x 3 m outline with a guessed height: a low stone podium, not a house in front of the museum
    const gota = site('Götaplatsen', GOTA.x, GOTA.z, GOTA.rot, museum ?? circle(GOTA.x, GOTA.z, 14), (p, drop) => buildGotaplatsen(p, drop, museum, hall, level), () => level);
    replace(744, 1143, { solid: false }); replace(787, 1103, { solid: false }); // entrance canopies: rebuilt as roofs on columns
    for (const [name, x, z, build] of [['Göteborgs konserthus', 703, 1165, buildConcertHall], ['Göteborgs stadsteater', 815, 1080, buildTheatre]]) {
      const outline = replace(x, z);
      if (outline) site(name, GOTA.x, GOTA.z, GOTA.rot, outline, (p, drop) => build(p, drop, gotaRing(outline)), () => Math.max(...[53, 63, 73].map((v) => ctx.heightAt(...gotaWorld((x < 760 ? 1 : -1) * 29, v)))) + 0.45);
    }
    buildWheel(1458, 1353, 0.6435);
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
      if (arcade) for (const [name, places] of terraceBronzes(arcade.axis, arcade.bay)) gota.add(statue(THREE, mat, figures[name], places, '#5f7364', UNLIT));
      gustaf.add(statue(THREE, mat, figures.gustaf, [{ k: 1.85, y: 3.97 }], C.bronzeDark));
      karl.add(statue(THREE, mat, figures.karl, [RIDER], '#82bda9'));
      karl.add(statue(THREE, mat, figures.mask, MASKS, '#82bda9'));
    } catch (e) { console.warn('[landmarks-city] no statues', e); }
    ctx.stats.landmarksCity = group.children.length;

    // ---------------------------------------------------------------- Skansen Kronan
    function buildSkansen(p, drop) {
      const ring = SKANSEN.map(([x, z]) => [x + 681, z - 1246]);
      const scaled = (k) => ring.map(([x, z]) => [x * k, z * k]);
      p.walls(scaled(1.05), -drop - 1, 0.9, C.rubbleDark, scaled(1.03));
      p.roof(scaled(1.03), 0.9, 1.0, C.graniteDark, 0.9);
      p.walls(scaled(1.0), 0.9, 10.5, C.rubble, scaled(0.95));
      p.walls(scaled(0.955), 6.3, 6.7, C.graniteDark); // string course
      p.walls(scaled(0.99), 10.5, 11.1, C.graniteDark);
      p.roof(scaled(1.02), 11.1, 18.5, C.slate, 0.12);
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = len > 10 ? 3 : 1;
        for (let k = 0; k < n; k++) {
          const t = (k + 1) / (n + 1), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
          const nx = (b[1] - a[1]) / len, nz = -(b[0] - a[0]) / len, s = nx * x + nz * z > 0 ? 1 : -1;
          const gate = i === 4 && k === 1; // the gate faces the path on the north-east side
          p.window(x * 0.965, z * 0.965, nx * s, nz * s, 7.7, 1.1, 1.3, true, (i + k) % 3 ? PORT : PANE, 0.35, C.graniteDark, 2);
          if (gate) { p.window(x, z, nx * s, nz * s, 0.95, 3, 3.6, true, C.wood, 0.2, C.graniteDark); p.terrace(x, z, nx * s, nz * s, 2.2, 2.7, 0.95, [1]);
            for (const u of [-2.25, 2.25]) bracket(p, 'Skansen Kronan', x, z, nx * s, nz * s, u, 4.02);
            // Two leaves of planks held by forged straps with bolts, and a ring to pull.
            const f = face(p, x, z, nx * s, nz * s);
            f.box(0, 2.6, 0.23, 0.05, 3.3, 0.03, C.dark);
            for (const e of [-1, 1]) {
              for (const y of [1.65, 2.75]) {
                f.box(e * 0.78, y, 0.23, 1.36, 0.13, 0.04, C.dark); f.box(e * 0.24, y, 0.23, 0.16, 0.24, 0.04, C.dark);
                for (const u of [0.24, 0.62, 1, 1.34]) f.box(e * u, y, 0.26, 0.06, 0.06, 0.04, C.graniteDark);
              }
              f.box(e * 0.25, 2.15, 0.24, 0.12, 0.2, 0.05, C.dark);
              f.add(new THREE.TorusGeometry(0.1, 0.02, 5, 12), C.dark, new THREE.Matrix4().makeTranslation(e * 0.25, 2.06, 0.29));
            }
          }
          else p.window(x * 0.985, z * 0.985, nx * s, nz * s, 3, 1.3, 1.5, true, PORT, 0.35, C.graniteDark, 2);
        }
      });
      // Lantern and the gilded crown that names the fort.
      p.cyl(1.5, 1.7, 1.6, 8, C.granite, 0, 18.3, 0);
      p.cyl(0.3, 1.9, 0.9, 8, C.slate, 0, 19.5, 0);
      p.cyl(1.25, 1.05, 0.55, 12, C.gold, 0, 20.5, 0);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        p.limb([c * 1.2, 20.7, s * 1.2], [c * 1.3, 21.7, s * 1.3], 0.13, 0.1, C.gold);
        p.limb([c * 1.3, 21.7, s * 1.3], [c * 0.15, 22.5, s * 0.15], 0.1, 0.1, C.gold);
      }
      p.ball(0.35, C.gold, 0, 22.8, 0);
      p.box(0.14, 0.9, 0.14, C.gold, 0, 23.5, 0); p.box(0.6, 0.14, 0.14, C.gold, 0, 23.6, 0);
    }

    // ---------------------------------------------------------------- Masthuggskyrkan (tower 60 m)
    function face(...a) { return faceOf(THREE, ...a); }
    /** Lantern on an iron bracket, `u` metres along the wall from (x, z), which faces (nx, nz). */
    function bracket(p, name, x, z, nx, nz, u, y) {
      const f = face(p, x, z, nx, nz);
      f.box(u, y + 0.53, 0.1, 0.07, 0.07, 1, C.dark); f.box(u, y + 0.4, 0.5, 0.05, 0.22, 0.05, C.dark); lantern(f, u, y, 0.5);
      lights.push([name, x + nx * 0.5 + nz * u, y, z + nz * 0.5 - nx * u, nx, nz]);
    }
    /** Lantern on a rod from the ceiling at height `top`, shining towards (nx, nz). */
    function hang(p, name, x, y, z, top, nx, nz) {
      lantern(face(p, x, z, nx, nz), 0, y, 0); p.box(0.035, top - y - 0.25, 0.035, C.dark, x, (top + y + 0.25) / 2, z);
      lights.push([name, x, y, z, nx, nz]);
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
      // The heavy square tower: battered brick, belfry openings, stepped copper cap.
      const cx = 0, cz = -16.6, sq = (h) => [[cx - h, cz - h], [cx + h, cz - h], [cx + h, cz + h], [cx - h, cz + h]];
      p.walls(sq(6.55), b, 3, C.rubbleDark); p.walls(sq(6.55), 3, 3.25, C.graniteDark, sq(6.3)); // sloping top sheds the rain
      p.walls(sq(6.3), 1.2, 41, C.brick, sq(5.6));
      p.walls(sq(5.85), 30.5, 31.1, C.brickDark);
      for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        face(p, cx + nx * 5.7, cz + nz * 5.7, nx, nz).teeth(11.4, 30.1, 0.4, 0.5, 0.17, C.brickDark);
        const f = face(p, cx + nx * 5.62, cz + nz * 5.62, nx, nz);
        f.teeth(11.3, 40.6, 0.45, 0.45, 0.3, C.brickDark); f.box(0, 32.2, 0.14, 8, 0.24, 0.5, C.granite);
      }
      p.walls(sq(5.95), 41, 42, C.brickDark);
      p.roof(sq(5.95), 42, 46.5, C.copper, 0.62);
      p.walls(sq(3.5), 45.5, 50, C.brick);
      p.roof(sq(3.9), 50, 57, C.copper, 0);
      for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        for (const o of [-2.9, 0, 2.9]) p.window(cx + nx * 5.75 + nz * o, cz + nz * 5.75 + nx * o, nx, nz, 32.4, 1.5, 6, true, C.dark, 0.12, C.brickDark);
        for (const y of [15, 23]) p.window(cx + nx * 6.05 + nz * 0, cz + nz * 6.05, nx, nz, y, 0.9, 2.6, true, C.dark, 0.12, C.brickDark);
        for (const o of [-1.4, 1.4]) p.window(cx + nx * 3.5 + nz * o, cz + nz * 3.5 + nx * o, nx, nz, 46.8, 1, 2.2, true, PANE, 0.06, C.brickDark, 3);
      }
      p.box(0.16, 3, 0.16, C.gold, cx, 58.3, cz); p.box(1.2, 0.16, 0.16, C.gold, cx, 58.6, cz);
      p.ball(0.35, C.gold, cx, 57, cz); p.box(0.8, 0.5, 0.1, C.gold, cx, 59.8, cz); // cross and weathercock
    }

    // ---------------------------------------------------------------- Göteborgs domkyrka
    function buildDomkyrka(p, drop) {
      const b = -drop;
      p.block(-6, 43, b, 0.9, -12.1, 12.7, C.rubble);
      p.gable(6.9, 43, -11.9, 12.5, 0.9, 13.5, 18, 'x', C.ochre, C.slate);
      p.block(16.1, 30.6, b, 0.9, -20.7, 20.7, C.rubble);
      p.gable(16.2, 30.5, -20.5, 20.5, 0.9, 13, 17.5, 'z', C.ochre, C.slate);
      p.apse(43, 0.3, 12.2, 9.6, b, 13.5, 17.6, C.ochre, C.slate, C.trim, PANE);
      // Cornices under the eaves, pilasters on the corners and between the windows.
      p.block(6.9, 43, 12.7, 13.35, -12.15, 12.75, C.trim);
      p.block(15.95, 30.75, 12.2, 12.85, -20.75, 20.75, C.trim);
      p.walls(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 7 - 0.5); return i > 7 ? [42.9, 0.3] : [43 + Math.cos(a) * 9.8, 0.3 + Math.sin(a) * 12.45]; }), 12.7, 13.35, C.trim);
      const pilaster = (x, z, top) => {
        p.box(1.1, top - 0.9, 1.1, C.trim, x, (top + 0.9) / 2, z);
        p.box(1.34, 0.5, 1.34, C.trim, x, 1.15, z); p.box(1.22, 0.16, 1.22, C.trim, x, 1.48, z);
        p.box(1.24, 0.14, 1.24, C.trim, x, top - 0.75, z); p.box(1.26, 0.14, 1.26, C.trim, x, top - 0.31, z); p.box(1.4, 0.24, 1.4, C.trim, x, top - 0.12, z);
      };
      // Dentils under the cornices, sills, and a rounded lip on the plinth.
      const west = face(p, -5.9, 0.3, -1, 0);
      west.teeth(23.2, 17.42, 0.28, 0.26, 0.24, C.trim); west.box(0, 17.1, 0.04, 23.4, 0.22, 0.24, C.trim); west.box(0, 18.42, 0.3, 25.6, 0.22, 0.6, C.trim);
      for (const s of [-1, 1]) {
        const side = face(p, 25, s < 0 ? -11.9 : 12.5, 0, s), arm = face(p, 23.35, s * 20.5, 0, s), body = face(p, 0.5, s < 0 ? -11.9 : 12.5, 0, s);
        side.teeth(35.8, 12.46, 0.24, 0.24, 0.2, C.trim); arm.teeth(13.8, 11.96, 0.24, 0.24, 0.2, C.trim);
        body.teeth(12.4, 17.42, 0.28, 0.26, 0.24, C.trim);
        arm.rake(-1, 7.15, 12.85, 17.35, 0.4, 0.34, C.trim); arm.rake(1, 7.15, 12.85, 17.35, 0.4, 0.34, C.trim);
        for (const x of [-4.15, 4.15]) arm.box(x, 3.72, 0.14, 2.5, 0.2, 0.5, C.trim);
        for (const x of [10.5, 34.5, 39]) face(p, x, s < 0 ? -11.9 : 12.5, 0, s).box(0, 3.72, 0.14, 2.7, 0.2, 0.5, C.trim);
        for (const x of [7.9, 31.25]) face(p, x, s < 0 ? -11.9 : 12.5, 0, s).pipe(0, 12.7, 0.9, 0.4);
        arm.doors(2.6, 2.9, 0.9, 0.1); arm.box(0, 3.88, 0.12, 2.6, 0.16, 0.2, C.trim);
      }
      for (const z of [-8.7, 8.7]) for (const y of [3.12, 12.12]) west.box(z, y, 0.14, 2.6, 0.2, 0.5, C.trim);
      for (const s of [-1, 1]) {
        for (const x of [16.6, 30.1]) pilaster(x, s * 20.1, 12.2);
        for (const x of [32.4, 36.75, 41.3]) pilaster(x, s < 0 ? -11.5 : 12.1, 12.7);
        for (const x of [-5.5, 6.5]) pilaster(x, s < 0 ? -11.5 : 12.1, 17.7);
      }
      p.block(-5.9, 6.9, 0.9, 17.7, -11.9, 12.5, C.ochre);
      p.block(-6.2, 7.2, 17.7, 18.5, -12.2, 12.8, C.trim);
      for (const x of [10.5, 34.5, 39]) for (const s of [-1, 1]) p.window(x, s < 0 ? -11.9 : 12.5, 0, s, 4, 1.9, 6.8, true, PANE, 0.06, C.trim, 4);
      for (const s of [-1, 1]) {
        for (const x of [19.2, 27.5]) p.window(x, s * 20.5, 0, s, 4, 1.7, 6, true, PANE, 0.06, C.trim, 4);
        p.window(23.35, s * 20.5, 0, s, 0.9, 2.6, 4.2, true, PANE, 0.06, C.trim, 4);
        p.steps(23.35, s * 20.6, 0, s, 4.4, 0.9);
        p.window(23.35, s * 20.5, 0, s, 7, 2, 4.5, true, PANE, 0.06, C.trim, 4);
      }
      // West portal: four sandstone columns under a pediment.
      for (const z of [-3.6, -1.7, 2.3, 4.2]) {
        p.box(1.24, 0.24, 1.24, C.trim, -7.4, 1.02, z);
        p.lathe([[0, 0], [0.6, 0], [0.64, 0.09], [0.58, 0.19], [0.51, 0.24], [0.56, 0.32], [0.5, 0.4]], 20, C.trim, -7.4, 1.14, z);
        p.cyl(0.485, 0.5, 2.5, 20, C.trim, -7.4, 2.75, z); p.cyl(0.41, 0.485, 4.7, 20, C.trim, -7.4, 6.35, z); // swelling below, slimmer above
        p.lathe([[0.41, 0], [0.47, 0.04], [0.47, 0.1], [0.42, 0.13], [0.42, 0.3], [0.5, 0.36], [0.58, 0.5], [0, 0.5]], 20, C.trim, -7.4, 8.55, z);
        p.box(1.24, 0.26, 1.24, C.trim, -7.4, 9.17, z);
      }
      p.block(-8.4, -5.9, b, 0.9, -5, 5.6, C.rubble);
      p.steps(-8.4, 0.3, -1, 0, 10.6, 0.9, 0.5);
      // Entablature in three steps, toothed cornice, and a pediment whose field lies back behind its mouldings.
      p.block(-8.0, -5.9, 9.3, 9.62, -4.5, 5.1, C.trim); p.block(-8.06, -5.9, 9.62, 10.05, -4.56, 5.16, C.trim);
      p.gable(-7.9, -5.9, -4.7, 5.3, 10.05, 10.4, 12.6, 'x', C.trim, C.slate);
      const front = face(p, -8.06, 0.3, -1, 0);
      front.teeth(9.6, 10.14, 0.18, 0.2, 0.14, C.trim); p.block(-8.4, -5.9, 10.23, 10.45, -4.9, 5.5, C.trim);
      for (const s of [-1, 1]) {
        front.rake(s, 5.15, 10.62, 12.72, 0.24, 0.4, C.trim); front.rake(s, 4.85, 10.42, 12.42, 0.14, 0.2, C.trim);
        face(p, -7, s < 0 ? -4.56 : 5.16, 0, s).teeth(1.9, 10.14, 0.18, 0.2, 0.14, C.trim);
      }
      p.window(-5.9, 0.3, -1, 0, 0.9, 2.8, 5.4, true, PANE, 0.06, C.trim, 4);
      hang(p, 'Göteborgs domkyrka', -7.1, 5.1, 0.3, 9.35, -1, 0);
      west.doors(2.8, 3.5, 0.9, 0.1); west.box(0, 4.5, 0.14, 2.8, 0.2, 0.2, C.trim);
      west.arch(3.3, 5.65, 0.9, 0.22, 0.36, C.trim); west.box(0, 6.6, 0.3, 0.44, 0.7, 0.36, C.trim); // outer moulding and keystone
      for (const z of [-8.4, 9]) { p.window(-5.9, z, -1, 0, 3.4, 1.8, 6, true, PANE, 0.06, C.trim, 4); p.window(-5.9, z, -1, 0, 12.4, 1.8, 2.6, false, PANE, 0.06, C.trim, 4); }
      // Tower: square yellow-brick shaft, clocks, copper dome, lantern, gilded cross.
      const cx = 0.5, cz = 0.3;
      p.block(-5.6, 6.6, 18.5, 29.2, -5.5, 6.1, C.ochre);
      for (const [x, z] of [[-5.6, -5.5], [6.6, -5.5], [-5.6, 6.1], [6.6, 6.1]]) p.box(1.3, 10.7, 1.3, C.trim, x, 23.85, z);
      p.block(-6.4, 7.4, 29.2, 30.2, -6.3, 6.9, C.trim);
      const dome = [[5.6, 0], [5.6, 1.6], [5.1, 3.6], [4.1, 5.4], [2.6, 6.8], [1.6, 7.3]];
      p.lathe(dome, 8, C.copper, cx, 30.2, cz);
      for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const hx = nx ? 6.1 : 0, hz = nz ? 5.8 : 0, x = cx + nx * hx, z = cz + nz * hz;
        p.window(x, z, nx, nz, 19.4, 2.2, 5, true, PANE, 0.06, C.trim, 4);
        p.disc(1.35, C.trim, x, 27.2, z, nx, nz, 0.12); p.disc(1.12, C.dark, x, 27.2, z, nx, nz, 0.17);
        const along = (o, y, w, h) => p.box(nx ? 0.05 : w, h, nx ? w : 0.05, C.gold, x + nx * 0.2 + nz * o, y, z + nz * 0.2 + nx * o);
        along(0, 27.6, 0.12, 0.95); along(0.3, 27.2, 0.7, 0.12);
      }
      for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; p.box(0.3, 2.8, 0.3, C.trim, cx + Math.cos(a) * 1.35, 38.8, cz + Math.sin(a) * 1.35); }
      p.cyl(0.95, 0.95, 2.8, 8, C.dark, cx, 38.8, cz);
      p.lathe([[1.8, 0], [1.7, 0.5], [1.1, 1.3], [0.2, 1.9]], 8, C.copper, cx, 40.2, cz);
      p.ball(0.4, C.gold, cx, 42.4, cz);
      p.box(0.18, 2.6, 0.18, C.gold, cx, 43.9, cz); p.box(0.18, 0.18, 1.4, C.gold, cx, 44.3, cz);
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

      const arc = (a, b, lift, wide, hex, n = 14) => p.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, a.clone().add(b).multiplyScalar(0.5).setY(Math.max(a.y, b.y) + lift), b), n, wide, 6), hex);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2, c = CREATURES[i];
        arc(polar(a, 1.05, water + 0.15), polar(a, 4.9, water), 2.6, 0.026, JETS[0]); // from the mound to the edge
        const s = Math.sin(c.yaw), o = Math.cos(c.yaw), [mx, my, mz] = c.mouth.map((v) => v * c.k); // from each creature towards the middle
        arc(new THREE.Vector3(c.x + mx * o + mz * s, c.y + my, c.z - mx * s + mz * o), polar(a + Math.PI / 6, 2.3, water), 0.75, 0.024, JETS[1]);
      }
      // Water runs over the edge of the bowl, and spouts from the fish on his arm.
      const { k, y } = POSEIDON;
      for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.16 * k * (1 + 0.1 * Math.sin(i * 5)); arc(new THREE.Vector3(0.6 * k + Math.cos(a) * q, 1.9 * k + y, 0.1 * k + Math.sin(a) * q), new THREE.Vector3(0.6 * k + Math.cos(a) * q * 1.12, water, 0.1 * k + Math.sin(a) * q * 1.12), 0, 0.016 + 0.006 * (i % 3), JETS[2], 1); }
      arc(new THREE.Vector3(-0.385 * k, 1.9 * k + y, 0.13 * k), new THREE.Vector3(-0.3 * k, water, 0.75 * k), 2.6, 0.03, JETS[2], 20);
    }

    // ---------------------------------------------------------------- Götaplatsen: stairs, art museum, Konsthallen
    function buildGotaplatsen(p, drop, museum, hall, level) {
      const { half } = GOTA, IRON = '#27332e';
      const BELL = new THREE.LatheGeometry([[0.2, 0], [0.2, 0.06], [0.15, 0.14], [0.12, 0.42], [0.125, 0.56], [0.09, 0.64], [0.04, 0.68], [0.055, 0.73], [0, 0.78]].map((v) => new THREE.Vector2(...v)), 14);
      const terrain = ctx.terrain?.heightAt ?? (() => 0), ground = (lx, lz) => terrain(...gotaWorld(lx, lz)) - level;
      const line = (q, q0, y0, q1, y1) => y0 + (y1 - y0) * Math.min(1, Math.max(0, (q - q0) / (q1 - q0)));
      /** Height of the stone at a point, steps taken as slopes; undefined beside it. The bike and the people go by this. */
      const stone = (lx, lz) => {
        const ax = Math.abs(lx);
        if (lz < -0.2 || lz > COURT.end) return undefined;
        if (lz <= EDGE) return ax <= half ? line(lz, STEPS.z0, 0, STEPS.z1, TERRACE) : undefined;
        if (lz <= STAIR.z1) return ax <= half ? line(ax, STAIR.foot, COURT.y, STAIR.top, TERRACE) : undefined;
        if (ax <= COURT.half) return lz < COURT.z1 ? line(lz, STAIR.z1, COURT.y, COURT.z1, COURT.y1) : line(lz, COURT.z1, COURT.y1, COURT.end, COURT.yEnd);
        const bed = BEDS[lx > 0 ? 0 : 1];
        return ax <= bed.x && lz <= BED ? bed.y : undefined;
      };

      const foot = GOTA.street - 1.5;
      p.block(-half, half, foot, 0, 0, STEPS.z0, PAVING);
      for (let i = 0; i < STEPS.n; i++) { const d = (STEPS.z1 - STEPS.z0) / STEPS.n; p.block(-half, half, foot, (TERRACE * i) / STEPS.n, STEPS.z0 + d * i, STEPS.z0 + d * (i + 1), i % 2 ? C.granite : C.step); }
      p.block(-half, half, foot, TERRACE, STEPS.z1, EDGE - 0.3, PAVING);
      p.block(-half, half, foot, TERRACE - 0.16, EDGE - 0.3, EDGE, C.rubble); p.block(-half, half, TERRACE - 0.16, TERRACE + 0.04, EDGE - 0.35, EDGE + 0.1, C.graniteDark);
      for (const s of [-1, 1]) {
        const X = (a, b, y0, y1, z0, z1, hex) => p.block(Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, z0, z1, hex);
        X(STAIR.top, half, foot, TERRACE, EDGE, STAIR.z1, PAVING);
        for (let i = 1; i < STAIR.n; i++) { const d = (STAIR.top - STAIR.foot) / STAIR.n; X(STAIR.top - d * i, STAIR.top - d * (i - 1), foot, TERRACE + ((COURT.y - TERRACE) * i) / STAIR.n, EDGE, STAIR.z1, i % 2 ? C.granite : C.step); }
      }
      p.block(-STAIR.foot - 0.4, STAIR.foot + 0.4, foot, COURT.y, EDGE, STAIR.z1, PAVING);
      { // the forecourt, and the ramps between its three short flights
        const h = COURT.half, slab = (x0, x1, z0, y0, z1, y1) => p.tris([[x0, y0, z0], [x0, y1, z1], [x1, y1, z1], [x0, y0, z0], [x1, y1, z1], [x1, y0, z0]].flat(), PAVING);
        slab(-h, h, STAIR.z1, COURT.y, COURT.z1, COURT.y1);
        const flights = [-5, 0, 5], w = 1.05, n = 4;
        let x = -h;
        for (const c of [...flights, null]) { slab(x, c === null ? h : c - w, COURT.z1, COURT.y1, COURT.end, COURT.yEnd); x = c + w; }
        for (const c of flights) {
          for (let i = 0; i < n; i++) p.block(c - w, c + w, foot, COURT.y1 + ((COURT.yEnd - COURT.y1) * i) / n, COURT.z1 + ((COURT.end - COURT.z1) * i) / n, COURT.z1 + ((COURT.end - COURT.z1) * (i + 1)) / n, i % 2 ? C.step : C.granite);
          for (const e of [0.35, 0.95]) p.cyl(0.025, 0.025, 0.95, 8, C.dark, c, COURT.y1 + 0.35 - (e - 0.35) * 0.45, COURT.z1 + e * 2.4);
          p.tris(tilted(c, COURT.y1 + 0.84, COURT.z1 + 0.6, COURT.y1 + 0.55, COURT.z1 + 2.5), C.dark);
        }
      }
      // The side flight down to the footway, as far as the ground there.
      let run = 0;
      const mid = (SIDE.z0 + SIDE.z1) / 2, sideY = (q) => TERRACE - Math.max(0, q - 1) * SIDE.slope; // a metre of landing first
      while (run < 14 && sideY(run) > ground(-half - run, mid)) run += 0.32;
      for (let q = 0, i = 0; q < run; q += i ? 0.32 : 1, i++) p.block(-half - q - (i ? 0.32 : 1), -half - q, foot, sideY(q + (i ? 0.32 : 0)) + (i ? 0.155 : 0), SIDE.z0, SIDE.z1, i % 2 ? C.granite : C.step);

      // Parapets: they follow the flights, or the ground where that is higher.
      const wall = (points, low) => {
        for (let i = 1; i < points.length; i++) {
          const [ax, az, ay] = points[i - 1], [bx, bz, by] = points[i], l = Math.hypot(bx - ax, bz - az), ox = (-(bz - az) / l) * 0.25, oz = ((bx - ax) / l) * 0.25;
          const quad = (a, b, c, d, hex) => p.tris([...a, ...b, ...c, ...a, ...c, ...d], hex);
          for (const [y0, y1, w, hex] of [[low - ay, 0, 1, C.rubble], [0, 0.16, 1.35, C.graniteDark]]) {
            const y0b = y0 ? low - by : 0, P = (e, s, h) => (e ? [bx + ox * s * w, by + h, bz + oz * s * w] : [ax + ox * s * w, ay + h, az + oz * s * w]);
            quad(P(0, 1, y0), P(1, 1, y0b), P(1, 1, y1), P(0, 1, y1), hex); quad(P(1, -1, y0b), P(0, -1, y0), P(0, -1, y1), P(1, -1, y1), hex);
            quad(P(0, 1, y1), P(1, 1, y1), P(1, -1, y1), P(0, -1, y1), hex);
            quad(P(0, -1, y0), P(0, 1, y0), P(0, 1, y1), P(0, -1, y1), hex); quad(P(1, 1, y0b), P(1, -1, y0b), P(1, -1, y1), P(1, 1, y1), hex);
          }
          ctx.addCollider(Float64Array.from([[ax + ox, az + oz], [bx + ox, bz + oz], [bx - ox, bz - oz], [ax - ox, az - oz]].flatMap(([u, v]) => gotaWorld(u, v))), 'landmark');
        }
      };
      // Beside the steps and the terrace: 0.85 m above them, or just above the ground where that is higher.
      const beside = (s, z0, z1) => [z0, ...[STEPS.z0, STEPS.z1, 13].filter((v) => v > z0 && v < z1), z1].map((v) => [s * (half + 0.25), v, Math.max(line(v, STEPS.z0, 0, STEPS.z1, TERRACE), ground(s * (half + 0.6), v) + 0.1) + 0.85]);
      wall(beside(1, 6.4, STAIR.z1 + 0.25), foot);
      wall(beside(-1, 6.4, SIDE.z0 - 0.25), foot); wall([[-half - 0.25, SIDE.z1 + 0.25, TERRACE + 0.85], [-half - 0.25, STAIR.z1 + 0.25, TERRACE + 0.85]], foot);
      for (const v of [SIDE.z0 - 0.25, SIDE.z1 + 0.25]) wall([[-half - 0.5, v, TERRACE + 0.85], [-half - 1, v, TERRACE + 0.85], [-half - run, v, sideY(run) + 0.85]], foot);
      for (const s of [-1, 1]) { // down the stairs along the wall, to a pedestal with a bowl of greenery
        const z = STAIR.z1 + 0.25, x = STAIR.foot - 0.3, up = 0.55;
        wall([[s * (half + 0.4), z, TERRACE + up], [s * STAIR.top, z, TERRACE + up], [s * (STAIR.foot + 0.3), z, COURT.y + up + 0.12]], foot);
        chain([[s * half, z, TERRACE + up + 0.16], [s * STAIR.top, z, TERRACE + up + 0.16], [s * (STAIR.foot + 0.5), z, COURT.y + up + 0.36]], 1.9);
        p.block(s * x - 0.8, s * x + 0.8, foot, COURT.y + 0.6, z - 0.6, z + 0.6, C.rubble); p.block(s * x - 0.95, s * x + 0.95, COURT.y + 0.6, COURT.y + 0.76, z - 0.75, z + 0.75, C.graniteDark);
        p.cyl(0.62, 0.36, 0.5, 20, C.dark, s * x, COURT.y + 1.01, z); p.add(new THREE.SphereGeometry(0.56, 14, 6, 0, 7, 0, Math.PI / 2), '#4c5f38', new THREE.Matrix4().makeScale(1, 0.55, 1).setPosition(s * x, COURT.y + 1.24, z));
        fence([[s * x - 0.9, z - 0.7], [s * x + 0.9, z - 0.7], [s * x + 0.9, z + 0.7], [s * x - 0.9, z + 0.7]]);
      }
      chain([[-STAIR.top + 0.2, EDGE - 0.14, TERRACE + 0.04], [STAIR.top - 0.2, EDGE - 0.14, TERRACE + 0.04]], 2.45);
      for (const { s, x, y } of BEDS) { // the low terraces: paved, walled, with bollards along the front and the forecourt
        const a = COURT.half, X = (u, v, y0, y1, z0, z1, hex) => p.block(Math.min(s * u, s * v), Math.max(s * u, s * v), y0, y1, z0, z1, hex), z0 = STAIR.z1 + 0.5;
        X(a + 0.4, x - 0.4, foot, y, z0, BED - 0.4, PAVING);
        for (const [u, v, b, c] of [[a, a + 0.4, z0, BED], [x - 0.4, x, z0, BED], [a + 0.4, x - 0.4, BED - 0.4, BED]]) { X(u, v, foot, y - 0.02, b, c, C.rubble); X(u - 0.04, v + 0.04, y - 0.02, y + 0.12, b, c + 0.05, C.graniteDark); }
        chain([[s * (a + 0.2), z0 + 2.2, y + 0.12], [s * (a + 0.2), BED - 0.2, y + 0.12], [s * (x - 0.2), BED - 0.2, y + 0.12]], 2.3);
        for (const z of [24.5, 30]) { // benches facing the forecourt
          for (const o of [-0.7, 0.7]) p.box(0.42, 0.4, 0.1, C.dark, s * (x - 3), y + 0.2, z + o);
          for (const o of [-0.16, 0, 0.16]) p.box(0.13, 0.05, 1.9, C.wood, s * (x - 3) + o, y + 0.43, z);
          fence([[s * (x - 3) - 0.22, z - 0.95], [s * (x - 3) + 0.22, z - 0.95], [s * (x - 3) + 0.22, z + 0.95], [s * (x - 3) - 0.22, z + 0.95]]);
        }
      }

      // The lower entrance: glass doors under the name, between lattice screens.
      const sill = COURT.y, tall = 2.05;
      p.box(9.6, tall + 0.1, 0.08, C.dark, 0, sill + tall / 2 + 0.05, EDGE + 0.02);
      for (const c of [-3, -1, 0, 1, 3].map((v) => (Math.abs(v) === 1 ? v * 0.75 : v))) if (c) p.window(c, EDGE + 0.06, 0, 1, sill, Math.abs(c) < 1 ? 1.42 : 1.5, tall, false, PANE, 0.03);
      for (const c of [-3, -0.75, 0.75, 3]) for (const e of Math.abs(c) < 1 ? [-0.72, 0.72] : [-0.76, 0, 0.76]) p.box(0.06, tall, 0.06, BRASS, c + e, sill + tall / 2, EDGE + 0.11);
      for (const c of [-4.35, -1.85, 1.85, 4.35]) p.window(c, EDGE + 0.06, 0, 1, sill, 0.62, tall, false, PANE, 0.03);
      for (const c of [-4.35, -1.85, 1.85, 4.35]) for (let i = 0; i < 6; i++) for (const e of [-1, 1]) {
        p.add(new THREE.BoxGeometry(0.05, 0.74, 0.04), C.dark, new THREE.Matrix4().makeRotationZ(e * 0.98).setPosition(c, sill + 0.18 + i * 0.34, EDGE + 0.16 + 0.03 * e));
      }
      letters(p, 'GÖTEBORGS KONSTMUSEUM', TERRACE - 0.23, 0.2, EDGE + 0.02, C.gold, 1.5);
      for (const c of [-3, 0, 3]) lights.push(['Götaplatsen', c, sill + tall + 0.05, EDGE + 0.3, 0, 1]);
      for (const c of [-11.5, -5.75, 0, 5.75, 11.5]) { p.cyl(0.035, 0.065, 9.5, 10, C.white, c, TERRACE + 4.75, 12.6); p.cyl(0.11, 0.11, 0.08, 10, C.gold, c, TERRACE + 9.54, 12.6); p.cyl(0.2, 0.24, 0.16, 10, C.graniteDark, c, TERRACE + 0.08, 12.6); fence([[c - 0.1, 12.5], [c + 0.1, 12.5], [c + 0.1, 12.7], [c - 0.1, 12.7]]); }
      const podium = [[769.2, 1139.2], [767.3, 1137.1], [776.4, 1128.9], [778.3, 1130.9]].map((v) => gotaLocal(...v)), py = ground(...podium[0]);
      p.prism(podium, py - 1.5, py + 1.1, C.rubble, C.graniteDark);

      function fence(ring) { ctx.addCollider(Float64Array.from(ring.flatMap(([u, v]) => gotaWorld(u, v))), 'landmark'); }
      /** A thin bar from one height to another along z. */
      function tilted(x, y0, z0, y1, z1) {
        const t = 0.025, v = [[x - t, y0, z0], [x + t, y0, z0], [x + t, y1, z1], [x - t, y1, z1]], w = v.map(([a, b, c]) => [a, b + 2 * t, c]), out = [];
        for (const [a, b, c, d] of [[w[0], w[3], w[2], w[1]], [v[0], v[1], v[2], v[3]], [v[0], v[3], w[3], w[0]], [v[1], w[1], w[2], v[2]]]) out.push(...a, ...b, ...c, ...a, ...c, ...d);
        return out;
      }
      /** Bell-shaped cast-iron bollards about `gap` metres apart along a line, with a chain hanging between them. */
      function chain(points, gap) {
        let last = null;
        for (let i = 1; i < points.length; i++) {
          const a = points[i - 1], b = points[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / gap));
          for (let k = i > 1 ? 1 : 0; k <= n; k++) {
            const [x, z, y] = a.map((v, j) => v + ((b[j] - v) * k) / n);
            p.add(BELL, IRON, new THREE.Matrix4().makeTranslation(x, y, z)); p.cyl(0.128, 0.128, 0.05, 12, '#35558a', x, y + 0.5, z);
            if (last) for (let m = 0; m < 5; m++) { // the chain, as five straight pieces
              const at = (t) => new THREE.Vector3(last[0] + (x - last[0]) * t, last[2] + (y - last[2]) * t + 0.44 - 0.62 * t * (1 - t), last[1] + (z - last[1]) * t), u = at(m / 5), v = at((m + 1) / 5), d = v.clone().sub(u);
              p.add(new THREE.CylinderGeometry(0.022, 0.022, d.length(), 5), IRON, new THREE.Matrix4().compose(u.add(v).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
            }
            last = [x, z, y];
          }
          const ox = (-(b[1] - a[1]) / l) * 0.1, oz = ((b[0] - a[0]) / l) * 0.1;
          fence([[a[0] + ox, a[1] + oz], [b[0] + ox, b[1] + oz], [b[0] - ox, b[1] - oz], [a[0] - ox, a[1] - oz]]);
        }
      }

      // Yellow-brick halls on the true outlines, nearly without windows: the galleries are lit from the roof.
      if (hall) p.hall(gotaRing(hall), -drop, 9);
      if (!museum) return;
      // The tall block has a flat front with seven niches, 45 m wide; the wings on either side of it are low.
      const ring = gotaRing(museum), TOP = 13.3, LOW = 5.4, side = 22.5, deep = 2.4;
      const xs = ring.filter(([a, b]) => Math.abs(b) < 0.8 && Math.abs(a) < 16).map((v) => v[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), bay = (x1 - x0) / 7, axis = (x0 + x1) / 2;
      const block = oblong(axis - side, axis + side, -38, -deep), roofs = [[axis - 18, axis - 2, -32, -16], [axis + 2, axis + 18, -32, -16]], back = [-44, -14, -66, -50]; // glass roofs over the galleries
      const bare = () => true;
      p.hall(ring.map(([a, b]) => (Math.abs(b) < 0.8 && Math.abs(a) < 16 ? [a, b - deep - 1] : [a, b])), -drop, LOW, bare, [[axis - side - 1, axis + side + 1, -39, 1], back], DIM);
      p.hall(block, LOW - 1, TOP, bare, roofs, DIM);
      const front = new THREE.Shape(oblong(axis - side, axis + side, -drop, 11.6).map((v) => new THREE.Vector2(...v)));
      const arch = (Path, c, w, h, y = 0.05) => { const s = new Path(); s.moveTo(c - w, y); s.lineTo(c - w, h - w); s.absarc(c, h - w, w, Math.PI, 0, true); s.lineTo(c + w, y); s.closePath(); return s; };
      for (let i = 0; i < 7; i++) {
        const c = x0 + bay * (i + 0.5), w = 1.15, h = 8.3;
        front.holes.push(arch(THREE.Path, c, w, h));
        const lining = arch(THREE.Shape, c, w + 0.01, h + 0.01); lining.holes.push(arch(THREE.Path, c, w - 0.03, h - 0.03, 0.06));
        p.add(new THREE.ExtrudeGeometry(lining, { depth: deep - 0.06, bevelEnabled: false, curveSegments: 10 }), NICHE, new THREE.Matrix4().makeTranslation(0, 0, -deep + 0.02));
        // A small barred window in a stepped brick frame, and under it a garland, dark against the light.
        p.block(c - 0.78, c + 0.78, 5.85, 7.35, -deep, -deep + 0.07, NICHE); p.window(c, -deep + 0.05, 0, 1, 6.06, 1.08, 1.08, false, PANE, 0.06, GARLAND, 0);
        for (let k = 1; k < 5; k++) { p.box(0.035, 1.08, 0.03, C.dark, c - 0.54 + k * 0.216, 6.6, -deep + 0.13); p.box(1.08, 0.035, 0.03, C.dark, c, 6.06 + k * 0.216, -deep + 0.13); }
        p.add(new THREE.TorusGeometry(0.6, 0.1, 6, 14, Math.PI), GARLAND, new THREE.Matrix4().makeRotationZ(Math.PI).scale(new THREE.Vector3(1, 0.55, 1)).setPosition(c, 5.62, -deep + 0.1));
        for (const s of [-1, 1]) { p.box(0.17, 0.5, 0.14, GARLAND, c + s * 0.68, 5.42, -deep + 0.1); p.add(new THREE.SphereGeometry(0.13, 8, 6), GARLAND, new THREE.Matrix4().makeTranslation(c + s * 0.66, 5.66, -deep + 0.12)); }
        if (i === 3) face(p, c, -deep, 0, 1).doors(1.8, 3, 0.05, 0.1);
      }
      p.add(new THREE.ExtrudeGeometry(front, { depth: deep, bevelEnabled: false, curveSegments: 10 }), DIM, new THREE.Matrix4().makeTranslation(0, 0, -deep));
      p.block(x0, x1, 0.05, 9, -deep - 0.2, -deep + 0.02, NICHE);
      buildSquareDetails(THREE, p, { ground, fence, axis, bay, foot, fine: ctx.quality === 'cinematic' });
      arcade = { axis, bay };
      p.block(axis - side, axis + side, 11.6, 12.9, -deep, -0.25, GLOW); // frieze under the coping, lit from the ledge below it
      p.block(axis - side - 0.35, axis + side + 0.35, 11.45, 11.65, -deep, 0.35, C.granite); p.block(axis - side - 0.4, axis + side + 0.4, 12.9, TOP + 0.42, -deep, 0.3, C.granite);
      p.block(axis - side - 0.12, axis + side + 0.12, -drop, 0.5, -1, 0.12, C.graniteDark);
      for (let i = 0; i < 7; i++) p.block(x0 + bay * (i + 0.5) - 1.13, x0 + bay * (i + 0.5) + 1.13, 0, 0.07, -deep, 0.3, C.step); // sills through the plinth
      [[-19.6, '#23313d', '#c9b48a', '#7f9aa0'], [-16.4, '#6d1f22', '#d9a07a', '#2b2326'], [18.4, '#1f1f24', '#8f97a0', '#d8d3c6']].forEach(([x, a, b, c], i) => { // exhibition banners, all invented
        p.box(2.7, 4.3, 0.08, a, axis + x, 8.6, 0.1); p.add(new THREE.CircleGeometry(0.75 - 0.1 * i, 20), b, new THREE.Matrix4().makeTranslation(axis + x + 0.2 * i - 0.2, 8.7 + 0.2 * i, 0.15)); p.box(1.6, 0.5, 0.02, c, axis + x - 0.2, 7.1 + 0.15 * i, 0.15);
      });
      for (const [a, b, c, d] of roofs) { p.block(a, b, TOP, TOP + 1, c, d, C.roofing); p.gable(a, b, c, d, TOP + 1, TOP + 1.3, TOP + 3, 'x', C.trim, CAB); }
      { const [a, b, c, d] = back; p.block(a, b, LOW, LOW + 1, c, d, C.roofing); p.gable(a, b, c, d, LOW + 1, LOW + 1.3, LOW + 3, 'x', C.trim, CAB); }

      // Bikes and people use the stairs too. Streets and lawns are already laid on the hill by then, and stay under the stone.
      ctx.onUpdate(function raise() {
        if (raise.done) return;
        raise.done = true;
        // The terraces' trees, planted by trees.js with all the others: this runs before its own wait for the same file is over.
        ctx.load('trees').then(({ trees }) => { for (const [x, z] of TREES) { const [u, v] = gotaWorld(x, z); trees.broad.push(Math.round(u * 10), Math.round(-v * 10)); } }).catch(() => {});
        ctx.setHeightFn((wx, wz) => {
          const h = terrain(wx, wz), [lx, lz] = gotaLocal(wx, wz);
          const round = Math.hypot(wx - poseidon.position.x, wz - poseidon.position.z) - FOUNTAIN.edge;
          if (round < FOUNTAIN.steps * FOUNTAIN.tread) return Math.max(h, poseidon.position.y + FOUNTAIN.top - Math.max(0, round) * (FOUNTAIN.rise / FOUNTAIN.tread));
          const s = stone(lx, lz);
          if (s !== undefined) return Math.max(h, level + s);
          return lx > -half - run && lx < 0 && lz > SIDE.z0 && lz < SIDE.z1 ? Math.max(h, level + sideY(-half - lx)) : h;
        });
      });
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
    function buildTheatre(p, drop, ring) {
      const front = -31.35, inner = ring.map(([x, z]) => (x > -33.3 ? [-33.3, z] : [x, z])), z0 = 49.5, z1 = 88.45;
      p.hall(inner, -drop, 15, (x, z) => x > -48 || z > 87, [[-94, -52, 54, 84]]);
      p.block(-88, -52, 15, 18, 54, 84, C.yellow); p.flatRoof(oblong(-88.3, -51.7, 53.7, 84.3), 17.7, 18.45); // the house
      p.block(-94, -76, 15, 26, 55, 84, C.yellow); p.flatRoof(oblong(-94.3, -75.7, 54.7, 84.3), 25.7, 26.45); // fly tower over the stage
      gallery(p, 1, front, 1.95, z0, z1, drop, { z0: 53.4, z1: 84.6, foot: 5.1, head: 9.7, top: 14.9, bays: 7, stone: GREY, upper: C.yellow, transoms: [7.1, 8.5],
        pier: (_, X, z, a, b) => p.block(Math.min(X(0.05), X(-0.75)), Math.max(X(0.05), X(-0.75)), a, b, z - 0.45, z + 0.45, GREY),
        column: (_, X, z, a, b) => { for (const e of [-0.95, 0.95]) { p.cyl(0.21, 0.24, b - a - 0.3, 14, GREY, X(-1.15), (a + b - 0.3) / 2, z + e); p.box(0.5, 0.16, 0.62, C.trim, X(-1.15), b - 0.22, z + e); p.cyl(0.28, 0.22, 0.16, 12, C.trim, X(-1.15), b - 0.36, z + e); } } });
      p.block(front - 0.02, front + 0.07, 9.7, 10.15, 52.7, 85.3, GREY); for (const z of [52.95, 85.05]) p.block(front - 0.3, front + 0.05, 5.1, 9.7, z - 0.45, z + 0.45, GREY);
      p.flatRoof(oblong(-33.4, front + 0.3, z0 - 0.3, z1 + 0.3), 14.9, 15.45); p.block(-33.4, front + 0.42, 15.3, 15.47, z0 - 0.42, z1 + 0.42, PATINA);
      for (const z of [57.8, 64.6, 73.4, 80.2]) { p.disc(0.62, GREY, front, 12, z, 1, 0, 0.05); p.disc(0.47, PANE, front, 12, z, 1, 0, 0.07); }
      p.steps(front, 69, 1, 0, 39, 0, 3.4);
      canopy(p, 'Göteborgs stadsteater', 1, front, 52.3, 76.6, 3.6, 3, 0.55, C.white);
      letters(face(p, front + 3.62, 64.5, 1, 0), 'STADSTEATERN', 3.28, 0.34, 0, '#a8322b', 1.35, 0.03);
      brassDoors(p, 1, front, [55, 59, 63, 67, 71, 75], 2.3);
      for (let i = 0; i < 4; i++) p.window(-35 - i * 3.6, 88.5, 0, 1, 5.6, 1.9, 5.6, false, PANE, 0.06, C.trim, 4);
      for (let i = 0; i < 4; i++) p.window(-35 - i * 3.6, 49.5, 0, -1, 5.6, 1.9, 5.6, false, PANE, 0.06, C.trim, 4);
      for (let i = 0; i < 6; i++) for (const y of [2, 6, 10]) p.window(-52 - i * 3.4, 87.5, 0, 1, y, 1.4, 1.9, false, PANE, 0.06, C.granite, 1);
    }

    // ---------------------------------------------------------------- Gustaf II Adolf
    function buildGustaf(p, drop) {
      p.cyl(2.2, 2.3, 0.35 + drop, 8, C.granite, 0, (0.35 - drop) / 2, 0);
      p.cyl(1.75, 1.85, 0.4, 8, C.granite, 0, 0.55, 0);
      p.cyl(1.15, 1.3, 2.9, 8, C.graniteDark, 0, 2.2, 0);
      p.cyl(1.4, 1.15, 0.35, 8, C.granite, 0, 3.8, 0);
      p.box(1.0, 0.9, 0.06, paint('#38423c', 'bronze'), 0, 2.3, 1.17);
      [['GUSTAF II', 2.58, 0.1], ['ADOLF', 2.42, 0.1], ['GRUNDADE', 2.26, 0.08], ['GÖTEBORG', 2.13, 0.08], ['1621', 1.98, 0.09]].forEach(([line, y, h]) => letters(p, line, y, h, 1.205));
    }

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
    places.forEach(({ k, x = 0, y, z = 0, yaw = 0 }, m) => { // baked in: the shader's floodlight and patterns use local metres
      const copy = new THREE.BufferGeometry(), at = m * count * 3;
      copy.setAttribute('position', g.attributes.position.clone()); copy.setAttribute('normal', n.clone());
      copy.applyMatrix4(move.makeRotationY(yaw).setPosition(x, y, z).multiply(one.makeScale(k, k, k)));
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
