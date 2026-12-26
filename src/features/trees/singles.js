// The trees beyond the edge of the map that stand outside woods, surveyed by the city or seen from space: public/data/far-trees.bin, see pipeline/far_trees.py.
import { inflate } from '../../core/unpack.js';
import { Grid } from '../../core/spatial.js';

const LOW = [3.2, 2.2]; // m: a tree too low to be seen from space, and by how much more it may grow
const ROOM = 7;         // m between such a tree and one that is made up
const PARK = [45, 4];   // m, trees: where so many surveyed ones stand so near, the ground has been surveyed, and nothing is made up

/** The file, inflated -> [{ x, z, high (m, 0 if not known), needle, surveyed }]. */
export function readTrees(buffer) {
  const bytes = new Uint8Array(buffer), n = new DataView(buffer).getUint32(0, true);
  if (n > bytes.length / 4) throw new Error('not a list of trees'); // four bytes each at least
  let at = 4;
  const next = () => { let v = 0, shift = 0, b; do { b = bytes[at++]; v |= (b & 127) << shift; shift += 7; } while (b > 127); return v; };
  const steps = () => { let v = 0; return Array.from({ length: n }, () => { const s = next(); return (v += s >>> 1 ^ -(s & 1)) / 2; }); };
  const x = steps(), z = steps(), high = Array.from({ length: n }, next);
  return x.map((v, i) => { const sort = next(); return { x: v, z: z[i], high: high[i], needle: sort === 1, surveyed: sort < 2 }; });
}

export async function singleTrees() {
  const res = await fetch(`${import.meta.env.BASE_URL}data/far-trees.bin`, { priority: 'low', signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(res.status);
  return readTrees(await inflate(await res.arrayBuffer()));
}

/** Its height, m. lot: 0..1 */
export const heightOf = ({ high }, lot) => (high ? high * (0.92 + lot * 0.16) : LOW[0] + lot * LOW[1]);

/** Small trees in gardens are on no map and too low to be seen from space. Gives a function: may one be made up here? */
export function gapsBetween(list) {
  const grid = new Grid(24), [far, many] = PARK;
  for (const t of list) grid.insert(t, t.x, t.z, t.x, t.z);
  return (x, z) => {
    let known = 0;
    for (const t of grid.near(x, z, far)) {
      const d = Math.hypot(t.x - x, t.z - z);
      if (d < ROOM || (t.surveyed && d < far && ++known === many)) return false;
    }
    return true;
  };
}
