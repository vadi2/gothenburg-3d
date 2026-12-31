// Where a wall holds the ground back, the step lies behind it, not on the pavement in front (pipeline/sharp_steps.py): with the real heights, at places where the pavement used to climb the wall.
// Needs no browser.
// run-all: 6 s
import { readFileSync } from 'node:fs';
import { onSharp } from '../src/core/height-field.js';
import { PAVED_FACE, drape } from '../src/core/drape.js';
import { footpathColor, packRibbons } from '../src/core/ribbons.js';
import * as THREE from 'three';
import { createServer } from 'vite';
import drops from '../src/features/terrain-drops.js';
import ledges from '../src/features/terrain-ledges.js';
import { INTO_ROCK } from '../src/features/plot-edges.js';
import { roadWidth } from '../src/core/road-width.js';
import { ONTO_ROCK } from '../src/yards/surveyed-edges.js';
import { groundSink, terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';

// What the walker asks of a browser.
Object.assign(globalThis, { location: { search: '?walk' }, window: globalThis, addEventListener() {}, matchMedia: () => ({ matches: true }), document: { addEventListener() {}, documentElement: {} } });
const { createWalk } = await import('../src/bike/walk.js'), { createLook } = await import('../src/bike/look.js');

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), packed = (name) => inflate(Uint8Array.from(readFileSync(new URL(name, data))).buffer);
const T = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));

const LEVEL = 0.9, BACK = 3, FRONT = 5; // m that the ground may differ in front of the wall, how far behind its foot the step has to be done, and how far in front it is looked at
// The foot of the wall, x and z; which way the street lies; how high the terrace behind is at least.
for (const [name, x, z, dx, dz, step] of [
  ['Kastellgatan, by the corset factory', -597.2, 1316.6, 0.795, 0.607, 4],
  ['the path west of Viktoriagatan', -45, 1259, 0, -1, 4],
  ['Skräddaregatan', -419, 220, 1, 0, 2.5],
  ['Gamla Ullevi, the eastern stand', 857.4, 75, 1, 0, 2.5],
  ['Andra Långgatan, by the long building', -1500, 971, 0, -1, 0],
  ['Rosenlundsgatan, before the shops', -648, 596.5, -0.65, 0.75, 0],
  ['Klippan, the rock behind a shed', -3621.5, 1942, -1, 0, 2.5],
  ['Skansen Kronan, the bank beside the road to its gate', -709.5, 1187, -1, 0, 1.2],
  ['Kunskapsgatan, the rock of its cutting', -2000, 345, 1, 0, 6],
  ['Sanna, the rock behind the parking bays', -3587, 2679, 0.78, 0.62, 0.8],
]) {
  const at = (m) => T.heightAt(x + dx * m, z + dz * m), front = Array.from({ length: 2 * FRONT + 1 }, (_, n) => at(n / 2)), off = Math.max(...front) - Math.min(...front), up = at(-BACK) - at(0);
  check(name, onSharp(T, x, z) && off < LEVEL && up > step, `${off.toFixed(2)} m of difference over ${FRONT} m in front, ${up.toFixed(1)} m up behind`);
}
// The ditch that those steps leave right behind a wall is covered up to the terrace (features/terrain-ledges.js), whichever way the wall was drawn; a low wall that holds nothing back gets nothing.
{
  const wall = (x, z, x1, z1, more) => ({ kind: 'wall', x: (x + x1) / 2, z: (z + z1) / 2, rot: Math.atan2(x1 - x, z1 - z), len: Math.hypot(x1 - x, z1 - z), ...more });
  const there = [-847.7, 1306.3, -854.5, 1273.3], back = [...there.slice(2), ...there.slice(0, 2)], ground = { children: [{ material: new THREE.MeshBasicMaterial() }], renderOrder: 0 };
  const cover = (plotEdges, nearestRoad = () => null) => {
    const added = [], frames = [], waits = [];
    ledges.init({ THREE, terrain: T, scene: { getObjectByName: () => ground, add: (m) => added.push(m) }, plotEdges, stats: {}, nearestRoad, waitFor: (name, busy) => waits.push(busy), onUpdate: (fn) => frames.push(fn), spare: (step) => step() });
    for (let n = 0; n < 20 && waits[0](); n++) frames[0]();
    return { mesh: added[0], busy: waits[0]() };
  };
  for (const [name, line] of [['', there], [', drawn the other way', back]]) {
    const { mesh, busy } = cover([wall(...line)]), p = mesh?.geometry.attributes.position, corner = (n) => new THREE.Vector3().fromBufferAttribute(p, mesh.geometry.index.getX(n)), over = [];
    let down = 0;
    for (let n = 0; mesh && n < mesh.geometry.index.count; n += 3) {
      const [a, b, c] = [corner(n), corner(n + 1), corner(n + 2)], mid = a.clone().add(b).add(c).divideScalar(3);
      if (b.sub(a).cross(c.sub(a)).y <= 0) down++;
      over.push(mid.y - T.heightAt(mid.x, mid.z));
    }
    check(`the ditch behind the wall by Linnégatan is covered${name}`, !busy && over.length >= 16 && !down && Math.max(...over) > 1 && Math.min(...over) > -0.5, `${over.length} triangles, ${down} facing down, ${Math.min(...over).toFixed(1)} to ${Math.max(...over).toFixed(1)} m over the ground`);
  }
  // A path along the wall, its near edge 0.6 m behind it: the cover ends there.
  const off = (x, z) => { const [ax, az, bx, bz] = there, L = Math.hypot(bx - ax, bz - az); return Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / L; };
  const cut = cover([wall(...there)], (x, z) => ({ dist: Math.abs(off(x, z) - 1.6), seg: { width: 2 } })).mesh?.geometry.attributes.position;
  const far = Math.max(...Array.from({ length: cut?.count ?? 0 }, (_, n) => off(cut.getX(n), cut.getZ(n))));
  check('and no further than to the edge of a path', far > 0.5 && far < 0.71, `${far.toFixed(2)} m wide`);
  check('without a list of walls nothing is waited for', !cover(undefined).busy, 'as when the yards fail');
  check('no cover behind a wall that holds nothing back', !cover([wall(...there, { rough: 'foot' })]).mesh && !cover([wall(-45, 1255, -40, 1255)]).mesh, 'marked as such, and on level ground');
}
// The ribbed wall over Kunskapsgatan stands on the rock, not in the air before it: there the ground is nearly as high as further back.
{
  const { wall } = JSON.parse(readFileSync(new URL('plot-edges.json', data))).Lindholmen, line = wall.find((w) => w[0] === 16 && Math.hypot(w[1] / 10 + 2006.3, w[2] / 10 + 295.2) < 1).slice(1, 9).map((v, i) => (i % 2 ? -v : v) / 10), gaps = [];
  for (let i = 0; i < 6; i += 2) for (let k = 0; k < 40; k++) { const [x, z] = [0, 1].map((c) => line[i + c] + ((line[i + 2 + c] - line[i + c]) * k) / 40); gaps.push(T.heightAt(x - ONTO_ROCK - 2.2, z) - T.heightAt(x - ONTO_ROCK, z)); }
  check('the wall over Kunskapsgatan stands on the rock', Math.max(...gaps) < INTO_ROCK, `at most ${Math.max(...gaps).toFixed(2)} m of air under its brim, which goes ${INTO_ROCK} m down, ${gaps.length} places`);
}
// The scan is of 2022, when the railway's pit was open at the foot of Kvarnberget: its edge must not come into the game.
const pit = Math.min(...Array.from({ length: 12 }, (_, n) => T.heightAt(-184 + 1.5 * n, -276.5)));
check('no trench where the scan shows a building pit', pit > 2.5, `${pit.toFixed(1)} m at the lowest`);
// Nor the ridge that stood over and beside the new tunnels south-west of there, 5 m high, with a street over it.
const ridge = [[-316, -170], [-320, -160], [-321, -148], [-323, -140], [-324, -130]].map(([x, z]) => T.heightAt(x, z));
check('no ridge there either', Math.max(...ridge) < 2, `${ridge.map((v) => v.toFixed(1)).join(', ')} m`);
// Nor the heap and the hole beyond it, across the path from the street to the foot of Gunnar Carlssons Trappor and beside that.
const lower = Array.from({ length: 24 }, (_, n) => [-299.5 - 0.12 * n, -108 - n]).flatMap(([x, z]) => [T.heightAt(x, z), T.heightAt(x - 5, z)]);
check('the path to the lower stair is level', Math.max(...lower) < 2.9 && Math.min(...lower) > 0.7, `${Math.min(...lower).toFixed(1)} to ${Math.max(...lower).toFixed(1)} m`);
check('and the low ground below the rock beside it stays low', T.heightAt(-287, -110) < 1.6, `${T.heightAt(-287, -110).toFixed(1)} m`);
// Nobody gets over the edge of a terrace without a wall, beside Nordostpassagen, however long they push at it, and at whatever angle; down by a path or on a bridge they may.
// The walker itself, on the real ground; the bike asks the same question.
let road = null;
const EDGE = [-1133, 1304], ctx = { terrain: T, heightAt: T.heightAt, groundAt: T.heightAt, blockedAt: () => null, nearestRoad: () => road, camera: new THREE.PerspectiveCamera(), mode: 'ride' };
drops.init(ctx);
/** Metres up or down after 30 s of walking from `off` m beside the edge (x), at the angle `aslant` to it. */
function push(off, aslant) {
  const player = { position: new THREE.Vector3(EDGE[0] + off, 0, EDGE[1]), heading: (off < 0 ? 1 : -1) * (Math.PI / 2 - aslant), speed: 0, look: createLook(), autopilot: { throttle: 1 }, distance: 0 }, p = player.position;
  const start = (p.y = T.heightAt(p.x, p.z)), walk = createWalk(ctx, player);
  let most = 0;
  for (let n = 0; n < 1800 && Math.hypot(p.x - EDGE[0], p.z - EDGE[1]) < 8; n++) { walk.update(1 / 60); most = Math.max(most, Math.abs(T.heightAt(p.x, p.z) - start)); }
  return most;
}
const pushed = [-3, 3].flatMap((off) => [-0.6, 0, 0.6].map((a) => push(off, a)));
check('nobody gets over a sheer edge, from above or below', Math.max(...pushed) < 1.5, `${pushed.map((v) => v.toFixed(1)).join(', ')} m of height gained or lost`);
const [x, z] = EDGE, y = T.heightAt(x, z);
check('who stands on the face may leave it', [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dz]) => !ctx.dropAt(x, z, x + dx * 0.1, z + dz * 0.1, y)), 'four directions');
check('on a bridge one passes over it', ctx.dropAt(x - 3, z, x, z, y) && !ctx.dropAt(x - 3, z, x, z, 30), 'from beside it');
road = { dist: 1, seg: { width: 2 } };
const led = [push(-3, 0), push(3, 0)];
check('a path leads over it', Math.min(...led) > 3, `${led.map((v) => v.toFixed(1)).join(', ')} m`);
// The cells round one with sharp patches have patches of the other kind or none: a file that got only one of the two anew has a crack there.
const { cols, cell, x0, z0, fine } = T, ASIDE = 1e-4;
let crack = 0, cells = 0;
fine.at.forEach((at, i) => {
  if (at <= fine.sharpFrom) return;
  cells++;
  const x = x0 + (i % cols) * cell, z = z0 + Math.floor(i / cols) * cell;
  for (let a = 0.1; a < cell; a += 0.4) for (const [px, pz, dx, dz] of [[x, z + a, ASIDE, 0], [x + cell, z + a, ASIDE, 0], [x + a, z, 0, ASIDE], [x + a, z + cell, 0, ASIDE]])
    crack = Math.max(crack, Math.abs(T.heightAt(px - dx, pz - dz) - T.heightAt(px + dx, pz + dz)));
});
check('no crack round the cells with such steps', cells > 1000 && crack < 0.02, `${(crack * 100).toFixed(2)} cm at most, round ${cells} cells`);
// The brink of a rock face that runs across the squares is a line, not a row of teeth: where three corners of a square are level and the fourth is far below or above, half of the square is level.
const step = cell / fine.sharpN, uneven = [];
let brinks = 0;
fine.at.forEach((at, i) => {
  if (at <= fine.sharpFrom) return;
  for (let j = 0; j < fine.sharpN ** 2; j++) {
    const x = x0 + (i % cols) * cell + (j % fine.sharpN) * step, z = z0 + Math.floor(i / cols) * cell + Math.floor(j / fine.sharpN) * step;
    const [a, b, c, d] = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => T.heightAt(x + u * step, z + v * step)).sort((p, q) => p - q);
    const level = b - a > 1.5 && d - b < 0.3 ? c : d - c > 1.5 && c - a < 0.3 ? b : NaN;
    if (Number.isNaN(level)) continue;
    brinks++;
    if (Math.abs(T.heightAt(x + step / 2, z + step / 2) - level) > 0.31) uneven.push(`${x.toFixed(0)},${z.toFixed(0)}`);
  }
});
check('the brink of a rock face has no teeth', brinks > 1000 && !uneven.length, `${uneven.length} of ${brinks} squares on a brink have a notch in it${uneven.length ? `, such as ${uneven.slice(0, 5).join(' ')}` : ''}`);
// Streets and paths are laid over the steps, not through them: the drawn ground would show there.
const strips = [], sink = groundSink(T);
for (const s of JSON.parse(readFileSync(new URL('roads.json', data))).segments) for (let i = 0; !s.br && !s.tu && s.t !== 'rail' && i + 3 < s.p.length; i += 2) {
  const [ax, az, bx, bz] = s.p.slice(i, i + 4).map((v, k) => (k % 2 ? -v : v) / 10), k = roadWidth(s) / 2 / (Math.hypot(bx - ax, bz - az) || 1), nx = (az - bz) * k, nz = (bx - ax) * k;
  if (onSharp(T, (ax + bx) / 2, (az + bz) / 2)) strips.push(ax + nx, 0, az + nz, ax - nx, 0, az - nz, bx + nx, 0, bz + nz, bx + nx, 0, bz + nz, ax - nx, 0, az - nz, bx - nx, 0, bz - nz);
}
const { position: p } = drape({ position: Float32Array.from(strips), lift: 0.06, tol: 0.05 }, T);
let under = 0, whole = 0;
for (let i = 0; i < p.length; i += 9) {
  const area = Math.abs((p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]) - (p[i + 5] - p[i + 2]) * (p[i + 6] - p[i])) / 2;
  whole += area;
  for (const [a, b, c] of [[1 / 3, 1 / 3, 1 / 3], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]]) {
    const [x, y, z] = [0, 1, 2].map((n) => a * p[i + n] + b * p[i + 3 + n] + c * p[i + 6 + n]);
    if (T.heightAt(x, z) - sink(x, z) > y + 0.01) under += area / 4;
  }
}
check('streets and paths follow them', whole > 5e4 && under < 0.0005 * whole, `${under.toFixed(1)} of ${whole.toFixed(0)} m² under the ground that is drawn`);
// But no paving stands up along the face of a wall or a rock, where it was a row of pale spikes, as beside Nordhemsgatan. What goes over such a step stays whole, and so do the treads of a stair.
const ways = JSON.parse(readFileSync(new URL('roads.json', data))).segments.filter((s) => !s.br && !s.tu && s.t !== 'rail').map((s) => ({ s, xz: Float64Array.from(s.p, (v, i) => (i % 2 ? -v : v) / 10), width: roadWidth(s) }))
  .filter(({ xz, width }) => { for (let i = 0; i + 3 < xz.length; i += 2) for (let k = 0, n = Math.ceil(Math.hypot(xz[i + 2] - xz[i], xz[i + 3] - xz[i + 1]) / 2); k <= n; k++) if ([-1, 0, 1].some((a) => [-1, 0, 1].some((b) => onSharp(T, xz[i] + (xz[i + 2] - xz[i]) * k / n + a * width / 2, xz[i + 1] + (xz[i + 3] - xz[i + 1]) * k / n + b * width / 2)))) return true; return false; });
const laid = ({ xz, width }, kind, steepest) => {
  const colors = Array.from({ length: xz.length / 2 - 1 }, (_, i) => footpathColor(...xz.subarray(2 * i, 2 * i + 4), width, kind));
  return drape({ ribbons: packRibbons([{ xz, width, colors, y: 0.06 }]), lift: 0, tol: 0.05, steepest }, T).position;
};
/** m² seen from above of the triangles that rise more than PAVED_FACE on such a step. */
const steep = (p) => {
  let sum = 0;
  for (let i = 0; i < p.length; i += 9) {
    const [ux, uy, uz, vx, vy, vz] = [3, 4, 5, 6, 7, 8].map((k) => p[i + k] - p[i + (k % 3)]), flat = Math.abs(ux * vz - uz * vx);
    if (Math.hypot(uy * vz - vy * uz, vy * ux - uy * vx) > PAVED_FACE * flat && onSharp(T, (p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3)) sum += flat / 2;
  }
  return sum;
};
/** Places that no triangle of p covers: in the middle of the way, and at both its sides where its middle climbs over a step. */
const holes = ({ xz, width }, p) => {
  const cells = new Map(), key = (x, z) => `${Math.floor(x / 4)},${Math.floor(z / 4)}`, out = [];
  for (let i = 0; i < p.length; i += 9) {
    const xs = [p[i], p[i + 3], p[i + 6]], zs = [p[i + 2], p[i + 5], p[i + 8]];
    for (let x = Math.floor(Math.min(...xs) / 4); x <= Math.max(...xs) / 4; x++) for (let z = Math.floor(Math.min(...zs) / 4); z <= Math.max(...zs) / 4; z++) { const k = `${x},${z}`; if (cells.has(k)) cells.get(k).push(i); else cells.set(k, [i]); }
  }
  for (let i = 0; i + 3 < xz.length; i += 2) for (let k = 0, n = Math.ceil(Math.hypot(xz[i + 2] - xz[i], xz[i + 3] - xz[i + 1]) / 0.3); k < n; k++) {
    const x = xz[i] + (xz[i + 2] - xz[i]) * (k + 0.5) / n, z = xz[i + 1] + (xz[i + 3] - xz[i + 1]) * (k + 0.5) / n;
    const l = Math.hypot(xz[i + 2] - xz[i], xz[i + 3] - xz[i + 1]), dx = (xz[i + 2] - xz[i]) / l, dz = (xz[i + 3] - xz[i + 1]) / l, over = onSharp(T, x, z) && Math.abs(T.heightAt(x + dx * 0.7, z + dz * 0.7) - T.heightAt(x - dx * 0.7, z - dz * 0.7)) > 1.2;
    for (const o of over ? [0, -0.4, 0.4] : [0]) if (!covered(x - dz * o * width, z + dx * o * width)) out.push(`${x.toFixed(0)},${z.toFixed(0)}${o ? ' at the side' : ''}`);
  }
  return out;
  function covered(x, z) {
    return (cells.get(key(x, z)) ?? []).some((q) => {
      const [a, b, c] = [[0, 3], [3, 6], [6, 0]].map(([u, v]) => (p[q + v] - p[q + u]) * (z - p[q + u + 2]) - (p[q + v + 2] - p[q + u + 2]) * (x - p[q + u]));
      return Math.min(a, b, c) > -1e-3 || Math.max(a, b, c) < 1e-3;
    });
  }
};
let climbing = 0, left = 0, treads = 0;
const cut = [], nordhem = ways.find(({ s }) => s.c === 'footway' && s.p[0] === -9600 && s.p[1] === -13782);
for (const way of ways) {
  const p = laid(way, 1, PAVED_FACE), before = steep(laid(way, 1));
  climbing += before; left += steep(p); 
  const whole = new Set(holes(way, laid(way, 1))); // a sharp bend has one in any case
  cut.push(...holes(way, p).filter((at) => !whole.has(at)));
  if (before) treads = Math.max(treads, Math.abs(steep(laid(way, 2, PAVED_FACE)) - before));
}
const [spikes, now] = nordhem ? [steep(laid(nordhem, 1)), steep(laid(nordhem, 1, PAVED_FACE))] : [0, 0];
check('no paving climbs the wall beside Nordhemsgatan', spikes > 25 && now < 0.3 * spikes, `${now.toFixed(1)} m² of it, ${spikes.toFixed(1)} if all were laid`);
check('and much less in the whole city', climbing > 500 && left < 0.7 * climbing, `${left.toFixed(0)} m², where ways go over a step and in their middle, ${climbing.toFixed(0)} if all were laid, on ${ways.length} ways`);
const aside = cut.filter((at) => at.endsWith('side'));
check('no way is cut in two by that', cut.length === aside.length, `${cut.length - aside.length} holes in the middle of one${cut.length ? `; ${cut.slice(0, 5).join(', ')}` : ''}`);
check('or made narrow where it goes over a step', aside.length < 15, `${aside.length} holes at a side, beside bends; there were 810 when it was not asked whether a way runs along the step or over it`);
check('a stair keeps all of its treads', treads < 1e-6, `${treads.toFixed(1)} m² missing at most`);
// And the game asks for that, for streets and paths, not for rails (features/terrain-drape.js).
{
  const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }), feature = (await vite.ssrLoadModule('/src/features/terrain-drape.js')).default;
  const made = {}, { xz, width } = nordhem ?? ways[0];
  for (const name of ['roads', 'paths', 'rails']) {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry()), scene = new THREE.Scene();
    mesh.name = name; mesh.geometry.userData.ribbons = packRibbons([{ xz, width, color: { r: 0.07, g: 0.07, b: 0.08 }, y: 0.06 }]);
    scene.add(mesh);
    await feature.init({ THREE, terrain: T, scene, stats: {} });
    made[name] = steep(mesh.geometry.attributes.position.array);
  }
  await vite.close();
  check('streets and paths are laid that way in the game, rails are not', made.roads < 0.3 * made.rails && made.paths === made.roads, Object.entries(made).map(([name, v]) => `${name} ${v.toFixed(1)} m²`).join(', '));
}
process.exit(failed ? 1 : 0);
