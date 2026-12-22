// Landmarks B: hand-built low-poly models on the hills and squares — Skansen Kronan,
// Masthuggskyrkan, Göteborgs domkyrka, Götaplatsen (Poseidon, the stairs and the four halls around it),
// the Gustaf II Adolf statue and a generic Ferris wheel.
// Footprints are measured from Overture (see public/credits.html). Each site is modelled in a local frame
// (metres, y = 0 at mean ground level, +x/+z rotated by `rot`) and merged into a single vertex-coloured mesh.
import { flatToXZArray, pointInRing } from '../core/geo.js';

const C = {
  granite: '#a39d90', graniteDark: '#7d786e', slate: '#4a4744', gold: '#e0ad3a', dark: '#26282b', wood: '#5a3a26',
  yellow: '#b8a37c', yellowDark: '#94805d', roofing: '#6f726e',
  brick: '#865145', brickDark: '#6d4339', tile: '#a8604a', copper: '#7fb8a2', ochre: '#e2cc88', trim: '#f1e8d0',
  bronze: '#7fa592', bronzeDark: '#7d9184', glass: '#33424d', cabGlass: '#3d4a55', rim: '#eceeec', spoke: '#d2d6d9', step: '#948e81', water: '#3f6f7c', spray: '#dfeaee', white: '#eef0ee', steel: '#d6dadd', red: '#c8473c',
};

// Surface pattern per palette colour, drawn in the fragment shader (0 = plain): brick courses, stone blocks,
// clay tiles, slate, seamed copper, plaster, planks, patinated bronze. From 9 up they only matter at night:
// lit windows, the wheel's running lights, lit water, gilding. 11 and 13 also move: ripples and falling water.
const KIND = {
  yellow: 1, yellowDark: 1, brick: 1, brickDark: 1, granite: 2, graniteDark: 2, step: 8, tile: 3, slate: 4, copper: 5, ochre: 6, trim: 6, wood: 7, bronze: 8, bronzeDark: 8, glass: 9, cabGlass: 9, rim: 10, spoke: 10, water: 11, gold: 12, spray: 13,
};
const KIND_OF = new Map(Object.entries(KIND).map(([k, v]) => [C[k], v]));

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
    const kit = createKit(THREE);
    const mat = surfaceMaterial(THREE, ctx.sky?.uniforms); // open undersides must still cast solid shadows
    const group = new THREE.Group();
    group.name = 'landmarks-city';
    ctx.scene.add(group);

    const { buildings } = await ctx.load('buildings');
    /** Remove the data building under (x, z); its true outline stays as our collider unless it is not `solid`. */
    const replace = (x, z, solid = true) => {
      const i = buildings.findIndex((b) => {
        const p = b.r[0];
        return Math.abs(p[0] / 10 - x) < 80 && Math.abs(-p[1] / 10 - z) < 80 && pointInRing(x, z, flatToXZArray(p));
      });
      if (i < 0) { console.warn(`[landmarks-city] no building at ${x},${z}`); return null; }
      const [b] = buildings.splice(i, 1);
      const ring = flatToXZArray(b.r[0]);
      if (solid) ctx.addCollider(ring, 'building', b);
      return ring;
    };

    /** Place one site. `ring` = flat world [x,z,...] outline used to find the ground level: its mean, or `level(mean, max)`. */
    const site = (name, x, z, rot, ring, build, level = (mean) => mean) => {
      let min = Infinity, max = -Infinity, sum = 0;
      for (let i = 0; i < ring.length; i += 2) { const h = ctx.heightAt(ring[i], ring[i + 1]); min = Math.min(min, h); max = Math.max(max, h); sum += h; }
      const ground = level(sum / (ring.length / 2), max);
      const parts = kit.parts(), cos = Math.cos(rot), sin = Math.sin(rot);
      const world = (lx, lz) => [x + lx * cos + lz * sin, z - lx * sin + lz * cos];
      /** Solid stone steps from a threshold at local (sx, sz), height `top`, down along (nx, nz) to the real ground. */
      parts.steps = (sx, sz, nx, nz, w, top, landing = 1.4) => {
        const RISE = 0.17, TREAD = 0.31, turn = Math.atan2(nx, nz);
        const low = (d) => Math.min(...[-w / 2, 0, w / 2].map((o) => ctx.heightAt(...world(sx + nx * d + nz * o, sz + nz * d - nx * o)))) - ground;
        let d = 0, y = top, run = landing;
        for (let i = 0; i < 45 && y > low(d + run) + 0.04; i++) {
          const foot = low(d + run) - 0.6, mid = d + run / 2;
          parts.add(new THREE.BoxGeometry(w, y - foot, run), i % 2 ? C.granite : C.step, new THREE.Matrix4().makeRotationY(turn).setPosition(sx + nx * mid, (y + foot) / 2, sz + nz * mid));
          d += run; run = TREAD; y -= RISE;
        }
        if (top - y < 0.3) return;
        for (const o of [-w / 2 + 0.12, w / 2 - 0.12]) { // handrails
          const at = (q, h) => [sx + nx * q + nz * o, h, sz + nz * q - nx * o], a = at(landing, top + 0.95), b = at(d, y + RISE + 0.95);
          parts.limb(a, b, 0.04, 0.04, C.dark, 5); parts.limb(at(0.1, top + 0.95), a, 0.04, 0.04, C.dark, 5);
          for (const [q, h] of [[landing, top], [(landing + d) / 2, (top + y + RISE) / 2], [d - 0.1, y + RISE]]) parts.limb(at(q, h - 0.1), at(q, h + 0.95), 0.03, 0.03, C.dark, 5);
        }
        ctx.addCollider(Float64Array.from([[0, -1], [d, -1], [d, 1], [0, 1]].flatMap(([q, o]) => world(sx + nx * q + nz * o * w / 2, sz + nz * q - nx * o * w / 2))), 'landmark');
      };
      /** Where a path runs close by: a landing in front of the door with flights along the wall on the given sides (-1, 1). */
      parts.terrace = (sx, sz, nx, nz, half, depth, top, sides) => {
        const pt = (o, q) => [sx + nx * q + nz * o, sz + nz * q - nx * o];
        const corners = [pt(-half, 0), pt(half, 0), pt(half, depth), pt(-half, depth)].map(([a, b]) => world(a, b));
        const foot = Math.min(...corners.map(([a, b]) => ctx.heightAt(a, b))) - ground - 0.6, [mx, mz] = pt(0, depth / 2);
        parts.add(new THREE.BoxGeometry(half * 2, top - foot, depth), C.granite, new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz)).setPosition(mx, (top + foot) / 2, mz));
        const rail = (a, b) => { const [ax, az] = pt(...a), [bx, bz] = pt(...b); parts.limb([ax, top + 0.95, az], [bx, top + 0.95, bz], 0.04, 0.04, C.dark, 5); };
        rail([-half, depth - 0.12], [half, depth - 0.12]);
        for (const e of [-1, 1]) {
          if (sides.includes(e)) parts.steps(...pt(e * half, depth / 2), nz * e, -nx * e, depth, top, 0.31);
          else rail([e * half, 0.1], [e * half, depth - 0.12]);
        }
        ctx.addCollider(Float64Array.from(corners.flat()), 'landmark');
      };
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
    replace(744, 1143, false); replace(787, 1103, false); // entrance canopies: rebuilt as roofs on columns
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

/** Lambert plus procedural masonry and roofing. Patterns fade out before they get smaller than a pixel. */
function surfaceMaterial(THREE, sky) {
  const zero = { value: 0 }, night = sky?.night ?? zero, time = sky?.time ?? zero, rain = sky?.rain ?? zero, horizon = sky?.horizon ?? { value: new THREE.Vector3(0.7, 0.8, 0.9) };
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uNight = night; s.uniforms.uClock = time; s.uniforms.uRain = rain; s.uniforms.uHorizon = horizon;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aKind;\nvarying vec2 vSurf; varying vec3 vSpot; varying float vWall; flat varying float vKind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        // u runs level along the face, v up its slope, both in metres
        vec3 sT = abs(normal.y) > 0.999 ? vec3(1.0, 0.0, 0.0) : normalize(vec3(normal.z, 0.0, -normal.x));
        vSurf = vec2(dot(position, sT), dot(position, cross(normal, sT))); vKind = aKind;
        vSpot = position; vWall = min(0.55 - 0.5 * normal.y, 0.7); // lit from below`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${SURFACE_PARS}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = surface(diffuseColor.rgb);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (uNight > 0.0) totalEmissiveRadiance += uNight * nightLight(diffuseColor.rgb);')
      .replace('#include <opaque_fragment>', 'outgoingLight = wetLook(outgoingLight, normal, normalize(vViewPosition), (normal * mat3(viewMatrix)).y);\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'landmarks-city-surface';
  return mat;
}

const SURFACE_PARS = /* glsl */ `
uniform float uNight, uClock, uRain;
uniform vec3 uHorizon;
varying vec2 vSurf; varying vec3 vSpot; varying float vWall; flat varying float vKind;
float sHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float sNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(sHash(i), sHash(i + vec2(1, 0)), f.x), mix(sHash(i + vec2(0, 1)), sHash(i + vec2(1, 1)), f.x), f.y);
}
// Line of width w every \`pitch\` metres; px = metres per pixel.
float sLine(float x, float pitch, float w, float px) {
  float d = abs(fract(x / pitch + 0.5) - 0.5) * pitch;
  return clamp(0.5 - (d - w * 0.5) / px, 0.0, 1.0) * (1.0 - smoothstep(0.2, 0.6, px / pitch));
}
vec3 sBlocks(vec3 c, vec2 p, vec2 size, float joint, float vary, vec3 mortar, vec2 px) {
  float row = floor(p.y / size.y), x = p.x + mod(row, 2.0) * size.x * 0.5;
  float fade = 1.0 - smoothstep(0.2, 0.6, px.y / size.y); // joints and tones vanish together, or upright joints alone make stripes
  float tone = (sHash(vec2(floor(x / size.x) + 57.0, row + 91.0)) - 0.5) * vary * fade;
  return mix(c * (1.0 + tone), mortar, 0.6 * max(sLine(x, size.x, joint, px.x) * fade, sLine(p.y, size.y, joint, px.y)));
}
vec3 surface(vec3 c) {
  int k = int(vKind + 0.5);
  if (k == 13 && sNoise(vec2(atan(vSpot.z, vSpot.x) * 40.0, length(vSpot.xz) * 5.0 - uClock * 9.0)) > 0.62) discard; // broken-up jets
  if (k == 0 || k > 8) return c;
  vec2 p = vSurf, px = max(fwidth(p), vec2(1e-4));
  c *= 0.91 + 0.18 * sNoise(p * 0.45 + 40.0); // weathering
  if (k == 1) return sBlocks(c, p, vec2(0.3, 0.1), 0.016, 0.3, c * 0.8 + 0.09, px);
  if (k == 2) return sBlocks(c * (0.94 + 0.12 * sNoise(p * 6.0)), p, vec2(1.05, 0.48), 0.035, 0.3, c * 0.5, px);
  if (k == 3) return c * (1.0 - 0.34 * sLine(p.y, 0.36, 0.08, px.y) - 0.2 * sLine(p.x, 0.24, 0.05, px.x));
  if (k == 4) return sBlocks(c, p, vec2(0.36, 0.3), 0.03, 0.3, c * 0.5, px);
  if (k == 5) return c * (1.0 - 0.3 * sLine(p.x, 0.62, 0.06, px.x)) * (0.9 + 0.2 * sNoise(vec2(p.x * 2.2, p.y * 0.3) + 9.0));
  if (k == 7) return c * (1.0 - 0.4 * sLine(p.x, 0.22, 0.03, px.x));
  if (k == 8) return c * (0.9 + 0.2 * sNoise(p * 3.0 + 7.0));
  return c;
}
// Water mirrors the sky more the lower you look. In rain stone darkens, and level stone shines.
vec3 wetLook(vec3 c, vec3 n, vec3 v, float up) {
  int k = int(vKind + 0.5);
  float facing = clamp(dot(n, v), 0.0, 1.0), glance = pow(1.0 - facing, 4.0);
  if (k == 11) {
    float d = length(vSpot.xz), t = uClock;
    float w = sin((d - 3.7) * 16.0 - t * 5.0) * exp(-abs(d - 3.7) * 1.6) + 1.3 * (sNoise(vSpot.xz * 2.6 + t * 0.7) + sNoise(vSpot.zx * 4.1 - t * 0.9) - 1.0);
    return mix(c * (1.0 + 0.25 * w), pow(uHorizon, vec3(2.2)), clamp(0.1 + 0.6 * glance + 0.16 * w, 0.0, 0.8) * (1.0 - 0.8 * uNight));
  }
  if (uRain <= 0.0 || k == 9 || k > 10) return c;
  float level = smoothstep(0.6, 0.95, up);
  return c * mix(1.0, mix(0.86, 0.62, level), uRain) + uRain * level * pow(uHorizon, vec3(2.2)) * (0.04 + 0.5 * glance);
}
// After dark: floodlights at the foot of the walls, lit windows, and lights running round the wheel.
vec3 nightLight(vec3 c) {
  int k = int(vKind + 0.5);
  if (k == 0) return vec3(0.0);
  if (k == 9) return vec3(0.95, 0.40, 0.10) * 0.8;
  if (k == 10) {
    float a = atan(vSpot.y, vSpot.x) / 6.2832, q = a * 3.0 - length(vSpot.xy) * 0.02 - uClock * 0.08;
    vec3 h = 0.5 + 0.5 * cos(6.2832 * (q + vec3(0.0, 0.33, 0.67)));
    return 0.9 * mix(vec3(1.0, 0.7, 0.35), h * h, 0.85);
  }
  if (k == 11) return vec3(0.03, 0.22, 0.27);
  if (k == 13) return vec3(0.35, 0.5, 0.52);
  float reach = 0.22 + 0.78 * exp(-max(vSpot.y, 0.0) / 11.0);
  return c * (k == 12 ? vec3(0.9, 0.7, 0.45) : (k == 8 ? vec3(0.62, 0.58, 0.48) : vec3(0.9, 0.62, 0.34)) * reach * vWall);
}
`;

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
        chunks.push([size, a, g.attributes.normal.array, color.r, color.g, color.b, KIND_OF.get(hex) ?? 0]);
        size += a.length;
      },
      tris(list, hex, matrix = null) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3));
        p.add(g, hex, matrix, true);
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
          // Closed ends: overhangs need an underside, ledges a top.
          if (i > 0 && k > 0) { const O = [ring[0][0], y0, ring[0][1]], Q = [topRing[0][0], y1, topRing[0][1]]; if (s < 0) out.push(...O, ...B, ...A, ...Q, ...D, ...T); else out.push(...O, ...A, ...B, ...Q, ...T, ...D); }
        }
        p.tris(out, hex);
      },
      /** Upright walls and a flat top on any simple ring. */
      prism(ring, y0, y1, hex, topHex) {
        const w = [], t = [], s = winding(ring);
        ring.forEach((a, i) => {
          const b = ring[(i + 1) % ring.length], A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], T = [b[0], y1, b[1]], D = [a[0], y1, a[1]];
          if (s < 0) w.push(...A, ...B, ...T, ...A, ...T, ...D); else w.push(...B, ...A, ...D, ...B, ...D, ...T);
        });
        for (const f of THREE.ShapeUtils.triangulateShape(ring.map((v) => new THREE.Vector2(...v)), [])) {
          const [a, b, c] = f.map((i) => ring[i]), up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
          for (const v of up ? [a, b, c] : [a, c, b]) t.push(v[0], y1, v[1]);
        }
        p.tris(w, hex); p.tris(t, topHex);
      },
      /** Big flat-roofed brick hall: stone plinth down to y0, shallow brick strips, string course and coping. No strips where `bare(x, z)`. */
      hall(ring, y0, top, bare = () => false) {
        p.prism(p.grow(ring, 0.15), y0, 0.7, C.graniteDark, C.graniteDark);
        p.prism(ring, 0.7, top, C.yellow, C.roofing);
        ring.forEach((a, i) => {
          const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 4.6);
          if (n < 2) return;
          const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, turn = new THREE.Matrix4().makeRotationY(Math.atan2(-uz, ux));
          for (let k = 1; k < n; k++) {
            const x = a[0] + ux * (l * k) / n, z = a[1] + uz * (l * k) / n;
            if (!bare(x, z)) p.add(new THREE.BoxGeometry(0.9, top - 2.3, 0.7), C.yellow, turn.clone().setPosition(x, (top - 0.9) / 2, z));
          }
        });
        p.prism(p.grow(ring, 0.25), top - 1.6, top - 1.25, C.yellowDark, C.yellowDark);
        p.prism(p.grow(ring, 0.3), top - 0.1, top + 0.45, C.granite, C.roofing);
      },
      /** The ring moved outward by d metres, for plinths and cornices. */
      grow(ring, d) {
        const s = winding(ring) * d, n = ring.length;
        const out = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(-(b[1] - a[1]) / l) * s, ((b[0] - a[0]) / l) * s]; };
        return ring.map((v, i) => {
          const a = out(ring[(i + n - 1) % n], v), b = out(v, ring[(i + 1) % n]), k = 1 / Math.max(0.4, 1 + (a[0] * b[0] + a[1] * b[1]) / (d * d));
          return [v[0] + (a[0] + b[0]) * k, v[1] + (a[1] + b[1]) * k];
        });
      },
      /** Hipped roof over a convex ring, shrinking to `top` (0..1) of its size. */
      roof(ring, y0, y1, hex, top = 0) {
        const cx = ring.reduce((n, v) => n + v[0], 0) / ring.length, cz = ring.reduce((n, v) => n + v[1], 0) / ring.length;
        const up = ring.map(([x, z]) => [cx + (x - cx) * top, cz + (z - cz) * top]);
        p.walls(ring, y0, y1, hex, up);
      },
      /** Rectangular hall with a pitched roof; ridge runs along 'x' or 'z'. */
      gable(x0, x1, z0, z1, y0, eave, ridge, along, wall, roofHex) {
        p.block(x0, x1, y0, eave, z0, z1, wall);
        const X = along === 'x', u0 = X ? x0 : z0, u1 = X ? x1 : z1, v0 = X ? z0 : x0, v1 = X ? z1 : x1, vm = (v0 + v1) / 2;
        const P = (u, y, v) => (X ? [u, y, v] : [v, y, u]);
        const tri = (a, b, c) => (X ? [...a, ...b, ...c] : [...a, ...c, ...b]);
        p.tris([...tri(P(u0, eave, v0), P(u0, eave, v1), P(u0, ridge, vm)), ...tri(P(u1, eave, v1), P(u1, eave, v0), P(u1, ridge, vm))], wall);
        const o = 0.4, drop = (o * (ridge - eave)) / (vm - v0), a = u0 - o, b = u1 + o, e = eave - drop + 0.12, t = ridge + 0.12; // small overhang
        const both = (i, j, k) => [...tri(i, j, k), ...tri(i, k, j)]; // seen from below too, at the overhang
        p.tris([
          ...both(P(a, e, v1 + o), P(b, e, v1 + o), P(b, t, vm)), ...both(P(a, e, v1 + o), P(b, t, vm), P(a, t, vm)),
          ...both(P(b, e, v0 - o), P(a, e, v0 - o), P(a, t, vm)), ...both(P(b, e, v0 - o), P(a, t, vm), P(b, t, vm)),
        ], roofHex);
      },
      /** Half-elliptical choir bulging towards +x from (x, z), with a half-cone roof. */
      apse(x, z, rz, rx, y0, eave, top, wall, roofHex, frame) {
        const n = 7, w = [], r = [], pt = (i, k) => { const a = -Math.PI / 2 + (i / n) * Math.PI; return [x + Math.cos(a) * rx * k, z + Math.sin(a) * rz * k]; };
        for (let i = 0; i < n; i++) {
          const a = pt(i, 1), b = pt(i + 1, 1), c = pt(i, 1.04), d = pt(i + 1, 1.04);
          w.push(b[0], y0, b[1], a[0], y0, a[1], a[0], eave, a[1], b[0], y0, b[1], a[0], eave, a[1], b[0], eave, b[1]);
          r.push(d[0], eave, d[1], c[0], eave, c[1], x, top, z, c[0], eave, c[1], d[0], eave, d[1], x, eave, z);
          const m = pt(i + 0.5, 0.985), l = Math.hypot(m[0] - x, m[1] - z);
          if (i % 2) p.window(m[0], m[1], (m[0] - x) / l, (m[1] - z) / l, eave * 0.32, 1.3, eave * 0.42, true, C.glass, 0.15, frame, 3);
        }
        p.tris(w, wall); p.tris(r, roofHex);
      },
      /** Opening panel standing `out` metres proud of a wall point, facing (nx, nz). y = sill. */
      window(x, z, nx, nz, y, w, h, arched, hex, out = 0.06, frame = null, bars = 0) {
        const s = new THREE.Shape(), hw = w / 2;
        s.moveTo(-hw, 0); s.lineTo(hw, 0);
        if (arched) { s.lineTo(hw, h - hw); s.absarc(0, h - hw, hw, 0, Math.PI, false); } else { s.lineTo(hw, h); s.lineTo(-hw, h); }
        s.closePath();
        p.add(new THREE.ShapeGeometry(s, 5), hex, at(x + nx * out, y, z + nz * out).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz))));
        if (!frame) return;
        // Raised surround (front, reveal, outer edge) and flat glazing bars.
        const put = at(x + nx * out, y, z + nz * out).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz)));
        const F = 0.24, D = 0.16, line = (e) => {
          const l = [[hw + e, -e]];
          if (arched) for (let i = 0; i <= 6; i++) { const q = (i / 6) * Math.PI; l.push([Math.cos(q) * (hw + e), h - hw + Math.sin(q) * (hw + e)]); } else l.push([hw + e, h + e], [-hw - e, h + e]);
          return [...l, [-hw - e, -e], l[0]];
        };
        const inn = line(0), ext = line(F), t = [], quad = (a, b, c, d) => t.push(...a, ...b, ...c, ...a, ...c, ...d);
        for (let i = 0; i + 1 < inn.length; i++) {
          const [a, b, c, d] = [inn[i], inn[i + 1], ext[i + 1], ext[i]];
          quad([...d, D], [...c, D], [...b, D], [...a, D]);
          quad([...a, D], [...b, D], [...b, 0], [...a, 0]);
          quad([...d, -0.5], [...c, -0.5], [...c, D], [...d, D]); // rooted in the wall, which may lean back
        }
        p.tris(t, frame, put);
        if (!bars) return;
        const g = [], bar = (x0, x1, y0, y1) => quad2(g, x0, x1, y0, y1, 0.04);
        bar(-0.05, 0.05, 0, h - 0.02);
        for (let i = 1; i <= bars; i++) { const v = ((h - (arched ? hw : 0)) * i) / (bars + (arched ? 0 : 1)); bar(-hw, hw, v - 0.05, v + 0.05); }
        p.tris(g, frame, put);
      },
      disc(r, hex, x, y, z, nx, nz, out) {
        p.add(new THREE.CircleGeometry(r, 20), hex, at(x + nx * out, y, z + nz * out).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz))));
      },
      /** Smooth organic tube through [x, y, z, ru, rv] sections; `ref` is the axis that rv points along. */
      loft(sections, hex, ref = 'z', sides = 10) {
        const V = (q) => new THREE.Vector3(...q), pts = sections.map(V), curve = new THREE.CatmullRomCurve3(pts), n = (pts.length - 1) * 3;
        const R = V(ref === 'z' ? [0, 0, 1] : ref === 'y' ? [0, 1, 0] : [1, 0, 0]), pos = [], idx = [], c = new THREE.Vector3();
        const cap = (q) => pos.push(q.x, q.y, q.z);
        for (let i = 0; i <= n; i++) {
          const t = i / n, f = t * (pts.length - 1), k = Math.min(Math.floor(f), pts.length - 2), w = f - k, e = w * w * (3 - 2 * w);
          const ru = sections[k][3] + (sections[k + 1][3] - sections[k][3]) * e, rv = sections[k][4] + (sections[k + 1][4] - sections[k][4]) * e;
          const T = curve.getTangent(t), U = T.clone().cross(R).normalize(), W = U.clone().cross(T);
          curve.getPoint(t, c);
          if (!i) cap(c.clone().addScaledVector(T, -Math.min(ru, rv) * 0.5));
          for (let j = 0; j < sides; j++) { const q = (j / sides) * Math.PI * 2; cap(c.clone().addScaledVector(U, Math.cos(q) * ru).addScaledVector(W, Math.sin(q) * rv)); }
          if (i === n) cap(c.clone().addScaledVector(T, Math.min(ru, rv) * 0.5));
        }
        const last = (n + 1) * sides + 1;
        for (let j = 0; j < sides; j++) {
          const j1 = (j + 1) % sides;
          idx.push(0, 1 + j, 1 + j1, last, last - sides + j1, last - sides + j);
          for (let i = 0; i < n; i++) { const a = 1 + i * sides + j, b = 1 + i * sides + j1; idx.push(a, a + sides, b, b, a + sides, b + sides); }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        p.add(g, hex);
      },
      /** Scaled body-space helper for statues: limbs get spherical joints, rods flat ends. */
      figure(k, x, y, z, hex) {
        const v = ([a, b, c]) => [x + a * k, y + b * k, z + c * k];
        const ball = (r, a, b, c) => p.ball(r * k, hex, ...v([a, b, c]));
        const rod = (a, b, ra, rb) => p.limb(v(a), v(b), ra * k, rb * k, hex, 8);
        return {
          ball, rod,
          loft: (list, ref) => p.loft(list.map(([a, b, c, ru, rv]) => [...v([a, b, c]), ru * k, rv * k]), hex, ref),
          fin(a, b, c, d) { const [A, B, D, E] = [a, b, c, d].map(v); p.tris([...A, ...B, ...D, ...A, ...D, ...E, ...A, ...D, ...B, ...A, ...E, ...D], hex); },
          bowl(profile, a, b, c) { p.lathe(profile.map(([q, h]) => [q * k, h * k]), 14, hex, ...v([a, b, c])); },
          limb(a, b, ra, rb) { rod(a, b, ra, rb); ball(ra * 0.98, ...a); ball(rb * 0.98, ...b); },
        };
      },
      merge() {
        const g = new THREE.BufferGeometry();
        const pos = new Float32Array(size), nor = new Float32Array(size), col = new Float32Array(size), kind = new Uint8Array(size / 3);
        for (const [o, a, n, cr, cg, cb, k] of chunks) {
          if (k) kind.fill(k, o / 3, (o + a.length) / 3);
          pos.set(a, o); nor.set(n, o);
          for (let i = o; i < o + a.length; i += 3) { col[i] = cr; col[i + 1] = cg; col[i + 2] = cb; }
        }
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
        g.computeBoundingSphere();
        return g;
      },
    };
    return p;
  }
  function quad2(out, x0, x1, y0, y1, z) { out.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z); }
  /** Sign of the ring's area in (x, z); +1 means a -> b -> up faces inward. */
  function winding(ring) {
    let a = 0;
    ring.forEach((v, i) => { const w = ring[(i + 1) % ring.length]; a += v[0] * w[1] - w[0] * v[1]; });
    return a < 0 ? -1 : 1;
  }
  return { parts };
}
