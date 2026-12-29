// Where low humps of bare rock come through the lawns between the houses, as nearly everywhere in the hilly parts of
// Gothenburg. That there is rock under the lawn is true (the survey's soil map, pipeline/build_bedrock.py); the single humps are invented, but for those of placed-rocks.js.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { PLACED } from './placed-rocks.js';
import { outline, SORTS } from './rock-models.js';

const CELL = 13;                 // m; at most one hump, with its small neighbours, in each square of this size
const SHARE = 0.5;               // of the squares on rock
const SIZES = [4.6, 3.5, 2.6, 1.8, 1.2]; // m, half the length: the largest that has room
const HOUSE = [9, 17, 26];       // m; a house within this makes the lawn a yard
const RISE = 12;                 // m; rock shows where the ground is higher than this far around
const TOWN = 700;                // m from Gustaf Adolfs torg: closer in there is only paving
const CLEAR = 1.1;               // m from the foot of a hump to a path, in all directions
const RING = 8;                  // corners of the outline that the bike bumps into

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator: pauses often. Returns [{ x, z, s, rot, sort }]. free(x, z, room): lawn with nothing on it; crowded(x, z, r): planted within r. */
export function* placeRocks(ctx, bedrock, { free, crowded, skip, occupy }) {
  const areas = new Grid(60), out = [];
  for (const { r } of bedrock) {
    const rings = r.map(flatToXZArray), b = [Infinity, Infinity, -Infinity, -Infinity], o = rings[0];
    for (let i = 0; i < o.length; i += 2) { b[0] = Math.min(b[0], o[i]); b[1] = Math.min(b[1], o[i + 1]); b[2] = Math.max(b[2], o[i]); b[3] = Math.max(b[3], o[i + 1]); }
    areas.insert({ rings, box: b }, ...b);
    yield;
  }
  const onRock = (x, z) => areas.at(x, z).some(({ rings, box: b }) => x > b[0] && x < b[2] && z > b[1] && z < b[3] && pointInRing(x, z, rings[0]) && !rings.slice(1).some((h) => pointInRing(x, z, h)));
  const house = (x, z) => HOUSE.some((r) => [0, 1, 2, 3, 4, 5, 6, 7].some((k) => ctx.blockedAt(x + r * Math.cos(k * 0.785 + r), z + r * Math.sin(k * 0.785 + r))?.kind === 'building'));
  /** Room for a hump of half-length s: its middle, its foot and halfway out. */
  const fits = (x, z, s, rot, sort) => {
    if (crowded(x, z, s * 0.8 + 0.6)) return false;
    for (const [far, n] of [[0, 1], [0.55, 5], [1, s > 2 ? 12 : 8]]) for (let k = 0; k < n; k++) {
      const [px, pz] = spot(x, z, s * far, rot, sort, (6.283 * k) / n);
      if (!free(px, pz, CLEAR) || crowded(px, pz, 1.1)) return false;
    }
    return true;
  };
  const add = (x, z, s, rot, sort) => {
    out.push({ x, z, s, rot, sort });
    for (let r = 0; r < s; r += 0.9) for (let k = 0; k < (r ? 9 : 1); k++) occupy(...spot(x, z, r, rot, sort, 0.698 * k));
    makeSolid(ctx, out.at(-1));
  };
  for (const rock of PLACED) add(...rock);
  const seen = new Set();
  for (const { box: b } of new Set([...areas.map.values()].flat())) {
    for (let j = Math.floor(b[1] / CELL); j <= b[3] / CELL; j++) {
      for (let i = Math.floor(b[0] / CELL); i <= b[2] / CELL; i++) {
        const id = i * 65536 + j;
        if (seen.has(id)) continue;
        seen.add(id);
        const x = (i + 0.15 + 0.7 * hash(i, j, 81)) * CELL, z = (j + 0.15 + 0.7 * hash(i, j, 82)) * CELL;
        if (Math.hypot(x, z) < TOWN || skip(x, z)) continue;
        const h = ctx.heightAt(x, z), rise = h - (ctx.heightAt(x - RISE, z) + ctx.heightAt(x + RISE, z) + ctx.heightAt(x, z - RISE) + ctx.heightAt(x, z + RISE)) / 4;
        if (hash(i, j, 83) > SHARE + rise * 0.6 || !free(x, z, CLEAR) || !onRock(x, z) || !house(x, z)) continue;
        // The ice came from the north-east: the long side lies that way, the broken end in the south-west.
        const rot = 0.8 + 0.9 * (hash(i, j, 84) - 0.5), sort = Math.floor(hash(i, j, 85) * 0.999 * SORTS.length), k = 0.88 + 0.24 * hash(i, j, 86);
        const s = SIZES.slice(Math.floor(hash(i, j, 87) ** 1.5 * 3)).find((v) => fits(x, z, v * k, rot, sort));
        if (!s) continue;
        add(x, z, s * k, rot, sort);
        for (let q = 0; q < 3; q++) { // small ones beside it: the same rock comes up again
          const a = 6.283 * hash(i + q, j, 88), t = (0.55 + 0.9 * hash(i, j + q, 89)) * (s > 2 ? 1 : 0.6), far = s * k + t + 0.3 + 1.6 * hash(i, j - q, 90), px = x + Math.cos(a) * far, pz = z + Math.sin(a) * far, kin = (sort + q + 1) % SORTS.length;
          if (hash(i - q, j, 91) < 0.55 && fits(px, pz, t, rot + 0.3 * (q - 1), kin)) add(px, pz, t, rot + 0.3 * (q - 1), kin);
        }
      }
      yield;
    }
  }
  return out;
}

/** Nobody rides through a hump. */
export function makeSolid(ctx, { x, z, s, rot, sort }) {
  const ring = new Float64Array(2 * RING);
  for (let k = 0; k < RING; k++) ring.set(spot(x, z, s * 0.86, rot, sort, (6.283 * k) / RING), 2 * k);
  ctx.addCollider(ring, 'rock');
}

/** The place at angle a and r metres (along the long side) from the middle of a hump. */
function spot(x, z, r, rot, sort, a) {
  const [u, v] = outline(sort, a), c = Math.cos(rot), s = Math.sin(rot);
  return [x + r * (c * u + s * v), z + r * (c * v - s * u)];
}
