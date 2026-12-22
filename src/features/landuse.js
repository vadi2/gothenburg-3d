// Parks, lawns, pitches, plazas.
import { triangulateRings, flatNormals } from '../core/geo.js';

const COLORS = {
  grass: '#7f9a5c', park: '#76935a', garden: '#7c9860', recreation_ground: '#7c9860', village_green: '#7f9a5c',
  meadow: '#8aa264', cemetery: '#71895a', allotments: '#86995f', playground: '#a39a72', pitch: '#6e8f55',
  golf_course: '#7fa35e', fairway: '#86ab63', green: '#8db968', tee: '#8db968', flowerbed: '#8e7f5a',
  plaza: '#b3aa98', pedestrian: '#b3aa98', bunker: '#d8cba0',
};

export default {
  name: 'landuse',
  order: 12,
  async init(ctx) {
    const { THREE } = ctx;
    const { landuse } = await ctx.load('landuse');
    const pos = [], col = [];
    const c = new THREE.Color();
    for (const l of landuse) {
      const hex = COLORS[l.c];
      if (!hex) continue;
      c.set(hex);
      const before = pos.length;
      triangulateRings(l.r, l.c === 'plaza' || l.c === 'pedestrian' ? 0.035 : 0.025, pos);
      for (let i = before; i < pos.length; i += 3) col.push(c.r, c.g, c.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(flatNormals(g.attributes.position.array), 3));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    m.receiveShadow = true;
    m.name = 'landuse';
    ctx.scene.add(m);
  },
};
