// Trams run their whole lines beyond the old edge of the map, over the rails of beyond-rails.js, at their height: to their last stops, or to the edge of the land, where they come back on the track beside it.
// Build first (npm run build). Usage: node tests/trams-beyond.mjs
import { cityPage } from './lib/city-page.mjs';

let failed = false;
const check = (what, ok, seen) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${seen})`); failed ||= !ok; };
const LAND = [-6580, -5140, 6350, 6730];       // m: west, north, east, south edge
const LEAVING = [1, 4, 6, 7, 8, 9, 11];        // the lines with a last stop outside the land: Tynnered, Angered, Kortedala, Saltholmen
const TRACK = 0.3, SECONDS = 420;              // m that a car may stand above or below its rails (0.1 seen); game time to watch

const city = await cityPage();
try {
  const net = await city.page.evaluate(async ({ LAND }) => {
    const { ctx } = window.__game, { rounds, platforms, network } = ctx.trams, [west, south, east, north] = (await ctx.load('meta')).extent_m, end = (e) => e.pts.slice(-2);
    const edge = ([x, z]) => Math.min(x - LAND[0], LAND[2] - x, z - LAND[1], LAND[3] - z);
    const leaves = rounds.flatMap(({ n, steps }) => steps.flatMap((s, i) => (s.leaves ? [{ n, edge: edge(end(s.e)), back: Math.hypot(end(s.e)[0] - steps[(i + 1) % steps.length].e.pts[0], end(s.e)[1] - steps[(i + 1) % steps.length].e.pts[1]) }] : [])));
    // The stops out there: how many of them the trams stop at.
    const out = platforms.map(([x, y]) => [x / 10, -y / 10]).filter(([x, z]) => (x < west || x > east || z < -north || z > -south) && edge([x, z]) > 0), at = network.edges.flatMap((e) => e.stops.map((q) => [q.at[0] / 10, -q.at[1] / 10]));
    return { leaves, stops: out.length, bare: out.filter(([x, z]) => !at.some(([a, b]) => Math.hypot(a - x, b - z) < 60)).map((q) => q.map(Math.round).join()) };
  }, { LAND });
  check('only the lines that end outside the land leave it, at its edge', net.leaves.map((l) => l.n).join() === LEAVING.join() && net.leaves.every((l) => l.edge < 1), net.leaves.map((l) => `${l.n}: ${l.edge.toFixed(1)} m`).join(', '));
  check('they come back on the track beside', net.leaves.every((l) => l.back < 10), net.leaves.map((l) => l.back.toFixed(1)).join(', '));
  check('trams stop at every stop out there', net.stops > 60 && !net.bare.length, `${net.stops} platforms, without: ${net.bare.join(' ') || 'none'}`);

  const seen = await city.page.evaluate(async ({ SECONDS }) => {
    const { ctx } = window.__game, [west, south, east, north] = (await ctx.load('meta')).extent_m, r = { looks: 0, off: 0, none: 0, far: 0 };
    const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
    for (let i = 0; i < SECONDS * 5; i++) {
      ctx._update(0.2);
      if (i % 100 === 0) await new Promise((q) => { setTimeout(q); });
      if (i % 5 === 0) for (const t of ctx.trams.list) for (const c of t.cars) if (c.visible && !c.under && out(c.x, c.z) > 6) {
        const y = ctx.farRailAt(c.x, c.z);
        r.looks++; r.far = Math.max(r.far, out(c.x, c.z));
        if (y === undefined) r.none++; else r.off = Math.max(r.off, Math.abs(c.y - 0.24 - y)); // RAIL_Y in trams.js
      }
    }
    return r;
  }, { SECONDS });
  check('trams are seen out there', seen.looks > 100 && seen.far > 1500, `${seen.looks} looks, up to ${Math.round(seen.far)} m out`);
  check('they stand on their rails', seen.none === 0 && seen.off < TRACK, `${seen.off.toFixed(2)} m off at most, ${seen.none} beside the track`);

  // Nothing stands in their way out there, and no bridge is too low for a tram of 3.6 m.
  const way = await city.page.evaluate(async () => {
    const { ctx } = window.__game, [west, south, east, north] = (await ctx.load('meta')).extent_m, posts = new Set(), low = new Set();
    const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
    let m = 0;
    for (const { pts, below } of ctx.trams.network.edges) if (!below) for (let i = 0; i + 3 < pts.length; i += 2) {
      const dx = pts[i + 2] - pts[i], dz = pts[i + 3] - pts[i + 1], l = Math.hypot(dx, dz);
      for (let d = 0; d < l; d += 0.5) {
        const x = pts[i] + dx * d / l, z = pts[i + 1] + dz * d / l;
        if (out(x, z) < 1) continue;
        m += 0.5;
        const y = ctx.farRailAt(x, z) ?? ctx.heightAt(x, z);
        for (const o of [-0.7, 0, 0.7]) {
          const u = x - dz / l * o, v = z + dx / l * o, hit = ctx.postAt(u, v, 0.7, undefined, undefined, y) ?? ctx.blockedAt(u, v), top = ctx.heightAt(u, v, Infinity), deck = top > ctx.terrain.beyond(u, v, -Infinity) + 0.01 ? top - y : 0; // not the land itself, on which one rides a little higher than it is drawn
          if (hit && hit.kind !== 'tram' && hit.kind !== 'pillar' /* below the track */) posts.add(`${hit.kind} at ${Math.round(u)}, ${Math.round(v)}`);
          if (deck > 0.5 && deck < 4.2) low.add(`${deck.toFixed(1)} m at ${Math.round(u)}, ${Math.round(v)}`);
        }
      }
    }
    return { m, posts: [...posts], low: [...low] };
  });
  check('nothing stands on the tracks out there', way.m > 30000 && !way.posts.length, `${way.m} m, ${way.posts.slice(0, 8).join('; ') || 'free'}`);
  check('no bridge out there is too low', !way.low.length, way.low.slice(0, 8).join('; ') || 'none');
  // Every track out there has its two rails, also past the last tram, and Mölndal's go on below the station; the viaduct by the shops of Biskopsgården has room below it.
  const drawn = await city.page.evaluate(async () => {
    const { ctx } = window.__game, { tracks } = await ctx.load('beyond-rails'), at = new Set(), key = (x, z) => `${Math.round(x / 4)},${Math.round(z / 4)}`;
    ctx.scene.getObjectByName('beyond-rails').traverse((o) => { if (o.name === 'beyond-rails-rails') { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) at.add(key(p.getX(i), p.getZ(i))); } });
    let m = 0, bare = 0;
    for (const { p } of tracks) for (let i = 2; i < p.length; i += 2) {
      const [ax, az, bx, bz] = [p[i - 2] / 10, -p[i - 1] / 10, p[i] / 10, -p[i + 1] / 10], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4);
      for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; m += 4; if (![-1, 0, 1].some((a) => [-1, 0, 1].some((b) => at.has(key(x + a * 4, z + b * 4))))) bare += 4; }
    }
    const room = [[-4405, -654.5], [-4400, -656]].map(([x, z]) => ctx.farRailAt(x, z) - ctx.heightAt(x, z));
    // What the beds are made of below streets that cross over them: 0 is ballast, 3 asphalt.
    const spots = [[2934, 4731], [2993, 5057], [-4374, -1797], [-4256, -2814], [-4343, -2323], [-2499, 4348]], below = spots.map(() => ({ far: Infinity, kind: -1 }));
    ctx.scene.getObjectByName('beyond-rails').traverse((o) => {
      const { position: p, bed } = o.geometry?.attributes ?? {};
      if (bed) for (let i = 0; i < p.count; i++) spots.forEach(([x, z], k) => { const far = Math.hypot(p.getX(i) - x, p.getZ(i) - z); if (far < below[k].far) below[k] = { far, kind: bed.getZ(i) }; });
    });
    return { m, bare, room, below, station: [5735, 5745, 5760, 5770].map((z) => [3006, 3008, 3010, 3012, 3014, 3016].filter((x) => ctx.farRailAt(x, z) !== undefined).length) };
  });
  check('every track has rails', drawn.m > 130000 && !drawn.bare, `${Math.round(drawn.m / 1000)} km, ${drawn.bare} m without`);
  check('the tracks go on below the station of Mölndal', drawn.station.every((n) => n > 1), drawn.station.join(', '));
  check('there is room below the viaduct in Biskopsgården', drawn.room.every((y) => y > 3), drawn.room.map((y) => y.toFixed(1)).join(', '));
  check('tracks lie on ballast below the bridges of streets', drawn.below.every((b) => b.far < 6 && b.kind === 0), drawn.below.map((b) => `${b.kind} (${b.far.toFixed(1)} m)`).join(', '));
  // The tunnels have their mouths, and Mölndalsbron a deck on columns that one can ride over, with room for the trams below.
  const built = await city.page.evaluate(() => {
    const { ctx } = window.__game, { farTunnels: mouths = [], farBridges } = ctx.stats, deck = ctx.terrain.arched ?? [];
    let climb = 0;
    for (const p of deck) for (let i = 2; i < p.length; i += 2) climb = Math.max(climb, Math.abs(p[i][1] - p[i - 2][1]) / Math.hypot(p[i][0] - p[i - 2][0], p[i][2] - p[i - 2][2]));
    const inside = mouths.filter(({ x, z, ux, uz }) => ctx.farRailAt(x + ux * 4, z + uz * 4) === undefined).length;
    // One rides over it, as near to the railings as a bike comes, and below it the columns are solid.
    const at = ctx.player.position.clone(), blocked = (high) => {
      let hits = 0;
      for (const p of deck) for (let i = 4; i + 4 < p.length; i += 2) for (let n = 1; n < 10; n++) {
        const [a, b, c] = [p[i], p[i + 1], p[i + 2]].map(([x, , z]) => [x, z]), f = n / 10, k = 0.15 + 0.7 * ((i * 0.37 + f * 3.1) % 1);
        const x = a[0] + (b[0] - a[0]) * f + (c[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * f + (c[1] - a[1]) * k;
        ctx.player.position.set(x, high ? ctx.heightAt(x, z, Infinity) : ctx.terrain.drawnAt(x, z), z);
        if (ctx.blockedAt(x, z)) hits++;
      }
      return hits;
    }, up = blocked(true), under = blocked(false);
    // No way off it where it is deep: from both edges of each deck, going 1 m outwards, one meets something before it gets deep, or within 0.3 m of that (the railing stands on a strip beside the asphalt).
    const gaps = [];
    let ends = 0;
    for (const p of deck) for (let i = 0; i + 2 < p.length; i++) for (let n = 0; n < 20; n++) {
      const t = n / 20, [x, y, z] = p[i].map((v, j) => v + (p[i + 2][j] - v) * t), [ox, , oz] = p[i ^ 1].map((v, j) => v + (p[(i ^ 1) + 2]?.[j] - v) * t), w = Math.hypot(x - ox, z - oz), out = (m) => [x + (x - ox) / w * m, z + (z - oz) / w * m];
      if (!(w > 0)) continue;
      ctx.player.position.set(x, y, z);
      for (let m = 0, deep = null; m <= 1; m += 0.05) {
        if (ctx.blockedAt(...out(m))) break;
        if (deep === null && y - ctx.heightAt(...out(m), y) > 2) deep = m;
        if (deep !== null && m > deep + 0.3) { gaps.push(out(0.2).map((v) => Math.round(v)).join(',')); break; }
      }
    }
    // Nor where the closed slit between its two halves ends: along the middle of it, where it gets deep, something is in the way within 1.5 m.
    const [one, two] = deck, left = (p) => p.filter((_, i) => i % 2 === 0), slit = [];
    for (let i = 0, l = left(one); i + 1 < l.length; i++) for (let n = 0; n < 20; n++) {
      const [x, y, z] = l[i].map((v, j) => v + (l[i + 1][j] - v) * n / 20);
      let near = [Infinity];
      left(two).forEach((b, j, m) => { const a = m[j - 1]; if (!a) return; const dx = b[0] - a[0], dz = b[2] - a[2], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz))), q = [a[0] + dx * t, a[2] + dz * t], d = Math.hypot(x - q[0], z - q[1]); if (d < near[0]) near = [d, ...q]; });
      const mid = [(x + near[1]) / 2, (z + near[2]) / 2];
      slit.push({ mid, y, deep: y - ctx.heightAt(...mid, y) > 0.8, gap: near[0] });
    }
    slit.forEach((q, i) => {
      const next = slit[i + 1];
      if (!next || q.deep === next.deep || (q.deep ? next : q).gap > 2.2) return; // or it is the ground that comes up to it
      ends++;
      const barred = slit.some((o, k) => {
        const p = slit[k + 1] ?? o;
        if (Math.hypot(o.mid[0] - q.mid[0], o.mid[1] - q.mid[1]) > 1.5) return false;
        ctx.player.position.set(o.mid[0], o.y, o.mid[1]);
        return [0, 0.25, 0.5, 0.75].some((t) => ctx.blockedAt(o.mid[0] + (p.mid[0] - o.mid[0]) * t, o.mid[1] + (p.mid[1] - o.mid[1]) * t));
      });
      if (!barred) gaps.push(`end ${q.mid.map((v) => Math.round(v)).join(',')} (${q.gap.toFixed(1)} m)`);
    });
    ctx.player.position.copy(at);
    return { mouths: mouths.length, inside, decks: farBridges?.decks ?? [], columns: farBridges?.columns ?? 0, climb, up, under, gaps, ends };
  });
  check('all six mouths of tunnels are there, the rails end in them', built.mouths === 6 && !built.inside, `${built.mouths}, ${built.inside} without rails`);
  check('Mölndalsbron has its two decks on columns', built.decks.length === 2 && built.columns > 20 && !built.up && built.under > 0 && built.climb < 0.08, `${built.decks.join(' and ')} m, ${built.columns} columns, solid at ${built.under} places below and ${built.up} above, at most ${(built.climb * 100).toFixed(1)} % steep`);
  check('nobody rides off it', !built.gaps.length && built.ends > 0, `${built.ends} ends of the slit, ${built.gaps.length} open places${built.gaps.length ? `: ${[...new Set(built.gaps)].slice(0, 8).join(' ')}` : ''}`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
