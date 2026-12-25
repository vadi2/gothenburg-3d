// Where raised paths and streets share a point of the map they meet on the level. Each deck was smoothed by itself, which left paths up to
// a quarter of a metre below the asphalt that they cross, or above it. One stays, the others come to it. No three.js.

const APART = 0.6;  // m of height from which one passes over the other
const BELOW = 0.02; // m that a path lies under the asphalt that it crosses, so that only one of them shows
const FADE = 0.05;  // m of height that a path gives up per metre, on its way back to its own
const STEEP = 0.18, STAIRS = 0.8; // the steepest that it, or stairs, get by that: before that it stays lower, or higher, than the other
const WALKED = new Set(['footway', 'path', 'pedestrian', 'bridleway', 'track']);
const STREET = 0, CYCLE = 1, WALK = 2, STEPS = 3;
/** Who gives way to whom: streets and what lies over water stay. */
const rank = ({ s, land }) => (!land ? STREET : s.c === 'cycleway' ? CYCLE : WALKED.has(s.c) ? WALK : s.c === 'steps' ? STEPS : STREET);

/** decks: of plan.js, each point with its height y, and h above the ground. deckAt: of these. */
export function levelPaths(decks, deckAt) {
  const key = (x, z) => `${Math.round(x * 10)},${Math.round(z * 10)}`, done = new Map(); // place of a point of the map -> the points there of decks that stay now
  const order = decks.filter((d) => !d.rail).map((d) => ({ d, r: rank(d) })).sort((a, b) => a.r - b.r || b.d.hw - a.d.hw);
  for (const { d, r } of order) {
    const { pts } = d, corners = new Set();
    for (let i = 0; i < d.s.p.length; i += 2) corners.add(`${d.s.p[i]},${-d.s.p[i + 1]}`);
    if (r !== STREET) {
      const met = pts.map((p) => (corners.has(key(p.x, p.z)) ? done.get(key(p.x, p.z)) : null) ?? []), stay = new Set(met.flat().filter((m) => m.r <= CYCLE).map((m) => m.d));
      move(pts, pts.map((p, i) => {
        if (!p.up) return null;
        const o = r !== STEPS && stay.size ? deckAt(p.x, p.z, p.y, d) : null; // not only where the lines meet: over the whole width of a street, and as long as two paths part
        const y = o && !o.past && stay.has(o.piece.d) ? o.y - BELOW : met[i].find((m) => m.p.up)?.p.y;
        if (r !== STEPS && met[i].some((m) => !m.p.up)) return 0; // that one lies on the ground here
        return Math.abs(y - p.y) < APART ? y - p.y : null;
      }), r === STEPS ? STAIRS : STEEP);
    }
    for (const p of pts) {
      const k = key(p.x, p.z);
      if (!corners.has(k)) continue;
      const list = done.get(k);
      if (list) list.push({ d, r, p }); else done.set(k, [{ d, r, p }]);
    }
  }
}

/** by: m that each point has to move, or null. Between those the change fades along the path; the larger one counts, or their sum if one goes up and one down. */
function move(pts, by, steep) {
  if (by.every((v) => v === null)) return;
  const fade = (order) => {
    const out = []; let v = 0, last = null;
    for (const i of order) {
      if (last !== null) v = Math.sign(v) * Math.max(0, Math.abs(v) - FADE * Math.hypot(pts[i].x - pts[last].x, pts[i].z - pts[last].z));
      if (by[i] !== null) v = by[i];
      out[i] = v; last = i;
    }
    return out;
  };
  const there = fade([...pts.keys()]), back = fade([...pts.keys()].reverse());
  const v = pts.map((p, i) => {
    const a = there[i], b = back[i];
    return p.up ? Math.max(-p.h, by[i] ?? (a * b < 0 ? a + b : Math.abs(a) > Math.abs(b) ? a : b)) : 0;
  });
  for (let again = true, n = 0; again && n < 50; n++) {
    again = false;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], rise = q.y - p.y, now = rise + v[i] - v[i - 1], most = Math.max(steep * Math.hypot(q.x - p.x, q.z - p.z), Math.abs(rise)), much = Math.abs(now) - most, s = Math.sign(now);
      if (much < 1e-3) continue;
      again = true; // the one that moved this way goes back, else the other
      if (v[i] * s > 0) v[i] = s * Math.max(0, v[i] * s - much); else v[i - 1] = -s * Math.max(0, -v[i - 1] * s - much);
    }
  }
  pts.forEach((p, i) => { p.h += v[i]; p.y += v[i]; });
}
