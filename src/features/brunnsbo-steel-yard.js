// The scrap dealer's yard north-east of Brunnsbo with its rows of steel, heaps of machine parts and blue gantry crane, and the gates of the lorry terminal beside it (T72).
// Where everything lies: yards/brunnsbo-steel-yard.js and brunnsbo-terminal.js. All of it is made of three shapes, each one instanced mesh.
import { BoxGeometry, Color, CylinderGeometry, InstancedMesh, LatheGeometry, Matrix4, MeshLambertMaterial, Quaternion, Vector2, Vector3 } from 'three';
import { BLOCKS, GANTRY, HEAPS, ROUND, ROWS, TRACKS } from '../yards/brunnsbo-steel-yard.js';
import { BODIES, FLATS, GATES, ROOFS, TURN } from '../yards/brunnsbo-terminal.js';

const SEEN = 900;     // m from which it is drawn: the piles beside it too can be seen from the air
const SLEEPER = 0.15; // m: the wood under the rows
const CRANE = '#5b9cc6', CONCRETE = '#a8a397';
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

export default {
  name: 'brunnsbo-steel-yard',
  order: 21, // before terrain-yards.js, whose invented goods keep clear of what is solid
  init(ctx) {
    const shapes = { // each 1 x 1 x 1 m: a block and a ring on their foot, a pipe along z round its middle
      block: [new BoxGeometry(1, 1, 1).translate(0, 0.5, 0)], tube: [new CylinderGeometry(0.5, 0.5, 1, 7).rotateX(Math.PI / 2)],
      ring: [new LatheGeometry([[0.42, 0], [0.5, 0], [0.5, 1], [0.42, 1], [0.42, 0]].map((p) => new Vector2(...p)), 14).toNonIndexed()],
    };
    shapes.ring[0].computeVertexNormals();
    const at = new Vector3(), turned = new Quaternion(), tipped = new Quaternion(), size = new Vector3(), Y = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0);
    /** w across, h high, l along; `turn` round y as three.js counts, `tip` lifts its front. */
    const put = (shape, x, y, z, w, h, l, turn, colour, light = 1, tip = 0) => shapes[shape].push([new Matrix4().compose(at.set(x, y, z), turned.setFromAxisAngle(Y, turn).multiply(tipped.setFromAxisAngle(X, -tip)), size.set(w, h, l)), new Color(colour).multiplyScalar(light)]);
    const solid = (x, z, across, along, turn) => {
      const s = Math.sin(turn), c = Math.cos(turn);
      ctx.addCollider(Float64Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, k]) => [x + i * across * c + k * along * s, z - i * across * s + k * along * c])), 'landmark');
    };
    /** Middle, length and turn of the line from a to b. */
    const line = ([ax, az], [bx, bz]) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, long: Math.hypot(bx - ax, bz - az), turn: Math.atan2(bx - ax, bz - az) });
    const beam = (a, b, y, w, h, colour) => { const { x, z, long, turn } = line(a, b); put('block', x, y, z, w, h, long, turn, colour); };

    for (const [a, b, wide, high, shape, thick, colours] of ROWS) {
      const { x, z, long, turn } = line(a, b), s = Math.sin(turn), c = Math.cos(turn), n = Math.max(1, Math.round(wide / thick / 1.12)), layers = Math.max(1, Math.round(high / thick)), y = ctx.heightAt(x, z) + SLEEPER;
      for (const k of [-0.32, 0.32]) put('block', x + s * k * long, y - 0.3, z + c * k * long, wide, 0.3, 0.2, turn, '#5a4c3b');
      for (let j = 0; j < layers; j++) for (let i = 0; i < n; i++) {
        const r = (k) => hash(x + i, z + j, k);
        if (j === layers - 1 && r(1) < 0.3) continue; // gaps in the uppermost layer
        const u = ((i + 0.5) / n - 0.5) * wide + (r(2) - 0.5) * 0.1 * thick, l = long * (0.8 + 0.2 * r(3)), v = (r(4) - 0.5) * (long - l);
        put(shape, x + u * c + v * s, y + (j + (shape === 'tube' ? 0.5 : 0)) * thick * 0.98, z - u * s + v * c, thick * 0.96, thick * 0.94, l, turn, colours[Math.floor(r(5) * colours.length)], 0.7 + 0.6 * r(6));
      }
      solid(x, z, wide / 2, long / 2, turn);
    }

    for (const [cx, cz, a, b, turn, count, top, colours] of HEAPS) {
      const s = Math.sin(turn), c = Math.cos(turn), n = count * 3;
      for (let i = 0; i < n; i++) { // the first ones on the ground, side by side, the others on top of them
        const r = (k) => hash(cx + i, cz - i, k), low = i < n * 0.6, u = (2 * r(1) - 1) * a * (low ? 0.92 : 0.8), v = (2 * r(2) - 1) * b * (low ? 0.92 : 0.7);
        const x = cx + u * c - v * s, z = cz + u * s + v * c, y = ctx.heightAt(x, z) + (low ? -0.05 : top * (0.3 + 0.25 * r(3))), way = -turn + (r(4) < 0.5 ? 0 : Math.PI / 2) + (r(5) - 0.5) * 0.6, high = top * (0.2 + 0.4 * r(6)), light = 0.65 + 0.7 * r(7);
        const colour = colours[Math.floor(r(8) * colours.length)], kind = r(9);
        if (kind < 0.34) put('block', x, y, z, 0.35 + 0.8 * r(10) ** 2, high, 0.5 + 1.3 * r(11), way, colour, light, low ? 0 : (r(12) - 0.5) * 0.5);
        else if (kind < 0.76) put('block', x, y + high * 0.6 * r(14), z, 0.1 + 0.2 * r(10), 0.1 + 0.16 * r(11), 1.4 + 2.8 * r(12), way, colour, light, (r(13) - 0.4) * 0.5);
        else if (kind < 0.9) { const thick = 0.15 + 0.4 * r(10) ** 2; put('tube', x, y + thick / 2, z, thick, thick, 1 + 2 * r(11), way, colour, light, low ? 0 : (r(12) - 0.5) * 0.6); }
        else { const wide = 0.6 + 0.8 * r(10); put('ring', x, y, z, wide, high * 0.6, wide, way, colour, light, (r(12) - 0.5) * 0.4); }
      }
      solid(cx, cz, a * 0.95, b * 0.95, -turn);
    }

    for (const [x, z, r, high, colour, shape] of ROUND) {
      const y = ctx.heightAt(x, z) - 0.05;
      if (shape === 'ring') put('ring', x, y, z, 2 * r, high, 2 * r, 0, colour);
      else put('tube', x, y + high / 2, z, 2 * r, 2 * r, high, 0, colour, 1, Math.PI / 2);
      solid(x, z, r * 0.8, r * 0.8, 0);
    }
    for (const [x, z, long, wide, high, turn, colour] of BLOCKS) { put('block', x, ctx.heightAt(x, z) - 0.2, z, long, high + 0.2, wide, -turn, colour); solid(x, z, long / 2, wide / 2, -turn); }

    // The gantry crane: a foot on each track, two legs on it that lean together, two girders over them with ties between, and the trolley with its hook
    for (const [a, b] of TRACKS) { const { x, z } = line(a, b); beam(a, b, ctx.heightAt(x, z) - 0.2, 0.5, 0.3, CONCRETE); }
    const { from, to, under } = GANTRY, main = line(from, to), s = Math.sin(main.turn), c = Math.cos(main.turn), base = ctx.heightAt(main.x, main.z), on = (across, along) => [main.x + across * c + along * s, main.z - across * s + along * c];
    for (const side of [-0.85, 0.85]) beam(on(side, -main.long / 2), on(side, main.long / 2), base + under, 0.38, 0.9, CRANE);
    for (let i = 0; i <= 8; i++) beam(on(-0.85, (i / 8 - 0.5) * (main.long - 0.3)), on(0.85, (i / 8 - 0.5) * (main.long - 0.3)), base + under + 0.2, 0.2, 0.3, CRANE);
    for (const [a, b] of TRACKS) {
      const way = line(a, b).turn, tx = Math.sin(way), tz = Math.cos(way), d = ((a[0] - main.x) * tz - (a[1] - main.z) * tx) / (s * tz - c * tx), foot = [main.x + d * s, main.z + d * c]; // where the girders cross the track
      beam([foot[0] - tx * 3.6, foot[1] - tz * 3.6], [foot[0] + tx * 3.6, foot[1] + tz * 3.6], base + 0.25, 0.4, 0.45, CRANE);
      for (const side of [-1, 1]) {
        const lean = Math.atan2(2.3, under - 0.6), high = Math.hypot(2.3, under - 0.6); // a leg, from 3.3 m beside the girders to 1 m
        put('block', foot[0] + side * tx * 3.3, base + 0.6, foot[1] + side * tz * 3.3, 0.35, high, 0.35, way, CRANE, 1, side * lean);
        solid(foot[0] + side * tx * 3.3, foot[1] + side * tz * 3.3, 0.4, 0.5, way);
      }
    }
    const [hx, hz] = on(0, 6.5);
    put('block', hx, base + under + 0.9, hz, 2.1, 0.7, 1.8, main.turn, '#d5d6d3');
    put('block', hx, base + 3.4, hz, 0.06, under - 2.5, 0.06, 0, '#26292b');
    put('block', hx, base + 3, hz, 0.35, 0.5, 0.25, main.turn, '#c9a227');

    // The terminal: loading houses with their dark doors, open roofs on posts, bodies on legs, flat trailers
    const ground = (x, z) => ctx.heightAt(x, z), box = (x, z, y, w, h, l, turn, colour) => put('block', x, y, z, w, h, l, turn, colour);
    for (let i = 0; i < GATES.n; i++) {
      const t = i / (GATES.n - 1), x = GATES.from[0] + (GATES.to[0] - GATES.from[0]) * t, z = GATES.from[1] + (GATES.to[1] - GATES.from[1]) * t, y = ground(x, z), out = GATES.deep / 2;
      box(x, z, y - 0.2, GATES.wide, GATES.high + 0.2, GATES.deep, TURN, '#c3c8c6');
      box(x + Math.sin(TURN) * out, z + Math.cos(TURN) * out, y + 1.05, 2.9, 2.5, 0.12, TURN, '#24282a');
      solid(x, z, GATES.wide / 2, GATES.deep / 2, TURN);
    }
    for (const [x, z, across, along, high, colour] of ROOFS) {
      const y = ground(x, z), si = Math.sin(TURN), co = Math.cos(TURN);
      box(x, z, y + high, across, 0.2, along, TURN, colour);
      for (const i of [-1, 1]) for (const k of [-1, 0, 1]) { const u = i * (across / 2 - 0.15), v = k * (along / 2 - 0.15), px = x + u * co + v * si, pz = z - u * si + v * co; box(px, pz, y - 0.1, 0.14, high + 0.1, 0.14, TURN, '#8f9598'); solid(px, pz, 0.12, 0.12, TURN); }
    }
    const legs = ({ x, z, long, turn }, wide, y, high) => { for (const i of [-1, 1]) for (const k of [-0.36, 0.3]) { const u = i * (wide / 2 - 0.15), v = k * long; box(x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn), y, 0.12, high, 0.12, turn, '#3a3f42'); } };
    for (const [a, b, colour] of BODIES) {
      const l = line(a, b), y = ground(l.x, l.z);
      box(l.x, l.z, y + 1.15, 2.5, 2.65, l.long, l.turn, colour);
      legs(l, 2.5, y, 1.2);
      solid(l.x, l.z, 1.25, l.long / 2, l.turn);
    }
    for (const [a, b, wide, colour] of FLATS) {
      const l = line(a, b), y = ground(l.x, l.z);
      box(l.x, l.z, y + 1, wide, 0.28, l.long, l.turn, colour);
      for (const k of [0.28, 0.38]) put('tube', l.x - k * l.long * Math.sin(l.turn), y + 0.5, l.z - k * l.long * Math.cos(l.turn), 1, 1, wide - 0.1, l.turn + Math.PI / 2, '#26292b');
      legs(l, wide, y, 1);
      solid(l.x, l.z, wide / 2, l.long / 2, l.turn);
    }

    const material = new MeshLambertMaterial(), meshes = Object.entries(shapes).map(([name, [geometry, ...items]]) => {
      const mesh = new InstancedMesh(geometry.deleteAttribute('uv'), material, items.length);
      items.forEach(([m, colour], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, colour); });
      mesh.name = `brunnsbo-steel-yard-${name}`;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      ctx.scene.add(mesh);
      return mesh;
    });
    material.name = 'brunnsbo-steel-yard';
    ctx.stats.brunnsboSteelYard = meshes.reduce((sum, m) => sum + m.count, 0);
    ctx.onUpdate(() => { for (const m of meshes) m.visible = ctx.camera.position.distanceTo(m.boundingSphere.center) < SEEN + m.boundingSphere.radius; });
  },
};
