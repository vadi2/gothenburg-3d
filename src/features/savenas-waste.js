// The city's plant for burning waste at Sävenäs: the chimney that the whole valley sees, the ducts on its roofs, the conveyor over the street, the band of glass under the roof of the boiler house and the pattern of its long wall towards the railway (T56).
// Places are traced on the city's aerial photo of 2025 (CC0), corrected for how far high things lean in it; the chimney's shaft is surveyed. The walls are off photographs in the city's papers for its new plan. docs/reference/savenas-utby.md.
// The houses of the plant are in src/buildings/districts/utby.js.
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';

const AT = [5131.7, -2732.6]; // the chimney, x and z in metres; all below is measured from there
const SHAFT = paint('#c9cdcd', 'smooth'), DUCT = paint('#d8dbd9', 'smooth'), STEEL = paint('#7b8386', 'smooth'), FLUE = paint('#8d9698', 'smooth'), LAMP = paint('#d8402f', 'smooth'), GREY = paint('#a4aaab', 'smooth'), PALE = paint('#dcdfdd', 'smooth'), DARK = paint('#8b9395', 'smooth'), SLATE = paint('#5a656c', 'smooth');
const PANE = paint('#3f4e58', 'pane'), LIT = paint('#41505a', 'paneLit');
const CHIMNEY = { r: 3.3, shaft: 118.6, top: 125 };
const OUT = 0.12; // m: how far the pattern stands off the wall

/** The long wall towards the railway: corner after corner, x and z, from the west. */
const WALL = [[5036.3, -2683.8], [5071.1, -2687.6], [5108, -2692.4], [5170.8, -2715]];
// On each of its three parts, metres along it and up: fields of another grey, then bands of windows as from, to, the middle and the height
const FIELDS = [
  [[SLATE, [[0, 1.5], [3.6, 1.5], [3.6, 23.6], [0, 23.6]]]],
  [[PALE, [[3, 1.2], [31, 1.2], [18, 17]]], [DARK, [[24, 19.4], [36.8, 19.4], [36.8, 8]]]],
  [[DARK, [[0.1, 19.4], [14, 19.4], [6, 5], [0.1, 8]]], [PALE, [[27, 1.2], [66, 1.2], [66, 19.4], [44, 19.4]]], [PANE, [[50, 12], [53, 8.6], [56, 12], [53, 15.4]]]],
];
const BANDS = [
  [...[5.4, 9.6, 13.8, 18].map((y) => [6, 33, y, 1.5]), ...[4, 8, 12, 16, 20].map((y) => [0.4, 3.2, y, 3.2])],
  [[1, 9, 5.4, 1.5], [1, 9, 9.6, 1.5], [1, 36, 13.8, 1.3]],
  [[1, 38, 13.8, 1.3], [58, 64, 14, 0.9]],
];

export default {
  name: 'savenas-waste',
  order: 13, // before the outskirts ask what stands here, and beside the houses of eastern-estates.js
  async init(ctx) {
    if (!ctx.outskirtsComing) return; // no ground there
    const { kit, mat, circle } = await createSites(ctx, 'savenas-waste', { closed: true });
    let stands = true;
    const ring = circle(...AT, CHIMNEY.r), house = { r: [Array.from(ring, (v, i) => Math.round(v * (i % 2 ? -10 : 10)))], h: 1186 }; // as in buildings.json
    ctx.addCollider(ring, 'building', house);
    ctx.addPassRule((x, z, c) => !stands && c.data === house);
    ctx.later('savenas-waste', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      stands = !!ctx.terrain?.beyond;
      if (!stands) throw new Error('no ground beyond the map');
      const base = ctx.heightAt(...AT), parts = kit.parts();
      plant(parts);
      const mesh = new THREE.Mesh(parts.merge(), mat);
      mesh.name = 'savenas-waste';
      mesh.position.set(AT[0], base, AT[1]);
      mesh.castShadow = mesh.receiveShadow = true;
      await add(mesh);
    }, { standard: true });
  },
};

function plant(p) {
  const from = (x, z, y) => [x - AT[0], y, z - AT[1]];
  const pipe = (points, r, hex = DUCT) => points.forEach((q, i) => { const at = from(...q); if (i) p.limb(from(...points[i - 1]), at, r, r, hex, 12); if (i && i < points.length - 1) p.ball(r, hex, ...at); });

  // The chimney: a pale shaft, four flues that rise out of it, red lamps at the top and half way up
  p.cyl(CHIMNEY.r, CHIMNEY.r, CHIMNEY.shaft + 1, 28, SHAFT, 0, CHIMNEY.shaft / 2 - 0.5, 0);
  for (const y of [70, CHIMNEY.shaft - 3]) for (let i = 0; i < 4; i++) { const a = (i / 2 + 0.25) * Math.PI; p.box(0.5, 0.7, 0.5, LAMP, Math.cos(a) * (CHIMNEY.r + 0.2), y, Math.sin(a) * (CHIMNEY.r + 0.2)); }
  p.cyl(CHIMNEY.r + 0.25, CHIMNEY.r + 0.25, 0.4, 28, STEEL, 0, CHIMNEY.shaft, 0);
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.cyl(1.1, 1.1, CHIMNEY.top - CHIMNEY.shaft + 1, 14, FLUE, u * 1.35, (CHIMNEY.top + CHIMNEY.shaft - 1) / 2, v * 1.35);

  // Ducts on the roofs of the long house, and up to the filters
  pipe([[5040.2, -2720.5, 26.3], [5039.2, -2711.3, 26.3], [5066, -2713.3, 26.3], [5070, -2713.7, 22.6], [5124.6, -2719.2, 22.6], [5137, -2720.8, 22.6], [5146.2, -2715, 22.6], [5146.2, -2715, 19.5]], 1.25);
  pipe([[5078.8, -2714.2, 22.6], [5081, -2696.7, 22.6], [5122, -2699.2, 22.6], [5122, -2699.2, 19.5]], 1.1);
  pipe([[5151.2, -2729.6, 34], [5151.2, -2726.5, 34], [5152, -2725, 22.6], [5151.2, -2715, 22.6], [5151.2, -2715, 19.5]], 1.4);
  pipe([[5060, -2716, 23.6], [5060, -2716, 36], [5060, -2726, 36]], 1.3);

  // The stairs of the boiler house in their round tower of glass
  p.box(7, 13, 5, GREY, ...from(5054.6, -2767.4, 28.5));
  p.cyl(2.3, 2.3, 34, 18, PANE, ...from(5050.4, -2767, 17)); p.cyl(2.4, 2.4, 0.5, 18, STEEL, ...from(5050.4, -2767, 34.2));

  // The conveyor from the hall across the street, up to the bunker
  const a = new THREE.Vector3(...from(5094.5, -2859.5, 16)), b = new THREE.Vector3(...from(5105.8, -2794.5, 29)), way = b.clone().sub(a), l = way.length();
  const side = new THREE.Vector3(way.z, 0, -way.x).normalize(), up = way.normalize().clone().cross(side);
  p.add(new THREE.BoxGeometry(2.8, 2.6, l), GREY, new THREE.Matrix4().makeBasis(side, up, way).setPosition(a.clone().add(b).multiplyScalar(0.5)));

  // The gates at its foot, under a flat roof
  const gate = [[5034, -2732.5], [5035.1, -2721.2]];
  panels(p, from, ...gate, [[SLATE, [[0.6, 0], [10.8, 0], [10.8, 5.6], [0.6, 5.6]]]], [[1, 5.2, 2.6, 4.8], [6.2, 10.4, 2.6, 4.8]]);
  p.add(new THREE.BoxGeometry(11.4, 0.9, 5), GREY, new THREE.Matrix4().makeRotationY(-Math.atan2(gate[1][1] - gate[0][1], gate[1][0] - gate[0][0])).setPosition(...from(5032.1, -2726.6, 6.4)));

  // The band of glass under the roof of the boiler house
  const crown = [[5066.2, -2724.3], [5035.1, -2721.2], [5034, -2732.5]];
  for (let i = 1; i < crown.length; i++) panels(p, from, crown[i], crown[i - 1], [], [[0.4, Infinity, 41.4, 3.6]], LIT);
  for (let i = 1; i < WALL.length; i++) panels(p, from, WALL[i - 1], WALL[i], FIELDS[i - 1], BANDS[i - 1]);
}

/** Fields and bands of windows on the wall from a to b, whose outside is on the right hand when one walks that way in the plan (x east, z south). */
function panels(p, from, a, b, fields, bands, glass = PANE) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], out = [-u[1], u[0]];
  const place = (off) => new THREE.Matrix4().makeBasis(new THREE.Vector3(u[0], 0, u[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(out[0], 0, out[1])).setPosition(...from(a[0] + out[0] * off, a[1] + out[1] * off, 0));
  for (const [hex, ring] of fields) p.add(new THREE.ExtrudeGeometry(new THREE.Shape(ring.map(([s, y]) => new THREE.Vector2(s, y))), { depth: OUT, bevelEnabled: false }), hex, place(-0.02));
  for (const [s0, s1, y, h] of bands) {
    const end = Math.min(s1, l - 0.4);
    p.add(new THREE.BoxGeometry(end - s0, h, 0.2), glass, place(0.08).multiply(new THREE.Matrix4().makeTranslation((s0 + end) / 2, y, 0)));
    for (let s = s0 + 2.4; s < end - 1; s += 2.4) p.add(new THREE.BoxGeometry(0.14, h, 0.26), STEEL, place(0.08).multiply(new THREE.Matrix4().makeTranslation(s, y, 0)));
  }
}
