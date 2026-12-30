// Playhouses and roofs on posts in the garden and the yards at Nordostpassagen (T42), and the shrubs there and in Annedal, which yards.js draws. Where: src/yards/nordost-deck.js and seen-yards.js.
import { BoxGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SEEN_SHRUBS } from '../yards/seen-yards.js';
import { BAY_WALLS, DECK, NORDOST_SHRUBS, ON_DECK, ON_GROUND, RAILS, SHEDS } from '../yards/nordost-deck.js';

const CONCRETE = '#a9a79f', FOOT = 0.4; // m into the ground
const MIDDLE = [-1156, 1708], SEEN = 700; // m

export default {
  name: 'nordost-deck',
  order: 44, // after the ground, before yards.js
  init(ctx) {
    (ctx.gardenHedges ??= []).push(...NORDOST_SHRUBS, ...SEEN_SHRUBS);
    for (const [x, z, w, d] of SHEDS) ctx.addCollider(Float64Array.of(x - w / 2, z - d / 2, x + w / 2, z - d / 2, x + w / 2, z + d / 2, x - w / 2, z + d / 2), 'landmark');
    let mesh = null;
    ctx.onUpdate(() => {
      const { x, z } = ctx.camera.position, near = Math.hypot(x - MIDDLE[0], z - MIDDLE[1]) < SEEN;
      if (near && !mesh) ctx.scene.add((mesh = build(ctx)));
      if (mesh) mesh.visible = near;
    });
  },
};

function build(ctx) {
  const box = (floor) => ([x, z, w, d, y, h, colour]) => {
    const g = new BoxGeometry(w, h, d).translate(x, floor(x, z) + y + h / 2, z), c = new Color(colour).toArray();
    g.deleteAttribute('uv');
    g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3));
    return g;
  };
  const bay = ([x, z, w, d]) => { const y = ctx.heightAt(x, z) - FOOT; return box(() => y)([x, z, w, d, 0, DECK + 0.1 - y, CONCRETE]); };
  const mesh = new Mesh(mergeGeometries([...[...ON_DECK, ...RAILS].map(box(() => DECK)), ...BAY_WALLS.map(bay), ...ON_GROUND.map(box((x, z) => ctx.heightAt(x, z)))]), new MeshLambertMaterial({ vertexColors: true }));
  mesh.name = 'nordost-deck';
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
