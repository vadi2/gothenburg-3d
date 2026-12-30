// Small buildings that a drive runs straight into are garages, also where the map calls them sheds or nothing at all: the game gives a garage a gate, nearly always
// on the side of its drive, and any other small building a narrow door on some long side, so that the drive ended at a blank wall.
// Run after every script that puts up houses or lays drives. Running it twice changes nothing.
// Usage: node pipeline/drive_garages.mjs [public/data] [--dry]
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { DISTRICTS } from '../src/ui/map/districts.js';
import { settleHeights } from '../src/buildings/classify.js';
import { pointInRing } from '../src/core/geo.js';
import { orient, signedArea } from '../src/buildings/shapes.js';
import { readLayer } from '../tests/lib/sense.mjs';

const AREA = [12, 45], TALL = 36;   // m², dm
const WIDE = 2.4, DEEP = 4;         // m, at least: the wall with the gate, and the room behind it for a car
const SHORT = 8, BACK = 3;          // m: a drive may end this far before the wall, or this far behind it
const CELL = 100;                   // dm
const KNOWN = new Set(['garages', 'carport', 'roof', 'shelter', 'service', 'kiosk', 'toilets', 'greenhouse', 'transformer_tower']);
// Team B's ground (docs/team-b.md): houses there are left as they are.
const THEIRS = new Set(['Johanneberg', 'Landala', 'Landala Egnahem', 'Norra Guldheden', 'Guldheden', 'Änggården', 'Krokslätt', 'Överås', 'Kärralund', 'Kålltorp', 'Torpa', 'Björkekärr',
  'Högsbotorp', 'Högsbohöjd', 'Grimmered', 'Brunnsbo', 'Slätta Damm', 'Härlanda', 'Skår', 'Kallebäck']);
const ours = (x, z) => {
  const [name] = DISTRICTS.find(([, ring]) => pointInRing(x, z, ring)) ?? [];
  return z > -2538 && x > -3973 && (name ? !THEIRS.has(name) : z < 2500 && x < 3759);
};

/** The small buildings that a drive runs into, with the corner in the outline where the wall it meets begins: a Map. They need their heights and looks (settleHeights). */
export function driveEnds(buildings, segments) {
  const uses = new Map(), cells = new Map(), found = new Map();
  for (const { p } of segments) for (let i = 0; i < p.length; i += 2) uses.set(`${p[i]},${p[i + 1]}`, (uses.get(`${p[i]},${p[i + 1]}`) ?? 0) + 1);
  for (const b of buildings) {
    const xs = b.r[0].filter((_, i) => i % 2 === 0), ys = b.r[0].filter((_, i) => i % 2);
    for (let i = Math.floor(Math.min(...xs) / CELL); i <= Math.max(...xs) / CELL; i++) for (let k = Math.floor(Math.min(...ys) / CELL); k <= Math.max(...ys) / CELL; k++) {
      const key = `${i},${k}`;
      cells.get(key)?.push(b) ?? cells.set(key, [b]);
    }
  }
  for (const { p, sc } of segments) {
    if (sc !== 'driveway') continue;
    for (const [a, b] of [[0, 2], [p.length - 2, p.length - 4]]) {
      if (uses.get(`${p[a]},${p[a + 1]}`) > 1) continue; // it goes on from here
      const l = Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1]), u = (p[a] - p[b]) / l, v = (p[a + 1] - p[b + 1]) / l, x = p[a] / 10 - u * BACK, y = p[a + 1] / 10 - v * BACK;
      const near = new Set([-1, 0, 1].flatMap((i) => [-1, 0, 1].flatMap((k) => cells.get(`${Math.floor(p[a] / CELL) + i},${Math.floor(p[a + 1] / CELL) + k}`) ?? [])));
      const first = [...near].map((o) => [o, meets(o, x, y, u, v)]).filter(([, hit]) => hit).sort(([, q], [, w]) => q.far - w.far)[0];
      if (first && first[1].far <= BACK + SHORT && fits(...first)) found.set(first[0], first[1].wall);
    }
  }
  return found;
}

/** The first wall that the ray from (x, y) along (u, v) runs into from outside: how far it is, where it begins in orient(ring) and its width (m), and how squarely the ray meets it (-1: straight on). */
function meets(b, x, y, u, v) {
  const r = orient(b.r[0], true), n = r.length;
  let best = null;
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], wide = Math.hypot(dx, dy), into = (u * dy - v * dx) / wide;
    if (into >= 0) continue;
    const far = ((r[i] - x) * dy - (r[i + 1] - y) * dx) / wide / into, along = ((x + u * far - r[i]) * dx + (y + v * far - r[i + 1]) * dy) / wide;
    if (far >= 0 && along >= 0 && along <= wide && !(best?.far < far)) best = { far, wall: i, wide, into };
  }
  return best;
}

/** Is it a garage, or could it be one: small, without a front of its own, with room for a car behind that wall, and not met at a slant? A piece of a larger house (`wa`) stays one with it. */
function fits(b, { wide, into }) {
  const area = signedArea(orient(b.r[0], true));
  return !KNOWN.has(b.c) && !b.look && !b.mh && !b.open && !b.n && !b.wa && b.r.length === 1 && b.h <= TALL && area >= AREA[0] && area <= AREA[1] && wide >= WIDE && area / wide >= DEEP && into < -0.7
    && ours(b.r[0][0] / 10, -b.r[0][1] / 10);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const folder = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'public/data';
  const data = readLayer('buildings', folder), { segments } = readLayer('roads', folder), { buildings } = structuredClone(data);
  settleHeights({ stats: {} }, buildings);
  const found = [...driveEnds(buildings, segments).keys()].filter((b) => b.c !== 'garage').map((b) => buildings.indexOf(b));
  for (const i of found) { data.buildings[i].c = 'garage'; console.log(data.buildings[i].r[0].slice(0, 2).map((v, k) => (k ? -v : v) / 10).join(' ')); }
  console.log(`${found.length} small buildings at the end of a drive are garages now`);
  if (found.length && !process.argv.includes('--dry')) {
    writeFileSync(`${folder}/buildings.json`, JSON.stringify(data));
    execFileSync('python3', ['-I', 'pipeline/pack.py', folder], { stdio: 'inherit' });
  }
}
