// What stands in gardens on roofs (T42): playhouses, roofs on posts and railings at Nordostpassagen, tubs, tables and railings on the courts by Majviken; and the shrubs there and in Annedal, which
// yards.js draws. Where: src/yards/nordost-deck.js, majviken-decks.js and seen-yards.js.
import { BoxGeometry, Color, CylinderGeometry, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GARAGE_DOOR, HALL_HOLE, MAJVIKEN_DECKS, MAJVIKEN_SHRUBS } from '../yards/majviken-decks.js';
import { SEEN_SHRUBS } from '../yards/seen-yards.js';
import { BAY_WALLS, DECK, NORDOST_SHRUBS, ON_DECK, ON_GROUND, RAILS, SHEDS } from '../yards/nordost-deck.js';

const CONCRETE = '#a9a79f', FOOT = 0.4; // m into the ground
const SEEN = 700; // m

/** Name: its middle, and its pieces as [height of the floor under x, z; the pieces on it]. */
const bay = (ctx) => ([x, z, w, d]) => { const y = ctx.heightAt(x, z) - FOOT; return [() => y, [[x, z, w, d, 0, DECK + 0.1 - y, CONCRETE]]]; };
const PLACES = {
  'nordost-deck': { middle: [-1156, 1708], floors: (ctx) => [[() => DECK, [...ON_DECK, ...RAILS]], ...BAY_WALLS.map(bay(ctx)), [ctx.heightAt, ON_GROUND]] },
  'majviken-decks': { middle: [-2640, 1330], floors: (ctx) => [...MAJVIKEN_DECKS.map(({ floor, things }) => [() => floor, things]), [ctx.heightAt, GARAGE_DOOR]] },
};

export default {
  name: 'deck-gardens',
  order: 44, // after the ground, before yards.js
  init(ctx) {
    (ctx.gardenHedges ??= []).push(...NORDOST_SHRUBS, ...SEEN_SHRUBS, ...MAJVIKEN_SHRUBS);
    for (const [x, z, w, d] of SHEDS) ctx.addCollider(Float64Array.of(x - w / 2, z - d / 2, x + w / 2, z - d / 2, x + w / 2, z + d / 2, x - w / 2, z + d / 2), 'landmark');
    (ctx.groundHoles ??= []).push(HALL_HOLE); // terrain-trenches.js opens the ground
    const meshes = {};
    ctx.onUpdate(() => {
      const { x, z } = ctx.camera.position;
      for (const name in PLACES) {
        const { middle, floors } = PLACES[name], near = Math.hypot(x - middle[0], z - middle[1]) < SEEN;
        if (near && !meshes[name]) ctx.scene.add((meshes[name] = build(name, floors(ctx))));
        if (meshes[name]) meshes[name].visible = near;
      }
    });
  },
};

function build(name, floors) {
  /** A box, turned about its middle, or without a depth a round thing. */
  const solid = (floor) => ([x, z, w, d, y, h, colour, turn = 0]) => {
    const g = (d ? new BoxGeometry(w, h, d) : new CylinderGeometry(w / 2, w / 2, h, 16)).rotateY(turn).translate(x, floor(x, z) + y + h / 2, z), c = new Color(colour).toArray();
    g.deleteAttribute('uv');
    g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3));
    return g;
  };
  const mesh = new Mesh(mergeGeometries(floors.flatMap(([floor, things]) => things.map(solid(floor)))), new MeshLambertMaterial({ vertexColors: true }));
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
