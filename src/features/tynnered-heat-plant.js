// The heat plant in the wood of southern Tynnered (T70): the round brick chimney that comes out of its lower roof, the drum on its tank, and the lattice mast for aerials on the rock south of it.
// Places, widths and colours: the city's aerial photo of 2025. How tall chimney and mast are is worked out from the chimney's shadow, measured against that of the halls, whose roofs are surveyed, and from how far
// both lean in the photo: 5 m more or less. How much the drum stands up, and what hangs on the mast, is a guess. The halls and the tank: pipeline/onnered-south.json.
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';
import { slim } from '../yards/slim.js';

const CHIMNEY = [-4559.7, 6469.2], TANK = [-4564, 6482.3], MAST = [-4535.7, 6501.5]; // x, z of their middles
const TALL = 50, WIDE = 1.55, NARROW = 1.2; // m: the chimney, and half its width at the foot and at the top
const HIGH = 36, FOOT = 2.2, HEAD = 0.6, STAGES = 12; // m: the mast, half its side at the foot and at the top; its panels, one above the other
const BRICK = paint('#a57f6e', 'brick'), BAND = paint('#6f625c', 0), SOOT = paint('#2c2a29', 0), LID = paint('#c4cac3', 0), STEEL = paint('#a7adb0', 0), AERIAL = paint('#dfe2e1', 0);

export default {
  name: 'tynnered-heat-plant',
  order: 13, // before the outskirts ask what stands here
  async init(ctx) {
    if (!ctx.outskirtsComing) return; // no ground there
    const { kit, mat, circle } = await createSites(ctx, 'tynnered-heat-plant', { closed: true });
    let stands = true;
    const ring = circle(...MAST, FOOT * 1.3, 8), house = { r: [Array.from(ring, (v, i) => Math.round(v * (i % 2 ? -10 : 10)))], h: HIGH * 10 }; // as in buildings.json
    ctx.addCollider(ring, 'building', house);
    ctx.addPassRule((x, z, c) => c.data === house && !stands);
    ctx.later('tynnered-heat-plant', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      stands = !!ctx.terrain?.beyond;
      if (!stands) throw new Error('no ground beyond the map');
      for (const [build, [x, z], name] of [[chimney, CHIMNEY, 'chimney'], [drum, TANK, 'drum'], [mast, MAST, 'mast']]) {
        const parts = kit.parts();
        build(parts);
        const mesh = new THREE.Mesh(parts.merge(), mat);
        mesh.name = `tynnered-${name}`;
        mesh.position.set(x, ctx.heightAt(x, z), z);
        mesh.castShadow = mesh.receiveShadow = true;
        await add(slim(mesh));
      }
    }, { standard: true });
  },
};

function chimney(p) {
  const at = (y) => WIDE + ((NARROW - WIDE) * y) / TALL;
  p.cyl(NARROW, WIDE + 0.02, TALL + 1, 28, BRICK, 0, TALL / 2 - 0.5, 0);
  for (let y = 12; y < TALL - 2; y += 5) p.cyl(at(y) + 0.03, at(y) + 0.03, 0.12, 28, BAND, 0, y, 0); // the iron rings round it
  p.cyl(NARROW + 0.16, NARROW + 0.06, 1, 28, BRICK, 0, TALL - 0.5, 0);
  p.cyl(NARROW - 0.25, NARROW - 0.25, 0.06, 20, SOOT, 0, TALL + 0.02, 0);
}

const drum = (p) => p.cyl(4.1, 4.1, 2.4, 32, LID, 0, 3.15, 0); // from inside the tank, whose roof lies behind a parapet

function mast(p) {
  const side = (y) => FOOT + ((HEAD - FOOT) * y) / HIGH, corner = (k, y) => { const a = (k * Math.PI) / 2 + Math.PI / 4 + 0.65, r = side(y) * Math.SQRT2; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  // The panels grow lower upwards, as the mast grows narrower.
  const level = (i) => HIGH * (1 - (1 - i / STAGES) ** 1.35);
  for (let k = 0; k < 4; k++) {
    p.limb(corner(k, -1), corner(k, HIGH), 0.11, 0.07, STEEL, 5);
    for (let i = 0; i < STAGES; i++) {
      const y0 = level(i), y1 = level(i + 1);
      p.limb(corner(k, y0), corner(k + 1, y1), 0.04, 0.04, STEEL, 3); p.limb(corner(k + 1, y0), corner(k, y1), 0.04, 0.04, STEEL, 3);
      p.limb(corner(k, y1), corner(k + 1, y1), 0.04, 0.04, STEEL, 3);
    }
  }
  // Aerials: upright boxes at two heights, three to a height, on arms.
  for (const y of [HIGH - 1.2, HIGH - 5]) for (let k = 0; k < 3; k++) {
    const a = 0.4 + (k * Math.PI * 2) / 3, u = Math.cos(a), v = Math.sin(a);
    p.limb([0, y, 0], [u * 1.7, y, v * 1.7], 0.05, 0.05, STEEL, 4);
    p.limb([u * 1.8, y - 1, v * 1.8], [u * 1.8, y + 1, v * 1.8], 0.16, 0.16, AERIAL, 6);
  }
  p.cyl(0.03, 0.05, 3, 5, STEEL, 0, HIGH + 1.5, 0);
}
