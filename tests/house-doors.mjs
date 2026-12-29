// The doors of the hand-built houses (src/features/landmarks/) meet the ground: none hangs in the air without steps, none is half buried.
// Builds every house on the city's own terrain, as its worker does, and looks 40 cm before each door. So this also fails when new terrain moves the ground from under a house.
// No browser or build needed: node tests/house-doors.mjs
// run-all: 20 s
import { readFileSync, readdirSync } from 'node:fs';
import { createKit, modelSite, SEA } from '../src/core/landmark-kit.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { facade, isDoor, LIT, ROOM } from '../src/features/landmarks/facade.js';

const HANG = 0.35, BURIED = 0.25, UPSTAIRS = 2.2; // m: a high step, or a site cabin on its timbers; the threshold that a slope hides; higher than this it is a balcony's or a loft's
// What waits for whoever owns the house, or can't be better on its slope: file, a point of the city (x, z) within 1.5 m of the door or null for every door of that file, how far off it is at most (m), why.
const KNOWN = [
  ['garden-entrance.js', [534, 72], 1, 'hatch of the stable'],
  ['sjomanshuset.js', [-1733, 903], 0.45, 'slope'],
<<<<<<< HEAD
  ['old-pump-station.js', [1152, 1696], 1.1, 'right as it is: its `pits` lower the ground before it, which this test does not know'],
  ['gamla-matte.js', [926, 2413], 0.4, 'no step'],
=======
  ['avenyn-1.js', null, 0.5, 'two doors without steps'], ['avenyn-27.js', [505, 868], 1.3, 'yard door on a street that climbs'],
  ['old-pump-station.js', [1152, 1696], 1.1, 'right as it is: its `pits` lower the ground before it, which this test does not know'],
  // Set at a height above the sea before the ground there was corrected
  ['annedal-crossing.js', [-474, 1568], 1.1, 'floor of the church below the ground'],
  ['botanical-garden.js', [-1781, 2528], 0.8, 'villa too high at its porch'], ['gamla-matte.js', [926, 2413], 0.4, 'no step'],
>>>>>>> origin/main
  // Team B's
  ['alvsborgs-kyrka.js', [-4909, 3492], 0.3, 'slope'], ['buraskyrkan.js', [1326, 2887], 0.3, 'slope'],
  ['johannebergskyrkan.js', [796, 1808], 1.55, 'no steps yet'],
  ['childrens-hospital.js', [-706, 2252], 0.7, 'slope'], ['microtechnology.js', [520, 1778], 0.45, 'slope'], ['landala.js', [65, 1457], 0.7, 'slope'],
  ['fridkulla-terrace.js', null, 0.9, 'thirteen doors along a street that climbs'], ['sahlgrenska-life.js', [-518, 2664], 0.3, 'cabin on a building site'],
];

const DATA = new URL('../public/data/', import.meta.url), HOUSES = new URL('../src/features/landmarks/', import.meta.url);
const bytes = (name) => { const b = readFileSync(new URL(name, DATA)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const terrain = terrainField(JSON.parse(readFileSync(new URL('terrain.json', DATA))), await inflate(bytes('terrain.bin')), await inflate(bytes('terrain-fine.bin')));

/** Height of the model's highest surface at (x, z) below `lid`: its own steps, terrace or landing. */
function modelTop(pos, x, z, lid) {
  let top = -Infinity;
  for (let i = 0; i < pos.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = pos.subarray(i, i + 9), d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(d) < 1e-7) continue; // upright
    const s = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, t = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
    if (s < 0 || t < 0 || s + t > 1) continue;
    const y = s * ay + t * by + (1 - s - t) * cy;
    if (y < lid && y > top) top = y;
  }
  return top;
}

const kit = createKit(), wrong = [], broken = [], used = new Set();
let houses = 0, doors = 0;
for (const file of readdirSync(HOUSES).filter((f) => f.endsWith('.js')).sort()) {
  const { default: list } = await import(new URL(file, HOUSES));
  if (!Array.isArray(list)) continue; // a helper
  for (const b of list) {
    if (!b.build) continue;
    houses++;
    const [x, z] = b.origin ?? b.at, rot = ((b.heading ?? 0) * Math.PI) / 180, cos = Math.cos(rot), sin = Math.sin(rot);
    const world = (a, c) => [x + a * cos + c * sin, z - a * sin + c * cos], level = b.sea === undefined ? terrain.heightAt(...world(...(b.door ?? [0, 0]))) : b.sea - SEA, ground = (a, c) => terrain.heightAt(...world(a, c)) - level;
    const ring = [[-30, -30], [30, -30], [30, 30], [-30, 30]].flatMap(([a, c]) => world(a, c)), found = [];
    /** The house's own facade, that also notes its doors: a filled opening near the ground, of planks or panels. */
    const noting = (f) => { const draw = f.window; f.gates = []; f.bays = []; f.window = (...a) => { const o = a[7]; if (o && isDoor(o)) found.push(a); return draw.apply(f, a); }; return f; };
    let pos;
    try {
      const site = modelSite(kit, terrain.heightAt, x, z, rot, ring, (p, drop) => {
        const f = noting(facade(p, 1, b.hall ? LIT : ROOM)), build = () => b.build(p, f, drop, ground, 'standard');
        if (b.fine) modelSite(kit, terrain.heightAt, x, z, rot, ring, (q) => { f.fine = noting(facade(q, 2)); build(); f.fine.done(); }, () => level); else build();
        f.done();
      }, () => level);
      pos = site.geometry.attributes.position.array;
    } catch (e) { broken.push(`${b.name}: ${e.message}`); continue; }
    for (const [dx, dz, nx, nz, y, w] of found) {
      doors++;
      const before = (u, d) => [dx + nz * u + nx * d, dz - nx * u + nz * d], g = [-w / 2, 0, w / 2].map((u) => ground(...before(u, 0.4)));
      const buried = Math.max(...g) - y, hang = y - Math.max(g[1], modelTop(pos, ...before(0, 0.35), y + 0.4));
      if ((buried <= BURIED && hang <= HANG) || y - Math.max(...g) > UPSTAIRS) continue;
      const at = world(dx, dz), i = KNOWN.findIndex(([f, p, most]) => f === file && Math.max(buried, hang) <= most && (!p || Math.hypot(p[0] - at[0], p[1] - at[1]) < 1.5));
      if (i >= 0) used.add(i); else wrong.push(`${b.name} (${file}) at ${at.map(Math.round).join(', ')}: ${buried > BURIED ? `${buried.toFixed(2)} m under the ground` : `${hang.toFixed(2)} m over the ground, no step`}`);
    }
  }
}

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
check('every house can be built without a browser', houses > 500 && !broken.length, broken.join('; ') || `${houses} houses`);
check('no door hangs in the air or is buried: `threshold` in facade.js says where one has to begin', doors > 500 && !wrong.length, wrong.join('; ') || `${doors} doors, ${used.size} known`);
const over = KNOWN.filter((_, i) => !used.has(i));
check('KNOWN names no door that is right by now: delete its line', !over.length, over.map(([file, at]) => `${file} ${at ?? ''}`).join('; ') || `${KNOWN.length} lines`);
process.exit(failed ? 1 : 0);
