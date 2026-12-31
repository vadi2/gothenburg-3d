// The pavilion in the garden behind the long house in Olskroken (T42): a long hexagon of beams on six posts, half of it under white cloth. Where it stands and how its beams lie is off the city's
// aerial photo of 2025 (CC0); how high it is, and what of, is a guess. The ground round it is in pipeline/seen_ground.py.
import { model } from './street-models.js';

const [X, Z] = [2012.1, -1058.7], RING = [[-3.4, -7.1], [2.6, -7.1], [6, 2], [3.4, 7.1], [-2.6, 7.1], [-6, -2]]; // m from the middle, x east and z south
const HIGH = 2.7, RISE = 1.1, DEEP = 0.4, SEEN = 300; // m: the ring over the ground, the middle over the ring, posts into the ground, how far off it shows
const WOOD = '#5d5348', CLOTH = '#e8e7e2';

export default {
  name: 'olskroken-pavilion',
  order: 46.7,
  init(ctx) {
    const { THREE: T, scene, camera } = ctx, parts = [], ground = RING.map(([x, z]) => ctx.heightAt(X + x, Z + z)), Y = Math.max(...ground);
    /** A square bar from a to b. */
    const bar = (a, b, thick, colour = WOOD) => {
      const from = new T.Vector3(...a), d = new T.Vector3(...b).sub(from), long = d.length();
      parts.push([new T.BoxGeometry(thick, thick, long).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), d.normalize())).translate(...from.addScaledVector(d, long / 2).toArray()), colour]);
    };
    const top = [0, HIGH + RISE, 0], between = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), corner = RING.map(([x, z]) => [x, HIGH, z]);
    corner.forEach((a, i) => {
      const b = corner[(i + 1) % 6];
      bar([a[0], ground[i] - Y - DEEP, a[2]], a, 0.14);
      bar(a, b, 0.14);
      bar(a, top, 0.12);
    });
    // The cloth lies on the half towards the south-east, from the middle of the eastern side to the middle of the western one; over the other half there are rafters
    const start = between(corner[1], corner[2], 0.45), end = between(corner[4], corner[5], 0.05), lift = ([x, y, z]) => [x, y + 0.1, z];
    [[start, corner[2]], [corner[2], corner[3]], [corner[3], corner[4]], [corner[4], end]].forEach(([a, b]) => {
      const [p, q, r] = [a, b, top].map(lift), sheet = new T.BufferGeometry();
      sheet.setAttribute('position', new T.Float32BufferAttribute([...r, ...q, ...p, ...p, ...q, ...r], 3)); // both faces
      sheet.computeVertexNormals();
      parts.push([sheet, CLOTH]);
    });
    for (const [a, b, n] of [[corner[4], corner[5], 8], [corner[5], corner[0], 5], [corner[0], corner[1], 5], [corner[1], start, 3]]) for (let i = 1; i < n; i++) bar(between(a, b, i / n), top, 0.07);

    const mesh = new T.Mesh(model(T, parts), new T.MeshLambertMaterial({ vertexColors: true }));
    Object.assign(mesh, { name: 'olskroken-pavilion', castShadow: true, receiveShadow: true });
    mesh.position.set(X, Y, Z);
    mesh.updateMatrixWorld();
    scene.add(mesh);
    ctx.posts?.push({ kind: 'pole', items: RING.map(([x, z]) => ({ x: X + x, z: Z + z, rot: 0, len: 0, r: 0.1 })), parts: ({ r }) => [[0, 0, 0, 0, r]] });
    ctx.onUpdate(() => { mesh.visible = camera.position.distanceTo(mesh.position) < SEEN; });
  },
};
