// The white tents and the boxes of flowers of the café at Trädgårdsföreningen's gate (T46). Where they stand, and what is a guess: yards/garden-cafe.js.
import { bush, leafMaterial } from '../yards/crop-models.js';
import { FLOWER_BOXES, TENTS } from '../yards/garden-cafe.js';
import { box, cyl, model } from './street-models.js';

const EAVE = 2.35, PEAK = 0.75, VALANCE = 0.25; // m
const CLOTH = '#e4e3dc', POLE = '#c9cccb', BOX = '#dcdcd5';
const LEAVES = ['#5d7a3c', '#6d8a48'], FLOWERS = ['#efeee6', '#e6e4d8', '#f2efe2'];
const SEEN = 260; // m

export default {
  name: 'garden-cafe',
  order: 46,
  init(ctx) {
    const { THREE: T, scene, camera } = ctx, parts = [], plants = [], poles = [], [X, Z] = TENTS[0][1], base = ctx.heightAt(X, Z), ground = (x, z) => ctx.heightAt(x, z) - base;
    for (const corners of TENTS) {
      const eave = Math.max(...corners.map((c) => ground(...c))) + EAVE;
      parts.push([tent(T, corners, eave), CLOTH]);
      for (const [x, z] of corners) {
        const y = ground(x, z) - 0.2;
        parts.push([cyl(T, 0.035, 0.035, eave - y, 6, x, (eave + y) / 2, z), POLE]);
        poles.push({ x, z, rot: 0 });
      }
    }
    FLOWER_BOXES.forEach(([x, z], i) => {
      const y = ground(x, z), rot = 0.75;
      parts.push([box(T, 0.5, 0.7, 0.5, 0, 0.15, 0).rotateY(rot).translate(x, y, z), BOX]);
      bush(T, plants, x, y + 0.45, z, 0.26, 0.25, 9, 0.2, i, LEAVES);
      bush(T, plants, x, y + 0.55, z, 0.24, 0.25, 12, 0.13, i + 0.5, FLOWERS, 0.4);
    });
    const cloth = new T.Mesh(model(T, parts), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })), flowers = new T.Mesh(model(T, plants), leafMaterial(T)), group = new T.Group();
    Object.assign(cloth, { name: 'garden-cafe', castShadow: true, receiveShadow: true });
    Object.assign(flowers, { name: 'garden-cafe-flowers', receiveShadow: true });
    group.position.y = base;
    group.add(cloth, flowers);
    scene.add(group);
    ctx.posts.push({ kind: 'pole', items: poles, parts: () => [[0, 0, 0, 0, 0.05]] }, { kind: 'planting', items: FLOWER_BOXES.map(([x, z]) => ({ x, z, rot: 0 })), shade: [], parts: () => [[0, 0, 0, 0, 0.3]] });
    ctx.onUpdate(() => { const p = camera.position; group.visible = Math.hypot(p.x - X, p.z - Z) < SEEN; });
  },
};

/** The cloth of a tent: from its corners up to the peak, and hanging down along the edges. Seen from both sides. */
function tent(T, corners, eave) {
  const at = (i) => corners[i % 4], peak = [0, 1].map((k) => corners.reduce((sum, c) => sum + c[k], 0) / 4), points = [];
  corners.forEach((_, i) => {
    const [ax, az] = at(i), [bx, bz] = at(i + 1), low = eave - VALANCE;
    points.push(peak[0], eave + PEAK, peak[1], bx, eave, bz, ax, eave, az, ax, low, az, ax, eave, az, bx, eave, bz, ax, low, az, bx, eave, bz, bx, low, bz);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  g.computeVertexNormals();
  return g;
}
