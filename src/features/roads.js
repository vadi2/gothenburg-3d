// Streets, footways, cycleways and tram/rail tracks as flat ribbons.
import { flatToXZArray, buildRibbons, distSqToSegment } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

export const ROAD_WIDTH = {
  motorway: 14, trunk: 12, primary: 11, secondary: 10, tertiary: 8, residential: 6.5,
  unclassified: 6, living_street: 5, service: 4, pedestrian: 5, footway: 2.4, path: 1.8,
  cycleway: 2.6, steps: 2, track: 3, bridleway: 2, unknown: 4,
};
const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);

export default {
  name: 'roads',
  order: 20,
  async init(ctx) {
    const { THREE } = ctx;
    const { segments } = await ctx.load('roads');
    ctx.progress('Paving streets', 0.6);
    const roads = [], paths = [], rails = [];
    const asphalt = new THREE.Color('#4b4e53'), paving = new THREE.Color('#a8a194'),
      cycle = new THREE.Color('#5b5e63'), plaza = new THREE.Color('#b9b0a0'), steel = new THREE.Color('#3a3530');
    const bridges = [];

    for (const s of segments) {
      if (s.tu) continue; // tunnels are underground (Götatunneln etc.)
      const xz = flatToXZArray(s.p);
      const y = s.br ? 0.25 : 0; // bridges: slight lift
      const deck = ctx.bridges?.owns(s); // crosses water: bridges.js draws it
      if (s.t === 'road') {
        const w = ROAD_WIDTH[s.c] ?? 4;
        const isPath = PATHS.has(s.c);
        if (!deck) (isPath ? paths : roads).push({
          xz, width: w, y: (isPath ? 0.1 : 0.14) + y,
          color: s.c === 'cycleway' ? cycle : s.c === 'pedestrian' ? plaza : isPath ? paving : asphalt,
        });
        const seg = { xz, cls: s.c, name: s.n || null, bridge: !!s.br, width: w, level: s.lv || 0 };
        ctx.addRoad(seg);
        if (s.br) bridges.push(seg);
      } else if (s.t === 'rail') {
        // Two rails, standard gauge (Gothenburg trams are standard gauge too).
        if (!deck) for (const off of [-0.72, 0.72]) rails.push({ xz: offset(xz, off), width: 0.12, y: 0.18 + y, color: steel });
        if (s.br) bridges.push({ xz, width: 4 });
      }
    }

    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    for (const [name, items] of [['roads', roads], ['paths', paths], ['rails', rails]]) {
      const m = new THREE.Mesh(buildRibbons(items, ctx.groundAt ?? ctx.heightAt), mat);
      m.receiveShadow = true;
      m.name = name;
      ctx.scene.add(m);
    }

    // Bridges let the bike cross water (bridges.js has its own, exact rule).
    const bgrid = new Grid(40);
    for (const b of bridges) {
      let minx = Infinity, minz = Infinity, maxx = -Infinity, maxz = -Infinity;
      for (let i = 0; i < b.xz.length; i += 2) { minx = Math.min(minx, b.xz[i]); maxx = Math.max(maxx, b.xz[i]); minz = Math.min(minz, b.xz[i + 1]); maxz = Math.max(maxz, b.xz[i + 1]); }
      bgrid.insert(b, minx - 10, minz - 10, maxx + 10, maxz + 10);
    }
    if (!ctx.bridges) ctx.addPassRule((x, z, c) => {
      if (c.kind !== 'water') return false;
      for (const b of bgrid.at(x, z)) {
        const r = b.width / 2 + 1.5, p = b.xz;
        for (let i = 0; i < p.length - 2; i += 2) if (distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]) < r * r) return true;
      }
      return false;
    });
    ctx.stats.roadSegments = segments.length;
    ctx.stats.bridges = bridges.length;
  },
};

function offset(xz, d) {
  const n = xz.length / 2, out = new Float64Array(xz.length);
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    const dx = xz[2 * b] - xz[2 * a], dz = xz[2 * b + 1] - xz[2 * a + 1];
    const l = Math.hypot(dx, dz) || 1;
    out[2 * i] = xz[2 * i] - (dz / l) * d;
    out[2 * i + 1] = xz[2 * i + 1] + (dx / l) * d;
  }
  return out;
}
