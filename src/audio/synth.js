// The instruments behind src/features/audio.js. Everything is calculated, there are no samples.
//
// createSynth() takes any BaseAudioContext, so tests/audio.mjs can render each sound offline and measure it.
// Buffers and echo are made the first time a sound needs them. Every loop is made circular, so it has no seam.
//
// Mix targets (K-weighted, volume at 100%): cruising about -25 LUFS, standing in a street about -38,
// one-shots never above -9 dBFS peak. Change a level here, then re-run `node tests/audio.mjs`.

const V0 = 5;                  // m/s; the speed at which the tyre loops play at their natural rate
const WHEELBASE = 1.2;         // m; the rear wheel hits everything the front wheel hit
const TAU = 2 * Math.PI;

/** Loudness and brightness of the tyres per surface. Loops are normalised, so `level` is comparable. */
export const SURFACES = {
  asphalt: { level: 0.34, cutoff: 1500 },
  paving: { level: 0.4, cutoff: 1900 },
  sett: { level: 0.42, cutoff: 1700 },
  gravel: { level: 0.27, cutoff: 3000 },
  grass: { level: 0.27, cutoff: 1700 },
  deck: { level: 0.44, cutoff: 1500 },
};

/** A foot on each of them. thud: [Hz, s] of the weight coming down; tap: [Hz, share] of the heel on something hard;
 *  scuff: [from Hz, to Hz, s, share] of the sole; grains: how many little stones it moves. */
const SOLES = {
  asphalt: { level: 0.27, thud: [110, 0.009], tap: [1100, 0.1], scuff: [250, 1800, 0.03, 0.7] },
  paving: { level: 0.27, thud: [125, 0.009], tap: [1400, 0.16], scuff: [250, 2000, 0.026, 0.6] },
  sett: { level: 0.22, thud: [135, 0.008], tap: [1700, 0.14], scuff: [300, 2300, 0.028, 0.65] },
  gravel: { level: 0.3, thud: [95, 0.009], tap: [0, 0], scuff: [500, 3500, 0.05, 0.5], grains: 40 },
  grass: { level: 0.24, thud: [80, 0.012], tap: [0, 0], scuff: [300, 2200, 0.06, 0.7] },
  deck: { level: 0.36, thud: [148, 0.03], tap: [620, 0.2], scuff: [200, 1300, 0.024, 0.5] },
};
const TAKES = 5, TAKE = 0.32; // different steps per surface, s each

export function createSynth(ac, random = Math.random) {
  let rate = ac.sampleRate; // of the buffer being filled; see buffer()
  const rand = (a, b) => a + random() * (b - a);
  const cache = {};
  const once = (key, make) => (cache[key] ??= make());

  const master = gainNode(0);
  // Catches the rare moment when everything happens at once. Note that Web Audio compressors add make-up
  // gain (a few dB with these settings); the levels in this file were measured after it.
  const limiter = ac.createDynamicsCompressor();
  limiter.threshold.value = -10; limiter.knee.value = 8; limiter.ratio.value = 6;
  limiter.attack.value = 0.004; limiter.release.value = 0.2;
  const trim = gainNode(0.5);
  // Last resort for full volume with everything at once: straight up to 0.75, then bends towards 0.98.
  const soft = ac.createWaveShaper();
  soft.curve = Float32Array.from({ length: 2049 }, (_, i) => {
    const x = i / 1024 - 1, a = Math.abs(x) * 2;
    return Math.sign(x) * (a < 0.75 ? a : 0.75 + 0.23 * Math.tanh((a - 0.75) / 0.23));
  });
  const half = gainNode(0.5); // the curve covers inputs of -2..2
  chain(master, trim, limiter, half, soft, ac.destination);

  // ---------- Building blocks
  function gainNode(v) { const g = ac.createGain(); g.gain.value = v; return g; }
  function filter(type, freq, q = 0.5) {
    const f = ac.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    return f;
  }
  function panner(pan = 0) {
    if (!ac.createStereoPanner) return Object.assign(gainNode(1), { pan: gainNode(0).gain }); // old Safari: mono
    const p = ac.createStereoPanner();
    p.pan.value = clamp(pan, -1, 1);
    return p;
  }
  function chain(...nodes) { nodes.reduce((a, b) => (a.connect(b), b)); return nodes.at(-1); }
  const glide = (param, v, tc = 0.12) => param.setTargetAtTime(v, ac.currentTime, tc);
  function loop(buffer, playbackRate = 1) {
    const s = ac.createBufferSource();
    s.buffer = buffer; s.loop = true; s.playbackRate.value = playbackRate;
    s.start(ac.currentTime, rand(0, buffer.duration));
    return s;
  }

  function buffer(seconds, channels, fill, at = ac.sampleRate) {
    rate = at;
    const b = ac.createBuffer(channels, Math.ceil(rate * seconds), rate);
    for (let c = 0; c < channels; c++) fill(b.getChannelData(c), c);
    return b;
  }
  const HALF = ac.sampleRate / 2; // enough for loops without treble, and twice as quick to calculate
  /** Scale to a fixed RMS, so that loudness is decided by the mix and not by the recipe. */
  function normalise(d, rms = 0.1) {
    let sum = 0, mean = 0;
    for (let i = 0; i < d.length; i++) mean += d[i];
    mean /= d.length;
    for (let i = 0; i < d.length; i++) { d[i] -= mean; sum += d[i] * d[i]; }
    const k = rms / Math.sqrt(sum / d.length || 1);
    for (let i = 0; i < d.length; i++) d[i] *= k;
  }
  function whiten(d, amp = 1) {
    let s = (random() * 4294967296) | 0; // a cheap generator: this fills a million values during a click
    for (let i = 0; i < d.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; d[i] = s * 4.6566e-10 * amp; }
  }
  /** Band-limit in place with one-pole filters. Runs twice around so that the end meets the start. */
  function band(d, lowHz, highHz) {
    const a = 1 - Math.exp(-TAU * highHz / rate), b = 1 - Math.exp(-TAU * lowHz / rate);
    const src = d.slice();
    let l1 = 0, l2 = 0, h = 0;
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < d.length; i++) { l1 += (src[i] - l1) * a; l2 += (l1 - l2) * a; h += (l2 - h) * b; d[i] = l2 - h; }
  }
  /** Add a struck, ringing impact at `at` seconds; wraps around the end of the loop. */
  function strike(d, at, amp, freq, decay) {
    const n = d.length, len = Math.min(n, Math.ceil(decay * 6 * rate));
    const r = Math.exp(-1 / (decay * rate)), w = TAU * freq / rate, k = 2 * r * Math.cos(w);
    let y1 = 0, y2 = -Math.sin(w) / r, i = Math.floor(((at * rate) % n + n) % n);
    for (let j = 0; j < len; j++) { // damped sine as a recursion: no Math.sin per sample
      const y = k * y1 - r * r * y2;
      y2 = y1; y1 = y;
      d[i] += y * amp;
      if (++i === n) i = 0;
    }
  }

  const noise = () => once('noise', () => buffer(7, 2, (d) => whiten(d)));

  // ---------- One-shots at a place: dry sound plus city echo
  const echo = () => once('echo', () => {
    const c = ac.createConvolver();
    c.buffer = buffer(1.3, 2, (d) => {
      whiten(d);
      band(d, 200, 3500); // walls and air swallow the top
      const pre = Math.floor(0.03 * rate);
      for (let i = 0; i < d.length; i++) d[i] *= i < pre ? 0 : (1 - i / d.length) ** 3;
    });
    chain(c, gainNode(0.5), master);
    return c;
  });
  /** where: { pan -1..1, gain 0..1 (1 = right here) }. Far sounds are duller and wetter. */
  function spot({ pan, gain }) {
    const inp = filter('lowpass', 1500 + 9000 * gain, 0.3);
    const p = panner(pan);
    chain(inp, gainNode(gain), p, master);
    chain(p, gainNode(0.5), echo());
    return inp;
  }
  /** Oscillator note whose loudness always starts and ends at zero, so it cannot click. */
  function note(out, t, { type = 'sine', freqs, times, level, attack = 0.012, len }) {
    const o = ac.createOscillator(), g = gainNode(0);
    o.type = type;
    o.frequency.setValueAtTime(freqs[0], t);
    for (let i = 1; i < freqs.length; i++) o.frequency.exponentialRampToValueAtTime(freqs[i], t + len * (times?.[i] ?? i / (freqs.length - 1)));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + attack);
    g.gain.setValueAtTime(level, t + Math.max(attack, len * 0.45));
    g.gain.linearRampToValueAtTime(0, t + len);
    chain(o, g, out);
    o.start(t); o.stop(t + len + 0.01);
  }
  /** Something struck: loud at once, then it rings out. */
  function ring(out, t, { type = 'sine', freq, level, attack, decay }) {
    const o = ac.createOscillator(), g = gainNode(0);
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + attack);
    g.gain.exponentialRampToValueAtTime(level * 0.001, t + decay);
    g.gain.linearRampToValueAtTime(0, t + decay + 0.02);
    chain(o, g, out);
    o.start(t); o.stop(t + decay + 0.03);
  }
  function play(buf, { at = ac.currentTime, level, speed = 1, out = master, from = 0, long = buf.duration }) {
    const s = ac.createBufferSource();
    s.buffer = buf; s.playbackRate.value = speed;
    chain(s, gainNode(level), out);
    s.start(at, from, long);
  }

  // ---------- Wind in the ears: a low rumble and a rush that opens up with speed
  const wind = () => once('wind', () => {
    const low = filter('lowpass', 250), rush = filter('bandpass', 600, 0.6), lowGain = gainNode(0), rushGain = gainNode(0);
    const src = loop(noise());
    chain(src, filter('highpass', 45), low, lowGain, master);
    chain(src, rush, rushGain, master);
    return { low, rush, lowGain, rushGain };
  });

  // ---------- Tyres
  const RECIPES = {
    asphalt(d) { whiten(d); band(d, 160, 900); },
    grass(d, T) {
      whiten(d); band(d, 500, 2600);
      for (let i = 0; i < d.length; i++) { // tufts; whole cycles per loop, so no seam
        const p = (TAU * i) / d.length;
        d[i] *= 1 + 0.35 * Math.sin(p * 31) + 0.3 * Math.sin(p * 47 + 1) + 0.2 * Math.sin(p * 83 + 2);
      }
    },
    gravel(d, T) {
      whiten(d, 0.05); band(d, 300, 3000);
      for (let n = 0; n < T * 520; n++) strike(d, rand(0, T), 0.05 + 0.5 * random() ** 4, rand(700, 2800), rand(0.0008, 0.0025));
    },
    paving(d, T) { // slab joints every half metre, felt by both wheels
      whiten(d, 0.55); band(d, 180, 1000);
      const count = Math.round((T * V0) / 0.5);
      for (let n = 0; n < count; n++) {
        const at = (n * T) / count + rand(-0.008, 0.008), amp = rand(0.12, 0.3);
        for (const [lag, k] of [[0, 1], [WHEELBASE / V0, 0.75]]) {
          strike(d, at + lag, amp * k, rand(150, 210), 0.012);
          strike(d, at + lag, amp * k * 0.4, rand(700, 1100), 0.004);
        }
      }
    },
    sett(d, T) { // small granite blocks: a dense, uneven rumble
      whiten(d, 0.35); band(d, 150, 900);
      const count = Math.round((T * V0) / 0.12);
      for (let n = 0; n < count; n++) {
        const at = (n * T) / count + rand(-0.007, 0.007), amp = 0.06 + 0.3 * random() ** 2;
        strike(d, at, amp, rand(110, 260), 0.011);
        strike(d, at, amp * 0.45, rand(500, 1300), 0.004);
      }
    },
    deck(d, T) { // hollow bridge deck: noise through the deck's resonances, plus expansion joints
      const src = new Float32Array(d.length);
      whiten(src);
      for (const [f, k] of [[96, 0.7], [148, 0.8], [231, 0.9], [390, 0.8], [610, 0.5]]) {
        const r = Math.exp(-Math.PI * 22 / rate), a = 2 * r * Math.cos(TAU * f / rate), g = k * (1 - r * r);
        let y1 = 0, y2 = 0;
        for (let pass = 0; pass < 2; pass++)
          for (let i = 0; i < d.length; i++) { const y = a * y1 - r * r * y2 + src[i] * g; y2 = y1; y1 = y; if (pass) d[i] += y; }
      }
      const hiss = src; band(hiss, 200, 900);
      for (let i = 0; i < d.length; i++) d[i] += hiss[i] * 0.2;
      const count = Math.round((T * V0) / 3);
      for (let n = 0; n < count; n++) for (const lag of [0, WHEELBASE / V0]) strike(d, (n * T) / count + lag + rand(0, 0.02), 0.4, rand(130, 170), 0.03);
    },
  };
  const texture = (name) => once(`tyre:${name}`, () => buffer(6, 1, (d) => { RECIPES[name](d, d.length / rate); normalise(d); }, HALF));
  const tyres = () => once('tyres', () => {
    const tone = filter('lowpass', 1500, 0.3), level = gainNode(0);
    chain(tone, level, master);
    return { tone, level, surface: null, src: null, fade: null };
  });

  // ---------- Brake pads on the rim
  const brake = () => once('brake', () => {
    const level = gainNode(0), tone = filter('bandpass', 1500, 0.8), src = loop(noise());
    chain(src, tone, filter('lowpass', 3500), level, master);
    return { level, tone };
  });

  // ---------- The motor in the front hub: the whine of its small gears, and a softer one an octave up
  const motor = () => once('motor', () => {
    const level = gainNode(0), tone = filter('lowpass', 900, 0.4), low = ac.createOscillator(), high = ac.createOscillator();
    low.type = 'triangle'; high.type = 'sine';
    chain(low, tone); chain(high, gainNode(0.4), tone); chain(tone, level, master);
    low.start(); high.start();
    return { level, low, high };
  });

  // ---------- Surroundings that are always on
  const ambience = () => once('ambience', () => {
    const src = loop(noise(), 0.93);
    const humPan = panner(), hum = gainNode(0), humTone = filter('lowpass', 260, 0.3), leaves = gainNode(0);
    chain(src, filter('highpass', 50), humTone, hum, humPan, master);
    chain(src, filter('highpass', 1400), filter('lowpass', 4200, 0.3), leaves, master);
    return { hum, humPan, humTone, leaves };
  });
  const lapping = () => once('lapping', () => {
    const buf = buffer(13, 1, (d) => {
      const T = d.length / rate, hiss = new Float32Array(d.length);
      whiten(hiss); band(hiss, 260, 1100);
      for (let i = 0; i < d.length; i++) d[i] = hiss[i] * 0.16; // never quite silent between two waves
      const starts = [];
      for (let t = rand(0, 1); t < T - 1; t += rand(1, 2.6)) starts.push(t);
      for (const t of starts) {
        const rise = rand(0.12, 0.35), fall = rand(0.35, 0.8), amp = rand(0.5, 1);
        for (let i = 0, n = Math.floor((rise + fall) * rate), j = Math.floor(t * rate); i < n; i++, j++) {
          const u = i / rate, e = u < rise ? Math.sin((u / rise) * Math.PI / 2) ** 2 : Math.cos(((u - rise) / fall) * Math.PI / 2) ** 2;
          d[j % d.length] += hiss[j % d.length] * e * amp;
        }
        for (let n = Math.floor(rand(1, 5)); n > 0; n--) strike(d, t + rise + rand(0, fall), 0.012 * amp * random(), rand(420, 1150), rand(0.008, 0.02)); // glugs
      }
      normalise(d, 0.07);
    }, HALF);
    const level = gainNode(0), pan = panner(), tone = filter('lowpass', 2500, 0.3);
    // Two copies at unrelated rates: the pair takes minutes to repeat.
    for (const [r, g] of [[1, 1], [0.83, 0.7]]) chain(loop(buf, r), gainNode(g), tone);
    chain(tone, level, pan, master);
    return { level, pan, tone };
  });

  const rain = () => once('rain', () => {
    const src = loop(once('rainfall', () => buffer(7, 1, (d) => { // a soft bed plus single drops on leaves, stone and helmet
      const T = d.length / rate;
      whiten(d, 0.16); band(d, 700, 3800);
      for (let n = 0; n < T * 260; n++) strike(d, rand(0, T), 0.01 + 0.09 * random() ** 5, rand(900, 3400), rand(0.0008, 0.003));
      normalise(d);
    }, HALF)));
    const level = gainNode(0), left = panner(-0.6), right = panner(0.6), late = ac.createDelay(0.1);
    late.delayTime.value = 0.053; // the same drops, a little later on the other side: wide without a second loop
    chain(src, left, level, master); chain(src, late, right, level);
    return { level };
  });

  // ---------- Small mechanical sounds
  const click = () => once('click', () => buffer(0.012, 1, (d) => {
    strike(d, 0, 0.55, 2300, 0.0016);
    strike(d, 0, 0.2, 4300, 0.0009);
    d[0] = 0;
    fadeTail(d);
  }));
  const knock = () => once('knock', () => buffer(0.16, 1, (d) => { // tyre and frame taking a hit
    const hiss = new Float32Array(d.length);
    whiten(hiss); band(hiss, 80, 900);
    for (let i = 0; i < d.length; i++) d[i] = hiss[i] * 1.6 * Math.exp(-i / rate / 0.012) * Math.min(1, i / rate / 0.0015);
    strike(d, 0, 0.55, 92, 0.03);
    strike(d, 0.001, 0.4, 205, 0.02);
    strike(d, 0.001, 0.22, 480, 0.009);
    fadeTail(d);
  }));
  const rattle = () => once('rattle', () => buffer(0.3, 1, (d) => { // mudguards and lock
    for (let n = 0; n < 9; n++) strike(d, rand(0, 0.13) * (n > 0), 0.22 * (1 - n / 11), rand(900, 2600), rand(0.004, 0.012));
    fadeTail(d);
  }));
  const clink = () => once('clink', () => buffer(0.12, 1, (d) => { // tyre over a steel rail
    strike(d, 0, 0.35, 640, 0.012); strike(d, 0, 0.16, 1490, 0.009); strike(d, 0, 0.4, 150, 0.018);
    fadeTail(d);
  }));
  // ---------- Feet: first the heel, then the rest of the sole
  const soles = (name) => once(`step:${name}`, () => buffer(TAKES * TAKE, 1, (d) => {
    const { thud: [low, dull], tap: [high, hard], scuff: [from, to, long, share], grains = 0 } = SOLES[name], hiss = new Float32Array(d.length);
    whiten(hiss); band(hiss, from, to); normalise(hiss, 0.3);
    for (let k = 0; k < TAKES; k++) {
      const start = k * TAKE + 0.002;
      for (const [at, amp] of [[start, 1], [start + rand(0.075, 0.1), rand(0.4, 0.6)]]) {
        strike(d, at, 0.3 * amp, low * rand(0.92, 1.08), dull);
        if (hard) strike(d, at, hard * amp, high * rand(0.9, 1.1), 0.003);
        for (let i = 0, j = Math.floor(at * rate), n = Math.floor(long * 3 * rate); i < n; i++) d[j + i] += hiss[j + i] * share * amp * Math.min(1, i / rate / 0.004) * Math.exp(-i / rate / long) * (1 - i / n);
      }
      for (let n = 0; n < grains; n++) strike(d, start + 0.2 * random() ** 1.3, 0.04 + 0.3 * random() ** 3, rand(900, 3200), rand(0.0008, 0.0025));
      fadeTail(d.subarray(Math.floor(k * TAKE * rate), Math.floor((k + 1) * TAKE * rate)));
    }
    normalise(d);
  }, HALF));
  const feet = [-0.1, 0.1].map((side) => { const p = panner(side); p.connect(master); return p; });
  let foot = 0;
  function fadeTail(d) {
    const n = Math.floor(d.length * 0.25);
    for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n;
  }

  // ---------- Moving things
  const putt = () => once('putt', () => buffer(2, 1, (d) => { // slow marine diesel, 9 strokes a second
    for (let n = 0; n < 18; n++) {
      const at = (n + 0.3) / 9 + rand(-0.004, 0.004);
      strike(d, at, rand(0.6, 0.85), rand(72, 82), 0.022);
      strike(d, at, rand(0.35, 0.55), rand(170, 230), 0.014);
    }
    normalise(d);
  }, HALF));
  const VOICES = {
    tram(out) {
      const rumble = gainNode(0), roll = gainNode(0), motor = gainNode(0), fan = gainNode(0.05), hum = ac.createOscillator(), over = ac.createOscillator();
      const src = loop(noise(), 0.97), rollTone = filter('bandpass', 700, 0.7);
      chain(src, filter('highpass', 40), filter('lowpass', 170), rumble, out);
      chain(src, rollTone, roll, out);
      chain(src, filter('bandpass', 420, 1), fan, out);
      hum.type = over.type = 'triangle';
      chain(hum, motor, out); chain(over, gainNode(0.3), motor);
      hum.start(); over.start();
      return {
        sources: [src, hum, over],
        set(v, doppler) {
          const k = Math.min(1, v / 12);
          glide(rumble.gain, 0.8 * k ** 0.8); glide(roll.gain, 0.35 * k ** 1.3); glide(rollTone.frequency, 450 + 500 * k);
          glide(motor.gain, v < 0.3 ? 0 : 0.05 * Math.min(1, v / 2) * (1 - 0.4 * k), 0.25);
          glide(hum.frequency, (70 + 24 * v) * doppler); glide(over.frequency, (70 + 24 * v) * 2.76 * doppler);
          glide(src.playbackRate, 0.97 * doppler);
        },
      };
    },
    /** An electric car: only its tyres are heard. */
    electric: (out) => VOICES.car(out, true),
    car(out, quiet = false) {
      const roll = gainNode(0), tone = filter('bandpass', 700, 0.5), engine = gainNode(0), motor = ac.createOscillator(), src = loop(noise(), 1.05);
      const base = rand(0.88, 1.15);
      chain(src, tone, filter('lowpass', 2200), roll, out);
      motor.type = 'sawtooth';
      if (!quiet) { chain(motor, filter('highpass', 80), filter('lowpass', 240), engine, out); motor.start(); }
      return {
        sources: quiet ? [src] : [src, motor],
        set(v, doppler) {
          const k = Math.min(1.3, v / 14);
          glide(roll.gain, 0.42 * k ** 1.3); glide(tone.frequency, (480 + 480 * k) * base * doppler);
          glide(engine.gain, 0.045 + 0.02 * k); glide(motor.frequency, (46 + 40 * ((v / 5) % 1) + 14 * k) * base * doppler, 0.3);
        },
      };
    },
    /** Lower and slower than a car, with a lumpy idle, and a puff of air from the brakes when it stops. */
    bus(out) {
      const roll = gainNode(0), tone = filter('bandpass', 480, 0.5), engine = gainNode(0), src = loop(noise(), 0.93);
      const motor = ac.createOscillator(), second = ac.createOscillator(), base = rand(0.94, 1.06);
      let last = 0;
      chain(src, tone, filter('lowpass', 1600), roll, out);
      motor.type = second.type = 'sawtooth';
      chain(motor, filter('highpass', 70), filter('lowpass', 420), engine, out); chain(second, gainNode(0.6), engine);
      motor.start(); second.start();
      return {
        sources: [src, motor, second],
        set(v, doppler) {
          const k = Math.min(1.2, v / 13), f = (34 + 30 * ((v / 4) % 1) + 12 * k) * base * doppler;
          glide(roll.gain, 0.4 * k ** 1.2); glide(tone.frequency, (380 + 330 * k) * doppler);
          glide(engine.gain, 0.05 + 0.03 * k); glide(motor.frequency, f, 0.35); glide(second.frequency, f * 1.5 + 0.7, 0.35);
          if (last >= 0.4 && v < 0.4) {
            const t = ac.currentTime + 0.1, s = loop(noise(), 1.3), g = gainNode(0);
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3, t + 0.03);
            g.gain.exponentialRampToValueAtTime(0.0003, t + 0.6); g.gain.linearRampToValueAtTime(0, t + 0.62);
            chain(s, filter('highpass', 1800), g, out);
            s.stop(t + 0.65);
          }
          last = v;
        },
      };
    },
    boat(out) {
      const engine = gainNode(0), wash = gainNode(0), src = loop(putt(), rand(0.9, 1.1)), water = loop(noise(), 0.9);
      chain(src, engine, out);
      chain(water, filter('bandpass', 520, 0.5), wash, out);
      return {
        sources: [src, water],
        set(v, doppler) {
          const k = Math.min(1, v / 6);
          glide(engine.gain, 0.5 + 0.5 * k); glide(src.playbackRate, (0.75 + 0.55 * k) * doppler, 0.5); glide(wash.gain, 0.22 * k);
        },
      };
    },
  };

  return {
    output: soft,
    buffers: cache, // for tests/audio.mjs
    /** Calculate one more sound ahead of time, so that none has to be made in the middle of a ride. False when done. */
    prepare() {
      const next = [...Object.keys(SURFACES).map((n) => [`tyre:${n}`, () => texture(n)]), ['echo', echo], ['lapping', lapping], ['knock', knock],
        ['rattle', rattle], ['clink', clink], ['click', click], ['putt', putt], ...Object.keys(SOLES).map((n) => [`step:${n}`, () => soles(n)])].find(([key]) => !cache[key]);
      next?.[1]();
      return !!next;
    },
    setMaster(v, tc = 0.06) { glide(master.gain, v, tc); },

    /** speed in m/s; gust around 1. */
    setWind(speed, gust = 1) {
      const w = wind(), k = Math.min(1, speed / 12.5);
      glide(w.low.frequency, 170 + 260 * k); glide(w.lowGain.gain, (0.05 + 0.55 * k ** 1.5) * gust);
      glide(w.rush.frequency, (420 + 620 * k) * (0.8 + 0.2 * gust)); glide(w.rushGain.gain, (0.008 + 0.2 * k ** 2) * gust);
    },

    /** surface: a key of SURFACES. Fades from one surface to the next within about 0.15 s. wet 0..1: hissier in the rain. */
    setTyres(surface, speed, wet = 0) {
      const t = tyres(), { level, cutoff } = SURFACES[surface], now = ac.currentTime;
      if (surface !== t.surface) {
        if (t.src) { t.fade.gain.setTargetAtTime(0, now, 0.05); t.src.stop(now + 0.5); }
        t.surface = surface;
        t.src = loop(texture(surface));
        t.fade = gainNode(0);
        t.fade.gain.setTargetAtTime(1, now, 0.05);
        chain(t.src, t.fade, t.tone);
      }
      // Not quite proportional: a real tyre knocks more often at speed but hardly at a higher pitch.
      glide(t.src.playbackRate, clamp((speed / V0) ** 0.7, 0.3, 2.1), 0.08);
      glide(t.level.gain, level * (1 + 0.25 * wet) * Math.min(1.6, (speed / 8.5) ** 1.2), 0.08);
      glide(t.tone.frequency, cutoff * (1 + 0.7 * wet) * (0.55 + 0.45 * Math.min(1.3, speed / 8.5)), 0.08);
    },

    /** amount 0..1 */
    setBrake(amount, speed) {
      if (!amount && !cache.brake) return;
      const b = brake();
      glide(b.level.gain, 0.085 * amount * Math.min(1, 0.35 + speed / 10), amount ? 0.05 : 0.04);
      glide(b.tone.frequency, 1000 + 70 * speed);
    },

    /** The bike's own motor. help 0..1 */
    setMotor(help, speed) {
      if (!help && !cache.motor) return;
      const m = motor(), f = 90 + 58 * speed;
      glide(m.level.gain, 0.02 * help * Math.min(1, speed / 1.5), help ? 0.12 : 0.07);
      glide(m.low.frequency, f, 0.05); glide(m.high.frequency, f * 2.01, 0.05);
    },

    /** hum, leaves, water, rain 0..1; pans -1..1; muffle 0..1 (distance, e.g. in the fly-over). */
    setAmbience({ hum = 0, humPan = 0, leaves = 0, water = 0, waterPan = 0, rain: wet = 0, muffle = 0 }) {
      const a = ambience();
      glide(a.hum.gain, 0.2 * hum, 0.6); glide(a.humPan.pan, clamp(humPan, -1, 1), 0.4);
      glide(a.humTone.frequency, 200 + 330 * hum * (1 - muffle), 0.6);
      glide(a.leaves.gain, 0.02 * leaves, 0.5);
      if (wet > 0 || cache.rain) glide(rain().level.gain, 0.22 * wet, 0.8);
      if (water > 0.01 || cache.lapping) {
        const w = lapping();
        glide(w.level.gain, 0.5 * water, 0.4); glide(w.pan.pan, clamp(waterPan, -1, 1), 0.25);
        glide(w.tone.frequency, 900 + 2200 * water, 0.4);
      }
    },

    /** The next foot comes down. surface: a key of SURFACES; force: 1 at a walk. */
    step(surface, force = 1) {
      play(soles(surface), { level: SOLES[surface].level * force * rand(0.8, 1.1), speed: rand(0.94, 1.07), out: feet[foot ^= 1], from: Math.floor(rand(0, TAKES)) * TAKE, long: TAKE });
    },
    /** One freewheel click. */
    tick(at, level = 1) { play(click(), { at, level: rand(0.1, 0.15) * level, speed: rand(0.95, 1.05) }); },

    /** Riding into something. force 0..1 */
    crash(force) {
      play(knock(), { level: 0.7 + 0.7 * force, speed: rand(0.85, 1) });
      play(rattle(), { level: 0.25 + 0.6 * force, speed: rand(0.9, 1.1), at: ac.currentTime + 0.02 });
    },
    /** Up or down a kerb: front wheel, then rear wheel. */
    kerb(force, speed) {
      const lag = Math.min(0.5, WHEELBASE / Math.max(1, speed));
      for (const [at, k] of [[0, 1], [lag, 0.8]]) play(knock(), { at: ac.currentTime + at, level: 0.55 * force * k, speed: rand(1.05, 1.3) });
    },
    /** Two rails, two wheels. sin: 1 = square across, small = shallow angle. */
    rails(speed, sin) {
      const v = Math.max(1, speed), gap = 1.435 / v / Math.max(0.25, sin), force = 0.35 + 0.35 * Math.min(1, v / 8.5);
      for (const [at, k] of [[0, 1], [gap, 0.9], [WHEELBASE / v, 0.7], [WHEELBASE / v + gap, 0.65]])
        play(clink(), { at: ac.currentTime + at, level: 0.9 * force * k * rand(0.85, 1.1), speed: rand(0.92, 1.08) });
    },
    /** Sliding along a wall. */
    scrape(force) {
      const s = loop(noise(), 0.8), g = gainNode(0), t = ac.currentTime;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16 * force, t + 0.02); g.gain.linearRampToValueAtTime(0, t + 0.22);
      chain(s, filter('bandpass', rand(700, 1100), 0.8), g, master);
      s.stop(t + 0.24);
    },

    /** Herring gulls: a single mew, a laughing series, or a few short barks. */
    gull(where) {
      const out = filter('bandpass', 1900, 0.8), pitch = rand(0.85, 1.1), kind = random();
      chain(out, spot(where));
      let t = ac.currentTime + 0.03;
      const cry = (len, level, f = 1) => {
        const p = pitch * f * rand(0.97, 1.03);
        note(out, t, { type: 'sawtooth', freqs: [820 * p, 1240 * p, 1130 * p, 760 * p], times: [0, 0.2, 0.55, 1], level: level * 0.34, attack: len * 0.18, len });
        t += len;
      };
      if (kind < 0.4) for (let n = random() < 0.4 ? 2 : 1; n > 0; n--) { cry(rand(0.5, 0.8), rand(0.7, 1), 0.92); t += rand(0.3, 0.7); }
      else if (kind < 0.75) {
        cry(rand(0.45, 0.6), 0.9); t += 0.08;
        for (let n = Math.floor(rand(3, 7)), i = 0; i < n; i++) { cry(rand(0.2, 0.27), 0.9 - 0.09 * i, 1.08 - 0.02 * i); t += rand(0.05, 0.09); }
      } else for (let n = Math.floor(rand(2, 4)); n > 0; n--) { cry(rand(0.1, 0.15), 0.6, 0.8); t += rand(0.1, 0.2); }
    },

    /** Park birds: a great tit's two-note song, or a slower, flutier blackbird phrase. */
    songbird(where) {
      const out = spot(where), pitch = rand(0.92, 1.08);
      let t = ac.currentTime + 0.03;
      if (random() < 0.5) {
        const hi = 3900 * pitch, lo = 3050 * pitch;
        for (let n = Math.floor(rand(3, 6)); n > 0; n--) {
          note(out, t, { freqs: [hi, hi * 0.985], level: 0.07, len: 0.11 });
          note(out, t + 0.14, { freqs: [lo, lo * 1.01], level: 0.09, len: 0.15 });
          t += 0.36;
        }
      } else {
        for (let n = Math.floor(rand(4, 7)); n > 0; n--) {
          const f = rand(1650, 2500) * pitch, len = rand(0.12, 0.32);
          note(out, t, { freqs: [f, f * rand(0.85, 1.2), f * rand(0.85, 1.1)], level: 0.12, attack: 0.025, len });
          t += len + rand(0.02, 0.12);
        }
      }
    },

    /** Electric tram gong: one to three strikes of a few inharmonic partials. */
    tramBell(where) {
      const out = spot(where), base = rand(780, 900), strikes = random() < 0.65 ? 2 : random() < 0.5 ? 1 : 3, gap = rand(0.22, 0.32);
      for (let n = 0; n < strikes; n++) {
        const t = ac.currentTime + 0.03 + n * gap, hit = rand(0.8, 1);
        for (const [ratio, level, decay] of [[1, 0.26, 1.2], [2.01, 0.14, 0.8], [2.77, 0.09, 0.5], [5.42, 0.025, 0.2]]) {
          ring(out, t, { freq: base * ratio, level: level * hit, attack: 0.004, decay });
        }
      }
    },

    /** A stamp comes down on paper, and two soft bells: a find of the clue hunt. The thud is 0.3 s after the call, as the stamp lands on its card (clue-hunt.css).
     * `marked`: a postmark comes down on it, too, with a third bell: a district is complete. */
    stamp(marked = false) {
      const t = ac.currentTime + 0.3;
      for (const thud of marked ? [0, 0.7] : [0]) note(master, t + thud, { freqs: [210, 95], level: 0.3, attack: 0.006, len: 0.14 });
      for (const [after, freq, level, decay] of [[0.16, 659.3, 0.14, 1], [0.3, 987.8, 0.12, 1.4], ...(marked ? [[0.86, 1318.5, 0.12, 2]] : [])]) {
        ring(master, t + after, { type: 'triangle', freq, level, attack: 0.012, decay });
      }
    },

    /** A running tram, car, bus or boat. Call set() a few times a second, and stop() when it is out of earshot. */
    voice(kind) {
      const level = gainNode(0), pan = panner(), air = filter('lowpass', 800, 0.3);
      chain(air, level, pan, master);
      const v = VOICES[kind](air);
      return {
        set({ pan: p, gain, speed, doppler = 1 }) {
          glide(level.gain, gain, 0.15); glide(pan.pan, clamp(p, -1, 1), 0.12);
          glide(air.frequency, 500 + 6500 * gain, 0.15);
          v.set(speed, doppler);
        },
        stop() {
          glide(level.gain, 0, 0.12);
          for (const s of v.sources) s.stop(ac.currentTime + 0.9);
        },
      };
    },
  };
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
