// The doors of the hand-built houses (src/features/landmarks/) meet the ground: none hangs in the air without steps, none is half buried.
// Builds every house on the city's own terrain, as its worker does, and looks 40 cm before each door. So this also fails when new terrain moves the ground from under a house.
// No browser or build needed: node tests/house-doors.mjs
// run-all: 20 s
import { readFileSync, readdirSync } from 'node:fs';
import { createKit, modelSite } from '../src/core/landmark-kit.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { facade, LIT, ROOM } from '../src/features/landmarks/facade.js';

const HANG = 0.35, BURIED = 0.25; // m: a high step, or a site cabin on its timbers; and the threshold that a slope hides
// What is meant to be so, or waits for whoever owns the house: file, a point of the city (x, z) within 1.5 m of the door, why. No point: every door of that file.
const KNOWN = [
  ['barken.js', [-1095, 981], 'cabin on a cabin, building site'], ['villa-ideborg.js', [-879, 1245], 'opens onto the terrace of the house beside it'],
  ['garden-entrance.js', [534, 72], 'hatch of the stable'],
  ['klippan-chapel.js', [-3403, 1795], 'the rock is 2 m higher in the new terrain than under the model'], ['klippan-houses.js', [-3390, 1766], 'the same rock'],
  ['gamla-matte.js', [926, 2413], 'the street before the porch lies far lower; its stair is not built'], ['sjomanshuset.js', [-1733, 903], 'slope'],
  // Team B's
  ['childrens-hospital.js', [-706, 2252], 'slope'], ['microtechnology.js', [520, 1778], 'slope'],
  ['botanical-pavilion.js', [-665, 2931], 'no steps yet'], ['botanical-pavilion.js', [-645, 2932], 'no steps yet'], ['botanical-pavilion.js', [-644, 2927], 'no steps yet'], ['botanical-pavilion.js', [-655, 2937], 'no steps yet'],
  ['sahlgrenska-life.js', [-518, 2664], 'cabin on a building site'], ['alvsborgs-kyrka.js', [-4905, 3509], 'slope'], ['buraskyrkan.js', [1326, 2887], 'slope'],
  ['johannebergskyrkan.js', [796, 1808], 'no steps yet'], ['fridkulla-terrace.js', null, 'fifteen doors along a street that climbs'],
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
    const world = (a, c) => [x + a * cos + c * sin, z - a * sin + c * cos], level = terrain.heightAt(...world(...(b.door ?? [0, 0]))), ground = (a, c) => terrain.heightAt(...world(a, c)) - level;
    const ring = [[-30, -30], [30, -30], [30, 30], [-30, 30]].flatMap(([a, c]) => world(a, c)), found = [];
    /** The house's own facade, that also notes its doors: a filled opening near the ground, of planks or panels. */
    const noting = (f) => { const draw = f.window; f.gates = []; f.bays = []; f.window = (...a) => { const o = a[7]; if (o?.glass && a[4] < 4 && (o.door || o.planks || o.panes || o.bar === o.glass)) found.push(a); return draw.apply(f, a); }; return f; };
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
      if (buried <= BURIED && hang <= HANG) continue;
      const at = world(dx, dz), i = KNOWN.findIndex(([f, p]) => f === file && (!p || Math.hypot(p[0] - at[0], p[1] - at[1]) < 1.5));
      if (i >= 0) used.add(i); else wrong.push(`${b.name} (${file}) at ${at.map(Math.round).join(', ')}: ${buried > BURIED ? `${buried.toFixed(2)} m under the ground` : `${hang.toFixed(2)} m over the ground, no step`}`);
    }
  }
}

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
check('every house can be built without a browser', houses > 500 && !broken.length, broken.join('; ') || `${houses} houses`);
check('no door hangs in the air or is buried: `threshold` in facade.js says where one has to begin', doors > 500 && !wrong.length, wrong.join('; ') || `${doors} doors, ${used.size} known`);
KNOWN.forEach(([file, at, why], i) => { if (!used.has(i)) console.log(`     no longer needed in KNOWN: ${file} ${at ?? ''} (${why})`); });
process.exit(failed ? 1 : 0);
