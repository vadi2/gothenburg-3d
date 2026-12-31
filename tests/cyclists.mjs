// The other cyclists behave: at busy cycle paths some are about, they stay on the path, keep right, stop for cars and trams, ride through
// nobody and nothing, and nobody stands still for good. Watches three minutes of game time at each place. Draws nothing.
// Their rules without the city: cyclist-rules.mjs. Build first (npm run build). Usage: node tests/cyclists.mjs [outDir] [--list]
// run-all: 65 s
import { beside } from './lib/beside-path.mjs';
import { cityPage } from './lib/city-page.mjs';

const PLACES = [['Hisingsbron', -60, -1010, 5], ['Skånegatan', 390, 900, 2], ['Järntorget', -1000, 1200, 2], ['under the E6 by Örgryte', 1680, 1040, 1], ['the lights at (490, -735)', 490, -735, 1]]; // the fourth with traffic overhead that is no reason to stop; and how many ride there at least, on average
const LONGEST = 60; // seconds that somebody stands: a red light takes 17.5
let failed = 0;
const list = process.argv.includes('--list');
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
const sum = { poses: 0, off: 0, left: 0, wall: 0, car: 0, each: 0, foot: 0, post: 0, jump: 0, crossed: 0, red: 0, photographed: 0, loose: 0, worst: 0 }, where = [];

let city;
try {
  city = await cityPage();
  await city.page.evaluate(`window.__beside = ${beside}`);
  for (const [name, x, z, least] of PLACES) {
    const r = await city.page.evaluate(async ({ x, z }) => {
      const { ctx, land } = window.__game, n = { poses: 0, off: 0, left: 0, wall: 0, car: 0, each: 0, foot: 0, post: 0, jump: 0, crossed: 0, red: 0, photographed: 0, loose: 0, worst: 0 }, where = {}, lights = new WeakMap(), stood = new Map(), high = new WeakMap();
      const hit = (key, r, more = '') => { n[key]++; (where[key] ??= new Set()).add(`${Math.round(r.x)} ${Math.round(r.z)}${more}`); };
      for (let i = 0; i < 4000 && !ctx.scene.getObjectByName('cyclists-near'); i++) { ctx._update(0.05); await new Promise((q) => { setTimeout(q, 0); }); }
      land(x, z);
      const bones = ctx.scene.getObjectByName('people-scanned').userData.bones, { joints, data, stride } = bones, bind = new ctx.THREE.Matrix4();
      /** Where a joint of a photographed rider is, in the measures of a bike of size 1: to the left, up, ahead. ball: not the ankle, but the sole under the ball of that foot. */
      const joint = ({ scan: { e, row } }, name, ball) => {
        const j = joints.indexOf(`Bip01_${name}`), o = row * stride + j * 12, v = new ctx.THREE.Vector3().setFromMatrixPosition(bind.fromArray(e.inverse, j * 16).invert());
        if (ball) { v.y = 0; v.z += 0.13 * (e.tall / 1.75); }
        return [0, 4, 8].map((c) => (data[o + c] * v.x + data[o + c + 1] * v.y + data[o + c + 2] * v.z + data[o + c + 3]) / (e.tall / 1.75));
      };
      let longest = 0, at = '', speed = 0;
      for (let i = 0; i < 3600; i++) {
        ctx._update(0.05);
        if (i % 25 === 0) await new Promise((q) => { setTimeout(q, 0); });
        if (i % 5 || i < 200) continue;
        const list = ctx.cyclists.list.filter((r) => r.shown > 0.9);
        for (const r of list) {
          n.poses++; speed += r.v;
          const dx = Math.sin(r.h), dz = Math.cos(r.h);
          if (r.scan?.row >= 0 && r.scan.seen === bones.frame && r.scan.wait === 0 && !r.stand) { // the wrist just behind and above the grip, the ball of the foot on the pedal
            n.photographed++;
            for (const [s, out, turn] of [['L', 1, r.crank], ['R', -1, r.crank + Math.PI]]) {
              const hand = joint(r, `${s}_Hand`), foot = joint(r, `${s}_Foot`, true), grip = Math.hypot(hand[0] - 0.27 * out, hand[1] - 1.14, hand[2] - 0.145), pedal = Math.hypot(foot[0] - 0.125 * out, foot[1] - 0.31 - 0.17 * Math.cos(turn), foot[2] - 0.17 * Math.sin(turn));
              n.worst = Math.max(n.worst, grip, pedal);
              if (!(grip < 0.05 && pedal < 0.05)) hit('loose', r, ` ${r.scan.e.name} ${s}: hand ${grip.toFixed(2)}, foot ${pedal.toFixed(2)}`);
            }
          }
          const [best, wrong] = window.__beside(r);
          if (best > 0.5) hit('off', r, ` ${best.toFixed(1)}`);
          else if (wrong && ![...ctx.cyclists.list, ...(ctx.crowd?.groups ?? [])].some((o) => o !== r && Math.hypot(o.x - r.x, o.z - r.z) < 14)) hit('left', r); // or else they may be passing somebody
          ctx.placing = true; // only what stands still: cars and trams are counted below
          const wall = ctx.blockedAt(r.x, r.z);
          ctx.placing = false;
          if (wall) hit('wall', r, ` ${wall.kind}`);
          if (ctx.trams?.at(r.x, r.z, 0)) hit('car', r, ' tram');
          if (ctx.postAt?.(r.x, r.z, 0.15, dx, dz)) hit('post', r);
          for (const v of ctx.traffic.vehicles) if (!v.gone && v.heading !== null && Math.abs(v.x - r.x) < 12 && Math.abs(v.z - r.z) < 12) {
            const a = (r.x - v.x) * Math.sin(v.heading) + (r.z - v.z) * Math.cos(v.heading), b = (r.x - v.x) * Math.cos(v.heading) - (r.z - v.z) * Math.sin(v.heading);
            if (Math.abs(a) < v.type.length / 2 && Math.abs(b) < v.type.width / 2 && Math.abs(v.y - r.height) < 2) hit('car', r, ` ${v.type.name} v${v.speed.toFixed(0)}, rider v${r.v.toFixed(1)}`);
          }
          for (const o of list) if (o !== r && Math.hypot(o.x - r.x, o.z - r.z) < 0.45) hit('each', r, ` v${r.v.toFixed(1)}/${o.v.toFixed(1)}`);
          for (const g of ctx.crowd?.groups ?? []) if (g.shown > 0.9 && Math.hypot(g.x - r.x, g.z - r.z) < 0.4) hit('foot', r, ` v${r.v.toFixed(1)}/${g.v.toFixed(1)}`);
          const light = ctx.streetDetails.lightAt(r.x, r.z, dx, dz) ?? null; // null: not across a street at its lights
          if (light !== null && lights.get(r) === null) { n.crossed++; if (!light.green && [-1, 1].every((s) => ctx.streetDetails.lightAt(r.x, r.z, dx, dz, s)?.green === false)) hit('red', r, ` v${r.v.toFixed(1)}`); }
          lights.set(r, light);
          const last = high.get(r);
          if (last && Math.abs(r.height - last[0]) > 0.12 + 0.12 * Math.hypot(r.x - last[1], r.z - last[2])) hit('jump', r, ` ${(r.height - last[0]).toFixed(2)}`);
          high.set(r, [r.height, r.x, r.z]);
          const s = r.v < 0.3 ? (stood.get(r) || 0) + 0.25 : 0;
          stood.set(r, s);
          if (s > longest) { longest = s; at = `${Math.round(r.x)} ${Math.round(r.z)}`; }
        }
      }
      return { n, where: Object.fromEntries(Object.entries(where).map(([k, v]) => [k, [...v].slice(0, 25)])), longest, at, speed: speed / n.poses, about: n.poses / 680, wanted: ctx.stats.cyclistsWanted };
    }, { x, z });
    check(`cyclists ride at ${name}`, r.about >= least && r.speed > 3, `${r.about.toFixed(1)} on average, at least ${least}; ${(r.speed * 3.6).toFixed(0)} km/h`);
    check(`nobody stands still for good at ${name}`, r.longest < LONGEST, `longest ${Math.round(r.longest)} s (${r.at}), at most ${LONGEST}`);
    for (const k in sum) sum[k] = k === 'worst' ? Math.max(sum[k], r.n[k]) : sum[k] + r.n[k];
    where.push([name, r.where, r.n, r.wanted]);
  }
  const share = (k) => (100 * sum[k]) / sum.poses;
  const most = (what, k, limit) => check(what, share(k) <= limit, `${share(k).toFixed(2)}% of ${sum.poses} poses, at most ${limit}%`);
  most('they stay on the path', 'off', 0.2);
  most('they keep right with nobody near', 'left', 0.5);
  most('nobody rides in a wall', 'wall', 0);
  most('nobody rides through a car or tram', 'car', 0.1);
  most('nobody rides through somebody else on a bike', 'each', 0.2);
  most('nobody rides through people on foot', 'foot', 0.2);
  most('nobody rides through posts', 'post', 0.2);
  most('nobody jumps up or down', 'jump', 0.5);
  check('the photographed riders near the camera hold the grips and stand on the pedals', sum.photographed > 200 && sum.loose === 0, `${sum.loose} hands or feet elsewhere, at most ${(sum.worst * 100).toFixed(1)} cm off, in ${sum.photographed} poses, more than 200 needed`);
  // Within a second of green it isn't a red light run: the wheel is on the street a moment before or after.
  check('they wait for a red light', sum.crossed >= 10 && sum.red <= 0.1 * sum.crossed, `${sum.red} of ${sum.crossed} went at red, at most 10%`);
  if (list || failed) console.log(JSON.stringify(where, null, 1));
  const errors = await city.errors();
  const known = await city.page.evaluate(async () => { // drivers have to know every place where a cycle path crosses their street, to stop before it and not on it
    const { ctx } = window.__game, cells = new Map(), out = [];
    let all = 0;
    for (const s of (await ctx.load('roads')).segments) if (s.c === 'cycleway' && !s.tu && !s.br && !s.lv) for (let i = 0; i < s.p.length - 2; i += 2) {
      const [ax, ay, bx, by] = s.p.slice(i, i + 4).map((v) => v / 10), n = Math.ceil(Math.hypot(bx - ax, by - ay)) || 1;
      for (let k = 0; k <= n; k++) { // every metre: into the cell it lies in
        const x = ax + ((bx - ax) * k) / n, z = -(ay + ((by - ay) * k) / n), key = `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
        if (!cells.has(key)) cells.set(key, new Set());
        cells.get(key).add(s.p.slice(i, i + 4).join());
      }
    }
    for (const l of ctx.traffic.network.lanes) {
      if (l.highway || l.bridge || l.seg.lv || l.internal) continue;
      for (let i = 0; i < l.xz.length - 2; i += 2) {
        const [ax, az, bx, bz] = l.xz.slice(i, i + 4), long = Math.hypot(bx - ax, bz - az), near = new Set();
        for (let d = 0; d <= long; d++) for (const q of cells.get(`${Math.floor((ax + ((bx - ax) * d) / long) / 4)},${Math.floor((az + ((bz - az) * d) / long) / 4)}`) ?? []) near.add(q);
        for (const q of near) {
          const [px, py, qx, qy] = q.split(',').map((v) => v / 10), side = (x, z) => ((x - ax) * (bz - az) - (z - az) * (bx - ax)) / long, a = side(px, -py), b = side(qx, -qy), t = a / (a - b);
          if (a * b > 1e-6 || Math.abs(a - b) < 0.4 * Math.hypot(qx - px, qy - py)) continue; // not across, or nearly along the street
          const x = px + (qx - px) * t, z = -(py + (qy - py) * t), at = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / long;
          if (at < 0 || at > long) continue;
          all++;
          if (!l.zebras.some((o) => Math.abs(o - l.cum[i / 2] - at) < 4)) out.push([Math.round(x), Math.round(z)]);
        }
      }
    }
    return { all, out };
  });
  check('drivers know where cycle paths cross their street', known.all > 2000 && known.out.length <= 12, `${known.out.length} of ${known.all} they do not, at most 12: ${JSON.stringify(known.out.slice(0, 12))}`); // counts every lane and piece. 0 of 5000; 1062 before the drivers looked for cycle paths
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
