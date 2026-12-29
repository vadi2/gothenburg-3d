// The two transmitter masts at Brudaremossen in the woods of Delsjön (T67): the great one of 1983, 331 m, a lattice 2.4 m wide held by wires, and the tower of concrete of 1960 with a shorter lattice on it, 172 m in all.
// Places and heights: OpenStreetMap. Concrete 71 m high and 8 m wide, the ring on it, where the lattice ends and the aerial begins, the boxes on both: Wikipedia, and measured in its photo from Brudarebacken.
// Three sides, where the wires are fixed and where they end are guesses. docs/reference/brudaremossen.md
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';
import { redLamps } from '../core/red-lamps.js';
import { slim } from '../yards/slim.js';

const MAST = [5475.5, 1433.8], TOWER = [5465.7, 1467.6];
const STEEL = paint('#4d5254', 0), INSIDE = paint('#3a3e40', 0), CABIN = paint('#8b9193', 0), DISH = paint('#c3c7c6', 0), WIRE = paint('#5b6062', 0), AERIAL = paint('#a5a8a6', 0), CONCRETE = paint('#6e6a61', 'ochre'), RIM = paint('#5d5a53', 'ochre');
const SIDE = 2.4, TOP = 300, TIP = 331, OLD_SIDE = 1.6, OLD = 71, OLD_TIP = 172, RING = 50, R = 4; // m
const WAYS = [-0.17, 1.92, 4.01].map((a) => [Math.sin(a), -Math.cos(a)]); // of the wires: north, and a third of a turn on each time
/** Of the great mast: where a wire is fixed, m up, and how far off it ends. Of the old one the same. */
const WIRES = [[58, 115], [115, 115], [172, 215], [230, 215], [284, 215]], OLD_WIRES = [[112, 120], [150, 120]];
const ends = (wires) => [...new Set(wires.map((w) => w[1]))];
const NEAR = 1300; // m: from farther off no wire is seen

export default {
  name: 'brudaremossen-mast',
  order: 13, // before the outskirts ask what stands here
  async init(ctx) {
    if (!ctx.outskirtsComing) return; // no ground there
    const { kit, mat, circle } = await createSites(ctx, 'brudaremossen-mast', { closed: true });
    let stands = true;
    const blocks = [[MAST, WIRES], [TOWER, OLD_WIRES]].flatMap(([[x, z], wires]) => ends(wires).flatMap((off) => WAYS.map(([u, v]) => [[x + u * off, z + v * off], 1.6, 1.2]))); // what holds the wires
    for (const [at, r, h] of [[MAST, 1.7, TIP], [TOWER, R, OLD_TIP], ...blocks]) {
      const ring = circle(...at, r, 12), house = { r: [Array.from(ring, (v, i) => Math.round(v * (i % 2 ? -10 : 10)))], h: h * 10 }; // as in buildings.json
      ctx.addCollider(ring, 'building', house);
      ctx.addPassRule((x, z, c) => c.data === house && !stands);
    }
    ctx.later('brudaremossen-mast', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      stands = !!ctx.terrain?.beyond;
      if (!stands) throw new Error('no ground beyond the map');
      const show = async (build, [x, z], name) => {
        const parts = kit.parts(), ground = ctx.heightAt(x, z);
        build(parts, (dx, dz) => ctx.heightAt(x + dx, z + dz) - ground);
        const mesh = new THREE.Mesh(parts.merge(), mat);
        mesh.name = name;
        mesh.position.set(x, ground, z);
        mesh.castShadow = mesh.receiveShadow = true;
        await add(slim(mesh));
        return mesh;
      };
      const mast = await show(great, MAST, 'brudaremossen-mast'), tower = await show(old, TOWER, 'brudaremossen-tower');
      const wires = [await show(wiresOf(WIRES, SIDE), MAST, 'brudaremossen-wires'), await show(wiresOf(OLD_WIRES, OLD_SIDE), TOWER, 'brudaremossen-old-wires')];
      for (const w of wires) w.castShadow = false;
      const lamp = ({ position: { x, y, z } }, ...up) => up.flatMap((h) => [-1, 1].map((s) => [x + s * 1.6, y + h, z]));
      await add(redLamps(ctx, [...lamp(mast, TIP, 220, 110), ...lamp(tower, OLD_TIP)], 'brudaremossen-lamps'));
      ctx.onUpdate(() => { const { x, z } = ctx.camera.position, near = Math.hypot(x - MAST[0], z - MAST[1]) < NEAR; for (const w of wires) w.visible = near; });
    }, { standard: true });
  },
};

/** A lattice with three sides, `side` m wide, from y0 to y1; inside it the lift and the cables, which close it to the eye from afar. */
function lattice(p, side, y0, y1, thick) {
  const r = side / Math.sqrt(3), feet = WAYS.map(([x, z]) => [x * r, z * r]), n = Math.round((y1 - y0) / side), step = (y1 - y0) / n;
  for (const [x, z] of feet) p.limb([x, y0, z], [x, y1, z], thick, thick, STEEL, 5);
  p.block(-side * 0.2, side * 0.2, y0, y1, -side * 0.14, side * 0.14, INSIDE);
  for (let i = 0; i < n; i++) feet.forEach(([x, z], k) => {
    const [u, v] = feet[(k + 1) % 3], y = y0 + i * step;
    p.limb([x, y, z], [u, y, v], thick * 0.45, thick * 0.45, STEEL, 3);
    p.limb(i % 2 ? [x, y, z] : [u, y, v], i % 2 ? [u, y + step, v] : [x, y + step, z], thick * 0.45, thick * 0.45, STEEL, 3);
  });
}

const drum = (p, r, y, out, k, hex = DISH) => { const [x, z] = WAYS[k]; p.limb([x * out, y, z * out], [x * (out + 0.7), y, z * (out + 0.7)], r, r, hex, 12); };

function great(p) {
  p.cyl(1.9, 2.3, 3.4, 12, CONCRETE, 0, -0.7, 0);
  lattice(p, SIDE, 1, TOP, 0.13);
  for (const y of [100, 138, 141, 200, TOP]) p.cyl(2.3, 2.3, 0.2, 12, STEEL, 0, y, 0);
  p.box(3.4, 3, 3.4, CABIN, 0, 216, 0); // the hut 215 m up
  for (let y = 238; y < 280; y += 4.2) for (const [x, z] of WAYS) p.limb([x * 1.4, y, z * 1.4], [x * 3, y, z * 3], 0.09, 0.09, AERIAL, 4); // aerials for the radio
  [[139.5, 0], [139.8, 1], [139.5, 2], [92, 1], [201.5, 0]].forEach(([y, k]) => drum(p, 1.2, y, 1.7, k));
  p.cyl(1.7, 1.7, 3.2, 12, CABIN, 0, TOP + 1.7, 0);
  p.cyl(0.8, 0.8, 15, 10, AERIAL, 0, TOP + 10.8, 0); p.cyl(0.45, 0.45, 9, 10, AERIAL, 0, TOP + 22.8, 0); p.cyl(0.1, 0.16, 3.7, 6, STEEL, 0, TIP - 1.85, 0);
}

function old(p) {
  p.cyl(R, R, OLD + 3, 24, CONCRETE, 0, OLD / 2 - 1.5, 0);
  p.cyl(7, 5.4, 0.9, 24, RIM, 0, RING, 0);
  p.cyl(7, 7, 0.12, 24, CONCRETE, 0, RING + 0.5, 0);
  for (let i = 0; i < 24; i++) { // the rail round it
    const at = (k, y) => [Math.cos(k * Math.PI / 12) * 6.8, RING + y, Math.sin(k * Math.PI / 12) * 6.8];
    p.limb(at(i, 0.5), at(i, 1.7), 0.04, 0.04, STEEL, 4); p.limb(at(i, 1.7), at(i + 1, 1.7), 0.04, 0.04, STEEL, 4);
  }
  for (const [y, r, k] of [[53, 1.5, 0], [54, 1.2, 1], [58, 1.5, 2], [64, 1.2, 0], [66, 1, 2]]) drum(p, r, y, R, k);
  p.cyl(R + 0.3, R + 0.3, 0.6, 24, RIM, 0, OLD, 0);
  p.cyl(2.6, 2.6, 3, 16, CABIN, 0, OLD + 1.8, 0);
  lattice(p, OLD_SIDE, OLD + 3.3, OLD_TIP - 6, 0.1);
  p.cyl(0.12, 0.2, 6, 6, STEEL, 0, OLD_TIP - 3, 0);
  [[126, 1], [128, 0], [141, 2], [145, 1], [146, 0]].forEach(([y, k]) => drum(p, 1, y, 1.1, k));
}

const wiresOf = (wires, side) => (p, ground) => {
  for (const [x, z] of WAYS) {
    for (const [up, off] of wires) p.limb([x * side * 0.55, up, z * side * 0.55], [x * off, ground(x * off, z * off) + 0.9, z * off], 0.05, 0.05, WIRE, 3);
    for (const off of ends(wires)) p.box(2.6, 2.4, 2.6, CONCRETE, x * off, ground(x * off, z * off), z * off);
  }
};
