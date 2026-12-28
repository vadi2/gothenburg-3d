// Where Tingstadstunneln goes underground north of the river (T72): the black slats over the road on both sides of the street, which let the eyes of drivers get used to the dark,
// the low walls round them, the quay before the tunnel's building and two huts. Where they lie: yards/brunnsbo-container-yard.js. The building itself has its look in
// buildings/districts/brunnsbo.js. One instanced mesh of blocks.
import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { BARS, COVERS, HOODS, HUTS, KERBS } from '../yards/brunnsbo-container-yard.js';

const SEEN = 1500; // m from which it is drawn
const SLATS = '#23292b', LINE = '#6d7473', FRAME = '#a5a49c';
const UP = new Vector3(0, 1, 0);

export default {
  name: 'brunnsbo-tunnel',
  order: 21, // after the cutting (tunnel-mouths.js) and the streets
  init(ctx) {
    const blocks = [], at = new Vector3(), size = new Vector3(), turned = new Quaternion();
    /** A block on its foot from a to b, `wide` across. */
    const bar = ([ax, az], [bx, bz], y, wide, high, colour) => {
      const turn = Math.atan2(bx - ax, bz - az), long = Math.hypot(bx - ax, bz - az);
      blocks.push([new Matrix4().compose(at.set((ax + bx) / 2, y, (az + bz) / 2), turned.setFromAxisAngle(UP, turn), size.set(wide, high, long)), new Color(colour)]);
    };
    const between = ([ax, az], [bx, bz], t) => [ax + (bx - ax) * t, az + (bz - az) * t];
    /** What a and b, and `wide` across them, take of the ground. */
    const solid = ([ax, az], [bx, bz], wide) => {
      const long = Math.hypot(bx - ax, bz - az), nx = (bz - az) / long * wide / 2, nz = -(bx - ax) / long * wide / 2;
      ctx.addCollider(Float64Array.of(ax - nx, az - nz, bx - nx, bz - nz, bx + nx, bz + nz, ax + nx, az + nz), 'landmark');
    };

    const tops = COVERS.map(({ ring, fields, high }) => {
      const [a, b, c, d] = ring, ground = Math.max(...ring.map((p) => ctx.heightAt(...p))), y = ground + high;
      const wide = (Math.hypot(d[0] - a[0], d[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 2, slats = fields * 5;
      for (let i = 0; i < slats; i++) { // along the street, a little apart, as deep as they are wide
        const t = (i + 0.5) / slats;
        bar(between(a, d, t), between(b, c, t), y - 0.3, wide / slats * 0.8, 0.3, SLATS);
      }
      for (let i = 1; i < fields; i++) bar(between(a, d, i / fields), between(b, c, i / fields), y - 0.35, 0.22, 0.42, LINE);
      ring.forEach((p, i) => bar(p, ring[(i + 1) % 4], ground - 0.4, 0.5, high + 0.7, FRAME));
      ctx.addCollider(Float64Array.from(ring.flat()), 'landmark');
      return y;
    });
    for (const [a, b, wide, high, colour] of BARS) bar(a, b, tops[1], wide, high, colour);
    for (let i = 0; i < HOODS.n; i++) {
      const [x, z] = between(HOODS.from, HOODS.to, i / (HOODS.n - 1));
      bar([x - 0.45, z - 0.55], [x + 0.45, z + 0.55], tops[1], 0.7, 0.6, HOODS.colour);
    }
    for (const [a, b, wide, high, colour] of KERBS) {
      bar(a, b, Math.min(ctx.heightAt(...a), ctx.heightAt(...b)) - 0.3, wide, high + 0.3, colour);
      solid(a, b, wide);
    }
    for (const [x, z, long, wide, high, turn, wall, roof] of HUTS) {
      const s = Math.sin(turn) * long / 2, c = Math.cos(turn) * long / 2, a = [x - s, z - c], b = [x + s, z + c], y = ctx.heightAt(x, z);
      bar(a, b, y - 0.3, wide, high + 0.3, wall);
      bar(a, b, y + high, wide + 0.3, 0.12, roof);
      solid(a, b, wide);
    }

    const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0).deleteAttribute('uv'), new MeshLambertMaterial({ name: 'brunnsbo-tunnel' }), blocks.length);
    blocks.forEach(([m, colour], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, colour); });
    mesh.name = 'brunnsbo-tunnel';
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    ctx.scene.add(mesh);
    ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(mesh.boundingSphere.center) < SEEN; });
  },
};
