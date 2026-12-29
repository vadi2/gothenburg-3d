// Gunnebo slott, 1784 to 1796 by C. W. Carlberg, and its orangery, built anew after his drawings: painted boards under green copper. The front to the north has a loggia with Ionic columns, the garden front a red basement with arches
// under a terrace, two flights of steps, three tall arched windows, a relief and a pediment.
// Outlines from OpenStreetMap; heights, windows and colours read off photos on Wikimedia Commons (only looked at): docs/reference/gunnebo.md.
// The two houses are in public/data/far-houses.json, but eastern-estates.js leaves them to this file.
import * as THREE from 'three';
import { pointInRing } from '../core/geo.js';
import { createSites, paint } from '../core/landmark-kit.js';
import { farParks } from '../yards/far-parks.js';
import { at, edges, facade, rect } from './landmarks/facade.js';
import { slim } from '../yards/slim.js';

const BOARDS = paint('#c8b186', 'lap'), TRIM = paint('#d2bf96', 0), RED = paint('#b0573f', 'ochre'), COPPER = paint('#7f9f8e', 'copper'), TIN = paint('#4b5052', 'copper');
const WHITE = paint('#e8e6de', 0), FRAME = paint('#8d9496', 0), DOOR = paint('#8b9294', 'wood'), STONE = paint('#a29c90', 0), RUBBLE = paint('#87827a', 'rubble'), INSIDE = paint('#6b4a34', 'wood');

// Each with the middle of its outline on the map, where its plan begins, how far that is turned (degrees), the spots whose ground is height 0, and how far above it (the gravel before the orangery lies 0.2 m high). In the plans x runs along the north front to the east, z to the garden.
const HOUSES = [
  { name: [5447.15, 5482.9], from: [5447.2, 5482.9], turn: 13.7, level: [[0, -14], [-6, -13], [6, -13]], build: manor, pond: [5474.3, 5602.3] },
  { name: [5502.5, 5570.55], from: [5502.5, 5571], turn: 13, level: [[-12, -10], [-12, -4]], lift: 0.35, build: orangery },
];

export default {
  name: 'gunnebo',
  order: 13, // after eastern-estates.js has asked for its houses
  async init(ctx) {
    if (!ctx.outskirtsComing || !ctx.farHouses) return; // no ground there
    const outlines = new Set(); // of far-houses.json: they keep the trees out until the walls stand
    let done = false;
    ctx.addPassRule((x, z, c) => done && outlines.has(c.data));
    ctx.farHouses.then((houses) => {
      for (const { name: [x, z] } of HOUSES) {
        const near = houses.find(({ r: [r] }) => {
          const middle = (k) => { const v = r.filter((_, i) => i % 2 === k); return (Math.min(...v) + Math.max(...v)) / 20; };
          return Math.abs(middle(0) - x) < 0.5 && Math.abs(middle(1) + z) < 0.5;
        });
        if (near) { near.modelled = 1; outlines.add(near); } else console.warn(`[gunnebo] no house at ${x},${z}`);
      }
    }, () => {}); // eastern-estates.js says so
    const { kit, mat } = await createSites(ctx, 'gunnebo', { closed: true });
    const buildAll = async (add) => {
      if (!ctx.terrain?.beyond) throw new Error('no ground beyond the map');
      const { waters } = await farParks(ctx), drawn = ctx.terrain.surfaceAt ?? ctx.heightAt; // the ground as it is drawn: in the wide grid out here heightAt is up to 0.6 m off
      for (const { from, turn, level, lift = 0, build, pond } of HOUSES) {
        const angle = (turn * Math.PI) / 180, cos = Math.cos(angle), sin = Math.sin(angle), world = ([x, z]) => [from[0] + x * cos + z * sin, from[1] - x * sin + z * cos];
        const ground = level.reduce((s, q) => s + drawn(...world(q)), 0) / level.length + lift;
        const shore = pond && waters.find((w) => pointInRing(...pond, w.rings[0]))?.rings[0]; // [x, z, ...] in m
        const plan = shore && Array.from({ length: shore.length / 2 }, (_, i) => { const x = shore[2 * i] - from[0], z = shore[2 * i + 1] - from[1]; return [x * cos - z * sin, x * sin + z * cos]; });
        const p = kit.parts(), f = facade(p, 7);
        const standing = build(p, f, (q) => drawn(...world(q)) - ground, plan && ((p, f) => rim(p, f, (q) => drawn(...world(q)) - ground, plan))); // [outline, height in m] of all that comes up from the ground
        f.done();
        const mesh = new THREE.Mesh(p.merge(), mat);
        mesh.name = `gunnebo-${build.name}`;
        mesh.position.set(from[0], ground, from[1]);
        mesh.rotation.y = angle;
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.userData.farVersion = true;
        await add(slim(mesh));
        for (const [ring, h] of standing) {
          const points = ring.map(world);
          ctx.addCollider(Float64Array.from(points.flat()), 'building', { r: [points.flatMap(([x, z]) => [Math.round(x * 10), Math.round(z * -10)])], h: Math.round(h * 10) });
        }
      }
    };
    ctx.later('gunnebo', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      try { await buildAll(add); } finally { done = true; } // where nothing came to stand, one rides through
    }, { standard: true });
  },
};

const on = (e, t, d = 0) => [...at(e, t, d), ...e.n];
/** Small blocks under a cornice, all round. */
const teeth = (f, ring, y, step = 0.45) => { for (const e of edges(ring)) for (let i = 1, n = Math.round(e.len / step); i < n; i++) f.block(...on(e, (e.len * i) / n), 0.17, y - 0.16, y, 0.2, TRIM); };
/** Ionic column on a round foot: `x`, `z` its middle, from `y0` to `y1`. */
function column(p, x, z, y0, y1, r) {
  p.block(x - r * 1.45, x + r * 1.45, y0, y0 + 0.12, z - r * 1.45, z + r * 1.45, TRIM);
  p.cyl(r * 1.15, r * 1.35, 0.2, 16, TRIM, x, y0 + 0.22, z);
  p.cyl(r * 0.85, r, y1 - y0 - 0.72, 16, TRIM, x, (y0 + y1) / 2 - 0.04, z);
  p.block(x - r * 1.3, x + r * 1.3, y1 - 0.42, y1 - 0.2, z - r, z + r, TRIM);
  for (const s of [-1, 1]) p.limb([x + s * r * 1.25, y1 - 0.42, z - r * 1.1], [x + s * r * 1.25, y1 - 0.42, z + r * 1.1], 0.17, 0.17, TRIM, 10);
  p.block(x - r * 1.4, x + r * 1.4, y1 - 0.2, y1, z - r * 1.2, z + r * 1.2, TRIM);
}
/** Railing down a flight from a to b, points [x, y, z]. */
function slopingRail(p, a, b) {
  const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.42);
  p.limb([a[0], a[1] + 0.95, a[2]], [b[0], b[1] + 0.95, b[2]], 0.11, 0.11, WHITE, 6);
  for (let i = 0; i <= n; i++) { const [x, y, z] = a.map((v, k) => v + ((b[k] - v) * i) / n), end = i === 0 || i === n ? 0.18 : 0.07; p.block(x - end, x + end, y - 0.1, y + 0.95, z - end, z + end, WHITE); }
}

const FLOOR = 0.9, EAVES = 8.6;
const SASH = { frame: FRAME, bar: FRAME, fw: 0.06, bars: [1, 2], depth: 0.14, out: 0.03 };
/** A window in a wide moulding; on the main floor with a straight or a pointed roof over it. */
function light(f, x, z, nx, nz, y, w, h, { roof = 0, ...o } = {}) {
  for (const [u, v0, v1, wide] of [[-w / 2 - 0.13, -0.1, h + 0.14, 0.16], [w / 2 + 0.13, -0.1, h + 0.14, 0.16], [0, h + 0.05, h + 0.21, w + 0.42], [0, -0.22, -0.06, w + 0.5]]) f.block(x + nz * u, z - nx * u, nx, nz, wide, y + v0, y + v1, 0.09, TRIM);
  f.window(x, z, nx, nz, y, w, h, { ...SASH, ...o });
  if (!roof) return;
  f.block(x, z, nx, nz, w + 0.7, y + h + 0.42, y + h + 0.56, 0.28, TRIM);
  if (roof === 'gable') f.pediment(x, z, nx, nz, w + 0.3, y + h + 0.56, 0.36, -0.02, TRIM, TRIM, TRIM, 0.2);
}

function manor(p, f, ground, pond) {
  const X = 11.3, N = -10.3, S = 9.4, R = 4.9, OUT = 11.7, L = 5.65, BACK = -7.4, TOP = 7.5, LOW = -6; // the block, the bay in the garden front, the loggia
  const block = rect(-X, X, N, S), cut = [[-X, N], [-L, N], [-L, BACK], [L, BACK], [L, N], [X, N], [X, S], [-X, S]], bay = rect(-R, R, S - 1, OUT);
  const wings = [rect(-14, -X + 0.1, -6.9, 6.3), rect(X - 0.1, 14, -6.9, 6.3)];
  // Red foot, boards above it
  for (const ring of [block, bay, ...wings]) f.walls(ring, LOW, FLOOR - 0.15, RED);
  for (const ring of [block, bay, ...wings]) f.band(ring, FLOOR - 0.15, FLOOR + 0.05, 0.07, TRIM);
  f.walls(cut, FLOOR, TOP, BOARDS); f.walls(block, TOP, EAVES, BOARDS); f.walls(bay, FLOOR, EAVES, BOARDS);
  for (const ring of wings) f.walls(ring, FLOOR, EAVES - 0.4, BOARDS);
  for (const ring of [block, bay]) { teeth(f, ring, EAVES - 0.38); f.band(ring, EAVES - 0.38, EAVES - 0.12, 0.38, TRIM); f.band(ring, EAVES - 0.12, EAVES, 0.5, TRIM); }
  for (const ring of wings) { teeth(f, ring, EAVES - 0.72); f.band(ring, EAVES - 0.72, EAVES - 0.42, 0.42, TRIM); }
  // A low wall hides the foot of the roof on the block
  f.walls(p.grow(block, 0.05), EAVES, EAVES + 0.5, BOARDS); f.band(block, EAVES + 0.42, EAVES + 0.55, 0.14, TRIM);
  p.block(-3, 3, EAVES, EAVES + 0.75, N - 0.12, N + 0.3, TRIM);
  f.hip(-X, X, N, S, EAVES + 0.35, EAVES + 3.1, COPPER, { over: 0, end: 8 });
  for (const s of [-1, 1]) {
    f.hip(...(s < 0 ? [-14, -8] : [8, 14]), -6.9, 6.3, EAVES - 0.42, EAVES + 0.3, COPPER, { over: 0.45 });
    p.block(s * 3.8 - 0.6, s * 3.8 + 0.6, EAVES + 1.6, EAVES + 4.1, -1, 0, BOARDS); p.block(s * 3.8 - 0.7, s * 3.8 + 0.7, EAVES + 4.1, EAVES + 4.25, -1.1, 0.1, TRIM);
  }

  // The loggia
  const front = N + 0.45;
  p.block(-L, L, LOW, FLOOR, N, BACK, STONE);
  f.quad(TRIM, [-L, TOP, N], [L, TOP, N], [L, TOP, BACK], [-L, TOP, BACK], [0, -1, 0]);
  for (let i = 0; i < 5; i++) p.block(-7.3 + i * 0.05, 7.3 - i * 0.05, LOW, FLOOR - 0.17 * (i + 1), N - 0.36 * (i + 1), N - 0.36 * i, STONE);
  for (const s of [-1, 1]) {
    p.block(s * 2.1 - 1, s * 2.1 + 1, FLOOR - 0.75, FLOOR + 0.4, N - 0.1, N + 1, WHITE);
    for (const x of [1.55, 2.65]) column(p, s * x, front, FLOOR + 0.4, TOP, 0.33);
    p.block(s * (L - 0.05) - 0.4, s * (L - 0.05) + 0.4, FLOOR - 0.75, FLOOR + 0.4, N - 0.1, N + 1, WHITE);
    column(p, s * (L - 0.05), front, FLOOR + 0.4, TOP, 0.3);
  }
  for (let i = 0; i < 17; i++) { // garlands over the columns
    const x = -5.3 + (i * 10.6) / 16, hang = (t) => [x + t * 0.6, EAVES - 0.62 - 0.2 * (1 - (2 * t) ** 2), N - 0.05];
    if (i < 16) for (const t of [0.05, 0.35, 0.65]) p.limb(hang(t - 0.05 + 0.02), hang(t + 0.28), 0.045, 0.045, TRIM, 5);
  }
  for (const x of [-3.9, 0, 3.9]) {
    f.window(x, BACK, 0, -1, FLOOR, 1.45, 3.15, { ...SASH, bars: [3, 5], fw: 0.14, frame: DOOR });
    f.block(x, BACK, 0, -1, 1.44, FLOOR + 0.02, FLOOR + 0.75, 0.05, DOOR); // the leaves are panes above a panel
    f.block(x, BACK, 0, -1, 2.2, FLOOR + 3.6, FLOOR + 3.76, 0.25, TRIM);
    light(f, x, BACK, 0, -1, 5.55, 1.25, 1.35, { bars: [3, 2] });
    f.block(x, BACK, 0, -1, 1.9, 5.02, 5.14, 0.5, TRIM);
    f.balustrade([x + 0.85, BACK - 0.36], [x - 0.85, BACK - 0.36], 5.14, TRIM, 0.6, 0.24);
  }
  for (const s of [-1, 1]) { light(f, s * 8.6, N, 0, -1, 1.95, 1.25, 2.4, { roof: 'gable' }); light(f, s * 8.6, N, 0, -1, 6.05, 1.25, 1.25, { bars: [1, 1] }); }

  // East and west
  for (const [k, ring] of wings.entries()) {
    const side = edges(ring)[k ? 1 : 3], south = edges(ring)[2];
    for (const t of [2.4, side.len / 2, side.len - 2.4]) { light(f, ...on(side, t), 1.95, 1.2, 2.4, { roof: 'flat' }); light(f, ...on(side, t), 5.75, 1.2, 1.25, { bars: [1, 1] }); }
    light(f, ...on(south, south.len / 2), 1.95, 0.85, 2.4); light(f, ...on(south, south.len / 2), 5.75, 0.85, 1.25, { bars: [1, 1] });
  }

  // The garden front
  for (const s of [-1, 1]) for (const x of [6.4, 9.4]) {
    light(f, s * x, S, 0, 1, 1.95, 1.25, 2.4, { roof: 'flat' }); light(f, s * x, S, 0, 1, 6.05, 1.25, 1.35, { bars: [1, 1] });
  }
  for (const x of [-2.75, 0, 2.75]) f.window(x, OUT, 0, 1, FLOOR + 0.1, 1.75, 3.35, { ...SASH, arch: true, bars: [3, 4], fw: 0.16, frame: TRIM, bar: FRAME });
  f.block(0, OUT, 0, 1, 8.9, 4.75, 4.9, 0.1, TRIM);
  f.block(0, OUT, 0, 1, 7.8, 5.35, 7, 0.06, WHITE); // the relief: a crowd of figures
  for (let i = 0; i < 30; i++) { const x = -3.6 + i * 0.248, h = 0.95 + 0.3 * Math.abs(Math.sin(i * 2.3)); p.limb([x, 5.5, OUT + 0.08], [x + 0.1 * Math.sin(i * 1.7), 5.5 + h * 0.75, OUT + 0.09], 0.1, 0.06, WHITE, 5); p.ball(0.08, WHITE, x + 0.1 * Math.sin(i * 1.7), 5.5 + h * 0.88, OUT + 0.09); }
  f.pediment(0, OUT, 0, 1, 2 * R, EAVES, 1.95, 7, BOARDS, TRIM, COPPER, 0.5);

  // The terrace on its arches, and the flights to both sides
  const D = OUT + 2.9, W = 5.75, foot = Math.min(...[-9, -5, 0, 5, 9].map((x) => ground([x, D]))), arch = Math.min(2.7, FLOOR - 0.45 - foot), low = Math.max(foot, FLOOR - 0.45 - 3.4);
  const arcade = rect(-W, W, OUT - 0.1, D);
  f.walls(arcade, LOW, FLOOR - 0.2, RED);
  p.block(-W - 0.12, W + 0.12, FLOOR - 0.2, FLOOR, OUT - 0.1, D + 0.12, WHITE);
  for (const x of [-3.1, 0, 3.1]) f.window(x, D, 0, 1, Math.max(low, FLOOR - 0.45 - arch), 1.9, arch, { arch: true, glass: paint('#3a2f2b', 0), door: false, bars: [0, 0], fw: 0.14, frame: RED, depth: 0.9 });
  for (const x of [-4.6, -1.55, 1.55, 4.6]) f.block(x, D, 0, 1, 0.5, FLOOR - 1.6, FLOOR - 1.42, 0.08, STONE);
  f.balustrade([-W, D], [W, D], FLOOR, WHITE);
  const flights = [];
  for (const s of [-1, 1]) {
    f.balustrade([s * W, OUT + 0.2], [s * W, OUT + 1.2], FLOOR, WHITE);
    const down = FLOOR - Math.min(ground([s * 9.5, D]), ground([s * 11, D])), n = Math.max(3, Math.round(down / 0.165)), run = n * 0.32, a = OUT + 1.2, b = D;
    for (let i = 0; i < n; i++) p.block(...[s * (W + run * (i / n)), s * (W + run * ((i + 1) / n))].sort((u, v) => u - v), LOW, FLOOR - (down * (i + 1)) / n, a, b, STONE);
    for (const z of [a, b]) slopingRail(p, [s * (W + 0.1), FLOOR, z], [s * (W + run), FLOOR - down, z]);
    flights.push([rect(Math.min(s * W, s * (W + run)), Math.max(s * W, s * (W + run)), a, b), 1.5]);
  }
  pond?.(p, f);
  return [[block, EAVES], [bay, EAVES], ...wings.map((ring) => [ring, EAVES]), [arcade, FLOOR + 1], ...flights, [rect(-7.3, 7.3, N - 1.8, N), FLOOR]];
}

/** A low rim of stone round the pond at the end of the garden. The pond itself, its water and its outline are those of far-parks.json: `ring`, [x, z] of its corners in this plan. */
function rim(p, f, ground, ring) {
  const n = ring.length, mid = [0, 1].map((k) => ring.reduce((s, q) => s + q[k], 0) / n);
  const line = ring.flatMap(([x, z], i) => { // in pieces of half a metre, as the ground bends
    const [u, w] = ring[(i + 1) % n], many = Math.max(1, Math.round(Math.hypot(u - x, w - z) / 0.5));
    return Array.from({ length: many }, (_, k) => [x + ((u - x) * k) / many, z + ((w - z) * k) / many]);
  });
  const corners = line.map(([x, z]) => {
    const r = Math.hypot(x - mid[0], z - mid[1]), to = [(x - mid[0]) / r, (z - mid[1]) / r], y = ground([x, z]);
    return { to, y, in: [x - to[0] * 0.15, z - to[1] * 0.15], out: [x + to[0] * 0.35, z + to[1] * 0.35] };
  });
  for (const [i, a] of corners.entries()) {
    const b = corners[(i + 1) % line.length], up = 0.24, at3 = (c, side, h) => [c[side][0], c.y + h, c[side][1]], out = [a.to[0] + b.to[0], 0, a.to[1] + b.to[1]].map((v) => v / 2);
    f.quad(STONE, at3(a, 'in', up), at3(b, 'in', up), at3(b, 'out', up), at3(a, 'out', up), [0, 1, 0]);
    f.quad(STONE, at3(a, 'out', -0.5), at3(b, 'out', -0.5), at3(b, 'out', up), at3(a, 'out', up), out);
    f.quad(STONE, at3(a, 'in', -0.3), at3(b, 'in', -0.3), at3(b, 'in', up), at3(a, 'in', up), out.map((v) => -v));
  }
}

/** Its front looks west over the garden: two pavilions with three arches between them. Behind the southern one runs the wing for the plants, with glass to the south. */
function orangery(p, f, ground) {
  const W = -10.9, E = 11.8, MID = -2.8, H = 5.2, LOW = -6, F = 0.35;
  const north = rect(W, MID, -12, -6.8), hall = rect(W, W + 8.2, -0.8, 7.9), wing = rect(W + 8, E, -0.3, 7.6), middle = rect(W + 2.6, MID, -6.9, -0.7);
  for (const [ring, h] of [[north, H], [hall, H], [wing, H - 0.9], [middle, H - 0.5]]) {
    f.walls(ring, LOW, F, RUBBLE); f.walls(ring, F, h, ring === middle ? INSIDE : BOARDS);
    f.band(ring, h - 0.3, h - 0.08, 0.16, TRIM); f.band(ring, h - 0.08, h, 0.32, TRIM); f.band(ring, F, F + 0.18, 0.06, TRIM);
  }
  f.hip(W, MID, -12, -6.8, H, H + 1.35, TIN, { over: 0.32 }); f.hip(W, W + 8.2, -0.8, 7.9, H, H + 1.7, TIN, { over: 0.32, end: 3.6 }); f.hip(W + 8, E, -0.3, 7.6, H - 0.9, H + 0.6, TIN, { over: 0.32, end: 3.5 });
  // Three arches on piers, open to a dark room
  p.block(W, W + 2.7, LOW, F, -6.8, -0.8, STONE);
  const face = [W + 0.05, -3.8, -1, 0];
  f.block(...face, 6.1, H - 1.25, H - 0.45, 0.02, BOARDS);
  const wide = 1.45, pitch = 1.95;
  const z0 = -3.8, spring = 2.75, crown = H - 1.25;
  for (const s of [-1.5, -0.5, 0.5, 1.5]) p.block(W + 0.05, W + 0.45, F, spring, z0 + s * pitch - (pitch - wide) / 2, z0 + s * pitch + (pitch - wide) / 2, TRIM);
  for (const s of [-1, 0, 1]) { // the wall over an arch, in strips from its curve to its top
    const c = z0 + s * pitch;
    for (let i = 0; i < 12; i++) { const u0 = -pitch / 2 + (pitch * i) / 12, u1 = u0 + pitch / 12, y = (u) => (Math.abs(u) >= wide / 2 ? spring : spring + Math.sqrt((wide / 2) ** 2 - u * u)); for (const x of [W + 0.05, W + 0.45]) f.quad(BOARDS, [x, y(u0), c + u0], [x, y(u1), c + u1], [x, crown, c + u1], [x, crown, c + u0], [x === W + 0.05 ? -1 : 1, 0, 0]); f.quad(TRIM, [W + 0.05, y(u0), c + u0], [W + 0.05, y(u1), c + u1], [W + 0.45, y(u1), c + u1], [W + 0.45, y(u0), c + u0], [0, -1, 0]); }
    f.block(W + 0.05, c, -1, 0, 0.26, spring + wide / 2 - 0.05, crown + 0.05, 0.1, TRIM);
  }
  p.block(W + 0.05, MID, crown, H - 0.45, -6.8, -0.8, BOARDS); p.block(W - 0.2, MID, H - 0.45, H - 0.25, -6.8, -0.8, TRIM);
  // Doors to the garden
  for (const [z, w] of [[-9.4, 1.3], [3.55, 1.6]]) {
    f.window(W, z, -1, 0, F, w, 2.75, { glass: DOOR, frame: TRIM, fw: 0.2, bars: [1, 2], depth: 0.2 }); f.block(W, z, -1, 0, w + 1, F + 3.15, F + 3.32, 0.3, TRIM); f.block(W, z, -1, 0, w, H - 1.05, H - 0.6, 0.05, TRIM);
    for (let i = 0; i < 16; i++) { // down to the slope before it
      const y = F - 0.17 * (i + 1) + 0.12, x = W - 0.35 * (i + 1);
      p.block(x, x + 0.35, LOW, y, z - w / 2 - 0.6, z + w / 2 + 0.6, STONE);
      if (y - ground([x - 0.35, z]) < 0.17) break;
    }
  }
  // Glass to the south
  const GLASS = { ...SASH, frame: TRIM, bars: [2, 5], fw: 0.1 };
  for (const x of [W + 2.2, W + 5.9]) f.window(x, 7.9, 0, 1, F + 0.7, 1.7, 3.2, GLASS);
  for (let i = 0; i < 6; i++) f.window(W + 9.6 + i * 2.35, 7.6, 0, 1, F + 0.7, 1.9, 2.75, GLASS);
  return [[rect(W, MID, -12, -6.8), H], [rect(W, MID, -6.9, -0.7), H], [hall, H], [wing, H]];
}
