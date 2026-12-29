// Over the river by ferry: aboard over the gangway, across, and off at the other side, on foot and by bike, all lines both ways. Nobody ends up in the
// water, in a wall or stuck: not in the gate as it closes, not when changing to the bike, the air or another place, not when the wait is skipped.
// The game is stepped with a clock of its own. Build first (npm run build).
// Usage: node tests/ferry-ride.mjs [outDir]
// run-all: 170 s, 2 GB
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { gameReady, startUndrawn } from './lib/frames.mjs';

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
const page = await (await browser.newContext({ viewport: { width: 900, height: 500 } })).newPage();
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => (m.type() === 'error' || m.text().includes('[ferry-ride]')) && errors.push(m.text()));
await page.addInitScript(() => {
  window.__pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  navigator.getGamepads = () => [window.__pad];
});
await startUndrawn(page);
const open = async (query) => { await page.goto(`http://localhost:${PORT}/?t=12&only=terrain,roads,buildings,water,terrain-drape,bridges,boats,ferry-ride,posts,gamepad,look-around${query}`, { waitUntil: 'commit' }); await gameReady(page); };
await open('&walk&x=-600&z=-125');

await page.evaluate(() => {
  const { ctx, player: p } = window.__game, { boats } = ctx, dt = 1 / 30;
  const kit = window.__ferry = {
    dt, step(n = 1) { for (; n > 0; n--) ctx._update(dt); },
    local(b, v = p.position) { const x = v.x - b.x, z = v.z - b.z, s = Math.sin(b.heading), c = Math.cos(b.heading); return { x: x * c - z * s, z: x * s + z * c }; },
    /** Moves the clock of the ferries on to the moment one has just come in there. */
    arrive(q, since = 0.1) { for (let n = 0; n < 960 && boats.ferries[q.ferry].at !== q.end; n++) boats.update(0.5); const b = boats.ferries[q.ferry]; boats.update(since - b.since); return b; },
    /** On the pontoon, looking at the ferry. */
    ashore(q, walking) { ctx.mode = 'ride'; p.walking = walking; p.autopilot = null; p.spawn(q.x, q.z, q.heading + Math.PI); },
    dry() { const { x, y, z } = p.position; return y > -0.4 && y < 0.6 && ctx.blockedAt(x, z) === null; },
    crossings: [],
  };
  for (const q of boats.berths) for (const walking of [true, false]) {
    const b = kit.arrive(q), to = boats.berths.find((o) => o.ferry === q.ferry && o.end !== q.end), r = { line: `${q.stage} to ${to.stage}`, how: walking ? 'on foot' : 'by bike', wet: 0, moved: 0, turned: 0, camera: 0, steep: 0 };
    kit.ashore(q, walking); kit.step();
    const go = walking ? 1 : 0.3, side = Math.sign(kit.local(b).z);
    let y = p.position.y;
    const watch = () => { if (!kit.dry()) r.wet++; r.steep = Math.max(r.steep, Math.abs(p.position.y - y)); y = p.position.y; };
    p.autopilot = { throttle: go };
    for (r.boarding = 0; r.boarding < 40 && b.at === q.end && kit.local(b).z * side > 2; r.boarding += dt) { kit.step(); watch(); }
    p.autopilot = { throttle: 0 }; kit.step(240); // a bike rolls on for a while
    r.aboard = ctx.ferry.aboard === b;
    const here = kit.local(b), eye = kit.local(b, ctx.camera.position), turn = p.heading - b.heading, from = p.position.clone();
    for (r.time = 0; r.time < 400 && b.at !== to.end; r.time += dt) {
      kit.step(); watch();
      const now = kit.local(b), cam = kit.local(b, ctx.camera.position);
      r.moved = Math.max(r.moved, Math.hypot(now.x - here.x, now.z - here.z)); r.camera = Math.max(r.camera, Math.hypot(cam.x - eye.x, cam.z - eye.z));
      const off = p.heading - b.heading - turn; r.turned = Math.max(r.turned, Math.abs(Math.atan2(Math.sin(off), Math.cos(off))));
    }
    r.sailed = p.position.distanceTo(from);
    p.autopilot = { throttle: go };
    for (r.leaving = 0; r.leaving < 40 && Math.hypot(p.position.x - to.x, p.position.z - to.z) > 0.8; r.leaving += dt) { kit.step(); watch(); }
    p.autopilot = null; kit.step(30);
    r.off = ctx.ferry.aboard === null && Math.hypot(p.position.x - to.x, p.position.z - to.z);
    kit.crossings.push(r);
  }
});
const rides = await page.evaluate(() => window.__ferry.crossings);
check('Three lines with a gangway at both ends', rides.length === 12, `${rides.length / 4} lines`);
for (const r of rides) {
  check(`${r.line}, ${r.how}`, r.aboard && r.sailed > 250 && r.off !== false && r.off < 2.5 && !r.wet && r.moved < 0.01 && r.turned < 0.001 && r.camera < 1.2 && r.steep < 0.15,
    `aboard in ${r.boarding.toFixed(0)} s, ${r.time.toFixed(0)} s over ${r.sailed.toFixed(0)} m, off in ${r.leaving.toFixed(0)} s; ${JSON.stringify(r, (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v))}`);
}

// The timetable: no two hulls ever meet, and somewhere to go every four minutes.
const table = await page.evaluate(() => {
  const { boats } = window.__game.ctx, start = boats.time.value, out = { least: Infinity, waits: {} };
  const spots = (b) => [-14, -7, 0, 7, 14].map((d) => [b.x + Math.sin(b.heading) * d, b.z + Math.cos(b.heading) * d]);
  const last = {};
  for (let s = 0; s < boats.period * 2; s += 0.5) {
    boats.update(0.5);
    const at = boats.moving.map(spots);
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (boats.moving[i].kind === 'ferry' || boats.moving[j].kind === 'ferry') for (const [ax, az] of at[i]) for (const [bx, bz] of at[j]) out.least = Math.min(out.least, Math.hypot(ax - bx, az - bz));
    for (const q of boats.berths) {
      const key = `${q.stage} to ${boats.stages[q.ferry][1 - q.end]}`;
      if (boats.ferries[q.ferry].at === q.end) { if (last[key] !== undefined) out.waits[key] = Math.max(out.waits[key] ?? 0, s - last[key]); last[key] = s; }
    }
  }
  boats.update(start - boats.time.value);
  return out;
});
check('No ferry comes near another boat', table.least > 9, `${table.least.toFixed(1)} m between their middle lines`);
check('A ferry every few minutes', Object.values(table.waits).length === 4 && Object.values(table.waits).every((w) => w < 400), JSON.stringify(table.waits));

// In the gate and on the gangway as it closes.
const gate = await page.evaluate(() => {
  const { ctx, player: p } = window.__game, { boats } = ctx, kit = window.__ferry, out = [];
  for (const q of boats.berths) for (const walking of [true, false]) for (let e = 13; e < 14.5 + q.long + 1.5; e += 0.4) for (const x of [-0.9, 0.9]) {
    const b = kit.arrive(q, 20), s = q.end ? 1 : -1, sin = Math.sin(b.heading), cos = Math.cos(b.heading);
    kit.ashore(q, walking); kit.step();
    p.spawn(b.x + x * cos + e * s * sin, b.z - x * sin + e * s * cos, b.heading);
    kit.step(2);
    if (ctx.blockedAt(p.position.x, p.position.z)) continue; // the rail
    boats.update(b.left - 6.5); kit.step(Math.round(6.4 / kit.dt));
    let bad = kit.dry() ? '' : 'wet';
    const on = ctx.ferry.aboard === b;
    kit.step(300);
    if (!kit.dry()) bad = 'wet later';
    if ((ctx.ferry.aboard === b) !== on) bad ||= 'neither aboard nor ashore';
    const at = p.position.clone(); let free = 0;
    for (const throttle of [1, -1]) { p.autopilot = { throttle }; kit.step(45); p.autopilot = null; kit.step(15); free = Math.max(free, Math.hypot(p.position.x - at.x, p.position.z - at.z)); if (!kit.dry()) bad ||= 'walked into the water'; }
    out.push({ stage: q.stage, walking, e: +e.toFixed(1), on, bad: bad || (free < 0.1 && !on ? 'stuck' : '') });
  }
  return out;
});
const bad = gate.filter((g) => g.bad);
check('Nobody is left in the gate as it closes', gate.length > 60 && !bad.length && gate.some((g) => g.on) && gate.some((g) => !g.on), `${gate.length} tried, ${gate.filter((g) => g.on).length} stayed aboard ${JSON.stringify(bad.slice(0, 6))}`);

// About the deck at random while she sails: into every corner, never through a wall.
const about = await page.evaluate(() => {
  const { ctx, player: p } = window.__game, { boats } = ctx, kit = window.__ferry, out = {};
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const walking of [true, false]) {
    const q = boats.berths[0], b = kit.arrive(q, 20), r = out[walking ? 'foot' : 'bike'] = { wet: 0, lost: 0, stuck: 0, ends: new Set(), camera: 0 };
    kit.ashore(q, walking); p.spawn(b.x, b.z, b.heading); kit.step(2);
    boats.update(b.left + 1);
    for (let n = 0; n < 90; n++) {
      const at = kit.local(b), before = p.heading;
      p.autopilot = { throttle: random() < 0.8 ? 1 : -1, steer: random() * 2 - 1, side: walking ? random() * 2 - 1 : 0 };
      for (let k = 0; k < 45; k++) { kit.step(); if (!kit.dry()) r.wet++; if (ctx.ferry.aboard !== b) r.lost++; r.camera = Math.min(r.camera, ctx.camera.position.y - p.position.y - 1); }
      const now = kit.local(b);
      if (Math.hypot(now.x - at.x, now.z - at.z) < 0.02 && Math.abs(p.heading - before) < 0.02) r.stuck++;
      r.ends.add(Math.round(now.z / 5));
    }
    p.autopilot = null; r.ends = r.ends.size;
  }
  return out;
});
for (const [how, r] of Object.entries(about)) check(`About the deck, ${how}`, !r.wet && !r.lost && r.stuck < 5 && r.ends > 3 && r.camera > -0.5, JSON.stringify(r));

// Changing one's mind out on the river.
const minds = await page.evaluate(() => {
  const { ctx, player: p } = window.__game, { boats } = ctx, kit = window.__ferry, out = {}, q = boats.berths[0];
  const sail = (walking) => { const b = kit.arrive(q, 20); kit.ashore(q, walking); p.spawn(b.x + 0.5, b.z, b.heading); kit.step(2); boats.update(b.left + 60); kit.step(3); return b; };
  const b = sail(true), at = kit.local(b);
  p.walk(); let far = 0; for (let n = 0; n < 45; n++) { kit.step(); const c = kit.local(b, ctx.camera.position); far = Math.max(far, Math.hypot(c.x - at.x, c.z - at.z)); }
  let now = kit.local(b); out.on = { bike: p.model.visible, moved: Math.hypot(now.x - at.x, now.z - at.z), far, model: p.model.position.distanceTo(p.position), dry: kit.dry() };
  p.walk(); kit.step(45); now = kit.local(b); out.offBike = { walking: p.walking, moved: Math.hypot(now.x - at.x, now.z - at.z), eye: ctx.camera.position.distanceTo(p.position) };
  const s = ctx.ferry.ashore(); out.saved = ctx.bridges.pierAt(s.x, s.z) !== null;
  p.spawnOnRoad(p.position.x, p.position.z, p.heading); kit.step(30); out.street = { dry: kit.dry(), ashore: ctx.ferry.aboard === null, wet: ctx.bridges.inWater(p.position.x, p.position.z) };
  sail(false); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF' })); const up = p.position.clone(); kit.step(60);
  out.air = { mode: ctx.mode, left: ctx.ferry.aboard === null, stays: p.position.distanceTo(up), panel: document.querySelector('#ferry-panel').hidden };
  return out;
});
check('On the bike out on the river', minds.on.bike && minds.on.moved < 0.01 && minds.on.far < 9 && minds.on.model < 0.01 && minds.on.dry, JSON.stringify(minds.on));
check('and off it again', minds.offBike.walking && minds.offBike.moved < 0.01 && minds.offBike.eye < 1.8, JSON.stringify(minds.offBike));
check('A city that loads again puts you ashore', minds.saved);
check('Back to the street leads to a street', minds.street.dry && minds.street.ashore && !minds.street.wet, JSON.stringify(minds.street));
check('and into the air one leaves the ferry behind', minds.air.mode === 'fly' && minds.air.left && minds.air.stays === 0 && minds.air.panel, JSON.stringify(minds.air));

// The panel, and the key for who does not want to wait. From here on the game runs by itself.
const state = () => page.evaluate(() => { const { ctx, player: p } = window.__game, r = document.querySelector('#ferry-panel'), b = ctx.ferry.aboard ?? ctx.boats.ferries[ctx.boats.berths[0].ferry]; return { text: r.hidden ? '' : r.innerText.replace(/\s+/g, ' '), aboard: !!ctx.ferry.aboard, at: b.at, since: b.since, left: b.left, dry: window.__ferry.dry(), spot: window.__ferry.local(b), dark: document.querySelector('#ferry-dark').classList.contains('on'), walking: p.walking }; });
const until = (fn) => page.waitForFunction(fn, null, { timeout: 120_000 });
await page.evaluate(() => { const { boats } = window.__game.ctx, q = boats.berths[0], b = window.__ferry.arrive(q, 20); window.__ferry.ashore(q, true); boats.update(b.left + 5); window.__ferry.step(8); });
let s = await state();
check('By the stage it says where the ferry goes, and when', /Ferry from Lindholmspiren To Stenpiren comes in \d:\d\d.*Come at once/.test(s.text), s.text);
await page.keyboard.press('KeyC');
await until(() => /leaves in/.test(document.querySelector('#ferry-panel').innerText) && !document.querySelector('#ferry-dark').classList.contains('on'));
s = await state(); check('C: and there one is', !s.aboard && s.dry, s.text);
// Who presses it on the gangway of a ferry that is about to leave: the next one lies elsewhere, and there would be only water.
for (const [berth, out, left] of [[0, 15, 6], [3, 15.5, 6.7]]) { // out: m from the middle of the ship; left: s until she leaves
  await page.evaluate(([berth, out, left]) => {
    const { ctx, player: p } = window.__game, { boats } = ctx, kit = window.__ferry, q = boats.berths[berth], b = kit.arrive(q, 20), far = q.end ? out : -out;
    kit.ashore(q, true); kit.step(); boats.update(b.left - left);
    p.spawn(b.x + far * Math.sin(b.heading), b.z + far * Math.cos(b.heading), b.heading); kit.step(14);
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyC' }));
  }, [berth, out, left]);
  await page.waitForTimeout(700); // longer than the picture takes to go dark
  await until(() => !document.querySelector('#ferry-dark').classList.contains('on'));
  await page.evaluate(() => window.__ferry.step(90));
  s = await state(); check(`C on the gangway of berth ${berth} as it goes in: aside, not into the river`, s.dry, JSON.stringify(s));
}
// The gangway is closing already and moves you ashore, but there is still water under you: from the first moment the panel could offer it.
for (const berth of [0, 1, 2, 3]) {
  const pressed = await page.evaluate((berth) => {
    const { ctx, player: p } = window.__game, { boats } = ctx, kit = window.__ferry, q = boats.berths[berth], b = kit.arrive(q, 20), s = q.end ? 1 : -1, sin = Math.sin(b.heading), cos = Math.cos(b.heading);
    kit.ashore(q, true); kit.step(); boats.update(b.left - 6.2);
    const x = 1.3, z = 15.3 * s; p.spawn(b.x + x * cos + z * sin, b.z - x * sin + z * cos, b.heading); kit.step(8); // 8: the panel is up to date
    let n = 8; for (; n < 60 && !/Come at once/.test(document.querySelector('#ferry-panel').innerText); n++) kit.step();
    const out = { n, left: b.left, far: Math.abs(kit.local(b).z) };
    window.__run = ctx._update; ctx._update = () => {}; // as slow as a machine can be: not one frame until the time jumps
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyC' }));
    return out;
  }, berth);
  await page.waitForTimeout(700);
  await until(() => !document.querySelector('#ferry-dark').classList.contains('on'));
  await page.evaluate(() => { window.__game.ctx._update = window.__run; window.__ferry.step(90); });
  s = await state(); check(`C while the gangway of berth ${berth} closes under you: ashore all the same`, s.dry, JSON.stringify({ ...pressed, dry: s.dry, spot: s.spot, text: s.text }));
}
// Pressed ashore, and aboard another ferry before it is dark: she does not leave early for that.
const early = await page.evaluate(async () => {
  const { ctx, player: p } = window.__game, { boats } = ctx, kit = window.__ferry, q = boats.berths[1], other = boats.berths.find((o) => o.ferry === 2 && o.stage === q.stage);
  const c = kit.arrive(other, 5); kit.ashore(q, true); kit.step(8);
  const offered = /Come at once/.test(document.querySelector('#ferry-panel').innerText), from = boats.time.value;
  dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyC' }));
  p.spawn(c.x, c.z, c.heading); kit.step(2);
  await new Promise((r) => { setTimeout(r, 700); });
  return { offered, aboard: ctx.ferry.aboard === c, moved: boats.time.value - from };
});
check('C, and aboard another ferry before it is dark: no jump', early.offered && early.aboard && early.moved < 10, JSON.stringify(early));
await page.evaluate(() => { const { boats } = window.__game.ctx, q = boats.berths[0], b = window.__ferry.arrive(q, 6); window.__game.player.spawn(b.x + 0.7, b.z, b.heading + 0.4); window.__ferry.step(8); });
s = await state(); const spot = s.spot;
check('Aboard it says when she leaves', s.aboard && /Aboard the ferry to Stenpiren Leaves in \d:\d\d.*Leave now/.test(s.text), s.text);
await page.evaluate(() => { window.__pad.buttons[5] = { pressed: true, value: 1 }; dispatchEvent(new Event('gamepadconnected')); });
await until(() => /Arrives in/.test(document.querySelector('#ferry-panel').innerText));
await page.evaluate(() => { window.__pad.buttons[5] = { pressed: false, value: 0 }; });
s = await state(); check('RB on a gamepad: and she leaves', s.aboard && s.at === null && /RB/.test(s.text), s.text);
await until(() => !document.querySelector('#ferry-dark').classList.contains('on'));
await page.click('#ferry-panel button');
await until(() => window.__game.ctx.ferry.aboard?.at === 1 && !window.__game.ctx.loading.active);
await page.evaluate(() => window.__ferry.step(8));
s = await state();
check('Straight to the other side, in the same place aboard', s.aboard && s.dry && s.walking && Math.hypot(s.spot.x - spot.x, s.spot.z - spot.z) < 0.02 && /Stenpiren: get off here/.test(s.text), JSON.stringify(s));

await open('&walk&x=-600&z=-125&lang=sv');
await page.evaluate(() => { const { ctx, player: p } = window.__game, q = ctx.boats.berths[1]; p.spawn(q.x, q.z, q.heading); for (let n = 0; n < 8; n++) ctx._update(0.1); });
const swedish = await page.evaluate(() => document.querySelector('#ferry-panel').innerText.replace(/\s+/g, ' '));
check('In Swedish too, with both lines that leave from there', /Färja från Stenpiren/.test(swedish) && /Till Lindholmspiren/.test(swedish) && /Till Pumpgatan/.test(swedish), swedish);
check('No errors', !errors.length, errors.slice(0, 5).join(' | '));
await browser.close(); server.kill();
process.exit(failed ? 1 : 0);
