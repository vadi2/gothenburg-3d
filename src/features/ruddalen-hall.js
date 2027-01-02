// The skating hall at Ruddalen (T60): a roof on steel posts over an oval of 400 m, with walls of slats that stop a metre below it, and more ice inside the oval.
// Posts, trusses, slats, cushions and both sheets of ice after a photo that the city gave to the press in 2023 (only looked at); the outline of the roof off the aerial photo of 2025 (CC0), see ../buildings/crowned-roof.js.
// Guesses: all heights, where one goes in, how large the rink with the boards is, and the benches.
import * as THREE from 'three';
import { crownFaces, crownOf } from '../buildings/crowned-roof.js';
import { flatToXZArray, pointInRing, rng } from '../core/geo.js';
import { createSites, paint } from '../core/landmark-kit.js';
import { at, edges, facade, inset } from './landmarks/facade.js';
import { slim } from '../yards/slim.js';

const SHEET = paint('#59636a', 'copper'), FASCIA = paint('#3c4348', 'smooth'), PALE = paint('#c3c7c4', 'copper'), GREY = paint('#7c8385', 'copper');
const STEEL = paint('#8d9496', 'steel'), SLAT = paint('#3d3a36', 'smooth'), FRAME = paint('#45494b', 'steel'), CUSHION = paint('#c9a877', 'smooth'), TIMBER = paint('#8a6a48', 'wood');
const ICE = paint('#c3cdd0', 'smooth'), INNER_LANE = paint('#93b4c8', 'smooth'), LINE = paint('#3f62a8', 'smooth'), STRIP = paint('#4d463f', 'smooth'), FLOOR = paint('#6d6e6c', 'concrete'), BOARD = paint('#e9ebe8', 'smooth'), KICK = paint('#d9b93c', 'smooth');

const O = [-3443, 4987];
const EDGE = 4.9, DEEP = 0.3;      // m from the ice to the edge of the roof, and how thick that is
const WALL = 3.1, IN = 0.8;        // how high the walls are, and how far inside the edge of the roof
const OVER = 0.15;                 // the ice lies that far above the highest ground under it
// The sheets of ice as bands round the axis of the hall, m from it: each from where the last one ends.
const BANDS = [[19.5, ICE], [24, STRIP], [28, INNER_LANE], [28.08, LINE], [31, ICE], [31.08, LINE], [34, ICE]], TRACK = 34;
const DOORS = [{ by: [-3482, 4962], wide: 4 }, { by: [-3402.5, 5003], wide: 4, ramp: 7 }, { by: [-3418.8, 4897.6], wide: 4.5, ramp: 11 }]; // on the wall nearest to each; where the ground is lower than the ice, over a ramp
const RINK = { from: -13, to: 25, half: 12.5, round: 5, gate: 2 }; // the boards at the northern end of the inner ice, along the axis from its first end
const FRAME_STEP = 8.4, SEEN = 420;

const local = ([x, z]) => [x - O[0], z - O[1]];
const world = (ring) => Float64Array.from(ring.flatMap(([x, z]) => [x + O[0], z + O[1]]));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const strip = ([ax, az], [bx, bz], half) => { const l = Math.hypot(bx - ax, bz - az), nx = (bz - az) / l * half, nz = (ax - bx) / l * half; return [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]]; };
const UP = [0, 1, 0], DOWN = [0, -1, 0];
/** A bar from a to b, [x, z], `wide` across, seen from all sides but its ends; with `ends` from those too. */
function bar(f, a, b, y0, y1, wide, hex, ends = false) {
  const q = strip(a, b, wide / 2), P = (i, y) => [q[i][0], y, q[i][1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l], n = [t[2], 0, -t[0]], back = (v) => v.map((w) => -w);
  f.quad(hex, P(0, y0), P(1, y0), P(1, y1), P(0, y1), n); f.quad(hex, P(3, y0), P(2, y0), P(2, y1), P(3, y1), back(n));
  f.quad(hex, P(0, y1), P(1, y1), P(2, y1), P(3, y1), UP); f.quad(hex, P(0, y0), P(1, y0), P(2, y0), P(3, y0), DOWN);
  if (ends) { f.quad(hex, P(1, y0), P(2, y0), P(2, y1), P(1, y1), t); f.quad(hex, P(0, y0), P(3, y0), P(3, y1), P(0, y1), back(t)); }
}
/** One that stands at q, `wide` each way, square to the wall w. */
const upright = (f, q, w, y0, y1, wide, hex) => { const t = [(w.b[0] - w.a[0]) / w.len * wide / 2, (w.b[1] - w.a[1]) / w.len * wide / 2]; bar(f, [q[0] - t[0], q[1] - t[1]], [q[0] + t[0], q[1] + t[1]], y0, y1, wide, hex, true); };

/** The hall without heights: its walls, its axis, its doors and where its frames stand. */
function plan(outline, crown) {
  const roof = []; // without the small notch in the north-west
  for (let i = 0; i < outline.length; i += 2) { const q = local([outline[i], outline[i + 1]]), last = roof.at(-1); if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 4) roof.push(q); }
  const walls = edges(inset(roof, () => IN)), [a, b] = crown.ridge.map(local), long = Math.hypot(b[0] - a[0], b[1] - a[1]), along = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], aside = [along[1], -along[0]];
  /** s m along the axis, d beside it: to the east. */
  const axis = (s, d) => [a[0] + along[0] * s + aside[0] * d, a[1] + along[1] * s + aside[1] * d];
  const doors = DOORS.map(({ by, wide, ramp }) => {
    const q = local(by), on = walls.map((w) => { const t = Math.min(w.len, Math.max(0, ((q[0] - w.a[0]) * (w.b[0] - w.a[0]) + (q[1] - w.a[1]) * (w.b[1] - w.a[1])) / w.len)), [x, z] = at(w, t); return { w, t, d: Math.hypot(q[0] - x, q[1] - z) }; }).reduce((m, v) => (v.d < m.d ? v : m));
    return { w: on.w, t: on.t, wide, ramp, at: at(on.w, on.t) };
  });
  /** A closed line r m round the axis, points about a metre apart on its bends. */
  const oval = (r) => {
    const ring = [], turns = 40;
    for (const [s, sign] of [[0, -1], [long, 1]]) for (let i = 0; i <= turns; i++) { const t = Math.PI * (i / turns); ring.push(axis(s + sign * Math.sin(t) * r, sign * Math.cos(t) * r)); }
    return ring;
  };
  const ring = crown.ring.map(local), n = ring.length, straight = [[0, n - 1], [5, 6]].map(([i, j]) => [ring[i], ring[j]]), frames = Math.round(long / FRAME_STEP);
  const toWall = (from, through) => { // where the line from one to the other meets the wall
    const [dx, dz] = [through[0] - from[0], through[1] - from[1]];
    for (const { a: p, b: q } of walls) {
      const ex = q[0] - p[0], ez = q[1] - p[1], det = dx * ez - dz * ex, t = ((p[0] - from[0]) * ez - (p[1] - from[1]) * ex) / det, u = ((p[0] - from[0]) * dz - (p[1] - from[1]) * dx) / det;
      if (t > 1 && u >= -1e-6 && u <= 1 + 1e-6) return [from[0] + dx * t, from[1] + dz * t];
    }
    return through;
  };
  /** Half a frame: from the ridge over a post on the ring to the wall. */
  const halves = [];
  for (let i = 0; i <= frames; i++) { const t = i / frames, r = mix(a, b, t); for (const [p, q] of straight) { const post = mix(p, q, t); halves.push({ ridge: r, post, wall: toWall(r, post) }); } }
  ring.forEach((post, i) => { if (![0, 5, 6, n - 1].includes(i)) { const r = i < 5 ? a : b; halves.push({ ridge: r, post, wall: toWall(r, post) }); } });
  return { walls, ring, oval, axis, doors, halves };
}

/** What blocks the way in it: the walls and cushions between its doors, its posts and the boards of the rink. */
function barriers({ walls, oval, axis, doors, halves }) {
  const pieces = walls.map((w) => { // each wall as [from, to] between its doors
    let parts = [[0, w.len]];
    for (const d of doors) if (d.w === w) parts = parts.flatMap(([a, b]) => [[a, d.t - d.wide / 2], [d.t + d.wide / 2, b]]);
    return { w, parts };
  });
  const open = ([x, z]) => doors.some(({ w, t, wide }) => { const [ax, az] = at(w, t), dx = x - ax, dz = z - az, u = Math.abs(dx * w.n[1] - dz * w.n[0]), v = -(dx * w.n[0] + dz * w.n[1]); return v > -1 && v < 14 && u < wide / 2; });
  const line = oval(TRACK + 0.3), fine = line.flatMap((p, i) => { const q = line[(i + 1) % line.length], m = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]))); return Array.from({ length: m }, (_, k) => mix(p, q, k / m)); });
  const cushions = fine.map((p, i) => [p, fine[(i + 1) % fine.length]]).filter(([p, q]) => !open(p) && !open(q));
  const { from, to, half, round, gate } = RINK, corner = (s, d, t0) => Array.from({ length: 7 }, (_, i) => { const t = t0 + (Math.PI / 2) * (i / 6); return axis(s + Math.cos(t) * round, d + Math.sin(t) * round); });
  const boards = [axis(to, gate), ...corner(to - round, half - round, 0), ...corner(from + round, half - round, Math.PI / 2), ...corner(from + round, round - half, Math.PI), ...corner(to - round, round - half, Math.PI * 1.5), axis(to, -gate)];
  return { pieces, cushions, boards: boards.slice(1).map((q, i) => [boards[i], q]), posts: halves.map(({ post }) => post) };
}

/** How high a ramp ends: in the ground, also at its lower corner. Lawns are drawn about 0.2 m below `ground`. */
const rampFoot = (w, t, wide, ramp, ground) => Math.min(...[-1, 0, 1].map((s) => ground(at(w, t + s * (wide / 2), ramp)))) - 0.25;

function drawShell(f, sky, { walls, doors }, blocks, crown, outline, floor, ground, panes) {
  const edge = floor + EDGE, P = ([x, z], y) => [x, y, z];
  crownFaces(THREE, crown, outline, edge, (corners, n, what) => {
    const t = corners.map(([x, y, z]) => [x - O[0], y, z - O[1]]);
    if (what !== 'sheet') { panes[what].push(...t.flat()); return; }
    f.tri(SHEET, ...t, n);
    sky.tri(Math.min(...t.map((q) => q[1])) > edge + crown.up + 0.5 ? PALE : GREY, ...t.map(([x, y, z]) => [x, y - DEEP, z]), n.map((v) => -v));
  });
  for (let i = 0; i < outline.length; i += 2) {
    const k = (i + 2) % outline.length, a = local([outline[i], outline[i + 1]]), b = local([outline[k], outline[k + 1]]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(a[1] - b[1]) / l, 0, (b[0] - a[0]) / l];
    const out = pointInRing((a[0] + b[0]) / 2 + n[0] * 0.3 + O[0], (a[1] + b[1]) / 2 + n[2] * 0.3 + O[1], outline) ? n.map((v) => -v) : n;
    f.quad(FASCIA, P(a, edge - DEEP), P(b, edge - DEEP), P(b, edge + 0.02), P(a, edge + 0.02), out);
  }
  // The walls: a plinth down to the ground, slats, and the posts that carry the edge of the roof
  const foot = (w, t) => Math.min(floor, ground(at(w, t, 0.3))) - 0.6;
  for (const { w, parts } of blocks.pieces) {
    for (let t = 0; t < w.len; t += 6) { const u = Math.min(w.len, t + 6), low = Math.min(foot(w, t), foot(w, u)); f.quad(FLOOR, P(at(w, t, 0.12), low), P(at(w, u, 0.12), low), P(at(w, u, 0.12), floor + 0.25), P(at(w, t, 0.12), floor + 0.25), [w.n[0], 0, w.n[1]]); }
    for (const [a, b] of parts) {
      const wide = b - a, line = (d) => [at(w, a, d), at(w, b, d)];
      bar(f, ...line(0.06), floor - 0.05, floor + 0.25, 0.12, FLOOR);
      for (let y = 0.32; y < WALL; y += 0.2) bar(f, ...line(0), floor + y, floor + y + 0.13, 0.03, SLAT);
      const bays = Math.max(1, Math.round(wide / 4.2));
      for (let i = 0; i <= bays; i++) upright(f, at(w, a + (wide * i) / bays, -0.1), w, floor, edge, 0.14, FRAME);
      const studs = bays * 3;
      for (let i = 1; i < studs; i++) if (i % 3) upright(f, at(w, a + (wide * i) / studs, -0.06), w, floor, floor + WALL, 0.07, FRAME);
    }
  }
  for (const { w, t, wide, ramp } of doors) if (ramp) {
    const q = (s, d) => at(w, t + s * (wide / 2), d), low = rampFoot(w, t, wide, ramp, ground), y = (d) => floor + (low - floor) * (d / ramp) + 0.02;
    f.quad(FLOOR, P(q(-1, -0.2), floor), P(q(1, -0.2), floor), P(q(1, ramp), y(ramp)), P(q(-1, ramp), y(ramp)), UP);
    for (const s of [-1, 1]) f.quad(FLOOR, P(q(s, 0), floor), P(q(s, ramp), y(ramp)), P(q(s, ramp), low - 0.5), P(q(s, 0), low - 0.5), [(w.b[0] - w.a[0]) / w.len * s, 0, (w.b[1] - w.a[1]) / w.len * s]);
  }
}

function drawInside(p, f, ice, sky, { walls, ring, oval, axis, halves }, blocks, crown, floor) {
  const edge = floor + EDGE, P = ([x, z], y) => [x, y, z], rod = (a, b, r = 0.05) => p.limb(a, b, r, r, STEEL, 5);
  // The ice: bands that lie beside each other, none on top of another
  let last = null;
  for (const [r, hex] of BANDS) {
    const now = oval(r);
    now.forEach((q, i) => {
      const j = (i + 1) % now.length;
      if (last) (hex === STRIP ? f : ice).quad(hex, P(last[i], floor), P(last[j], floor), P(now[j], floor), P(q, floor), UP);
      else ice.tri(hex, P(q, floor), P(now[j], floor), P(axis(60, 0), floor), UP);
    });
    last = now;
  }
  const around = walls.map(({ a }) => new THREE.Vector2(...a)), hole = last.map((q) => new THREE.Vector2(...q)), all = [...around, ...hole];
  for (const t of THREE.ShapeUtils.triangulateShape(around, [hole])) f.tri(FLOOR, ...t.map((i) => [all[i].x, floor, all[i].y]), UP);
  for (const [a, b] of blocks.cushions) bar(f, a, b, floor, floor + 1, 0.32, CUSHION, true);
  const glass = [];
  for (const [a, b] of blocks.boards) {
    bar(f, a, b, floor, floor + 0.2, 0.14, KICK); bar(f, a, b, floor + 0.2, floor + 1.15, 0.12, BOARD);
    const k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2));
    for (let i = 0; i < k; i++) { const q = mix(a, b, i / k); p.limb(P(q, floor + 1.15), P(q, floor + 2.6), 0.03, 0.03, FRAME, 5); }
    const [c, d, e, g] = [P(a, floor + 1.15), P(b, floor + 1.15), P(b, floor + 2.6), P(a, floor + 2.6)];
    glass.push(...c, ...d, ...e, ...c, ...e, ...g);
  }
  for (let s = 8; s < 115; s += 13) { // benches behind the cushions on the wide side
    const line = (d, half) => [axis(s - half, TRACK + 3.2 + d), axis(s + half, TRACK + 3.2 + d)];
    bar(f, ...line(0, 1.2), floor + 0.4, floor + 0.46, 0.36, TIMBER, true);
    for (const q of line(0, 0.95)) upright(f, q, walls[0], floor, floor + 0.4, 0.09, FRAME);
  }

  // Posts and trusses. The chords below rise a little to the ridge; round the ring Vs stand before the panes
  const foot = edge + crown.up - DEEP, top = edge + crown.up + crown.band - DEEP, high = top + crown.over;
  const truss = (a, b, c, d, n) => { // from a to b above, from c to d below
    rod(a, b, 0.07); rod(c, d, 0.06);
    for (let i = 0; i < n; i++) { rod(mix(c, d, i / n), mix(a, b, (i + 0.5) / n), 0.035); rod(mix(a, b, (i + 0.5) / n), mix(c, d, (i + 1) / n), 0.035); }
  };
  for (const { ridge, post, wall } of halves) {
    p.limb(P(post, floor - 0.1), P(post, top), 0.2, 0.2, STEEL, 12);
    p.limb(P(post, floor), P(post, floor + 0.12), 0.34, 0.34, STEEL, 12);
    truss(P(post, top - 0.1), P(ridge, high - 0.12), P(post, foot - 0.1), P(ridge, top + 0.5), 6);
    truss(P(post, foot - 0.1), P(wall, edge - DEEP - 0.1), P(post, foot - 1.3), P(wall, edge - DEEP - 0.25), 4);
    const q = mix(post, ridge, 0.45); // a lamp under each
    bar(sky, [q[0], q[1] - 0.8], [q[0], q[1] + 0.8], top - 0.3, top - 0.22, 0.16, BOARD, true);
  }
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.1));
    truss(P(a, top), P(b, top), P(a, foot), P(b, foot), n);
  });
  return glass;
}

/** Ice that has been skated on: fine white scratches, and a little cloudy. A picture of ICE_TILE m that repeats. */
const ICE_TILE = 7;
function skated() {
  const size = 512, tone = new Float32Array(size * size).fill(0.86), rnd = rng(60);
  for (let i = 0; i < 14; i++) { // clouds
    const x = rnd() * size, y = rnd() * size, wide = 50 + rnd() * 80, much = (rnd() - 0.5) * 0.07;
    for (let v = -wide | 0; v < wide; v++) for (let u = -wide | 0; u < wide; u++) { const d = Math.hypot(u, v) / wide; if (d < 1) tone[((y + v + size) | 0) % size * size + ((x + u + size) | 0) % size] += much * (1 - d * d) ** 2; }
  }
  for (let i = 0; i < 260; i++) { // strokes, long flat bows
    let x = rnd() * size, y = rnd() * size, turn = rnd() * 2 * Math.PI;
    const bend = (rnd() - 0.5) * 0.012, much = 0.03 + rnd() * 0.09;
    for (let k = 60 + rnd() * 220; k > 0; k--) { tone[((y + size) | 0) % size * size + ((x + size) | 0) % size] += much; x = (x + Math.cos(turn) + size) % size; y = (y + Math.sin(turn) + size) % size; turn += bend; }
  }
  const data = new Uint8Array(size * size * 4);
  tone.forEach((t, i) => data.fill(Math.min(255, Math.max(0, t * 255)), 4 * i, 4 * i + 4));
  const map = new THREE.DataTexture(data, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true; map.anisotropy = 8; map.needsUpdate = true;
  return map;
}

export default {
  name: 'ruddalen-hall',
  order: 9.6, // after canopies.js, which leaves it out but keeps the trees off it
  async init(ctx) {
    const { buildings } = await ctx.load('buildings');
    let outline, crown;
    for (const b of buildings) if (b.c === 'roof' && (crown = crownOf(outline = flatToXZArray(b.r[0])))) break;
    if (!crown) { console.warn('[ruddalen-hall] no roof there'); return; }
    if (!ctx.outskirtsComing) return; // no ground there
    const hall = plan(outline, crown), blocks = barriers(hall);
    const { kit, mat } = await createSites(ctx, 'ruddalen-hall');
    ctx.later('ruddalen-hall', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      const under = ctx.terrain?.beyond;
      if (!under) throw new Error('no ground beyond the map');
      const ground = ([x, z]) => ctx.terrain.drawnAt(x + O[0], z + O[1]), inside = world(hall.walls.map(({ a }) => a));
      let floor = -Infinity;
      const box = { minx: Infinity, maxx: -Infinity, minz: Infinity, maxz: -Infinity };
      for (let i = 0; i < outline.length; i += 2) { box.minx = Math.min(box.minx, outline[i]); box.maxx = Math.max(box.maxx, outline[i]); box.minz = Math.min(box.minz, outline[i + 1]); box.maxz = Math.max(box.maxz, outline[i + 1]); }
      for (let x = box.minx; x < box.maxx; x += 3) for (let z = box.minz; z < box.maxz; z += 3) if (pointInRing(x, z, inside)) floor = Math.max(floor, ctx.terrain.drawnAt(x, z) + OVER);

      const panes = { band: [], light: [] }, [shell, room, ceiling, ice] = [1, 2, 3, 4].map(() => kit.parts()), pens = [shell, room, ceiling, ice].map((parts, i) => facade(parts, 60 + i));
      drawShell(pens[0], pens[2], hall, blocks, crown, outline, floor, ground, panes);
      const glass = drawInside(room, pens[1], pens[3], pens[2], hall, blocks, crown, floor);
      for (const pen of pens) pen.done();
      const show = (name, geometry, material, more) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.name = name;
        mesh.position.set(O[0], 0, O[1]);
        mesh.receiveShadow = true;
        Object.assign(mesh.userData, more);
        return mesh;
      };
      const below = ceiling.merge();
      below.attributes.normal.array.fill(0); for (let i = 1; i < below.attributes.normal.array.length; i += 3) below.attributes.normal.array[i] = 1; // the ice throws the light back up: it is as light as what lies in the shade
      const sheet = ice.merge(), flat = sheet.attributes.position.array;
      sheet.setAttribute('uv', new THREE.Float32BufferAttribute(Float32Array.from({ length: flat.length / 3 * 2 }, (_, i) => flat[(i >> 1) * 3 + (i % 2) * 2] / ICE_TILE), 2));
      const gloss = new THREE.MeshStandardMaterial({ vertexColors: true, map: skated(), roughness: 0.25, metalness: 0, envMapIntensity: 0.9 });
      const solid = [show('ruddalen-hall', shell.merge(), mat, { farVersion: true }), show('ruddalen-inside', room.merge(), mat, { maxDist: SEEN })];
      for (const mesh of solid) mesh.castShadow = true;
      for (const mesh of [...solid, show('ruddalen-ceiling', below, mat, { maxDist: SEEN }), show('ruddalen-ice', sheet, gloss, { maxDist: SEEN })]) await add(slim(mesh));
      for (const [corners, color, opacity] of [[panes.band, '#b9c6ca', 0.4], [panes.light, '#eef1ee', 0.75], [glass, '#cfe0e2', 0.22]]) {
        const inner = [], g = new THREE.BufferGeometry();
        for (let i = 0; i < corners.length; i += 9) inner.push(...corners.slice(i, i + 3), ...corners.slice(i + 6, i + 9), ...corners.slice(i + 3, i + 6)); // the same from the other side
        g.setAttribute('position', new THREE.Float32BufferAttribute([...corners, ...inner], 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: 2 * corners.length }, (_, i) => +(i % 3 === 1)), 3)); // it is the sky that one sees in them, from both sides
        await add(slim(show('ruddalen-panes', g, new THREE.MeshLambertMaterial({ color, transparent: true, opacity, depthWrite: false }))));
      }

      // One rides on the ice, and up to it where the yard is lower.
      const ramps = hall.doors.filter(({ ramp }) => ramp).map(({ w, t, wide, ramp }) => ({ x: at(w, t)[0] + O[0], z: at(w, t)[1] + O[1], n: w.n, half: wide / 2, ramp, low: rampFoot(w, t, wide, ramp, ground) }));
      ctx.terrain.beyond = (x, z, y) => {
        const h = under(x, z, y);
        if (x < box.minx - 12 || x > box.maxx + 12 || z < box.minz - 12 || z > box.maxz + 12) return h;
        if (pointInRing(x, z, inside)) return Math.max(h, floor);
        for (const r of ramps) { const dx = x - r.x, dz = z - r.z, d = dx * r.n[0] + dz * r.n[1]; if (d > -0.5 && d < r.ramp && Math.abs(dx * r.n[1] - dz * r.n[0]) < r.half) return Math.max(h, floor + (r.low - floor) * Math.max(0, d) / r.ramp); }
        return h;
      };
      const screen = (ring) => ctx.addCollider(world(ring), 'screen');
      for (const { w, parts } of blocks.pieces) for (const [a, b] of parts) screen(strip(at(w, a), at(w, b), 0.15));
      for (const [a, b] of [...blocks.cushions, ...blocks.boards]) screen(strip(a, b, 0.16));
      for (const [x, z] of blocks.posts) screen([[x - 0.2, z - 0.2], [x + 0.2, z - 0.2], [x + 0.2, z + 0.2], [x - 0.2, z + 0.2]]);
      const roof = { under: floor + EDGE - DEEP, top: floor + EDGE + crown.up + crown.band + crown.over + 0.7 };
      ctx.addRoof((x, z) => (pointInRing(x, z, outline) ? roof : null), box);
    }, { standard: true });
  },
};
