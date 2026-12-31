// Which places only one tram at a time may use, and who goes first there.
//
// Where tracks join or cross, or one track serves both ways, two trams can be in each other's way. Such places often lie so close together that a tram which waits before one stands on
// another: then one waits for a second, that for a third and that for the first, for good. So places with less than a tram between them are one junction, as with real signals:
// a tram waits before all of it, and goes in only if nobody whose way meets its own anywhere in there is inside or nearer to it. All distances are metres along a line's round (lines.js).

const APART = 3.8, NEAREST = 14, FURTHEST = 90; // m between two tracks on which trams pass each other; how far before a switch one waits at least, and at most
const BEFORE = 2, STEP = 1.5; // m from the start of a junction to the first place in it (a tram stops 1 m before that start); how closely two tracks are compared

/** Gives every round its `junctions`: [{ start, end, rivals: [{ round, start, until }] }]. start: where a tram waits.
 *  rivals: the ways that meet this one in there: the round, where a tram waits on it, and how many metres its front goes on from there until its tail is out of the way. */
export function findJunctions(rounds, length) {
  // at: place (the node of a switch, or an object for a crossing or a single track) -> the ways through it; ending: node -> the tracks of our lines that end there, also those that only cross in it;
  // waits: track -> the one before it -> how far before the switch at its end one waits
  const waits = new Map(), at = new Map(), ending = new Map();
  for (const { steps } of rounds) for (const { e } of steps) if (ending.has(e.b)) ending.get(e.b).add(e); else ending.set(e.b, new Set([e]));
  for (const round of rounds) {
    const { steps, len } = round, zones = [];
    const add = (place, e, from, to) => zones.push({ place, e, from, to, round });
    steps.forEach(({ e, from }, k) => {
      const others = [...ending.get(e.b)].filter((f) => f !== e);
      if (others.length) {
        const before = steps[(k - 1 + steps.length) % steps.length].e, known = waits.get(e) ?? waits.set(e, new Map()).get(e);
        if (!known.has(before)) known.set(before, room(steps, k, others));
        add(e.b, e, from + e.len - known.get(before), from + e.len);
      }
      if (e.single) add(e.single.oneAtATime ??= e.oneAtATime ??= {}, e, from - NEAREST, from + e.len + NEAREST); // one place for both ways
      for (const c of e.crossings) add(c.place, e, from + c.from, from + c.to);
    });
    round.junctions = [];
    for (const z of zones.sort((a, b) => a.from - b.from)) {
      const last = round.junctions.at(-1);
      if (last && z.from - BEFORE - last.end < length + BEFORE) { last.end = Math.max(last.end, z.to); last.zones.push(z); } else round.junctions.push({ start: z.from - BEFORE, end: z.to, zones: [z] });
    }
    const [first] = round.junctions, last = round.junctions.at(-1);
    if (first !== last && first.start + len - last.end < length + BEFORE) { // over the beginning of the round
      for (const z of first.zones) { z.from += len; z.to += len; }
      last.zones.push(...first.zones); last.end = Math.max(last.end, first.end + len);
      round.junctions.shift();
    }
    for (const junction of round.junctions) for (const z of junction.zones) { z.junction = junction; if (at.has(z.place)) at.get(z.place).push(z); else at.set(z.place, [z]); }
  }
  for (const { junctions } of rounds) for (const j of junctions) {
    const rivals = new Map(); // junction on the other's round -> what is known of it
    for (const z of j.zones) for (const o of at.get(z.place)) if (o.e !== z.e) {
      const { start } = o.junction, until = o.to - start + length;
      rivals.set(o.junction, { round: o.round, start, until: Math.max(rivals.get(o.junction)?.until ?? 0, until) });
    }
    j.rivals = [...rivals.values()];
    delete j.zones;
  }
}

/** How far before the end of step k a tram has to wait, for one on the other tracks to that switch to get past. */
function room(steps, k, others) {
  const near = [], mine = new Set();
  const collect = (e, d) => { near.push(e); if (d + e.len < FURTHEST) for (const f of e.prev) if (!near.includes(f)) collect(f, d + e.len); };
  for (const e of others) collect(e, 0);
  let back = 0;
  for (let i = k; back < FURTHEST && !mine.has(steps[i].e); i = (i - 1 + steps.length) % steps.length) {
    const { e } = steps[i];
    if (near.includes(e)) break; // where the two ways part
    mine.add(e);
    for (let n = e.pts.length - 2; n > 0; n -= 2) {
      const [ax, az, bx, bz] = e.pts.subarray(n - 2, n + 2), l = Math.hypot(bx - ax, bz - az);
      for (let d = 0; d < l; d += STEP) if (back + d > NEAREST && !near.some((f) => touches(f.pts, bx + (ax - bx) * d / l, bz + (az - bz) * d / l))) return back + d;
      back += l;
    }
  }
  return Math.max(NEAREST, Math.min(back, FURTHEST));
}

/** Whether a point is less than `apart` m from a line [x, z, x, z, ...]. */
export function touches(p, x, z, apart = APART) {
  for (let i = 2; i < p.length; i += 2) {
    const ax = p[i - 2], az = p[i - 1], dx = p[i] - ax, dz = p[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    if ((ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2 < apart * apart) return true;
  }
  return false;
}

/** Free track (m, at most `most`) in front of tram t, up to the junction it has to wait at. */
export function clearJunction(t, trams, most) {
  const { junctions } = t.round, ahead = (o, start) => (((start - o.round.steps[o.first].from - o.s) % o.round.len) + o.round.len) % o.round.len;
  let free = most;
  for (const { start, rivals } of junctions) {
    const d = ahead(t, start);
    if (d >= free) continue; // too far away to care, or in it already: then it is nearly a whole round ahead
    if (rivals.some((r) => trams.some((o) => {
      if (o === t || o.round !== r.round || o.state === 'away') return false;
      const od = ahead(o, r.start);
      if (o.round.len - od < r.until) return true; // it is in there
      const turn = od + 10 * Math.max(0, o.state === 'dwell' ? o.dwell : 0); // who stands at a stop lets others go first
      return turn < most && (turn < d || (turn === d && o.id < t.id));
    }))) free = Math.max(0, d - 1);
  }
  return free;
}
