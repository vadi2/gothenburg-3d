// The switchyard on the hill in Kallebäck: rows of tubes on brown insulators, gantries for the lines and a fence of steel net all round, on asphalt.
// Outlines and rows off the aerial photo of 2025, the gantries' height after their shadows; the insulators' colour and the tubes' height are guessed.
// Its asphalt is in pipeline/asphalt_yards.py, its house in buildings/districts/kalleback-hill.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { net, netPicture, steelPost, steelRail } from '../animals/pens.js';

const FENCE = [[3209, 2834.8], [3258, 2868.8], [3220, 2923.8], [3172, 2889.5], [3168.5, 2880], [3196, 2839.8]]; // x, z
const STEEL = '#8d9492', TUBE = '#b9bebd', BROWN = '#5c4034';
const C = 0.819, S = 0.574; // the rows run 35 degrees to the south of east
/** Corner x, z; length along the rows and across them; tubes along, their height; tubes across, their height. */
const FIELDS = [
  { x: 3195.5, z: 2849.5, long: 55, deep: 19, along: 7, low: 6, across: 11, high: 7.6 },
  { x: 3206.5, z: 2881.5, long: 27, deep: 21, along: 4, low: 7.6, across: 9, high: 5.8 },
  { x: 3185, z: 2867.5, long: 13, deep: 17, along: 3, low: 7.6, across: 5, high: 5.8 },
];
const GANTRIES = [[3198.4, 2858.8, 3212, 2868], [3234.5, 2872, 3242.5, 2877.5], [3193.7, 2899.8, 3215.9, 2915.3]]; // x, z, x, z of the feet
const TOP = 11, STEP = 11; // m: a gantry's height, and between two insulators under one tube

export default {
  name: 'kalleback-switchyard',
  order: 45,
  init(ctx) {
    const parts = [], from = new THREE.Vector3(), to = new THREE.Vector3(), turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
    /** A straight bar between two points. */
    const bar = (a, b, wide, colour) => {
      from.set(...a); to.set(...b).sub(from);
      const long = to.length(), g = new THREE.BoxGeometry(wide, long, wide).translate(0, long / 2, 0).applyQuaternion(turn.setFromUnitVectors(UP, to.normalize())).translate(...a), c = new THREE.Color(colour).toArray();
      g.deleteAttribute('uv');
      g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3));
      parts.push(g);
    };
    const post = (x, z, top) => { // steel below, the insulator on it
      const y = ctx.heightAt(x, z), foot = top - 1.6;
      bar([x, y - 0.3, z], [x, foot, z], 0.16, STEEL);
      bar([x, foot, z], [x, top, z], 0.19, BROWN);
    };

    for (const { x, z, long, deep, along, low, across, high } of FIELDS) {
      const at = (u, v) => [x + u * C - v * S, z + u * S + v * C];
      const level = Math.max(...[[0, 0], [long, 0], [0, deep], [long, deep]].map(([u, v]) => ctx.heightAt(...at(u, v))));
      const row = (n, size, other, y, spot) => {
        for (let i = 0; i < n; i++) {
          const v = (i / (n - 1)) * size, a = spot(0, v), b = spot(other, v), stands = Math.max(1, Math.round(other / STEP));
          bar([a[0], level + y, a[1]], [b[0], level + y, b[1]], 0.11, TUBE);
          for (let k = 0; k <= stands; k++) post(...spot((k / stands) * other, v), level + y);
        }
      };
      row(along, deep, long, low, at);
      row(across, long, deep, high, (v, u) => at(u, v));
    }

    for (const [ax, az, bx, bz] of GANTRIES) {
      const long = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / long, uz = (bz - az) / long, top = Math.max(ctx.heightAt(ax, az), ctx.heightAt(bx, bz)) + TOP, W = 0.3; // m, half as wide as it is
      const corner = (t, side) => [ax + ux * t - uz * side, az + uz * t + ux * side];
      for (const t of [W, long - W]) {
        const foot = ctx.heightAt(...corner(t, 0)) - 0.3, legs = [[-W, -W], [W, -W], [W, W], [-W, W]].map(([d, s]) => corner(t + d, s));
        for (const [i, [x, z]] of legs.entries()) {
          const [nx, nz] = legs[(i + 1) % 4];
          bar([x, foot, z], [x, top, z], 0.09, STEEL);
          for (let y = foot, k = i; y < top - 1; y += 1.2, k++) bar(k % 2 ? [x, y, z] : [nx, y, nz], k % 2 ? [nx, y + 1.2, nz] : [x, y + 1.2, z], 0.045, STEEL);
        }
      }
      for (const side of [-W, W]) {
        for (const y of [top, top - 0.7]) { const [a, b] = [corner(0, side), corner(long, side)]; bar([a[0], y, a[1]], [b[0], y, b[1]], 0.08, STEEL); }
        for (let t = 0, k = 0; t < long - 0.5; t += 0.9, k++) {
          const a = corner(t, side), b = corner(Math.min(long, t + 0.9), side);
          bar([a[0], top - 0.7 * (k % 2), a[1]], [b[0], top - 0.7 * ((k + 1) % 2), b[1]], 0.045, STEEL);
        }
      }
      for (let t = 2; t < long - 1; t += 3) { const [x, z] = corner(t, 0); bar([x, top - 0.7, z], [x, top - 2.1, z], 0.16, BROWN); } // what the lines hang from
    }
    const yard = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
    yard.name = 'switchyard';
    yard.castShadow = yard.receiveShadow = true;
    ctx.scene.add(yard);

    const bays = FENCE.flatMap(([ax, az], i) => {
      const [bx, bz] = FENCE[(i + 1) % FENCE.length], n = Math.round(Math.hypot(bx - ax, bz - az) / 3);
      return Array.from({ length: n }, (_, k) => [k, k + 1].map((j) => [ax + ((bx - ax) * j) / n, az + ((bz - az) * j) / n]));
    });
    const steel = new THREE.MeshLambertMaterial({ vertexColors: true });
    const veil = new THREE.MeshLambertMaterial({ map: netPicture(THREE), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthWrite: false });
    const kinds = [[steelPost(THREE), steel], [steelRail(THREE), steel], [net(THREE, 3), veil]].map(([geo, material]) => new THREE.InstancedMesh(geo, material, bays.length)), spot = new THREE.Object3D();
    spot.rotation.order = 'YXZ';
    for (const [i, [[ax, az], [bx, bz]]] of bays.entries()) {
      const a = ctx.heightAt(ax, az), b = ctx.heightAt(bx, bz), long = Math.hypot(bx - ax, bz - az);
      spot.position.set(ax, a, az); spot.rotation.set(0, 0, 0); spot.scale.setScalar(1); spot.updateMatrix();
      kinds[0].setMatrixAt(i, spot.matrix);
      spot.position.set((ax + bx) / 2, (a + b) / 2, (az + bz) / 2); spot.rotation.set(-Math.atan2(b - a, long), Math.atan2(bx - ax, bz - az), 0); spot.scale.set(1, 1, Math.hypot(long, b - a)); spot.updateMatrix();
      for (const mesh of kinds.slice(1)) mesh.setMatrixAt(i, spot.matrix);
    }
    for (const [i, mesh] of kinds.entries()) {
      mesh.name = ['switchyard-posts', 'switchyard-rails', 'switchyard-net'][i];
      mesh.castShadow = i < 2;
      mesh.computeBoundingSphere();
      ctx.scene.add(mesh);
    }
    ctx.addCollider(Float64Array.from(FENCE.flat()), 'landmark'); // nobody rides in
  },
};
