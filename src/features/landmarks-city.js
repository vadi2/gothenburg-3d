// Landmarks B: hand-built low-poly models on the hills and squares — Skansen Kronan,
// Masthuggskyrkan, Göteborgs domkyrka, Götaplatsen (Poseidon, the stairs and the four halls around it),
// the Gustaf II Adolf statue and a generic Ferris wheel.
// Footprints are measured from Overture (see public/credits.html). Each site is modelled in a local frame
// (metres, y = 0 at mean ground level, +x/+z rotated by `rot`) and merged into a single vertex-coloured mesh.
import { C, createSites } from '../core/landmark-kit.js';

// Overture outlines, world metres [x, z].
const SKANSEN = [[-695.5, 1251.3], [-681.9, 1261.3], [-674.8, 1259.7], [-666.5, 1246.3], [-667, 1240.1], [-680.8, 1230.6], [-687.5, 1232.2], [-696.3, 1246.6]];
// Götaplatsen in its own frame: the origin is the middle of the museum's arcade, +z runs down the axis to Poseidon and
// Avenyn, +x is west. STAIR lists [z, height] down that axis: three flights with landings, `half` wide on either side.
const GOTA = { x: 805.49, z: 1173.34, rot: Math.atan2(-0.6114, -0.7913), half: 14.2 };
const STAIR = [[0, 0], [16.6, 0], [21, -1.86], [27, -1.86], [31.4, -3.72], [36.2, -3.72], [41.4, -5.9]];
const SIDE = { z0: 14.6, z1: 17.6, slope: 0.155 / 0.32 }; // flight down to the footway on the east side
const WHEEL = { r: 27, hub: 31, cabins: 28, spin: 0.035 };

export default {
  name: 'landmarks-city',
  order: 9, // after terrain, before buildings: the extruded footprints we replace are taken out of the layer first
  async init(ctx) {
    const { THREE } = ctx;
    const { kit, mat, group, replace, site, circle, solid } = await createSites(ctx, 'landmarks-city');

    const gCos = Math.cos(GOTA.rot), gSin = Math.sin(GOTA.rot);
    const gotaWorld = (lx, lz) => [GOTA.x + lx * gCos + lz * gSin, GOTA.z - lx * gSin + lz * gCos];
    const gotaLocal = (wx, wz) => [(wx - GOTA.x) * gCos - (wz - GOTA.z) * gSin, (wx - GOTA.x) * gSin + (wz - GOTA.z) * gCos];
    const gotaRing = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => gotaLocal(flat[2 * i], flat[2 * i + 1]));

    const skansen = SKANSEN.flat();
    site('Skansen Kronan', -681, 1246, 0, replace(-681, 1246) ?? skansen, buildSkansen);
    site('Masthuggskyrkan', -1736, 1130, -0.0745, replace(-1736, 1130) ?? circle(-1736, 1130, 15), buildMasthugg, (mean) => mean - 0.5);
    site('Göteborgs domkyrka', -111.7, 299.1, 0.1155, replace(-90, 297) ?? circle(-90, 297, 15), buildDomkyrka, (mean) => mean - 1);
    site('Poseidon', 760.8, 1115.5, Math.atan2(-0.61, -0.79), solid(760.8, 1115.5, 5.1, 16), buildPoseidon); // looks down Avenyn
    site('Gustaf II Adolf', 0.95, 9.2, 0.314, solid(0.95, 9.2, 2.3, 8), buildGustaf); // centred between its four lamps, facing the canal
    const level = ctx.heightAt(780.2, 1140.6) - STAIR.at(-1)[1] - 0.15; // the stairs start from the street behind Poseidon
    const museum = replace(840, 1180), hall = replace(765, 1190);
    replace(772.8, 1134); // a 12 x 3 m outline with a guessed height: a low stone podium, not a house in front of the museum
    site('Götaplatsen', GOTA.x, GOTA.z, GOTA.rot, museum ?? circle(GOTA.x, GOTA.z, 14), (p, drop) => buildGotaplatsen(p, drop, museum, hall, level), () => level);
    replace(744, 1143, { solid: false }); replace(787, 1103, { solid: false }); // entrance canopies: rebuilt as roofs on columns
    for (const [name, x, z, build] of [['Göteborgs konserthus', 703, 1165, buildConcertHall], ['Göteborgs stadsteater', 815, 1080, buildTheatre]]) {
      const outline = replace(x, z);
      if (outline) site(name, GOTA.x, GOTA.z, GOTA.rot, outline, (p, drop) => build(p, drop, gotaRing(outline)), () => Math.max(...[53, 63, 73].map((v) => ctx.heightAt(...gotaWorld((x < 760 ? 1 : -1) * 29, v)))) + 0.45);
    }
    buildWheel(1458, 1353, 0.6435);
    ctx.stats.landmarksCity = group.children.length;

    // ---------------------------------------------------------------- Skansen Kronan
    function buildSkansen(p, drop) {
      const ring = SKANSEN.map(([x, z]) => [x + 681, z - 1246]);
      const scaled = (k) => ring.map(([x, z]) => [x * k, z * k]);
      p.walls(scaled(1.05), -drop - 1, 0.9, C.graniteDark, scaled(1.03));
      p.roof(scaled(1.03), 0.9, 1.0, C.graniteDark, 0.9);
      p.walls(scaled(1.0), 0.9, 10.5, C.granite, scaled(0.95));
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
          p.window(x * 0.965, z * 0.965, nx * s, nz * s, 7.7, 1.1, 1.3, true, C.dark, 0.35, C.graniteDark);
          if (gate) { p.window(x, z, nx * s, nz * s, 0.95, 3, 3.6, true, C.wood, 0.2, C.graniteDark); p.terrace(x, z, nx * s, nz * s, 2.2, 2.7, 0.95, [1]); }
          else p.window(x * 0.985, z * 0.985, nx * s, nz * s, 3, 1.3, 1.5, true, C.dark, 0.35, C.graniteDark);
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
    function buildMasthugg(p, drop) {
      const b = -drop;
      const nave = (x0, x1, z0, z1, eave, ridge, along) => {
        p.block(x0, x1, b, 0.8, z0 - 0.15, z1 + 0.15, C.graniteDark);
        p.gable(x0, x1, z0, z1, 0.8, eave, ridge, along, C.brick, C.tile);
      };
      nave(-32.9, 11.6, -8.2, 10.9, 9.5, 20, 'x');            // nave
      nave(-7, 6.6, 10.9, 19.2, 8.5, 15.5, 'z');              // south transept
      nave(-8.1, 13.6, -35.4, -23, 6, 11.5, 'x');             // low parish wing to the north
      p.apse(11.6, 1.2, 7.6, 4.6, b, 9, 14, C.brick, C.tile, C.brickDark); // choir
      for (let x = -28; x <= -10; x += 4.5) for (const s of [-1, 1]) {
        p.window(x, s < 0 ? -8.2 : 10.9, 0, s, 3, 1.3, 4.8, true, C.glass, 0.06, C.brickDark, 3);
        p.block(x + 1.9, x + 2.6, b, 7.5, s < 0 ? -9.1 : 10.9, s < 0 ? -8.2 : 11.8, C.brickDark); // buttress
      }
      p.window(-32.9, 1.35, -1, 0, 0.8, 2.6, 4, true, C.wood, 0.06, C.brickDark);
      p.terrace(-32.9, 1.35, -1, 0, 2.1, 2.6, 0.8, [-1]); // a footway passes on the south side
      p.window(-32.9, 1.35, -1, 0, 8, 2.2, 5.5, true, C.glass, 0.06, C.brickDark, 3);
      for (const x of [-3.2, 2.8]) p.window(x, 19.2, 0, 1, 2.5, 1.3, 5, true, C.glass, 0.06, C.brickDark, 3);
      for (let x = -4; x <= 10; x += 3.5) p.window(x, -35.4, 0, -1, 2.2, 1.4, 2, false, C.glass, 0.06, C.brickDark, 3);
      // The heavy square tower: battered brick, belfry openings, stepped copper cap.
      const cx = 0, cz = -16.6, sq = (h) => [[cx - h, cz - h], [cx + h, cz - h], [cx + h, cz + h], [cx - h, cz + h]];
      p.walls(sq(6.5), b, 1.2, C.graniteDark);
      p.walls(sq(6.3), 1.2, 41, C.brick, sq(5.6));
      p.walls(sq(5.85), 30.5, 31.1, C.brickDark);
      p.walls(sq(5.95), 41, 42, C.brickDark);
      p.roof(sq(5.95), 42, 46.5, C.copper, 0.62);
      p.walls(sq(3.5), 45.5, 50, C.brick);
      p.roof(sq(3.9), 50, 57, C.copper, 0);
      for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        for (const o of [-2.9, 0, 2.9]) p.window(cx + nx * 5.75 + nz * o, cz + nz * 5.75 + nx * o, nx, nz, 32.4, 1.5, 6, true, C.dark, 0.12, C.brickDark);
        for (const y of [15, 23]) p.window(cx + nx * 6.05 + nz * 0, cz + nz * 6.05, nx, nz, y, 0.9, 2.6, true, C.dark, 0.12, C.brickDark);
        for (const o of [-1.4, 1.4]) p.window(cx + nx * 3.5 + nz * o, cz + nz * 3.5 + nx * o, nx, nz, 46.8, 1, 2.2, true, C.glass, 0.06, C.brickDark, 3);
      }
      p.box(0.16, 3, 0.16, C.gold, cx, 58.3, cz); p.box(1.2, 0.16, 0.16, C.gold, cx, 58.6, cz);
      p.ball(0.35, C.gold, cx, 57, cz); p.box(0.8, 0.5, 0.1, C.gold, cx, 59.8, cz); // cross and weathercock
    }

    // ---------------------------------------------------------------- Göteborgs domkyrka
    function buildDomkyrka(p, drop) {
      const b = -drop;
      p.block(-6, 43, b, 0.9, -12.1, 12.7, C.granite);
      p.gable(6.9, 43, -11.9, 12.5, 0.9, 13.5, 18, 'x', C.ochre, C.slate);
      p.block(16.1, 30.6, b, 0.9, -20.7, 20.7, C.granite);
      p.gable(16.2, 30.5, -20.5, 20.5, 0.9, 13, 17.5, 'z', C.ochre, C.slate);
      p.apse(43, 0.3, 12.2, 9.6, b, 13.5, 17.6, C.ochre, C.slate, C.trim);
      // Cornices under the eaves, pilasters on the corners and between the windows.
      p.block(6.9, 43, 12.7, 13.35, -12.15, 12.75, C.trim);
      p.block(15.95, 30.75, 12.2, 12.85, -20.75, 20.75, C.trim);
      p.walls(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 7 - 0.5); return i > 7 ? [42.9, 0.3] : [43 + Math.cos(a) * 9.8, 0.3 + Math.sin(a) * 12.45]; }), 12.7, 13.35, C.trim);
      const pilaster = (x, z, top) => p.box(1.1, top - 0.9, 1.1, C.trim, x, (top + 0.9) / 2, z);
      for (const s of [-1, 1]) {
        for (const x of [16.6, 30.1]) pilaster(x, s * 20.1, 12.2);
        for (const x of [32.4, 36.75, 41.3]) pilaster(x, s < 0 ? -11.5 : 12.1, 12.7);
        for (const x of [-5.5, 6.5]) pilaster(x, s < 0 ? -11.5 : 12.1, 17.7);
      }
      p.block(-5.9, 6.9, 0.9, 17.7, -11.9, 12.5, C.ochre);
      p.block(-6.2, 7.2, 17.7, 18.5, -12.2, 12.8, C.trim);
      for (const x of [10.5, 34.5, 39]) for (const s of [-1, 1]) p.window(x, s < 0 ? -11.9 : 12.5, 0, s, 4, 1.9, 6.8, true, C.glass, 0.06, C.trim, 4);
      for (const s of [-1, 1]) {
        for (const x of [19.2, 27.5]) p.window(x, s * 20.5, 0, s, 4, 1.7, 6, true, C.glass, 0.06, C.trim, 4);
        p.window(23.35, s * 20.5, 0, s, 0.9, 2.6, 4.2, true, C.wood, 0.06, C.trim);
        p.steps(23.35, s * 20.6, 0, s, 4.4, 0.9);
        p.window(23.35, s * 20.5, 0, s, 7, 2, 4.5, true, C.glass, 0.06, C.trim, 4);
      }
      // West portal: four sandstone columns under a pediment.
      for (const z of [-3.6, -1.7, 2.3, 4.2]) { p.cyl(0.42, 0.52, 8, 10, C.trim, -7.4, 4.9, z); p.box(1.2, 0.5, 1.2, C.trim, -7.4, 9.1, z); }
      p.block(-8.4, -5.9, b, 0.9, -5, 5.6, C.granite);
      p.steps(-8.4, 0.3, -1, 0, 10.6, 0.9, 0.5);
      p.block(-8.2, -5.9, 9.3, 10.4, -4.7, 5.3, C.trim);
      p.gable(-8.2, -5.9, -4.7, 5.3, 10.3, 10.4, 12.6, 'x', C.trim, C.slate);
      p.window(-5.9, 0.3, -1, 0, 0.9, 2.8, 5.4, true, C.wood, 0.06, C.trim);
      for (const z of [-8.4, 9]) { p.window(-5.9, z, -1, 0, 3.4, 1.8, 6, true, C.glass, 0.06, C.trim, 4); p.window(-5.9, z, -1, 0, 12.4, 1.8, 2.6, false, C.glass, 0.06, C.trim, 4); }
      // Tower: square yellow-brick shaft, clocks, copper dome, lantern, gilded cross.
      const cx = 0.5, cz = 0.3;
      p.block(-5.6, 6.6, 18.5, 29.2, -5.5, 6.1, C.ochre);
      for (const [x, z] of [[-5.6, -5.5], [6.6, -5.5], [-5.6, 6.1], [6.6, 6.1]]) p.box(1.3, 10.7, 1.3, C.trim, x, 23.85, z);
      p.block(-6.4, 7.4, 29.2, 30.2, -6.3, 6.9, C.trim);
      const dome = [[5.6, 0], [5.6, 1.6], [5.1, 3.6], [4.1, 5.4], [2.6, 6.8], [1.6, 7.3]];
      p.lathe(dome, 8, C.copper, cx, 30.2, cz);
      for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const hx = nx ? 6.1 : 0, hz = nz ? 5.8 : 0, x = cx + nx * hx, z = cz + nz * hz;
        p.window(x, z, nx, nz, 19.4, 2.2, 5, true, C.glass, 0.06, C.trim, 4);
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
      p.lathe([[5, -drop], [5, 0.75], [4.85, 0.85], [4.45, 0.85], [4.4, 0.3]], 24, C.granite, 0, 0, 0);
      p.cyl(4.42, 4.42, 0.05, 24, C.water, 0, 0.6, 0);
      for (let i = 0; i < 14; i++) { // thin jets from the foot of the plinth into the basin
        const a = ((i + 0.5) / 14) * Math.PI * 2, at = (t) => { const q = 1.75 + 1.95 * t; return [Math.cos(a) * q, 0.62 + 4.4 * t * (1 - t) + 0.28 * (1 - t), Math.sin(a) * q]; };
        for (let k = 0; k < 6; k++) p.limb(at(k / 6), at((k + 1) / 6), 0.03 + k * 0.006, 0.036 + k * 0.006, C.spray, 4);
      }
      p.cyl(1.35, 1.7, 1.5 + drop, 12, C.graniteDark, 0, (1.5 - drop) / 2, 0);
      p.cyl(1.5, 1.4, 0.3, 12, C.granite, 0, 1.6, 0);
      const f = p.figure(3.85, 0, 1.75, 0, C.bronze); // ~7 m tall, body units ~1.8 m
      f.loft([[-0.09, 0.97, 0, 0.09, 0.1], [-0.115, 0.8, 0.01, 0.105, 0.12], [-0.13, 0.5, 0.025, 0.06, 0.068], [-0.14, 0.36, -0.005, 0.066, 0.076], [-0.135, 0.1, 0, 0.036, 0.045], [-0.135, 0.02, 0, 0.04, 0.05]]);
      f.loft([[0.09, 0.97, 0, 0.09, 0.1], [0.125, 0.8, 0.05, 0.105, 0.12], [0.16, 0.5, 0.12, 0.06, 0.068], [0.175, 0.36, 0.08, 0.066, 0.076], [0.18, 0.1, 0.06, 0.036, 0.045], [0.18, 0.02, 0.06, 0.04, 0.05]]); // the relaxed leg
      f.loft([[-0.135, 0.035, -0.06, 0.035, 0.035], [-0.145, 0.045, 0.05, 0.045, 0.045], [-0.16, 0.02, 0.19, 0.055, 0.02]], 'y');
      f.loft([[0.18, 0.035, 0, 0.035, 0.035], [0.2, 0.045, 0.11, 0.045, 0.045], [0.235, 0.02, 0.24, 0.055, 0.02]], 'y');
      f.loft([[0, 0.85, 0.01, 0.09, 0.08], [0, 0.94, 0, 0.17, 0.12], [0, 1.08, 0.01, 0.165, 0.112], [0, 1.2, 0.01, 0.195, 0.125], [0, 1.34, 0.01, 0.235, 0.145], [0, 1.45, 0, 0.17, 0.095], [0, 1.5, 0.01, 0.085, 0.08], [0, 1.58, 0.02, 0.075, 0.075]]);
      f.loft([[0, 1.54, 0.04, 0.05, 0.06], [0, 1.6, 0.03, 0.08, 0.092], [0, 1.69, 0.02, 0.088, 0.1], [0, 1.76, 0, 0.06, 0.07]]);
      f.loft([[0, 1.685, 0.115, 0.012, 0.012], [0, 1.635, 0.14, 0.02, 0.018], [0, 1.62, 0.12, 0.018, 0.018]]); // nose
      f.loft([[0, 1.625, 0.085, 0.082, 0.045], [0, 1.54, 0.12, 0.085, 0.055], [0.01, 1.41, 0.155, 0.03, 0.025]]);    // beard
      for (let i = 0; i < 9; i++) { const g = Math.PI * (0.02 + i / 8.3); f.ball(0.042, Math.cos(g) * 0.092, 1.68 - (i % 2) * 0.04, 0.03 - Math.sin(g) * 0.1); if (i % 2) f.ball(0.045, Math.cos(g) * 0.06, 1.76, 0.02 - Math.sin(g) * 0.05); } // curls
      f.ball(0.05, 0, 1.765, 0.05);
      // One hand grips a big thrashing fish, the other holds out a shell bowl.
      f.loft([[-0.13, 1.42, 0, 0.06, 0.06], [-0.25, 1.42, 0, 0.1, 0.1], [-0.36, 1.35, 0.02, 0.07, 0.072], [-0.46, 1.28, 0.06, 0.045, 0.045]], 'z');
      f.loft([[-0.45, 1.27, 0.05, 0.042, 0.042], [-0.51, 1.37, 0.09, 0.05, 0.05], [-0.57, 1.5, 0.13, 0.03, 0.03]]);
      f.ball(0.048, -0.6, 1.53, 0.15);
      f.loft([[-0.55, 0.98, 0.17, 0.025, 0.018], [-0.64, 1.13, 0.2, 0.07, 0.045], [-0.67, 1.33, 0.21, 0.105, 0.065], [-0.61, 1.55, 0.21, 0.1, 0.065], [-0.6, 1.72, 0.19, 0.085, 0.058], [-0.67, 1.86, 0.17, 0.04, 0.03]]);
      f.fin([-0.55, 1.0, 0.17], [-0.36, 0.9, 0.2], [-0.45, 0.8, 0.13], [-0.52, 0.89, 0.17]); f.fin([-0.55, 1.0, 0.17], [-0.52, 0.89, 0.17], [-0.6, 0.74, 0.13], [-0.68, 0.85, 0.2]); // tail
      f.fin([-0.7, 1.6, 0.19], [-0.86, 1.55, 0.2], [-0.88, 1.35, 0.2], [-0.76, 1.22, 0.2]); f.fin([-0.54, 1.4, 0.26], [-0.47, 1.36, 0.36], [-0.5, 1.22, 0.37], [-0.56, 1.3, 0.26]);
      f.loft([[0.13, 1.42, 0, 0.06, 0.06], [0.25, 1.41, 0, 0.1, 0.1], [0.33, 1.29, -0.01, 0.07, 0.072], [0.39, 1.15, -0.02, 0.045, 0.045]]);
      f.loft([[0.385, 1.15, -0.04, 0.042, 0.042], [0.42, 1.15, 0.07, 0.05, 0.05], [0.46, 1.18, 0.22, 0.03, 0.03]], 'y');
      f.ball(0.05, 0.47, 1.18, 0.26);
      f.bowl([[0.02, 0], [0.12, 0.025], [0.2, 0.11], [0.185, 0.115], [0.1, 0.05], [0, 0.035]], 0.47, 1.21, 0.28);
    }

    // ---------------------------------------------------------------- Götaplatsen: stairs, art museum, Konsthallen
    function buildGotaplatsen(p, drop, museum, hall, level) {
      const { half } = GOTA;
      const terrain = ctx.terrain?.heightAt ?? (() => 0), ground = (lx, lz) => terrain(...gotaWorld(lx, lz)) - level;
      const stair = (lz) => { // height of the slope under the step noses
        let i = 1;
        while (i < STAIR.length - 1 && lz > STAIR[i][0]) i++;
        const [a, ya] = STAIR[i - 1], [b, yb] = STAIR[i];
        return ya + (yb - ya) * Math.min(1, Math.max(0, (lz - a) / (b - a)));
      };

      // Flights: one block per step, rooted below the ground. Landings: one block each.
      const foot = STAIR.at(-1)[1] - 1.5;
      for (let i = 1; i < STAIR.length; i++) {
        const [a, ya] = STAIR[i - 1], [b, yb] = STAIR[i], n = Math.max(1, Math.round((ya - yb) / 0.155));
        for (let k = 0; k < n; k++) p.block(-half, half, foot, ya - ((ya - yb) * k) / n, a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n, k % 2 ? C.granite : C.step);
      }
      // The side flight down to the footway, as far as the ground there.
      let run = 0;
      const mid = (SIDE.z0 + SIDE.z1) / 2, sideY = (q) => -Math.max(0, q - 1) * SIDE.slope; // a metre of landing first
      while (run < 14 && sideY(run) > ground(-half - run, mid)) run += 0.32;
      for (let q = 0, i = 0; q < run; q += i ? 0.32 : 1, i++) p.block(-half - q - (i ? 0.32 : 1), -half - q, foot, sideY(q + (i ? 0.32 : 0)) + (i ? 0.155 : 0), SIDE.z0, SIDE.z1, i % 2 ? C.granite : C.step);

      // Parapets: they follow the flights, or the ground where that is higher.
      const wall = (points, low) => {
        for (let i = 1; i < points.length; i++) {
          const [ax, az, ay] = points[i - 1], [bx, bz, by] = points[i], l = Math.hypot(bx - ax, bz - az), ox = (-(bz - az) / l) * 0.25, oz = ((bx - ax) / l) * 0.25;
          const quad = (a, b, c, d, hex) => p.tris([...a, ...b, ...c, ...a, ...c, ...d], hex);
          for (const [y0, y1, w, hex] of [[low - ay, 0, 1, C.granite], [0, 0.16, 1.35, C.graniteDark]]) {
            const y0b = y0 ? low - by : 0, P = (e, s, h) => (e ? [bx + ox * s * w, by + h, bz + oz * s * w] : [ax + ox * s * w, ay + h, az + oz * s * w]);
            quad(P(0, 1, y0), P(1, 1, y0b), P(1, 1, y1), P(0, 1, y1), hex); quad(P(1, -1, y0b), P(0, -1, y0), P(0, -1, y1), P(1, -1, y1), hex);
            quad(P(0, 1, y1), P(1, 1, y1), P(1, -1, y1), P(0, -1, y1), hex);
            quad(P(0, -1, y0), P(0, 1, y0), P(0, 1, y1), P(0, -1, y1), hex); quad(P(1, 1, y0b), P(1, -1, y0b), P(1, -1, y1), P(1, 1, y1), hex);
          }
          ctx.addCollider(Float64Array.from([[ax + ox, az + oz], [bx + ox, bz + oz], [bx - ox, bz - oz], [ax - ox, az - oz]].flatMap(([u, v]) => gotaWorld(u, v))), 'landmark');
        }
      };
      const along = (s, z0, z1) => [z0, ...STAIR.map((v) => v[0]).filter((v) => v > z0 && v < z1), z1].map((v) => [s * (half + 0.25), v, Math.max(stair(v), ground(s * (half + 0.6), v) + 0.1) + 0.85]);
      wall(along(1, 6.4, 41.4), foot);
      wall(along(-1, 6.4, SIDE.z0 - 0.25), foot); wall(along(-1, SIDE.z1 + 0.25, 41.4), foot);
      for (const v of [SIDE.z0 - 0.25, SIDE.z1 + 0.25]) wall([[-half - 0.5, v, 0.85], [-half - 1, v, 0.85], [-half - run, v, sideY(run) + 0.85]], foot);
      for (const s of [-1, 1]) { // pedestals that end the walls, capped with a flat stone
        const y = Math.max(stair(41.4), ground(s * (half + 0.6), 41.4)) + 1.25;
        p.block(s * (half + 0.25) - 0.6, s * (half + 0.25) + 0.6, foot, y, 40.8, 42, C.granite); p.block(s * (half + 0.25) - 0.72, s * (half + 0.25) + 0.72, y, y + 0.2, 40.68, 42.12, C.graniteDark);
      }
      const podium = [[769.2, 1139.2], [767.3, 1137.1], [776.4, 1128.9], [778.3, 1130.9]].map((v) => gotaLocal(...v)), py = ground(...podium[0]);
      p.prism(podium, py - 1.5, py + 1.1, C.granite, C.graniteDark);

      // Yellow-brick halls on the true outlines, nearly without windows: the galleries are lit from the roof.
      if (hall) p.hall(gotaRing(hall), -drop, 9);
      if (!museum) return;
      // The arcade fills the recess between the wings: push that wall back to make room for the loggia.
      const ring = gotaRing(museum).map(([a, b]) => (Math.abs(b) < 0.8 && Math.abs(a) < 16 ? [a, b - 3.4] : [a, b]));
      p.hall(ring, -drop, 13.6);
      const xs = ring.filter(([a, b]) => Math.abs(b + 3.4) < 0.8 && Math.abs(a) < 16).map((v) => v[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), bay = (x1 - x0) / 7;
      const face = new THREE.Shape([[x0, 0], [x1, 0], [x1, 17.6], [x0, 17.6]].map((v) => new THREE.Vector2(...v)));
      for (let i = 0; i < 7; i++) {
        const c = x0 + bay * (i + 0.5), w = 1.42, h = 11.4, hole = new THREE.Path();
        hole.moveTo(c - w, 0.02); hole.lineTo(c - w, h - w); hole.absarc(c, h - w, w, Math.PI, 0, true); hole.lineTo(c + w, 0.02); hole.closePath();
        face.holes.push(hole);
        p.box(bay - 2 * w + 0.16, 0.5, 1.56, C.granite, c + bay / 2 - (i === 6 ? 0.3 : 0), 0.25, -0.7);      // plinth and impost of each pier
        p.window(c, -3.4, 0, 1, 0.1, 2, 3.4, false, C.wood, 0.08, C.granite);
        p.window(c, -3.4, 0, 1, 4.6, 2, 5.4, true, C.glass, 0.08, C.granite, 4);
      }
      p.add(new THREE.ExtrudeGeometry(face, { depth: 1.4, bevelEnabled: false, curveSegments: 8 }), C.yellow, new THREE.Matrix4().makeTranslation(0, 0, -1.4));
      p.block(x0, x1, 12, 17.6, -14, -1.4, C.yellow);
      p.block(x0, x1, -drop, 0.05, -3.5, 0.4, C.granite);
      p.block(x0, x1, 0.05, 12, -3.5, -3.36, C.yellowDark); // the shaded back of the loggia
      p.block(x0 - 0.25, x1 + 0.25, 14.6, 15, -14.2, 0.22, C.yellowDark); p.block(x0 - 0.35, x1 + 0.35, 17.4, 18, -14.3, 0.35, C.granite);
      for (const [a, b, c, d] of [[-24, -4, -32, -20], [2, 22, -32, -20], [-24, 22, -52, -38]]) { // roof lights
        p.block(a, b, 13.6, 14.6, c, d, C.roofing); p.gable(a, b, c, d, 14.6, 14.9, 17, 'x', C.trim, C.cabGlass);
      }

      // Bikes and people use the stairs too. Streets and lawns are already laid on the hill by then, and stay under the stone.
      ctx.onUpdate(function raise() {
        if (raise.done) return;
        raise.done = true;
        ctx.setHeightFn((wx, wz) => {
          const h = terrain(wx, wz), [lx, lz] = gotaLocal(wx, wz);
          if (lz < -0.2 || lz > 41.4) return h;
          if (Math.abs(lx) <= half) return Math.max(h, level + stair(lz));
          return lx > -half - run && lx < 0 && lz > SIDE.z0 && lz < SIDE.z1 ? Math.max(h, level + sideY(-half - lx)) : h;
        });
      });
    }

    // The square's two sides. `s` = -1 when the front faces -x. Canopies stand where the data has a "roof" outline.
    function portico(p, s, x, z0, z1, depth, columns, hex) {
      const mid = (z0 + z1) / 2, w = z1 - z0;
      p.steps(x, mid, s, 0, w, 0, depth);
      p.block(Math.min(x, x + s * depth), Math.max(x, x + s * depth), 3.55, 4, z0, z1, C.trim);
      p.block(Math.min(x, x + s * (depth + 0.15)), Math.max(x, x + s * (depth + 0.15)), 4, 4.15, z0 - 0.15, z1 + 0.15, C.graniteDark);
      for (let i = 0; i < columns; i++) p.cyl(0.24, 0.27, 3.55, 12, hex, x + s * (depth - 0.55), 1.775, z0 + 0.7 + ((w - 1.4) * i) / (columns - 1));
      const n = Math.floor(w / 3.3);
      for (let i = 0; i < n; i++) p.window(x, z0 + (w * (i + 0.5)) / n, s, 0, 0, 2.3, 2.9, false, i % 2 ? C.wood : C.glass, 0.08, C.graniteDark, i % 2 ? 0 : 1);
    }
    function buildConcertHall(p, drop, ring) {
      p.hall(ring, -drop, 14.5, (x, z) => x < 33 || z > 87);
      p.block(47, 112, 14.5, 19, 55, 83, C.yellow); p.block(46.7, 112.3, 18.6, 19.2, 54.7, 83.3, C.granite); // the auditorium
      portico(p, -1, 32.1, 50.5, 73.8, 4.1, 9, C.steel);
      // Tall window fronts towards Poseidon, set in a pale stone frame, and round the corner to the street.
      p.block(31.75, 32.2, 4.9, 12.7, 51.4, 87, C.trim);
      for (let i = 0; i < 11; i++) p.window(31.75, 53.1 + i * 3.21, -1, 0, 5.4, 2.2, 6.8, false, C.glass, 0.06, C.trim, 4);
      for (let i = 0; i < 5; i++) p.window(36.5 + i * 3.6, 88.45, 0, 1, 5.4, 2.2, 6.8, false, C.glass, 0.06, C.trim, 4);
      for (let i = 0; i < 9; i++) for (const y of [4.2, 8.4]) p.window(60 + i * 6.4, 88.45, 0, 1, y, 1.5, 2, false, C.glass, 0.06, C.granite, 1);
    }
    function buildTheatre(p, drop, ring) {
      p.hall(ring, -drop, 15, (x, z) => x > -48 || z > 87);
      p.block(-88, -52, 15, 18, 54, 84, C.yellow); p.block(-88.3, -51.7, 17.6, 18.2, 53.7, 84.3, C.granite); // the house
      p.block(-94, -76, 15, 26, 55, 84, C.yellow); p.block(-94.3, -75.7, 25.5, 26.2, 54.7, 84.3, C.granite); // fly tower over the stage
      portico(p, 1, -31.35, 52.3, 76.8, 4.7, 8, C.trim);
      for (let i = 0; i < 7; i++) p.window(-31.35, 53.4 + i * 5.2, 1, 0, 5.6, 2.5, 5.6, false, C.glass, 0.06, C.trim, 4);
      for (let i = 0; i < 8; i++) p.box(0.5, 8, 1.1, C.trim, -31.2, 8.8, 50.8 + i * 5.2); // flat pilasters
      p.block(-31.4, -30.8, 12.6, 13.3, 49.9, 88.1, C.trim);
      for (let i = 0; i < 4; i++) p.window(-35 - i * 3.6, 88.5, 0, 1, 5.6, 1.9, 5.6, false, C.glass, 0.06, C.trim, 4);
      for (let i = 0; i < 4; i++) p.window(-35 - i * 3.6, 49.5, 0, -1, 5.6, 1.9, 5.6, false, C.glass, 0.06, C.trim, 4);
      for (let i = 0; i < 6; i++) for (const y of [2, 6, 10]) p.window(-52 - i * 3.4, 87.5, 0, 1, y, 1.4, 1.9, false, C.glass, 0.06, C.granite, 1);
    }

    // ---------------------------------------------------------------- Gustaf II Adolf
    function buildGustaf(p, drop) {
      p.cyl(2.2, 2.3, 0.35 + drop, 8, C.granite, 0, (0.35 - drop) / 2, 0);
      p.cyl(1.75, 1.85, 0.4, 8, C.granite, 0, 0.55, 0);
      p.cyl(1.15, 1.3, 2.9, 8, C.graniteDark, 0, 2.2, 0);
      p.cyl(1.4, 1.15, 0.35, 8, C.granite, 0, 3.8, 0);
      p.box(1.0, 0.9, 0.06, C.bronzeDark, 0, 2.3, 1.17);
      for (const [y, words] of [[2.56, [0.5]], [2.39, [0.12, 0.42]], [2.22, [0.3, 0.2, 0.18]], [2.05, [0.36]]]) { // raised lettering, too small to read
        let x = -(words.reduce((n, w) => n + w, 0.07 * (words.length - 1))) / 2;
        for (const w of words) { for (let l = 0.02; l < w; l += 0.045) p.box(0.026, 0.07 + 0.02 * ((l * 700) % 2 | 0), 0.02, C.gold, x + l, y, 1.2); x += w + 0.07; }
      }
      const f = p.figure(1.85, 0, 3.97, 0, C.bronzeDark);
      for (const s of [-1, 1]) {
        const z = s > 0 ? 0.12 : 0;
        f.limb([s * 0.12, 0.04, z], [s * 0.12, 0.42, z * 0.8], 0.065, 0.1); f.limb([s * 0.12, 0.42, z * 0.8], [s * 0.1, 0.92, 0], 0.1, 0.14); // boots, breeches
        f.limb([s * 0.12, 0.04, z - 0.03], [s * 0.15, 0.03, z + 0.16], 0.055, 0.045);
        f.limb([s * 0.12, 0.38, z * 0.8], [s * 0.12, 0.45, z * 0.8], 0.13, 0.14);
      }
      f.rod([0, 0.78, 0], [0, 1.05, 0], 0.26, 0.17); f.limb([0, 1.05, 0], [0, 1.42, 0], 0.17, 0.21); // doublet
      f.rod([0, 1.43, 0], [0, 1.49, 0], 0.22, 0.12); f.ball(0.105, 0, 1.6, 0.02);                      // collar, head
      f.limb([0, 1.55, 0.09], [0, 1.45, 0.12], 0.045, 0.012);                                            // pointed beard
      f.rod([0, 1.665, 0], [0, 1.69, 0], 0.25, 0.25); f.rod([0, 1.68, 0], [0, 1.83, 0], 0.13, 0.105);  // broad hat
      f.loft([[0.1, 1.72, 0.06, 0.02, 0.03], [0.15, 1.8, -0.03, 0.035, 0.055], [0.16, 1.8, -0.17, 0.035, 0.055], [0.13, 1.68, -0.29, 0.015, 0.02]], 'x'); // plume
      f.loft([[0, 1.46, -0.03, 0.13, 0.06], [0.02, 1.3, -0.1, 0.235, 0.085], [0.05, 0.95, -0.17, 0.25, 0.09], [0.08, 0.5, -0.22, 0.32, 0.1]]); // cloak
      // Right arm points at the ground: "here the city shall lie". Left hand rests on the sword.
      f.limb([-0.22, 1.38, 0], [-0.36, 1.16, 0.14], 0.085, 0.07); f.limb([-0.36, 1.16, 0.14], [-0.42, 0.96, 0.4], 0.07, 0.045);
      f.limb([-0.42, 0.96, 0.4], [-0.43, 0.88, 0.5], 0.03, 0.015);
      f.limb([0.22, 1.38, 0], [0.42, 1.14, -0.04], 0.085, 0.07); f.limb([0.42, 1.14, -0.04], [0.28, 0.98, 0.1], 0.065, 0.045);
      f.limb([0.27, 1.02, 0.14], [0.42, 0.3, -0.4], 0.022, 0.014);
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
        p.block(-9, 9, 0.9, 1, -4, 4, C.wood);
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
// Ticket booth: beside the wheel's path, serving the deck.
        p.block(-11.6, -9, -drop, 1, 1.7, 4.1, C.graniteDark);
        p.block(-11.5, -9.1, 1, 3.3, 1.8, 4, C.red);
        for (const [cx, cz] of [[-11.5, 1.8], [-9.1, 1.8], [-11.5, 4], [-9.1, 4]]) p.box(0.16, 2.3, 0.16, C.white, cx, 2.15, cz);
        p.block(-11.8, -8.8, 3.3, 3.5, 1.55, 4.3, C.white);
        p.window(-9.1, 2.9, 1, 0, 1.95, 1.3, 1, false, C.cabGlass, 0.06, C.white);
        p.box(0.4, 0.07, 1.5, C.white, -8.95, 1.88, 2.9); // counter
        p.window(-11.5, 2.9, -1, 0, 1.95, 1.3, 1, false, C.cabGlass, 0.06, C.white);
        p.window(-10.3, 4, 0, 1, 1.95, 1.3, 1, false, C.cabGlass, 0.06, C.white);
      }, (mean, max) => max);

      const parts = kit.parts();
      for (const s of [-1.3, 1.3]) {
        for (const [rr, t] of [[r, 0.17], [r * 0.86, 0.1]]) parts.add(new THREE.TorusGeometry(rr, t, 4, cabins * 2), C.rim, new THREE.Matrix4().makeTranslation(0, 0, s));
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
      // White takes the cabin's own colour; greys are darker shades of it.
      cab.box(1.7, 0.85, 1.7, '#ffffff', 0, -1.95, 0); cab.box(1.5, 0.16, 1.5, '#8a8a8a', 0, -2.44, 0);
      cab.box(1.78, 0.09, 1.78, '#d8d8d8', 0, -1.5, 0); // sill
      cab.box(1.5, 0.9, 1.5, C.cabGlass, 0, -1.05, 0);
      for (const e of [-0.79, 0.79]) for (const o of [-0.79, 0.79]) cab.box(0.12, 0.9, 0.12, '#ffffff', e, -1.02, o);
      for (const e of [-0.77, 0.77]) { cab.box(0.07, 0.9, 0.05, '#ffffff', 0, -1.02, e); cab.box(0.05, 0.9, 0.07, '#ffffff', e, -1.02, 0); } // window bars
      for (const e of [-0.86, 0.86]) { cab.box(0.8, 0.72, 0.03, '#b4b4b4', 0, -1.95, e); cab.box(0.16, 0.05, 0.05, '#4a4a4a', 0.25, -1.75, e * 1.02); } // doors
      cab.box(1.86, 0.1, 1.86, '#d8d8d8', 0, -0.55, 0);
      cab.cyl(0.3, 1.22, 0.32, 8, '#ffffff', 0, -0.34, 0); cab.limb([0, -0.3, 0], [0, 0, 0], 0.07, 0.07, '#8a8a8a');
      const im = new THREE.InstancedMesh(cab.merge(), mat, cabins);
      const colors = ['#c8473c', '#e9e4d6', '#3f7f6d', '#e0ad3a'].map((c) => new THREE.Color(c));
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
    }
  },
};
