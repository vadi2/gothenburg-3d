// The floor of boards and the curved red-brown benches west of Stora Teatern. Where: src/yards/teatern-stage.js.
import { OVER_PATH } from '../yards/over-path.js';
import { CURVED_BENCHES, FLOOR } from '../yards/teatern-stage.js';

const BOARDS = ['#837d72', '#8b8579', '#7a746a'], RUST = '#7a4934';
const UP = OVER_PATH / 10 + 0.01, SEAT = { high: 0.45, wide: 0.45 }, BOARD = 0.24, DEEP = 0.4; // m; the last: into the ground

export default {
  name: 'teatern-stage',
  order: 41,
  init(ctx) {
    const { THREE, heightAt } = ctx, bars = [], solid = [];
    const bar = ([ax, az], [bx, bz], wide, y0, y1, colour, over = 0) => bars.push({ x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az) + over, wide, y0, y1, colour });

    const [a, b, c, d] = FLOOR, along = Math.hypot(d[0] - a[0], d[1] - a[1]), n = Math.round(along / BOARD);
    const between = ([px, pz], [qx, qz], t) => [px + (qx - px) * t, pz + (qz - pz) * t];
    for (let i = 0; i < n; i++) {
      const p = between(a, d, (i + 0.5) / n), q = between(b, c, (i + 0.5) / n), top = Math.max(heightAt(...p), heightAt(...q)) + UP;
      bar(p, q, along / n - 0.012, top - UP - DEEP, top, BOARDS[(i * 7) % 5 % 3]);
    }

    for (const line of CURVED_BENCHES) for (let i = 1; i < line.length; i++) {
      const p = line[i - 1], q = line[i], y = Math.min(heightAt(...p), heightAt(...q));
      bar(p, q, SEAT.wide, y - DEEP, y + SEAT.high, RUST, 0.1); // a little into the next, so that the bend has no gap
      const { x, z, rot, len } = bars.at(-1);
      solid.push({ x, z, rot, len, r: SEAT.wide / 2 });
    }

    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ name: 'teatern-stage' }), bars.length), o = new THREE.Object3D(), tint = new THREE.Color();
    bars.forEach(({ x, z, rot, len, wide, y0, y1, colour }, i) => {
      o.position.set(x, (y0 + y1) / 2, z); o.rotation.y = rot; o.scale.set(wide, y1 - y0, len); o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, tint.set(colour));
    });
    mesh.name = mesh.material.name; mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(mesh);
    ctx.posts.push({ kind: 'planting', items: solid, shade: [], parts: ({ len, r }) => [[0, r - len / 2, 0, len / 2 - r, r]] }); // solid, and no wall for the camera
  },
};
