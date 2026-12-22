// Procedural sound (no samples): wind that follows speed, freewheel ticking while coasting,
// gulls near open water, and distant tram bells along the tram tracks.
//
// Browsers only allow audio after a user gesture, so nothing is created until the first key/tap.
// M (or the button, top left) toggles sound; the choice is remembered.
//
// Other features can use `ctx.audio` (it exists once this feature has run, so guard with `?.`):
//   ctx.audio?.tramBell(x, z)  — ring a bell at a world position, e.g. from a real tram.
//                                After the first such call the random ambient bells stop.
//   ctx.audio?.gull(x, z)
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

const STORE_KEY = 'g3d-sound';
const MASTER = 0.8;
const TICKS_PER_METRE = 18 / (2 * Math.PI * 0.34); // 18 freewheel clicks per wheel turn
const GULL_WATER = new Set(['river', 'strait', 'canal', 'lake', 'reservoir']);
const GULL_RANGE = 250, BELL_MIN = 60, BELL_RANGE = 450; // metres
const POINT_STEP = 40;
const rand = (a, b) => a + Math.random() * (b - a);

export default {
  name: 'audio',
  order: 90,
  async init(ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const [{ water }, { segments }] = await Promise.all([ctx.load('water'), ctx.load('roads')]);
    const shore = pointIndex(water.filter((w) => w.r && GULL_WATER.has(w.c)).map((w) => w.r[0]));
    const tracks = pointIndex(segments.filter((s) => s.t === 'rail' && s.c === 'tram' && !s.tu).map((s) => s.p));

    let enabled = readPref();
    let ac = null, synth = null;
    let externalBells = false;
    const audible = () => enabled && ac?.state === 'running';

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
      }
      if (ac.state !== 'running') ac.resume().catch(() => {}); // still blocked: the next gesture retries
      synth.setMaster(MASTER);
    }
    function setEnabled(on) {
      enabled = on;
      writePref(on);
      if (on) start();
      else if (ac) {
        synth.setMaster(0);
        setTimeout(() => { if (!enabled) ac.suspend().catch(() => {}); }, 300); // after the fade
      }
      render();
    }
    const toggle = () => setEnabled(!audible());

    // ---------- UI
    const button = document.createElement('button');
    button.id = 'sound-toggle';
    button.type = 'button';
    button.style.cssText = 'position:fixed;left:12px;top:12px;z-index:5;display:flex;align-items:center;gap:6px;'
      + 'padding:7px 10px;border:0;border-radius:8px;background:#1d2b38b3;color:#fff;font:13px system-ui,sans-serif;cursor:pointer';
    button.addEventListener('click', () => { toggle(); button.blur(); }); // blur so Space/Enter stay game keys
    document.body.appendChild(button);
    function render() {
      const on = audible();
      button.setAttribute('aria-pressed', String(on));
      button.setAttribute('aria-label', 'Sound');
      button.title = 'Toggle sound (M)';
      button.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path fill="currentColor" d="M2 6h2.5L8 3v10L4.5 10H2z"/>${
        on ? '<path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6.4 6.4 0 0 1 0 9"/>' : '<path d="m11 6 4 4m0-4-4 4"/>'}</svg>Sound ${on ? 'on' : 'off'} (M)`;
    }
    render();

    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyM') { if (!e.repeat) toggle(); } else gesture(e);
    });
    addEventListener('pointerup', gesture);
    function gesture(e) {
      if (!enabled || audible() || button.contains(e.target)) return;
      start();
    }
    document.addEventListener('visibilitychange', () => {
      if (!ac || !enabled) return;
      (document.hidden ? ac.suspend() : ac.resume()).catch(() => {});
    });

    // ---------- Positional one-shots, relative to the camera
    const dir = new ctx.THREE.Vector3();
    function place(x, z, falloff) {
      const cam = ctx.camera.position;
      const dx = x - cam.x, dz = z - cam.z, flat = Math.hypot(dx, dz) || 1;
      ctx.camera.getWorldDirection(dir);
      const fl = Math.hypot(dir.x, dir.z) || 1;
      const pan = (dx * -dir.z + dz * dir.x) / (flat * fl);
      const dist = Math.hypot(flat, (cam.y - ctx.heightAt(x, z)) * 0.5);
      return { pan: pan * 0.8, gain: 1 / (1 + dist / falloff) };
    }
    const played = { ticks: 0, gulls: 0, bells: 0 };
    function gull(x, z) {
      if (!audible()) return;
      synth.gull(place(x, z, 80)); played.gulls++;
    }
    function bell(x, z) {
      if (!audible()) return;
      synth.tramBell(place(x, z, 90)); played.bells++;
    }

    ctx.audio = {
      toggle, gull, played,
      tramBell(x, z) { externalBells = true; bell(x, z); },
      get on() { return audible(); },
      get context() { return ac; },
      get output() { return synth?.output ?? null; },
    };

    // ---------- Per frame
    let lastSpeed = 0, coasting = false, nextTick = 0;
    let windT = 0, gust = 1, gullIn = rand(2, 5), bellIn = rand(5, 12);
    ctx.onUpdate((dt) => {
      const riding = ctx.mode === 'ride';
      const speed = riding ? ctx.player.speed : 0;
      const accel = dt > 0 ? (speed - lastSpeed) / dt : 0;
      lastSpeed = speed;
      if (!audible()) return;
      const now = ac.currentTime;

      if ((windT -= dt) <= 0) {
        windT = 0.1;
        gust += (rand(0.55, 1.45) - gust) * 0.12;
        synth.setWind(riding ? Math.abs(speed) : 4, gust);
      }

      // Slowing down means nobody is pedalling. Reading that from the speed works for keyboard,
      // touch and autopilot alike.
      if (speed < 0.5 || accel > -0.05) coasting = false;
      else if (accel < -0.2) coasting = true;
      if (coasting) {
        const ahead = now + Math.min(0.25, Math.max(0.05, dt * 2.5)); // cover slow frames
        if (nextTick < now) nextTick = now + 0.005;
        for (; nextTick < ahead; nextTick += 1 / (speed * TICKS_PER_METRE)) { synth.tick(nextTick); played.ticks++; }
      }

      if ((gullIn -= dt) <= 0) {
        const near = pick(shore, ctx.camera.position, 0, GULL_RANGE);
        if (near) gull(near.x + rand(-20, 20), near.z + rand(-20, 20));
        gullIn = near ? rand(5, 9) + (near.nearest / GULL_RANGE) * 14 : 3;
      }
      if (!externalBells && (bellIn -= dt) <= 0) {
        const near = pick(tracks, ctx.camera.position, BELL_MIN, BELL_RANGE);
        if (near) bell(near.x, near.z);
        bellIn = near ? rand(14, 38) : 5;
      }
    });
  },
};

/** Points every POINT_STEP metres along decimetre polylines, in a spatial grid. */
function pointIndex(flats) {
  const grid = new Grid(100);
  for (const flat of flats) {
    const p = flatToXZArray(flat);
    for (let i = 0; i < p.length - 2; i += 2) {
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / POINT_STEP));
      for (let k = 0; k < n; k++) {
        const x = p[i] + (dx * k) / n, z = p[i + 1] + (dz * k) / n;
        grid.insert({ x, z }, x, z, x, z);
      }
    }
  }
  return grid;
}

/** Random indexed point between min and max metres from `at`, plus the distance to the nearest one. */
function pick(grid, at, min, max) {
  let chosen = null, count = 0, nearest = Infinity;
  for (const p of grid.near(at.x, at.z, max)) {
    const d = Math.hypot(p.x - at.x, p.z - at.z);
    if (d > max || d < min) continue;
    nearest = Math.min(nearest, d);
    if (Math.random() * ++count < 1) chosen = p;
  }
  return chosen && { x: chosen.x, z: chosen.z, nearest };
}

// Storage can throw in private windows; sound then just defaults to on.
function readPref() { try { return localStorage.getItem(STORE_KEY) !== 'off'; } catch { return true; } }
function writePref(on) { try { localStorage.setItem(STORE_KEY, on ? 'on' : 'off'); } catch { /* not remembered */ } }

/** The instruments. Takes any BaseAudioContext, so it can also be rendered offline. */
export function createSynth(ac) {
  const master = ac.createGain();
  master.gain.value = 0;
  const limiter = ac.createDynamicsCompressor();
  limiter.threshold.value = -8; limiter.ratio.value = 12;
  master.connect(limiter).connect(ac.destination);

  // City echo for the far-away sounds: decaying stereo noise as impulse response.
  const echo = ac.createConvolver();
  const ir = ac.createBuffer(2, Math.ceil(ac.sampleRate * 1.4), ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  }
  echo.buffer = ir;
  const wet = ac.createGain();
  wet.gain.value = 0.35;
  echo.connect(wet).connect(master);

  // Wind: looped white noise -> low rumble + a higher rush that opens up with speed.
  const noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const wind = ac.createBufferSource();
  wind.buffer = noise; wind.loop = true;
  const low = filter('lowpass', 250, 0.5), rush = filter('bandpass', 600, 0.7);
  const lowGain = ac.createGain(), rushGain = ac.createGain();
  lowGain.gain.value = rushGain.gain.value = 0;
  wind.connect(low).connect(lowGain).connect(master);
  wind.connect(rush).connect(rushGain).connect(master);
  wind.start();

  // One freewheel click: a few ms of ringing metal.
  const click = ac.createBuffer(1, Math.ceil(ac.sampleRate * 0.012), ac.sampleRate);
  const cd = click.getChannelData(0);
  for (let i = 0; i < cd.length; i++) {
    const t = i / ac.sampleRate;
    cd[i] = Math.exp(-t * 600) * (0.6 * Math.sin(2 * Math.PI * 2700 * t) + 0.3 * Math.sin(2 * Math.PI * 5100 * t) + 0.2 * (Math.random() * 2 - 1));
  }

  function filter(type, freq, q) {
    const f = ac.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    return f;
  }
  /** Panned output for a one-shot, feeding both the dry mix and the echo. */
  function spot({ pan, gain }) {
    const g = ac.createGain();
    g.gain.value = gain;
    if (ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p); p.connect(master); p.connect(echo);
    } else { g.connect(master); g.connect(echo); }
    return g;
  }

  return {
    output: limiter,
    setMaster(v) { master.gain.setTargetAtTime(v, ac.currentTime, 0.06); },

    /** speed in m/s; gust around 1. */
    setWind(speed, gust = 1) {
      const k = Math.min(1, speed / 12.5), t = ac.currentTime;
      low.frequency.setTargetAtTime(180 + 320 * k, t, 0.15);
      lowGain.gain.setTargetAtTime((0.08 + 0.8 * k ** 1.4) * gust, t, 0.15);
      rush.frequency.setTargetAtTime((450 + 900 * k) * (0.8 + 0.2 * gust), t, 0.15);
      rushGain.gain.setTargetAtTime(0.02 + 0.4 * k ** 2 * gust, t, 0.15);
    },

    tick(at = ac.currentTime) {
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = click;
      s.playbackRate.value = rand(0.96, 1.04);
      g.gain.value = rand(0.2, 0.28);
      s.connect(g).connect(master);
      s.start(at);
    },

    /** A short run of falling "kee-ow" cries. */
    gull(where) {
      const out = spot(where), pitch = rand(0.9, 1.15), n = 2 + Math.floor(Math.random() * 5);
      let t = ac.currentTime + 0.05;
      for (let i = 0; i < n; i++) {
        const len = i === 0 ? rand(0.45, 0.6) : rand(0.2, 0.34);
        const o = ac.createOscillator(), g = ac.createGain(), f = filter('bandpass', 2300 * pitch, 1.1);
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(950 * pitch, t);
        o.frequency.exponentialRampToValueAtTime(1500 * pitch, t + len * 0.25);
        o.frequency.exponentialRampToValueAtTime(880 * pitch, t + len);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.55, t + len * 0.15);
        g.gain.setValueAtTime(0.55, t + len * 0.5);
        g.gain.linearRampToValueAtTime(0, t + len);
        o.connect(f).connect(g).connect(out);
        o.start(t); o.stop(t + len);
        t += len + rand(0.05, 0.14);
      }
    },

    /** "Ding-ding" from a few inharmonic partials, muffled by distance. */
    tramBell(where) {
      const f = filter('lowpass', 1200 + 5000 * where.gain, 0.5);
      f.connect(spot(where));
      const base = rand(820, 900);
      for (const at of [0, 0.27]) {
        const t = ac.currentTime + 0.05 + at;
        for (const [ratio, level, decay] of [[1, 0.35, 1.3], [2.01, 0.2, 0.9], [2.77, 0.16, 0.6], [5.42, 0.08, 0.25]]) {
          const o = ac.createOscillator(), g = ac.createGain();
          o.frequency.value = base * ratio;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(level, t + 0.003);
          g.gain.exponentialRampToValueAtTime(0.0005, t + decay);
          o.connect(g).connect(f);
          o.start(t); o.stop(t + decay);
        }
      }
    },
  };
}
