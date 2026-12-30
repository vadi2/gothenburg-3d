// The floor of boards and the curved red-brown benches west of Stora Teatern. Where: src/yards/teatern-stage.js.
import { CURVED_BENCHES, stageBoards } from '../yards/teatern-stage.js';

const BOARDS = ['#837d72', '#8b8579', '#7a746a'], RUST = '#7a4934';
const SEAT = { high: 0.45, wide: 0.45 }, DEEP = 0.4; // m; the last: into the ground

export default {
  name: 'teatern-stage',
  order: 41,
  init(ctx) {
    const { THREE, heightAt } = ctx, bars = [], solid = [];
    /** A bar from a to b, whose top lies at the heights u and v at its ends. */
    const bar = ([ax, az], [bx, bz], [u, v], wide, high, colour, over = 0, roll = 0) => {
      const flat = Math.hypot(bx - ax, bz - az);
      bars.push({ x: (ax + bx) / 2, z: (az + bz) / 2, y: (u + v - high) / 2, rot: Math.atan2(bx - ax, bz - az), tilt: -Math.atan2(v - u, flat), roll, len: Math.hypot(flat, v - u) + over, wide, high, colour });
    };
    for (const { p, q, top, roll, wide, row } of stageBoards(heightAt)) bar(p, q, top, wide, DEEP, BOARDS[(row * 7) % 5 % 3], 0.01, roll);

    for (const line of CURVED_BENCHES) for (let i = 1; i < line.length; i++) {
      const p = line[i - 1], q = line[i];
      bar(p, q, [heightAt(...p) + SEAT.high, heightAt(...q) + SEAT.high], SEAT.wide, SEAT.high + DEEP, RUST, 0.1); // a little into the next, so that the bend has no gap
      const { x, z, rot, len } = bars.at(-1);
      solid.push({ x, z, rot, len, r: SEAT.wide / 2 });
    }

    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ name: 'teatern-stage' }), bars.length), o = new THREE.Object3D(), tint = new THREE.Color();
    bars.forEach(({ x, y, z, rot, tilt, roll, len, wide, high, colour }, i) => {
      o.position.set(x, y, z); o.rotation.set(tilt, rot, roll, 'YXZ'); o.scale.set(wide, high, len); o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, tint.set(colour));
    });
    mesh.name = mesh.material.name; mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(mesh);
    ctx.posts.push({ kind: 'planting', items: solid, shade: [], parts: ({ len, r }) => [[0, r - len / 2, 0, len / 2 - r, r]] }); // solid, and no wall for the camera
  },
};
