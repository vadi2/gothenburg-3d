// Kallebäck's building site: hoarding, heaps of gravel, containers and cabins, the raised beds on the paving east of it and the growing boxes in the courtyard behind them.
// What grows in all those beds: yards/court-rows.js.
// Places off the aerial photo of 2025, heights and colours of the walls guessed. Its ground is in yards/kalleback-site.js, drawn by pitches.js. The last containers and heaps stand in the works yard in Skår, 2170, 1800,
// and a table and a parasol in the yard of the home in Överås, 2442, 790: yards/overas-home.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FREE_STAIR } from '../buildings/districts/kalleback-hill.js';
import { corners } from '../yards/kalleback-court.js';
import { GROWING } from '../yards/court-rows.js';
import { BEDS, CABINS, CONTAINERS, GOODS, HEAPS, SITE } from '../yards/kalleback-site.js';
import { PARASOL, SEAT, TABLE } from '../yards/overas-home.js';
import { goods, KINDS, models } from './terrain-yards.js';

const { BoxGeometry, Color, ConeGeometry, Float32BufferAttribute, InstancedMesh, Mesh, MeshLambertMaterial, Object3D, Quaternion, Vector3 } = THREE;

const BOARDS = '#b3a88f', GRAVEL = ['#7c776b', '#756c5d'], CABIN = '#bdbeb8', STEEL = '#777b7d', BLOCKS = '#6f675c', RUST = '#8b5a3c', SOIL = '#5f5143', PLANKS = '#a08a68', LINEN = '#e9e7e0', WICKER = '#4d443c';
const PIECE = 2.4, HIGH = 2; // m, of the hoarding
const PLACES = [['kalleback-site', (z) => z > 2400], ['skar-works-yard', (z) => z <= 2400 && z > 1200], ['overas-home', (z) => z <= 1200]]; // far apart, each drawn only when it is in sight

export default {
  name: 'kalleback-site',
  order: 21, // the hoarding leaves the ways in free: after the roads
  init(ctx) {
    const parts = [];
    const add = (geo, colour, x, y, z, rot, tone = 1) => {
      const g = (geo.index ? geo.toNonIndexed() : geo).rotateY(rot).translate(x, y, z), c = new Color(colour).multiplyScalar(tone).toArray();
      g.deleteAttribute('uv');
      g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3));
      parts.push(g);
    };
    /** Nobody rides through here. Returns the lowest and the highest ground under it. */
    const stand = (x, z, rot, long, deep) => {
      const c = Math.cos(rot), s = Math.sin(rot), ring = corners([0, 0, long / 2, deep / 2]).map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]), ground = ring.map(([a, b]) => ctx.heightAt(a, b));
      ctx.addCollider(Float64Array.from(ring.flat()), 'landmark');
      return [Math.min(...ground), Math.max(...ground)];
    };
    ctx.addCollider(Float64Array.from(FREE_STAIR.ring, (v, i) => (i % 2 ? -v : v)), 'building');
    /** Whole ones off terrain-yards.js, in its worn paint: [x, y, z, turn, colour, the way up: [x, y, z]]. */
    const model = models(THREE), paint = goods(THREE, 1200);
    const put = (name, shape, places) => {
      const mesh = new InstancedMesh(shape, paint, places.length), at = new Object3D(), UP = new Vector3(0, 1, 0), lean = new Quaternion();
      for (const [i, [x, y, z, turn, colour, up]] of places.entries()) {
        at.position.set(x, y, z); at.rotation.set(0, turn, 0);
        if (up) at.quaternion.premultiply(lean.setFromUnitVectors(UP, new Vector3(...up).normalize()));
        at.updateMatrix(); mesh.setMatrixAt(i, at.matrix); mesh.setColorAt(i, new Color(colour));
      }
      mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      ctx.scene.add(mesh);
    };

    SITE.forEach(([ax, az], i) => {
      const [bx, bz] = SITE[(i + 1) % SITE.length], long = Math.hypot(bx - ax, bz - az), n = Math.round(long / PIECE), rot = -Math.atan2(bz - az, bx - ax);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, road = ctx.nearestRoad(x, z, 8);
        if (!road || road.dist > road.seg.width / 2 + PIECE / 2 + 0.3) {
          const [low, foot] = stand(x, z, rot, long / n, 0.08), tone = 0.88 + 0.2 * Math.abs(Math.sin(12.9 * (i + 1) * (k + 1))), c = Math.cos(rot), s = Math.sin(rot);
          add(new BoxGeometry(long / n - 0.02, HIGH + foot - low + 0.3, 0.05), BOARDS, x, (foot + HIGH + low - 0.3) / 2, z, rot, tone);
          add(new BoxGeometry(long / n, 0.07, 0.12), BOARDS, x, foot + HIGH, z, rot, 0.7);
          for (const u of [-0.5, 0]) add(new BoxGeometry(0.07, HIGH + foot - low + 0.25, 0.09), BOARDS, x + (u * long / n) * c, (foot + HIGH + low - 0.3) / 2, z - (u * long / n) * s, rot, 0.72); // posts
        }
      }
    });
    for (const [i, [x, z, reach, high]] of HEAPS.entries()) {
      const g = new ConeGeometry(reach, high + 0.8, 14, 4), p = g.attributes.position, y = ctx.heightAt(x, z);
      for (let k = 0; k < p.count; k++) { // no two sides alike, and round at the top
        const a = Math.atan2(p.getX(k), p.getZ(k)), wide = 1 + 0.16 * Math.sin(2 * a + i) + 0.09 * Math.sin(5 * a + 2 * i), up = (p.getY(k) / (high + 0.8) + 0.5);
        p.setXYZ(k, p.getX(k) * wide, p.getY(k) - 0.25 * high * up * up, p.getZ(k) * wide);
      }
      g.computeVertexNormals();
      add(g, GRAVEL[i % 2], x, y + high / 2 - 0.4, z, i);
      ctx.addCollider(Float64Array.from({ length: 16 }, (_, k) => (k % 2 ? z - 0.6 * reach * Math.sin((k >> 1) * Math.PI / 4) : x + 0.6 * reach * Math.cos((k >> 1) * Math.PI / 4))), 'landmark');
    }
    for (const [kind, places] of Object.entries(GOODS)) put('skar-works-yard-' + kind, model[kind], places.map(([x, z, rot, colour = '#ffffff']) => {
      const { hx, hz } = KINDS[kind], c = Math.cos(rot), s = Math.sin(rot);
      stand(x, z, rot, 2 * hx, 2 * hz);
      const [g0, g1, g2, g3] = corners([0, 0, hx, hz]).map(([u, v]) => ctx.heightAt(x + u * c + v * s, z - u * s + v * c)); // it lies on these four
      const du = (g1 + g2 - g0 - g3) / (4 * hx), dv = (g2 + g3 - g0 - g1) / (4 * hz);
      return [x, (g0 + g1 + g2 + g3) / 4 - 0.03, z, rot, colour, [-du * c - dv * s, 1, du * s - dv * c]];
    }));
    const boxes = CONTAINERS.map(([x, z, rot, colour]) => { // on a slope partly dug in, partly on blocks
      const [low, high] = stand(x, z, rot, 6.06, 2.44), foot = Math.max(low + 0.35 * (high - low), high - 0.7);
      if (foot - low > 0.05) add(new BoxGeometry(5.7, foot - low + 0.3, 2.1), BLOCKS, x, (foot + low - 0.3) / 2 + 0.03, z, rot);
      return [x, foot, z, rot + Math.PI / 2, colour];
    });
    for (const [name, here] of PLACES) { const some = boxes.filter(([, , z]) => here(z)); if (some.length) put(name + '-containers', model.container, some); }
    { // two floors of nine cabins, a gallery with stairs before the upper doors
      const [x, z, rot] = CABINS, [low, foot] = stand(x, z, rot, 23, 8), c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
      const beam = (u, y, v, long, high, deep) => { const [a, b] = at(u, v); add(new BoxGeometry(long, high, deep), STEEL, a, foot + y, b, rot); };
      const [mx, mz] = at(0, -0.6);
      add(new BoxGeometry(22.4, foot - low + 0.3, 6.6), BLOCKS, mx, (foot + low - 0.3) / 2 + 0.03, mz, rot);
      put('kalleback-site-cabins', model.hut, Array.from({ length: 18 }, (_, k) => { const [a, b] = at((k % 9 - 4) * 2.52, -0.6); return [a, foot + (k < 9 ? 0 : 2.76), b, rot, CABIN]; }));
      stand(...at(12.8, 3.4), rot, 2.9, 1.1); // the stairs
      stand(...at(0, 4.55), rot, 2, 1.1); // and the steps up to the lower doors
      for (let k = 0; k < 4; k++) beam(0, -0.12 - 0.22 * k, 4.12 + 0.28 * k, 2, 0.06, 0.3);
      for (const y of [0.08, 2.76]) beam(0, y, 3.4, 22.6, 0.08, 1.15);
      for (const y of [3.3, 3.85]) beam(0, y, 3.94, 22.6, 0.05, 0.05);
      for (let k = 0; k < 10; k++) beam((k - 4.5) * 2.5, (3.65 + low - foot) / 2, 3.94, 0.06, 4.05 + foot - low, 0.06);
      for (let k = 0; k < 11; k++) beam(11.4 + 0.27 * k, 2.6 - 0.25 * k, 3.4, 0.28, 0.05, 1);
      for (const v of [2.88, 3.94]) { // a beam and a rail down each side of the steps
        for (const [y, high] of [[1.3, 0.2], [2.3, 0.05]]) { const [a, b] = at(12.75, v); add(new BoxGeometry(3.75, high, 0.05).rotateZ(-Math.atan2(0.25, 0.27)), STEEL, a, foot + y, b, rot); }
        for (const k of [0, 5, 10]) beam(11.4 + 0.27 * k, 3.05 - 0.25 * k, v, 0.05, 1, 0.05);
      }
    }
    for (const [line, wide] of BEDS) { // the edge follows the ground
      const spots = line.slice(1).flatMap(([bx, bz], i) => { const [ax, az] = line[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2); return Array.from({ length: n }, (_, k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]); }).concat([line.at(-1)]);
      const sides = [-1, 1].map((side) => spots.map(([x, z], i) => { // the outline, square at a bend
        const [a, b, c] = [spots[Math.max(0, i - 1)], [x, z], spots[Math.min(spots.length - 1, i + 1)]], unit = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return d ? [(q[0] - p[0]) / d, (q[1] - p[1]) / d] : null; };
        const u = unit(a, b) ?? unit(b, c), v = unit(b, c) ?? u, nx = -(u[1] + v[1]), nz = u[0] + v[0], k = (side * wide) / (nx * nx + nz * nz);
        return [x + nx * k, z + nz * k];
      }));
      const outline = [...sides[0], ...sides[1].reverse()], n = outline.length, y = outline.map(([x, z]) => ctx.heightAt(x, z)), wall = [], soil = [];
      const top = (i, up) => [outline[i][0], y[i] + up, outline[i][1]];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; wall.push(...top(i, -0.3), ...top(i, 0.24), ...top(j, 0.24), ...top(i, -0.3), ...top(j, 0.24), ...top(j, -0.3)); }
      for (let i = 0; i + 1 < n / 2; i++) { const [a, b, c, d] = [i, i + 1, n - 2 - i, n - 1 - i]; soil.push(...top(a, 0.2), ...top(d, 0.2), ...top(c, 0.2), ...top(a, 0.2), ...top(c, 0.2), ...top(b, 0.2)); }
      for (const [list, colour] of [[wall, RUST], [soil, SOIL]]) { const g = new THREE.BufferGeometry().setAttribute('position', new Float32BufferAttribute(list, 3)); g.computeVertexNormals(); add(g, colour, 0, 0, 0, 0); }
    }

    for (const [x, z, rot] of GROWING) {
      const y = ctx.heightAt(x, z);
      add(new BoxGeometry(0.8, 0.7, 1.2), PLANKS, x, y + 0.1, z, rot);
      add(new BoxGeometry(0.7, 0.1, 1.1), SOIL, x, y + 0.42, z, rot);
    }

    { // the home's yard in Överås: a long table with chairs, a small one and a parasol
      const [x, z, long, wide, tables] = TABLE, [px, pz, reach] = PARASOL, [sx, sz] = SEAT, py = ctx.heightAt(px, pz), sy = ctx.heightAt(sx, sz), each = long / tables;
      stand(x, z, Math.PI / 2, long, wide + 1.6);
      for (let i = 0; i < tables; i++) { // on a slope: every table and every chair on its own ground
        const tz = z + (i - (tables - 1) / 2) * each, y = ctx.heightAt(x, tz);
        add(new BoxGeometry(wide, 0.05, each), LINEN, x, y + 0.74, tz, 0);
        add(new BoxGeometry(wide * 0.7, 0.85, 0.07), STEEL, x, y + 0.3, tz, 0);
        for (const side of [-1, 1]) for (const v of [-0.25, 0.25]) {
          const cz = tz + v * each, cx = x + side * (wide / 2 + 0.28), foot = ctx.heightAt(cx, cz);
          add(new BoxGeometry(0.44, 0.05, 0.44), WICKER, cx, foot + 0.45, cz, 0);
          add(new BoxGeometry(0.05, 0.42, 0.44), WICKER, cx + side * 0.21, foot + 0.68, cz, 0);
          for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) add(new BoxGeometry(0.04, 0.5, 0.04), WICKER, cx + a * 0.19, foot + 0.2, cz + b * 0.19, 0);
        }
      }
      stand(sx, sz, 0, 1.1, 0.7);
      add(new BoxGeometry(1.2, 0.05, 0.8), WICKER, sx, sy + 0.72, sz, 0);
      for (const u of [-0.45, 0.45]) add(new BoxGeometry(0.07, 0.7, 0.6), WICKER, sx + u, sy + 0.35, sz, 0);
      stand(px, pz, 0, 0.4, 0.4);
      add(new BoxGeometry(0.6, 0.08, 0.6), STEEL, px, py + 0.04, pz, 0);
      add(new BoxGeometry(0.05, 2.5, 0.05), STEEL, px, py + 1.25, pz, 0);
      add(new ConeGeometry(reach, 0.45, 8), LINEN, px, py + 2.4, pz, 0);
    }

    for (const [name, here] of PLACES) {
      const mesh = new Mesh(mergeGeometries(parts.filter((g) => here(g.attributes.position.getZ(0)))), new MeshLambertMaterial({ vertexColors: true }));
      mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = true;
      ctx.scene.add(mesh);
    }
  },
};
