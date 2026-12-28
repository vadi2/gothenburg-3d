// Plays the game with sound on in headless Chromium and checks that sound reacts to place and action.
// Needs a build. Nothing is drawn, so frames are quick. Usage: node tests/audio-ride.mjs
// run-all: 140 s
import { createRequire } from 'node:module';
import { drawing, gameReady } from './lib/frames.mjs';
import { execSync } from 'node:child_process';
import { preview } from 'vite';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const server = await preview({ preview: { port: 0 }, logLevel: 'error' });
const url = `${server.resolvedUrls.local[0]}?t=19.25&only=roads,water,audio&ride&x=0&z=0`;
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const check = (ok, what, detail = '') => { if (!ok) failed++; console.log(ok ? 'ok  ' : 'FAIL', what, detail); };

async function open(context) {
  const page = await context.newPage();
  page.on('pageerror', (e) => check(false, 'page error', String(e)));
  page.on('console', (m) => m.type() === 'error' && check(false, 'console error', m.text()));
  await page.goto(url, { waitUntil: 'commit' });
  await gameReady(page);
  await drawing(page, false); // sound follows the game loop; slow frames would only upset the timing
  return page;
}
const get = (page, fn, arg) => page.evaluate(fn, arg);
/** Ride for a while from x,z and report counters, state and output level. `until` = { speed }, { rails: 1 } or { place: 1 }: first wait
 *  (up to 25 s) for the bike to get that far, or for the sound to notice the new place, because on a slow machine game time runs slower than the clock.
 *  `calm`: measure only while no gull, bird or bell has called for 3 s, as long as the longest call lasts; waits up to 25 s for that. */
const ride = (page, x, z, pilot, ms, heading, until, calm = false) => page.evaluate(async ([x, z, pilot, ms, heading, until, calm]) => {
  const { ctx, player } = window.__game, a = ctx.audio;
  if (heading === undefined) window.__game.land(x, z); else { player.spawn(x, z, heading); ctx.mode = 'ride'; }
  player.autopilot = pilot;
  const before = { ...a.played }, hum = a.state.hum, an = (window.an ??= (() => { const n = a.context.createAnalyser(); n.fftSize = 8192; a.output.connect(n); return n; })());
  const d = new Float32Array(an.fftSize), surfaces = {};
  let sum = 0, n = 0, peak = 0;
  const there = () => !until || (until.place ? a.state.hum !== hum : until.speed ? player.speed >= until.speed : a.played.rails - before.rails >= until.rails);
  for (const t = performance.now(); !there() && performance.now() - t < 25_000;) await new Promise((r) => setTimeout(r, 30));
  let end = performance.now() + ms, settle = performance.now() + ms * 0.4, calls = -1;
  const latest = performance.now() + 25_000;
  while (performance.now() < end) {
    await new Promise((r) => setTimeout(r, 60));
    const heard = a.played.gulls + a.played.birds + a.played.bells;
    if (calm && heard !== calls) { // start again; the first time round too, for a call from just before
      if (performance.now() > latest) break; // nothing measured counts as loud below
      calls = heard; sum = n = peak = 0; settle = performance.now() + 3000; end = settle + ms * 0.6;
    }
    surfaces[a.state.surface] = (surfaces[a.state.surface] || 0) + 1;
    if (performance.now() < settle) continue;
    an.getFloatTimeDomainData(d);
    for (const v of d) { sum += v * v; peak = Math.max(peak, Math.abs(v)); }
    n += d.length;
  }
  const played = Object.fromEntries(Object.entries(a.played).map(([k, v]) => [k, v - before[k]]));
  return { played, state: { ...a.state }, speed: +player.speed.toFixed(1), surfaces, rms: n ? +(10 * Math.log10(sum / n + 1e-12)).toFixed(1) : 0, peak: +(20 * Math.log10(peak + 1e-6)).toFixed(1) };
}, [x, z, pilot, ms, heading, until, calm]);

try {
  const context = await browser.newContext({ viewport: { width: 640, height: 360 } });
  let page = await open(context);
  check(await get(page, () => !__game.ctx.audio.context && !__game.ctx.audio.on), 'nothing is created before a gesture');
  await page.keyboard.press('KeyX');
  await page.waitForFunction(() => __game.ctx.audio.on, null, { timeout: 5000 });
  check(true, 'a key press starts sound');
  await page.waitForTimeout(2500); // the place index builds in slices

  const go = { throttle: 1, steer: 0 }, still = { throttle: 0, steer: 0 };
  const spot = (filter) => page.evaluate((f) => { // middle of the longest matching street piece near the centre, with its direction
    const test = new Function('s', `return ${f}`), seen = new Map();
    for (let x = -2500; x <= 2500; x += 300) for (let z = -1500; z <= 3000; z += 300) { const r = __game.ctx.nearestRoad(x, z, 210, test); if (r) seen.set(r.seg, r); }
    let best = null;
    for (const s of seen.keys()) for (let i = 0; i < s.xz.length - 2; i += 2) {
      const dx = s.xz[i + 2] - s.xz[i], dz = s.xz[i + 3] - s.xz[i + 1], l = Math.hypot(dx, dz);
      if (!best || l > best.l) best = { l, x: s.xz[i] + dx * 0.15, z: s.xz[i + 1] + dz * 0.15, h: Math.atan2(dx, dz) };
    }
    return best;
  }, filter);
  const on = {};
  for (const [name, filter, surface] of [['street', "s.cls === 'residential' && !s.bridge", 'asphalt'], ['pedestrian street', "s.cls === 'pedestrian' && !s.bridge", 'sett'],
    ['bridge', 's.bridge && s.width > 5', 'deck'], ['gravel path', "s.cls === 'path' && !s.bridge && s.made === 0", 'gravel'],
    ['asphalt path', "s.cls === 'path' && !s.bridge && s.made === 3", 'asphalt']]) { // made: see roads.js
    const p = await spot(filter);
    const r = (on[name] = await ride(page, p.x, p.z, go, 1800, p.h, { speed: 7 }));
    check(r.surfaces[surface] > 0, `${name} sounds like ${surface}`, JSON.stringify(r));
  }
  const cruise = on.street;
  check(cruise.rms > -40 && cruise.rms < -18 && cruise.peak < -1, 'cruising level is sane', `${cruise.rms} dB rms, ${cruise.peak} dB peak`);

  await ride(page, 0, 0, still, 100); // coast and brake
  const s = await spot("s.cls === 'residential' && !s.bridge");
  await ride(page, s.x, s.z, go, 100, s.h, { speed: 7 });
  const coast = await page.evaluate(async () => { const a = __game.ctx.audio, t = a.played.ticks; __game.player.autopilot = { throttle: 0 }; await new Promise((r) => setTimeout(r, 700)); return { ticks: a.played.ticks - t, braking: a.state.braking }; });
  check(coast.ticks > 10 && !coast.braking, 'freewheel ticks while coasting, no brake sound', JSON.stringify(coast));
  const brake = await page.evaluate(async () => { let seen = false; __game.player.autopilot = { throttle: -1 }; for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 25)); seen ||= __game.ctx.audio.state.braking; } return seen; });
  check(brake, 'braking is heard');

  const crash = await page.evaluate(async () => { // a wall across the way, then one along it
    const { ctx, player } = __game, a = ctx.audio, x = player.position.x, z = player.position.z, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const real = ctx.blockedAt; let bump = a.played.bumps, scrape = a.played.scrapes;
    ctx.blockedAt = (px, pz) => (pz > z + 9 ? { kind: 'building' } : null);
    player.spawn(x, z, 0); player.autopilot = { throttle: 1 };
    for (let i = 0; i < 150 && a.played.bumps === bump; i++) await wait(100); // slow frames: the bike gets there when it gets there
    await wait(700); bump = a.played.bumps - bump;
    ctx.blockedAt = (px) => (px > x + 1 ? { kind: 'building' } : null);
    player.spawn(x, z, 0.25); await wait(2500); scrape = a.played.scrapes - scrape;
    ctx.blockedAt = real; return { bump, scrape };
  });
  check(crash.bump > 0 && crash.bump < 6 && crash.scrape > 0, 'hitting and scraping a wall', JSON.stringify(crash));

  // On foot, in even steps of the game's own clock.
  const gravel = await spot("s.cls === 'path' && !s.bridge && s.made === 0"), steps = await page.evaluate(([street, path]) => {
    const { ctx, player } = __game, a = ctx.audio, out = {};
    const go = (s, pilot) => { const n = { ...a.played }; player.autopilot = pilot; for (let i = 0; i < s * 60; i++) ctx._update(1 / 60); return Object.fromEntries(Object.keys(n).map((k) => [k, a.played[k] - n[k]])); };
    player.spawn(street.x, street.z, street.h); player.walk(true); go(2, { throttle: 0 });
    out.still = go(2, { throttle: 0 }); out.walk = go(4, { throttle: 1 }); out.street = a.state.surface;
    out.fast = go(4, { throttle: 1, boost: true }); go(0.2, { throttle: 0 }); out.stopped = go(1, { throttle: 0 });
    ctx.loading.active = true; out.landing = go(4, { throttle: 1 }); ctx.loading.active = false; // rounds nobody sees, while a landing is prepared
    player.spawn(path.x, path.z, path.h); go(1.5, { throttle: 1 }); out.path = a.state.surface;
    player.spawn(street.x, street.z, street.h); player.walk(false); out.bike = go(2, { throttle: 1 });
    return out;
  }, [s, gravel]);
  check(steps.walk.steps > 6 && steps.walk.steps < 11 && steps.fast.steps > steps.walk.steps, 'a walker is heard step by step, and quicker with Shift', JSON.stringify([steps.walk, steps.fast]));
  check(!steps.still.steps && !steps.stopped.steps && !steps.bike.steps, 'standing still and riding make no steps');
  check(!steps.landing.steps, 'nor does a walk whose place is still being prepared', JSON.stringify(steps.landing));
  check(steps.street === 'asphalt' && steps.path === 'gravel', 'steps sound like the ground they fall on', `${steps.street}, ${steps.path}`);
  check(['ticks', 'bumps', 'kerbs', 'rails', 'scrapes'].every((k) => !steps.walk[k] && !steps.fast[k]), 'and nothing of the bike is heard on foot');

  const angled = await page.evaluate(async () => { // into a wall at 45 degrees, in even steps, from slightly different distances
    const { ctx, player } = __game, a = ctx.audio, x = player.position.x, z = player.position.z, real = ctx.blockedAt, thuds = [];
    for (let k = 0; k < 8; k++) {
      const wall = z + 9 + k * 0.04, before = a.played.bumps;
      ctx.blockedAt = (px, pz) => (pz > wall ? { kind: 'building' } : null);
      player.spawn(x, z, 0.8); player.autopilot = { throttle: 1 };
      for (let i = 0, touched = 0; i < 600 && touched < 20; i++) { ctx._update(1 / 60); if (player.wall) touched++; }
      thuds.push(a.played.bumps - before);
      player.spawn(x, z, Math.PI); player.autopilot = { throttle: 0 };
      // Thuds closer together than 0.4 s are left out: by the clock of the sound, which lags behind on a busy machine.
      for (const from = a.context.currentTime, t0 = performance.now(); a.context.currentTime - from < 0.45 && performance.now() - t0 < 10_000;) await new Promise((r) => setTimeout(r, 50));
    }
    ctx.blockedAt = real; return thuds;
  });
  check(angled.every((n) => n === 1), 'riding into a wall at an angle always makes one thud', angled.join(' '));

  const square = await ride(page, 0, 0, still, 1800, undefined, undefined, true);
  const park = await ride(page, -1650, 2700, still, 1800, undefined, { place: 1 }); // Slottsskogen
  check(park.state.green > square.state.green && park.state.hum < square.state.hum, 'the park is greener and quieter than the square', JSON.stringify([square.state, park.state]));
  check(square.rms < cruise.rms - 4, 'standing still is quieter than riding', `${square.rms} vs ${cruise.rms}`);
  const track = await page.evaluate(async () => { // 6 m beside the longest straight tram track, facing it
    const { segments } = await __game.ctx.load('roads'); let best = null;
    for (const s of segments) if (s.c === 'tram' && !s.tu && !s.br) for (let i = 0; i < s.p.length - 2; i += 2) {
      const [ax, ay, bx, by] = s.p.slice(i, i + 4), dx = (bx - ax) / 10, dz = -(by - ay) / 10, l = Math.hypot(dx, dz);
      if (!best || l > best.l) best = { l, x: (ax + bx) / 20 + (dz / l) * 8, z: -(ay + by) / 20 - (dx / l) * 8, h: Math.atan2(-dz, dx) };
    }
    return best;
  });
  const rails = await ride(page, track.x, track.z, go, 300, track.h, { rails: 1 });
  check(rails.played.rails > 0, 'crossing tram rails', JSON.stringify(rails.played));

  // Something driving past on the left, then gone.
  const pass = await page.evaluate(async () => {
    const { ctx, player } = __game, p = player.position, car = { x: p.x, z: p.z + 5, speed: 10 };
    ctx.traffic = { vehicles: [car, { x: p.x + 5000, z: 0, speed: 3 }] };
    const heard = async (n) => { for (const t = performance.now(); ctx.audio.state.voices !== n && performance.now() - t < 20_000;) await new Promise((r) => setTimeout(r, 30)); return ctx.audio.state.voices; };
    const near = await heard(1);
    car.x += 3000;
    const gone = await heard(0); delete ctx.traffic; return { near, gone };
  });
  check(pass.near === 1 && pass.gone === 0, 'a passing car gets a voice and loses it', JSON.stringify(pass));

  await page.evaluate(() => { // birds, gulls and bells call at random: only measure levels when none has for 3.5 s
    const { played } = __game.ctx.audio, calls = () => played.birds + played.gulls + played.bells;
    let seen = calls(), at = performance.now();
    const quiet = () => { if (calls() !== seen) { seen = calls(); at = performance.now(); } return performance.now() - at >= 3500; };
    setInterval(quiet, 30);
    window.undisturbed = async (measure) => {
      for (let i = 0; i < 12; i++) {
        while (!quiet()) await new Promise((r) => setTimeout(r, 50));
        const before = calls(), value = await measure();
        if (calls() === before) return value;
      }
      throw new Error('no quiet moment to measure in');
    };
  });

  const sides = await page.evaluate(async () => { // the same car to the right, then to the left of the view
    const { ctx, player } = __game, a = ctx.audio, wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = {};
    const split = a.context.createChannelSplitter(2), ears = [0, 1].map((c) => { const n = a.context.createAnalyser(); n.fftSize = 16384; split.connect(n, c); return n; });
    const balance = async () => { // over 1 s
      const sum = [1e-12, 1e-12], d = new Float32Array(16384);
      for (let i = 0; i < 3; i++) { await wait(350); ears.forEach((n, e) => { n.getFloatTimeDomainData(d); for (const v of d) sum[e] += v * v; }); }
      return 10 * Math.log10(sum[1] / sum[0]);
    };
    a.output.connect(split); player.autopilot = { throttle: 0 };
    for (const heading of [0, 2]) for (const [side, sign] of [['right', 1], ['left', -1]]) {
      player.spawn(player.position.x, player.position.z, heading);
      const back = 5.5, cx = player.position.x - Math.sin(heading) * back, cz = player.position.z - Math.cos(heading) * back;
      out[`${side} ${heading}`] = await undisturbed(async () => {
        await wait(900); const without = await balance(); // the street hum has a side of its own
        ctx.traffic = { vehicles: [{ x: cx - Math.cos(heading) * 9 * sign, z: cz + Math.sin(heading) * 9 * sign, speed: 13 }] };
        await wait(900); const dB = +(await balance() - without).toFixed(1);
        delete ctx.traffic; return dB;
      });
    }
    return out;
  });
  check(Object.entries(sides).every(([k, dB]) => (k.startsWith('right') ? dB > 3 : dB < -3)), 'a car is heard on the side it is on', `${JSON.stringify(sides)} dB towards the right`);

  const wet = await page.evaluate(async () => {
    const { ctx } = __game, level = async () => { const d = new Float32Array(8192); let s = 0; for (let i = 0; i < 6; i++) { await new Promise((r) => setTimeout(r, 170)); an.getFloatTimeDomainData(d); for (const v of d) s += v * v; } return 10 * Math.log10(s / 6 / 8192); };
    __game.player.autopilot = { throttle: 0 }; __game.land(-1650, 2700);
    await new Promise((r) => setTimeout(r, 1500)); const dry = await undisturbed(level);
    ctx.sky.setRain(true); await new Promise((r) => setTimeout(r, 2000)); const rain = await undisturbed(level); ctx.sky.setRain(false);
    return { dry, rain };
  });
  check(wet.rain > wet.dry + 2, 'rain is heard', JSON.stringify(wet));

  await page.keyboard.press('Minus'); // no key for the volume
  await page.focus('#sound input'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('KeyV');
  await page.waitForFunction(() => __game.ctx.audio.context.state === 'suspended', null, { timeout: 5000 });
  check(await get(page, () => __game.ctx.audio.volume === 60 && !__game.ctx.audio.on), 'the slider alone sets the volume, V mutes and suspends');
  await page.close();
  page = await open(context);
  await page.keyboard.press('KeyX');
  await page.waitForTimeout(300);
  check(await get(page, () => __game.ctx.audio.volume === 60 && !__game.ctx.audio.context), 'volume and mute survive a reload');
  await page.keyboard.press('KeyV');
  await page.waitForFunction(() => __game.ctx.audio.on, null, { timeout: 5000 });
  await page.focus('#sound input'); await page.keyboard.press('ArrowRight');
  check(await get(page, () => __game.ctx.audio.volume === 65), 'the slider works from the keyboard');
} catch (e) { console.error(e); failed++; }
await browser.close();
await server.close();
console.log(failed ? `${failed} FAILED` : 'all ok');
process.exit(failed ? 1 : 0);
