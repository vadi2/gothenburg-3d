// On foot: walks, stands still at once, looks round and stays so, goes along walls, up and down steps, not into the water, off the bike and
// on it again; with keys, mouse, touch and gamepad. Build first (npm run build).
// Usage: node tests/walk.mjs [outDir]
// run-all: 130 s, 2 GB
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { gameReady, hurry, startUndrawn } from './lib/frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const t0 = Date.now();
const check = (name, ok, detail = '') => { console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(5)}s ${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
const errors = [];
const ONLY = 'terrain,roads,buildings,water,bridges,stairs,posts,gamepad,look-around,touch-controls';

/** A page with the streets, houses, water and steps of the city, and nothing that moves. */
async function open(query, options) {
  const context = await browser.newContext(options), page = await context.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && /^\[/.test(m.text()) && errors.push(m.text())); // a feature that did not start, a landing that failed
  await page.addInitScript(() => {
    const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [pad];
    window.__pad = pad;
  });
  await startUndrawn(page);
  const load = async (q) => {
    await page.goto(`http://localhost:${PORT}/?t=12&only=${ONLY}${q}`, { waitUntil: 'commit' });
    await gameReady(page);
    await page.evaluate(() => { const { ctx } = window.__game; window.__t = 0; ctx.onUpdate((dt) => { window.__t += dt; }); }); // game time: how fast this machine draws must not decide the outcome
  };
  await load(query);
  const play = (s) => page.evaluate((d) => { const end = window.__t + d; return new Promise((r) => { const f = () => (window.__t < end ? requestAnimationFrame(f) : r()); f(); }); }, s);
  const now = () => page.evaluate(() => {
    const { ctx, player: p } = window.__game, c = ctx.camera, d = c.getWorldDirection(new ctx.THREE.Vector3());
    return { x: p.position.x, y: p.position.y, z: p.position.z, heading: p.heading, speed: p.speed, walking: p.walking, mode: ctx.mode, bike: p.model.visible,
      view: Math.atan2(d.x, d.z), up: Math.asin(d.y) * 57.3, eye: c.position.y - p.position.y, away: Math.hypot(c.position.x - p.position.x, c.position.z - p.position.z) };
  });
  const hold = async (key, s) => { await page.keyboard.down(key); await play(s); await page.keyboard.up(key); };
  return { context, page, play, now, hold, load };
}
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const turned = (a, b) => { const d = b.heading - a.heading; return Math.atan2(Math.sin(d), Math.cos(d)) * 57.3; }; // > 0 to the left
const m = (v) => `${v.toFixed(2)} m`;

async function desktop() {
  const d = await open('&walk&x=545&z=800', { viewport: { width: 900, height: 500 } }), { page, play, now, hold } = d;
  await play(0.5);
  let a = await now(), b;
  check('?walk lands on foot, with no bike', a.walking && !a.bike && a.mode === 'ride');
  check('and sees with its own eyes', a.away < 0.01 && a.eye > 1.6 && a.eye < 2, `${m(a.eye)} up, ${m(a.away)} away`);
  const beside = await page.evaluate(() => { const { ctx, player: { position: p } } = window.__game; const r = ctx.nearestRoad(p.x, p.z, 30, (s) => ['primary', 'secondary', 'tertiary', 'residential', 'unclassified'].includes(s.cls)); return r ? r.dist - r.seg.width / 2 : 99; });
  check('beside the carriageway, not in it', beside > 0.5, m(beside));

  await hold('KeyW', 2); b = await now(); await play(0.12); const still = await now(); await play(1); const later = await now();
  const ahead = Math.cos(Math.atan2(b.x - a.x, b.z - a.z) - a.heading);
  check('W walks where you look', far(a, b) > 3 && far(a, b) < 5.5 && ahead > 0.9, m(far(a, b)));
  check('and letting go you stand still', far(b, still) < 0.6 && far(still, later) < 0.001 && later.speed === 0, `${m(far(b, still))}, then ${m(far(still, later))}`);
  a = later; await hold('KeyS', 1); b = await now();
  check('S walks back', Math.cos(Math.atan2(b.x - a.x, b.z - a.z) - a.heading) < -0.9 && Math.abs(turned(a, b)) < 0.1, m(far(a, b)));
  await play(0.3); a = await now(); await hold('KeyA', 0.8); await play(0.2); b = await now();
  check('A turns left on the spot', turned(a, b) > 40 && far(a, b) < 0.01, `${turned(a, b).toFixed(0)}°`);
  a = b; await hold('KeyD', 0.8); await play(0.2); b = await now();
  check('D turns right', turned(a, b) < -40 && far(a, b) < 0.01, `${turned(a, b).toFixed(0)}°`);
  a = b; await hold('KeyQ', 0.6); await play(0.2); b = await now();
  const across = Math.sin(Math.atan2(b.x - a.x, b.z - a.z) - a.heading);
  check('Q steps to the left', far(a, b) > 0.4 && across > 0.9 && Math.abs(turned(a, b)) < 0.1, m(far(a, b)));
  a = await now(); await page.keyboard.down('ShiftLeft'); await page.keyboard.down('KeyS'); await play(0.7); b = await now(); await page.keyboard.up('KeyS'); await page.keyboard.up('ShiftLeft');
  check('Shift walks faster', b.speed < -2.5, `${b.speed.toFixed(1)} m/s, backwards`);

  await play(0.3); a = await now();
  const drag = async (dx, dy) => { await page.mouse.move(450, 250); await page.mouse.down(); await page.mouse.move(450 + dx, 250 + dy, { steps: 6 }); await page.mouse.up(); await play(0.3); };
  await drag(200, 0); b = await now();
  check('dragging right shows what is to the left', turned(a, b) > 40 && Math.abs(Math.sin(b.view - b.heading)) < 0.01, `${turned(a, b).toFixed(0)}°`);
  await drag(0, 230); b = await now();
  check('dragging down looks up at the roofs', b.up > 30, `${b.up.toFixed(0)}° up`);
  await play(3); await hold('KeyW', 2); a = await now();
  check('and the view stays there, also while walking', Math.abs(a.up - b.up) < 0.5 && Math.abs(turned(b, a)) < 0.1, `${a.up.toFixed(0)}° up`);

  // Off the bike and on it again.
  const words = () => page.evaluate(() => { const shown = (e) => e.getClientRects().length > 0; return { speed: shown(document.querySelector('#hud-speed')), pressed: [...document.querySelectorAll('#hud-travel [aria-pressed=true]')].map((e) => e.textContent).join(), keys: document.querySelector('#hud-help').textContent }; });
  let w = await words();
  check('no speed on foot, and the keys for walking', !w.speed && w.pressed === 'Walk' && w.keys.includes('Get on the bike'), JSON.stringify(w));
  a = await now(); await page.keyboard.press('KeyG'); await play(1); b = await now(); w = await words();
  check('G gets on the bike, right here', !b.walking && b.bike && far(a, b) < 0.5 && b.away > 1 && w.speed && w.pressed === 'Ride' && w.keys.includes('Get off and walk'), JSON.stringify({ w, away: b.away }));
  await hold('KeyW', 2); await page.keyboard.press('KeyG'); await play(0.9); a = await now(); await play(1); b = await now();
  check('G gets off, and one stands', b.walking && !b.bike && b.away < 0.01 && far(a, b) < 0.001);
  await page.keyboard.press('KeyF'); await play(0.3);
  await page.click('#hud-travel button:first-child'); check('the words in the air choose too', !(await now()).walking);
  await page.click('#hud-travel button:last-child');
  await page.keyboard.press('KeyF');
  await page.waitForFunction(() => window.__game.ctx.mode === 'ride' && !window.__game.ctx.loading.active && window.__game.player.position.lengthSq() > 0, null, { timeout: 120_000 });
  await play(0.3); b = await now();
  check('and one lands on foot', b.walking && !b.bike && b.away < 0.01);

  // The gamepad.
  await page.evaluate(() => { window.__game.player.spawnOnRoad(545, 800, 0); dispatchEvent(new Event('gamepadconnected')); window.__pad.axes = [0, -1, 0, 0]; });
  a = await now(); await play(1); b = await now();
  check('the left stick walks', b.speed > 2 && far(a, b) > 0.5, m(far(a, b)));
  await page.evaluate(() => { window.__pad.axes = [0, 0, 0, 0]; }); await play(0.3); a = await now();
  await page.evaluate(() => { window.__pad.axes = [1, 0, 0, 0]; }); await play(0.5); b = await now();
  check('and to the right', Math.sin(Math.atan2(b.x - a.x, b.z - a.z) - a.heading) < -0.8, m(far(a, b)));
  await page.evaluate(() => { window.__pad.axes = [0, 0, 1, 0]; }); await play(0.2); a = await now(); await play(0.5); b = await now();
  check('the right stick turns', turned(a, b) < -40 && far(a, b) < 0.01, `${turned(a, b).toFixed(0)}°`);
  await page.evaluate(() => { window.__pad.axes = [0, 0, 0, 0]; window.__pad.buttons[1] = { pressed: true, value: 1 }; }); await play(0.2);
  check('B gets on the bike', !(await now()).walking);
  await page.evaluate(() => { window.__pad.buttons[1] = { pressed: false, value: 0 }; }); await play(0.2);
  await page.keyboard.press('KeyG'); await play(1);

  // Against walls, posts and the water, step by step without waiting for frames.
  await hurry(page, true);
  await page.evaluate(() => { // lamps every 7 m: the real ones are not loaded here
    const { ctx } = window.__game, items = [];
    window.__places = [[545, 800], [-690, 640], [-250, 250], [60, 60], [-330, 420], [300, 420], [-120, -60], [820, 1210]];
    for (const [x, z] of window.__places) for (let i = -84; i <= 84; i += 7) for (let j = -84; j <= 84; j += 7) items.push({ x: x + i, z: z + j });
    window.__lamps = true;
    ctx.posts.push({ kind: 'lamp', items, parts: [[0, 0, 0, 0, 0.1]], away: () => !window.__lamps });
  });
  await page.waitForFunction(() => window.__game.ctx.postsIndexed, null, { timeout: 120_000 });
  const tour = await page.evaluate(() => {
    const { ctx, player: p } = window.__game, dt = 1 / 60;
    const report = { inside: 0, near: 0, posts: 0, lamps: 0, road: [], stuck: [], along: 0, wet: 0, jumps: 0, tries: 0 };
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [x, z] of window.__places) for (let k = 0; k < 6; k++) {
      p.spawnOnRoad(x + random() * 60 - 30, z + random() * 60 - 30, random() * 6.28);
      report.tries++;
      const from = p.position.clone(), lane = ctx.nearestRoad(from.x, from.z, 20, (s) => s.level === 0 && ['primary', 'secondary', 'tertiary', 'residential', 'unclassified'].includes(s.cls));
      if (lane && lane.dist < lane.seg.width / 2) report.road.push([from.x.toFixed(0), from.z.toFixed(0)]);
      let eye = ctx.camera.position.y;
      for (let n = 0; n < 1500; n++) { // 25 s: straight on, against whatever comes, now and then another way
        if (n % 400 === 399) p.heading += 1 + random();
        p.autopilot = { throttle: 1 };
        ctx._update(dt);
        const { x: px, z: pz } = p.position, hit = ctx.blockedAt(px, pz);
        if (hit) report[hit.kind === 'water' ? 'wet' : 'inside']++;
        else if (Array.from({ length: 12 }, (_, i) => i * Math.PI / 6).some((a) => ctx.blockedAt(px + Math.sin(a) * 0.25, pz + Math.cos(a) * 0.25))) report.near++; // the eyes would look through the wall
        if (n > 60 && ctx.postAt(px, pz, 0.2, undefined, undefined, p.position.y)) report.posts++;
        if (ctx.postAt(px, pz, 0.45, undefined, undefined, p.position.y)) report.lamps++;
        if (p.wall && p.speed > 1) report.along++;
        if (n > 5 && Math.abs(ctx.camera.position.y - eye) > 0.12) report.jumps++;
        eye = ctx.camera.position.y;
      }
      // Whoever stands before something must get away from it, one way or another.
      const end = p.position.clone();
      let away = 0;
      for (let a = 0; a < 8 && away < 0.8; a++) { p.heading += Math.PI / 4; for (let n = 0; n < 30; n++) ctx._update(dt); away = Math.max(away, p.position.distanceTo(end)); }
      if (away < 0.8) report.stuck.push([end.x.toFixed(1), end.z.toFixed(1), from.distanceTo(end).toFixed(0)]);
    }
    p.autopilot = null;
    window.__lamps = false;
    return report;
  });
  check('never inside a house or in the water', !tour.inside && !tour.wet, JSON.stringify(tour));
  check('nor so near that one looks into it', !tour.near, `${tour.near} steps`);
  check('nor in a lamp, but round it', !tour.posts && tour.lamps > 100, `${tour.posts} steps in one, ${tour.lamps} close by`);
  check('lands beside the carriageway nearly everywhere', tour.road.length < 6, JSON.stringify(tour.road));
  check('goes along the walls', tour.along > 200, `${tour.along} steps`);
  check('never stuck', !tour.stuck.length, JSON.stringify(tour.stuck));
  check('and the eyes never jump', !tour.jumps, String(tour.jumps));

  // The straight stairs around here with nothing in the way: up them and down again.
  const steps = await page.evaluate(() => {
    const { ctx, player: p } = window.__game, dt = 1 / 60, found = [], report = { walked: 0, high: 0, bumps: [], short: [], under: [] };
    for (const [x, z] of [[-690, 1000], [600, 1150], [-250, 250], [60, 60]]) ctx.nearestRoad(x, z, 700, (s) => { if (s.cls === 'steps' && !s.bridge && !(s.level < 0) && s.xz.length === 4 && !found.includes(s)) found.push(s); return false; });
    for (const { xz: [x0, z0, x1, z1] } of found) {
      const long = Math.hypot(x1 - x0, z1 - z0);
      if (long < 5 || long > 30) continue;
      for (const [ax, az, bx, bz] of [[x0, z0, x1, z1], [x1, z1, x0, z0]]) {
        p.spawn(ax, az, Math.atan2(bx - ax, bz - az), ctx.groundAt(ax, az));
        const clear = [0, 0.25, 0.5, 0.75, 1].every((t) => { const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; return [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].every(([i, j]) => !ctx.blockedAt(x + i, z + j)); }); // asked from here: what lies under a deck is open only to who is down there
        if (!clear) continue;
        for (let most = 40, laid = -1; most-- && laid !== ctx.stats.stairs;) { laid = ctx.stats.stairs; for (let k = 0; k < 3; k++) ctx._update(dt); } // until the stones near here are laid
        p.spawn(ax, az, Math.atan2(bx - ax, bz - az), ctx.groundAt(ax, az));
        const at = `${ax.toFixed(0)},${az.toFixed(0)}`, y0 = p.position.y;
        let eye = 0, bump = 0, least = 9, n = 0;
        p.autopilot = { throttle: 1 };
        for (; n < (long / 2.2) * 60 + 30 && Math.hypot(p.position.x - ax, p.position.z - az) < long; n++) {
          ctx._update(dt);
          const y = ctx.camera.position.y;
          if (n) bump = Math.max(bump, Math.abs(y - eye));
          eye = y;
          least = Math.min(least, y - ctx.groundAt(p.position.x, p.position.z) - (ctx.stairAt?.(p.position.x, p.position.z) || 0));
        }
        report.walked++;
        report.high = Math.max(report.high, Math.abs(p.position.y - y0));
        if (Math.hypot(p.position.x - ax, p.position.z - az) < long - 0.3) report.short.push(at);
        if (bump > 0.1) report.bumps.push(`${at} ${bump.toFixed(2)}`);
        if (least < 1.2) report.under.push(`${at} ${least.toFixed(2)}`);
      }
    }
    p.autopilot = null;
    report.built = ctx.stats.stairs;
    return report;
  });
  check('up and down the steps, all the way', steps.walked > 100 && steps.built > 50 && steps.high > 2 && !steps.short.length, JSON.stringify(steps));
  check('with calm eyes, never near the stone', !steps.bumps.length && !steps.under.length);

  // The stair up Kvarnberget has walls and railings: up both its flights, not off its platform, and not through the wall from the street.
  const wall = await page.evaluate(() => {
    const { ctx, player: p } = window.__game, over = () => ctx.stairAt(p.position.x, p.position.z);
    const walk = (x, z, tx, tz, seconds) => {
      p.spawn(x, z, Math.atan2(tx - x, tz - z), ctx.groundAt(x, z));
      for (let most = 40, laid = -1; most-- && laid !== ctx.stats.stairs;) { laid = ctx.stats.stairs; for (let k = 0; k < 3; k++) ctx._update(1 / 60); }
      p.autopilot = { throttle: 1 };
      let most = 0;
      for (let n = 0; n < seconds * 60; n++) { ctx._update(1 / 60); most = Math.max(most, over()); }
      p.autopilot = null;
      return { most: +most.toFixed(2), left: +Math.hypot(tx - p.position.x, tz - p.position.z).toFixed(1), over: +over().toFixed(2) };
    };
    return { up: walk(-242.5, -239.5, -229.6, -244.9, 14), on: walk(-231.4, -243.4, -234.5, -230.8, 6), off: walk(-232, -244, -229, -251, 4), through: walk(-234.5, -247, -232.5, -242.5, 2) };
  });
  check('up a stair with walls to its platform, where the railing stops one, and on to its top', wall.up.over > 3 && wall.up.left < 1.5 && wall.on.left < 1.5 && wall.off.over > 3, JSON.stringify(wall));
  check('and not through its wall from below', !wall.through.most, JSON.stringify(wall.through));

  // Straight at the canal from Gustaf Adolfs torg, and along the quay.
  const quay = await page.evaluate(() => {
    const { ctx, player: p } = window.__game;
    let dry = null;
    for (let z = 0; z < 200 && !dry; z++) if (ctx.blockedAt(0, z)?.kind === 'water') dry = z;
    p.spawn(0, dry - 8, 0, ctx.groundAt(0, dry - 8)); p.autopilot = { throttle: 1 };
    let wet = 0;
    for (let n = 0; n < 900; n++) { ctx._update(1 / 60); if (ctx.blockedAt(p.position.x, p.position.z)) wet++; }
    p.autopilot = null;
    return { shore: dry, wet, x: p.position.x, z: p.position.z };
  });
  check('stops at the edge of the canal, or goes along it', !quay.wet && quay.z > quay.shore - 6, JSON.stringify(quay));
  await d.context.close();
}

async function phone() {
  const f = await open('&ride&x=545&z=800', { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }), { page, play, now } = f;
  const cdp = await f.context.newCDPSession(page);
  const touch = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([id, x, y]) => ({ id, x, y })) });
  await play(0.3);
  check('?ride lands on the bike', !(await now()).walking);
  await page.tap('#touch .hop'); await play(1);
  let a = await now(), b;
  check('the button gets off', a.walking && !a.bike && (await page.textContent('#touch .hop')) === 'Ride');
  await touch('touchStart', [1, 100, 600]); await touch('touchMove', [1, 100, 530]); await play(1.5); b = await now();
  check('the left thumb walks', far(a, b) > 1.5 && Math.abs(turned(a, b)) < 1, m(far(a, b)));
  await touch('touchStart', [1, 100, 530], [2, 280, 300]);
  for (let y = 310; y <= 420; y += 10) await touch('touchMove', [1, 100, 530], [2, 280 + (y - 300) / 2, y]);
  await play(0.3); a = await now();
  check('the right one looks round and up', a.up > 25 && turned(b, a) > 20, `${a.up.toFixed(0)}° up, ${turned(b, a).toFixed(0)}° left`);
  await touch('touchEnd', [2, 335, 420]); await touch('touchEnd'); await play(0.12); a = await now(); await play(1); b = await now();
  check('both let go: still, and looking at the same', far(a, b) < 0.001 && Math.abs(a.up - b.up) < 0.1 && a.up > 25);
  await touch('touchStart', [1, 100, 600]); await touch('touchMove', [1, 100, 660]); await play(0.8); await touch('touchEnd'); a = await now();
  check('pulled back it walks back', Math.cos(Math.atan2(a.x - b.x, a.z - b.z) - b.heading) < -0.8, m(far(a, b)));
  // The next visit, and the next landing, are on foot again.
  await f.load('&x=545&z=800');
  check('the choice is kept for the next visit', (await now()).walking && (await now()).mode === 'fly');
  await page.tap('#hud-travel button:first-child');
  check('and can be changed from the air', !(await now()).walking);
  await f.context.close();
}

try {
  await Promise.all([desktop(), phone()]);
  check('no page errors', !errors.length, errors.join('; '));
} catch (e) { check('test ran', false, e.message); }
await browser.close();
server.kill();
console.log(failed ? `${failed} checks failed` : 'All good.');
process.exit(failed ? 1 : 0);
