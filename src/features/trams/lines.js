// The tram lines on the game's tracks (not a feature of its own): which way each line of public/data/tram-lines.json (pipeline/tram_lines.py) goes at every switch, there and back.
import { DM } from '../../core/geo.js';

const BESIDE = 12;        // m: a track further from the line than this is not the line's
const STEP = 6, CELL = 24; // m: how closely tracks and line are compared; how the line is sorted
const LOST = 8;           // so much longer does each metre beside the line make a way
const TURN = 700;         // m: the longest way round at the end of a line
const LAST_STOP = 150;    // m before the end of its line at which a tram may have its last stop

/**
 * Every line as a round trip: { n, len, steps: [{ e, way }] }, the edges of the network in the order in which a tram takes them, for ever round and round.
 * way: 0 or 1, which of the line's two ways; `turn`: metres into the edge from where on it is the other one, at a last stop inside the map. After a step with `leaves` the tram is off
 * the map, and comes back at the next one. from: metres from the beginning of the round to that edge.
 * lost: what a line cannot follow, in words.
 */
export function rounds(net, lines) {
  const lost = [], out = [];
  for (const { n, ways } of lines) {
    const both = ways.map((w) => along(net, w.p));
    both.forEach((b, i) => { if (!b.steps) lost.push(`line ${n} to ${ways[i].to}: no way through from ${b.from} to ${b.to}`); else if (b.off > BESIDE) lost.push(`line ${n} to ${ways[i].to}: ${Math.round(b.off)} m away from its tracks at ${b.at}`); });
    if (both.some((b) => !b.steps)) continue;
    const steps = [];
    both.forEach((b, way) => {
      const other = both[1 - way], last = b.steps.at(-1), first = other.steps[0], mine = b.steps.map((e) => ({ e, way }));
      if (steps.length && steps.at(-1).e === mine[0].e) mine.shift(); // turned on the way, see below
      steps.push(...mine);
      if (!last.next.length) { steps.at(-1).leaves = true; return; }
      const round = turning(last, first, last === first && other.start > b.end);
      if (!round) { lost.push(`line ${n} cannot turn at ${ways[way].to}`); return; }
      // The sign changes at the last stop, or where the line ends.
      let at = steps.length - 1, turn = b.end, d = 0;
      search: for (let i = steps.length - 1, end = b.end; i >= 0 && d < LAST_STOP; end = steps[--i]?.e.len) {
        for (const { s } of [...steps[i].e.stops].sort((a, z) => z.s - a.s)) if (s <= end + 10 && d + end - s < LAST_STOP) { at = i; turn = s; break search; }
        d += end;
      }
      steps[at].turn = turn;
      for (const s of steps.slice(at + 1)) s.way = 1 - way;
      steps.push(...round.map((e) => ({ e, way: 1 - way })));
    });
    if (steps.length > 1 && steps[0].e === steps.at(-1).e) { // the round closes on an edge that both ends share
      const twin = steps.pop();
      if (twin.turn !== undefined) { steps[0].turn = twin.turn; steps[0].way = twin.way; }
    }
    let len = 0;
    for (const s of steps) { s.from = len; len += s.e.len; }
    out.push({ n, steps, len });
  }
  return { rounds: out, lost };
}

/** The edges from `last` to `first` without these two, by the shortest way; [] if they are the same one or follow each other, null if there is none. */
function turning(last, first, same) {
  if (same) return [];
  const best = new Map([[last, { d: 0, by: null }]]), todo = [last];
  let end = null;
  while (todo.length) {
    todo.sort((a, b) => best.get(b).d - best.get(a).d);
    const e = todo.pop(), { d } = best.get(e);
    if (e.next.includes(first)) { end = e; break; }
    for (const f of e.next) if (d + f.len < TURN && d + f.len < (best.get(f)?.d ?? Infinity)) { best.set(f, { d: d + f.len, by: e }); todo.push(f); }
  }
  if (!end) return null;
  const out = [];
  for (let e = end; e !== last; e = best.get(e).by) out.unshift(e);
  return out;
}

/** The edges on which a line p (decimetres, y to the north) runs, from where it comes onto the network to where it leaves it; start, end: metres into the first and the last of them. */
function along(net, p) {
  const line = [], cells = new Map();
  for (let i = 0; i < p.length; i += 2) line.push([p[i] * DM, -p[i + 1] * DM]);
  line.forEach(([bx, bz], i) => {
    if (!i) return;
    const [ax, az] = line[i - 1], l = Math.hypot(bx - ax, bz - az), piece = [ax, az, (bx - ax) / l, (bz - az) / l, l];
    for (let x = Math.floor((Math.min(ax, bx) - BESIDE) / CELL); x <= Math.floor((Math.max(ax, bx) + BESIDE) / CELL); x++) for (let z = Math.floor((Math.min(az, bz) - BESIDE) / CELL); z <= Math.floor((Math.max(az, bz) + BESIDE) / CELL); z++) {
      const k = `${x},${z}`;
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(piece);
    }
  });
  /** How far the line is from here, in a direction not too different. */
  const offAt = (x, z, dx, dz) => {
    let best = Infinity;
    for (const [ax, az, ux, uz, l] of cells.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) ?? []) {
      if (ux * dx + uz * dz < 0.5) continue;
      const t = Math.max(0, Math.min(l, (x - ax) * ux + (z - az) * uz));
      best = Math.min(best, Math.hypot(ax + ux * t - x, az + uz * t - z));
    }
    return best;
  };
  const costs = new Map();
  const cost = (e) => {
    if (costs.has(e)) return costs.get(e);
    let sum = 0, off = 0, at = null;
    for (let i = 0; i < e.pts.length - 2; i += 2) {
      const [ax, az, bx, bz] = e.pts.subarray(i, i + 4), l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / STEP);
      for (let k = 0; k < n; k++) {
        const x = ax + (bx - ax) * (k + 0.5) / n, z = az + (bz - az) * (k + 0.5) / n, d = Math.min(offAt(x, z, (bx - ax) / l, (bz - az) / l), 5 * BESIDE);
        sum += (1 + LOST * d) * l / n;
        if (d > off) { off = d; at = [Math.round(x), Math.round(z)]; }
      }
    }
    costs.set(e, { sum, off, at });
    return costs.get(e);
  };
  // Where it comes onto the network, and where it leaves it.
  const on = (list) => {
    for (const [x, z, dx, dz] of list) {
      let best = null, bd = BESIDE;
      for (const [ax, az, bx, bz, e, before] of net.grid.near(x, z, BESIDE)) {
        const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, t = Math.max(0, Math.min(l, (x - ax) * ux + (z - az) * uz)), d = Math.hypot(ax + ux * t - x, az + uz * t - z);
        if (ux * dx + uz * dz > 0.5 && d < bd) { bd = d; best = { e, s: before + t }; }
      }
      if (best) return best;
    }
    return null;
  };
  const points = [];
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i], l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / STEP);
    for (let k = 0; k <= n; k++) points.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n, (bx - ax) / l, (bz - az) / l]);
  }
  const from = on(points), to = on(points.reverse()), said = (h) => h && [...h.e.pts.subarray(0, 2)].map(Math.round);
  if (!from) return { from: 'nowhere', to: 'nowhere' };
  const best = new Map([[from.e, { d: 0, by: null }]]), todo = [from.e], done = new Set();
  while (todo.length) {
    let i = 0;
    for (let k = 1; k < todo.length; k++) if (best.get(todo[k]).d < best.get(todo[i]).d) i = k;
    const [e] = todo.splice(i, 1);
    if (done.has(e)) continue;
    done.add(e);
    if (e === to.e) break;
    for (const f of e.next) {
      const d = best.get(e).d + cost(f).sum;
      if (d < (best.get(f)?.d ?? Infinity)) { best.set(f, { d, by: e }); todo.push(f); }
    }
  }
  if (!done.has(to.e)) return { from: said(from), to: said(to) };
  const steps = [];
  for (let e = to.e; e; e = best.get(e).by) steps.unshift(e);
  const worst = steps.slice(1, -1).map(cost).reduce((a, b) => (b.off > a.off ? b : a), { off: 0 });
  return { steps, start: from.s, end: to.s, off: worst.off, at: worst.at };
}
