// The brook across the big lawn in Slottsskogen: its water never runs uphill or over the lawn, paths and slabs lead over it, and a bike stops at the wide part, but rides over paths and channel.
// Build first (npm run build). Usage: node tests/park-brook.mjs
// run-all: 20 s
import { CHANNEL, SILLS, SILL_WALLS, SLABS, alongBrook, isBrook, isSlab } from '../src/bridges/park-brook-plan.js';
import { lowRings } from '../src/core/low-water.js';
import { pointInRing } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';
import { cityPage } from './lib/city-page.mjs';

let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const turn = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
/** How many pairs of its pieces cross. */
const crossSelf = (p) => { let n = 0; for (let i = 1; i < p.length; i++) for (let j = i + 2; j < p.length; j++) if (turn(p[i - 1], p[i], p[j - 1]) * turn(p[i - 1], p[i], p[j]) < 0 && turn(p[j - 1], p[j], p[i - 1]) * turn(p[j - 1], p[j], p[i]) < 0) n++; return n; };
const brooks = readLayer('water').water.filter(isBrook);
check('the map has the brook, once', brooks.length === 1, brooks.length);
const line = alongBrook(brooks[0]), at = (s) => line.reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a));
const folds = ['west', 'east'].map((side) => crossSelf(line.map((p) => { const m = side === 'west' ? p.west : -p.east; return [p.x + p.nx * m, p.z + p.nz * m]; })));
check('its edges do not cross themselves', folds.every((n) => !n), folds);
check('sills and slabs lie on it, in order', [SILLS, SLABS.map(([s]) => s)].every((l) => l.every((s, i) => s < line.at(-1).s && (!i || s > l[i - 1]))), `${SILLS.length} sills, ${SLABS.length} slabs`);
const holes = lowRings(brooks, []), open = line.slice(1, -1).filter(({ x, z }) => holes.some(([ring]) => pointInRing(x, z, ring))).length;
check('the ground is cut open all along it', open === line.length - 2, `${open} of ${line.length - 2} points`);
const lone = readLayer('roads').segments.filter(isSlab), far = Math.max(...lone.map(({ p }) => Math.min(...SLABS.filter(([, , , path]) => !path).map(([s]) => Math.hypot(at(s).x - (p[0] + p[2]) / 20, at(s).z + (p[1] + p[3]) / 20)))));
check('the three slabs without a path are three footways of the map', lone.length === 3 && far < 1, `${lone.length}, at most ${far.toFixed(1)} m from their slab`);
let city;
try {
  city = await cityPage({ x: -1190, z: 2300 });
  const spots = { lawn: at(75), path: at(109.9), channel: at(230) };
  const r = await city.page.evaluate(async ({ spots, box, line }) => {
    const { ctx, player, land } = window.__game;
    land(-1190, 2300);
    const across = ({ x, z, nx, nz }) => { // from 8 m west of it, straight over: how far it gets to the east, and how near it comes to the middle of the brook (it slides along what stops it)
      player.spawn(x + nx * 8, z + nz * 8, Math.atan2(-nx, -nz));
      player.autopilot = { throttle: 1, steer: 0 };
      let near = Infinity;
      for (let i = 0; i < 120; i++) { ctx._update(0.05); near = Math.min(near, ...line.map((q) => Math.hypot(q.x - player.position.x, q.z - player.position.z))); }
      player.autopilot = null;
      return { past: -((player.position.x - x) * nx + (player.position.z - z) * nz), near };
    };
    const reached = Object.fromEntries(Object.entries(spots).map(([k, p]) => [k, across(p)]));
    const p = ctx.scene.getObjectByName('park-brook-water').geometry.attributes.position, heights = [];
    for (let i = 0; i < p.count; i += 6) heights.push([p.getY(i), ctx.heightAt(p.getX(i), p.getZ(i)) - ctx.sunkAt(p.getX(i), p.getZ(i))]); // as low as one sees it
    const others = await ctx.load('plot-edges');
    const inside = (row) => { for (let i = 1; i < row.length; i += 2) if (row[i] / 10 < box[0] || row[i] / 10 > box[2] || -row[i + 1] / 10 < box[1] || -row[i + 1] / 10 > box[3]) return false; return true; };
    const walls = Object.values(others).flatMap((d) => d.wall ?? []).filter(inside).map((row) => { const [x, z] = [(row[1] + row.at(-2)) / 20, -(row[2] + row.at(-1)) / 20]; return Math.min(...line.map((q) => Math.hypot(q.x - x, q.z - z))); });
    const beside = (q, m) => [[q.west, 1], [q.east, -1]].map(([w, side]) => [q.x + side * q.nx * (w + m), q.z + side * q.nz * (w + m)]);
    const wide = line.filter((q) => q.s < 390), wet = wide.filter((q) => beside(q, 0.5).every(([x, z]) => ctx.brookAt(x, z, 1.5))).length, dry = wide.filter((q) => beside(q, 9).some(([x, z]) => !ctx.brookAt(x, z, 1.5))).length;
    const rows = ctx.plotEdges.filter((e) => e.kind === 'wall'), built = rows.filter((e) => e.x > box[0] && e.x < box[2] && e.z > box[1] && e.z < box[3]).length; // what plot-edges.js draws
    land(-1190, 2300);
    return { reached, heights, walls, wet, dry, wide: wide.length, built, rows: rows.length };
  }, { spots, box: SILL_WALLS, line });
  const m = (v) => v.toFixed(2);
  check('its water never rises', r.heights.every(([y], i) => !i || y <= r.heights[i - 1][0] + 1e-4), `${m(r.heights[0][0])} to ${m(r.heights.at(-1)[0])} m`);
  const depth = r.heights.map(([y, ground]) => ground - y);
  check('it lies below the lawn all the way, but in no ravine', Math.min(...depth) > 0.08 && Math.max(...depth) < 1, `${m(Math.min(...depth))} to ${m(Math.max(...depth))} m`);
  check(`a bike stops at the wide part, above ${CHANNEL} m`, r.reached.lawn.near > 0.7 && r.reached.lawn.near < 3, `${m(r.reached.lawn.near)} m from its middle`);
  check('it rides over the path and over the channel', r.reached.path.past > 5 && r.reached.channel.past > 5, `${m(r.reached.path.past)} and ${m(r.reached.channel.past)} m past the middle`);
  check('the surveyed walls left out are all sills of the brook', r.walls.length === 21 && r.walls.every((d) => d < 1), `${r.walls.length}, at most ${m(Math.max(...r.walls))} m from its middle`);
  check('and are not built twice', !r.built && r.rows > 100, `${r.built} of ${r.rows} walls stand there`);
  check('who looks for a dry place finds it beside the brook, not on its edge', r.wet === r.wide && r.dry === r.wide, `${r.wet} wet, ${r.dry} dry, of ${r.wide} points`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
