// Göta älv, canals (Vallgraven), ponds. Water blocks the bike except on bridges.
import { flatToXZArray, triangulateRings, buildRibbons, flatNormals } from '../core/geo.js';

export default {
  name: 'water',
  order: 15,
  async init(ctx) {
    const { THREE } = ctx;
    const { water } = await ctx.load('water');
    const pos = [], lines = [];
    const blue = new THREE.Color('#3f6b86');
    for (const w of water) {
      if (w.r) {
        triangulateRings(w.r, 0.05, pos);
        ctx.addCollider(flatToXZArray(w.r[0]), 'water', w);
      } else if (w.l) {
        lines.push({ xz: flatToXZArray(w.l), width: 2, y: 0.05, color: blue });
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(flatNormals(g.attributes.position.array), 3));
    const mat = new THREE.MeshPhongMaterial({ color: blue, shininess: 80, specular: '#9fb8c8' });
    const mesh = new THREE.Mesh(g, mat);
    mesh.name = 'water';
    mesh.receiveShadow = true;
    ctx.scene.add(mesh);
    if (lines.length) ctx.scene.add(new THREE.Mesh(buildRibbons(lines), new THREE.MeshLambertMaterial({ vertexColors: true })));
    ctx.water = { mesh, material: mat };
  },
};
