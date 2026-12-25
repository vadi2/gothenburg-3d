// Björkekärr's water tower, finished 1969, by Jan Wallinder: a mushroom of grey concrete inside a ring of garages, on the hill south-west of Robertshöjd.
// Its shape is read off the photo on the city's page about its water towers, the width of the tank and its height (32.5 m) off the base map, the roof off the aerial photo of 2025. docs/reference/kalltorp.md.
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';

const AT = [5066.3, -544.6], PLATES = 14, PLATE = 0.73; // PLATE: how much of its share of the way round a raised plate takes, the rest is groove
const CONCRETE = paint('#8b867b', 'ochre'), UNDER = paint('#7b756a', 'ochre'), LIME = paint('#a8a397', 'ochre'), GROOVE = paint('#706a5f', 'ochre'), SHEET = paint('#73828d', 'copper'), DOOR = paint('#6b6d6c', 0), DARK = paint('#33322f', 0), POLE = paint('#c9cbc8', 0);
// From the ground to the edge of the roof: [radius, height, depth of the grooves], metres.
const STEM = 3.45, NECK = 17.7, OUT = 13.6, TOP = 32.5;
const PROFILE = [[STEM, NECK, 0.12], [3.75, 18.25, 0.13], [4.5, 18.75, 0.15], [6, 19.4, 0.2], [9, 21, 0.26], [11.4, 22.6, 0.3], [12.6, 23.8, 0.3], [13.3, 25.3, 0.3], [OUT, 27.2, 0.3], [13.5, 29.4, 0.3]];
const DOOR_AT = Math.atan2(-0.77, -0.64); // north-west, where the road arrives

export default {
  name: 'bjorkekarr-tower',
  order: 13, // before the outskirts ask what stands here, and beside the houses of eastern-estates.js
  async init(ctx) {
    if (!ctx.outskirtsComing) return; // no ground there
    const { kit, mat, circle } = await createSites(ctx, 'bjorkekarr-tower', { closed: true });
    let stands = true;
    const ring = circle(...AT, STEM, 14), house = { r: [Array.from(ring, (v, i) => Math.round(v * (i % 2 ? -10 : 10)))], h: TOP * 10 }; // as in buildings.json
    ctx.addCollider(ring, 'building', house);
    ctx.addPassRule((x, z, c) => c.data === house && !stands);
    ctx.later('bjorkekarr-tower', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      stands = !!ctx.terrain?.beyond;
      if (!stands) throw new Error('no ground beyond the map');
      const parts = kit.parts(), ground = Math.min(...Array.from({ length: 14 }, (_, i) => ctx.heightAt(ring[2 * i], ring[2 * i + 1])));
      tower(parts);
      const mesh = new THREE.Mesh(parts.merge(), mat);
      mesh.name = 'bjorkekarr-tower';
      mesh.position.set(AT[0], ground, AT[1]);
      mesh.castShadow = mesh.receiveShadow = true;
      await add(mesh);
    }, { standard: true });
  },
};

function tower(p) {
  const share = (2 * Math.PI) / PLATES, start = DOOR_AT - (PLATE * share) / 2; // the door is in the middle of a plate
  const at = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
  const faces = new Map();
  const quad = (hex, a, b, c, d) => { let list = faces.get(hex); if (!list) faces.set(hex, list = []); list.push(...a, ...c, ...b, ...a, ...d, ...c); };
  /** One course all the way round, from [radius, height, groove] to the next. */
  const course = (hex, [r0, y0, g0], [r1, y1, g1]) => {
    for (let i = 0; i < PLATES; i++) {
      const a = start + i * share, half = a + (PLATE * share) / 2, b = a + PLATE * share, c = a + share;
      quad(hex, at(a, r0, y0), at(half, r0, y0), at(half, r1, y1), at(a, r1, y1));
      quad(hex, at(half, r0, y0), at(b, r0, y0), at(b, r1, y1), at(half, r1, y1));
      quad(g1 ? GROOVE : hex, at(b, r0, y0), at(b, r0 - g0, y0), at(b, r1 - g1, y1), at(b, r1, y1));
      quad(g1 ? GROOVE : hex, at(b, r0 - g0, y0), at(c, r0 - g0, y0), at(c, r1 - g1, y1), at(b, r1 - g1, y1));
      quad(g1 ? GROOVE : hex, at(c, r0 - g0, y0), at(c, r0, y0), at(c, r1, y1), at(c, r1 - g1, y1));
    }
  };
  course(CONCRETE, [STEM, -2, 0.12], PROFILE[0]);
  for (let i = 1; i < PROFILE.length; i++) course(i > 1 && i < 7 ? UNDER : CONCRETE, PROFILE[i - 1], PROFILE[i]);
  course(LIME, [13.5, 29.4, 0.3], [13.47, 29.65, 0.3]); // washed out along the joint
  course(CONCRETE, [13.47, 29.65, 0.3], [13.3, 31.8, 0.3]);
  course(CONCRETE, [13.36, 31.8, 0.3], [13.36, TOP, 0.3]);
  // The edge, and behind it the roof: eight fields of sheet that rise to a slab of concrete with a hatch
  course(CONCRETE, [13.36, TOP, 0.3], [12.9, TOP, 0]);
  course(CONCRETE, [12.9, TOP, 0], [12.9, TOP - 0.4, 0]);
  p.lathe([[12.95, TOP - 0.4], [3.1, TOP + 0.75], [3.1, TOP + 0.95]], 24, SHEET, 0, 0, 0);
  p.cyl(3.15, 3.15, 0.15, 24, CONCRETE, 0, TOP + 0.98, 0);
  p.box(1.1, 1, 2.2, DARK, -0.9, TOP + 1.5, -1.1);
  for (let i = 0; i < 8; i++) p.limb(at((i + 0.5) * Math.PI / 4, 3.1, TOP + 0.77), at((i + 0.5) * Math.PI / 4, 12.9, TOP - 0.36), 0.05, 0.05, SHEET, 4);
  for (const [hex, list] of faces) p.tris(list, hex);
  // The door, its frame and roof
  const turn = -DOOR_AT + Math.PI / 2, put = (w, h, d, hex, out, y, side = 0) => {
    const c = Math.cos(DOOR_AT), s = Math.sin(DOOR_AT);
    p.add(new THREE.BoxGeometry(w, h, d), hex, new THREE.Matrix4().makeRotationY(turn).setPosition(c * out - s * side, y, s * out + c * side));
  };
  put(2.3, 2.45, 0.5, CONCRETE, STEM - 0.1, 1.1); put(1.75, 2.1, 0.06, DOOR, STEM + 0.17, 1.02); put(0.04, 2.1, 0.02, DARK, STEM + 0.21, 1.02); put(2.6, 0.2, 1.1, CONCRETE, STEM + 0.05, 2.42);
  // Masts on the edge: where in the photo, how high by eye
  for (const [a, h, r] of [[-0.62, 1.8, 0.05], [-0.3, 1.6, 0.13], [0.2, 2.9, 0.12], [0.31, 1.5, 0.16], [0.42, 2.2, 0.05], [0.95, 1.3, 0.05], [2.4, 1.8, 0.08], [3.6, 2.2, 0.1], [4.5, 1.5, 0.06]]) p.limb(at(DOOR_AT + a, 13.55, TOP - 1), at(DOOR_AT + a, 13.55, TOP + h), r, r, POLE, 6);
}
