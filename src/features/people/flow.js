// How many walk along the streets of the middle of the city, and how they spread over a wide pavement.
// The numbers are read off the map on p. 25 of the city's "Stadslivet i centrala Göteborg": passers in an hour, the mean from 9 to 21 on two days in August
// and two in January 2012, at 452 places. The map gives them as the thickness of a line, so each may be a quarter off.
import { Grid } from '../../core/spatial.js';
import { distSqToSegment } from '../../core/geo.js';

const COUNTED = {
  'Fredsgatan': 3000, 'Kungsportsavenyen': 2000, 'Östra Hamngatan': 1900, 'Järntorgsgatan': 800, 'Kungsgatan': 750, 'Korsgatan': 700, 'Västra Hamngatan': 750, 'Vallgatan': 650,
  'Linnégatan': 750, 'Vasagatan': 750, 'Södra Vägen': 700, 'Nils Ericsonsgatan': 700, 'Haga Nygata': 600, 'Norra Hamngatan': 600, 'Kristinelundsgatan': 600, 'Övre Husargatan': 550,
  'Drottninggatan': 500, 'Viktoriagatan': 500, 'Första Långgatan': 500, 'Kyrkogatan': 450, 'Andra Långgatan': 450, 'Södra Hamngatan': 450,
};
const CENTRE = [-1500, -400, 1500, 1900]; // x, z: where these names mean those streets; there is a Fredsgatan in Mölndal too
const AFTERNOON = 1.6;  // a summer afternoon against that mean: 1.18 for the season, the rest for the hour
const PACE = 4800;      // m in an hour
const FULLEST = 0.45;   // people per metre of a pavement, at most: what stays of a street where the map knows only one of its two
const REACH = 20, ALONG = 0.8, BIN = 10; // m from the middle of the street to its pavements; cosine of the angle between them; m
const WIDEST = 4.6, STEP = 0.5, SHOULDER = 0.35; // m
const STRETCH = 8;      // m

export function createFlow(segments) {
  const near = new Grid(40), streets = new Map(), tagged = [];
  for (const s of segments) {
    const passers = s.t === 'road' && COUNTED[s.n];
    if (!passers || s.tu) continue;
    for (let i = 0, p = s.p; i < p.length - 2; i += 2) {
      const ax = p[i] / 10, az = -p[i + 1] / 10, bx = p[i + 2] / 10, bz = -p[i + 3] / 10;
      if (ax < CENTRE[0] || ax > CENTRE[2] || az < CENTRE[1] || az > CENTRE[3]) continue;
      if (!streets.has(s.n)) streets.set(s.n, { perMetre: (passers * AFTERNOON) / PACE, bins: new Map() });
      near.insert({ street: streets.get(s.n), ax, az, bx, bz }, Math.min(ax, bx) - REACH, Math.min(az, bz) - REACH, Math.max(ax, bx) + REACH, Math.max(az, bz) + REACH);
    }
  }
  /** The part of its street, in squares of BIN m, that each metre of path e runs beside. */
  function binsOf(e, street) {
    const bins = [], n = Math.max(1, Math.round(e.len / 2)), { xz, cum } = e;
    for (let k = 0, i = 0; k < n; k++) {
      const s = ((k + 0.5) * e.len) / n;
      while (cum[i + 1] < s) i++;
      const t = (s - cum[i]) / (cum[i + 1] - cum[i] || 1), x = xz[2 * i] + (xz[2 * i + 2] - xz[2 * i]) * t, z = xz[2 * i + 1] + (xz[2 * i + 3] - xz[2 * i + 1]) * t;
      const [ux, uz] = street.along; // along the whole street: both of its pavements count in the same bin
      bins.push(Math.floor((x * ux + z * uz) / BIN));
    }
    return bins;
  }
  return {
    /** Is path e, `mult` times as busy as a pavement, one of those along a counted street? */
    add(e, mult) {
      if (e.cross || e.steps) return;
      const { xz } = e, last = xz.length - 2, dx = xz[last] - xz[0], dz = xz[last + 1] - xz[1], l = Math.hypot(dx, dz), m = (xz.length >> 2) * 2;
      const [x, z] = xz.length === 4 ? [(xz[0] + xz[2]) / 2, (xz[1] + xz[3]) / 2] : [xz[m], xz[m + 1]];
      let best = null, bd = REACH * REACH;
      for (const s of near.at(x, z)) {
        const d = distSqToSegment(x, z, s.ax, s.az, s.bx, s.bz), sx = s.bx - s.ax, sz = s.bz - s.az;
        if (d < bd && Math.abs(sx * dx + sz * dz) > ALONG * l * Math.hypot(sx, sz)) { bd = d; best = s; }
      }
      if (best) { e.wide = true; tagged.push([e, mult, best]); }
    },
    /** Shares the walkers of each street out over its paths, once all are known: calls set(e, people per metre). */
    settle(set) {
      const ends = new Map();
      for (const s of new Set(tagged.map(([, , s]) => s))) { // each street's direction: its pieces all turned the same way
        const [x, z] = ends.get(s.street) ?? [0, 0], dx = s.bx - s.ax, dz = s.bz - s.az, k = x * dx + z * dz < 0 ? -1 : 1;
        ends.set(s.street, [x + k * dx, z + k * dz]);
      }
      for (const [street, [x, z]] of ends) street.along = [x / Math.hypot(x, z), z / Math.hypot(x, z)];
      const all = tagged.map(([e, mult, { street }]) => [e, mult, street, binsOf(e, street)]);
      for (const [e, mult, { bins }, own] of all) for (const b of own) bins.set(b, (bins.get(b) || 0) + (mult * e.len) / own.length);
      for (const [e, mult, { bins, perMetre }, own] of all) set(e, Math.min(FULLEST * mult, own.reduce((sum, b) => sum + (mult * perMetre * BIN) / Math.max(BIN / 2, bins.get(b)), 0) / own.length));
    },
  };
}

/** Where one can walk along path e, for each STRETCH m of it: m to the right of the path, seen from its start, from left to right, or null where there is no more room than on the path itself.
 *  null altogether if that is so everywhere.
 *  wall(x, z), street(x, z): there is a wall, or a carriageway or track. bikes(x, z): a cycle path, which they cross but do not walk on. post(x, z, r): a tree, a lamp, a table within r. */
export function freeLanes(e, wall, street, bikes, post) {
  const { xz, cum, len } = e, count = Math.max(1, Math.round(len / STRETCH)), stretches = Array.from({ length: count }, () => []);
  for (let i = 0; i < cum.length - 1; i++) {
    const l = cum[i + 1] - cum[i], n = Math.max(1, Math.ceil(l / 1.2)), ux = (xz[2 * i + 2] - xz[2 * i]) / (l || 1), uz = (xz[2 * i + 3] - xz[2 * i + 1]) / (l || 1);
    for (let k = 0; k < n; k++) {
      const s = (l * (k + 0.5)) / n;
      stretches[Math.min(count - 1, Math.floor(((cum[i] + s) / len) * count))].push([xz[2 * i] + ux * s, xz[2 * i + 1] + uz * s, ux, uz]);
    }
  }
  const all = stretches.map((at) => {
    if (!at.length || at.some(([x, z]) => street(x, z))) return null; // the path crosses a street
    const some = (o, test) => at.some(([x, z, ux, uz]) => test(x - uz * o, z + ux * o)), shared = at.some(([x, z]) => bikes(x, z));
    let lanes = [], close = []; // close: no more than just past a tree
    for (const side of [-1, 1]) for (let o = side < 0 ? 0 : STEP; o <= WIDEST && !some(side * (o + SHOULDER), (x, z) => wall(x, z) || street(x, z)); o += STEP) {
      if (some(side * o, (x, z) => bikes(x, z) || post(x, z, 0.35))) continue;
      close.push(side * o);
      if (!some(side * o, (x, z) => post(x, z, 0.6))) lanes.push(side * o);
    }
    if (shared && !lanes.length) lanes = close; // rather beside the bikes
    return lanes.length > 2 || (lanes.length && shared) ? lanes.sort((a, b) => a - b) : null;
  });
  return all.some(Boolean) ? all : null;
}
