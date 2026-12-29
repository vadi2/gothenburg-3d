// Kallebäck: the garage decks between the high slabs, the paved court beside the long house, and the wall round the parking deck by the towers.
// Places and sizes off the city's aerial photo of 2025, where most of it lies in the shade of the slabs (the pale spots there are sunlight off their windows).
// What grows there, all heights and the posts under the roofs are guesses. See docs/reference/kalleback-yards.md.
import { BoxGeometry, Color, ConeGeometry, Float32BufferAttribute, IcosahedronGeometry, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COURT, TILT, corners, slabFrame } from '../yards/kalleback-court.js';
import { slim } from '../yards/slim.js';

// Middle, and half the size, m. floor: its colour; hut: from the middle to a small square roof, and its colour. beds: [x, z, half wide, half deep] from the middle, with shrubs; wood: the same, a floor of planks; pen: a low edge round sand.
const GREEN = '#5f9684', GARDEN = { half: [14, 12.5], hut: [9, 0, GREEN], beds: [[0, -11.4, 12.5, 0.7], [-13, 0.8, 0.6, 11]], floor: '#7f7668' }, DECKS = [
  { at: [2502, 2547], ...GARDEN },
  { at: [2519.3, 2594], ...GARDEN },
  { at: [2538.7, 2642], ...GARDEN },
  { at: [2584, 2758], half: [15.5, 11.3], hut: [6.6, 1.5, '#7d8583'], beds: [[-9.5, 2, 3, 5], [0, -9.8, 13, 0.8]] },
  { at: [2597.8, 2807], half: [15, 13.8], hut: [11.2, 1.5, GREEN], beds: [[-0.4, 0.4, 4, 1.6], [14.2, 0, 0.5, 12]] },
  { at: [2617.3, 2853.5], half: [15.5, 12.4], wood: [[-10.6, 0.8, 1.4, 7.6]], pen: [-0.8, -3.4, 5.3, 5.3] },
];
// Corners of the parking deck, clockwise from the northwest, and which two parts of its east side are open.
const PARKING = [[2602.3, 2492.4], [2631.3, 2497.4], [2625.8, 2531.9], [2596.6, 2527]], EAST = 1, WAYS_IN = [[0.13, 0.31], [0.64, 0.8]];
const CONCRETE = '#a9a59b', FLOOR = '#96938d', SOIL = '#6a5a4b', POST = '#4a4d4c', PLANKS = '#a5795c', SAND = '#b9a88a', ROOF = '#3f4346', LEAVES = ['#55703c', '#647f45'];

export default {
  name: 'kalleback-decks',
  order: 11, // before trees and yards: nothing of theirs may stand here
  init(ctx) {
    const parts = [];
    const add = (geo, colour, x, y, z, rot = 0) => {
      const g = (geo.index ? geo.toNonIndexed() : geo).rotateY(rot).translate(x, y, z), c = new Color(colour), n = g.attributes.position.count;
      g.deleteAttribute('uv');
      g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n }, () => c.toArray()).flat(), 3));
      parts.push(g);
    };

    /** What is built on a level floor round `at`, turned like the slabs: box(x, z, y0, y1, wide, deep, colour) in metres from the middle, and shrubs in a bed. */
    const plot = (at, [w, d]) => {
      const world = slabFrame(at);
      const ring = corners([0, 0, w, d]).map(([x, z]) => world(x, z)), ground = ring.map(([x, z]) => ctx.heightAt(x, z));
      const box = (x, z, y0, y1, wide, deep, colour) => { const [a, b] = world(x, z); add(new BoxGeometry(wide, y1 - y0, deep), colour, a, (y0 + y1) / 2, b, TILT); };
      const shrubs = ([x, z, wide, deep], y) => {
        box(x, z, y, y + 0.12, 2 * wide, 2 * deep, SOIL);
        const nx = Math.max(1, Math.round(wide / 0.7)), nz = Math.max(1, Math.round(deep / 0.7));
        for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
          const luck = ((i * 7 + k * 11) % 5) / 5, [a, b] = world(x + wide * ((2 * i + 1) / nx - 1), z + deep * ((2 * k + 1) / nz - 1));
          add(new IcosahedronGeometry(0.42 + 0.22 * luck, 1), LEAVES[(i + k) % 2], a, y + 0.35, b, 6 * luck);
        }
      };
      return { world, ring, box, shrubs, low: Math.min(...ground), high: Math.max(...ground) };
    };
    const wall = (ring) => {
      ctx.addCollider(Float64Array.from(ring.flat()), 'landmark');
      (ctx.treeWalls ??= []).push({ r: [ring.flatMap(([x, z]) => [x * 10, -z * 10])], h: 40 }); // trees.js: no crown grows through them
    };

    for (const { at, half: [w, d], hut, beds = [], wood = [], pen, floor = FLOOR } of DECKS) {
      const { world, ring, box, shrubs, low, high } = plot(at, [w, d]), top = high + 0.3;
      box(0, 0, low - 0.5, top, 2 * w, 2 * d, CONCRETE);
      box(0, 0, top, top + 0.03, 2 * w - 0.6, 2 * d - 0.6, floor);
      for (const e of [-1, 1]) { box(e * (w - 0.15), 0, top, top + 0.35, 0.3, 2 * d, CONCRETE); box(0, e * (d - 0.15), top, top + 0.35, 2 * w, 0.3, CONCRETE); }
      for (const bed of beds) shrubs(bed, top);
      for (const [x, z, a, b] of wood) box(x, z, top, top + 0.15, 2 * a, 2 * b, PLANKS);
      if (pen) {
        const [x, z, a, b] = pen;
        box(x, z, top, top + 0.06, 2 * a, 2 * b, SAND);
        for (const e of [-1, 1]) { box(x + e * a, z, top, top + 0.3, 0.16, 2 * b, PLANKS); box(x, z + e * b, top, top + 0.3, 2 * a, 0.16, PLANKS); }
      }
      if (hut) {
        const [hx, hz, sheet] = hut, [a, b] = world(hx, hz);
        for (const x of [hx - 2, hx + 2]) for (const z of [hz - 2, hz + 2]) box(x, z, top, top + 2.4, 0.14, 0.14, POST);
        box(hx, hz, top + 2.4, top + 2.55, 4.6, 4.6, sheet);
        add(new ConeGeometry(2.3 * Math.SQRT2, 0.8, 4, 1).rotateY(Math.PI / 4), sheet, a, top + 2.95, b, TILT);
      }
      wall(ring);
    }

    { // the court: its paving is in yards/kalleback-court.js, here what stands on it
      const { at, half, roof, planters, shrubs } = COURT, p = plot(at, half);
      const y = (x, z) => ctx.heightAt(...p.world(x, z));
      for (const [x, z, wide, deep] of shrubs) for (let n = Math.round(deep / 0.7), k = 0; k < n; k++) { // in short pieces that follow the ground
        const at = z + deep * ((2 * k + 1) / n - 1);
        p.shrubs([x, at, wide, deep / n], y(x, at) + 0.04);
      }
      for (const [x, z] of planters) { const f = y(x, z); p.box(x, z, f - 0.2, f + 0.5, 2.4, 2.4, CONCRETE); p.shrubs([x, z, 1.05, 1.05], f + 0.45); wall(corners([x, z, 1.2, 1.2]).map(([a, b]) => p.world(a, b))); }
      const [rx, rz, rw, rd] = roof, foot = y(rx, rz);
      p.box(rx, rz, foot + 2.5, foot + 2.65, 2 * rw, 2 * rd, ROOF);
      for (const a of [-1, 0, 1]) for (const b of [-1, 1]) {
        const x = rx + a * (rw - 0.2), z = rz + b * (rd - 0.2), f = y(x, z);
        p.box(x, z, f - 0.3, foot + 2.5, 0.14, 0.14, POST);
        wall(corners([x, z, 0.1, 0.1]).map(([i, k]) => p.world(i, k)));
      }
    }

    PARKING.forEach(([ax, az], i) => {
      const [bx, bz] = PARKING[(i + 1) % 4], n = 16, rot = -Math.atan2(bz - az, bx - ax), long = Math.hypot(bx - ax, bz - az) / n;
      for (let k = 0; k < n; k++) { // short pieces that follow the ground
        const t = (k + 0.5) / n;
        if (i === EAST && WAYS_IN.some(([from, to]) => t > from && t < to)) continue;
        const x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ctx.heightAt(x, z), dx = Math.cos(rot) * long / 2, dz = -Math.sin(rot) * long / 2, nx = 0.13 * Math.sin(rot), nz = 0.13 * Math.cos(rot);
        add(new BoxGeometry(long + 0.02, 1.7, 0.26), CONCRETE, x, y + 0.05, z, rot);
        ctx.addCollider(Float64Array.of(x - dx - nx, z - dz - nz, x + dx - nx, z + dz - nz, x + dx + nx, z + dz + nz, x - dx + nx, z - dz + nz), 'landmark');
      }
    });

    const mesh = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true }));
    mesh.name = 'kalleback-decks';
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(slim(mesh));
  },
};
