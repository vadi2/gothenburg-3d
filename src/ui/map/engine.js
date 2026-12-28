// Tile cache shared by every map view. Tiles come from a worker, so asking for one never blocks a frame;
// until it arrives the view shows the same spot from a coarser tile.
import { landBeyond } from '../../core/land-beyond.js';
import { packCity } from './pack.js';
import { createLabeller } from './labels.js';
import { LAND } from './kinds.js';
import { createTileRenderer, SCALES, TILE_PX } from './tiles.js';

const IN_FLIGHT = 4;   // few, so the queue always follows where the player is now
const KEEP = 24;       // idle tiles kept, ~1 MB each
const KEEP_OPEN = 128; // at most, while the big map is open, with those for its next move
const COARSEST = SCALES.at(-1);

export function createMapEngine(ctx) {
  const tiles = new Map();     // key -> { image, scale, i, j }, least recently used first
  const layouts = new Map();   // key -> labels for one zoom step
  const pending = new Set();
  const listeners = [];
  let theme = 'day';           // 'night' after dark: other tiles, same names
  let reach = null;            // how far the city goes, once it is packed: see pack.js
  let farStreets = [];         // beyond those of ctx.nearestRoad(): see `lanes` in pack.js
  let request = null;          // (job) => void once the city is packed
  // Landmark features remove the buildings they replace; the map still wants those footprints.
  const buildings = ctx.load('buildings').then((d) => d.buildings.slice());
  buildings.catch(() => {});   // start() reports it

  const tilesInFlight = () => { let n = 0; for (const k of pending) if (!k.startsWith('names')) n++; return n; };
  const keyOf = (scale, i, j) => `${scale}/${i}/${j}/${theme}`;

  function store(key, image) {
    const [scale, i, j] = key.split('/').map(Number);
    pending.delete(key);
    tiles.set(key, { image, scale, i, j });
    for (const fn of listeners) fn();
  }

  function storeLabels({ key, labels }) {
    pending.delete(key);
    layouts.set(key, labels);
    if (layouts.size > 12) layouts.delete(layouts.keys().next().value);
    for (const fn of listeners) fn();
  }

  /** Names to show at px CSS px per metre, for the whole city; [] until the worker has placed them. */
  let lastLabels = [];
  function labels(px) {
    // Half-octave steps, rounded down so names never crowd. The last set stays up while a new one is made.
    const q = 2 ** (Math.floor(Math.log2(px) * 2 + 1e-6) / 2), key = `names/${q}`;
    const hit = layouts.get(key);
    if (hit) lastLabels = hit;
    else if (request && !pending.has(key)) { pending.add(key); request({ key, px: q }); }
    return lastLabels;
  }

  async function start() {
    const beyond = (promise, name) => promise.catch((err) => { console.warn(`[map] without ${name}:`, err.message); return null; });
    const [roads, water, landuse, trees, far, rails, parks, land] = await Promise.all([...['roads', 'water', 'landuse'].map((n) => ctx.load(n)),
      ...['trees', 'far-houses', 'beyond-rails', 'far-parks'].map((n) => beyond(ctx.load(n), n)), beyond(landBeyond(), 'outskirts')]);
    const { lanes, ...city } = await packCity({ ...roads, ...water, ...landuse, buildings: await buildings, woods: trees?.woods, farHouses: far?.buildings, tracks: rails?.tracks, ponds: parks?.water, land });
    reach = city.reach; farStreets = lanes;
    for (const fn of listeners) fn();
    if (typeof Worker === 'function' && typeof OffscreenCanvas === 'function') {
      const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module', name: 'map' });
      worker.onmessage = ({ data }) => { if (data.labels) storeLabels(data); else store(data.key, data.bitmap); };
      worker.onerror = (e) => { request = () => {}; console.error('[map worker]', e.message); };
      worker.postMessage({ city }, Object.values(city).flatMap((a) => a?.buffer ?? []));
      request = (job) => worker.postMessage(job);
    } else {
      const render = createTileRenderer(city);
      const g = document.createElement('canvas').getContext('2d');
      const layout = createLabeller(city, (text, font) => { g.font = font; return g.measureText(text).width; });
      request = ({ key, scale, i, j, theme, px }) => setTimeout(() => {
        if (px) { storeLabels({ key, labels: layout(px) }); return; }
        const canvas = document.createElement('canvas');
        render(canvas, scale, i, j, theme);
        store(key, canvas);
      }, 0);
    }
  }

  function want(scale, i, j) {
    const key = keyOf(scale, i, j);
    if (!request || pending.has(key) || tilesInFlight() >= IN_FLIGHT) return;
    pending.add(key);
    request({ key, scale, i, j, theme });
  }

  function use(scale, i, j) {
    const key = keyOf(scale, i, j), t = tiles.get(key);
    if (t) { tiles.delete(key); tiles.set(key, t); }
    return t;
  }

  /** Keeps the `limit` tiles used last. The coarsest stay and do not count: after a look at the whole city they alone filled the store, and every new tile went at once, for good. */
  function tidy(limit = KEEP) {
    const idle = [...tiles].filter(([key, t]) => t.scale !== COARSEST || !key.endsWith(theme));
    for (const [key, t] of idle.slice(0, Math.max(0, idle.length - limit))) { tiles.delete(key); t.image.close?.(); }
  }

  /** The tiles of a scale that cover halfW and halfH metres round (x, z), those in the middle first. */
  function around(scale, x, z, halfW, halfH) {
    const span = TILE_PX / scale, ci = x / span - 0.5, cj = z / span - 0.5, found = [];
    for (let i = Math.floor((x - halfW) / span); i <= Math.floor((x + halfW) / span); i++)
      for (let j = Math.floor((z - halfH) / span); j <= Math.floor((z + halfH) / span); j++) found.push([i, j, Math.hypot(i - ci, j - cj)]);
    return found.sort((a, b) => a[2] - b[2]);
  }

  /**
   * Draw the city around world point (x, z). g's origin is that point, in CSS px.
   * px: CSS px per metre. halfW/halfH: metres to cover on each side. density: device px per CSS px.
   * ahead: once all is there, also get what the next pan or zoom will show.
   */
  function draw(g, x, z, px, halfW, halfH, density, ahead = false) {
    // The coarsest level that is still (nearly) sharp.
    const scale = SCALES.findLast((s) => s >= px * density * 0.75) ?? SCALES[0];
    const span = TILE_PX / scale, seam = 0.5 / px, wanted = around(scale, x, z, halfW, halfH), missing = [];
    const out = Math.max(1, px * density * 1.5 / scale); // zoomed out so many times, it is still these tiles, and `most` of them
    const most = (halfW * 2 * out / span + 1) * (halfH * 2 * out / span + 1);
    const limit = Math.max(KEEP, scale === COARSEST ? 0 : wanted.length * 2, ahead ? Math.min(KEEP_OPEN, most * 3.5) : 0);
    g.save();
    g.scale(px, px);
    for (const [i, j] of wanted) {
      const t = use(scale, i, j);
      if (t) g.drawImage(t.image, i * span - x, j * span - z, span + seam, span + seam);
      else missing.push([i, j]);
    }
    const coarse = [], half = [];
    for (const [i, j] of missing) {
      // Stand-in: the matching part of a coarser tile, and on it the sharper tiles that are there after zooming out.
      for (let s = scale / 2; s >= COARSEST; s /= 2) {
        const f = scale / s, pi = Math.floor(i / f), pj = Math.floor(j / f), t = use(s, pi, pj), q = TILE_PX / f;
        if (!t && s === COARSEST) coarse.push([s, pi, pj]); // cheap, and covers a lot
        else if (!t && f === 2) half.push([s, pi, pj]);     // a quarter of the work, and hardly blurred
        if (t) { g.drawImage(t.image, (i - pi * f) * q, (j - pj * f) * q, q, q, i * span - x, j * span - z, span + seam, span + seam); break; }
      }
      if (scale < SCALES[0]) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const t = use(scale * 2, i * 2 + a, j * 2 + b);
        if (t) g.drawImage(t.image, (i + a / 2) * span - x, (j + b / 2) * span - z, span / 2 + seam, span / 2 + seam);
      }
    }
    g.restore();
    for (const tile of [...coarse, ...half, ...missing.map(([i, j]) => [scale, i, j])]) want(...tile);
    if (ahead && !missing.length) {
      const next = around(scale, x, z, halfW + span / 2, halfH + span / 2).map(([i, j]) => [scale, i, j]);
      if (scale < SCALES[0]) next.push(...around(scale * 2, x, z, halfW * 0.72, halfH * 0.72).map(([i, j]) => [scale * 2, i, j]));
      if (scale > COARSEST) next.push(...around(scale / 2, x, z, halfW * out * 1.4, halfH * out * 1.4).map(([i, j]) => [scale / 2, i, j]));
      for (const tile of next.slice(0, limit - IN_FLIGHT)) if (!use(...tile)) want(...tile); // no more than are kept, or they would drive each other out for good
    }
    tidy(limit);
    return missing.length === 0;
  }

  /** The nearest street of the land round the city, as ctx.nearestRoad() gives those in it, or null. `along`: the way it runs, for ctx.land(). */
  function nearestFar(x, z, r) {
    let best = null, least = r * r;
    for (const { xz, width } of farStreets) for (let i = 0; i + 3 < xz.length; i += 2) {
      const ax = xz[i], az = xz[i + 1], dx = xz[i + 2] - ax, dz = xz[i + 3] - az, along = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      const px = ax + dx * along, pz = az + dz * along, d = (px - x) ** 2 + (pz - z) ** 2;
      if (d < least) { least = d; best = { x: px, z: pz, dist: Math.sqrt(d), along: Math.atan2(dx, dz), seg: { xz, width, name: '' } }; }
    }
    return best;
  }

  function setNight(on) {
    const next = on ? 'night' : 'day';
    if (next === theme) return;
    theme = next;
    for (const fn of listeners) fn();
  }

  return { start, draw, labels, nearestFar, tidy, setNight, get theme() { return theme; }, get reach() { return reach; }, get land() { return LAND[theme]; }, onTile: (fn) => listeners.push(fn) };
}
