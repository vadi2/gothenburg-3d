// Kallebäck's building site: hoarding, heaps of gravel, containers and cabins, the long planted beds on the paving east of it, and what grows in the
// courtyards behind them, between the terraces in Skår and between the stepped homes in Mölndal.
// Places off the aerial photo of 2025, heights and colours of the walls guessed. Its ground is in yards/kalleback-site.js, drawn by pitches.js. The last containers and heaps stand in the works yard in Skår, 2170, 1800.
import { BoxGeometry, Color, ConeGeometry, Float32BufferAttribute, IcosahedronGeometry, InstancedMesh, Mesh, MeshLambertMaterial, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pointInRing } from '../core/geo.js';
import { corners } from '../yards/kalleback-court.js';
import { RING_BEDS, RING_BOXES, RING_PLAY } from '../yards/kalleback-ring.js';
import { STEP_BEDS } from '../yards/kalleback-steps.js';
import { BEDS, CABINS, CONTAINERS, HEAPS, SITE } from '../yards/kalleback-site.js';
import { TERRACE_BEDS } from '../yards/skar-terraces.js';
import { WORKS_BEDS } from '../yards/works-courts.js';

const BOARDS = '#b3a88f', GRAVEL = ['#7c776b', '#756c5d'], CABIN = '#a9aba6', FELT = '#5d6266', PANE = '#23282c', RUST = '#7a4a35', SOIL = '#5f5143', PLANKS = '#a08a68', LEAVES = ['#55703c', '#647f45'];
const PIECE = 2.4, HIGH = 2; // m, of the hoarding

export default {
  name: 'kalleback-site',
  order: 21, // the hoarding leaves the ways in free: after the roads
  init(ctx) {
    const parts = [];
    const add = (geo, colour, x, y, z, rot) => {
      const g = (geo.index ? geo.toNonIndexed() : geo).rotateY(rot).translate(x, y, z), c = new Color(colour).toArray();
      g.deleteAttribute('uv');
      g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3));
      parts.push(g);
    };
    /** A box that nobody rides through, from the ground up. Returns the height of its foot. */
    const block = (x, z, rot, long, deep, high, colour) => {
      const c = Math.cos(rot), s = Math.sin(rot), ring = corners([0, 0, long / 2, deep / 2]).map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]);
      const ground = ring.map(([a, b]) => ctx.heightAt(a, b)), foot = Math.max(...ground), under = foot - Math.min(...ground) + 0.3;
      add(new BoxGeometry(long, high + under, deep), colour, x, foot + (high - under) / 2, z, rot);
      ctx.addCollider(Float64Array.from(ring.flat()), 'landmark');
      return foot;
    };

    SITE.forEach(([ax, az], i) => {
      const [bx, bz] = SITE[(i + 1) % SITE.length], long = Math.hypot(bx - ax, bz - az), n = Math.round(long / PIECE), rot = -Math.atan2(bz - az, bx - ax);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, road = ctx.nearestRoad(x, z, 8);
        if (!road || road.dist > road.seg.width / 2 + PIECE / 2 + 0.3) block(x, z, rot, long / n, 0.08, HIGH, BOARDS);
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
    for (const [x, z, rot, colour] of CONTAINERS) block(x, z, rot, 6.06, 2.44, 2.6, colour);
    {
      const [x, z, rot] = CABINS, foot = block(x, z, rot, 23, 8, 5.4, CABIN);
      add(new BoxGeometry(23.3, 0.2, 8.3), FELT, x, foot + 5.5, z, rot);
      for (const y of [1.6, 4.3]) for (let k = 0; k < 8; k++) add(new BoxGeometry(1.5, 1, 8.06).translate(-10 + 2.86 * k, 0, 0), PANE, x, foot + y, z, rot);
    }
    for (const [x, z, rot, long] of BEDS) {
      const foot = block(x, z, rot, long, 2, 0.4, RUST), c = Math.cos(rot), s = Math.sin(rot);
      add(new BoxGeometry(long - 0.1, 0.1, 1.9), SOIL, x, foot + 0.4, z, rot);
      for (let u = 0.7 - long / 2, k = 0; u < long / 2; u += 0.9, k++) add(new IcosahedronGeometry(0.4 + 0.07 * (k % 4), 1), LEAVES[k % 2], x + u * c, foot + 0.6, z - u * s, k);
    }

    const boxes = RING_BOXES.flatMap(([ax, az, bx, bz, n]) => Array.from({ length: n }, (_, k) => [ax + ((bx - ax) * k) / (n - 1), az + ((bz - az) * k) / (n - 1), -Math.atan2(bz - az, bx - ax)]));
    for (const [x, z, rot] of boxes) {
      const y = ctx.heightAt(x, z);
      add(new BoxGeometry(0.8, 0.7, 1.2), PLANKS, x, y + 0.1, z, rot);
      add(new BoxGeometry(0.7, 0.1, 1.1), SOIL, x, y + 0.42, z, rot);
    }
    const free = (x, z) => { // of play, growing boxes, houses and paths
      const road = ctx.nearestRoad(x, z, 5);
      return !RING_PLAY.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.4) && !boxes.some(([a, b]) => Math.hypot(x - a, z - b) < 1.1) && !ctx.blockedAt(x, z) && !(road && road.dist < road.seg.width / 2 + 0.4);
    };
    for (const beds of [[...RING_BEDS, ...STEP_BEDS], TERRACE_BEDS, WORKS_BEDS]) { // three places far apart, each drawn only when it is in sight
      const spots = [];
      for (const [i, bed] of beds.entries()) {
        const xs = bed.map((p) => p[0]), zs = bed.map((p) => p[1]), ring = bed.flat();
        for (let x = Math.min(...xs) + 0.5, k = i; x < Math.max(...xs); x += 1.1) for (let z = Math.min(...zs) + 0.5; z < Math.max(...zs); z += 1.1, k++) {
          const px = x + 0.3 * Math.sin(7 * k), pz = z + 0.3 * Math.cos(5 * k); // no straight rows
          if (pointInRing(px, pz, ring) && free(px, pz)) spots.push([px, pz, k]);
        }
      }
      const shrubs = new InstancedMesh(new IcosahedronGeometry(1, 1), new MeshLambertMaterial(), spots.length), at = new Object3D(), leaf = LEAVES.map((c) => new Color(c));
      for (const [n, [x, z, k]] of spots.entries()) {
        at.position.set(x, ctx.heightAt(x, z) + 0.2, z); at.rotation.y = k; at.scale.setScalar(0.32 + 0.09 * (k % 4)); at.updateMatrix();
        shrubs.setMatrixAt(n, at.matrix); shrubs.setColorAt(n, leaf[k % 2]);
      }
      shrubs.name = 'courtyard-shrubs';
      shrubs.castShadow = shrubs.receiveShadow = true;
      shrubs.computeBoundingSphere();
      ctx.scene.add(shrubs);
    }

    for (const [name, here] of [['kalleback-site', (z) => z > 2400], ['skar-works-yard', (z) => z <= 2400]]) { // far apart, each drawn only when it is in sight
      const mesh = new Mesh(mergeGeometries(parts.filter((g) => here(g.attributes.position.getZ(0)))), new MeshLambertMaterial({ vertexColors: true }));
      mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = true;
      ctx.scene.add(mesh);
    }
  },
};
