// Houses by the square, as src/core/near-pieces.js keeps them in files: for features/buildings.js and features/eastern-estates.js.
import { shapeOf } from '../core/near-pieces.js';
import { markTall } from '../core/tall-fog.js';
import { tileOf } from './extrude.js';
import { toGeometry } from './tile-buffer.js';

const AROUND = 1500; // dm round a square: no house further away has a say in how those within it look

/** The squares of these houses, in the order of the extruder's tiles. */
export const keysOf = (houses) => [...new Set(houses.map(tileOf))];

/** Those of `all` that decide how the houses `within` a square look, themselves included. A long one may have a say with its far end. */
export function around(within, all) {
  const corners = within.flatMap((b) => b.r[0]);
  const [e0, e1, n0, n1] = [0, 1].flatMap((k) => { const at = corners.filter((v, i) => i % 2 === k); return [Math.min(...at) - AROUND, Math.max(...at) + AROUND]; });
  return all.filter(({ r: [ring] }) => ring.some((e, i) => i % 2 === 0 && e >= e0 && e <= e1 && ring[i + 1] >= n0 && ring[i + 1] <= n1));
}

/** A tile of the extruder as a file has it, also with the heights by which tall houses stay in view. */
export function finishTile({ THREE, heightAt }, tile) {
  const geometry = toGeometry(THREE, tile), marking = markTall(geometry, new THREE.Matrix4(), heightAt);
  while (!marking.next().done);
  return shapeOf(geometry);
}
