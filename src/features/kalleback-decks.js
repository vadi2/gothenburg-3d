// Kallebäck: the two garage decks between the high slabs, with gardens on top, and the wall round the parking deck by the towers.
// Places and sizes off the city's aerial photo of 2025, where both gardens lie in the shade: slabs in a grid, a small green roof on the east side.
// What grows there, all heights and the posts under the roofs are guesses. See docs/reference/kalleback-yards.md.
import { BoxGeometry, Color, ConeGeometry, Float32BufferAttribute, IcosahedronGeometry, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const HALF = [14, 12.5], TILT = (3.4 * Math.PI) / 180; // m; as the slabs lie, counter-clockwise from east
const GARDENS = [[2502, 2547], [2519.3, 2594]], HUT = 9; // m from the middle to the small roof, to the east
// Corners of the parking deck, clockwise from the northwest, and which two parts of its east side are open.
const PARKING = [[2602.3, 2492.4], [2631.3, 2497.4], [2625.8, 2531.9], [2596.6, 2527]], EAST = 1, WAYS_IN = [[0.13, 0.31], [0.64, 0.8]];
const CONCRETE = '#a9a59b', SOIL = '#6a5a4b', SLAB = '#b9b4a8', SHEET = '#5f9684', POST = '#4a4d4c', LEAVES = ['#55703c', '#647f45'];

export default {
  name: 'kalleback-decks',
  order: 11, // before trees and yards: nothing of theirs may stand here
  init(ctx) {
    const parts = [];
    const add = (geo, colour, x, y, z, rot = 0) => {
      const g = (geo.index ? geo.toNonIndexed() : geo).rotateY(rot).translate(x, y, z), c = new Color(colour), n = g.attributes.position.count;
      g.deleteAttribute('uv');
      g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => c.toArray()[i % 3]), 3));
      parts.push(g);
    };

    for (const [cx, cz] of GARDENS) {
      const cos = Math.cos(TILT), sin = Math.sin(TILT), world = (x, z) => [cx + x * cos + z * sin, cz - x * sin + z * cos];
      const [w, d] = HALF, ring = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => world(x, z)), ground = ring.map(([x, z]) => ctx.heightAt(x, z));
      const top = Math.max(...ground) + 0.3, foot = Math.min(...ground) - 0.5;
      const box = (x, z, y0, y1, wide, deep, colour) => { const [a, b] = world(x, z); add(new BoxGeometry(wide, y1 - y0, deep), colour, a, (y0 + y1) / 2, b, TILT); };
      box(0, 0, foot, top, 2 * w, 2 * d, CONCRETE);
      box(0, 0, top, top + 0.03, 2 * w - 0.6, 2 * d - 0.6, SOIL);
      for (const e of [-1, 1]) { box(e * (w - 0.15), 0, top, top + 0.35, 0.3, 2 * d, CONCRETE); box(0, e * (d - 0.15), top, top + 0.35, 2 * w, 0.3, CONCRETE); }
      for (let i = 0; i < 9; i++) for (let k = 0; k < 8; k++) {
        const x = i * 3 - 12, z = k * 3 - 10.5, kind = (i * 7 + k * 11) % 5;
        if (Math.hypot(x - HUT, z) < 2.8) continue;
        box(x, z, top, top + 0.08, 1.3, 1.3, SLAB);
        if (kind < 3 && i < 8) { const [a, b] = world(x + 1.5, z); add(new IcosahedronGeometry(0.4 + kind * 0.12, 1), LEAVES[(i + k) % 2], a, top + 0.2, b, kind); }
      }
      for (const x of [HUT - 2, HUT + 2]) for (const z of [-2, 2]) box(x, z, top, top + 2.4, 0.14, 0.14, POST);
      box(HUT, 0, top + 2.4, top + 2.55, 4.6, 4.6, SHEET);
      const [a, b] = world(HUT, 0);
      add(new ConeGeometry(2.3 * Math.SQRT2, 0.8, 4, 1).rotateY(Math.PI / 4), SHEET, a, top + 2.95, b, TILT);
      ctx.addCollider(Float64Array.from(ring.flat()), 'landmark');
      (ctx.treeWalls ??= []).push({ r: [ring.flatMap(([x, z]) => [x * 10, -z * 10])], h: 40 }); // trees.js: no crown grows through them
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
    ctx.scene.add(mesh);
  },
};
