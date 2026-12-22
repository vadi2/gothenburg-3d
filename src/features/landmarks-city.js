// Landmarks B: hand-built low-poly models on the hills and squares — Skansen Kronan,
// Masthuggskyrkan, Göteborgs domkyrka, Poseidon, the Gustaf II Adolf statue and a generic Ferris wheel.
// Footprints are measured from Overture (see public/credits.html). Each site is modelled in a local frame
// (metres, y = 0 at mean ground level, +x/+z rotated by `rot`) and merged into a single vertex-coloured mesh.
import { flatToXZArray, pointInRing } from '../core/geo.js';

const C = {
  granite: '#a39d90', graniteDark: '#7d786e', slate: '#4a4744', gold: '#e0ad3a', dark: '#26282b', wood: '#5a3a26',
  brick: '#8f4634', brickDark: '#74382b', tile: '#a5523a', copper: '#7fb8a2', ochre: '#e2cc88', trim: '#f1e8d0',
  bronze: '#4f7566', bronzeDark: '#5b6e62', water: '#5c93ad', white: '#eef0ee', steel: '#d6dadd', red: '#c8473c',
};

// Overture outlines, world metres [x, z].
const SKANSEN = [[-695.5, 1251.3], [-681.9, 1261.3], [-674.8, 1259.7], [-666.5, 1246.3], [-667, 1240.1], [-680.8, 1230.6], [-687.5, 1232.2], [-696.3, 1246.6]];
const WHEEL = { r: 27, hub: 31, cabins: 28, spin: 0.035 };

export default {
  name: 'landmarks-city',
  order: 9, // after terrain, before buildings: the extruded footprints we replace are taken out of the layer first
  async init(ctx) {
    const { THREE } = ctx;
    const kit = createKit(THREE);
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.DoubleSide }); // open undersides must still cast solid shadows
    const group = new THREE.Group();
    group.name = 'landmarks-city';
    ctx.scene.add(group);

    const { buildings } = await ctx.load('buildings');
    /** Remove the data building under (x, z); its true outline stays as our collider. */
    const replace = (x, z) => {
      const i = buildings.findIndex((b) => {
        const p = b.r[0];
        return Math.abs(p[0] / 10 - x) < 80 && Math.abs(-p[1] / 10 - z) < 80 && pointInRing(x, z, flatToXZArray(p));
      });
      if (i < 0) { console.warn(`[landmarks-city] no building at ${x},${z}`); return null; }
      const [b] = buildings.splice(i, 1);
      const ring = flatToXZArray(b.r[0]);
      ctx.addCollider(ring, 'building', b);
      return ring;
    };

    /** Place one site. `ring` = flat world [x,z,...] outline used to find the ground level. */
    const site = (name, x, z, rot, ring, build) => {
      let min = Infinity, sum = 0;
      for (let i = 0; i < ring.length; i += 2) { const h = ctx.heightAt(ring[i], ring[i + 1]); min = Math.min(min, h); sum += h; }
      const ground = sum / (ring.length / 2);
      const parts = kit.parts();
      build(parts, ground - min + 0.8); // second arg: how far walls must reach below y = 0
      const m = new THREE.Mesh(parts.merge(), mat);
      m.name = name;
      m.position.set(x, ground, z); m.rotation.y = rot;
      m.castShadow = m.receiveShadow = true;
      group.add(m);
      return m;
    };
    /** Convex collider around a world point. */
    const circle = (x, z, r, n = 12) => {
      const out = new Float64Array(n * 2);
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; out[2 * i] = x + Math.cos(a) * r; out[2 * i + 1] = z + Math.sin(a) * r; }
      return out;
    };
    const solid = (x, z, r, n) => { const c = circle(x, z, r, n); ctx.addCollider(c, 'landmark'); return c; };

    const skansen = SKANSEN.flat();
    site('Skansen Kronan', -681, 1246, 0, replace(-681, 1246) ?? skansen, buildSkansen);
    site('Masthuggskyrkan', -1736, 1130, -0.0745, replace(-1736, 1130) ?? circle(-1736, 1130, 15), buildMasthugg);
    site('Göteborgs domkyrka', -111.7, 299.1, 0.1155, replace(-90, 297) ?? circle(-90, 297, 15), buildDomkyrka);
    site('Poseidon', 760.8, 1115.5, Math.atan2(-0.61, -0.79), solid(760.8, 1115.5, 5.1, 16), buildPoseidon); // looks down Avenyn
    site('Gustaf II Adolf', 0.95, 9.2, 0.314, solid(0.95, 9.2, 2.3, 8), buildGustaf); // centred between its four lamps, facing the canal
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
          p.window(x * 0.965, z * 0.965, nx * s, nz * s, 7.7, 1.1, 1.3, true, C.dark, 0.35);
          if (gate) p.window(x, z, nx * s, nz * s, 0.2, 3, 3.8, true, C.wood, 0.2);
          else p.window(x * 0.985, z * 0.985, nx * s, nz * s, 3, 1.3, 1.5, true, C.dark, 0.35);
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
      p.apse(11.6, 1.2, 7.6, 4.6, b, 9, 14, C.brick, C.tile); // choir
      for (let x = -28; x <= -10; x += 4.5) for (const s of [-1, 1]) {
        p.window(x, s < 0 ? -8.2 : 10.9, 0, s, 3, 1.3, 4.8, true, C.dark);
        p.block(x + 1.9, x + 2.6, b, 7.5, s < 0 ? -9.1 : 10.9, s < 0 ? -8.2 : 11.8, C.brickDark); // buttress
      }
      p.window(-32.9, 1.35, -1, 0, 0.8, 2.6, 4, true, C.wood);
      p.window(-32.9, 1.35, -1, 0, 8, 2.2, 5.5, true, C.dark);
      for (const x of [-3.2, 2.8]) p.window(x, 19.2, 0, 1, 2.5, 1.3, 5, true, C.dark);
      for (let x = -4; x <= 10; x += 3.5) p.window(x, -35.4, 0, -1, 2.2, 1.4, 2, false, C.dark);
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
        for (const o of [-2.9, 0, 2.9]) p.window(cx + nx * 5.75 + nz * o, cz + nz * 5.75 + nx * o, nx, nz, 32.4, 1.5, 6, true, C.dark, 0.12);
        for (const y of [15, 23]) p.window(cx + nx * 6.05 + nz * 0, cz + nz * 6.05, nx, nz, y, 0.9, 2.6, true, C.dark, 0.12);
        for (const o of [-1.4, 1.4]) p.window(cx + nx * 3.5 + nz * o, cz + nz * 3.5 + nx * o, nx, nz, 46.8, 1, 2.2, true, C.dark);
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
      p.apse(43, 0.3, 12.2, 9.6, b, 13.5, 17.6, C.ochre, C.slate);
      p.block(-5.9, 6.9, 0.9, 17.7, -11.9, 12.5, C.ochre);
      p.block(-6.2, 7.2, 17.7, 18.5, -12.2, 12.8, C.trim);
      for (const x of [10.5, 34.5, 39]) for (const s of [-1, 1]) p.window(x, s < 0 ? -11.9 : 12.5, 0, s, 4, 1.9, 6.8, true, C.dark);
      for (const s of [-1, 1]) {
        for (const x of [19.2, 27.5]) p.window(x, s * 20.5, 0, s, 4, 1.7, 6, true, C.dark);
        p.window(23.35, s * 20.5, 0, s, 0.9, 2.6, 4.2, true, C.wood);
        p.window(23.35, s * 20.5, 0, s, 7, 2, 4.5, true, C.dark);
      }
      // West portal: four sandstone columns under a pediment.
      for (const z of [-3.6, -1.7, 2.3, 4.2]) { p.cyl(0.42, 0.52, 8, 10, C.trim, -7.4, 4.9, z); p.box(1.2, 0.5, 1.2, C.trim, -7.4, 9.1, z); }
      p.block(-8.4, -5.9, b, 0.9, -5, 5.6, C.granite);
      p.block(-8.2, -5.9, 9.3, 10.4, -4.7, 5.3, C.trim);
      p.gable(-8.2, -5.9, -4.7, 5.3, 10.3, 10.4, 12.6, 'x', C.trim, C.slate);
      p.window(-5.9, 0.3, -1, 0, 0.9, 2.8, 5.4, true, C.wood);
      for (const z of [-8.4, 9]) { p.window(-5.9, z, -1, 0, 3.4, 1.8, 6, true, C.dark); p.window(-5.9, z, -1, 0, 12.4, 1.8, 2.6, false, C.dark); }
      // Tower: square yellow-brick shaft, clocks, copper dome, lantern, gilded cross.
      const cx = 0.5, cz = 0.3;
      p.block(-5.6, 6.6, 18.5, 29.2, -5.5, 6.1, C.ochre);
      for (const [x, z] of [[-5.6, -5.5], [6.6, -5.5], [-5.6, 6.1], [6.6, 6.1]]) p.box(1.3, 10.7, 1.3, C.trim, x, 23.85, z);
      p.block(-6.4, 7.4, 29.2, 30.2, -6.3, 6.9, C.trim);
      const dome = [[5.6, 0], [5.6, 1.6], [5.1, 3.6], [4.1, 5.4], [2.6, 6.8], [1.6, 7.3]];
      p.lathe(dome, 8, C.copper, cx, 30.2, cz);
      for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const hx = nx ? 6.1 : 0, hz = nz ? 5.8 : 0, x = cx + nx * hx, z = cz + nz * hz;
        p.window(x, z, nx, nz, 19.4, 2.2, 5, true, C.dark);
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
      p.cyl(1.35, 1.7, 1.5 + drop, 12, C.graniteDark, 0, (1.5 - drop) / 2, 0);
      p.cyl(1.5, 1.4, 0.3, 12, C.granite, 0, 1.6, 0);
      const f = p.figure(3.85, 0, 1.75, 0, C.bronze); // ~7 m tall, body units ~1.8 m
      f.limb([-0.12, 0.05, 0.02], [-0.13, 0.48, 0.03], 0.055, 0.075); f.limb([-0.13, 0.48, 0.03], [-0.1, 0.93, 0], 0.08, 0.115);
      f.limb([0.17, 0.05, 0.1], [0.15, 0.48, 0.11], 0.055, 0.075); f.limb([0.15, 0.48, 0.11], [0.1, 0.93, 0], 0.08, 0.115);
      f.limb([-0.12, 0.04, -0.03], [-0.14, 0.03, 0.17], 0.05, 0.04); f.limb([0.17, 0.04, 0.05], [0.21, 0.03, 0.25], 0.05, 0.04);
      f.limb([0, 0.92, 0], [0, 1.12, 0], 0.17, 0.15); f.limb([0, 1.12, 0], [0, 1.38, 0.01], 0.15, 0.2);
      f.limb([-0.2, 1.42, 0], [0.2, 1.42, 0], 0.085, 0.085); f.limb([0, 1.42, 0], [0, 1.55, 0.01], 0.07, 0.06);
      f.ball(0.108, 0, 1.63, 0.02); f.ball(0.115, 0, 1.67, -0.02);                 // head and thick hair
      f.limb([0, 1.57, 0.08], [0, 1.45, 0.12], 0.07, 0.03);                         // beard
      // One arm lifts a big thrashing fish, the other carries a shell bowl.
      f.limb([-0.23, 1.42, 0], [-0.47, 1.3, 0.06], 0.07, 0.055); f.limb([-0.47, 1.3, 0.06], [-0.6, 1.5, 0.16], 0.055, 0.042);
      f.limb([-0.6, 1.02, 0.16], [-0.6, 1.5, 0.19], 0.045, 0.1); f.limb([-0.6, 1.5, 0.19], [-0.62, 1.78, 0.17], 0.1, 0.05);
      f.limb([-0.6, 1.02, 0.16], [-0.5, 0.86, 0.14], 0.035, 0.07); f.limb([-0.6, 1.02, 0.16], [-0.72, 0.88, 0.16], 0.035, 0.07);
      f.limb([0.23, 1.42, 0], [0.4, 1.17, -0.02], 0.07, 0.055); f.limb([0.4, 1.17, -0.02], [0.47, 1.18, 0.24], 0.055, 0.042);
      f.rod([0.47, 1.19, 0.28], [0.47, 1.31, 0.28], 0.05, 0.19);
    }

    // ---------------------------------------------------------------- Gustaf II Adolf
    function buildGustaf(p, drop) {
      p.cyl(2.2, 2.3, 0.35 + drop, 8, C.granite, 0, (0.35 - drop) / 2, 0);
      p.cyl(1.75, 1.85, 0.4, 8, C.granite, 0, 0.55, 0);
      p.cyl(1.15, 1.3, 2.9, 8, C.graniteDark, 0, 2.2, 0);
      p.cyl(1.4, 1.15, 0.35, 8, C.granite, 0, 3.8, 0);
      p.box(1.0, 0.9, 0.06, C.bronzeDark, 0, 2.3, 1.17);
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
      f.limb([0.12, 1.73, 0], [0.24, 1.8, -0.16], 0.05, 0.025);                                          // plume
      f.limb([0.05, 1.4, -0.14], [0.08, 0.5, -0.2], 0.17, 0.2);                                         // cloak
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
      const base = site('Pariserhjul', x, z, rot, deck, (p, drop) => {
        p.block(-9, 9, -drop, 0.9, -4, 4, C.graniteDark); // boarding deck
        p.block(-9, 9, 0.9, 1, -4, 4, C.wood);
        for (const s of [-1, 1]) {
          for (const lx of [-11, 11]) {
            p.limb([lx, -drop - 2, s * 6], [0, hub, s * 2.6], 0.62, 0.42, C.white);
            p.box(2, 0.8 + drop, 2, C.graniteDark, lx, (0.8 - drop) / 2, s * 6);
          }
          p.limb([-7, 11.5, s * 4.76], [7, 11.5, s * 4.76], 0.25, 0.25, C.white);
          p.limb([-9, 2, s * 3.9], [9, 2, s * 3.9], 0.05, 0.05, C.steel);
        }
        p.limb([0, hub, -3.1], [0, hub, 3.1], 0.8, 0.8, C.red);
        p.block(-11.5, -9.2, -drop, 2.8, -1.4, 1.4, C.red); p.block(-11.8, -8.9, 2.8, 3, -1.7, 1.7, C.white); // ticket booth
      });

      const parts = kit.parts();
      for (const s of [-1.3, 1.3]) {
        for (const [rr, t] of [[r, 0.17], [r * 0.86, 0.1]]) parts.add(new THREE.TorusGeometry(rr, t, 4, cabins * 2), C.white, new THREE.Matrix4().makeTranslation(0, 0, s));
        for (let i = 0; i < cabins; i++) {
          const a = (i / cabins) * Math.PI * 2, n = a + Math.PI / cabins, c = Math.cos(a), q = Math.sin(a);
          parts.limb([0, 0, s * 1.7], [c * r, q * r, s], 0.07, 0.07, C.steel, 4);
          parts.limb([c * r, q * r, s], [Math.cos(n) * r * 0.86, Math.sin(n) * r * 0.86, s], 0.06, 0.06, C.steel, 4);
          if (s > 0) parts.limb([c * r, q * r, -1.3], [c * r, q * r, 1.3], 0.1, 0.1, C.steel, 4);
        }
      }
      const rotor = new THREE.Mesh(parts.merge(), mat);
      rotor.position.set(0, hub, 0); rotor.castShadow = true;
      base.add(rotor);

      const cab = kit.parts();
      cab.box(1.7, 0.95, 1.7, '#ffffff', 0, -2.0, 0); cab.box(1.55, 0.9, 1.55, '#3d4a55', 0, -1.1, 0);
      cab.cyl(0.35, 1.25, 0.5, 8, '#ffffff', 0, -0.4, 0); cab.limb([0, -0.3, 0], [0, 0, 0], 0.07, 0.07, '#ffffff');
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

/** Tiny modelling kit: collects coloured primitives and merges them into one BufferGeometry. */
function createKit(THREE) {
  const UP = new THREE.Vector3(0, 1, 0), color = new THREE.Color();
  const at = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

  function parts() {
    const chunks = [];
    let size = 0;
    const p = {
      add(geo, hex, matrix, flat = false) {
        let g = geo.index ? geo.toNonIndexed() : geo;
        if (matrix) g.applyMatrix4(matrix);
        if (flat) g.computeVertexNormals();
        color.set(hex);
        const a = g.attributes.position.array;
        chunks.push([size, a, g.attributes.normal.array, color.r, color.g, color.b]);
        size += a.length;
      },
      tris(list, hex) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3));
        p.add(g, hex, null, true);
      },
      box(w, h, d, hex, x, y, z) { p.add(new THREE.BoxGeometry(w, h, d), hex, at(x, y, z)); },
      block(x0, x1, y0, y1, z0, z1, hex) { p.box(x1 - x0, y1 - y0, z1 - z0, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); },
      /** Centred at y; flat facets when it has few sides (stonework), smooth otherwise. */
      cyl(rTop, rBottom, h, sides, hex, x, y, z) { p.add(new THREE.CylinderGeometry(rTop, rBottom, h, sides, 1, false, Math.PI / sides), hex, at(x, y, z), sides <= 8); },
      ball(r, hex, x, y, z) { p.add(new THREE.SphereGeometry(r, 8, 5), hex, at(x, y, z)); },
      lathe(profile, sides, hex, x, y, z) {
        p.add(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), sides), hex, at(x, y, z), true);
      },
      /** Tapered, round-ended rod from a to b. */
      limb(a, b, ra, rb, hex, sides = 8) {
        const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), len = d.length();
        const m = new THREE.Matrix4().compose(A.clone().addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new THREE.Vector3(1, 1, 1));
        p.add(new THREE.CylinderGeometry(rb, ra, len, sides, 1), hex, m);
      },
      /** Walls along a closed convex ring [[x,z],...]; topRing gives a batter. Normals face outward. */
      walls(ring, y0, y1, hex, topRing = ring) {
        const out = [], s = winding(ring);
        for (let i = 0; i < ring.length; i++) {
          const k = (i + 1) % ring.length;
          const a = ring[i], b = ring[k], c = topRing[k], d = topRing[i];
          const A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], T = [c[0], y1, c[1]], D = [d[0], y1, d[1]];
          if (s < 0) out.push(...A, ...B, ...T, ...A, ...T, ...D); else out.push(...B, ...A, ...D, ...B, ...D, ...T);
        }
        p.tris(out, hex);
      },
      /** Hipped roof over a convex ring, shrinking to `top` (0..1) of its size, with a cap. */
      roof(ring, y0, y1, hex, top = 0) {
        const cx = ring.reduce((n, v) => n + v[0], 0) / ring.length, cz = ring.reduce((n, v) => n + v[1], 0) / ring.length;
        const up = ring.map(([x, z]) => [cx + (x - cx) * top, cz + (z - cz) * top]);
        p.walls(ring, y0, y1, hex, up);
        if (!top) return;
        const out = [], s = winding(ring);
        up.forEach((a, i) => { const b = up[(i + 1) % up.length], [q, r] = s < 0 ? [a, b] : [b, a]; out.push(q[0], y1, q[1], r[0], y1, r[1], cx, y1, cz); });
        p.tris(out, hex);
      },
      /** Rectangular hall with a pitched roof; ridge runs along 'x' or 'z'. */
      gable(x0, x1, z0, z1, y0, eave, ridge, along, wall, roofHex) {
        p.block(x0, x1, y0, eave, z0, z1, wall);
        const X = along === 'x', u0 = X ? x0 : z0, u1 = X ? x1 : z1, v0 = X ? z0 : x0, v1 = X ? z1 : x1, vm = (v0 + v1) / 2;
        const P = (u, y, v) => (X ? [u, y, v] : [v, y, u]);
        const tri = (a, b, c) => (X ? [...a, ...b, ...c] : [...a, ...c, ...b]);
        p.tris([...tri(P(u0, eave, v0), P(u0, eave, v1), P(u0, ridge, vm)), ...tri(P(u1, eave, v1), P(u1, eave, v0), P(u1, ridge, vm))], wall);
        const o = 0.4, drop = (o * (ridge - eave)) / (vm - v0), a = u0 - o, b = u1 + o, e = eave - drop + 0.12, t = ridge + 0.12; // small overhang
        p.tris([
          ...tri(P(a, e, v1 + o), P(b, e, v1 + o), P(b, t, vm)), ...tri(P(a, e, v1 + o), P(b, t, vm), P(a, t, vm)),
          ...tri(P(b, e, v0 - o), P(a, e, v0 - o), P(a, t, vm)), ...tri(P(b, e, v0 - o), P(a, t, vm), P(b, t, vm)),
        ], roofHex);
      },
      /** Half-elliptical choir bulging towards +x from (x, z), with a half-cone roof. */
      apse(x, z, rz, rx, y0, eave, top, wall, roofHex) {
        const n = 7, w = [], r = [], pt = (i, k) => { const a = -Math.PI / 2 + (i / n) * Math.PI; return [x + Math.cos(a) * rx * k, z + Math.sin(a) * rz * k]; };
        for (let i = 0; i < n; i++) {
          const a = pt(i, 1), b = pt(i + 1, 1), c = pt(i, 1.04), d = pt(i + 1, 1.04);
          w.push(b[0], y0, b[1], a[0], y0, a[1], a[0], eave, a[1], b[0], y0, b[1], a[0], eave, a[1], b[0], eave, b[1]);
          r.push(d[0], eave, d[1], c[0], eave, c[1], x, top, z);
          const m = pt(i + 0.5, 0.985), l = Math.hypot(m[0] - x, m[1] - z);
          if (i % 2) p.window(m[0], m[1], (m[0] - x) / l, (m[1] - z) / l, eave * 0.32, 1.3, eave * 0.42, true, C.dark, 0.15);
        }
        p.tris(w, wall); p.tris(r, roofHex);
      },
      /** Opening panel standing `out` metres proud of a wall point, facing (nx, nz). y = sill. */
      window(x, z, nx, nz, y, w, h, arched, hex, out = 0.06) {
        const s = new THREE.Shape(), hw = w / 2;
        s.moveTo(-hw, 0); s.lineTo(hw, 0);
        if (arched) { s.lineTo(hw, h - hw); s.absarc(0, h - hw, hw, 0, Math.PI, false); } else { s.lineTo(hw, h); s.lineTo(-hw, h); }
        s.closePath();
        p.add(new THREE.ShapeGeometry(s, 5), hex, at(x + nx * out, y, z + nz * out).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz))));
      },
      disc(r, hex, x, y, z, nx, nz, out) {
        p.add(new THREE.CircleGeometry(r, 20), hex, at(x + nx * out, y, z + nz * out).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz))));
      },
      /** Scaled body-space helper for statues: limbs get spherical joints, rods flat ends. */
      figure(k, x, y, z, hex) {
        const v = ([a, b, c]) => [x + a * k, y + b * k, z + c * k];
        const ball = (r, a, b, c) => p.ball(r * k, hex, ...v([a, b, c]));
        const rod = (a, b, ra, rb) => p.limb(v(a), v(b), ra * k, rb * k, hex, 8);
        return { ball, rod, limb(a, b, ra, rb) { rod(a, b, ra, rb); ball(ra * 0.98, ...a); ball(rb * 0.98, ...b); } };
      },
      merge() {
        const g = new THREE.BufferGeometry();
        const pos = new Float32Array(size), nor = new Float32Array(size), col = new Float32Array(size);
        for (const [o, a, n, cr, cg, cb] of chunks) {
          pos.set(a, o); nor.set(n, o);
          for (let i = o; i < o + a.length; i += 3) { col[i] = cr; col[i + 1] = cg; col[i + 2] = cb; }
        }
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        g.computeBoundingSphere();
        return g;
      },
    };
    return p;
  }
  /** Sign of the ring's area in (x, z); +1 means a -> b -> up faces inward. */
  function winding(ring) {
    let a = 0;
    ring.forEach((v, i) => { const w = ring[(i + 1) % ring.length]; a += v[0] * w[1] - w[0] * v[1]; });
    return a < 0 ? -1 : 1;
  }
  return { parts };
}
