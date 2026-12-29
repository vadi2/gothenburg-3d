// Plain geometry for questions about the whole map: which share of a building stands on streets, rails, water or another
// building? Used by tests/city-sense.mjs and pipeline/clear_streets.mjs. Reads the data and the widths the game uses; draws nothing.
import { readFileSync } from 'node:fs';
import { distSqToSegment, flatToXZArray, pointInRing, ringBounds, ringTester } from '../../src/core/geo.js';
import { Grid } from '../../src/core/spatial.js';
import { roadWidth } from '../../src/core/road-width.js';
import { findPassages, OPEN_CLASSES } from '../../src/core/passage-search.js';

export const readLayer = (name, folder = 'public/data') => JSON.parse(readFileSync(`${folder}/${name}.json`, 'utf8'));
/** Streets for cars that are more than a driveway. */
export const STREETS = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street']);
export const RAIL_WIDTH = 2.8; // what a train or tram needs
export const area = (p) => { let a = 0; for (let i = 0, n = p.length; i < n; i += 2) { const j = (i + 2) % n; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(a) / 2; };
/** The middle of an outline [x, z, ...]. */
export const middle = (p) => { const b = ringBounds(p); return [(b.minx + b.maxx) / 2, (b.minz + b.maxz) / 2]; };

export function openCity({ buildings, segments, water }) {
  const lines = new Grid(20), wet = new Grid(40), blocks = new Grid(20);
  for (const s of segments) {
    if (s.tu || s.t === 'water') continue;
    const p = flatToXZArray(s.p), hw = (s.t === 'rail' ? RAIL_WIDTH : roadWidth(s)) / 2;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const e = { s, ax: p[i], az: p[i + 1], bx: p[i + 2], bz: p[i + 3], hw };
      lines.insert(e, Math.min(e.ax, e.bx) - hw, Math.min(e.az, e.bz) - hw, Math.max(e.ax, e.bx) + hw, Math.max(e.az, e.bz) + hw);
    }
  }
  for (const w of water) {
    if (!w.r) continue;
    const rings = w.r.map(flatToXZArray), b = ringBounds(rings[0]);
    wet.insert({ w, tests: rings.map(ringTester) }, b.minx, b.minz, b.maxx, b.maxz);
  }
  const all = buildings.map((b, i) => {
    const rings = b.r.map(flatToXZArray), box = ringBounds(rings[0]);
    const h = { b, i, rings, box, area: area(rings[0]) - rings.slice(1).reduce((a, r) => a + area(r), 0) };
    blocks.insert(h, box.minx, box.minz, box.maxx, box.maxz);
    return h;
  });
  const passages = findPassages(buildings, segments).byBuilding;
  const inside = (h, x, z) => x >= h.box.minx && x <= h.box.maxx && z >= h.box.minz && z <= h.box.maxz
    && pointInRing(x, z, h.rings[0]) && !h.rings.slice(1).some((r) => pointInRing(x, z, r));

  return {
    all, passages, inside,
    /** After a building has moved: find it at its new place too. */
    refile: (h) => blocks.insert(h, h.box.minx, h.box.minz, h.box.maxx, h.box.maxz),
    /** The streets, paths and rails whose surface covers a point: [{s, ...}]. Bridges only if asked for. */
    linesAt: (x, z, grow = 0) => lines.at(x, z).filter((e) => distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz) < (e.hw + grow) ** 2),
    /** Is this the shelter of a tram stop high on a viaduct: on a raised footway, close beside the tracks? The streets on the map pass below it. */
    onViaduct(h) {
      const covers = (x, z) => this.linesAt(x, z).some((e) => e.s.c === 'footway' && e.s.br && e.s.lv > 0) && this.linesAt(x, z, 3).some((e) => e.s.c === 'tram');
      return h.b.c === 'shelter' && share(this.pointsIn(h), covers) > 0.6;
    },
    wetAt: (x, z) => wet.at(x, z).find(({ tests }) => tests[0](x, z) && !tests.slice(1).some((t) => t(x, z)))?.w ?? null,
    buildingsAt: (x, z) => [...new Set(blocks.at(x, z))].filter((h) => inside(h, x, z)),
    /** The house whose wall runs through a point, and the way out of it: { h, nx, nz }, or null. Canopies have no walls, only posts. */
    wallAt(x, z) {
      let best = null;
      for (const h of new Set(blocks.near(x, z, 0.5))) if (!OPEN_CLASSES.has(h.b.c)) for (const r of h.rings) for (let i = 0; i < r.length; i += 2) {
        const k = (i + 2) % r.length, dx = r[k] - r[i], dz = r[k + 1] - r[i + 1], l = Math.hypot(dx, dz), t = ((x - r[i]) * dx + (z - r[i + 1]) * dz) / (l * l);
        const d = Math.abs((x - r[i]) * dz - (z - r[i + 1]) * dx) / l;
        if (t > 0 && t < 1 && d < (best?.d ?? 0.12)) best = { h, d, nx: dz / l, nz: -dx / l };
      }
      if (best && inside(best.h, x + best.nx * 0.05, z + best.nz * 0.05)) { best.nx *= -1; best.nz *= -1; }
      return best;
    },
    /** Points spread evenly over a building: 100 to 400 of them, or one per 4 m² when it is large. */
    pointsIn(h) {
      const step = Math.min(2, Math.max(0.2, Math.sqrt(h.area) / 12)), out = [];
      for (let x = h.box.minx + step / 2; x < h.box.maxx; x += step) for (let z = h.box.minz + step / 2; z < h.box.maxz; z += step) if (inside(h, x, z)) out.push([x, z]);
      return out;
    },
  };
}

/** 0..1: how many of the points pass a test. */
export const share = (points, test) => points.length ? points.filter(([x, z]) => test(x, z)).length / points.length : 0;

/** Nothing solid on the ground: roofs on posts, things raised above the street, and houseboats. */
export const isOpen = (b) => OPEN_CLASSES.has(b.c) || b.mh > 25 || b.c === 'houseboat';
