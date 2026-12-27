// The houses of Utby, Utbynäs and eastern Bergsjön (T56), and what one plays on in all places beyond the edge. What holds for every far house is in far-houses.mjs. No browser.
// Usage: node tests/utby-houses.mjs
// run-all: 30 s, 2 GB
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createServer } from 'vite';
import { lowRings } from '../src/core/low-water.js';
import { readLayer } from './lib/sense.mjs';

globalThis.location = { search: '' }; // passages.js reads the address
const { extruder } = await import('../src/buildings/extrude.js'), { settleHeights } = await import('../src/buildings/classify.js');
const { distSqToSegment, flatToXZArray, pointInRing } = await import('../src/core/geo.js'), { boxMiddle } = await import('../src/buildings/districts/settle.js');
const { PAINTS, SORTS } = await import('../src/yards/play-models.js');
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }); // terrain.js asks for import.meta.env
const { far } = await vite.ssrLoadModule('/src/yards/far.js');

const savedalenWest = await import('../src/buildings/districts/savedalen-west.js');
const smorslottet = await import('../src/buildings/districts/smorslottet.js');
let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const all = JSON.parse(readFileSync('public/data/far-houses.json', 'utf8')).buildings, near = ([x, z], [u, v]) => Math.hypot(x - u, z - v) < 2;
const [X0, Z0, X1, Z1] = [4950, -5200, 6050, -2500], west = [...savedalenWest.HOUSES, ...smorslottet.HOUSES], houses = all.filter((b) => { const m = boxMiddle(b.r[0]), [x, z] = m; return x > X0 && x < X1 && z > Z0 && z < Z1 || west.some((h) => near(m, h)); });

const named = (await Promise.all(['utby-hills', 'utbynas', 'utby-north', 'ostra-bergsjon', 'partille-works'].map((name) => import(`../src/buildings/districts/${name}.js`)))).concat(savedalenWest, smorslottet).flatMap((d) => d.HOUSES);
const middles = houses.map((b) => boxMiddle(b.r[0])), lost = named.filter((h) => !middles.some((m) => near(m, h)));
check(named.length > 40 && !lost.length, `each of the ${named.length} houses with a look of its own is there${lost.map((h) => ` ${h[0]},${h[1]}`)}`);

// The bank reaches about 2 m out into the river, see farBanks() in outskirts.js: a boat nearer to the shore would lie in it
const { AFLOAT } = await vite.ssrLoadModule('/src/features/utby-boats.js'), river = lowRings(readLayer('water').water, readLayer('buildings').buildings).filter(([r]) => r.some((v, i) => i % 2 === 0 && Math.hypot(v - 5030, r[i + 1] + 2950) < 200));
const ashore = AFLOAT.filter(([x, z, long, wide, , turn = 6]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].some(([i, j]) => {
  const a = (turn * Math.PI) / 180, u = x + (i * long * Math.cos(a) + j * wide * Math.sin(a)) / 2, v = z + (j * wide * Math.cos(a) - i * long * Math.sin(a)) / 2;
  return !river.some(([r]) => pointInRing(u, v, r)) || river.flat().some((r) => { for (let k = 0; k < r.length; k += 2) if (distSqToSegment(u, v, r[k], r[k + 1], r[(k + 2) % r.length], r[(k + 3) % r.length]) < 1.7 ** 2) return true; return false; });
}));
check(river.length && AFLOAT.length === 9 && !ashore.length, `the ${AFLOAT.length} boats afloat by Utby's boat yard lie clear of the bank${ashore.map((b) => ` ${b[0]},${b[1]}`)}`);

settleHeights({ stats: {} }, houses);
const { entrances } = extruder.build({ THREE, heightAt: () => 0 }, houses, new Map());
// Homes whose look says where the door goes: a wall that is too short for the drawing, or a shed before it, leaves the house without one. Of a home in a row that to its garden counts too, as some have a porch built before the other;
// and where both sides are built on to, that of the one porch that two homes share, if it has one itself
const doorsAt = Array.from({ length: entrances.length / 2 }, (_, i) => [entrances[i * 2], entrances[i * 2 + 1]]);
const homes = houses.filter((b) => /^bergsjon(Lane|Yard|Row)|^utby(Hill(Cottage|Row|Low)|nas(Park|Yard|Old|Box)|North)/.test(b.look)), rows = houses.filter((b) => b.n), porches = houses.filter((b) => near(boxMiddle(b.r[0]), [5520.85, -3479.25]));
const twice = doorsAt.filter(([x, z], i) => west.some((h) => Math.hypot(x - h[0], z - h[1]) < 25) && doorsAt.some(([u, v], k) => k !== i && Math.hypot(x - u, z - v) < 1));
check(west.length > 15 && !twice.length, `no two doors in one place in the rows of western Sävedalen${twice.map((d) => ` ${d.map((v) => v.toFixed(1))}`)}`);
const off = (x, z, b) => { const ring = flatToXZArray(b.r[0]), n = ring.length; return Math.min(...Array.from({ length: n / 2 }, (_, i) => distSqToSegment(x, z, ring[2 * i], ring[2 * i + 1], ring[(2 * i + 2) % n], ring[(2 * i + 3) % n]))); };
const door = (b) => doorsAt.some(([x, z]) => off(x, z, b) < 0.01), against = (a, b) => b.r[0].some((_, i) => !(i % 2) && [0, 0.25, 0.5, 0.75].some((k) => { const r = b.r[0], n = r.length; return off((r[i] + (r[(i + 2) % n] - r[i]) * k) / 10, -(r[i + 1] + (r[(i + 3) % n] - r[i + 1]) * k) / 10, a) < 0.1; }));
const shutIn = homes.filter((b) => !door(b) && !porches.some((a) => door(a) && against(a, b)));
check(homes.length > 390 && !shutIn.length && rows.every((b) => homes.includes(b)), `${homes.length} cottages and homes in rows have a door${shutIn.map((b) => ` ${boxMiddle(b.r[0])} ${b.look}`)}`);

const rings = houses.map((b) => flatToXZArray(b.r[0])), covered = (x, z) => rings.some((ring) => pointInRing(x, z, ring));
const touches = (ring) => ring.some(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length], n = Math.ceil(Math.hypot(u - x, v - z)); return Array.from({ length: n }, (_, k) => k / n).some((t) => covered(x + (u - x) * t, z + (v - z) * t)); }); // every metre of its edge
for (const [place, toys, plots] of [['utbynas', 11, 11], ['utby-north', 2, 3], ['ostra-bergsjon', 4, 6]]) { // with more than so many
  const { COURTS, LINES = [], PLAY } = await import(`../src/yards/far/${place}.js`), ground = [...COURTS, ...LINES];
  const loose = PLAY.filter(([, x, z]) => covered(x, z) || !ground.some(([, ring]) => pointInRing(x, z, ring.flat())));
  check(PLAY.length > toys && !loose.length, `the ${PLAY.length} swings and climbing frames of ${place} stand on their sand${loose.map((p) => ` ${p.slice(0, 3)}`)}`);
  const indoors = ground.filter(([, ring]) => touches(ring));
  check(ground.length > plots && !indoors.length, `none of its ${ground.length} walks, playgrounds and pitches runs into a house${indoors.map(([, [p]]) => ` ${p.map(Math.round)}`)}`);
}

const toys = far('PLAY'), unmade = toys.filter(([sort, x, z, rot, luck, paint]) => !SORTS[sort] || !PAINTS[paint] || ![x, z, rot, luck].every(Number.isFinite));
check(toys.length > 150 && !unmade.length, `each of the ${toys.length} swings and climbing frames of all places has its sort and its paint: without one the yards round it are never made${unmade.map((p) => ` ${p}`)}`);
await vite.close();
process.exit(bad ? 1 : 0);
