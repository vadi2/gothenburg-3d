// Plaskis, the paddling pool at Älvsborgsplan, after photos of 2026: water almost level with a wide pale stone rim, black handrails
// where one steps in, a low rail of peeled wood between the lawn and the limes. Its place, the gravel and the level ground are in
// the map (pipeline/paddling_pool.py), its water is drawn with all the other (water.js).
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flatToXZArray } from '../core/geo.js';

export const PLASKIS = 'Plaskis';
const RIM = 0.55, UP = 0.13, INTO = 0.45;  // m, width and height of the rim, depth of its wall
const HANDS = 0.9, REACH = 1.5;           // m, height of a handrail and how far it goes out over the water
const LOW = 0.45, SPAN = 2.2, OFF = 4.9;  // m, the wooden rail: height, between its posts, from the water
const GRAVEL = 2.2;                       // m of it outside the water, as in pipeline/paddling_pool.py
const INWARDS = 1.3;                      // m from a corner to the nearer handrail

export default {
  name: 'paddling-pool',
  order: 46, // after pond-shores.js, which leaves this rim out
  async init(ctx) {
    const { THREE } = ctx, pool = (await ctx.load('water')).water.find((w) => w.n === PLASKIS);
    if (!pool) return;
    const xz = flatToXZArray(pool.r[0]), corners = [];
    for (let i = 0; i < xz.length; i += 2) if (!i || Math.hypot(xz[i] - xz[0], xz[i + 1] - xz[1]) > 0.05) corners.push(new THREE.Vector3(xz[i], 0, xz[i + 1]));
    const n = corners.length, mid = corners.reduce((s, c) => s.add(c), new THREE.Vector3()).divideScalar(n);
    const y = Math.max(...corners.map((c) => ctx.heightAt(c.x, c.z)));
    // The sides, each with its way along and its way out.
    const sides = corners.map((a, i) => {
      const b = corners[(i + 1) % n], along = b.clone().sub(a), long = along.length(), out = new THREE.Vector3(along.z, 0, -along.x).divideScalar(long);
      if (out.dot(a.clone().sub(mid)) < 0) out.negate();
      return { a, b, along: along.divideScalar(long), long, out };
    });
    const mesh = (parts, material, name) => {
      const m = new THREE.Mesh(mergeGeometries(parts), material);
      m.name = name; m.castShadow = m.receiveShadow = true;
      ctx.scene.add(m);
    };

    // The rim: mitred stones, level, with a joint every two metres in the photographed slabs.
    const ring = (wide) => corners.map((c, i) => {
      const s = sides[i], t = sides[(i + n - 1) % n], o = s.out.clone().add(t.out);
      return c.clone().addScaledVector(o, (wide * 2) / o.lengthSq());
    });
    const outer = ring(RIM);
    let pos = [], nor = [];
    const quad = (p, q, r, s, face) => {
      const turned = q.clone().sub(p).cross(r.clone().sub(p)).dot(face) < 0;
      for (const v of turned ? [p, r, q, p, s, r] : [p, q, r, p, r, s]) { pos.push(v.x, v.y, v.z); nor.push(face.x, face.y, face.z); }
    };
    const lift = (v, h) => new THREE.Vector3(v.x, y + h, v.z), sky = new THREE.Vector3(0, 1, 0);
    sides.forEach(({ a, b, out }, i) => {
      const c = outer[i], d = outer[(i + 1) % n];
      quad(lift(a, UP), lift(b, UP), lift(d, UP), lift(c, UP), sky);
      quad(lift(a, UP), lift(b, UP), lift(b, -0.1), lift(a, -0.1), out.clone().negate());
      quad(lift(c, UP), lift(d, UP), lift(d, -INTO), lift(c, -INTO), out);
    });
    const made = () => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      pos = []; nor = [];
      return g;
    };
    mesh([made()], ctx.materials.cover(new THREE.MeshLambertMaterial({ name: 'pale stone rim', color: '#cfc8bb' }), 'granite-slabs'), 'paddling-pool-rim');

    // New pale grey gravel; the map's own is the brown one of old yards. Under the paths that cross it.
    const edge = ring(GRAVEL);
    sides.forEach((_, i) => quad(lift(outer[i], 0.037), lift(outer[(i + 1) % n], 0.037), lift(edge[(i + 1) % n], 0.037), lift(edge[i], 0.037), sky));
    const grey = new THREE.MeshLambertMaterial({ name: 'pale gravel', color: '#a9a49b', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    mesh([made()], ctx.materials.cover(grey, 'gravel'), 'paddling-pool-gravel');

    const bar = (from, to, r) => {
      const way = to.clone().sub(from), g = new THREE.CylinderGeometry(r, r, way.length(), 8, 1);
      return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(sky, way.clone().normalize())).translate(...from.clone().add(to).multiplyScalar(0.5).toArray());
    };
    // Two handrails on the short south-western side, one near each corner: two bars that bend down into the water.
    const iron = [], short = sides.reduce((s, t) => (t.a.x + t.b.x < s.a.x + s.b.x ? t : s)), solid = [];
    for (const m of [INWARDS, short.long - INWARDS]) {
      const at = (out, h) => lift(short.a.clone().addScaledVector(short.along, m).addScaledVector(short.out, out), h);
      const land = 0.45, water = -REACH;
      for (const h of [HANDS, HANDS - 0.32]) iron.push(bar(at(land, h + UP), at(-0.3, h + UP), 0.021), bar(at(-0.3, h + UP), at(water, h - 0.22), 0.021));
      iron.push(bar(at(land, 0), at(land, HANDS + UP), 0.024), bar(at(water, -0.1), at(water, HANDS - 0.22), 0.024));
      solid.push([at(land, 0), at(water, 0)]);
    }
    mesh(iron, new THREE.MeshLambertMaterial({ name: 'black paint', color: '#17181a' }), 'paddling-pool-handrails');

    // The low rail stands on the side of the limes, the south-eastern one.
    const wood = [], lime = sides.reduce((s, t) => (t.out.x - t.out.z > s.out.x - s.out.z ? t : s)), many = Math.round(lime.long / SPAN);
    const posts = Array.from({ length: many + 1 }, (_, i) => {
      const p = lime.a.clone().addScaledVector(lime.along, (lime.long * i) / many).addScaledVector(lime.out, OFF);
      p.y = ctx.heightAt(p.x, p.z);
      return p;
    });
    const free = (p) => { const r = ctx.nearestRoad(p.x, p.z, 8, (s) => s.level === 0); return !ctx.blockedAt(p.x, p.z) && !(r && r.dist < (r.seg.width || 2) / 2 + 0.3); };
    const up = (p, h) => p.clone().setY(p.y + h);
    posts.forEach((p, i) => {
      if (!free(p)) return;
      wood.push(bar(up(p, -0.2), up(p, LOW - 0.04), 0.045));
      const q = posts[i + 1];
      if (q && free(q)) { wood.push(bar(up(p, LOW), up(q, LOW), 0.05)); solid.push([p, q]); }
    });
    mesh(wood, new THREE.MeshLambertMaterial({ name: 'peeled wood', color: '#c9a565' }), 'paddling-pool-rail');
    ctx.posts?.push({ kind: 'railing', items: solid.map(([p, q]) => ({ x: p.x, z: p.z, rot: 0, to: [q.x - p.x, q.z - p.z] })), parts: ({ to }) => [[0, 0, ...to, 0.05]] });
    ctx.stats.paddlingPool = { y, posts: posts.length, rails: solid.length - 2 };
  },
};
