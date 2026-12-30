// The doors of Änggården's row houses and pairs (src/buildings/districts/anggarden-rows.js), whole: leaf, surround, roof, and the steps down to the ground.
// 1920s: a panelled door under a glazed bar, between pilasters that carry a cornice and a pediment. 1930s: a door with panes across it in a plain surround under
// a flat canopy. Each home also gets a plain door to its garden. After photos in the city museum's conservation programme: docs/reference/anggarden-rows.md.
import { COVERED, PAINTED, SLAB, boardLook } from '../core/board-look.js';
import { signedArea } from '../buildings/shapes.js';
import { baysOf } from '../buildings/styles.js';
import { boxMiddle } from '../buildings/districts/settle.js';
import { HOMES, LOOKS, ROWS } from '../buildings/districts/anggarden-rows.js';
import { STAIRS } from '../buildings/districts/anggarden-stairs.js';
import { slim } from '../yards/slim.js';

const BAY = 2.9, HALF = 0.5, HIGH = 2.1;       // m: a window bay of these walls (styles.js), half a door, its height
const COVER = 0.78, HEAD = 2.46;               // m: the surround hides the window that the wall has here, to this side of the middle and up to here
const SIDES = [[-COVER, -HALF], [HALF, COVER]]; // m: the boards or pilasters left and right of the door
const LANDING = 1, WIDE = 0.8, TREAD = 0.29, RISER = 0.18, RAILED = 0.5; // m: the landing and half its width, a step, and the height from which there are railings
const SHALLOW = 0.5;                           // m: the least deep landing
const KERB = 0.4;                              // m that more than three steps straight out leave free before the street
const PART = 130, SEEN = { standard: 260, cinematic: 500 }; // m of a mesh, m from which it is drawn
const WHITE = '#e4e2da', STONE = '#a5a29b', IRON = '#26292b', GLASS = '#2c3840', SHEET = '#4a4f52', LAMP = '#e9dcb4';
const JOINT = 0.5; // m from the end of a wall: a stair this near it may be the neighbour's
const LEAVES = ['#3b2a20', '#2f4a3c', '#6b2a22', '#2d3f52', '#8a5a32', '#3b2a20', '#44543f'];
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const luckOf = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

/** The walls of the outline `r` (dm, y north) that look within 30 degrees of `faces`, the longest one: x, z of its middle, along it to the right as seen from outside, out of it. */
function wallTo(r, faces) {
  const turn = Math.sign(signedArea(r)), a = (faces * Math.PI) / 180;
  let best = null;
  for (let i = 0; i < r.length; i += 2) {
    const k = (i + 2) % r.length, dx = (r[k] - r[i]) / 10, dy = (r[k + 1] - r[i + 1]) / 10, L = Math.hypot(dx, dy), nx = (turn * dy) / L, nz = (turn * dx) / L;
    if (nx * Math.sin(a) - nz * Math.cos(a) < 0.86 || L < (best?.L ?? BAY)) continue;
    best = { x: (r[i] + r[k]) / 20, z: -(r[i + 1] + r[k + 1]) / 20, tx: nz, tz: -nx, nx, nz, L };
  }
  return best;
}

/** Height of the ground floor above the sea: the ground at the highest corner, as extrude.js has it for houses on a slope of up to 2 m. */
function floorOf(ctx, r) {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < r.length; i += 2) { const y = ctx.heightAt(r[i] / 10, -r[i + 1] / 10); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  return hi - lo < 2 ? hi : lo + Math.max(2, (hi - lo) * 0.6);
}

/**
 * Where along a wall, in m from its middle, its doors are, each in the middle of a bay: where the survey has a stair, else in the bays nearest to `usual`.
 * Of several stairs, one at the very end of the wall is taken for the neighbour's. A pair (two in `usual`) has one door in each half.
 * A garden door keeps clear of what is built there, such as a shed; if no bay is free there is none.
 */
function doorsAlong(ctx, { L, x, z, tx, tz, nx, nz }, usual, garden) {
  const bays = baysOf(L, BAY), middles = Array.from({ length: bays }, (_, i) => ((i - (bays - 1) / 2) * L) / bays);
  const free = (s) => !garden || [-HALF, HALF].every((d) => [0.5, 1, 1.5, 2].every((o) => !ctx.blockedAt(x + tx * (s + d) + nx * o, z + tz * (s + d) + nz * o)));
  const open = middles.filter(free), nearest = (s, list = open) => list.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a));
  const stairs = STAIRS.map(([a, b]) => [(a - x) * tx + (b - z) * tz, (a - x) * nx + (b - z) * nz]).filter(([s, o]) => Math.abs(s) < L / 2 && o > -1.5 && o < 4).map(([s]) => s).sort((a, b) => a - b);
  const own = stairs.length > 1 ? stairs.filter((s) => Math.abs(s) < L / 2 - JOINT) : stairs;
  if (!open.length) return [];
  if (usual.length > 1) return usual.flatMap((end, i) => { // the outer bay where the stairs do not say it for both halves
    const half = open.filter((s) => s * end > 0);
    return half.length ? [nearest(own.length === 2 ? own[i] : end, half)] : [];
  });
  return [...new Set((own.length ? own : usual).map((s) => nearest(s)))];
}

export default {
  name: 'anggarden-doors',
  order: 21, // after the streets, which the steps must not reach
  async init(ctx) {
    if (!ctx.buildings) return;
    const { THREE, scene, camera } = ctx, meshes = [], parts = new Map(), colour = new THREE.Color();
    const material = boardLook(ctx, new THREE.MeshLambertMaterial({ vertexColors: true }));
    let part, at, turn = 0;

    // Everything below is in the metres of one door: s to the right as seen from outside, h above the ground floor, o out of the wall.
    const put = ([s, h, o]) => [at.x + at.tx * s + at.nx * o, at.y + h, at.z + at.tz * s + at.nz * o];
    /** A flat face, its corners anticlockwise as seen from outside. Grain runs up the wall. */
    function face(corners, hex, grain = 0) {
      const p = corners.map(put), n = part.position.length / 3, kind = grain ? grain + 0.98 * luckOf(turn++) : 0;
      const [a, b, c] = p, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
      const normal = cross(u, w), long = Math.hypot(...normal);
      colour.set(hex);
      p.forEach((q, i) => {
        part.position.push(...q);
        part.normal.push(normal[0] / long, normal[1] / long, normal[2] / long);
        part.color.push(colour.r, colour.g, colour.b);
        if (grain === SLAB) part.grain.push(i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0, kind); // one slab of the photo to a face
        else part.grain.push(kind && corners[i][0], kind && corners[i][1], kind);
        if (i > 1) part.index.push(n, n + i - 1, n + i);
      });
    }
    /** A box against the wall: without its back, and without an underside unless `under`. */
    function box(s0, s1, h0, h1, o0, o1, hex, grain, under) {
      face([[s0, h0, o1], [s1, h0, o1], [s1, h1, o1], [s0, h1, o1]], hex, grain);
      face([[s0, h1, o1], [s1, h1, o1], [s1, h1, o0], [s0, h1, o0]], hex, grain);
      face([[s1, h0, o1], [s1, h0, o0], [s1, h1, o0], [s1, h1, o1]], hex, grain);
      face([[s0, h0, o0], [s0, h0, o1], [s0, h1, o1], [s0, h1, o0]], hex, grain);
      if (under) face([[s0, h0, o0], [s1, h0, o0], [s1, h0, o1], [s0, h0, o1]], hex, grain);
    }
    /** A bar of iron from p to q, square, `half` thick to each side. */
    function bar(p, q, half) {
      const d = q.map((v, i) => v - p[i]), flat = Math.hypot(d[0], d[2]), long = Math.hypot(flat, d[1]);
      const side = flat > 1e-6 ? [-d[2] / flat, 0, d[0] / flat] : [1, 0, 0], up = cross(side, d).map((v) => v / long);
      const ring = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => side.map((v, i) => half * (a * v + b * up[i])));
      ring.forEach((a, i) => { const b = ring[(i + 1) % 4], to = (e, m) => e.map((v, k) => v + m[k]); face([to(p, a), to(q, a), to(q, b), to(p, b)], IRON); });
    }

    /** Landing and steps. They run straight out, or along the wall where they would end in a street or path. The landing is less deep where a
     * path runs along the wall. Returns what the rider can't pass, [s0, s1, o], or null: a low slab, or a path so near that stone would close it. */
    function steps(door, aside) {
      const ground = (s, o) => { const [x, , z] = put([s, 0, o]); return ctx.heightAt(x, z) - door.y; };
      const front = -Math.min(ground(-WIDE, LANDING), ground(WIDE, LANDING));
      if (front < 0.1) { box(-WIDE, WIDE, -0.5, 0.02, 0, 0.4, STONE, SLAB); return null; }
      const street = (s0, s1, o, spare = 0) => [s0, (s0 + s1) / 2, s1].some((s) => { const [x, , z] = put([s, 0, o]), near = ctx.nearestRoad(x, z, 12); return near && near.dist < (near.seg.width || 2) / 2 + spare; });
      let deep = LANDING;
      while (deep > SHALLOW && street(-WIDE, WIDE, deep)) deep = Math.max(SHALLOW, deep - 0.1);
      const run = (n, sideways) => (sideways ? -ground(aside * (WIDE + n * TREAD), deep / 2) : -ground(0, deep + n * TREAD));
      const count = (sideways) => { let n = 1; while (n < 16 && run(n - 1, sideways) > n * RISER + 0.02) n++; return n; };
      let n = count(false), sideways = false;
      if (n > 1 && street(-WIDE, WIDE, deep + (n - 1) * TREAD, n > 3 ? KERB : 0)) { sideways = true; n = count(true); }
      const fall = run(n - 1, sideways), riser = fall / n, low = -fall - 0.5;
      box(-WIDE, WIDE, low, 0.02, 0, deep, STONE, SLAB);
      for (let i = 0; i < n - 1; i++) {
        const h = -riser * (i + 1), b = i * TREAD + TREAD;
        if (!sideways) box(-WIDE, WIDE, low, h, deep, deep + b, STONE, SLAB);
        else if (aside > 0) box(WIDE, WIDE + b, low, h, 0, deep, STONE, SLAB);
        else box(-WIDE - b, -WIDE, low, h, 0, deep, STONE, SLAB);
      }
      const far = (n - 1) * TREAD, drop = riser * (n - 1);
      if (front > RAILED) {
        const rail = (p, q) => {
          for (const e of [p, q]) bar(e, [e[0], e[1] + 0.86, e[2]], 0.012);
          for (const up of [0.86, 0.45]) bar([p[0], p[1] + up, p[2]], [q[0], q[1] + up, q[2]], up > 0.5 ? 0.014 : 0.008);
        };
        const edge = WIDE - 0.05, out = deep - 0.05;
        if (sideways) {
          rail([-aside * edge, 0, 0.05], [-aside * edge, 0, out]);
          rail([-aside * edge, 0, out], [aside * edge, 0, out]);
          rail([aside * edge, 0, out], [aside * (WIDE + far), -drop, out]);
        } else for (const s of [-edge, edge]) { rail([s, 0, 0.05], [s, 0, out]); rail([s, 0, out], [s, -drop, deep + far]); }
      }
      const reach = sideways ? [Math.min(-WIDE, aside * (WIDE + far)), Math.max(WIDE, aside * (WIDE + far)), deep] : [-WIDE, WIDE, deep + far];
      return street(...reach) ? null : reach;
    }

    /** The leaf from `foot` to HIGH, with its fields or panes lying on it, and a handle. */
    function leaf(hex, kind) {
      box(-HALF, HALF, 0.03, HIGH, 0, 0.05, hex, PAINTED);
      const groove = `#${colour.set(hex).multiplyScalar(0.45).getHexString()}`, raised = `#${colour.set(hex).multiplyScalar(1.25).getHexString()}`;
      const field = (s0, s1, h0, h1, glass) => {
        box(s0, s1, h0, h1, 0.05, 0.053, groove, 0);
        const m = glass ? 0.015 : 0.03;
        box(s0 + m, s1 - m, h0 + m, h1 - m, 0.05, glass ? 0.056 : 0.066, glass ? GLASS : raised, glass ? 0 : PAINTED);
      };
      if (kind === 'gabled') for (let i = 0; i < 5; i++) field(-0.3, 0.3, 0.42 + i * 0.32, 0.64 + i * 0.32, true);
      else if (kind === 'garden') { field(-0.36, 0.36, 0.16, 0.7); field(-0.36, 0.36, 0.84, 1.96, true); }
      else for (const s of [-0.4, 0.05]) { field(s, s + 0.35, 0.18, 0.62); field(s, s + 0.35, 0.74, 1.24); field(s, s + 0.35, 1.36, 1.94); }
      box(0.38, 0.43, 1.0, 1.05, 0.05, 0.11, '#a8935a');
    }
    const plain = (head) => { // boards round the door
      for (const [s0, s1] of SIDES) box(s0, s1, 0, head, 0, 0.07, WHITE, COVERED);
      box(-HALF, HALF, HIGH, head, 0, 0.07, WHITE, COVERED);
    };
    function portal(luck) {
      box(-HALF, HALF, HIGH, HEAD, 0, 0.03, WHITE, COVERED);
      for (let i = 0; i < 4; i++) box(-0.45 + i * 0.23, -0.24 + i * 0.23, HIGH + 0.06, HEAD - 0.05, 0.03, 0.032, GLASS);
      for (const [s0, s1] of SIDES) {
        box(s0, s1, 0, HEAD, 0, 0.09, WHITE, COVERED);
        box(s0 - 0.02, s1 + 0.02, 0, 0.2, 0, 0.12, WHITE, COVERED);
        box(s0 - 0.02, s1 + 0.02, HEAD - 0.1, HEAD, 0, 0.13, WHITE, COVERED);
      }
      box(-COVER - 0.03, COVER + 0.03, HEAD, HEAD + 0.18, 0, 0.12, WHITE, COVERED);
      const w = COVER + 0.14, h = HEAD + 0.18, o = 0.24, top = [];
      box(-w, w, h, h + 0.06, 0, o, WHITE, COVERED, true);
      // The pediment: a low triangle, or a segment of a circle.
      const rise = 0.34, many = luck < 0.5 ? 2 : 10;
      for (let i = 0; i <= many; i++) { const s = -w + (2 * w * i) / many; top.push([s, h + 0.06 + (many === 2 ? (i === 1 ? rise : 0) : rise * 0.85 * (1 - (s / w) ** 2)), o - 0.03]); }
      face([[-w, h + 0.06, o - 0.03], [w, h + 0.06, o - 0.03], ...top.slice(1, -1).reverse()], WHITE, COVERED);
      for (let i = 0; i < many; i++) { // sheet on top, a little further out
        const [a, b] = [top[i], top[i + 1]];
        face([[a[0], a[1] + 0.03, o], [b[0], b[1] + 0.03, o], [b[0], b[1] + 0.03, 0], [a[0], a[1] + 0.03, 0]], SHEET);
        face([[a[0], a[1] - 0.02, o], [b[0], b[1] - 0.02, o], [b[0], b[1] + 0.03, o], [a[0], a[1] + 0.03, o]], WHITE, COVERED);
      }
    }
    function canopy() {
      box(-0.95, 0.95, HEAD + 0.1, HEAD + 0.2, 0, 0.9, WHITE, COVERED, true);
      box(-0.98, 0.98, HEAD + 0.2, HEAD + 0.23, 0, 0.93, SHEET);
      for (const s of [-0.7, 0.7]) bar([s, HEAD - 0.32, 0.06], [s, HEAD + 0.1, 0.72], 0.022);
      box(COVER + 0.12, COVER + 0.26, 1.85, 2.1, 0.03, 0.17, LAMP, 0, true);
      box(COVER + 0.1, COVER + 0.28, 2.1, 2.14, 0, 0.19, IRON, 0, true);
    }

    function dress(front, y, usual, kind) {
      const found = [];
      for (const s of doorsAlong(ctx, front, usual, kind === 'garden')) {
        const x = front.x + front.tx * s, z = front.z + front.tz * s, key = `${Math.floor(x / PART)},${Math.floor(z / PART)}`, luck = luckOf(Math.round(x * 7 + z * 13));
        if (ctx.heightAt(x + front.nx, z + front.nz) > y + 0.5) continue; // the ground lies higher than the floor
        if (!parts.has(key)) parts.set(key, { position: [], normal: [], color: [], grain: [], index: [] });
        part = parts.get(key);
        at = { ...front, x, z, y };
        leaf(kind === 'garden' ? WHITE : LEAVES[Math.floor(luck * LEAVES.length)], kind);
        if (kind === 'hipped') portal(luckOf(luck * 99)); else plain(HEAD);
        if (kind === 'gabled') canopy();
        const stone = steps(at, s > 0 ? -1 : 1);
        if (stone) { const [s0, s1, o] = stone; ctx.addCollider(Float64Array.from([[s0, 0.02], [s1, 0.02], [s1, o], [s0, o]].flatMap(([a, b]) => { const p = put([a, 0, b]); return [p[0], p[2]]; })), 'steps'); }
        found.push(x, z);
      }
      return found;
    }

    const built = ctx.buildings.ready.then(() => {
      const t0 = performance.now(), lines = ROWS.flatMap(([roof, faces, , homes]) => homes.map((_, i) => ({ roof, faces, i, homes }))), found = [], shut = [];
      let homes = 0;
      for (const b of ctx.buildings.data) {
        if (!Object.hasOwn(LOOKS, b.look ?? '')) continue;
        const r = b.r[0], line = lines[HOMES.findIndex((h) => h[2] === b.look)], front = wallTo(r, line.faces), back = wallTo(r, line.faces + 180), y = floorOf(ctx, r);
        homes++;
        // The doors of a pair are at its two ends, those of a row all in the same bay, unless the survey has their stairs.
        const [mx, mz] = boxMiddle(r), other = line.homes.length === 2 && line.homes[1 - line.i], pair = front && other ? Math.sign((mx - other[0]) * front.tx + (mz - other[1]) * front.tz) : 0;
        const size = line.homes[line.i][3], ends = [-99, 99], middle = -0.1; // of two bays the left one
        const street = front ? dress(front, y, size > 1 ? ends : size ? [(size - 0.5) * front.L] : [pair * 99 || middle], line.roof) : []; // one in the long wall at a corner: below its dormer
        if (!street.length) shut.push(`${Math.round(mx)},${Math.round(mz)}`);
        found.push(...street, ...(back ? dress(back, y, size > 1 ? ends : [middle], 'garden') : []));
      }
      // The shared code paints no doors on these homes, so one that is missed here has none. This fails the smoke test.
      if (shut.length || homes < HOMES.length) console.error(`anggarden-doors: ${homes} of ${HOMES.length} homes found, without a front door: ${shut.join(' ') || 'none'}`);
      // For the hedges, paths and gates of the gardens, which come later.
      ctx.buildings.entrances = Float32Array.from([...ctx.buildings.entrances, ...found]);
      for (const p of parts.values()) {
        const g = new THREE.BufferGeometry();
        for (const name of ['position', 'normal', 'color', 'grain']) g.setAttribute(name, new THREE.Float32BufferAttribute(p[name], 3));
        g.setIndex(p.index);
        g.computeBoundingSphere();
        const mesh = new THREE.Mesh(g, material);
        Object.assign(mesh, { name: 'anggarden-doors', castShadow: true, receiveShadow: true });
        mesh.userData.noTile = true;
        scene.add(slim(mesh));
        meshes.push(mesh);
      }
      parts.clear(); // or the updater below keeps all these numbers
      Object.assign(ctx.stats, { anggardenDoors: found.length / 2, anggardenHomes: homes, anggardenDoorsMs: Math.round(performance.now() - t0) });
    });
    ctx.background('anggarden-doors', built);
    const seen = SEEN[ctx.quality] ?? SEEN.standard;
    ctx.onUpdate(() => {
      for (const m of meshes) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(camera.position) < seen + s.radius; }
    });
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.72 : 1));
  },
};
