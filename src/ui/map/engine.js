// Tile cache shared by every map view. Tiles come from a worker, so asking for one never blocks a frame;
// until it arrives the view shows the same spot from a coarser tile.
import { packCity } from './pack.js';
import { createTileRenderer, LAND, SCALES, TILE_PX } from './tiles.js';

const IN_FLIGHT = 4;   // few, so the queue always follows where the player is now
const KEEP = 24;       // idle tiles kept, ~1 MB each
const COARSEST = SCALES.at(-1);

export function createMapEngine(ctx) {
  const tiles = new Map();     // key -> { image, scale, i, j }, least recently used first
  const pending = new Set();
  const listeners = [];
  let request = null;          // (job) => void once the city is packed
  // Landmark features remove the buildings they replace; the map still wants those footprints.
  const buildings = ctx.load('buildings').then((d) => d.buildings.slice());
  buildings.catch(() => {});   // start() reports it

  const keyOf = (scale, i, j) => `${scale}/${i}/${j}`;

  function store(key, image) {
    const [scale, i, j] = key.split('/').map(Number);
    pending.delete(key);
    tiles.set(key, { image, scale, i, j });
    for (const fn of listeners) fn();
  }

  async function start() {
    const [roads, water, landuse] = await Promise.all(['roads', 'water', 'landuse'].map((n) => ctx.load(n)));
    const city = await packCity({ ...roads, ...water, ...landuse, buildings: await buildings });
    if (typeof Worker === 'function' && typeof OffscreenCanvas === 'function') {
      const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module', name: 'map' });
      worker.onmessage = ({ data }) => store(data.key, data.bitmap);
      worker.onerror = (e) => { request = () => {}; console.error('[map worker]', e.message); };
      worker.postMessage({ city }, Object.values(city).map((a) => a.buffer));
      request = (job) => worker.postMessage(job);
    } else {
      const render = createTileRenderer(city);
      request = ({ key, scale, i, j }) => setTimeout(() => {
        const canvas = document.createElement('canvas');
        render(canvas, scale, i, j);
        store(key, canvas);
      }, 0);
    }
  }

  function want(scale, i, j) {
    const key = keyOf(scale, i, j);
    if (!request || pending.has(key) || pending.size >= IN_FLIGHT) return;
    pending.add(key);
    request({ key, scale, i, j });
  }

  function use(scale, i, j) {
    const key = keyOf(scale, i, j), t = tiles.get(key);
    if (t) { tiles.delete(key); tiles.set(key, t); }
    return t;
  }

  /**
   * Draw the city around world point (x, z). g's origin is that point, rotated as the caller likes, in CSS px.
   * px: CSS px per metre. halfW/halfH: metres to cover on each side. density: device px per CSS px.
   */
  function draw(g, x, z, px, halfW, halfH, density) {
    // The coarsest level that is still (nearly) sharp.
    const scale = SCALES.findLast((s) => s >= px * density * 0.75) ?? SCALES[0];
    const span = TILE_PX / scale, seam = 0.5 / px, ci = x / span - 0.5, cj = z / span - 0.5;
    const wanted = [];
    for (let i = Math.floor((x - halfW) / span); i <= Math.floor((x + halfW) / span); i++)
      for (let j = Math.floor((z - halfH) / span); j <= Math.floor((z + halfH) / span); j++) wanted.push([i, j, Math.hypot(i - ci, j - cj)]);
    wanted.sort((a, b) => a[2] - b[2]);
    g.save();
    g.scale(px, px);
    const missing = [];
    for (const [i, j] of wanted) {
      const t = use(scale, i, j);
      if (t) g.drawImage(t.image, i * span - x, j * span - z, span + seam, span + seam);
      else missing.push([i, j]);
    }
    for (const [i, j] of missing) {
      // Stand-in: the matching part of a coarser tile.
      for (let s = scale / 2; s >= COARSEST; s /= 2) {
        const f = scale / s, pi = Math.floor(i / f), pj = Math.floor(j / f), t = use(s, pi, pj), q = TILE_PX / f;
        if (t) { g.drawImage(t.image, (i - pi * f) * q, (j - pj * f) * q, q, q, i * span - x, j * span - z, span + seam, span + seam); break; }
        if (s === COARSEST) want(s, pi, pj); // cheap, and covers a lot
      }
      want(scale, i, j);
    }
    g.restore();
    const limit = Math.max(KEEP, wanted.length * 2);
    for (const [key, t] of tiles) {
      if (tiles.size <= limit) break;
      if (t.scale === COARSEST) continue; // the whole city is a handful of these
      tiles.delete(key); t.image.close?.();
    }
    return missing.length === 0;
  }

  return { start, draw, land: LAND, onTile: (fn) => listeners.push(fn) };
}
