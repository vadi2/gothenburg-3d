// The balconies on the south fronts along Västra Sannegårdskajen and the solar panels on two of its roofs (src/buildings/districts/sannegard-balconies.js):
// each stack stands on a wall of its house, inside its ends, clear of the next one and of every entrance; the panels lie on the top floor. No browser.
// Usage: node tests/sannegard-quay.mjs
// run-all: 10 s
import { readFileSync } from 'node:fs';
import * as THREE from 'three';

globalThis.location = { search: '' }; // passages.js reads the address
const { extruder } = await import('../src/buildings/extrude.js');
const { LOOKS, settle } = await import('../src/buildings/districts/sannegard.js'), { DOORS, SOUTH_FRONTS } = await import('../src/buildings/districts/sannegard-balconies.js');
const { besideDoors } = await import('../src/buildings/districts/balcony-stacks.js'), { inside, orient, toSegment } = await import('../src/buildings/shapes.js');
let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };

const all = JSON.parse(readFileSync('public/data/buildings.json', 'utf8')).buildings;
settle(all, () => 0);
const houses = all.filter((b) => LOOKS[b.look]?.dress === SOUTH_FRONTS), ringOf = (b) => orient(b.r[0], true); // east and north, m
check(houses.length === 9, `${houses.length} houses with these fronts`);

/** The walls of all of them, each with its outward normal. */
const walls = houses.flatMap((b) => { const r = ringOf(b); return r.flatMap((x, i) => {
  if (i % 2) return [];
  const k = (i + 2) % r.length, y = r[i + 1], long = Math.hypot(r[k] - x, r[k + 1] - y), ux = (r[k] - x) / long, uy = (r[k + 1] - y) / long;
  return [{ x, y, ux, uy, long, stacks: [] }];
}); });
/** Metres along a wall and out from it. */
const on = ({ x, y, ux, uy }, east, north) => [(east - x) * ux + (north - y) * uy, (east - x) * uy - (north - y) * ux];
const { tiles, entrances } = extruder.build({ THREE, heightAt: () => 0 }, houses, new Map()), doors = Array.from({ length: entrances.length / 2 }, (_, i) => [entrances[2 * i], -entrances[2 * i + 1]]);
const lost = [], moved = [];
for (const { to, at: [[east, north]], n = 1, w, gap = 0 } of SOUTH_FRONTS.stacks) {
  const wide = n * w + (n - 1) * gap, wall = walls.find((q) => { const [u, out] = on(q, east, north); return q.uy * to[0] - q.ux * to[1] > 0.8 && Math.abs(out) < 0.5 && u > wide / 2 - 0.6 && u < q.long - wide / 2 + 0.6; });
  if (!wall) { lost.push([east, north]); continue; }
  const listed = on(wall, east, north)[0] - wide / 2, middles = doors.map((d) => on(wall, ...d)).filter(([u, out]) => u > 0 && u < wall.long && Math.abs(out) < 0.5).map(([u]) => u);
  const s = besideDoors(listed, wide, wall.long, middles);
  if (Math.abs(s - listed) > 1.2) moved.push([east, north]);
  wall.stacks.push([s, s + wide, east, north]);
}
const say = (list) => list.map((p) => ` ${p.map(Math.round)}`).join('');
check(SOUTH_FRONTS.stacks.length > 50 && !lost.length, `each of the ${SOUTH_FRONTS.stacks.length} stacks of balconies has its wall${say(lost)}`);
check(!moved.length, `none stands more than 1.2 m from its place in the photo to leave an entrance free${say(moved)}`);
const tight = walls.flatMap(({ stacks }) => stacks.sort((a, b) => a[0] - b[0]).filter(([a], i) => i && a < stacks[i - 1][1] - 0.11));
check(!tight.length, `none stands in the next one${say(tight.map((q) => q.slice(2)))}`);

// What is drawn before an entrance: a corner of a piece, or a piece right across it, at the height of a person
const covered = new Set();
for (const { position: p, index } of tiles) for (let i = 0; i < index.length; i += 3) {
  const three = [0, 1, 2].map((k) => index[i + k] * 3), low = Math.min(...three.map((v) => p[v + 1])), high = Math.max(...three.map((v) => p[v + 1]));
  if (high < 1 || low > 1.8) continue;
  for (const d of doors) {
    if (Math.abs(p[three[0]] - d[0]) > 12 || Math.abs(p[three[0] + 2] + d[1]) > 12) continue;
    const wall = walls.find((q) => { const [u, out] = on(q, ...d); return u > 0 && u < q.long && Math.abs(out) < 0.3; });
    if (!wall) continue;
    const [m] = on(wall, ...d), flat = three.map((v) => on(wall, p[v], -p[v + 2]));
    if (flat.every(([, out]) => out > 0.01 && out < 0.06) && Math.min(...flat.map(([u]) => u)) < m + 0.6 && Math.max(...flat.map(([u]) => u)) > m - 0.6) covered.add(d);
  }
}
check(doors.length >= houses.length && !covered.size, `none of the ${doors.length} entrances has a balcony's wall or window before it${say([...covered])}`);
const missing = DOORS.filter(([x, z]) => !doors.some(([east, north]) => Math.hypot(east - x, north + z) < 1.6));
check(!missing.length, `the ${DOORS.length} entrances that the photo shows are there${missing.map((p) => ` ${p.map(Math.round)}`)}`);

for (const name of ['quayOrangeSouth', 'quayOrangeBend']) {
  const house = houses.find((b) => b.look === name), outer = ringOf(house), { tower: { ring, h }, solar: { at } } = LOOKS[name], up = at[0][5];
  const on = (x, y) => inside(outer, x, y) || outer.some((v, i) => i % 2 === 0 && toSegment(x, y, v, outer[i + 1], outer[(i + 2) % outer.length], outer[(i + 3) % outer.length]) < 0.1);
  check(house.h / 10 + up === h && h < 13.5 && ring.every((x, i) => i % 2 || on(x, ring[i + 1])), `${name}: the top floor stands on the house`);
  const over = at.filter(([x0, z0, x1, z1, wide]) => {
    const long = Math.hypot(x1 - x0, z1 - z0), vx = (-(z1 - z0) / long) * wide / 2, vz = ((x1 - x0) / long) * wide / 2;
    return [[x0, z0], [x1, z1]].some(([x, z]) => [-1, 1].some((s) => !inside(ring, x + s * vx, -(z + s * vz))));
  });
  check(!over.length, `${name}: ${at.length} fields of solar panels, all on it${over.map((f) => ` ${f}`)}`);
}
process.exit(bad ? 1 : 0);
