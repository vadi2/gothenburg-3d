// The pools of private gardens: which, where and when they are drawn. What they look like: src/yards/pools.js.
import { boardLook } from '../core/board-look.js';
import { onGrid } from '../core/height-field.js';
import { likeMesh } from '../core/warm-programs.js';
import { gardenPool, shapeOf, wider, poolModel, poolWaterGeometry, poolWaterMaterial, DECK } from '../yards/pools.js';
import { STREETS, BEHIND } from '../yards/plots.js';

const REACH = 260, STEP = 8, MAX_ABOVE = 300; // m
const PATIO = 2.6, WALK = 0.95; // m of deck: on the side with the most room, on the others
const PUSH = 6;                 // m, at most, that a pool moves away from a street drawn wider here than it is

export default {
  name: 'garden-pools',
  order: 46, // the streets and houses stand; trees, hedges and garden furniture come later and keep off
  async init(ctx) {
    const { THREE, scene, camera } = ctx, pools = [], { water } = await ctx.load('water');
    const place = (s, u, v) => [s.x + u * s.cos - v * s.sin, s.z + u * s.sin + v * s.cos];
    /** m from the edge of the nearest street or path to the ground a pool may take, and the way there. */
    let quiet = false; // no street anywhere near this pool
    const near = (x, z) => {
      let best = { room: Infinity };
      if (quiet) return best;
      for (const [filter, keep] of [[(r) => STREETS.has(r.cls), BEHIND], [(r) => !STREETS.has(r.cls), 0.5]]) {
        const r = ctx.nearestRoad(x, z, 14, filter), room = r ? r.dist - (r.seg.width || 3) / 2 - keep : Infinity;
        if (room < best.room) best = { room, x: r.x, z: r.z };
      }
      return best;
    };
    const rim = (s, d) => (s.round ? [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [(s.half[0] + d) * Math.cos(k * 0.785), (s.half[0] + d) * Math.sin(k * 0.785)]) : s.ring ? wider(s.ring, d) : [[1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]].map(([a, b]) => [a * (s.half[0] + d), b * (s.half[1] + d)]));
    const open = (s, d) => rim(s, d).every(([u, v]) => { const [x, z] = place(s, u, v); return ctx.blockedAt(x, z)?.kind !== 'building'; });
    let left = 0, moved = 0, atX = Infinity, atZ = 0, close = [];
    const fit = (w) => {
      const s = shapeOf(w), from = [s.x, s.z];
      quiet = false;
      quiet = near(s.x, s.z).room > Math.hypot(...s.half) + PATIO + 0.5;
      if (ctx.blockedAt(s.x, s.z)?.kind === 'building') { left++; return; } // on a roof or indoors
      const edge = DECK.RIM + 0.1;
      let fits = false;
      for (let t = 0; t < 40 && !fits; t++) {
        const tight = rim(s, edge).map(([u, v]) => near(...place(s, u, v))).reduce((a, b) => (b.room < a.room ? b : a));
        if (tight.room >= 0) fits = open(s, edge);
        if (fits || Math.hypot(s.x - from[0], s.z - from[1]) > PUSH) break;
        if (tight.room >= 0) { s.half = s.half.map((h) => h * 0.95); if (s.ring) s.ring = s.ring.map((p) => p.map((c) => c * 0.95)); if (s.half[1] < 1.2) break; continue; } // between the house and the street: a smaller one
        const l = Math.hypot(s.x - tight.x, s.z - tight.z) || 1, d = Math.min(-tight.room + 0.05, 0.6);
        s.x += ((s.x - tight.x) / l) * d; s.z += ((s.z - tight.z) / l) * d;
      }
      if (!fits) { left++; return; }
      if (Math.hypot(s.x - from[0], s.z - from[1]) > 0.05) moved++;
      // How far the deck may reach on each side.
      const free = (u, v) => { const [x, z] = place(s, u, v); return !ctx.blockedAt(x, z) && near(x, z).room > 0; };
      if (s.ring) {
        let d = edge;
        while (d < 1.3 && wider(s.ring, d + 0.35).every(([u, v]) => free(u, v))) d += 0.2;
        s.deck = [d, d, d, d];
      } else if (!s.round) {
        const [hu, hv] = s.half, room = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => {
          let d = edge;
          while (d < PATIO && [-1, -0.5, 0, 0.5, 1].every((t) => free(a ? a * (hu + d + 0.35) : t * (hu + edge), b ? b * (hv + d + 0.35) : t * (hv + edge)))) d += 0.2;
          return d;
        }), most = room.indexOf(Math.max(room[2], room[3]), 2);
        s.deck = room.map((d, i) => Math.min(d, i === most ? PATIO : WALK));
      }
      const outline = s.round ? rim(s, 0.12) : s.ring ? wider(s.ring, s.deck[0]) : [[s.half[0] + s.deck[0], s.half[1] + s.deck[2]], [s.half[0] + s.deck[0], -s.half[1] - s.deck[3]], [-s.half[0] - s.deck[1], -s.half[1] - s.deck[3]], [-s.half[0] - s.deck[1], s.half[1] + s.deck[2]]];
      const ring = Float64Array.from(outline.flatMap(([u, v]) => place(s, u, v)));
      ctx.addCollider(ring, 'pool', w);
      s.edge = ring;
      s.beyond = beyond(w);
      pools.push(s);
    };
    const beyond = (w) => { const { x, z } = shapeOf(w); return !!ctx.terrain && !onGrid(ctx.terrain, x, z); };
    const report = () => { ctx.stats.gardenPools = { drawn: pools.length, left, moved }; };
    const all = water.filter(gardenPool);
    all.filter((w) => !beyond(w)).forEach(fit);
    ctx.gardenPools = pools;
    report();
    // Beyond the height grid the houses come with a file of their own: only then is it known how far a deck may reach. If they fail to come, these pools are left out.
    if (ctx.farHouses) ctx.background('garden-pools', ctx.farHouses.then(() => { all.filter(beyond).forEach(fit); report(); atX = Infinity; }, () => {}));

    const time = { value: 0 }, solid = boardLook(ctx, new THREE.MeshLambertMaterial({ name: 'garden pool', vertexColors: true })), wet = poolWaterMaterial(THREE, time);
    for (const m of [solid, wet]) ctx.prepare(likeMesh(m));
    ctx.sky?.onChange?.((sky) => solid.color.setScalar(sky.rain ? 0.72 : 1));
    // The higher and the lower of the ground as one rides on it and as it is drawn: beyond the height grid that is in large flat triangles.
    const grounds = (s, x, z) => (s.beyond && ctx.terrain.surfaceAt ? [ctx.heightAt(x, z), ctx.terrain.surfaceAt(x, z)] : [ctx.heightAt(x, z)]);
    /** How high it stands: asked for when it is built, for beyond the height grid the ground is not there yet while the features start. */
    const stand = (s) => {
      s.y = -Infinity;
      let low = Infinity;
      for (let i = 0; i < s.edge.length; i += 2) { const h = grounds(s, s.edge[i], s.edge[i + 1]); s.y = Math.max(s.y, ...h); low = Math.min(low, ...h); }
      for (let u = -1; u <= 1; u += 0.25) for (let v = -1; v <= 1; v += 0.25) { // a hump under the water would come up through it
        if (!s.round || Math.hypot(u, v) <= 1) s.y = Math.max(s.y, ...grounds(s, ...place(s, u * s.half[0], v * s.half[1])));
      }
      s.foot = Math.min(-0.4, low - s.y - 0.1); // on a slope the side of the deck goes down to the lawn
    };
    const build = (s) => {
      stand(s);
      const { geometry, water: y } = poolModel(THREE, s), group = new THREE.Group();
      group.name = 'garden-pool';
      group.position.set(s.x, s.y, s.z);
      group.rotation.y = -Math.atan2(s.sin, s.cos);
      const body = new THREE.Mesh(geometry, solid), surface = new THREE.Mesh(poolWaterGeometry(THREE, s), wet);
      body.castShadow = body.receiveShadow = surface.receiveShadow = true;
      surface.position.y = y;
      group.add(body, surface);
      scene.add(group);
      return group;
    };
    ctx.onUpdate((dt) => {
      const { x, y, z } = camera.position;
      if (Math.hypot(x - atX, z - atZ) > STEP) {
        atX = x; atZ = z;
        const high = y - ctx.heightAt(x, z) > MAX_ABOVE;
        close = [];
        for (const s of pools) { const seen = !high && Math.hypot(s.x - x, s.z - z) < REACH; if (seen) close.push(s); if (s.group) s.group.visible = seen; }
      }
      if (!close.length) return;
      time.value = (time.value + dt) % 628;
      const next = close.find((s) => !s.group && !(s.beyond && ctx.outskirtsBuilding));
      if (next) ctx.spare(() => { next.group = build(next); return true; });
    });
  },
};
