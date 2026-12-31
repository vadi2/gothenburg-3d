// Step one of paved_slopes.py: every square metre in the inner city between a street and the front of a house where the game turned the paving to grass because the ground
// slopes (pavedAt in src/core/terrain-mesh.js). Writes [x, z, slope] to standard output, one JSON list; slope: m of rise per m.
import { readFileSync } from 'node:fs';
import { distSqToSegment, flatToXZArray, inRings, pointInRing, ringBounds } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';
import { Grid } from '../src/core/spatial.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { DISTRICTS } from '../src/ui/map/districts.js';

const [X0, Z0, X1, Z1] = [-1500, -200, 1600, 1800]; // m, the inner city
const STRIP = 14;      // m from the street to the house, at most
const GRASS = 0.75;    // how paved the ground is there, at most: from here on grass comes through (terrain.js)
const TOWN = 0.5;      // how paved it is without the slope, at least
const LAWNS = /grass|garden|park|wood|forest|scrub|cemetery|pitch|play|gravel|water|sand|rock/;
const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'cycleway']);
const TEAM_B = new Set(['Johanneberg', 'Landala', 'Landala Egnahem', 'Norra Guldheden', 'Guldheden', 'Änggården', 'Krokslätt', 'Skår', 'Överås']); // its grounds are its own: CLAUDE.md, "Two teams"

const data = new URL('../public/data/', import.meta.url), layer = (name) => JSON.parse(readFileSync(new URL(`${name}.json`, data)));
const packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const T = terrainField(layer('terrain'), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const houses = new Grid(20), walls = new Grid(20), streets = new Grid(30), lawns = new Grid(60);
const areaIn = (grid, rings) => { const b = ringBounds(rings[0]); grid.insert(inRings(rings), b.minx, b.minz, b.maxx, b.maxz); };
const lineIn = (grid, line, reach, half = 0) => {
  for (let i = 0; i + 3 < line.length; i += 2) {
    const [a, b, c, d] = line.slice(i, i + 4);
    grid.insert([a, b, c, d, half], Math.min(a, c) - reach, Math.min(b, d) - reach, Math.max(a, c) + reach, Math.max(b, d) + reach);
  }
};
const from = (grid, x, z) => grid.at(x, z).reduce((d, [a, b, c, e, half]) => Math.min(d, Math.sqrt(distSqToSegment(x, z, a, b, c, e)) - half), Infinity);
for (const { r } of layer('buildings').buildings) {
  const rings = r.map(flatToXZArray);
  areaIn(houses, rings);
  for (const ring of rings) lineIn(walls, [...ring, ring[0], ring[1]], STRIP);
}
for (const s of layer('roads').segments) if (s.t === 'road' && !PATHS.has(s.c) && !s.tu && !s.br) { const half = roadWidth(s) / 2; lineIn(streets, flatToXZArray(s.p), half + STRIP, half); }
for (const { c, r } of layer('landuse').landuse) if (LAWNS.test(c)) areaIn(lawns, r.map(flatToXZArray));
const theirs = (x, z) => TEAM_B.has(DISTRICTS.find(([, ring]) => pointInRing(x, z, ring))?.[0]);

const out = [], up = [0, 1, 0];
for (let x = X0 + 0.5; x < X1; x++) for (let z = Z0 + 0.5; z < Z1; z++) {
  const paved = T.pavedAt(x, z), flat = T.mappedAt(x, z);
  if (paved >= GRASS || flat < TOWN || flat - paved < 0.1) continue;
  const street = from(streets, x, z);
  if (street < 0 || street + from(walls, x, z) >= STRIP || houses.at(x, z).some((within) => within(x, z)) || lawns.at(x, z).some((within) => within(x, z)) || theirs(x, z)) continue;
  T.normalAt(x, z, up, 0);
  out.push([x, z, +(Math.hypot(up[0], up[2]) / up[1]).toFixed(2)]);
}
console.log(JSON.stringify(out));
