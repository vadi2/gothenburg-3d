// The clear railing round the running track on the roof of the parking house on Heden (landmarks/heden-car-park.js), and no street lamps in its ground floor, which one can ride through.
import { pointInRing } from '../core/geo.js';
import { PLACE, TOP } from '../landmarks/heden-car-park.js';

export default {
  name: 'heden-car-park-glass',
  order: 22.5, // after nordstan-inside.js, whose `indoors` it adds to
  init(ctx) {
    const { THREE } = ctx, { origin: [x0, z0], heading, door, ring } = PLACE;
    const h = (heading * Math.PI) / 180, c = Math.cos(h), s = Math.sin(h), world = ([x, z]) => [x0 + x * c + z * s, z0 - x * s + z * c];
    const edge = Float64Array.from(ring.flatMap(world)), others = ctx.indoors, y = ctx.heightAt(...world(door)) + TOP;
    ctx.indoors = (x, z) => (x > 725 && x < 855 && z > 465 && z < 600 && pointInRing(x, z, edge)) || !!others?.(x, z);
    const at = [], normal = [];
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], [p, q] = [a, b].map((v) => world([v[0] - n[0] * 0.08, v[1] - n[1] * 0.08]));
      for (const [v, up] of [[p, 0], [q, 0], [q, 1], [p, 0], [q, 1], [p, 1]]) { at.push(v[0], y + 0.08 + up * 1.12, v[1]); normal.push(n[0] * c + n[1] * s, 0, n[1] * c - n[0] * s); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    const panes = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#a9c8cc', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
    panes.name = 'heden-car-park-glass';
    ctx.scene.add(panes);
  },
};
