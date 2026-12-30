// Where two raised tram tracks run into or across each other they lie in one surface, so they are equally high. Each climbs by its
// own way from the bridge, and that left steps of up to 0.9 m between their decks, with the rails of the lower one hidden. No three.js.

const BESIDE = 3;    // m between the middles of two tracks that are made level; wider apart they stay as they are
const DOUBLE = 4.2; // m the same for the two tracks of a line that meets no other there,
const FOOT = 2;     // up to this high above the ground: on the map their bridge begins sooner for one than for the other
const RAILWAY = 6;   // m from the middle of a railway, which never moves: a tram track that is level with it there stays level with it
const LEVEL = 0.3;   // m of height within which it counts as level with that railway
const APART = 1.2;   // m of height from which one tram track passes over the other
const TIE = 4;       // how much more it counts that two tracks are level than that a track keeps its own shape,
const HOLD = 0.002;  // and how much that it stays where it was
const RAMP = 0.1;    // the steepest that a deck is made, if it was not steeper before
const LOW = 0.15;   // m above the ground that a deck keeps, if it had them
const CELL = 10, ROUNDS = 400;

/** Point p seen from the line a-b: t, how far along it is the nearest place (0 to 1); past, m that p lies beyond its ends; off, m from there to p;
 *  gap, m that the line is higher there. */
function seenFrom(p, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, k = ((p.x - a.x) * dx + (p.z - a.z) * dz) / l2, t = Math.max(0, Math.min(1, k));
  return { t, past: Math.abs(k - t) * Math.sqrt(l2), off: Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t), gap: a.y + (b.y - a.y) * t - p.y };
}

/** drawn: [{ s, pts }], pts with their height y and that of the ground, base. They meet in between, and the change fades along each track; what lies
 *  on the ground stays there. */
export function levelTracks(drawn) {
  const tracks = drawn.filter((d) => d.s.c === 'tram'), cells = new Map(), raised = (p) => p.y - p.base > 0.05;
  const cell = (x, z) => Math.floor(x / CELL) * 10007 + Math.floor(z / CELL);
  for (const d of tracks) for (let i = 1; i < d.pts.length; i++) {
    const a = d.pts[i - 1], b = d.pts[i], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / CELL) || 1, keys = new Set();
    if (!raised(a) && !raised(b)) continue;
    for (let k = 0; k <= n; k++) for (const ox of [-DOUBLE, DOUBLE]) for (const oz of [-DOUBLE, DOUBLE]) keys.add(cell(a.x + ((b.x - a.x) * k) / n + ox, a.z + ((b.z - a.z) * k) / n + oz));
    for (const k of keys) { const l = cells.get(k); if (l) l.push({ d, a, b }); else cells.set(k, [{ d, a, b }]); }
  }
  const railway = [];
  for (const { s, pts } of drawn) if (s.t === 'rail' && s.c !== 'tram') for (let i = 1; i < pts.length; i++) if (raised(pts[i - 1]) || raised(pts[i])) railway.push([pts[i - 1], pts[i]]);
  const byRailway = (p) => railway.some(([a, b]) => { const { off, gap } = seenFrom(p, a, b); return off < RAILWAY && Math.abs(gap) < LEVEL; });
  const still = new Set(tracks.flatMap(({ pts }) => pts.filter((p) => raised(p) && byRailway(p))));
  const up = (p) => raised(p) && !still.has(p);
  // Who lies beside whom does not change, only their heights do.
  const atEnd = ({ pts }, p) => [pts[0], pts.at(-1)].some((e) => Math.hypot(e.x - p.x, e.z - p.z) < 0.3);
  let pairs = [];
  const meets = new Set();
  for (const d of tracks) for (const p of d.pts) if (raised(p)) for (const { d: o, a, b } of cells.get(cell(p.x, p.z)) ?? []) {
    if (o === d) continue;
    const { t, past, off, gap } = seenFrom(p, a, b);
    if (past > 0.3) continue; // ahead of it or behind it: the next stretch of that track, if there is one
    if (off < (p.y - p.base < FOOT ? DOUBLE : BESIDE) && Math.abs(gap) < APART) pairs.push({ p, a, b, t, gap, d, o, off });
    if (off < BESIDE && !(atEnd(d, p) && atEnd(o, p))) meets.add(d).add(o); // not the next stretch of the same track
  }
  pairs = pairs.filter(({ d, o, off }) => off < BESIDE || (!meets.has(d) && !meets.has(o)));
  // Each height changes by `by`: relaxed until neighbours agree, or nearly so after ROUNDS. Where a track is on the ground, or level with a railway beside it, by stays 0.
  const by = new Map(), get = (p) => by.get(p) ?? 0, links = new Map();
  const link = (p, l) => { const list = links.get(p); if (list) list.push(l); else links.set(p, [l]); };
  for (const { pts } of tracks) for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], w = 1 / Math.max(0.5, Math.hypot(b.x - a.x, b.z - a.z));
    link(a, { w, to: () => get(b) });
    link(b, { w, to: () => get(a) });
  }
  const tied = new Set();
  for (const { p, a, b, t, gap } of pairs) {
    const q = t < 0.5 ? a : b;
    if (up(p)) link(p, { w: TIE, to: () => gap + get(a) * (1 - t) + get(b) * t });
    if (up(q)) link(q, { w: TIE * Math.max(t, 1 - t), to: () => get(p) - gap });
    tied.add(p).add(q);
  }
  if (!tied.size) return;
  const moving = tracks.flatMap((d) => (d.pts.some((p) => tied.has(p)) ? d.pts.filter(up) : []));
  for (let round = 0; round < ROUNDS; round++) {
    let most = 0;
    for (const p of moving) {
      let sum = 0, all = HOLD;
      for (const { w, to } of links.get(p)) { sum += w * to(); all += w; }
      const v = sum / all;
      most = Math.max(most, Math.abs(v - get(p)));
      by.set(p, v);
    }
    if (most < 1e-4) break;
  }
  // Decks that go on into each other meet exactly.
  const joints = new Map();
  for (const p of by.keys()) { const at = `${Math.round(p.x * 10)},${Math.round(p.z * 10)}`; if (joints.has(at)) joints.get(at).push(p); else joints.set(at, [p]); }
  // No piece is pulled up into a ramp steeper than RAMP, or than it was: neither next to the ground nor further up. Along a track and back, and on into the next deck.
  for (let round = 0, lower = true; lower && round < 50; round++) {
    lower = false;
    const hold = (p, g) => {
      const most = g.y + get(g) + Math.max(p.y - g.y, RAMP * Math.hypot(p.x - g.x, p.z - g.z)) - p.y;
      if (by.has(p) && by.get(p) > most + 1e-4) { by.set(p, most); lower = true; }
    };
    for (const { pts } of tracks) {
      for (let i = 1; i < pts.length; i++) hold(pts[i], pts[i - 1]);
      for (let i = pts.length - 1; i > 0; i--) hold(pts[i - 1], pts[i]);
    }
    for (const l of joints.values()) for (const p of l) for (const g of l) if (p !== g) hold(p, g);
  }
  // Nor does a deck sink into the ground where it was just above it: the track would step down onto the ground there.
  for (const [p, v] of by) by.set(p, Math.max(v, Math.min(0, p.base + LOW - p.y)));
  for (const l of joints.values()) {
    const y = l.reduce((sum, p) => sum + p.y + by.get(p), 0) / l.length;
    if (l.every((p) => Math.abs(p.y + by.get(p) - y) < LEVEL)) for (const p of l) by.set(p, y - p.y);
  }
  for (const [p, v] of by) p.y = Math.max(p.y + v, p.base);
}
