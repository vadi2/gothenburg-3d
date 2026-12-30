// Which streets look worn: about a tenth of their length, the rest is well kept ("Wear is the exception" in CLAUDE.md). Chosen once for each stretch between two junctions,
// always the same ones, for everything that wears there: cracks, repaired patches, oil, dirt and leaves in the gutter, chipped paint. No three.js.
import { hash01, pointInRing, ringBounds, flatToXZArray } from './geo.js';
import { Grid } from './spatial.js';
import { inInnerCity } from './street-stone.js';

const WORKS = new Set(['industrial', 'railway', 'brownfield', 'construction', 'marina']); // of the landuse layer: works and the harbour
const NOT_DRIVEN = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'cycleway', 'service', 'track', 'unknown', 'layby']); // street-wear.js draws nothing there; a lay-by is as its street
/** How likely a stretch is worn: at works, on a back lane without a name, on other small streets, and on main and through streets and in the inner city, which people know. */
const SHARE = { works: 0.75, lane: 0.4, small: 0.15, known: 0 };
const KNOWN = new Set(['motorway', 'trunk', 'primary', 'secondary']);
const WELL_KNOWN = ['Rambergsvägen', 'Mariagatan', 'Karl Johansgatan', 'Fjällgatan', 'Kungsladugårdsgatan']; // small ones that people know

/** Generator. Returns a function: is street s, one of `segments`, worn? landuse: the areas of that layer. */
export function* wornStreets(segments, landuse) {
  const works = new Grid(100), known = new Set(WELL_KNOWN), ends = new Map(), over = new Map(), key = (s, i) => `${s.p[i]},${s.p[i + 1]}`;
  for (const l of landuse) if (WORKS.has(l.c)) {
    const ring = flatToXZArray(l.r[0]), b = ringBounds(ring);
    works.insert(ring, b.minx, b.minz, b.maxx, b.maxz);
  }
  const root = (s) => { while (over.get(s) !== s) s = over.get(s); return s; };
  let count = 0;
  for (const s of segments) {
    if (++count % 5000 === 0) yield;
    if (s.t !== 'road' || NOT_DRIVEN.has(s.c)) continue;
    over.set(s, s);
    if (s.n && (KNOWN.has(s.c) || inInnerCity(s.p[0] / 10, -s.p[1] / 10))) known.add(s.n); // a known street is well kept to its end
    for (const k of [key(s, 0), key(s, s.p.length - 2)]) if (ends.has(k)) ends.get(k).push(s); else ends.set(k, [s]);
  }
  yield;
  for (const at of ends.values()) if (at.length === 2 && at[0].n === at[1].n) over.set(root(at[0]), root(at[1])); // no junction: the map only cuts it there
  const stretches = new Map(), worn = new Set();
  for (const s of over.keys()) { const r = root(s); if (stretches.has(r)) stretches.get(r).push(s); else stretches.set(r, [s]); }
  yield;
  for (const parts of stretches.values()) {
    if (++count % 2000 === 0) yield;
    const [first] = parts.map((s) => key(s, 0)).sort(), s = parts.find((o) => key(o, 0) === first), m = (s.p.length >> 2) * 2, x = s.p[m] / 10, z = -s.p[m + 1] / 10;
    const kind = KNOWN.has(s.c) || known.has(s.n) || inInnerCity(x, z) ? 'known' : works.at(x, z).some((ring) => pointInRing(x, z, ring)) ? 'works' : s.c === 'tertiary' ? 'known' : s.n ? 'small' : 'lane';
    if (hash01(`worn${first}`) < SHARE[kind]) for (const part of parts) worn.add(part);
  }
  return (s) => worn.has(s);
}
