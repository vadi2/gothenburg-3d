// By Jättesten's boiler house: its tall chimney stands beside the house, and its porch before it, so buildings.js does not make them solid; and three flagpoles in the bed along the street.
import { LOOKS } from '../buildings/districts/jattesten.js';
import { model, cyl } from './street-models.js';

const PORCH = [-3640.4, -1228.2, -3638.4, -1228.8, -3636.9, -1223.7, -3638.8, -1223.1]; // x, z of its corners: 15.85 to 21.15 m along the street wall, 2 m out, as porch() in jattesten-art.js draws it
// Two of the poles where their shadows start on the aerial photo of 2023, the northern one as far on again: that one is a guess, and so is how tall they are.
const POLES = [[-3648.4, -1242.9], [-3649.4, -1247.3], [-3650.4, -1251.7]], TALL = 8;

export default {
  name: 'jattesten-boiler-house',
  order: 42,
  init(ctx) {
    const { THREE, scene } = ctx, parts = [];
    ctx.addCollider(Float64Array.from(LOOKS.jattClubSouth.tower[0].ring, (v, i) => (i % 2 ? -v : v)), 'building');
    ctx.addCollider(Float64Array.from(PORCH), 'building');
    const [[x0, z0]] = POLES, y0 = ctx.heightAt(x0, z0);
    for (const [x, z] of POLES) {
      const dx = x - x0, dz = z - z0, foot = ctx.heightAt(x, z) - y0;
      parts.push([cyl(THREE, 0.032, 0.055, TALL, 10, dx, foot + TALL / 2, dz), '#f2f2ee'], [cyl(THREE, 0.06, 0.06, 0.06, 8, dx, foot + TALL, dz), '#d8d8d4']);
      ctx.addCollider(Float64Array.from([-1, -1, 1, -1, 1, 1, -1, 1].map((s, i) => (i % 2 ? z : x) + 0.1 * s)), 'building');
    }
    const poles = new THREE.Mesh(model(THREE, parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
    Object.assign(poles, { name: 'jattesten-flagpoles', castShadow: true });
    poles.position.set(x0, y0, z0);
    scene.add(poles);
  },
};
