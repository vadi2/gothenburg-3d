// Procedural sound (no samples) that follows the bike and the place: wind, tyres on different surfaces, freewheel,
// brakes, kerbs, tram rails and collisions; footsteps on the same surfaces for who walks; traffic hum, leaves and birds in parks, water, gulls, passing trams.
//
// Browsers only allow audio after a user gesture, so nothing is created or indexed until the first key/tap.
// V or the word at the bottom right toggles sound, the slider sets the volume; both choices are remembered.
//
// Other features can use `ctx.audio` (it exists once this feature has run, so guard with `?.`):
//   ctx.audio?.tramBell(x, z)  - ring a bell at a world position. After the first call, or when ctx.trams exists,
//                                the random ambient bells stop.
//   ctx.audio?.gull(x, z)
// It listens to moving things in `ctx.trams.list`, `ctx.boats.moving` and `ctx.traffic.vehicles`
// if a feature provides them: arrays of { x, z, speed, state?, type? }, where state 'away' means not in the world and type.name 'bus' sounds like one.
// `ctx.sky` adds rain, and at night the birds go quiet and the traffic thins out.
//
// The instruments are in src/audio/synth.js; `node tests/audio.mjs` measures them.
import { flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { t } from '../core/i18n.js';
import { outsideTunnel } from '../core/tram-tunnels.js';
import { settStreet, stoneStreet } from '../core/street-stone.js';
import { createSynth } from '../audio/synth.js';

const STORE_ON = 'g3d-sound', STORE_VOLUME = 'g3d-volume';
const HELP_TO = 25 / 3.6; // m/s
const TICKS_PER_METRE = 18 / (2 * Math.PI * 0.349); // 18 freewheel clicks per wheel turn

const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);
const GRAVEL = new Set(['path', 'bridleway', 'track']);
const GREEN = new Set(['grass', 'park', 'garden', 'recreation_ground', 'village_green', 'meadow', 'cemetery', 'allotments',
  'golf_course', 'fairway', 'green', 'tee', 'pitch', 'dog_park']);
const PLAZA = new Set(['plaza', 'pedestrian']);
const OPEN_WATER = new Set(['river', 'strait', 'canal', 'lake', 'reservoir', 'pond', 'basin', 'water', 'rapids']);
const GULL_WATER = new Set(['river', 'strait', 'canal']);
// How much noise a street makes, relative to a motorway. Busy little streets add up to a lively centre.
const NOISE = { motorway: 1, trunk: 0.8, primary: 0.55, secondary: 0.4, tertiary: 0.22, unclassified: 0.08, pedestrian: 0.12, residential: 0.05, living_street: 0.05 };
const TRAM_NOISE = 0.12;

const HUM_RANGE = 320, WATER_RANGE = 90, GULL_RANGE = 250, BELL_MIN = 60, BELL_RANGE = 450; // m
// Moving things: how many can sound at once, how far they carry, and how loud they are close by.
const MOVERS = {
  tram: { voices: 2, range: 160, falloff: 20, level: 1 },
  car: { voices: 3, range: 90, falloff: 14, level: 0.9 },
  boat: { voices: 1, range: 220, falloff: 25, level: 0.7 },
};
const rand = (a, b) => a + Math.random() * (b - a);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

export default {
  name: 'audio',
  order: 90,
  init(ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    let enabled = read(STORE_ON) !== 'off';
    let volume = clampVolume(read(STORE_VOLUME) ?? 70);
    let ac = null, synth = null, city = null;
    const audible = () => enabled && ac?.state === 'running';
    const masterGain = () => (volume / 100) ** 2 * 2; // squared: even steps to the ear; 70% = the mix as measured

    // ---------- Start / stop
    function start() {
      if (!ac) {
        try {
          ac = new AudioCtx({ latencyHint: 'interactive' });
          synth = createSynth(ac);
        } catch (err) {
          console.warn('[audio] unavailable', err);
          ac?.close?.();
          ac = synth = null;
          enabled = false;
          return;
        }
        ac.onstatechange = render;
        city = createCity(ctx);
      }
      if (ac.state !== 'running') ac.resume().catch(() => {}); // still blocked: the next gesture retries
      synth.setMaster(masterGain(), 0.25);
    }
    function setEnabled(on) {
      enabled = on;
      write(STORE_ON, on ? 'on' : 'off');
      if (on) start();
      else if (ac) {
        synth.setMaster(0);
        setTimeout(() => { if (!enabled) ac.suspend().catch(() => {}); }, 400); // after the fade
      }
      render();
    }
    const toggle = () => setEnabled(!audible());
    function setVolume(v) {
      volume = clampVolume(v);
      write(STORE_VOLUME, volume);
      if (audible()) synth.setMaster(masterGain());
      else setEnabled(true); // touching the volume means "I want to hear it"
      render();
    }

    // ---------- UI
    const { root, button, slider } = buildUi();
    button.addEventListener('click', () => { toggle(); button.blur(); }); // blur so Space/Enter stay game keys
    slider.addEventListener('input', () => setVolume(slider.value));
    slider.addEventListener('pointerup', () => slider.blur());
    slider.addEventListener('keydown', (e) => { if (e.code !== 'KeyV') e.stopPropagation(); }); // arrows move the slider, not the bike
    function render() {
      const on = audible();
      button.setAttribute('aria-pressed', String(on));
      root.classList.toggle('on', on);
      slider.value = volume;
    }
    render();

    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyV') { if (!e.repeat) toggle(); }
      else gesture(e);
    });
    addEventListener('pointerup', gesture);
    function gesture(e) {
      if (!enabled || audible() || (e.target instanceof Node && root.contains(e.target))) return; // a button of a controller comes from the window
      start();
    }
    document.addEventListener('visibilitychange', () => {
      if (!ac || !enabled) return;
      (document.hidden ? ac.suspend() : ac.resume()).catch(() => {});
    });

    // ---------- Where a sound is, relative to the camera
    const dir = new ctx.THREE.Vector3();
    function place(x, z, falloff) {
      const cam = ctx.camera.position;
      const dx = x - cam.x, dz = z - cam.z, flat = Math.hypot(dx, dz);
      ctx.camera.getWorldDirection(dir);
      const fl = Math.hypot(dir.x, dir.z) || 1;
      // Fades to the centre within a few metres, so something riding past sweeps across instead of jumping.
      const pan = (dx * -dir.z + dz * dir.x) / ((flat + 4) * fl);
      const dist = Math.hypot(flat, (cam.y - ctx.heightAt(x, z)) * 0.5);
      return { pan: pan * 0.8, gain: 1 / (1 + dist / falloff), dist };
    }

    const played = { ticks: 0, gulls: 0, birds: 0, bells: 0, bumps: 0, kerbs: 0, rails: 0, scrapes: 0, steps: 0 }; // for tests
    let externalBells = false, lastBell = -Infinity, nextFarBell = 0;
    function gull(x, z) {
      if (!audible()) return;
      synth.gull(place(x, z, 80)); played.gulls++;
    }
    function bell(x, z) {
      if (!audible()) return;
      // Thirty-odd trams ring all the time: always play the close ones, and let a distant one through now and then.
      const at = place(x, z, 60), now = ac.currentTime;
      if (now - lastBell < 0.9 || (at.dist > 90 && now < nextFarBell)) return;
      lastBell = now; nextFarBell = now + rand(12, 35);
      synth.tramBell(at); played.bells++;
    }

    const state = { surface: null, hum: 0, green: 0, water: 0, voices: 0, braking: false, coasting: false, motor: 0 };
    ctx.audio = {
      toggle, setVolume, gull, played, state,
      tramBell(x, z) { externalBells = true; bell(x, z); },
      /** Something was found: clue-hunt.js. */
      stamp(marked) { if (audible()) synth.stamp(marked); },
      get volume() { return volume; },
      get on() { return audible(); },
      get context() { return ac; },
      get output() { return synth?.output ?? null; },
    };

    // ---------- Per frame
    const last = { speed: 0, bumps: 0, sharp: false, distance: 0, x: 0, z: 0, riding: false };
    let nextTick = 0, brakeOn = false, kerbAt = 0, railAt = 0, scrapeAt = 0, hitAt = 0;
    let prepared = false, fastIn = 0, slowIn = 0, gust = 1, gullIn = rand(4, 9), bellIn = rand(8, 20), birdIn = rand(3, 8);
    let around = { hum: 0, humPan: 0, green: 0, shore: null };

    ctx.onUpdate((dt) => {
      if (!audible() || dt <= 0) return;
      const now = ac.currentTime;
      city.build();
      const riding = ctx.mode === 'ride', pedals = riding && !ctx.player.walking;
      if (pedals) ride(dt, now);
      else if (last.riding) { synth.setTyres(state.surface ?? 'asphalt', 0); synth.setBrake(0, 0); synth.setMotor(state.motor = 0, 0); brakeOn = false; }
      last.riding = pedals;
      if (riding && !pedals && !ctx.loading.active) stroll(dt); // not while a landing is prepared: those rounds go by in a rush, unseen

      if ((fastIn -= dt) <= 0) {
        fastIn = 0.08;
        if (city.ready && !prepared) prepared = !synth.prepare();
        gust += (rand(0.5, 1.5) - gust) * 0.09;
        const cam = ctx.camera.position, height = Math.max(0, cam.y - ctx.heightAt(cam.x, cam.z));
        synth.setWind(riding ? Math.abs(ctx.player.speed) : Math.min(5, 2 + height / 150), gust);
        const shore = around.shore && place(around.shore.x, around.shore.z, 12);
        state.water = shore ? shore.gain * clamp01((WATER_RANGE - shore.dist) / 40) : 0;
        const high = clamp01(height / 500);
        synth.setAmbience({
          hum: around.hum * (1 - 0.6 * high) * (1 - 0.45 * (ctx.sky?.night ?? 0)), rain: (ctx.sky?.rain ?? 0) * (1 - 0.7 * high), humPan: around.humPan, muffle: high,
          leaves: around.green * gust * (1 - clamp01(height / 60)), water: state.water, waterPan: shore?.pan ?? 0,
        });
        for (const kind in MOVERS) follow(kind, now);
      }
      if ((slowIn -= dt) <= 0) {
        slowIn = 0.35;
        const cam = ctx.camera.position, at = riding ? ctx.player.position : cam;
        around = city.surroundings(at.x, at.z);
        if (around.hum) around.humPan = place(at.x + around.hx * 100, at.z + around.hz * 100, 100).pan * around.oneSided;
        state.hum = around.hum; state.green = around.green;
      }
      randomCalls(dt);
    });

    function ride(dt, now) {
      const p = ctx.player, speed = p.speed, v = Math.abs(speed);
      const x = p.position.x, z = p.position.z;
      const jumped = !last.riding || p.distance < last.distance || Math.hypot(x - last.x, z - last.z) > 5;

      // Hitting things, or sliding along a wall.
      // The bike slides out of most hits, even quite square ones: those start with a thud too.
      // The first touch is often only a slight bend, so listen for the moment the contact gets sharp.
      const sharp = p.wall > 0.5 || (p.wall > 0 && last.sharp);
      const into = p.bumps > last.bumps ? Math.abs(last.speed) : sharp && !last.sharp ? Math.abs(last.speed) * Math.sin(p.wall) : 0;
      if (!jumped && into > 1 && now > hitAt) { hitAt = now + 0.4; synth.crash(clamp01(into / 10)); played.bumps++; }
      else if (p.wall && v > 1.5 && now > scrapeAt) { scrapeAt = now + rand(0.2, 0.5); synth.scrape(clamp01(v / 8) * rand(0.6, 1)); played.scrapes++; }

      const braking = p.throttle < 0 && speed > 0.2;
      if (braking || brakeOn) synth.setBrake(braking ? Math.min(1, -p.throttle) : 0, v);
      state.braking = brakeOn = braking;

      // The motor helps while the pedals turn, most when pulling away, and lets go at 25 km/h as the law asks.
      state.motor = p.throttle > 0 && speed > 0 ? Math.min(1, p.throttle) * (1 - 0.45 * Math.min(1, speed / HELP_TO)) * clamp01((HELP_TO + 0.6 - speed) / 0.6) : 0;
      synth.setMotor(state.motor, v);

      const coasting = state.coasting = p.throttle <= 0 && speed > 0.5; // nobody is pedalling
      if (coasting) {
        const ahead = now + Math.min(0.25, Math.max(0.05, dt * 2.5)); // cover slow frames
        if (nextTick < now) nextTick = now + 0.005;
        const step = 1 / (speed * TICKS_PER_METRE);
        for (; nextTick < ahead; nextTick += step) { synth.tick(nextTick, 1 - 0.035 * speed); played.ticks++; }
      }

      // What is under the wheels.
      if (!jumped && v > 0.8 && now > railAt) {
        const sin = city.railCrossed(last.x, last.z, x, z);
        if (sin) { railAt = now + 0.12; synth.rails(v, sin); played.rails++; }
      }
      const ground = city.surface(x, z, dt);
      if (state.surface && ground.kerbed !== state.kerbed && !jumped && v > 1.2 && now > kerbAt) {
        kerbAt = now + 0.7;
        synth.kerb(clamp01(0.3 + v / 14), v); played.kerbs++;
      }
      state.surface = ground.surface; state.kerbed = ground.kerbed;
      synth.setTyres(ground.surface, v, ctx.sky?.rain ?? 0);
      Object.assign(last, { speed, bumps: p.bumps, sharp, distance: p.distance, x, z });
    }

    /** A foot comes down every metre or so, further apart when one walks faster. */
    let stride = 0; // share of the next step
    function stroll(dt) {
      const p = ctx.player, d = p.distance - last.distance, v = d / dt;
      last.distance = p.distance;
      if (d < 0 || v > 10) return; // just landed or got off the bike; or the sound was off for a while
      if (v < 0.1) { stride = 0.6; return; } // from standing the first foot comes down soon
      if ((stride += d / (0.5 + 0.23 * v)) < 1) return;
      stride %= 1;
      state.surface = city.surface(p.position.x, p.position.z, 1).surface; // asked anew: a step belongs to the ground it falls on
      synth.step(state.surface, 0.7 + 0.14 * v); played.steps++;
    }

    function randomCalls(dt) {
      const cam = ctx.camera.position, awake = 1 - (ctx.sky?.night ?? 0), dry = !ctx.sky?.rain;
      if ((gullIn -= dt) <= 0) {
        const near = city.pick('gullShore', cam, 0, GULL_RANGE);
        if (near) gull(near.x + rand(-30, 30), near.z + rand(-30, 30));
        gullIn = near ? rand(7, 22) / (0.25 + 0.75 * awake) + (near.nearest / GULL_RANGE) * 20 : 4;
      }
      if ((birdIn -= dt) <= 0) {
        const sing = around.green > 0.35 && awake > 0.5 && dry && cam.y - ctx.heightAt(cam.x, cam.z) < 60;
        if (sing) { const a = rand(0, 6.283), d = rand(12, 60); synth.songbird(place(cam.x + Math.sin(a) * d, cam.z + Math.cos(a) * d, 30)); played.birds++; }
        birdIn = sing ? rand(9, 26) / (0.5 + around.green) : 2;
      }
      if (!externalBells && !ctx.trams && (bellIn -= dt) <= 0) {
        const near = city.pick('tracks', cam, BELL_MIN, BELL_RANGE);
        if (near) bell(near.x, near.z);
        bellIn = near ? rand(25, 70) : 5;
      }
    }

    // ---------- Real trams, cars and boats: the nearest few get a voice that follows them
    const voices = { tram: new Map(), car: new Map(), boat: new Map() };
    const lists = { tram: () => ctx.trams?.list, car: () => ctx.traffic?.vehicles, boat: () => ctx.boats?.moving };
    function follow(kind, now) {
      const { voices: max, range, falloff, level } = MOVERS[kind], live = voices[kind], list = lists[kind]();
      if (!list?.length && !live.size) return;
      const cam = ctx.camera.position, near = [];
      for (const m of list ?? []) {
        if (m.state === 'away') continue;
        // Something already playing counts as closer, so two at the same distance do not keep swapping.
        const d = Math.hypot(m.x - cam.x, m.z - cam.z) * (live.has(m) ? 0.8 : 1);
        if (d < range) near.push([d, m]);
      }
      const chosen = new Set(near.sort((a, b) => a[0] - b[0]).slice(0, max).map(([, m]) => m));
      for (const [m, v] of live) if (!chosen.has(m)) { v.voice.stop(); live.delete(m); }
      for (const m of chosen) {
        // A long tram is heard from its nearest car.
        let at = m, best = Infinity;
        for (const c of m.cars ?? []) { const d = (c.x - cam.x) ** 2 + (c.z - cam.z) ** 2; if (d < best && c.visible !== false) { best = d; at = c; } }
        const where = place(at.x, at.z, falloff);
        let v = live.get(m);
        if (!v) live.set(m, (v = { voice: synth.voice(m.type?.name === 'bus' ? 'bus' : m.type?.spec?.electric ? 'electric' : kind), dist: where.dist, at: now }));
        const closing = now > v.at ? Math.max(-40, Math.min(40, (v.dist - where.dist) / (now - v.at))) : 0;
        v.dist = where.dist; v.at = now;
        const edge = clamp01((range - where.dist) / (range * 0.3));
        v.voice.set({ pan: where.pan, gain: where.gain * edge * level, speed: Math.abs(m.speed ?? 0), doppler: 343 / (343 - closing) });
      }
      state.voices = voices.tram.size + voices.car.size + voices.boat.size;
    }
  },
};

// ---------- What the city sounds like at a point

/** Indexes the map layers in small slices once sound is on, and answers questions about a place. */
function createCity(ctx) {
  const points = { roads: new Grid(100), shore: new Grid(60), gullShore: new Grid(100), tracks: new Grid(100) };
  const rails = new Grid(40), green = new Grid(80), plaza = new Grid(80), yards = new Grid(80), bare = new Grid(80), waters = [];
  let work = null;
  Promise.all(['water', 'roads', 'landuse'].map((n) => ctx.load(n)))
    .then(([w, r, l]) => { work = index(w.water, r.segments, l.landuse); })
    .catch((err) => console.warn('[audio] no map data, playing without places', err));

  function* index(water, segments, landuse) {
    let n = 0;
    for (const w of water) {
      if (!w.r || !OPEN_WATER.has(w.c)) continue;
      const rings = w.r.map(flatToXZArray);
      waters.push({ rings, ...ringBounds(rings[0]) });
      yield* walk(rings[0], 12, (x, z) => points.shore.insert({ x, z }, x, z, x, z));
      if (GULL_WATER.has(w.c)) yield* walk(rings[0], 40, (x, z) => points.gullShore.insert({ x, z }, x, z, x, z));
    }
    for (const s of segments) {
      if (++n % 200 === 0) yield;
      if (s.tu) continue;
      const loud = s.t === 'road' && NOISE[s.c];
      if (loud) yield* walk(flatToXZArray(s.p), 30, (x, z) => points.roads.insert({ x, z, w: loud }, x, z, x, z));
      else if (s.t === 'rail' && s.c === 'tram') for (const p of outsideTunnel(flatToXZArray(s.p))) {
        yield* walk(p, 40, (x, z) => { points.tracks.insert({ x, z }, x, z, x, z); points.roads.insert({ x, z, w: TRAM_NOISE }, x, z, x, z); });
        for (let i = 0; i < p.length - 2; i += 2) {
          const q = { ax: p[i], az: p[i + 1], bx: p[i + 2], bz: p[i + 3] };
          rails.insert(q, Math.min(q.ax, q.bx), Math.min(q.az, q.bz), Math.max(q.ax, q.bx), Math.max(q.az, q.bz));
        }
      }
    }
    for (const l of landuse) {
      if (++n % 50 === 0) yield;
      const grid = GREEN.has(l.c) ? green : PLAZA.has(l.c) || l.yard === 2 ? plaza : l.c === 'gravel' ? yards : (l.c === 'court' && l.yard !== 10) || l.c === 'bare' ? bare : null; // 10: asphalt
      if (!grid) continue;
      const rings = l.r.map(flatToXZArray), b = ringBounds(rings[0]);
      grid.insert({ rings, ...b }, b.minx, b.minz, b.maxx, b.maxz);
    }
  }

  const covers = (area, x, z) => x >= area.minx && x <= area.maxx && z >= area.minz && z <= area.maxz
    && area.rings.reduce((inside, r) => inside !== pointInRing(x, z, r), false);
  const within = (grid, x, z) => grid.at(x, z).some((a) => covers(a, x, z));

  const ABOARD = { surface: 'deck', kerbed: false };
  let ground = { surface: 'asphalt', kerbed: true }, groundAge = Infinity;
  const isPath = (s) => PATHS.has(s.cls), isRoad = (s) => !PATHS.has(s.cls) && s.way?.s !== 8; // 8: a lane that is not drawn, over the stones of a square
  const ofSetts = (s) => stoneStreet(s) || !(settStreet(s) ?? 'pavers').startsWith('pavers'); // concrete pavers are smooth
  function look(x, z) {
    // Same stacking as roads.js: roads are drawn on top of paths, paths on top of plazas and grass.
    const on = (filter) => {
      const r = ctx.nearestRoad(x, z, 8, filter);
      return r && r.dist <= r.seg.width / 2 + 0.3 ? r.seg : null;
    };
    const road = on(isRoad);
    if (road) return { surface: road.bridge ? 'deck' : ofSetts(road.way) ? 'sett' : 'asphalt', kerbed: road.cls !== 'cycleway' && road.cls !== 'service' };
    const path = on(isPath);
    if (path?.bridge) return { surface: 'deck', kerbed: false };
    if (path?.cls === 'pedestrian' || path?.cls === 'steps') return { surface: 'sett', kerbed: false };
    if (within(yards, x, z)) return { surface: 'gravel', kerbed: false };
    const park = within(green, x, z);
    if (path?.made !== undefined) return { surface: ['gravel', 'paving', 'paving', 'asphalt', 'gravel', 'paving', 'gravel', 'gravel', 'asphalt'][path.made], kerbed: false };
    if (within(bare, x, z)) return { surface: 'gravel', kerbed: false };
    if (path) return { surface: GRAVEL.has(path.cls) || park ? 'gravel' : 'paving', kerbed: false };
    if (park) return { surface: 'grass', kerbed: false };
    return { surface: within(plaza, x, z) ? 'sett' : 'asphalt', kerbed: false };
  }

  return {
    /** Spend at most a millisecond or two per frame on the index. */
    build() {
      if (!work) return;
      const t = performance.now();
      while (work && performance.now() - t < 1.5) if (work.next().done) work = null;
    },
    get ready() { return !work; },

    /** { surface: key of SURFACES, kerbed: on a carriageway }, refreshed ten times a second. */
    surface(x, z, dt) {
      if (ctx.ferry?.deckAt(x, z)) { groundAge = Infinity; return ABOARD; }
      if ((groundAge += dt) > 0.1) { groundAge = 0; ground = look(x, z); }
      return ground;
    },

    /** If the move from a to b crosses the middle of a tram track: the sine of the angle, else 0. */
    railCrossed(ax, az, bx, bz) {
      const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
      if (len < 1e-3) return 0;
      for (const r of rails.at(bx, bz)) {
        const rx = r.bx - r.ax, rz = r.bz - r.az, cross = dx * rz - dz * rx, rl = Math.hypot(rx, rz);
        if (!rl || Math.abs(cross) < 1e-9) continue;
        const t = ((r.ax - ax) * rz - (r.az - az) * rx) / cross, u = ((r.ax - ax) * dz - (r.az - az) * dx) / cross;
        const sin = Math.abs(cross) / (len * rl);
        if (t >= 0 && t < 1 && u >= 0 && u < 1 && sin > 0.12) return sin; // riding along a rail is not a crossing
      }
      return 0;
    },

    /** Traffic hum 0..1 with its direction (hx, hz, oneSided), greenness 0..1, and the nearest shore point. */
    surroundings(x, z) {
      let sum = 0, hx = 0, hz = 0;
      for (const p of points.roads.near(x, z, HUM_RANGE)) {
        const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz);
        if (d > HUM_RANGE) continue;
        const w = (p.w * (1 - d / HUM_RANGE)) / (1 + (d / 45) ** 2);
        sum += w; hx += (w * dx) / (d + 10); hz += (w * dz) / (d + 10);
      }
      const h = Math.hypot(hx, hz);
      let inside = 0;
      for (const [ox, oz] of AROUND) if (within(green, x + ox, z + oz)) inside++;
      const greenness = inside / AROUND.length;
      let shore = null, best = WATER_RANGE;
      if (waters.some((w) => covers(w, x, z))) shore = { x, z }; // on a bridge or a quay: right underneath
      else for (const p of points.shore.near(x, z, WATER_RANGE)) {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < best) { best = d; shore = p; }
      }
      // Every inhabited place hums a little; streets add to it, trees and distance take it away.
      const hum = clamp01((0.18 + 0.82 * (1 - Math.exp(-sum / 3))) * (1 - 0.55 * greenness));
      return { hum, hx: h ? hx / h : 0, hz: h ? hz / h : 0, oneSided: sum ? Math.min(0.8, h / sum) : 0, humPan: 0, green: greenness, shore };
    },

    /** Random indexed point between min and max metres from `at`, plus the distance to the nearest one. */
    pick(layer, at, min, max) {
      let chosen = null, count = 0, nearest = Infinity;
      for (const p of points[layer].near(at.x, at.z, max)) {
        const d = Math.hypot(p.x - at.x, p.z - at.z);
        if (d > max || d < min) continue;
        nearest = Math.min(nearest, d);
        if (Math.random() * ++count < 1) chosen = p;
      }
      return chosen && { x: chosen.x, z: chosen.z, nearest };
    },
  };
}
const AROUND = [[0, 0], ...[25, 60].flatMap((r) => [0, 1, 2, 3, 4, 5].map((i) => [r * Math.cos(i * 1.047), r * Math.sin(i * 1.047)]))];

/** Calls fn(x, z) every `step` metres along a polyline, pausing now and then. */
function* walk(p, step, fn) {
  for (let i = 0; i < p.length - 2; i += 2) {
    const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / step));
    for (let k = 0; k < n; k++) fn(p[i] + (dx * k) / n, p[i + 1] + (dz * k) / n);
    if (i % 400 === 0) yield;
  }
}

function buildUi() {
  const root = document.createElement('div');
  root.id = 'sound';
  const style = document.createElement('style');
  style.textContent = `
#sound-volume { display: none; }
#sound.on #sound-volume { display: flex; }
html.touch #sound.on #sound-volume { display: none; } /* phones have keys for that, and no room */
#sound-volume input { width: 84px; height: 32px; margin: 0 6px 0 0; accent-color: #fff; cursor: pointer; }
#sound-volume input:focus-visible { outline: 2px solid var(--hud-accent); outline-offset: -2px; }`;
  root.innerHTML = `<button type="button" id="sound-toggle" title="${t('Sound on or off (V)')}">${t('Sound')}</button><div id="sound-volume"><input type="range" min="5" max="100" step="5" aria-label="${t('Volume')}" title="${t('Volume')}"></div>`;
  document.head.append(style);
  document.getElementById('hud-menu').append(root);
  return { root, button: root.querySelector('button'), slider: root.querySelector('input') };
}

const clampVolume = (v) => Math.max(5, Math.min(100, Math.round(Number(v)) || 70));
// Storage can throw in private windows; the choices are then just not remembered.
function read(key) { try { return localStorage.getItem(key); } catch { return null; } }
function write(key, v) { try { localStorage.setItem(key, v); } catch { /* not remembered */ } }
