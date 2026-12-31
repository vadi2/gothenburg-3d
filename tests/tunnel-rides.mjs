// Rides into every tunnel: no house on the hill above stops the bike, the camera stays down there with it, and the trams in theirs lie level and are solid
// for who is in there, but not for who is on the hill. Until 25 December houses blocked 20 of 59 tunnels.
// Draws nothing. Build first (npm run build). Usage: node tests/tunnel-rides.mjs
// run-all: 45 s
import { cityPage } from './lib/city-page.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

let city;
try {
  city = await cityPage();
  const r = await city.page.evaluate(async () => {
    const { ctx, land, player } = window.__game, { position } = player, blocked = [];
    const pause = () => new Promise((q) => { setTimeout(q, 0); });
    const tubes = ctx.trenches.runs.filter((run) => run.tube);
    land(0, 0); // far off, and lower than most of the tunnels
    const below = () => tubes.flatMap(({ pts }) => pts.filter(({ x, z }) => ctx.blockedAt(x, z)?.kind === 'building')).length;
    const houses = below();
    ctx.placing = true; // the tunnels open no house then
    const standing = below();
    ctx.placing = false;
    land(396, 1893);

    // What stands in the way along the middle of each tunnel, apart from its own walls and end? Trams come and go.
    for (const { pts } of tubes) for (const { x, y, z, d } of pts) {
      if (d > -1) continue;
      position.set(x, y + 0.2, z);
      const c = ctx.blockedAt(x, z);
      if (c && c.kind !== 'cutting' && c.kind !== 'tram') { blocked.push(`${c.kind} ${x.toFixed(0)} ${z.toFixed(0)}`); break; }
    }

    // Streets and paths under a road: no wall of theirs stands on the way, not even a post beside the middle, neither inside nor on the ways up.
    const posts = [];
    for (const { pts, hw, path, street } of ctx.trenches.runs) if (path || street) for (let i = 0; i + 1 < pts.length; i++) for (const t of [0.1, 0.5, 0.9]) for (const o of [-0.4, 0, 0.4]) {
      const p = pts[i], q = pts[i + 1], mix = (k) => p[k] + (q[k] - p[k]) * t, off = o * Math.min(hw, mix('hw')), x = mix('x') + mix('nx') * off, z = mix('z') + mix('nz') * off;
      position.set(x, mix('y') + 0.2, z);
      if (ctx.blockedAt(x, z)?.kind === 'cutting') posts.push(`${x.toFixed(1)} ${z.toFixed(1)}`);
    }

    // Looking down from as high as one can, in the middle of each tunnel: the camera stays below its ceiling.
    const looks = { n: 0, out: [] };
    for (const { pts } of tubes) {
      const m = pts.reduce((a, p, i) => (p.d < pts[a].d ? i : a), 0), { x, y, z } = pts[m], q = pts[m + 1] ?? pts[m - 1];
      const ahead = pts[m + 1] ? 1 : -1;
      player.spawn(x, z, Math.atan2((q.x - x) * ahead, (q.z - z) * ahead));
      player.autopilot = { throttle: 0, steer: 0 };
      position.set(x, y, z);
      for (let i = 0; i < 40; i++) { player.look.pitch = 0.7; ctx._update(0.05); }
      const roof = ctx.roofAt(position.x, position.z);
      if (!roof || roof.under < position.y) continue;
      looks.n++;
      if (ctx.camera.position.y > roof.under) looks.out.push(`${x.toFixed(0)},${z.toFixed(0)}: ${(ctx.camera.position.y - roof.under).toFixed(1)} m`);
      if (looks.n % 5 === 0) await pause();
    }
    player.look.pitch = 0;

    // Into both ends of the trams' tunnel until it stops, and along its wall.
    const rides = [];
    for (const { xz: [x, z, nx, nz], y } of ctx.tramTubes) {
      const l = Math.hypot(nx - x, nz - z), dx = (nx - x) / l, dz = (nz - z) / l;
      player.spawn(x - dx * 6, z - dz * 6, Math.atan2(dx, dz));
      player.autopilot = { throttle: 1, steer: 0, boost: false };
      let far = 0, up = 0, high = 0;
      for (let i = 0; i < 300; i++) {
        ctx._update(0.05);
        const deep = (position.x - x) * dx + (position.z - z) * dz;
        if (deep < 0) continue; // on its way in, or out again
        far = Math.max(far, deep);
        up = Math.max(up, ctx.camera.position.y - position.y);
        high = Math.max(high, Math.abs(position.y - y));
      }
      rides.push({ far, up, high });
      await pause();
    }
    player.autopilot = null;

    // One tram at each mouth of each of its tracks. The tunnels beyond the old edge (`below`) are closed: trams-beyond.mjs.
    const edges = ctx.trams.network.edges.filter((e) => e.tunnel && !e.below), keys = ['path', 'total', 's', 'speed', 'state', 'exit', 'lastStop', 'stuck', 'dwell', 'door', 'first', 'way'];
    const free = [...ctx.trams.list], used = edges.flatMap((e) => [e.tunnel[0] - 5, e.tunnel[1] - 90].map((s) => ({ e, s }))).map(({ e, s }) => { // a tram of a line that goes this way
      const [t] = free.splice(free.findIndex((o) => o.round.steps.some((q) => q.e === e)), 1), was = Object.fromEntries(keys.map((k) => [k, t[k]]));
      Object.assign(t, { path: [e], first: t.round.steps.findIndex((q) => q.e === e), total: e.len, s, speed: 8, state: 'run', exit: null, lastStop: null, stuck: 0 });
      return { t, was };
    });
    const trams = { seen: 0, slope: 0, solid: 0, above: 0 };
    for (let i = 0; i < 500; i++) {
      ctx._update(0.05);
      if (i % 5) continue;
      const { x, y, z } = position;
      for (const { t } of used) for (const c of t.cars) if (c.visible && c.under && c.depth < 8) {
        trams.seen++; trams.slope = Math.max(trams.slope, Math.abs(c.slope));
        position.set(c.x, c.y, c.z);
        if (ctx.blockedAt(c.x, c.z)) trams.solid++;
        position.set(c.x, c.y + 9, c.z);
        if (ctx.blockedAt(c.x, c.z)?.kind === 'tram') trams.above++;
      }
      position.set(x, y, z);
    }
    for (const { t, was } of used) Object.assign(t, was);
    for (let i = 0; i < 600; i++) ctx._update(0.1); // another may stand there by now: time to clear it up, before the next test counts who is stuck
    return { houses, standing, tubes: tubes.length, blocked, posts, looks, rides, trams };
  });
  check('nor does a wall of their own stand in the way of a path or street below a road', !r.posts.length, r.posts.slice(0, 12).join(', ') || 'none');
  check('no house above stops the bike in a tunnel', r.tubes > 30 && !r.blocked.length, `${r.blocked.length} of ${r.tubes}${r.blocked.length ? `: ${r.blocked.slice(0, 10).join(', ')}` : ''}`);
  check('the houses are there for everybody else', r.standing > 80 && r.houses === r.standing, `${r.houses} of the ${r.standing} points of the tunnels that lie below one`); // fewer when a rider far off opens them
  const least = Math.min(...r.rides.map((q) => q.far)), up = Math.max(...r.rides.map((q) => q.up)), high = Math.max(...r.rides.map((q) => q.high));
  check('one can ride into the tunnel of the trams', r.rides.length === 4 && least > 40, `${r.rides.length} openings, ${least.toFixed(0)} m, at least 40`);
  check('its floor is level', high < 0.2, `${high.toFixed(2)} m, at most 0.2`);
  check('the camera stays in the tunnel', up < 5, `${up.toFixed(1)} m above the rider, at most 5`);
  check('nor does it go through the ceiling when one looks down', r.looks.n > 20 && !r.looks.out.length, `${r.looks.out.length} of ${r.looks.n}: ${r.looks.out.slice(0, 5).join(', ')}`);
  check('trams lie level in there', r.trams.seen > 50 && r.trams.slope < 0.05, `slope ${r.trams.slope.toFixed(3)} in ${r.trams.seen} looks`);
  check('and are solid, but not for who is on the hill', r.trams.solid === r.trams.seen && !r.trams.above, `${r.trams.solid} of ${r.trams.seen}, ${r.trams.above} from above`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.slice(0, 5).join(' | ') || 'none');
} finally { await city?.close(); }
process.exit(failed ? 1 : 0); // the page that run-all.mjs lends would keep it waiting
