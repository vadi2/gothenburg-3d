// The walls round the cemeteries and the terraces in them (T46), with the fences and railings on top, posts at the ways in, and the four
// portals of Stampens kyrkogård. Where and how high: pipeline/cemetery_walls.py. What of: docs/reference/cemetery-walls.md.
// Those of the cemeteries beyond the city's streets come later, when outskirts.js has made the ground there: pipeline/far_cemeteries.py.
// Also the walls in parks: pipeline/park_walls.py, pipeline/skate_park.py; the fences round sports pitches and in parks: pipeline/park_fences.py; two low walls at Stigbergstorget: pipeline/stigberg_square.py.
import { likeMesh, onePass } from '../core/warm-programs.js';
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { net, netPicture, TALL } from '../animals/pens.js';
import { model, box, cyl } from './street-models.js';
import { farCemeteries } from '../yards/far-cemeteries.js';
import { PORTALS, portal, lettering } from '../yards/portals.js';
import { CHURCH_GATE } from '../yards/church-gate.js';
import { GARDEN_GATE } from '../yards/garden-gate.js';

const STEP = 1.5, LONGEST = 6;           // m between two places looked at; m, the longest piece drawn
const CELL = 200, SEEN = 420, FINE = 170; // m: size of a piece of the city, how far its walls and its railings are seen
const DEEP = 0.35;                       // m the foot goes into the ground
const BESIDE = 0.2, GIVE = 1.6;          // m from the edge of a path that runs along the wall; the most the wall makes way for it
const CLEAR = 0.1, BEND = 0.09, GROUP = 14; // m from a trunk or a lamp, which the map has a little off; how sharply the wall bends round it; m between two that it passes on the same side
const SCRAP = 1.8;                       // m: what is left of a wall between two ways and shorter than this is not drawn
const MESH = 1.2, RAILING = 1.3, PANEL = 2; // m. Neither is in the survey: usual heights
const WIDTH = 2.2;                       // m, the widest net made in one piece
const asFence = (line) => ({ ...line, f: line.f ?? 'mesh', s: null });
const PATIENCE = 3000;                   // frames
const DOOR = 1.5;                        // m around a door without a fence
const WAY = [1.2, 11];                   // m between two ends of wall with a way in between
export const PHOTOS = ['granite-blocks', 'brick-yellow', 'plaster-rough'];
const BLOCKS = 0, BRICK = 1, RENDER = 2;
// Outside, inside and top: photo and linear colour; how far the top slab juts out and how thick it is; the posts at a way in.
const MADE = {
  blocks: { out: [BLOCKS, [0.235, 0.228, 0.215]], cap: [RENDER, [0.36, 0.355, 0.335]], jut: 0.015, slab: 0.09, post: 'granite' },
  rubble: { out: [BLOCKS, [0.2, 0.19, 0.172]], cap: [RENDER, [0.3, 0.295, 0.275]], jut: 0, slab: 0.05, post: 'granite' },
  ashlar: { out: [BLOCKS, [0.3, 0.295, 0.285]], cap: [RENDER, [0.36, 0.355, 0.34]], jut: 0, slab: 0.05, post: 'tall' },
  red: { out: [BLOCKS, [0.3, 0.2, 0.17]], cap: [RENDER, [0.13, 0.13, 0.135]], jut: 0.05, slab: 0.05, post: 'granite' }, // the old wall of Backa: red granite with slate on top
  brick: { out: [BRICK, [0.41, 0.315, 0.195]], in: [RENDER, [0.32, 0.31, 0.29]], cap: [RENDER, [0.2, 0.195, 0.18]], jut: 0.06, slab: 0.07 },
  plinth: { out: [RENDER, [0.32, 0.315, 0.3]], cap: [RENDER, [0.3, 0.29, 0.27]], jut: 0.04, slab: 0.06 },
  concrete: { out: [RENDER, [0.4, 0.385, 0.35]], cap: [RENDER, [0.5, 0.48, 0.435]], jut: 0, slab: 0.05 }, // the entrance park of Slottsskogsvallen: pipeline/small_parks.py
  curb: { out: [RENDER, [0.29, 0.28, 0.265]], cap: [RENDER, [0.33, 0.32, 0.305]], jut: 0, slab: 0.05 },
};
// Örgryte gamla: posts of sandstone with a round cap; Mariebergs: heavy ones of granite; Backa: the same with a ball on top. [x, z, m around, kind]
const POSTS = [[1823, 966, 120, 'sandstone'], [-2551, 1616, 120, 'tall'], [768.3, -4125, 3, 'ball']];
const POST_SIZE = { sandstone: [0.33, 2.2], ball: [0.3, 2.2], tall: [0.25, 2], granite: [0.2] }; // half the width and the height, m; without a height as high as the wall
const postsKnown = (x, z) => POSTS.find(([px, pz, r]) => Math.hypot(x - px, z - pz) < r); // beyond the streets, posts stand only there
const INSIDE_OF_STAMPEN = [1300, -210];  // the render is on this side of its brick wall

export default {
  name: 'cemetery-walls',
  order: 98.7, // before cemeteries.js: the graves keep clear of the walls
  async init(ctx) {
    const { THREE, scene, camera } = ctx, [data, parks, green] = await Promise.all(['cemetery-walls', 'park-fences', 'park-walls'].map((name) => ctx.load(name)));
    const photo = ctx.materials.use(PHOTOS, { pick: 'wall' }), stone = wallMaterial(THREE, photo);
    const iron = new THREE.MeshLambertMaterial({ vertexColors: true }), wire = new THREE.MeshLambertMaterial({ map: netPicture(THREE), transparent: true, depthWrite: false, side: THREE.DoubleSide });
    onePass(wire);
    ctx.sky?.onChange?.((sky) => stone.color.setScalar(sky.rain ? 0.72 : 1));
    const like = likeMesh(stone);
    like.geometry.setAttribute('photo', new THREE.BufferAttribute(new Float32Array(3), 1));
    ctx.prepare(like); ctx.prepare(likeMesh(iron));
    const cells = new Map(), cellAt = (x, z) => {
      const i = Math.floor(x / CELL), k = Math.floor(z / CELL), key = `${i},${k}`;
      if (!cells.has(key)) cells.set(key, { x: (i + 0.5) * CELL, z: (k + 0.5) * CELL, meshes: [], fine: [] });
      const c = cells.get(key);
      return c.faces ? c : Object.assign(c, { faces: new Faces(), panels: [], slats: [], poles: [], nets: [] }); // the second build may come back to a cell of the first
    };
    let job = null, waited = 0, listed = 0, far = null;
    farCemeteries(ctx).then((places) => { far = places; });
    ctx.farWallsComing = true;
    ctx.wallsComing = true; // only now: without the files the graves and yards.js must not wait
    ctx.onUpdate(() => {
      if (ctx.wallsComing) {
        // The trunks, lamps, bikes, benches and doors were there first. Not for ever: ?only=... may leave some of them out.
        const there = ctx.lampHeads && ctx.stats.postsMs?.tree !== undefined && ctx.buildings?.entrances && ctx.stats.streetProps;
        const due = ctx.loading.active && ctx.streetDetails?.coming && ctx.lampHeads && ctx.buildings?.entrances; // only the bins and racks are missing, and they come: behind the loading screen rounds may be far shorter than frames
        if (!job && (due || ++waited < PATIENCE) && (!there || !ctx.postsIndexed || listed < 2)) { listed = there ? listed + 1 : 0; return; } // posts.js sees new things one frame later
        job ??= build([...data.walls, ...green.walls, ...[...data.fences, ...parks.fences].map(asFence)], [...PORTALS, GARDEN_GATE, CHURCH_GATE], roadThrough);
        ctx.spare(() => !(ctx.wallsComing = !job.next().done));
        if (!ctx.wallsComing) job = null;
        return;
      }
      if (ctx.farWallsComing && far && !ctx.outskirtsBuilding && ctx.postsIndexed !== false) {
        if (!ctx.terrain?.drawnAt) far = []; // there is no ground out there
        job ??= build(far.flatMap((place) => [...place.walls, ...place.fences.map(asFence)]), [], postsKnown, Object.create(ctx, { heightAt: { value: ctx.terrain?.surfaceAt } })); // the ground there as it is drawn
        ctx.spare(() => !(ctx.farWallsComing = !job.next().done));
      }
      const { x, y, z } = camera.position;
      for (const c of cells.values()) {
        const d = Math.hypot(Math.max(0, Math.abs(x - c.x) - CELL / 2), y - c.y, Math.max(0, Math.abs(z - c.z) - CELL / 2));
        for (const m of c.meshes) m.visible = d < SEEN;
        for (const m of c.fine) m.visible = d < FINE;
      }
    });

    /** Is there a road that does not run along the gap? */
    function roadThrough(x, z, reach, dir) {
      const road = ctx.nearestRoad(x, z, reach);
      return road && Math.abs(Math.cos(road.dir - dir)) <= 0.8;
    }

    function* build(all, gates, wayAt, land = ctx) {
      const solid = [], ends = [], fresh = [];
      const doors = new Grid(8), e = ctx.buildings?.entrances ?? [];
      for (let i = 0; i < e.length; i += 2) { if (!(i % 4000)) yield; doors.insert([e[i], e[i + 1]], e[i] - DOOR, e[i + 1] - DOOR, e[i] + DOOR, e[i + 1] + DOOR); }
      const portals = gates.map((p) => ({ ...p, y: Math.max(ctx.heightAt(p.x, p.z), ctx.heightAt(p.x + 1, p.z + 1)) }));
      for (const wall of all) {
        yield;
        for (const run of runsOf(land, wall, portals, doors)) { raise(run, wall, solid); if (wall.s && wall.e) for (const [a, b] of [[0, 1], [run.length - 1, run.length - 2]]) ends.push({ ...run[a], from: run[b], made: wall.s, run }); }
      }
      yield;
      for (const [a, b] of waysIn(ends, wayAt)) for (const e of [a, b]) gatepost(e, solid, land);
      for (const p of portals) {
        yield;
        const c = cellAt(p.x, p.z), s = Math.sin(p.rot), k = Math.cos(p.rot);
        const { stone: faces, brick, iron: bars, sign, solid: bits } = (p.build ?? portal)(THREE, p), text = sign ?? (p.main ? lettering(THREE) : null);
        c.faces.place(faces, p, RENDER);
        if (brick) c.faces.place(brick, p, BRICK);
        const g = bars.applyMatrix4(new THREE.Matrix4().makeRotationY(p.rot).setPosition(p.x, p.y, p.z)), mesh = new THREE.Mesh(g, iron);
        mesh.name = 'cemetery-gate'; mesh.castShadow = true;
        c.meshes.push(mesh);
        if (text) { text.rotation.y = p.rot; text.position.set(p.x, p.y, p.z); c.meshes.push(text); }
        for (const [x, z, len, r, turn = 0] of bits) solid.push({ x: p.x + k * x + s * z, z: p.z - s * x + k * z, rot: p.rot + Math.PI / 2 + turn, len, r });
      }
      ctx.posts.push({ kind: 'barrier', items: solid, shade: [], parts: ({ len, r }) => { const a = Math.max(0, len / 2 - r); return [[0, -a, 0, a, r]]; } });
      const bars = railing(THREE), boards = slats(THREE), rails = roundpoles(THREE), sheet = net(THREE, PANEL), post = model(THREE, [[cyl(THREE, 0.024, 0.024, 1, 6, 0, 0.5, 0), '#8f9691']]), rail = model(THREE, [[cyl(THREE, 0.018, 0.018, 1, 6, 0, 0, 0).rotateX(Math.PI / 2), '#8f9691']]);
      for (const c of cells.values()) if (c.faces) fresh.push(c);
      for (const c of fresh) {
        yield;
        if (c.faces.count) { const mesh = new THREE.Mesh(c.faces.geometry(THREE), stone); mesh.name = 'cemetery-wall'; mesh.castShadow = mesh.receiveShadow = true; c.meshes.push(mesh); }
        const add = (g, material, items, high, name) => {
          if (!items.length) return;
          const mesh = new THREE.InstancedMesh(g, material, items.length), m = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
          items.forEach((p, i) => {
            const [a, b, tall = 1] = p, dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz), up = name === 'net-posts';
            mesh.setMatrixAt(i, m.makeBasis(X.set(dz / len, 0, -dx / len), Y.set(0, high * tall, 0), up ? Z.set(dx / len, 0, dz / len) : Z.set(dx, b.top - a.top, dz)).setPosition(up ? a.x : (a.x + b.x) / 2, up ? a.top : (a.top + b.top) / 2, up ? a.z : (a.z + b.z) / 2));
          });
          mesh.name = `cemetery-${name}`; mesh.castShadow = material === iron; mesh.receiveShadow = true;
          c.fine.push(mesh);
        };
        add(bars, iron, c.panels, 1, 'railing');
        add(boards, iron, c.slats, 1, 'slats');
        add(rails, iron, c.poles, 1, 'roundpoles');
        const up = ([a, b], y, tall) => [{ ...a, top: a.top + y }, { ...b, top: b.top + y }, tall];
        add(post, iron, c.nets, 1, 'net-posts');
        add(rail, iron, c.nets.map((n) => up(n, n[2], 1)), 1, 'net-rail');
        add(sheet, wire, c.nets.flatMap((n) => { // a high fence is made of two widths of net
          const rows = Math.ceil(n[2] / WIDTH), tall = n[2] / rows;
          return Array.from({ length: rows }, (_, k) => up(n, k * tall, tall));
        }), 1 / TALL, 'net');
        let low = Infinity, high = -Infinity;
        for (const m of [...c.meshes, ...c.fine]) {
          m.userData.noTile = true; m.visible = false;
          const owner = m.isInstancedMesh ? m : m.geometry;
          owner.computeBoundingSphere();
          const { center, radius } = owner.boundingSphere;
          low = Math.min(low, m.position.y + center.y - radius); high = Math.max(high, m.position.y + center.y + radius);
          scene.add(m);
        }
        c.y = (low + high) / 2;
        c.faces = c.panels = c.slats = c.poles = c.nets = null;
      }
      const long = (kind) => Math.round(solid.reduce((s, r) => s + (r.kind === kind ? r.len : 0), 0));
      const { wall = 0, fence = 0, pieces = 0 } = ctx.stats.cemeteryWalls ?? {};
      ctx.stats.cemeteryWalls = { wall: wall + long('wall'), fence: fence + long('fence'), pieces: pieces + solid.length };
    }

    /** One unbroken stretch: its faces, what stands on it, and what the bike bumps into. */
    function raise(run, wall, solid) {
      const made = MADE[wall.s], half = made ? wall.t / 20 : 0.03;
      const brick = made?.in && Math.sign((INSIDE_OF_STAMPEN[0] - run[0].x) * run[0].nx + (INSIDE_OF_STAMPEN[1] - run[0].z) * run[0].nz);
      for (let i = 0; i + 1 < run.length; i++) {
        const a = run[i], b = run[i + 1], len = Math.hypot(b.x - a.x, b.z - a.z), c = cellAt(a.x, a.z); // a stretch may lie in two cells: each piece goes to one of them
        if (made) piece(c.faces, a, b, half, made, brick, i === 0, i + 2 === run.length);
        solid.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, rot: Math.atan2(b.x - a.x, b.z - a.z), len, r: half, kind: made ? 'wall' : 'fence' });
        if (!wall.f) continue;
        const many = Math.max(1, Math.round(len / PANEL)), at = (t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, top: a.top + (b.top - a.top) * t });
        for (let k = 0; k < many; k++) {
          const ends = [at(k / many), at((k + 1) / many)];
          if (wall.f === 'railing') c.panels.push([...ends, wall.h ? wall.h / 10 / RAILING : 1]); else if (wall.f === 'slats') c.slats.push([...ends, wall.h / 10]); else if (wall.f === 'roundpoles') c.poles.push([...ends, wall.h / 10]); else c.nets.push([...ends, wall.h ? wall.h / 10 : MESH]);
        }
      }
    }
    function gatepost(e, solid, land) {
      const dx = e.x - e.from.x, dz = e.z - e.from.z, l = Math.hypot(dx, dz), kind = postsKnown(e.x, e.z)?.[3] ?? MADE[e.made].post;
      if (!kind) return;
      const half = POST_SIZE[kind][0], x = e.x + (dx / l) * half * 0.6, z = e.z + (dz / l) * half * 0.6;
      const y = Math.min(land.heightAt(x + 0.3, z), land.heightAt(x - 0.3, z), land.heightAt(x, z + 0.3), land.heightAt(x, z - 0.3)), high = POST_SIZE[kind][1] ?? Math.max(1.2, Math.min(2.6, e.top - y + 0.25));
      const parts = [[box(THREE, 2 * half, high + DEEP, 2 * half, 0, (high - DEEP) / 2, 0), kind === 'sandstone' ? '#a39480' : '#8b8983']];
      if (kind === 'sandstone') parts.push([box(THREE, 2.3 * half, 0.12, 2.3 * half, 0, high, 0), '#998a77'], [new THREE.SphereGeometry(half * 0.98, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, high + 0.05, 0), '#938371']);
      if (kind === 'ball') parts.push([new THREE.SphereGeometry(half * 0.9, 12, 8).translate(0, high + 0.14 + half * 0.8, 0), '#8b8983']);
      if (kind === 'tall' || kind === 'ball') parts.push([box(THREE, 2.5 * half, 0.14, 2.5 * half, 0, high + 0.07, 0), '#8b8983']);
      cellAt(x, z).faces.place(model(THREE, parts), { x, y, z, rot: Math.atan2(-dz, dx) }, RENDER);
      solid.push({ x, z, rot: 0, len: 0, r: half, kind: 'post' });
    }
  },
};

/** Cuts a wall into the stretches between its openings, as nodes { x, z, nx, nz: the way across, top, foot }. */
function* runsOf(ctx, wall, portals, doors) {
  const n = wall.s ? 5 : 2, p = wall.p, half = wall.s ? wall.t / 20 : 0.05, nodes = [];
  const flat = [];
  for (let i = 0; i < p.length; i += n) flat.push(p[i], p[i + 1]);
  const xz = flatToXZArray(flat), last = xz.length / 2 - 1;
  for (let i = 0; i < last; i++) {
    const ax = xz[2 * i], az = xz[2 * i + 1], dx = xz[2 * i + 2] - ax, dz = xz[2 * i + 3] - az, len = Math.hypot(dx, dz), many = Math.max(1, Math.round(len / STEP));
    if (len < 0.05) continue;
    for (let k = 0; k < many + (i === last - 1); k++) {
      const t = k / many, mix = (j) => (wall.s ? (p[i * n + j] + (p[(i + 1) * n + j] - p[i * n + j]) * t) / 10 : 0);
      nodes.push({ x: ax + dx * t, z: az + dz * t, ux: dx / len, uz: dz / len, top: mix(2), high: mix(3), low: mix(4), corner: k === 0 });
    }
  }
  nodes.forEach((o, i) => { // across: halfway between the pieces on both sides
    const q = nodes[Math.max(0, i - 1)], ux = o.ux + q.ux, uz = o.uz + q.uz, l = Math.hypot(ux, uz) || 1, wide = Math.min(1.6, 2 / Math.max(0.4, l)); // wider at a corner
    o.nx = (-uz / l) * wide; o.nz = (ux / l) * wide;
  });
  const shut = nodes.map((o) => beside(ctx, o, half));
  if (ctx.postAt) giveWay(ctx, nodes, half, portals);
  nodes.forEach((o, i) => {
    shut[i] &&= !ctx.blockedAt(o.x, o.z) && !portals.some((q) => Math.hypot(q.x - o.x, q.z - o.z) < q.room) && beside(ctx, o, half, 0.1);
  });
  let run = [];
  for (let i = 0; i <= nodes.length; i++) {
    const open = i === nodes.length || !shut[i], next = open ? [] : [nodes[i]];
    if (!open && !(run.length && (parted(ctx, run.at(-1), nodes[i]) || taken(ctx, wall.s ? null : doors, run.at(-1), nodes[i], wall.s ? half : 0)))) { run.push(nodes[i]); continue; }
    for (const [o, q] of [[run[0], run[1]], [run.at(-1), run.at(-2)]]) { // a portal closes the gap
      const at = o && q && portals.find((p) => Math.hypot(p.x - o.x, p.z - o.z) < Math.min(5, Math.hypot(p.x - q.x, p.z - q.z)));
      if (at) { const d = Math.hypot(o.x - at.x, o.z - at.z), r = (at.open / 2 + 0.6) / d; o.x = at.x + (o.x - at.x) * r; o.z = at.z + (o.z - at.z) * r; }
    }
    if (run.reduce((s, o, k) => s + (k && Math.hypot(o.x - run[k - 1].x, o.z - run[k - 1].z)), 0) > SCRAP) yield finish(ctx, run, wall, half);
    run = next;
  }
}

/** Does a way run through between two places of a wall? `beside` can put them on either side of one that crosses at a slant. */
function parted(ctx, a, b) {
  const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, road = ctx.nearestRoad(x, z, 4);
  if (!road || road.dist > road.seg.width / 2) return false;
  const side = (o) => (o.x - road.x) * Math.cos(road.dir) - (o.z - road.z) * Math.sin(road.dir);
  return side(a) * side(b) < 0;
}

/** Is there a door behind a fence between two places, or something in it, or in a wall, that it could not bend round: a rack of bikes, a lamp in a corner? */
function taken(ctx, doors, a, b, half) {
  const many = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.15);
  for (let k = 0; k <= many; k++) {
    const x = a.x + ((b.x - a.x) * k) / many, z = a.z + ((b.z - a.z) * k) / many;
    if (ctx.postAt?.(x, z, half) || doors?.at(x, z).some((d) => Math.hypot(d[0] - x, d[1] - z) < DOOR)) return true;
  }
  return false;
}

/** Moves a place on a wall out of the path or street along it. False where a way crosses the wall, or it would have to move too far. */
function beside(ctx, o, half, most = GIVE) {
  let moved = 0;
  for (const wide of [false, true, false]) {
    const road = ctx.nearestRoad(o.x, o.z, 12, wide ? (s) => s.width > 4 : null);
    if (!road) continue;
    if (Math.abs(Math.cos(road.dir - Math.atan2(o.ux, o.uz))) < 0.75) { if (road.dist < road.seg.width / 2 + 0.2) return false; continue; }
    const off = (o.x - road.x) * o.nx + (o.z - road.z) * o.nz, more = road.seg.width / 2 + half + BESIDE - road.dist;
    if (more <= 0) continue;
    if ((moved += more) > most) return more < 0.05;
    const way = off < 0 ? -more : more;
    o.x += o.nx * way; o.z += o.nz * way;
  }
  return true;
}

/** Bends a wall gently round the trunks, lamps and masts that stand in it. */
function giveWay(ctx, nodes, half, portals) {
  const hits = new Map();
  let s = 0;
  nodes.forEach((o, i) => {
    const q = nodes[i + 1], len = q ? Math.hypot(q.x - o.x, q.z - o.z) : 0;
    o.along = s;
    for (let k = 0; k < (q ? 4 : 1); k++) {
      const x = o.x + (q ? (q.x - o.x) * k / 4 : 0), z = o.z + (q ? (q.z - o.z) * k / 4 : 0);
      for (const way of [1, -1]) {
        const hit = ctx.postAt(x, z, Math.min(0.5, half + CLEAR), way * o.nx, way * o.nz);
        if (hit) hits.set(`${hit.x.toFixed(2)},${hit.z.toFixed(2)}`, { s: s + (hit.x - o.x) * o.ux + (hit.z - o.z) * o.uz, off: (hit.x - o.x) * o.nx + (hit.z - o.z) * o.nz, need: half + CLEAR + 0.03 + hit.r });
      }
    }
    s += len;
  });
  const groups = [];
  for (const h of [...hits.values()].sort((a, b) => a.s - b.s)) { if (groups.length && h.s - groups.at(-1).at(-1).s < GROUP) groups.at(-1).push(h); else groups.push([h]); }
  const by = nodes.map(() => 0);
  for (const g of groups) {
    const left = Math.max(...g.map((h) => h.off + h.need)), right = Math.max(...g.map((h) => h.need - h.off)), way = left < right ? 1 : -1;
    if (Math.min(left, right) > GIVE) continue;
    nodes.forEach((o, i) => {
      for (const h of g) { const d = Math.max(0, way * h.off + h.need - BEND * Math.max(0, Math.abs(o.along - h.s) - STEP)); if (d > Math.abs(by[i])) by[i] = way * d; }
    });
  }
  nodes.forEach((o, i) => { if (by[i] && !portals.some((p) => Math.hypot(p.x - o.x, p.z - o.z) < 6)) { o.x += o.nx * by[i]; o.z += o.nz * by[i]; } });
}

function finish(ctx, run, wall, half) {
  for (const o of run) {
    const a = ctx.heightAt(o.x + o.nx * (half + 0.15), o.z + o.nz * (half + 0.15)), b = ctx.heightAt(o.x - o.nx * (half + 0.15), o.z - o.nz * (half + 0.15)), up = Math.max(a, b);
    o.foot = Math.min(a, b) - DEEP;
    // As high above the sea as it was measured, unless the ground of the game is another there.
    const high = Math.max(0, o.high);
    o.top = wall.s ? up + Math.max(0.22, high - 0.3, Math.min(high + 0.3 + 0.6 * Math.max(0, o.low - high), o.top - up)) : Math.min(a, b) + 0.02;
  }
  const out = [run[0]];
  let from = 0;
  for (let i = 1; i < run.length; i++) {
    const a = run[from], b = run[i], next = run[i + 1], far = Math.hypot(b.x - a.x, b.z - a.z);
    if (next && !b.corner && far < LONGEST - STEP) {
      let bent = false;
      for (let k = from + 1; k <= i && !bent; k++) { // may everything up to here be drawn as one piece?
        const o = run[k], L = Math.hypot(next.x - a.x, next.z - a.z), t = ((o.x - a.x) * (next.x - a.x) + (o.z - a.z) * (next.z - a.z)) / (L * L);
        bent = Math.abs(a.top + (next.top - a.top) * t - o.top) > 0.05 || a.foot + (next.foot - a.foot) * t - o.foot > 0.2 || Math.hypot(a.x + (next.x - a.x) * t - o.x, a.z + (next.z - a.z) * t - o.z) > 0.04;
      }
      if (!bent) continue;
    }
    out.push(b); from = i;
  }
  let s = 0;
  out.forEach((o, i) => { if (i) s += Math.hypot(o.x - out[i - 1].x, o.z - out[i - 1].z); o.s = s; });
  return out;
}

/** Pairs of ends with a way in between. wayAt(x, z, reach, direction from one end to the other): does one lead through there? */
function waysIn(ends, wayAt) {
  const pairs = [], used = new Set(), list = [];
  for (let i = 0; i < ends.length; i++) for (let k = i + 1; k < ends.length; k++) {
    const a = ends[i], b = ends[k], d = Math.hypot(a.x - b.x, a.z - b.z);
    if (d > WAY[0] && d < WAY[1] && a.run !== b.run) list.push([d, a, b]);
  }
  for (const [d, a, b] of list.sort((p, q) => p[0] - q[0])) {
    if (used.has(a) || used.has(b)) continue;
    if (!wayAt((a.x + b.x) / 2, (a.z + b.z) / 2, d / 2, Math.atan2(b.x - a.x, b.z - a.z))) continue;
    used.add(a); used.add(b);
    pairs.push([a, b]);
  }
  return pairs;
}

function piece(faces, a, b, half, made, brick, first, last) {
  const { jut, slab } = made, A = (o, w, y) => [o.x + o.nx * w, y, o.z + o.nz * w];
  for (const side of [1, -1]) {
    const [photo, colour] = made.in && side === brick ? made.in : made.out, w = side * half, o = side * (half + jut), n = [side * a.nx, 0, side * a.nz], m = [side * b.nx, 0, side * b.nz];
    faces.quad([A(a, w, a.foot), A(b, w, b.foot), A(b, w, b.top - slab), A(a, w, a.top - slab)], [n, m, m, n], [[a.s, a.foot], [b.s, b.foot], [b.s, b.top - slab], [a.s, a.top - slab]], photo, colour, side > 0);
    const [p, c] = made.cap;
    faces.quad([A(a, o, a.top - slab), A(b, o, b.top - slab), A(b, o, b.top), A(a, o, a.top)], [n, m, m, n], [[a.s, 0], [b.s, 0], [b.s, slab], [a.s, slab]], p, c, side > 0);
  }
  const o = half + jut, up = [0, 1, 0], [p, c] = made.cap;
  faces.quad([A(a, o, a.top), A(b, o, b.top), A(b, -o, b.top), A(a, -o, a.top)], [up, up, up, up], [[a.s, 0], [b.s, 0], [b.s, 2 * o], [a.s, 2 * o]], p, c, true);
  for (const [e, on, way] of [[a, first, -1], [b, last, 1]]) if (on) {
    const dx = way * (b.x - a.x), dz = way * (b.z - a.z), l = Math.hypot(dx, dz), n = [dx / l, 0, dz / l];
    faces.quad([A(e, o, e.foot), A(e, -o, e.foot), A(e, -o, e.top), A(e, o, e.top)], [n, n, n, n], [[0, e.foot], [2 * o, e.foot], [2 * o, e.top], [0, e.top]], made.out[0], made.out[1], way < 0);
  }
}

/** Collects triangles with metres for the photo, a colour and the number of the photo. */
class Faces {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.photo = []; this.count = 0; }
  quad(p, n, uv, photo, colour, turn) {
    for (const i of turn ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { this.pos.push(...p[i]); this.nor.push(...n[i]); this.uv.push(...uv[i]); this.col.push(...colour); this.photo.push(photo); this.count++; }
  }
  /** A model with colours, set down at { x, y, z, rot }: the photo is laid on from the side each face looks at. */
  place(g, { x, y, z, rot }, photo) {
    const s = Math.sin(rot), c = Math.cos(rot), P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array;
    for (let i = 0; i < P.length; i += 3) {
      const [a, b, d, u, v, w] = [P[i], P[i + 1], P[i + 2], N[i], N[i + 1], N[i + 2]];
      this.pos.push(x + c * a + s * d, y + b, z - s * a + c * d);
      this.nor.push(c * u + s * w, v, -s * u + c * w);
      this.uv.push(...(Math.abs(v) > 0.7 ? [a, d] : Math.abs(u) > Math.abs(w) ? [d, b] : [a, b]));
      this.col.push(C[i], C[i + 1], C[i + 2]); this.photo.push(photo); this.count++;
    }
  }
  geometry(T) {
    const g = new T.BufferGeometry();
    for (const [name, list, size] of [['position', this.pos, 3], ['normal', this.nor, 3], ['uv', this.uv, 2], ['color', this.col, 3], ['photo', this.photo, 1]]) g.setAttribute(name, new T.Float32BufferAttribute(list, size));
    return g;
  }
}

function wallMaterial(T, photo) {
  const m = new T.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float photo; varying vec2 vMetres; varying float vPhoto;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMetres = uv; vPhoto = photo;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vMetres; varying float vPhoto;\n${photo.glsl}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        Photo face = PHOTO_NONE;
        vec2 mx = dFdx(vMetres), my = dFdy(vMetres);
        if (photoOn > 0.0) { face = wallPick(int(vPhoto + 0.5), vMetres, mx, my); diffuseColor.rgb *= mix(vec3(1.0), face.tint, photoOn); }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = photoBend(normal, -vViewPosition, mx, my, face.tilt * photoOn);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, face.occlusion, photoOn);');
  };
  m.customProgramCacheKey = () => 'cemetery-wall';
  return m;
}

/** One panel of the black iron railing: two flat bands and upright bars. Runs along z, 1 long, and is stretched. */
function railing(T) {
  const BLACK = '#1b1c1d', parts = [[box(T, 0.012, 0.045, 1, 0, 0.14, 0), BLACK], [box(T, 0.012, 0.045, 1, 0, RAILING - 0.16, 0), BLACK], [box(T, 0.045, RAILING + 0.03, 0.045 / PANEL, 0, RAILING / 2, -0.5), BLACK]], many = 15;
  for (let i = 1; i < many; i++) parts.push([box(T, 0.018, RAILING - 0.06, 0.018 / PANEL, 0, RAILING / 2, i / many - 0.5), BLACK]);
  return model(T, parts);
}

/** One panel, 1 m high, of upright slats of wood on two rails, with a post of cast iron: Trädgårdsföreningen's fence of 1904. Runs along z, 1 long, and is stretched. */
function slats(T) {
  const WOOD = ['#33403a', '#2e3a35', '#394640'], parts = [[box(T, 0.09, 1.04, 0.09 / PANEL, 0, 0.51, -0.5), '#1b1c1d'], [box(T, 0.13, 0.025, 0.13 / PANEL, 0, 1.04, -0.5), '#1b1c1d']], many = 17;
  for (const y of [0.16, 0.82]) parts.push([box(T, 0.045, 0.035, 1, -0.03, y, 0), WOOD[1]]);
  for (let i = 1; i < many; i++) parts.push([box(T, 0.022, 0.94, 0.055 / PANEL, 0.005, 0.51, i / many - 0.5), WOOD[(i * 5) % 3]]);
  return model(T, parts);
}

/** One panel, 1 m high, of an old roundpole fence: split rails that lie at a slant between pairs of poles, from the ground up past the top, three to four panels on. Runs along z, 1 long, and is stretched. */
function roundpoles(T) {
  const WOOD = ['#4d443a', '#5a5045', '#443c33', '#645a4d'], RAILS = 7, step = 0.135, rise = 2 * step, parts = [], pole = (x, y, r, tall, z, lean, hex) => parts.push([cyl(T, r * 0.8, r, tall, 5, 0, 0, 0).rotateX(lean).scale(1, 1, 1 / PANEL).translate(x, y, z), hex]);
  for (const z of [-0.5, 0]) for (const [i, x] of [-0.075, 0.075].entries()) pole(x, 0.5 + 0.03 * i + 0.05 * (z + 0.5), 0.028, 1.3, z + 0.02 * i, 0.03 * (1 - 2 * i), WOOD[(i * 2 + (z ? 1 : 0)) % 4]);
  for (let i = -1; i < RAILS; i++) { // each goes on in the next panel two places higher; the lowest ones begin on the ground, the highest end past a pole
    const y = 0.14 + i * step, from = y < 0.03 ? (0.03 - y) / rise : 0, to = Math.min(1, (0.98 - y) / rise + (i % 2 ? 0.1 : 0)), l = to - from, tall = Math.hypot(l * PANEL, l * rise);
    if (l > 0.05) parts.push([cyl(T, 0.032, 0.036, tall, 5, 0, 0, 0).rotateX(Math.atan2(PANEL, rise)).scale(1, 1, 1 / PANEL).translate(i % 2 ? 0.012 : -0.012, y + ((from + to) / 2) * rise, (from + to) / 2 - 0.5), WOOD[(i + 4) % 4]]);
  }
  return model(T, parts);
}
