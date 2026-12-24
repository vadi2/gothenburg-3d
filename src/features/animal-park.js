// The animal park in Slottsskogen (T46): the pens where the city surveyed their fences, and in each the animals that live there. Where: pipeline/animal_park.py.
// How many animals there are and what each one does is made up: neither the city's pages nor the map say. Reindeer, goats, rabbits and peafowl are kept too, but where is not known.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { likeMesh, onePass } from '../core/warm-programs.js';
import { fourLegged } from '../animals/four-legged.js';
import { bird, penguin, seal } from '../animals/birds-and-seals.js';
import { gateLeaf, net, netPicture, steelPost, steelRail, woodPost, woodRail } from '../animals/pens.js';

const PIECE = { tall: 2.5, low: 2 };   // m between two posts
const BESIDE = 0.3, TRUNKS = 0.45;     // m from the edge of a path and from the middle of a trunk
const SEEN = { fence: 450, animals: 200 }; // m: the fence from the middle of the park, an animal from its herd
const MIDDLE = [-1560, 2330];
const ASIDE = 1.4;                     // m between an animal and a fence, a wall or a tree
// kind of model, how many, and how: [pose, options]. The first is the leader of the herd.
const HERDS = [
  { pen: 'deer', at: [-1659, 2210], spread: 26, kind: 'fallow', apart: 2.2, as: [['stand', { bull: true }], ['graze', {}], ['graze', { seed: 2 }], ['lie', {}], ['graze', {}], ['stand', { seed: 3 }], ['graze', { seed: 2 }], ['lie', {}]] },
  { pen: 'deer', at: [-1677, 2212], spread: 14, kind: 'red', apart: 2.8, as: [['stand', { bull: true }], ['graze', {}], ['graze', { seed: 2 }], ['stand', { seed: 2 }]] },
  { pen: 'elk', at: [-1603, 2418], spread: 11, kind: 'elk', apart: 4, as: [['stand', { bull: true }], ['graze', {}], ['lie', {}]] },
  { pen: 'pig', at: [-1613, 2362], spread: 9, kind: 'pig', apart: 1.6, as: [['graze', {}], ['stand', { seed: 2 }], ['graze', { seed: 3 }], ['graze', { seed: 4 }], ['stand', { seed: 5 }]] },
  { pen: 'sheep', at: [-1597, 2350], spread: 13, kind: 'sheep', apart: 1.6, as: [['graze', {}], ['graze', { seed: 2 }], ['lie', {}], ['stand', {}], ['graze', {}], ['lie', {}], ['graze', { seed: 2 }]] },
  { pen: 'sheep', at: [-1606, 2346], spread: 6, kind: 'hen', apart: 0.8, as: [[false], [true], [true, true], [false], [true]] },
  { pen: 'gute', at: [-1550, 2358], spread: 11, kind: 'gute', apart: 1.6, as: [['stand', {}], ['graze', {}], ['graze', { seed: 2 }], ['lie', {}], ['graze', {}], ['stand', { seed: 2 }]] },
  { at: [-1395, 2492], spread: 7, kind: 'pony', apart: 3, as: [['stand', {}], ['graze', {}], ['stand', { seed: 2 }]] }, // the riding ring
  { at: [-1646, 2536], spread: 5, kind: 'goose', apart: 1, as: [[false], [true], [false], [true]] },
  { at: [-1787, 2478], spread: 4, kind: 'penguin', apart: 0.6, as: [[], [], [], [], [], []] },
];
// On the water: pond, model, how many, m/s. They go round in it.
const AFLOAT = [
  { pond: 'Säldammen', kind: 'seal', many: 3, speed: 0.7 }, { pond: 'August Kobbs damm', kind: 'goose', many: 3, speed: 0.18 }, { at: [-1774, 2491], kind: 'duck', many: 4, speed: 0.12 },
];

const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

export default {
  name: 'animal-park',
  order: 97,
  async init(ctx) {
    const { THREE, scene, camera } = ctx;
    const [park, { water }] = await Promise.all([ctx.load('animal-park'), ctx.load('water')]);
    const wire = new THREE.MeshLambertMaterial({ map: netPicture(THREE), transparent: true, depthWrite: false, side: THREE.DoubleSide }), solid = new THREE.MeshLambertMaterial({ vertexColors: true });
    onePass(wire);
    ctx.prepare(likeMesh(solid));
    const pens = Object.fromEntries(Object.entries(park.pens).map(([k, r]) => [k, flatToXZArray(r)])), group = new THREE.Group(), herds = new THREE.Group(), swimmers = [], kept = [];
    group.name = 'animal-park'; herds.name = 'animals';
    group.visible = false;
    group.add(herds);
    scene.add(group);
    let job = null, done = false, clock = 0;
    ctx.onUpdate((dt) => {
      if (!done) {
        if (!ctx.trees || !ctx.lampHeads || !ctx.stats.playgrounds || (!job && !ctx.postsIndexed)) return; // the trees, the lamps and the benches were there first
        job ??= build();
        ctx.spare(() => (done = !!job.next().done));
        return;
      }
      const { x, z } = camera.position;
      group.visible = Math.hypot(x - MIDDLE[0], z - MIDDLE[1]) < SEEN.fence;
      if (!group.visible) return;
      clock += dt || 0;
      for (const { mesh, at, r } of kept) mesh.visible = Math.hypot(x - at.x, z - at.z) < SEEN.animals + r;
      for (const s of swimmers) if (s.mesh.visible) swim(s, clock);
    });

    function* build() {
      const lists = { fence: { tall: [], low: [], gate: [] }, posts: { tall: [], low: [] } }, gates = park.gates.map(flatToXZArray);
      for (const kind of ['tall', 'low']) for (const line of park.fences[kind]) { yield; lay(ctx, flatToXZArray(line), kind, gates, lists); }
      const { tall, low, gate } = lists.fence;
      ctx.posts.push({ kind: 'fence', items: [...tall, ...low, ...gate], shade: [], parts: ({ len }) => { const a = Math.max(0, len / 2 - 0.05); return [[0, -a, 0, a, 0.04]]; } });
      const add = (geometry, material, items, name, stretched) => {
        if (!items.length) return;
        const mesh = new THREE.InstancedMesh(geometry, material, items.length), m = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3();
        items.forEach((r, i) => {
          if (stretched) m.makeBasis(X.set(Math.cos(r.rot), 0, -Math.sin(r.rot)), Y, Z.set(Math.sin(r.rot) * r.len, r.rise, Math.cos(r.rot) * r.len)).setPosition(r.x, r.y, r.z);
          else m.makeTranslation(r.x, r.y, r.z);
          mesh.setMatrixAt(i, m);
        });
        mesh.name = `pen-${name}`; mesh.castShadow = material === solid; mesh.receiveShadow = true;
        mesh.computeBoundingSphere();
        mesh.userData.noTile = true;
        group.add(mesh);
      };
      add(steelPost(THREE), solid, lists.posts.tall, 'posts'); add(steelRail(THREE), solid, tall, 'rails', true); add(net(THREE, PIECE.tall), wire, [...tall, ...gate], 'net', true);
      add(gateLeaf(THREE), solid, gate, 'gates', true); add(woodPost(THREE), solid, lists.posts.low, 'wood-posts'); add(woodRail(THREE), solid, low, 'wood-rails', true);
      yield;

      const standing = [];
      for (const [n, herd] of HERDS.entries()) {
        const parts = [], models = new Map();
        for (const [i, how] of herd.as.entries()) {
          yield;
          const spot = find(herd, n, i, standing);
          if (!spot) continue;
          const key = JSON.stringify(how);
          if (!models.has(key)) models.set(key, shape(herd.kind, how));
          standing.push(spot);
          parts.push(placed(models.get(key), spot, 0.92 + 0.14 * hash(n, i)));
        }
        if (parts.length) keep(new THREE.Mesh(mergeGeometries(parts), solid), herd.kind);
      }
      const pond = water.find((w) => w.n === 'Säldammen'), stones = pond?.r.slice(1).map(flatToXZArray) ?? [];
      for (const ring of stones.slice(0, 2)) { // the stones in the seals' pond
        let x = 0, z = 0;
        for (let i = 0; i < ring.length; i += 2) { x += ring[i] * 2 / ring.length; z += ring[i + 1] * 2 / ring.length; }
        const spot = { x, z, rot: hash(x, z) * 6.28, r: 0.8 };
        standing.push(spot);
        keep(new THREE.Mesh(placed(seal(THREE), spot, 1), solid), 'seal');
      }
      ctx.posts.push({ kind: 'animal', items: standing, parts: ({ r }) => [[0, -r / 2, 0, r / 2, r / 4]] });
      for (const [n, a] of AFLOAT.entries()) {
        yield;
        const w = water.find((o) => (a.pond ? o.n === a.pond : o.r && !o.n && pointInRing(...a.at, flatToXZArray(o.r[0]))));
        const round = w && roomIn(w.r.map(flatToXZArray));
        if (!round) continue;
        const geometry = a.kind === 'seal' ? seal(THREE, true) : bird(THREE, a.kind, { afloat: true });
        for (let i = 0; i < a.many; i++) {
          const mesh = new THREE.Mesh(geometry, solid);
          keep(mesh, `${a.kind}-afloat`, round);
          swimmers.push({ mesh, ...round, r: round.r * (0.45 + 0.5 * hash(n, i)), speed: a.speed * (hash(i, n) < 0.5 ? -1 : 1), from: hash(n + 5, i) * 6.28, dips: a.kind === 'seal', y: ctx.heightAt(round.x, round.z) + 0.05 });
        }
      }
      ctx.stats.animals = { standing: standing.length, afloat: swimmers.length, fence: Math.round([...tall, ...low].reduce((s, r) => s + r.len, 0)), gates: gate.length };
    }

    function keep(mesh, name, at = null) {
      mesh.name = `animal-${name}`; mesh.castShadow = mesh.receiveShadow = true; mesh.userData.noTile = true;
      mesh.geometry.computeBoundingSphere();
      const ball = mesh.geometry.boundingSphere;
      kept.push({ mesh, at: at ?? ball.center, r: at ? 0 : ball.radius });
      herds.add(mesh);
    }
    function shape(kind, [how, more]) {
      if (kind === 'penguin') return penguin(THREE);
      if (kind === 'hen' || kind === 'goose') return bird(THREE, kind, { peck: how, dark: more });
      return fourLegged(THREE, kind, how, more);
    }
    /** Legs stay upright; the body leans with the hill. */
    function placed(geometry, { x, z, rot, r }, size) {
      const s = Math.sin(rot), c = Math.cos(rot), a = ctx.heightAt(x + s * r / 2, z + c * r / 2), b = ctx.heightAt(x - s * r / 2, z - c * r / 2);
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(c, 0, -s), new THREE.Vector3(0, 1, 0), new THREE.Vector3(s, (a - b) / r, c)).scale(new THREE.Vector3(size, size, size));
      return geometry.clone().applyMatrix4(m.setPosition(x, (a + b) / 2, z));
    }
    /** A free spot for animal i of a herd: near the others, and on ground that is not too steep. */
    function find({ pen, at, spread, apart }, n, i, others) {
      for (let k = 0; k < 60; k++) {
        const a = hash(n * 17 + i, k) * 6.28, d = spread * Math.sqrt(hash(k, n * 13 + i)), x = at[0] + Math.sin(a) * d, z = at[1] + Math.cos(a) * d, r = Math.max(0.4, apart * 0.5);
        if (pen && !pointInRing(x, z, pens[pen])) continue;
        const room = Math.min(ASIDE, apart), path = ctx.nearestRoad(x, z, 4);
        if (path && path.dist < path.seg.width / 2 + room) continue;
        if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => ctx.blockedAt(x + u * room, z + v * room))) continue;
        if (ctx.postAt(x, z, 0.45, 1, 0.01) || ctx.postAt(x, z, 0.45, -1, -0.01) || fencedAt(x, z, room) || others.some((o) => Math.hypot(o.x - x, o.z - z) < Math.max(apart, o.r))) continue;
        if (Math.abs(ctx.heightAt(x + 1, z) - ctx.heightAt(x - 1, z)) > 0.6 || Math.abs(ctx.heightAt(x, z + 1) - ctx.heightAt(x, z - 1)) > 0.6) continue;
        return { x, z, rot: hash(x, z) * 6.28, r };
      }
      return null;
    }
    const fences = Object.values(park.fences).flat().map(flatToXZArray);
    function fencedAt(x, z, room) {
      for (const p of fences) for (let i = 0; i + 3 < p.length; i += 2) {
        const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
        if (Math.hypot(p[i] + dx * t - x, p[i + 1] + dz * t - z) < room) return true;
      }
      return false;
    }
  },
};

/** Puts posts along a line and pieces of fence between them. Lines run beside the paths of the map, which are a metre off here and there: the fence gives way. */
function lay(ctx, p, kind, gates, { fence, posts }) {
  const at = [], aside = (x, z) => {
    for (let k = 0; k < 3; k++) {
      const path = ctx.nearestRoad(x, z, 5), need = path ? path.seg.width / 2 + BESIDE : 0;
      if (path && path.dist < need && path.dist > 0.05) { const f = (need + 0.01) / path.dist; x = path.x + (x - path.x) * f; z = path.z + (z - path.z) * f; }
      const [t] = ctx.postAt ? [ctx.postAt(x, z, TRUNKS - 0.2, 1, 0.01) ?? ctx.postAt(x, z, TRUNKS - 0.2, -1, -0.01)] : [];
      if (!t) break;
      const d = Math.hypot(x - t.x, z - t.z) || 1, more = t.r + TRUNKS - d;
      if (more > 0) { const ux = d > 0.02 ? (x - t.x) / d : 1, uz = d > 0.02 ? (z - t.z) / d : 0; x += ux * more; z += uz * more; }
    }
    return [x, z];
  };
  for (let i = 0; i + 3 < p.length; i += 2) {
    const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], many = Math.max(1, Math.round(Math.hypot(dx, dz) / PIECE[kind]));
    for (let k = i ? 1 : 0; k <= many; k++) at.push(aside(p[i] + (dx * k) / many, p[i + 1] + (dz * k) / many));
  }
  // Round what stands between two posts as well, with one more post beside it.
  const near = (x, z) => ctx.postAt?.(x, z, 0.12, 1, 0.01) ?? ctx.postAt?.(x, z, 0.12, -1, -0.01);
  for (let round = 0; round < 3; round++) for (let i = at.length - 2; i >= 0; i--) {
    const [ax, az] = at[i], [bx, bz] = at[i + 1], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    for (let s = 0.1; s < len; s += 0.1) {
      const hit = near(ax + ux * s, az + uz * s);
      if (!hit) continue;
      // Level with the middle of it, and out to the side on which the fence passes already.
      const along = Math.max(0.1, Math.min(len - 0.1, (hit.x - ax) * ux + (hit.z - az) * uz)), off = (hit.x - ax) * uz - (hit.z - az) * ux, out = (off > 0 ? -1 : 1) * (hit.r + TRUNKS - 0.1) + off;
      at.splice(i + 1, 0, [ax + ux * along + uz * out, az + uz * along - ux * out]);
      break;
    }
  }
  const stands = new Set(), post = (i) => { if (!stands.has(i)) { stands.add(i); posts[kind].push({ x: at[i][0], z: at[i][1], y: ctx.heightAt(...at[i]) }); } };
  for (let i = 0; i + 1 < at.length; i++) {
    const [ax, az] = at[i], [bx, bz] = at[i + 1], len = Math.hypot(bx - ax, bz - az), x = (ax + bx) / 2, z = (az + bz) / 2;
    if (len < 0.15) continue;
    const over = [0.2, 0.5, 0.8].some((t) => { const u = ax + (bx - ax) * t, v = az + (bz - az) * t, r = ctx.nearestRoad(u, v, 5); return r && r.dist < r.seg.width / 2; });
    const shut = gates.some(([u, v]) => Math.hypot(u - x, v - z) < 3);
    if ((over && !shut) || [0.1, 0.5, 0.9].some((t) => ctx.blockedAt(ax + (bx - ax) * t, az + (bz - az) * t))) continue; // the path goes through, or a house or water is there
    const y0 = ctx.heightAt(ax, az), y1 = ctx.heightAt(bx, bz);
    fence[over || shut ? 'gate' : kind].push({ x, z, y: (y0 + y1) / 2, rise: y1 - y0, rot: Math.atan2(bx - ax, bz - az), len });
    post(i); post(i + 1);
  }
}

/** The widest free circle in a pond, islands left out. */
function roomIn(rings) {
  const [outer] = rings, xs = outer.filter((_, i) => !(i % 2)), zs = outer.filter((_, i) => i % 2), far = (x, z) => {
    let d = Infinity;
    for (const p of rings) for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const dx = p[i] - p[j], dz = p[i + 1] - p[j + 1], t = Math.max(0, Math.min(1, ((x - p[j]) * dx + (z - p[j + 1]) * dz) / (dx * dx + dz * dz || 1)));
      d = Math.min(d, Math.hypot(p[j] + dx * t - x, p[j + 1] + dz * t - z));
    }
    return d;
  };
  let best = null;
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  for (let i = 1; i < 20; i++) for (let k = 1; k < 20; k++) {
    const x = x0 + ((x1 - x0) * i) / 20, z = z0 + ((z1 - z0) * k) / 20;
    if (!pointInRing(x, z, outer) || rings.slice(1).some((r) => pointInRing(x, z, r))) continue;
    const r = far(x, z);
    if (!best || r > best.r) best = { x, z, r };
  }
  return best && best.r > 0.8 ? { ...best, r: best.r - 0.5 } : null;
}

function swim({ mesh, x, z, r, y, speed, from, dips }, t) {
  const a = from + (speed * t) / Math.max(r, 0.8), k = 1 + 0.12 * Math.sin(3 * a + from);
  mesh.position.set(x + Math.sin(a) * r * k, y + (dips ? -0.25 * Math.max(0, Math.sin(t * 0.35 + from * 3)) ** 4 : 0.004 * Math.sin(t * 1.7 + from)), z + Math.cos(a) * r * k);
  mesh.rotation.y = a + (speed > 0 ? Math.PI / 2 : -Math.PI / 2);
}
