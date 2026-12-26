// The barracks at Kviberg, 1892 to 1895 by E. Josephson: red brick under black sheet, with stepped gables, round towers under cones, pale blind arches and green windows.
// Corners and eaves are surveyed (the city's base map), the shapes of the roofs are off its aerial photo of 2025 (CC0), the walls off the photos in the city antiquarian's report (only looked at). docs/reference/kviberg.md.
// The houses stand in public/data/far-houses.json, but eastern-estates.js leaves them to this file. The walls drawn here stop the rider: their outlines there run up to 3 m beside them.
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';
import { edges, facade, rect } from './landmarks/facade.js';
import { corbels } from './landmarks/masonry.js';
import { slim } from '../yards/slim.js';

const BRICK = paint('#a06254', 'brick'), DARK = paint('#875346', 'brick'), SHEET = paint('#3f464b', 'copper'), CAP = paint('#34393c', 0), PALE = paint('#cbbfa4', 0), STONE = paint('#a8a193', 0), FOOT = paint('#8d877c', 'granite');
const GREEN = paint('#4c6353', 0), DOOR = paint('#3f5747', 'wood'), IRON = paint('#2a2d2f', 0), GLAZED = paint('#6d8a8c', 'pane'), TEAL = paint('#5f8a84', 0);

const AT = [3853, -3090], TURN = (2 * Math.PI) / 180; // where the plan begins, and how far it is turned; x to the east, z to the south from there
const LOW = 20.3; // m above the sea: the lower yard. Heights below are above the sea as well, as surveyed
/** The houses this file draws, by the middle of their outline, and a few places round each with the height of the ground there: the game's own ground is coarser. */
const YARD = [[-60, 20, 19.7], [0, 20, 20.1], [60, 20, 19.9], [-40, -20, 20.8], [40, -20, 20.8], [-40, -50, 21.5], [40, -50, 21.7]];
const HOUSES = [
  { names: [[3852.7, -3090.1], [3804.7, -3116.7], [3898.5, -3121.2]], probes: YARD, build: main },
  { names: [[3913.3, -3220.1]], probes: [[40, -110, 27.4], [40, -130, 27.8], [40, -150, 28], [60, -100, 27.3]], build: canteen },
  { names: [[3784.2, -3214.2]], probes: [[-50, -110, 27.2], [-50, -130, 27.7], [-50, -150, 27.9], [-80, -130, 26.7]], build: drillHouse },
  { names: [[3803.8, -3263.7]], probes: [[-60, -160, 27.7], [-30, -160, 28.3], [-60, -190, 27.6], [-10, -180, 28.7]], build: winterStable },
  { names: [[3845.3, -3301.3]], probes: [[-30, -190, 28.4], [0, -190, 28.8], [30, -190, 28.2]], build: ridingHouse },
];
const ARCHES = [[-19.3, -10.4], [9.1, 17.8]]; // x from and to: the two ways through between the main building and its wings

export default {
  name: 'kviberg-barracks',
  order: 13, // after eastern-estates.js has asked for its houses
  async init(ctx) {
    if (!ctx.outskirtsComing || !ctx.farHouses) return; // no ground there
    const cos = Math.cos(TURN), sin = Math.sin(TURN), world = (x, z) => [AT[0] + x * cos + z * sin, AT[1] - x * sin + z * cos];
    const outlines = new Set(); // of far-houses.json: they keep the trees out until the walls stand
    let done = false;
    ctx.addPassRule((x, z, c) => done && outlines.has(c.data));
    ctx.farHouses.then((houses) => {
      for (const [x, z] of HOUSES.flatMap((h) => h.names)) {
        const near = houses.find(({ r: [r] }) => { const xs = r.filter((_, i) => i % 2 === 0), zs = r.filter((_, i) => i % 2); return Math.abs((Math.min(...xs) + Math.max(...xs)) / 20 - x) < 0.3 && Math.abs((Math.min(...zs) + Math.max(...zs)) / 20 + z) < 0.3; });
        if (near) { near.modelled = 1; outlines.add(near); } else console.warn(`[kviberg-barracks] no house at ${x},${z}`);
      }
    }, () => {}); // eastern-estates.js says so
    const stop = (ring, h) => { // as in buildings.json
      const points = ring.map(([x, z]) => world(x, z));
      ctx.addCollider(Float64Array.from(points.flat()), 'building', { r: [points.flatMap(([x, z]) => [Math.round(x * 10), Math.round(z * -10)])], h });
    };
    const { kit, mat } = await createSites(ctx, 'kviberg-barracks', { closed: true });
    const buildAll = async (add) => {
      if (!ctx.terrain?.beyond) throw new Error('no ground beyond the map');
      for (const [i, { probes, build }] of HOUSES.entries()) {
        const p = kit.parts(), f = facade(p, 41 + i);
        p.standing = []; // [outline, height in decimetres] of all that comes up from the ground
        build(p, f);
        f.done();
        const mesh = new THREE.Mesh(p.merge(), mat);
        mesh.name = `kviberg-barracks-${build.name}`;
        mesh.position.set(AT[0], LOW + probes.reduce((s, [x, z, h]) => s + ctx.heightAt(...world(x, z)) - h, 0) / probes.length, AT[1]);
        mesh.rotation.y = TURN;
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.userData.farVersion = true;
        await add(slim(mesh));
        for (const wall of p.standing) stop(...wall);
      }
    };
    ctx.later('kviberg-barracks', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      try { await buildAll(add); } finally { done = true; } // where nothing came to stand, one rides through
    }, { standard: true });
  },
};

const Y = (h) => h - LOW;
const WINDOW = { frame: GREEN, bar: GREEN, fw: 0.08, out: 0.02, depth: 0.22, bars: [1, 2], lit: 0.35 };
/** A window under a flat arch, with a stone sill. */
const opening = (f, x, z, nx, nz, y, w, h, o) => { f.window(x, z, nx, nz, y, w, h, { ...WINDOW, arch: 0.22 * w, ...o }); f.block(x, z, nx, nz, w + 0.3, y - 0.22, y - 0.08, 0.1, STONE); };
/** A pale blind arch: plaster set back into the brick. */
const blind = (f, x, z, nx, nz, y, w, h, o) => f.window(x, z, nx, nz, y, w, h, { arch: true, glass: PALE, door: false, frame: DARK, fw: 0.09, out: 0.03, bars: [0, 0], depth: 0.12, ...o });
const on = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, ...e.n];
/** Openings in pairs along a wall, `n` of them, from `t0` to `t1`. */
function pairs(f, e, n, y, h, { t0 = 0, t1 = e.len, w = 1.05, gap = 1.75, one = false, ...o } = {}) {
  for (let i = 0; i < n; i++) { const t = t0 + ((t1 - t0) * (i + 0.5)) / n; for (const s of one ? [0] : [-0.5, 0.5]) opening(f, ...on(e, t + s * gap), y, w, h, o); }
}

/** Walls on a foot of stone, with a course between the storeys and brick teeth under the eaves. */
function walls(p, f, ring, ground, eaves, { courses = [], sides = null, teeth = true } = {}) {
  p.standing.push([ring, Math.round((eaves - ground) * 10)]);
  f.walls(ring, Y(ground) - 2.5, Y(eaves), BRICK);
  f.band(ring, Y(ground) - 2.5, Y(ground) + 0.75, 0.08, FOOT);
  for (const y of courses) f.band(ring, Y(y), Y(y) + 0.22, 0.05, DARK);
  if (!teeth) return;
  f.band(ring, Y(eaves) - 0.3, Y(eaves), 0.16, DARK);
  edges(ring).forEach((e, i) => { if ((!sides || sides.includes(i)) && e.len > 3) corbels(f, e, Y(eaves) - 0.3, DARK, { pitch: 0.75, w: 0.3, h: 0.3, d: 0.12 }); });
}

/** Roof of two slopes, its ridge along x or z; `ends`: how far the ridge stops short of the low and the high end (0 = a gable). `up(x, z)` gives its height. */
function roof(f, [x0, x1, z0, z1], along, eaves, ridge, { ends = [0, 0], over = 0.3, gable = BRICK } = {}) {
  const X = along === 'x', [u0, u1, v0, v1] = X ? [x0, x1, z0, z1] : [z0, z1, x0, x1], m = (v0 + v1) / 2, slope = (ridge - eaves) / (m - v0), P = (u, y, v) => (X ? [u, Y(y), v] : [v, Y(y), u]), low = eaves - over * slope;
  const a = u0 - (ends[0] ? over : 0), b = u1 + (ends[1] ? over : 0), r0 = u0 + ends[0], r1 = u1 - ends[1];
  for (const s of [-1, 1]) {
    const v = m + s * (m - v0 + over);
    f.quad(SHEET, P(a, low, v), P(b, low, v), P(r1, ridge, m), P(r0, ridge, m), [0, 1, 0]);
    f.quad(CAP, P(a, low - 0.12, v), P(b, low - 0.12, v), P(b, low, v), P(a, low, v), X ? [0, 0, s] : [s, 0, 0]);
    f.quad(CAP, P(a, low - 0.12, v), P(b, low - 0.12, v), P(b, low - 0.12, v - s * (over + 0.1)), P(a, low - 0.12, v - s * (over + 0.1)), [0, -1, 0]);
  }
  for (const [u, r, end, s] of [[a, r0, ends[0], -1], [b, r1, ends[1], 1]]) {
    if (end) f.tri(SHEET, P(u, low, m - (m - v0 + over)), P(u, low, m + (m - v0 + over)), P(r, ridge, m), [0, 1, 0]);
    else if (gable) f.tri(gable, P(u, eaves, v0), P(u, eaves, v1), P(u, ridge, m), X ? [s, 0, 0] : [0, 0, s]);
  }
  return (x, z) => ridge - Math.abs((X ? z : x) - m) * slope;
}

/** Four slopes to one point, with a spike. */
function tent(p, f, ring, eaves, tip, over = 0.35) {
  const g = p.grow(ring, over), c = [0, 1].map((k) => g.reduce((s, q) => s + q[k], 0) / g.length);
  g.forEach((a, i) => { const b = g[(i + 1) % g.length]; f.tri(SHEET, [a[0], Y(eaves), a[1]], [b[0], Y(eaves), b[1]], [c[0], Y(tip), c[1]], [0, 1, 0]); });
  f.band(ring, Y(eaves) - 0.15, Y(eaves), over, CAP);
  p.limb([c[0], Y(tip) - 0.4, c[1]], [c[0], Y(tip) + 1.5, c[1]], 0.07, 0.02, IRON, 5); p.ball(0.16, IRON, c[0], Y(tip) + 0.25, c[1]);
}

/** Round tower under a cone. */
function tower(p, f, x, z, r, ground, eaves, tip, storeys, { n = 16, from = 0, to = Math.PI, windows = 4 } = {}) {
  const ring = Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
  walls(p, f, ring, ground, eaves, { courses: storeys.slice(1).map(([y]) => y - 0.75), teeth: false });
  f.band(ring, Y(eaves) - 0.9, Y(eaves) - 0.7, 0.1, DARK); f.band(ring, Y(eaves) - 0.45, Y(eaves), 0.28, DARK);
  for (const e of edges(ring)) { // the windows look out between two angles, each on a flat of its own
    const a = Math.atan2(e.n[1], e.n[0]), k = ((a - from + Math.PI * 4) % (Math.PI * 2)) / (to - from) * windows;
    if (k > windows || Math.abs((k % 1) - 0.5) > (Math.PI / n / (to - from)) * windows) continue;
    for (const [y, h] of storeys) opening(f, ...on(e, e.len / 2), Y(y), Math.min(1.05, e.len - 0.35), h);
  }
  const g = p.grow(ring, 0.42), rise = tip - eaves;
  g.forEach((a, i) => { const b = g[(i + 1) % n], c = [a, b].map(([u, v]) => [x + (u - x) * 0.72, z + (v - z) * 0.72]); // the cone flares out at its foot
    f.quad(SHEET, [a[0], Y(eaves) - 0.05, a[1]], [b[0], Y(eaves) - 0.05, b[1]], [c[1][0], Y(eaves) + rise * 0.22, c[1][1]], [c[0][0], Y(eaves) + rise * 0.22, c[0][1]], [a[0] - x, r, a[1] - z]);
    f.tri(SHEET, [c[0][0], Y(eaves) + rise * 0.22, c[0][1]], [c[1][0], Y(eaves) + rise * 0.22, c[1][1]], [x, Y(tip), z], [a[0] - x, 2, a[1] - z]); });
  f.band(ring, Y(eaves) - 0.12, Y(eaves) - 0.05, 0.42, CAP);
  p.limb([x, Y(tip) - 0.4, z], [x, Y(tip) + 1.9, z], 0.08, 0.02, IRON, 5); p.ball(0.2, IRON, x, Y(tip) + 0.35, z);
}

/** Stepped gable on the wall from a to b, `t` thick, in `n` steps a side from the eaves to `top`; its corners stand up as small piers. */
function stepped(f, a, b, n, eaves, top, { t = 0.55 } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], out = [d[1], -d[0]], crown = 1.5, rise = (top - eaves) / (n + 0.5), step = (l - crown) / 2 / (n + 0.5);
  const P = (u, y, q) => [a[0] + d[0] * u + out[0] * q, Y(y), a[1] + d[1] * u + out[1] * q];
  const piece = (u0, u1, y0, y1) => {
    for (const q of [0, -t]) f.quad(BRICK, P(u0, y0, q), P(u1, y0, q), P(u1, y1, q), P(u0, y1, q), q ? [-out[0], 0, -out[1]] : [out[0], 0, out[1]]);
    for (const [u, s] of [[u0, -1], [u1, 1]]) f.quad(BRICK, P(u, y0, 0), P(u, y1, 0), P(u, y1, -t), P(u, y0, -t), [d[0] * s, 0, d[1] * s]);
    const [e, g, h] = [0.09, y1 + 0.13, 0.1], w = [u0 - e, u1 + e];
    f.quad(CAP, P(w[0], g, h), P(w[1], g, h), P(w[1], g, -t - h), P(w[0], g, -t - h), [0, 1, 0]);
    for (const q of [h, -t - h]) f.quad(CAP, P(w[0], y1, q), P(w[1], y1, q), P(w[1], g, q), P(w[0], g, q), q > 0 ? [out[0], 0, out[1]] : [-out[0], 0, -out[1]]);
    for (const [u, s] of [[w[0], -1], [w[1], 1]]) f.quad(CAP, P(u, y1, h), P(u, g, h), P(u, g, -t - h), P(u, y1, -t - h), [d[0] * s, 0, d[1] * s]);
  };
  piece(0, 0.9, eaves, eaves + rise * 0.95); piece(l - 0.9, l, eaves, eaves + rise * 0.95);
  piece(0.9, l - 0.9, eaves, eaves + rise * 0.55); // each step stands on the wider one below it
  for (let i = 1; i <= n; i++) piece(step * (i + 0.5), l - step * (i + 0.5), eaves + rise * (i - 0.45), eaves + rise * (i + 0.5));
  return { a, b, len: l, n: out };
}

/** A dormer in a roof whose height is `up`, its front in the plane (x, z), looking along (nx, nz). */
function dormer(f, up, x, z, nx, nz, w, h, { rise = 0.6 * w, bars = [1, 1] } = {}) {
  const y = up(x, z), run = (up(x - nx, z - nz) - y) || 1;
  f.dormer(x, z, nx, nz, Y(y) - 0.1, w, h, h / run, GREEN, SHEET, { rise, sill: 0.35, trim: 0.4, bars, frame: GREEN, fw: 0.06, out: 0.03, lit: 0.3 });
}
const stack = (f, x, z, foot, top, w = 1.1, d = 0.75) => { f.chimney(x, z, Y(foot), Y(top), w, d, DARK); f.band(rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), Y(top) - 0.12, Y(top) + 0.02, 0.14, CAP); };

const FRONT = [5.1, 5.9], LINK = [-7.2, -3.4], PIER = 2.1;
/** The main building between two round towers, and the two wings round the lower yard. */
function main(p, f) {
  const x0 = -10.3, x1 = 9.2, z0 = -13.7, z1 = 12.3, body = rect(x0, x1, z0, z1), [north, east, south, west] = edges(body), mid = (x0 + x1) / 2;
  walls(p, f, body, 20.4, 35.6, { courses: [25.2, 30.2], sides: [1, 3] });
  const up = roof(f, [x0, x1, z0 + 0.5, z1 - 0.5], 'z', 35.6, 43.4, { gable: null });
  stepped(f, [x0, z0], [x1, z0], 7, 35.6, 45.2); stepped(f, [x1, z1], [x0, z1], 7, 35.6, 45.2);
  for (const e of [east, west]) {
    for (const [y, h] of [[22, 2.4], [26.4, 2.7], [31.4, 2.6]]) for (const t of [2.4, 6.2, 10, 13.8, 17.6, 21.4]) { const d = e === east ? t : e.len - t; opening(f, ...on(e, d), Y(y), 1.15, h); }
    for (const z of [-9.4, -4.6, 0.2, 5]) dormer(f, up, e === east ? x1 - 1.9 : x0 + 1.9, z, ...e.n, 1.5, 1.9);
  }
  // The front to the park: the door, three tall windows over it, blind arches that climb into the gable
  const doorway = [-0.75, z1, 0, 1];
  f.window(...doorway, Y(20.6), 2.4, 3.9, { point: true, door: true, glass: DOOR, bar: DOOR, frame: STONE, fw: 0.35, out: 0.1, depth: 0.5, bars: [1, 0] });
  for (const s of [-1, 0, 1]) { opening(f, -0.75 + s * 2.3, z1, 0, 1, Y(26.2), 1.25, 3.1, { arch: true }); opening(f, -0.75 + s * 2.3, z1, 0, 1, Y(31), 1.25, 3.2, { arch: true }); }
  for (let i = -2; i <= 2; i++) blind(f, -0.75 + i * 1.45, z1, 0, 1, Y(36.2), 0.85, 3.4 - Math.abs(i) * 0.75);
  for (const s of [-1, 1]) blind(f, -0.75 + s * 0.8, z1, 0, 1, Y(41), 0.6, 1.7);
  for (const c of [-9, 7.6]) tower(p, f, c, 12.15, 4.12, 20.2, 41.6, 51.4, [[21.8, 2.4], [26.4, 2.7], [31.4, 2.6], [37.2, 2.2]], { n: 14, from: c < 0 ? 0.35 : -0.35, to: c < 0 ? Math.PI + 0.35 : Math.PI - 0.35, windows: 4 });
  // The back: a stair in half an octagon, windows with pale heads on either side
  const bay = [[2.8, z0 + 0.2], [2.8, -14.5], [0.7, -16.6], [-2.1, -16.6], [-4.1, -14.5], [-4.1, z0 + 0.2]];
  walls(p, f, bay, 21, 36.7, { courses: [25.6, 30.6], teeth: false }); f.band(bay, Y(36.2), Y(36.7), 0.15, DARK); tent(p, f, bay, 36.7, 39.8);
  const sides = edges(bay).filter((e) => e.n[1] < -0.5);
  for (const e of sides) { const front = e.n[1] < -0.99; if (front) f.window(...on(e, e.len / 2), Y(21.2), 1.5, 2.9, { ...WINDOW, arch: true, door: true, glass: DOOR, bar: DOOR, bars: [1, 0] }); else opening(f, ...on(e, e.len / 2), Y(22), 0.8, 2.4); for (const y of [26.6, 31.6]) opening(f, ...on(e, e.len / 2), Y(y), front ? 1.1 : 0.8, y > 30 ? 3.8 : 3.2, { arch: true }); }
  for (const s of [-1, 1]) for (const d of [5, 6.7, 8.4]) { const x = mid + s * d; if (d < 8) opening(f, x, z0, 0, -1, Y(22), 1, 2.4); opening(f, x, z0, 0, -1, Y(26.4), 1, 2.4); opening(f, x, z0, 0, -1, Y(31.4), 1.05, 2.4); blind(f, x, z0, 0, -1, Y(34), 1.05, 0.7); }
  for (const s of [-1, 1]) f.window(mid + s * 5.2, z0, 0, -1, Y(36.6), 1, 1, { arch: true, glass: PALE, door: false, frame: DARK, fw: 0.1, out: 0.03, bars: [0, 0], depth: 0.12 });
  for (let i = -2; i <= 2; i++) opening(f, mid + i * 1.15, z0, 0, -1, Y(40.3), 0.65, 1.7 - Math.abs(i) * 0.3, { arch: true, bars: [0, 1] });
  for (const [x, z] of [[-3, -8], [2.5, -3], [-4, 3], [3, 7]]) stack(f, x, z, up(x, z) - 0.6, 44.6);
  p.limb([mid, Y(44.8), 11.7], [mid, Y(50), 11.7], 0.06, 0.04, PALE, 5);

  for (const s of [-1, 1]) wing(p, f, s);
  for (const [a, b] of ARCHES) archway(p, f, a, b);
}

/** Between the main building and a wing: a wall with a pointed gate to the park, and behind it a house of three low storeys over a wide arch. */
function archway(p, f, x0, x1) {
  const m = (x0 + x1) / 2, half = (x1 - x0) / 2, foot = Y(20.4) - 2.5;
  for (const [pier, along] of [[PIER, FRONT], [1.4, LINK]]) p.standing.push([rect(x0, x0 + pier, ...along), 80], [rect(x1 - pier, x1, ...along), 80]);
  /** Both faces of a wall with an opening whose upper edge is `edge(u)`, and the inside of that opening. */
  const gate = (z0, z1, top, w, edge, n = 10) => {
    for (const [z, s] of [[z0, -1], [z1, 1]]) {
      for (const [a, b] of [[x0, m - w], [m + w, x1]]) f.quad(BRICK, [a, foot, z], [b, foot, z], [b, top, z], [a, top, z], [0, 0, s]);
      for (let i = 0; i < n; i++) { const u = [i, i + 1].map((k) => -w + (2 * w * k) / n); f.quad(BRICK, [m + u[0], edge(u[0]), z], [m + u[1], edge(u[1]), z], [m + u[1], top, z], [m + u[0], top, z], [0, 0, s]); }
    }
    for (const s of [-1, 1]) f.quad(BRICK, [m + s * w, foot, z0], [m + s * w, foot, z1], [m + s * w, edge(w), z1], [m + s * w, edge(w), z0], [-s, 0, 0]);
    for (let i = 0; i < n; i++) { const u = [i, i + 1].map((k) => -w + (2 * w * k) / n); f.quad(DARK, [m + u[0], edge(u[0]), z0], [m + u[1], edge(u[1]), z0], [m + u[1], edge(u[1]), z1], [m + u[0], edge(u[0]), z1], [-(u[0] + u[1]) * 0.1, -1, 0]); }
  };
  const w = half - PIER, r = 2 * w, spring = Y(23.2);
  gate(...FRONT, Y(28.2), w, (u) => spring + Math.sqrt(Math.max(0, r * r - (Math.abs(u) + w) ** 2)));
  f.quad(CAP, [x0, Y(28.34), FRONT[0] - 0.1], [x1, Y(28.34), FRONT[0] - 0.1], [x1, Y(28.34), FRONT[1] + 0.1], [x0, Y(28.34), FRONT[1] + 0.1], [0, 1, 0]);
  for (const [z, s] of [[FRONT[0], -1], [FRONT[1], 1]]) { f.block(m, z, 0, s, 2 * half, Y(28.05), Y(28.34), 0.1, CAP); f.block(m, z, 0, s, 2 * half, Y(27.4), Y(27.6), 0.06, DARK); }
  const wide = half - 1.4;
  gate(...LINK, Y(31.8), wide, (u) => Y(22.4) + 1.7 * Math.sqrt(1 - (u / wide) ** 2 * 0.999));
  for (const e of [{ a: [x0, LINK[0]], b: [x1, LINK[0]], n: [0, -1], len: 2 * half }, { a: [x0, LINK[1]], b: [x1, LINK[1]], n: [0, 1], len: 2 * half }]) {
    f.row(e, 6, Y(25.4), 0.75, 1.7, { ...WINDOW, arch: true, bars: [0, 1] }); f.row(e, 4, Y(29), 0.6, 1.1, { ...WINDOW, bars: [0, 1], frame: PALE });
    f.block(m, e.a[1], 0, e.n[1], 2 * half, Y(28.2), Y(28.4), 0.06, DARK);
  }
  roof(f, [x0, x1, ...LINK], 'x', 31.8, 33.2, { gable: null });
}

/** One wing, `s` = 1 in the east, -1 in the west, where it stands mirrored. */
function wing(p, f, s) {
  const X = (a, b) => (s > 0 ? [a, b] : [-b - 1.2, -a - 1.2]), R = (a, b, c, d) => rect(...X(a, b), c, d), side = s > 0 ? [1, 3] : [3, 1]; // which edge of a rect() looks out of the yard, and which into it
  const rows = [[22, 2.5], [26.6, 2.6]], both = (e, n, o) => { for (const [y, h] of rows) pairs(f, e, n, Y(y), h, o); };
  // The house beside the arch, with a stepped gable to the park and one to the yard
  const end = R(17.8, 26.8, -12, 7.7), [n1, , s1] = edges(end), endX = X(17.8, 26.8), c = (endX[0] + endX[1]) / 2;
  walls(p, f, end, 20.5, 33.7, { courses: [25.6], sides: side });
  roof(f, [...endX, -11.5, 7.2], 'z', 33.7, 38.6, { gable: null });
  for (const [e, z] of [[n1, -12], [s1, 7.7]]) {
    const k = e.n[1];
    stepped(f, ...(k < 0 ? [[endX[0], z], [endX[1], z]] : [[endX[1], z], [endX[0], z]]), 5, 33.7, 40.4);
    for (const [y, h] of rows) for (const d of [-2.4, 2.4]) opening(f, c + d, z, 0, k, Y(y), 1.3, h);
    for (const d of [-2.2, 0, 2.2]) { opening(f, c + d, z, 0, k, Y(30.7), 1.1, 2.1); blind(f, c + d, z, 0, k, Y(33.1), 1.1, 0.75); }
    opening(f, c, z, 0, k, Y(35.4), 0.95, 1.7, { arch: true }); for (const d of [-1.7, 1.7]) blind(f, c + d, z, 0, k, Y(35.4), 0.7, 1.3); blind(f, c, z, 0, k, Y(37.9), 0.6, 1.3);
  }
  if (s < 0) { // a stair with a smaller one beside it
    const stairs = R(26.8, 31, -11.7, -7.6), sx = X(26.8, 31), sc = (sx[0] + sx[1]) / 2;
    walls(p, f, stairs, 20.8, 32.6, { teeth: false }); roof(f, [...sx, -11.2, -7.6], 'z', 32.6, 34.6, { gable: null }); stepped(f, [sx[0], -11.7], [sx[1], -11.7], 3, 32.6, 36);
    f.window(sc, -11.7, 0, -1, Y(20.9), 1.4, 2.7, { ...WINDOW, arch: true, door: true, glass: DOOR, bar: DOOR, bars: [1, 0] }); for (const y of [25.2, 29.2]) opening(f, sc, -11.7, 0, -1, Y(y), 1, 2.3);
  }
  // The long front to the park: five pairs of windows, pale fields between the storeys, five small dormers; larger ones to the yard
  const long = R(26.8, 60, -8.1, 7.3), lx = X(26.8, 60), [n2, , s2] = edges(long), away = s > 0 ? [0, 9] : [9, 0];
  walls(p, f, long, 20.3, 31.5, { courses: [25.7], sides: [0, 2] });
  const up = roof(f, [...lx, -8.1, 7.3], 'x', 31.5, 36, { ends: away, gable: null });
  const along = (e, a, b) => { const t = X(a, b).map((x) => Math.abs(x - e.a[0])); return { t0: Math.min(...t), t1: Math.max(...t) }; }; // edges() may run either way
  both(s2, 6, along(s2, 27.2, 58.8)); both(n2, 5, along(n2, 31.4, 54));
  for (let i = 0; i < 6; i++) blind(f, X(27.2 + 5.267 * (i + 0.5), 0)[s > 0 ? 0 : 1], 7.3, 0, 1, Y(29.75), 1, 0.62, { arch: 0.3 });
  for (let i = 0; i < 5; i++) dormer(f, up, X(31 + i * 6.3, 0)[s > 0 ? 0 : 1], 5, 0, 1, 1, 1.2, { rise: 0.7, bars: [1, 0] });
  for (let i = 0; i < 4; i++) dormer(f, up, X(34 + i * 5.4, 0)[s > 0 ? 0 : 1], -6, 0, -1, 1.9, 1.2, { rise: 0.35, bars: [2, 0] });
  for (const x of [33, 45.5, 55]) stack(f, X(x, 0)[s > 0 ? 0 : 1], -0.4, 35, 38.2);
  tower(p, f, s > 0 ? 64.35 : -65.65, 6.4, 5.55, 19.9, 36.1, 46, [[21.8, 2.5], [26.4, 2.7], [32, 2.3]], { n: 20, from: s > 0 ? -0.75 : 0.2, to: s > 0 ? Math.PI - 0.2 : Math.PI + 0.75, windows: 6 });
  // The leg to the north: a corner under a tent, a cross house, the long part, a cross house at its end
  const link = R(54.3, 67.3, -18.1, 3), kx = X(54.3, 67.3), out = edges(link)[side[0]];
  walls(p, f, link, 20.2, 31.5, { courses: [25.7], sides: side }); roof(f, [...kx, -18.1, 3], 'z', 31.5, 35.4, { gable: null }); both(out, 1, along2(out, -9, -3, { gap: 2 })); both(edges(link)[side[1]], 1, along2(edges(link)[side[1]], -17.6, -8.6, { gap: 2.4 }));
  const tentAt = R(57.4, 68.7, -18.2, -10.3), te = edges(tentAt);
  walls(p, f, tentAt, 20.2, 35.9, { courses: [25.7, 30.4], sides: [side[0], 2] }); tent(p, f, tentAt, 35.9, 43.6);
  for (const [y, h] of [...rows, [31.2, 2.2]]) for (const d of [-2.3, 0, 2.3]) opening(f, ...on(te[side[0]], te[side[0]].len / 2 + d), Y(y), 1, h);
  for (const d of [-3, 0, 3]) opening(f, ...on(te[2], te[2].len / 2 + d), Y(33), 0.9, 1.6);
  cross(p, f, X(54.3, 74.2), -27, -18.1, side, rows);
  const leg = R(58.3, 73.9, -58.8, -27), gx = X(58.3, 73.9), le = edges(leg);
  walls(p, f, leg, 20.9, 31.5, { courses: [25.9], sides: side });
  for (const [z0, z1, y] of [[-58.7, -54.8, 22.4], [-30.8, -27, 21]]) { // a low porch beside each cross house, and the ground there
    const [a, b] = X(54.9, 58.3), door = s > 0 ? a : b;
    walls(p, f, rect(a, b, z0, z1), y, y + 3.9, { teeth: false }); f.quad(SHEET, [a, Y(s > 0 ? y + 3.95 : y + 4.8), z0], [b, Y(s > 0 ? y + 4.8 : y + 3.95), z0], [b, Y(s > 0 ? y + 4.8 : y + 3.95), z1], [a, Y(s > 0 ? y + 3.95 : y + 4.8), z1], [0, 1, 0]);
    for (const [z, k] of [[z0, -1], [z1, 1]]) f.tri(BRICK, [a, Y(y + 3.9), z], [b, Y(y + 3.9), z], [s > 0 ? b : a, Y(y + 4.8), z], [0, 0, k]);
    f.window(door, (z0 + z1) / 2, -s, 0, Y(y + 0.3), 1.2, 2.5, { ...WINDOW, arch: 0.3, door: true, glass: DOOR, bar: DOOR, bars: [1, 0] });
  }
  const ridge = roof(f, [...gx, -58.8, -27], 'z', 31.5, 37, { gable: null });
  for (const i of side) {
    const [low, first] = rows, step = (le[i].len - 1.2) / 6, porches = i === side[1] ? 1 : 0; // no lower windows behind these
    pairs(f, le[i], 6 - 2 * porches, Y(low[0]), low[1], { t0: 0.6 + porches * step, t1: le[i].len - 0.6 - porches * step }); pairs(f, le[i], 6, Y(first[0]), first[1], { t0: 0.6, t1: le[i].len - 0.6 });
    for (const z of [-54.6, -48.2, -41.8, -35.4]) dormer(f, ridge, le[i].n[0] > 0 ? gx[1] - 1.7 : gx[0] + 1.7, z, ...le[i].n, 1.6, 1.8);
  }
  for (const z of [-52, -40, -30]) stack(f, (gx[0] + gx[1]) / 2 + 0.6, z, 36, 38.8);
  const high = [[23.8, 1.6], rows[1]]; // the ground rises to 23.5 there
  cross(p, f, X(54.5, 74.3), -67.8, -58.8, side, high);
  const bayC = s > 0 ? 62.8 : -63.8, bay = [[bayC + 2.4, -67.6], [bayC + 1.7, -69.2], [bayC, -69.9], [bayC - 1.7, -69.2], [bayC - 2.4, -67.6]];
  walls(p, f, bay, 21.5, 35.3, { courses: [25.9, 30.4], teeth: false }); f.band(bay, Y(34.9), Y(35.3), 0.12, DARK); tent(p, f, bay, 35.3, 38.6);
  for (const e of edges(bay)) if (e.n[1] < -0.8) for (const [y, h] of [[24, 1.5], [27.4, 2.2], [31.6, 2.2]]) opening(f, ...on(e, e.len / 2), Y(y), 0.75, h);
  const back = edges(R(54.5, 74.3, -67.8, -58.8))[0];
  for (const [y, h] of high) for (const t of [2.2, 5, 14.6, 17.4]) opening(f, ...on(back, t), Y(y), 1.05, h);
}
/** The part of an upright wall between two z. */
const along2 = (e, a, b, o) => { const t = [a, b].map((z) => Math.abs(z - e.a[1])); return { t0: Math.min(...t), t1: Math.max(...t), ...o }; };

/** A house across the leg of a wing, with a stepped gable at both ends. */
function cross(p, f, [x0, x1], z0, z1, sides, rows) {
  const ring = rect(x0, x1, z0, z1), e = edges(ring);
  walls(p, f, ring, 20.9, 33.8, { courses: [25.9], sides: [0, 2] });
  roof(f, [x0 + 0.5, x1 - 0.5, z0, z1], 'x', 33.8, 39.2, { gable: null });
  stepped(f, [x1, z0], [x1, z1], 5, 33.8, 41); stepped(f, [x0, z1], [x0, z0], 5, 33.8, 41);
  for (const i of sides) {
    const mid = e[i].len / 2;
    for (const [y, h] of rows) for (const d of [-1.7, 1.7]) opening(f, ...on(e[i], mid + d), Y(y), 1.15, h);
    for (const d of [-2, 0, 2]) { opening(f, ...on(e[i], mid + d), Y(31), 1, 2); blind(f, ...on(e[i], mid + d), Y(33.3), 1, 0.7); }
    opening(f, ...on(e[i], mid), Y(35.6), 0.9, 1.7, { arch: true }); for (const d of [-1.6, 1.6]) blind(f, ...on(e[i], mid + d), Y(35.6), 0.65, 1.3);
  }
  for (const t of [0.3, 0.7]) stack(f, x0 + (x1 - x0) * t, (z0 + z1) / 2 + 0.7, 38, 40.8);
}

/** The canteen: two houses with stepped gables, a low hall with round-arched windows between them. */
function canteen(p, f) {
  const block = (x0, x1, z0, z1, eaves, ridge, top, n) => {
    const ring = rect(x0, x1, z0, z1), e = edges(ring);
    walls(p, f, ring, 27.4, eaves, { courses: [32.4], sides: [0, 2] });
    const up = roof(f, [x0 + 0.5, x1 - 0.5, z0, z1], 'x', eaves, ridge, { gable: null });
    stepped(f, [x1, z0], [x1, z1], n, eaves, top); stepped(f, [x0, z1], [x0, z0], n, eaves, top);
    for (const i of [1, 3]) {
      const mid = e[i].len / 2, step = e[i].len / 4.4;
      for (const d of [-1.5, -0.5, 0.5, 1.5]) for (const [y, h] of [[28.8, 2.4], [33.3, 2.5]]) opening(f, ...on(e[i], mid + d * step), Y(y), 1.25, h);
      for (const d of [-1, 0, 1]) { opening(f, ...on(e[i], mid + d * 1.9), Y(eaves + 0.9), 1.05, 2.3 - Math.abs(d) * 0.4, { arch: true, frame: PALE }); blind(f, ...on(e[i], mid + d * 1.9), Y(eaves + 0.2), 1, 0.5, { arch: false }); }
    }
    for (const i of [0, 2]) for (const [y, h] of [[28.8, 2.4], [33.3, 2.5]]) pairs(f, e[i], 4, Y(y), h, { t0: 0.6, t1: e[i].len - 0.6 });
    for (const t of [0.25, 0.75]) stack(f, x0 + (x1 - x0) * t, (z0 + z1) / 2 + 0.8, ridge - 1, ridge + 2);
    return up;
  };
  block(50.1, 73.8, -157.8, -142.2, 37.6, 43.4, 45.4, 7);
  block(50.6, 74.6, -110.4, -98.9, 37.8, 42.4, 44.4, 6);
  const hall = rect(58.5, 74.4, -142.2, -110.4), e = edges(hall);
  walls(p, f, hall, 27.6, 33.2, { sides: [1, 3] }); roof(f, [58.5, 74.4, -142.2, -110.4], 'z', 33.2, 37, { gable: null });
  for (const i of [1, 3]) f.row(e[i], 9, Y(28.9), 1.6, 2.9, { ...WINDOW, arch: true, bars: [1, 1], margin: 3.6, skip: (k) => i === 1 && k > 2 && k < 7 });
  for (const z of [-134, -126.5, -118]) stack(f, 66.8, z, 36, 38.8);
  for (const [z0, z1] of [[-142.2, -138], [-114.6, -110.4]]) { // a porch in each corner of the yard
    const m = (z0 + z1) / 2;
    walls(p, f, rect(54.3, 58.5, z0, z1), 27.6, 33, { teeth: false }); roof(f, [54.8, 58.5, z0, z1], 'x', 33, 34.4, { gable: null }); stepped(f, [54.3, z1], [54.3, z0], 3, 33, 35.8);
    f.window(54.3, m, -1, 0, Y(27.9), 1.5, 2.9, { ...WINDOW, arch: true, door: true, glass: DOOR, bar: DOOR, bars: [1, 0] });
  }
  walls(p, f, rect(73.8, 79.2, -157.6, -143.6), 27, 31.6, { teeth: false }); lean(f, 73.8, 79.4, -157.8, -143.4, 34, 31.6);
  walls(p, f, rect(74.4, 79.2, -138.6, -124.9), 26.4, 33, { teeth: false }); roof(f, [66.4, 79.2, -138.6, -124.9], 'x', 33, 36.4, { gable: null, ends: [0, 5] });
  for (const e of [edges(rect(73.8, 79.2, -157.6, -143.6))[1], edges(rect(74.4, 79.2, -138.6, -124.9))[1]]) f.row(e, 4, Y(28.6), 1, 1.9, WINDOW);
}
/** A lean-to roof that falls to the east. */
function lean(f, x0, x1, z0, z1, high, low) {
  const [a, b, c, d] = [[x0, Y(high), z0], [x0, Y(high), z1], [x1, Y(low), z1], [x1, Y(low), z0]];
  f.quad(SHEET, a, b, c, d, [0, 1, 0]); f.quad(CAP, c, d, [x1, Y(low) - 0.15, z0], [x1, Y(low) - 0.15, z1], [1, 0, 0]);
  for (const [z, s] of [[z0 + 0.2, -1], [z1 - 0.2, 1]]) f.tri(BRICK, [x0, Y(low), z], [x1 - 0.2, Y(low), z], [x0, Y(high), z], [0, 0, s]);
}

/** Plain gable to the park with three windows, a round one above and pale arches; a glazed lantern along the ridge. */
function drillHouse(p, f) {
  const [x0, x1, z0, z1] = [-75.1, -54.5, -152.2, -101], ring = rect(x0, x1, z0, z1), e = edges(ring), m = (x0 + x1) / 2;
  walls(p, f, ring, 26.4, 35.4, { sides: [1, 3] });
  const up = roof(f, [x0, x1, z0, z1], 'z', 35.4, 41.8, {});
  for (const [z, k] of [[z0, -1], [z1, 1]]) {
    for (const d of [-1.9, 0, 1.9]) opening(f, m + d, z, 0, k, Y(31.6), 1.2, 2.8 + (d ? 0 : 0.6), { arch: true });
    for (const d of [-7.4, -5, 5, 7.4]) blind(f, m + d, z, 0, k, Y(31.6), 1.2, 2.6);
    f.window(m, z, 0, k, Y(37), 1.5, 1.5, { ...WINDOW, arch: 0.75, bars: [1, 1] }); for (const d of [-3.4, 3.4]) blind(f, m + d, z, 0, k, Y(36.2), 0.9, 1.6);
    for (const s of [-1, 1]) { // the verge
      const a = [m + s * (x1 - m + 0.4), Y(35.4) - 0.25], q = [m, Y(41.8)]; f.quad(DARK, [a[0], a[1] - 0.35, z + k * 0.12], [a[0], a[1], z + k * 0.12], [q[0], q[1], z + k * 0.12], [q[0], q[1] - 0.45, z + k * 0.12], [0, 0, k]);
      f.quad(SHEET, [a[0], a[1], z], [q[0], q[1], z], [q[0], q[1], z + k * 0.16], [a[0], a[1], z + k * 0.16], [0, 1, 0]);
    }
  }
  f.window(m, z1, 0, 1, Y(27.4), 2.6, 3.2, { ...WINDOW, arch: 0.5, door: true, glass: DOOR, bar: DOOR, bars: [1, 0] });
  for (const i of [1, 3]) f.row(e[i], 11, Y(31), 1.3, 2.7, { ...WINDOW, arch: true, margin: 1 });
  dormer(f, up, x1 - 1, -126, 1, 0, 3, 2.4, { rise: 1.8, bars: [2, 1] });
  const l = [-148, -106.5]; // the lantern: glass between teal ribs
  for (const s of [-1, 1]) {
    f.quad(TEAL, [m + s * 1.6, Y(40.6), l[0]], [m + s * 1.6, Y(40.6), l[1]], [m + s * 1.6, Y(42), l[1]], [m + s * 1.6, Y(42), l[0]], [s, 0, 0]);
    f.quad(GLAZED, [m + s * 1.6, Y(42), l[0]], [m + s * 1.6, Y(42), l[1]], [m, Y(42.9), l[1]], [m, Y(42.9), l[0]], [s, 2, 0]);
    for (let z = l[0]; z <= l[1] + 0.01; z += 1.383) p.limb([m + s * 1.66, Y(42), z], [m, Y(42.96), z], 0.05, 0.05, TEAL, 4);
  }
  for (const [z, k] of [[l[0], -1], [l[1], 1]]) { f.quad(TEAL, [m - 1.6, Y(40.2), z], [m + 1.6, Y(40.2), z], [m + 1.6, Y(42), z], [m - 1.6, Y(42), z], [0, 0, k]); f.tri(TEAL, [m - 1.6, Y(42), z], [m + 1.6, Y(42), z], [m, Y(42.9), z], [0, 0, k]); }
}

/** A long low house with a small stepped gable to the south and vents along its ridge. */
function stable(p, f, [x0, x1, z0, z1], ground, eaves, ridge, gable, { n, vents, dormers = 0 }) {
  const ring = rect(x0, x1, z0, z1), e = edges(ring), [gx, gw, gz, top] = gable, m = (z0 + z1) / 2;
  walls(p, f, ring, ground, eaves, { sides: [0, 2] });
  const up = roof(f, [x0, x1, z0, z1], 'x', eaves, ridge, {}), head = rect(gx - gw / 2, gx + gw / 2, z1 - 1, gz);
  walls(p, f, head, ground, eaves + 0.6, { teeth: false });
  roof(f, [gx - gw / 2, gx + gw / 2, m, gz - 0.5], 'z', eaves + 0.6, Math.min(ridge - 0.1, eaves + 0.6 + gw * 0.55), { gable: null });
  stepped(f, [gx + gw / 2, gz], [gx - gw / 2, gz], 4, eaves + 0.6, top);
  f.window(gx, gz, 0, 1, Y(ground + 0.4), 2, 3, { ...WINDOW, arch: 0.4, door: true, glass: DOOR, bar: DOOR, bars: [1, 0] }); opening(f, gx, gz, 0, 1, Y(eaves - 0.9), 1.1, 1.9, { arch: true }); for (const d of [-1.5, 1.5]) blind(f, gx + d, gz, 0, 1, Y(eaves - 0.7), 0.75, 1.4);
  for (const i of [0, 2]) f.row(e[i], n, Y(ground + 1.7), 1.25, 2, { ...WINDOW, arch: 0.3, margin: 0.8, skip: (k) => i === 2 && Math.abs(e[2].a[0] + ((e[2].b[0] - e[2].a[0]) * (0.8 + ((e[2].len - 1.6) * (k + 0.5)) / n)) / e[2].len - gx) < gw / 2 + 0.9 });
  for (const i of [0, 2]) f.row(e[i], n, Y(ground + 4), 1.25, 0.6, { arch: 0.3, glass: PALE, door: false, frame: DARK, fw: 0.08, out: 0.03, bars: [0, 0], depth: 0.1, margin: 0.8, skip: (k) => i === 2 && Math.abs(e[2].a[0] + ((e[2].b[0] - e[2].a[0]) * (0.8 + ((e[2].len - 1.6) * (k + 0.5)) / n)) / e[2].len - gx) < gw / 2 + 0.9 });
  for (const i of [1, 3]) { for (const d of [-5, 0, 5]) opening(f, ...on(e[i], e[i].len / 2 + d), Y(ground + 1.7), 1.25, 2.2); opening(f, ...on(e[i], e[i].len / 2), Y(eaves + 0.8), 1.1, 1.9, { arch: true }); for (const d of [-2.4, 2.4]) blind(f, ...on(e[i], e[i].len / 2 + d), Y(eaves + 0.6), 0.9, 1.5); }
  for (const x of vents) { p.block(x - 0.7, x + 0.7, Y(ridge) - 1.6, Y(ridge) + 0.9, m - 1.8, m - 0.7, CAP); p.block(x - 0.85, x + 0.85, Y(ridge) + 0.9, Y(ridge) + 1.02, m - 1.95, m - 0.55, SHEET); }
  for (let i = 0; i < dormers; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / dormers; if (Math.abs(x - gx) > gw / 2 + 0.8) dormer(f, up, x, z1 - 4.4, 0, 1, 1.1, 0.9, { rise: 0.4, bars: [1, 0] }); dormer(f, up, x, z0 + 3.2, 0, -1, 1.6, 1.1, { rise: 0.4, bars: [1, 0] }); }
  return up;
}
function winterStable(p, f) { stable(p, f, [-69.2, -16.8, -185.4, -164.5], 27.6, 33.3, 38.4, [-37.6, 4.6, -164.3, 37.2], { n: 13, vents: [-55, -38, -24], dormers: 8 }); }
function ridingHouse(p, f) {
  stable(p, f, [-41.8, 40.6, -221.6, -200.2], 28, 35.8, 41.4, [-0.6, 11.8, -197, 42.6], { n: 17, vents: [-33, -19, 1, 15, 30] });
  const back = rect(-6.5, 5.3, -224.8, -221), [north] = edges(back); // the porch behind
  walls(p, f, back, 27.4, 35.8, { teeth: false }); roof(f, [-6.5, 5.3, -224.8, -214], 'z', 35.8, 39, { ends: [4, 0], gable: null });
  f.window(...on(north, north.len / 2), Y(27.5), 3, 4.2, { ...WINDOW, arch: 0.5, door: true, glass: DOOR, bar: DOOR, bars: [1, 0] });
  const dock = [-3.6, 2.4, -226.6, -224.8]; // a platform before it: the game's ground is lower there than the surveyed one
  p.block(dock[0], dock[1], Y(24.5), Y(27.45), dock[2], dock[3], STONE); p.standing.push([rect(...dock), 20]);
}
