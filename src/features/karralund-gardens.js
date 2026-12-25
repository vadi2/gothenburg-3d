// What stands in the gardens of the new quarter in Kärralund: low walls round the higher places, stepping stones, rings of concrete, a trampoline let into the sand, tables with chairs.
// Where: yards/karralund-gardens.js. The paving, sand and beds are laid by pitches.js, the shrubs planted by yards/place.js.
import * as THREE from 'three';
import { box, model } from './street-models.js';
import { table } from '../yards/garden-models.js';
import { GARDEN_WALLS, MAT, RINGS, STONES, TABLES } from '../yards/karralund-gardens.js';

const CONCRETE = ['#b4b2aa', '#aba9a1'], STONE = '#a9a79f', RUBBER = '#2b2d2f', RIM = '#4a5558';
const HIGH = 0.45, THICK = 0.24, PIECE = 1.6; // m, of the walls; each piece stands on its own ground

export default {
  name: 'karralund-gardens',
  order: 21, // after the terrain and the roads, before what is set out by chance: that keeps clear of these
  init(ctx) {
    if (!ctx.terrain) return;
    const parts = [], solid = (ring) => ctx.addCollider(Float64Array.from(ring), 'landmark');
    for (const line of GARDEN_WALLS) for (const [i, [ax, az]] of line.slice(0, -1).entries()) {
      const [bx, bz] = line[i + 1], long = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / long, uz = (bz - az) / long, n = Math.ceil(long / PIECE), len = long / n, t = THICK / 2;
      for (let k = 0; k < n; k++) {
        const x = ax + ux * (k + 0.5) * len, z = az + uz * (k + 0.5) * len;
        parts.push([new THREE.BoxGeometry(len + (k === n - 1 ? THICK : 0), HIGH + 0.5, THICK).translate(k === n - 1 ? t : 0, (HIGH - 0.5) / 2, 0).rotateY(-Math.atan2(uz, ux)).translate(x, ctx.heightAt(x, z), z), CONCRETE[k % 2]]);
      }
      solid([ax - uz * t, az + ux * t, bx - uz * t, bz + ux * t, bx + uz * t, bz - ux * t, ax + uz * t, az - ux * t]);
    }
    for (const [[ax, az], [bx, bz], n] of STONES) for (let k = 0; k < n; k++) {
      const x = ax + ((bx - ax) * k) / (n - 1), z = az + ((bz - az) * k) / (n - 1);
      parts.push([box(THREE, 0.34, 0.1, 0.8, 0, 0, 0).rotateY(-Math.atan2(bz - az, bx - ax)).translate(x, ctx.heightAt(x, z), z), STONE]);
    }
    for (const [x, z, r] of RINGS) {
      parts.push([new THREE.LatheGeometry([[r, -0.4], [r, 0.4], [r - 0.2, 0.4], [r - 0.2, -0.4]].map(([a, b]) => new THREE.Vector2(a, b)), 24).toNonIndexed().translate(x, ctx.heightAt(x, z), z), CONCRETE[0]]);
      solid(Array.from({ length: 8 }, (_, i) => [x + r * Math.cos(i * Math.PI / 4), z + r * Math.sin(i * Math.PI / 4)]).flat());
    }
    const [mx, mz, turn] = MAT, my = Math.max(...[0, 1, 2, 3].map((i) => ctx.heightAt(mx + 1.4 * Math.cos(turn + (i + 0.5) * Math.PI / 2), mz + 1.4 * Math.sin(turn + (i + 0.5) * Math.PI / 2)))) - 0.2; // level, clear of the sand on its high side
    parts.push([box(THREE, 2.1, 0.5, 2.1, 0, 0, 0).rotateY(turn).translate(mx, my, mz), RIM], [box(THREE, 1.6, 0.52, 1.6, 0, 0, 0).rotateY(turn).translate(mx, my, mz), RUBBER]);

    const mesh = new THREE.Mesh(model(THREE, parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
    const chairs = new THREE.InstancedMesh(table(THREE), mesh.material, TABLES.length), at = new THREE.Object3D();
    for (const [i, [x, z, rot]] of TABLES.entries()) {
      at.position.set(x, ctx.heightAt(x, z), z); at.rotation.y = rot; at.updateMatrix();
      chairs.setMatrixAt(i, at.matrix); chairs.setColorAt(i, new THREE.Color(i % 2 ? '#8d7f6c' : '#a08e75'));
      solid([-0.75, -0.45, 0.75, -0.45, 0.75, 0.45, -0.75, 0.45].map((_, k, a) => (k % 2 ? z - a[k - 1] * Math.sin(rot) + a[k] * Math.cos(rot) : x + a[k] * Math.cos(rot) + a[k + 1] * Math.sin(rot))));
    }
    chairs.computeBoundingSphere();
    for (const [m, name] of [[mesh, 'karralund-gardens'], [chairs, 'karralund-garden-tables']]) { m.name = name; m.castShadow = m.receiveShadow = true; ctx.scene.add(m); }
  },
};
