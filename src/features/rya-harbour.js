// The oil harbour in Rya, beyond the western edge of the map: its tanks with stairs, railings and gangways, the pipes between them and the steel frames on the quay (T61).
// Tanks are surveyed (place, width, height) and are as light or dark as on the city's aerial photo of 2025 (CC0), on which the pipes are traced; how high these run and all details are by eye. docs/reference/rya.md
// The houses are in src/buildings/districts/rya.js.
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';
import { tank, tankMaterial } from './outskirts.js';
import { strip } from './savenas-heat.js';

/** x east and z south of the middle, radius, height of the wall, m, colour; 1: under a dome of triangles. */
const TANKS = [
  [-4220.8, 1234.5, 24.2, 17.1, '#f2f2f1'], [-4219.6, 1288.7, 24.1, 16.9, '#d9dddc'], [-4199.7, 1132.2, 24.1, 17, '#b0b2b2'], [-4196.9, 1186.3, 23.9, 17.1, '#f2f2f1'],
  [-4220.5, 1570.7, 18.8, 15.8, '#d9d9d8', 1], [-4103.8, 1416.6, 18.4, 18.3, '#a3aaac'], [-4106.2, 1460.4, 17.1, 11.2, '#9fa5a9'], [-4065.6, 1471.4, 17.1, 15.7, '#9fa5a9'],
  [-4216.7, 1622.1, 16.8, 15.4, '#f0f0ef'], [-4291, 1453.6, 15.8, 16.5, '#f1f1f0'], [-4232.3, 1463.3, 15.3, 14.9, '#dadede'], [-4227.4, 1381.2, 14.1, 18.4, '#bfc3c2'],
  [-4205.9, 1330.4, 14.1, 16.8, '#d7d8d6'], [-4137, 1439, 14.1, 10.4, '#c9cac7'], [-4240.1, 1430.2, 14, 16.8, '#dadfdf'], [-4259.6, 1405, 12.7, 15.5, '#d9dddd'],
  [-4275.9, 1490.6, 12.6, 12.9, '#f0f0ef'], [-4193.3, 1601, 10.8, 12.3, '#d5dada'], [-4140.5, 1413.1, 10, 9.9, '#e1e3e1'], [-4251.7, 1377.4, 7.6, 12, '#b6b8b8'],
  [-4267.8, 1518.9, 7.5, 11.6, '#d4d4d0'], [-4273.4, 1379.8, 7.5, 11.8, '#cececb'], [-4258.8, 1537.7, 7.5, 11.6, '#d7d7d2'], [-4202.5, 1492.1, 7.4, 14.8, '#babebe'],
  [-4237.1, 1525.7, 6.1, 14.8, '#d3c6ae'], [-4249.8, 1511.6, 6.1, 14.7, '#d3c6ae'], [-4224.4, 1540, 6.1, 15, '#d3c6ae'], [-4307.8, 1393.6, 5.5, 12, '#d2d3d0'],
  [-4311.9, 1424.2, 5.5, 11.9, '#d5d7d5'], [-4134.9, 1474.3, 5.5, 9.1, '#ebeeed'], [-4091.9, 1488.2, 5.5, 9.2, '#eff0f0'], [-4309.1, 1408.8, 5.4, 11.9, '#d6d6d4'],
  [-4310.1, 1350.8, 5, 10.5, '#dddfdd'], [-4076.1, 1505.7, 4.8, 8.1, '#c4c5c3'], [-4310.4, 1379, 4.6, 8.7, '#b2b3b2'], [-4309.6, 1365, 4.6, 8.6, '#d5d6d3'],
  [-4121.5, 1484.4, 3.4, 4.9, '#b7b7b7'], [-4136.9, 1490.1, 3.3, 5.1, '#c6c7c5'], [-4297.8, 1407.5, 3.1, 9.6, '#d7d8d6'], [-4299.7, 1423.1, 3.1, 9.7, '#d2d4d2'],
  [-4296.4, 1415.6, 3.1, 9.7, '#cccecb'], [-4205.5, 1702.6, 1.8, 7.2, '#80868b'], [-4207.3, 1698.6, 1.7, 7, '#81898c'], [-4198.1, 1550.4, 1.6, 10.4, '#d8dad8'],
  [-4033.4, 1494.8, 1.6, 8.2, '#acacaa'], [-4182.8, 1580.7, 1.5, 10.5, '#dfe2e3'], [-4191.9, 1561.6, 1.3, 9.5, '#d1d2d2'], [-4195.7, 1554.3, 1.3, 9.4, '#c9cac9'],
  [-4184.5, 1576.3, 1.3, 9.5, '#cccdcd'], [-4188.2, 1569, 1.3, 9.5, '#dddddb'],
];
/** Tanks that lie on the ground, in rows: middle of the first and of the last, how many, half their length, radius, the way they point. */
const LYING = [
  { from: [-4173.3, 1480.3], to: [-4171.6, 1504.2], n: 9, half: 5, r: 1.25, way: [1, 0.07] },
  { from: [-4165.6, 1508], to: [-4165, 1511.6], n: 2, half: 4.3, r: 1.25, way: [1, -0.05] },
  { from: [-4147.8, 1478.2], to: [-4143.5, 1494.9], n: 7, half: 3.5, r: 1.35, way: [1, -0.13] },
];
/** Pipes, traced: [x, z, height above the ground of the beam they lie on]. `n` side by side. */
const PIPES = [
  { n: 4, at: [[-4293.5, 1330, 1], [-4286, 1366, 1], [-4280, 1398, 1], [-4268, 1423, 1], [-4260, 1442, 1], [-4253.5, 1459.5, 1], [-4246, 1479, 1], [-4224, 1488.3, 1], [-4215.5, 1491.8, 5], [-4214.5, 1512.5, 5], [-4209, 1514, 1], [-4203.5, 1521, 1], [-4187, 1555, 1], [-4183.9, 1562, 1], [-4183.9, 1566, 1], [-4173.5, 1581.3, 1]] },
  { n: 4, at: [[-4183.5, 1587, 1], [-4180.8, 1597, 1], [-4167, 1625, 1], [-4214, 1650.5, 1]] },
  { n: 5, at: [[-4246, 1252, 0.6], [-4260, 1304, 0.6], [-4239, 1311, 0.6], [-4244.5, 1337, 0.6], [-4249, 1346, 0.6], [-4262.5, 1339, 0.6], [-4268, 1351, 0.6]] },
  { n: 1, at: [[-4215, 1440, 0.8], [-4197.5, 1474, 0.8], [-4175.5, 1513, 0.8]] },
  { n: 3, at: [[-4197.5, 1474, 1], [-4189.5, 1468.5, 1], [-4185, 1476, 1], [-4177.6, 1498.6, 5.2], [-4143, 1498, 5.2], [-4113, 1488.5, 5.2], [-4085, 1472, 1]] },
  { n: 3, at: [[-4154.4, 1441.7, 1], [-4143, 1465, 1], [-4134.6, 1458, 1], [-4112, 1486, 5.2]] },
  { n: 4, at: [[-4100, 1504.5, 5], [-4075, 1547, 5], [-4056.5, 1579.5, 5], [-4041.5, 1573, 5], [-4038.8, 1577.7, 5], [-4007.5, 1632, 5]] },
];
/** Steel frames on the quay, one on either side of the roof that is left there (it is in buildings.json): their outlines, and their height, m. */
const FRAMES = [[[-4167.8, 1665.6], [-4181.7, 1673.1], [-4193.1, 1651.8], [-4179.2, 1644.3]], [[-4162.2, 1676.1], [-4176.1, 1683.6], [-4165.5, 1703.5], [-4151.6, 1696]]], HIGH = 7.6;
/** The tower of the house where firemen train: its middle, half its width, height, m; the way of its walls is that of the house. */
const TOWER = { at: [-4064.3, 1525.2], half: 2, high: 17.5, way: [0.855, -0.52] };
const STEEL = paint('#7b8386', 'smooth'), PIPE = paint('#c9cdcb', 'smooth'), DARK = paint('#4a5054', 'smooth'), PALE = paint('#dfe0da', 'smooth'), CONCRETE = paint('#a19d94', 0), BOARDS = paint('#a9a8a1', 0);
const APART = 0.55;         // m from pipe to pipe
const DETAIL = 700;         // m from which nobody sees a railing
const CLIMB = 0.84;         // how steep a stair winds up a tank, as the shader in outskirts.js draws its shadow
const turnOf = (i) => i * 2.4;

export default {
  name: 'rya-harbour',
  order: 13, // before the outskirts sow their trees, which keep clear of what stands here; their boxes and tanks are left out by BUILT there
  async init(ctx) {
    if (!ctx.outskirtsComing) return; // without the rest of what lies out here
    const { kit, mat, circle } = await createSites(ctx, 'rya-harbour', { closed: true });
    let stands = true;
    const mine = new Set(), solid = (ring, high) => {
      const house = { r: [ring.map((v, i) => Math.round(v * (i % 2 ? -10 : 10)))], h: high * 10 }; // as in buildings.json
      mine.add(house); ctx.addCollider(Float64Array.from(ring), 'building', house);
    };
    ctx.addPassRule((x, z, c) => !stands && mine.has(c.data));
    for (const [x, z, r, h] of TANKS) solid([...circle(x, z, r, r > 6 ? 24 : 12)], h);
    for (const row of LYING) for (const [x, z] of placesOf(row)) solid(strip([x - row.way[0] * row.half, z - row.way[1] * row.half], [x + row.way[0] * row.half, z + row.way[1] * row.half], row.r).flat(), row.r * 2);
    const posts = supports();
    for (const post of posts) for (const [x, z] of legsOf(post)) solid([...circle(x, z, 0.35, 6)], post.y);
    for (const rack of PIPES) for (const { a, b, k } of stretches(rack)) for (let j = 0; j < k; j++) { // nobody rides through the low ones
      const [q, e] = [j / k, (j + 1) / k].map((t) => mix(a, b, t));
      if (Math.min(q[2], e[2]) < 2) solid(strip(q, e, (rack.n * APART) / 2).flat(), 1);
    }
    for (const ring of FRAMES) for (const [x, z] of feetOf(ring)) solid([...circle(x, z, 0.3, 6)], HIGH);
    ctx.later('rya-harbour', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      stands = !!ctx.terrain?.beyond;
      if (!stands) throw new Error('the outskirts are missing');
      const feet = TANKS.map(([x, z, r]) => { const c = circle(x, z, r, 8); return Math.min(...Array.from({ length: 8 }, (_, i) => ctx.heightAt(c[2 * i], c[2 * i + 1]))); });
      await add(drums(ctx, feet));
      const at = TANKS[0], base = ctx.heightAt(at[0], at[1]);
      const put = async (name, build, more) => {
        const parts = kit.parts();
        build(parts, (x, y, z) => [x - at[0], y - base, z - at[1]], ctx.heightAt);
        const mesh = new THREE.Mesh(parts.merge(), mat);
        mesh.name = `rya-${name}`;
        mesh.position.set(at[0], base, at[1]);
        mesh.receiveShadow = true;
        await add(Object.assign(mesh, more));
      };
      await put('pipes', (p, to, ground) => { pipes(p, to, ground, posts); lying(p, to, ground); frames(p, to, ground); tower(p, to, ground); domes(p, to, feet); }, { castShadow: true });
      await put('rails', (p, to) => rails(p, to, feet), { userData: { maxDist: DETAIL } });
    }, { standard: true });
  },
};

const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
const placesOf = ({ from, to, n }) => Array.from({ length: n }, (_, i) => mix(from, to, i / (n - 1)));
/** The ground under the legs of a steel frame: five on each long side. */
const feetOf = ([a, b, c, d]) => Array.from({ length: 5 }, (_, i) => [mix(a, d, i / 4), mix(b, c, i / 4)]).flat();

/** The tanks, as instances of the one that the outskirts have. */
function drums(ctx, feet) {
  const mesh = new THREE.InstancedMesh(tank(THREE), tankMaterial(ctx), TANKS.length), m = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), skin = new THREE.Color();
  TANKS.forEach(([x, z, r, h, hex], i) => {
    mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, feet[i], z), turn.setFromAxisAngle(up, turnOf(i)), new THREE.Vector3(r * 2, h, r * 2)));
    mesh.setColorAt(i, skin.set(hex).multiplyScalar(0.86)); // the photo is of a bright noon in April
  });
  mesh.computeBoundingSphere();
  mesh.name = 'rya-tanks';
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.noTile = true;
  return mesh;
}

/** The stretches between two bends of a rack: its ends, the way along, and in how many spans of about 9 m it is divided. */
const stretches = ({ at }) => at.slice(1).map((b, i) => {
  const a = at[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { a, b, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], k: Math.max(1, Math.round(l / 9)) };
});

/** Where the racks of pipes stand on the ground: the place, the height of the beam under the pipes, the width of the rack, the way along. */
const supports = () => PIPES.flatMap((rack) => stretches(rack).flatMap(({ a, b, u, k }, i) => Array.from({ length: k + 1 }, (_, j) => j).slice(i ? 1 : 0).map((j) => {
  const [x, z, y] = mix(a, b, j / k);
  return { x, z, y, w: rack.n * APART, u };
})));
/** A low rack stands on one block, a high one on two legs beside it. */
const legsOf = ({ x, z, y, w, u }) => (y > 2 ? [-1, 1].map((s) => [x - u[1] * s * (w / 2 + 0.2), z + u[0] * s * (w / 2 + 0.2)]) : [[x, z]]);

function pipes(p, to, ground, posts) {
  // Heights follow the ground from support to support, so that no pipe dives into a slope.
  for (const rack of PIPES) for (const { a, b, u, k } of stretches(rack)) for (let j = 0; j < k; j++) for (let s = 0; s < rack.n; s++) {
    const off = (s - (rack.n - 1) / 2) * APART, r = s % 3 ? 0.13 : 0.2;
    const [q, e] = [j / k, (j + 1) / k].map((t) => { const [x, z, y] = mix(a, b, t); return to(x - u[1] * off, ground(x, z) + y + 0.18, z + u[0] * off); });
    p.limb(q, e, r, r, s % 2 ? PIPE : STEEL, 6);
  }
  for (const post of posts) {
    const { x, z, y, w, u } = post, top = ground(x, z) + y, [a, b] = [-1, 1].map((s) => to(x - u[1] * s * (w / 2 + 0.3), top, z + u[0] * s * (w / 2 + 0.3)));
    p.limb(a, b, 0.1, 0.1, DARK, 4);
    const [r, hex, sides] = y > 2 ? [0.12, DARK, 4] : [0.22, CONCRETE, 6];
    for (const [lx, lz] of legsOf(post)) p.limb(to(lx, ground(lx, lz) - 0.4, lz), to(lx, top, lz), r, r, hex, sides);
  }
}

function lying(p, to, ground) {
  for (const row of LYING) for (const [x, z] of placesOf(row)) {
    const [u, v] = row.way, y = ground(x, z) + row.r + 0.35, end = (s) => to(x + u * s, y, z + v * s);
    p.limb(end(-row.half), end(row.half), row.r, row.r, PALE, 14);
    for (const s of [-row.half - 0.18, row.half + 0.18]) p.limb(end(Math.sign(s) * row.half), end(s), row.r, row.r * 0.75, PALE, 14);
    for (const s of [-0.6, 0.6]) p.box(0.4, row.r, row.r * 1.7, CONCRETE, ...to(x + u * s * row.half, y - row.r * 0.85, z + v * s * row.half));
  }
}

function frames(p, to, ground) {
  for (const ring of FRAMES) {
    const [a, b, c, d] = ring, y = Math.min(...ring.map((q) => ground(...q))), on = (s, t) => { const q = [0, 1].map((k) => (a[k] * (1 - s) + b[k] * s) * (1 - t) + (d[k] * (1 - s) + c[k] * s) * t); return (h) => to(q[0], y + h, q[1]); };
    const N = 4, bar = (q, e, r = 0.09) => p.limb(q, e, r, r, DARK, 4);
    for (let i = 0; i <= N; i++) {
      const [l, r] = [on(0, i / N), on(1, i / N)];
      for (const leg of [l, r]) bar(leg(-0.5), leg(HIGH), 0.16);
      bar(l(HIGH), r(HIGH), 0.14); bar(l(HIGH - 0.9), r(HIGH - 0.9));
      for (let k = 0; k < 6; k++) bar(on(k / 6, i / N)(k % 2 ? HIGH : HIGH - 0.9), on((k + 1) / 6, i / N)(k % 2 ? HIGH - 0.9 : HIGH), 0.05);
      if (i < N) for (const s of [0, 0.25, 0.5, 0.75, 1]) bar(on(s, i / N)(HIGH), on(s, (i + 1) / N)(HIGH), s % 1 ? 0.07 : 0.12);
    }
    for (const s of [0, 1]) { bar(on(s, 0)(0), on(s, 1 / N)(HIGH), 0.06); bar(on(s, 1)(0), on(s, 1 - 1 / N)(HIGH), 0.06); }
  }
}

/** Pale boards of concrete; on three floors above the roof of the house an open door over a balcony. */
function tower(p, to, ground) {
  const { at, half, high, way: [u, v] } = TOWER, foot = ground(...at), spot = (a, b, y) => to(at[0] + u * a - v * b, foot + y, at[1] + v * a + u * b);
  const block = (a0, a1, b0, b1, y0, y1, hex) => p.prism([[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]) => { const [x, , z] = spot(a, b, 0); return [x, z]; }), spot(0, 0, y0)[1], spot(0, 0, y1)[1], hex, hex);
  block(-half, half, -half, half, 0, high, BOARDS);
  for (const y of [9.4, 12.2, 15]) { block(-0.5, 0.5, half, half + 0.03, y, y + 2, DARK); block(-0.8, 0.8, half, half + 0.9, y - 0.12, y, STEEL); }
  for (const [a, b, c, d] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) for (const y of [0.5, 1]) p.limb(spot(a * half, b * half, high + y), spot(c * half, d * half, high + y), 0.04, 0.04, STEEL, 4);
}

/** A railing round the rim and a stair winding up the wall, on every tank but the thinnest, and gangways from roof to roof where two stand close. */
function rails(p, to, feet) {
  const rod = (a, b, r = 0.035, hex = STEEL) => p.limb(a, b, r, r, hex, 3);
  /** A plate seen from both sides. */
  const plate = (a, b, c, d) => p.tris([...a, ...d, ...c, ...a, ...c, ...b, ...a, ...b, ...c, ...a, ...c, ...d], STEEL);
  TANKS.forEach(([x, z, r, h], i) => {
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
  for (let i = 0; i < TANKS.length; i++) for (let j = i + 1; j < TANKS.length; j++) {
    const [[ax, az, ar, ah], [bx, bz, br, bh]] = [TANKS[i], TANKS[j]], l = Math.hypot(bx - ax, bz - az), gap = l - ar - br;
    if (gap > 12 || gap < 0.5 || Math.min(ar, br) < 3 || Math.abs(feet[i] + ah - feet[j] - bh) > 6) continue;
    const u = [(bx - ax) / l, (bz - az) / l], end = (s, up) => { const near = s < 0 ? [ax + u[0] * (ar - 0.2), feet[i] + ah, az + u[1] * (ar - 0.2)] : [bx - u[0] * (br - 0.2), feet[j] + bh, bz - u[1] * (br - 0.2)]; return (o) => to(near[0] - u[1] * o, near[1] + up, near[2] + u[0] * o); };
    const [a, b, ra, rb] = [end(-1, 0.1), end(1, 0.1), end(-1, 1.1), end(1, 1.1)];
    plate(a(-0.45), b(-0.45), b(0.45), a(0.45));
    for (const o of [-0.45, 0.45]) { rod(ra(o), rb(o)); rod(a(o), b(o), 0.08, DARK); }
  }
}

const domes = (p, to, feet) => TANKS.forEach(([x, z, r, h, , dome], i) => { if (dome) shell(p, (a, q, up) => to(x + Math.cos(a) * q, feet[i] + h + up, z + Math.sin(a) * q), r); });

/** A dome of triangles, panels and ribs, over the flat cone of its tank. */
function shell(p, at, r) {
  const RINGS = 5, point = (k, j) => { const s = k / RINGS, n = 24; return [((j + k / 2) / n) * 2 * Math.PI, r * s, 0.2 + 4.6 * (1 - s * s)]; };
  for (let k = 0; k < RINGS; k++) for (let j = 0; j < 24; j++) {
    const [a, b, c, d] = [point(k, j), point(k, j + 1), point(k + 1, j), point(k + 1, j + 1)].map((q) => at(...q));
    for (const f of k ? [[a, b, c], [b, d, c]] : [[a, d, c]]) p.tris(f.flat(), PALE);
    p.limb(a, c, 0.06, 0.06, STEEL, 3); if (k) p.limb(a, b, 0.05, 0.05, STEEL, 3); p.limb(b, c, 0.05, 0.05, STEEL, 3);
  }
}
