// Works beyond the edge of the map: tanks with stairs, railings and gangways, racks of pipes, and whatever a feature adds of its own (rya-harbour.js, rya-works.js, rya-sewage.js; T61).
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';
import { tank, tankMaterial } from '../features/outskirts.js';
import { strip } from '../features/savenas-heat.js';
import { slim } from '../yards/slim.js';

const TIN = paint('#b9c0c2', 'smooth'), STEEL = paint('#7b8386', 'smooth'), PIPE = paint('#c9cdcb', 'smooth'), DARK = paint('#4a5054', 'smooth'), PALE = paint('#dfe0da', 'smooth'), CONCRETE = paint('#a19d94', 0);
const DETAIL = 700;         // m from which nobody sees a railing
const CLIMB = 0.84;         // how steep a stair winds up a tank, as the shader in outskirts.js draws its shadow
const turnOf = (i) => i * 2.4;

/** The spot `t` of the way from a to b. */
export const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

const Y = new THREE.Vector3(0, 1, 0);
/** A box from a to b, its floor on that line. */
export function beam(p, a, b, w, h, hex) {
  const [q, e] = [a, b].map((v) => new THREE.Vector3(v[0], v[1] + h / 2, v[2]));
  p.add(new THREE.BoxGeometry(w, h, q.distanceTo(e)), hex, new THREE.Matrix4().lookAt(q, e, Y).setPosition(q.lerp(e, 0.5)));
}

/**
 * `tanks`: x east and z south of the middle, radius, height of the wall, m, colour; 1: under a dome of triangles.
 * `racks`: { n: pipes side by side, `apart` m from one to the next, at: the bends, [x, z, height above the ground of the beam they lie on]; r: all as thick as that, in tin; `span`: m between two supports, if not about 9; `straight`: from bend to bend as a bridge, not up and down with the ground; `foot`: the height they stand on, if not the ground }.
 * `lying`: rows of tanks that lie on the ground: the middle of the first and of the last, how many, half their length, radius, the way they point.
 * `gangways`: false where no bridge joins the tops of tanks that stand close together.
 * `at`: about the middle, if there is no tank. `stand(solid, circle)`: what else nobody rides through, solid(ring, height); `draw(p, to, ground)`: what else stands there, to(x, y, z) from metres in the world; `fine`: the same for what nobody sees from far away; `lights(ground)`: points of light to add.
 */
export async function worksBeyond(ctx, name, { tanks = [], racks = [], lying = [], gangways = true, at = tanks[0], stand, draw, fine, lights }) {
  if (!ctx.outskirtsComing) return; // without the rest of what lies out here
  const { kit, mat, circle } = await createSites(ctx, name, { closed: true });
  let stands = true;
  const mine = new Set(), solid = (ring, high) => {
    const house = { r: [ring.map((v, i) => Math.round(v * (i % 2 ? -10 : 10)))], h: high * 10 }; // as in buildings.json
    mine.add(house); ctx.addCollider(Float64Array.from(ring), 'building', house);
  };
  ctx.addPassRule((x, z, c) => !stands && mine.has(c.data));
  for (const [x, z, r, h] of tanks) solid([...circle(x, z, r, r > 6 ? 24 : 12)], h);
  const posts = supports(racks);
  for (const post of posts) for (const [x, z] of legsOf(post)) solid([...circle(x, z, 0.35, 6)], post.y);
  for (const rack of racks) for (const { a, b, k } of stretches(rack)) for (let j = 0; j < k; j++) { // nobody rides through the low ones
    const [q, e] = [j / k, (j + 1) / k].map((t) => mix(a, b, t));
    if (Math.min(q[2], e[2]) < 2) solid(strip(q, e, wide(rack) / 2).flat(), 1);
  }
  for (const row of lying) for (const [x, z] of placesOf(row)) solid(strip([x - row.way[0] * row.half, z - row.way[1] * row.half], [x + row.way[0] * row.half, z + row.way[1] * row.half], row.r).flat(), row.r * 2);
  stand(solid, circle);
  ctx.later(name, async ({ add, until }) => {
    await until(() => !ctx.outskirtsBuilding);
    stands = !!ctx.terrain?.beyond;
    if (!stands) throw new Error('the outskirts are missing');
    const feet = tanks.map(([x, z, r]) => { const c = circle(x, z, r, 8); return Math.min(...Array.from({ length: 8 }, (_, i) => ctx.heightAt(c[2 * i], c[2 * i + 1]))); });
    if (tanks.length) await add(drums(ctx, tanks, feet));
    const base = ctx.heightAt(at[0], at[1]);
    const put = async (part, build, more) => {
      const parts = kit.parts();
      build(parts, (x, y, z) => [x - at[0], y - base, z - at[1]], ctx.heightAt);
      const mesh = new THREE.Mesh(parts.merge(), mat);
      mesh.name = `${name}-${part}`;
      mesh.position.set(at[0], base, at[1]);
      mesh.receiveShadow = true;
      await add(slim(Object.assign(mesh, more)));
    };
    await put('pipes', (p, to, ground) => { pipes(p, to, ground, racks, posts); for (const row of lying) drumsLying(p, to, ground, row); draw(p, to, ground); domes(p, to, tanks, feet); }, { castShadow: true });
    if (tanks.length || fine) await put('rails', (p, to, ground) => { rails(p, to, tanks, feet, gangways); fine?.(p, to, ground); }, { userData: { maxDist: DETAIL } });
    for (const points of lights?.(ctx.heightAt) ?? []) await add(points);
  }, { standard: true });
}

/** The tanks, as instances of the one that the outskirts have. */
function drums(ctx, tanks, feet) {
  const mesh = new THREE.InstancedMesh(tank(THREE), tankMaterial(ctx), tanks.length), m = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), skin = new THREE.Color();
  tanks.forEach(([x, z, r, h, hex], i) => {
    mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, feet[i], z), turn.setFromAxisAngle(up, turnOf(i)), new THREE.Vector3(r * 2, h, r * 2)));
    mesh.setColorAt(i, skin.set(hex).multiplyScalar(0.86)); // the photo is of a bright noon in April
  });
  mesh.computeBoundingSphere();
  mesh.name = 'works-tanks';
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.noTile = true;
  return mesh;
}

const wayOf = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const wide = ({ n, apart = 0.55 }) => n * apart;
/** The stretches between two bends of a rack: its ends, the way along, in how many spans it is divided, and where a pipe 1 m to the side of the middle lies at either end, so that it meets the next stretch in the bend. */
export const stretches = ({ at, span = 9, straight }) => at.slice(1).map((b, i) => {
  const a = at[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = wayOf(a, b), side = (v) => { const c = 1 + u[0] * v[0] + u[1] * v[1]; return [-(u[1] + v[1]) / c, (u[0] + v[0]) / c]; };
  return { a, b, u, ends: [side(i ? wayOf(at[i - 1], a) : u), side(at[i + 2] ? wayOf(b, at[i + 2]) : u)], k: Math.max(1, Math.round(l / span)), straight };
});
/** How high the beam under the pipes lies, `t` of the way along a stretch. */
export const heightOn = (ground, { a, b, straight }, t) => {
  const [x, z, y] = mix(a, b, t);
  return straight ? mix([ground(a[0], a[1]) + a[2]], [ground(b[0], b[1]) + b[2]], t)[0] : ground(x, z) + y;
};

/** Two walls of struts beside a rack of pipes where that is high up, 2.2 m high, in bays of about 5 m, tied over the top. */
export function lattice(p, to, ground, rack, hex) {
  const half = (rack.n * rack.apart) / 2 + 0.25, TALL = 2.2;
  for (const way of stretches(rack)) {
    const { a, b, ends } = way;
    if (Math.min(a[2], b[2]) < 4) continue;
    const bays = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5));
    const corner = (q, end, side) => [q[0] + end[0] * side * half, q[1] + end[1] * side * half];
    const spot = (k, side, up) => { const t = k / bays, [x, z] = mix(corner(a, ends[0], side), corner(b, ends[1], side), t); return to(x, heightOn(ground, way, t) + up, z); };
    for (const side of [-1, 1]) {
      for (const up of [-0.1, TALL]) beam(p, spot(0, side, up), spot(bays, side, up), 0.16, 0.16, hex);
      for (let k = 0; k <= bays; k++) { p.limb(spot(k, side, 0), spot(k, side, TALL), 0.06, 0.06, hex, 4); if (k) p.limb(spot(k - 1, side, k % 2 ? 0 : TALL), spot(k, side, k % 2 ? TALL : 0), 0.05, 0.05, hex, 4); }
    }
    for (let k = 0; k <= bays; k++) for (const up of [-0.1, TALL]) p.limb(spot(k, -1, up), spot(k, 1, up), 0.06, 0.06, hex, 4);
  }
}

/** Where the racks of pipes stand on the ground: the place, the height of the beam under the pipes, the width of the rack, the way along. */
const supports = (racks) => racks.flatMap((rack) => stretches(rack).flatMap((way, i) => { const { a, b, u, k } = way; return Array.from({ length: k + 1 }, (_, j) => j).slice(i ? 1 : 0).map((j) => {
  const t = j / k, [x, z, y] = mix(a, b, t);
  return { x, z, y, w: wide(rack), u, way, t, foot: rack.foot };
}); }));
/** A low rack stands on one block, a high one on two legs beside it. */
const legsOf = ({ x, z, y, w, u }) => (y > 2 ? [-1, 1].map((s) => [x - u[1] * s * (w / 2 + 0.2), z + u[0] * s * (w / 2 + 0.2)]) : [[x, z]]);

function pipes(p, to, ground, racks, posts) {
  // Heights follow the ground from support to support, so that no pipe dives into a slope; those of a `straight` rack do not.
  for (const rack of racks) for (const way of stretches(rack)) for (let j = 0; j < way.k; j++) for (let s = 0; s < rack.n; s++) {
    const { a, b, u, ends, k } = way, off = ((s + 0.5) / rack.n - 0.5) * wide(rack), r = rack.r ?? (s % 3 ? 0.13 : 0.2);
    const [q, e] = [j / k, (j + 1) / k].map((t) => { const [x, z] = mix(a, b, t), [sx, sz] = ends[t] ?? [-u[1], u[0]]; return to(x + sx * off, heightOn(ground, way, t) + Math.max(0.18, rack.r ?? 0), z + sz * off); });
    p.limb(q, e, r, r, rack.r ? TIN : s % 2 ? PIPE : STEEL, rack.r ? 10 : 6);
  }
  for (const post of posts) {
    const { x, z, y, w, u, foot } = post, top = heightOn(ground, post.way, post.t), [a, b] = [-1, 1].map((s) => to(x - u[1] * s * (w / 2 + 0.3), top, z + u[0] * s * (w / 2 + 0.3)));
    p.limb(a, b, 0.1, 0.1, DARK, 4);
    const [r, hex, sides] = y > 2 ? [0.12, DARK, 4] : [0.22, CONCRETE, 6];
    for (const [lx, lz] of legsOf(post)) p.limb(to(lx, foot ?? ground(lx, lz) - 0.4, lz), to(lx, top, lz), r, r, hex, sides);
  }
}

/** A railing round the rim and a stair winding up the wall, on every tank but the thinnest, and gangways from roof to roof where two stand close. */
function rails(p, to, tanks, feet, gangways) {
  const rod = (a, b, r = 0.035, hex = STEEL) => p.limb(a, b, r, r, hex, 3);
  /** A plate seen from both sides. */
  const plate = (a, b, c, d) => p.tris([...a, ...d, ...c, ...a, ...c, ...b, ...a, ...b, ...c, ...a, ...c, ...d], STEEL);
  tanks.forEach(([x, z, r, h], i) => {
    const y = feet[i], n = Math.max(8, Math.min(40, Math.round((r * 2 * Math.PI) / 2.6))), at = (a, q, up) => to(x + Math.cos(a) * q, y + up, z + Math.sin(a) * q);
    if (r < 2) return;
    for (let k = 0; k < n; k++) {
      const [a, b] = [k, k + 1].map((v) => (v / n) * 2 * Math.PI);
      for (const up of [0.55, 1.1]) rod(at(a, r - 0.1, h + up), at(b, r - 0.1, h + up));
      rod(at(a, r - 0.1, h - 0.1), at(a, r - 0.1, h + 1.1));
    }
    // From the ground up to the rim, turned as the tank is
    const steps = Math.ceil(h / 1.1), way = (u) => -Math.PI - turnOf(i) + (u * h) / (r * CLIMB);
    for (let k = 0; k < steps; k++) {
      const [u, v] = [k / steps, (k + 1) / steps], [a, b] = [way(u), way(v)], low = u * h, high = v * h;
      const [q, e, f, g] = [at(a, r, low), at(a, r + 0.75, low), at(b, r + 0.75, high), at(b, r, high)];
      plate(q, e, f, g);
      rod(at(a, r + 0.75, low + 1), at(b, r + 0.75, high + 1)); rod(e, at(a, r + 0.75, low + 1));
    }
  });
  if (gangways) for (let i = 0; i < tanks.length; i++) for (let j = i + 1; j < tanks.length; j++) {
    const [[ax, az, ar, ah], [bx, bz, br, bh]] = [tanks[i], tanks[j]], l = Math.hypot(bx - ax, bz - az), gap = l - ar - br;
    if (gap > 12 || gap < 0.5 || Math.min(ar, br) < 3 || Math.abs(feet[i] + ah - feet[j] - bh) > 6) continue;
    const u = [(bx - ax) / l, (bz - az) / l], end = (s, up) => { const near = s < 0 ? [ax + u[0] * (ar - 0.2), feet[i] + ah, az + u[1] * (ar - 0.2)] : [bx - u[0] * (br - 0.2), feet[j] + bh, bz - u[1] * (br - 0.2)]; return (o) => to(near[0] - u[1] * o, near[1] + up, near[2] + u[0] * o); };
    const [a, b, ra, rb] = [end(-1, 0.1), end(1, 0.1), end(-1, 1.1), end(1, 1.1)];
    plate(a(-0.45), b(-0.45), b(0.45), a(0.45));
    for (const o of [-0.45, 0.45]) { rod(ra(o), rb(o)); rod(a(o), b(o), 0.08, DARK); }
  }
}

const placesOf = ({ from, to, n }) => Array.from({ length: n }, (_, i) => mix(from, to, i / Math.max(1, n - 1)));
function drumsLying(p, to, ground, row) {
  for (const [x, z] of placesOf(row)) {
    const [u, v] = row.way, y = ground(x, z) + row.r + 0.35, end = (s) => to(x + u * s, y, z + v * s);
    p.limb(end(-row.half), end(row.half), row.r, row.r, PALE, 14);
    for (const s of [-row.half - 0.18, row.half + 0.18]) p.limb(end(Math.sign(s) * row.half), end(s), row.r, row.r * 0.75, PALE, 14);
    for (const s of [-0.6, 0.6]) p.box(0.4, row.r, row.r * 1.7, CONCRETE, ...to(x + u * s * row.half, y - row.r * 0.85, z + v * s * row.half));
  }
}

const domes = (p, to, tanks, feet) => tanks.forEach(([x, z, r, h, , dome], i) => { if (dome) shell(p, (a, q, up) => to(x + Math.cos(a) * q, feet[i] + h + up, z + Math.sin(a) * q), r); });

/** A dome of triangles, panels and ribs, over the flat cone of its tank. */
function shell(p, at, r) {
  const RINGS = 5, point = (k, j) => { const s = k / RINGS, n = 24; return [((j + k / 2) / n) * 2 * Math.PI, r * s, 0.2 + 4.6 * (1 - s * s)]; };
  for (let k = 0; k < RINGS; k++) for (let j = 0; j < 24; j++) {
    const [a, b, c, d] = [point(k, j), point(k, j + 1), point(k + 1, j), point(k + 1, j + 1)].map((q) => at(...q));
    for (const f of k ? [[a, b, c], [b, d, c]] : [[a, d, c]]) p.tris(f.flat(), PALE);
    p.limb(a, c, 0.06, 0.06, STEEL, 3); if (k) p.limb(a, b, 0.05, 0.05, STEEL, 3); p.limb(b, c, 0.05, 0.05, STEEL, 3);
  }
}
