// Audio check: renders every sound of src/audio/synth.js offline in headless Chromium, measures it, fails on
// clipping, clicks, loop seams or a sound outside its loudness window, and writes a WAV of each for human ears.
// Numbers cannot say whether something sounds good. Usage: node tests/audio.mjs [outDir]
// run-all: 14 s
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { createServer } from 'vite';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}

const out = process.argv[2] || 'test-results/audio';
mkdirSync(out, { recursive: true });

// Each case runs in the page: (s = synth, at(t, fn) = do something mid-render). lufs: allowed loudness window
// from `from` seconds on; peak: allowed peak window in dBFS (for one-shots). `silentEnd`: must die away.
const here = '{ pan: 0, gain: 1 }', far = '{ pan: 0.5, gain: 0.25 }';
const ride = (surface, v) => `s.setWind(${v}); s.setTyres('${surface}', ${v});`;
const city = 's.setAmbience({ hum: 0.8, humPan: 0.2 });';
const CASES = [
  ['wind-8.5', 4, 's.setWind(8.5)', { from: 1, lufs: [-40, -27] }],
  ['wind-12.5', 4, 's.setWind(12.5)', { from: 1, lufs: [-34, -21] }],
  ...['asphalt', 'paving', 'sett', 'gravel', 'grass', 'deck'].flatMap((n) => [
    [`tyres-${n}-3`, 5, `s.setTyres('${n}', 3)`, { from: 1, lufs: [-50, -32] }],
    [`tyres-${n}-8.5`, 7, `s.setTyres('${n}', 8.5)`, { from: 1, lufs: [-36, -25] }],
  ]),
  ['tyres-change', 4, "s.setTyres('asphalt', 7); at(2, () => s.setTyres('sett', 7)); at(3, () => s.setTyres('deck', 7));", { from: 1, lufs: [-36, -24], events: [2, 3] }],
  ['brake', 2.5, 's.setBrake(1, 8.5); [1, 2, 3, 4].forEach((i) => at(i * 0.2, () => s.setBrake(1, 8.5 - 1.8 * i))); at(1, () => s.setBrake(0, 0));', { events: [1], peak: [-34, -14], silentEnd: true }],
  ['motor-2', 4, 's.setMotor(0.9, 2); at(3, () => s.setMotor(0, 2));', { from: 1, to: 3, lufs: [-52, -36], silentEnd: true }],
  ['motor-6', 4, 's.setMotor(0.6, 6); at(3, () => s.setMotor(0, 6));', { from: 1, to: 3, lufs: [-50, -34], silentEnd: true }],
  ['hum-street', 5, 's.setAmbience({ hum: 1 })', { from: 2, lufs: [-42, -30] }],
  ['hum-park', 5, 's.setAmbience({ hum: 0.15, leaves: 1 })', { from: 2, lufs: [-52, -36] }],
  ['water', 13, 's.setAmbience({ water: 1, waterPan: -0.5 })', { from: 2, lufs: [-40, -28] }],
  ['rain', 6, 's.setAmbience({ rain: 1 })', { from: 3, lufs: [-40, -28] }],
  ['mix-cruise-rain', 6, 's.setWind(8.5); s.setTyres("asphalt", 8.5, 1); s.setAmbience({ hum: 0.8, rain: 1 });', { from: 3, lufs: [-28, -20] }],
  ['freewheel-8.5', 2, 'for (let t = 0.01; t < 1.95; t += 1 / (8.5 * 8.43)) s.tick(t)', { from: 0, lufs: [-44, -30] }],
  ['freewheel-2', 2, 'for (let t = 0.01; t < 1.95; t += 1 / (2 * 8.43)) s.tick(t)', { peak: [-30, -14] }],
  ...['asphalt', 'paving', 'sett', 'gravel', 'grass', 'deck'].map((n) => [`steps-${n}`, 4, `s.step('${n}'); for (let i = 1; i < 8; i++) at(i * 0.45, () => s.step('${n}'));`, { from: 0, to: 3.6, lufs: [-44, -31], peak: [-30, -14], silentEnd: true }]),
  ['steps-fast', 4, "s.step('sett', 1.3); for (let i = 1; i < 11; i++) at(i * 0.34, () => s.step('sett', 1.3));", { from: 0, to: 3.6, lufs: [-42, -28], peak: [-28, -12], silentEnd: true }],
  ['mix-walking', 6, "s.setWind(2.2); s.setAmbience({ hum: 0.8 }); for (let i = 1; i < 13; i++) at(i * 0.45, () => s.step('paving'));", { from: 2, lufs: [-42, -29] }],
  ['crash', 1, 's.crash(1)', { peak: [-14, -5], silentEnd: true }],
  ['kerb', 1, 's.kerb(1, 6)', { peak: [-22, -9], silentEnd: true }],
  ['rails', 1.2, 's.rails(6, 1)', { peak: [-24, -10], silentEnd: true }],
  ['scrape', 0.6, 's.scrape(1)', { peak: [-36, -16], silentEnd: true }],
  ...[1, 2, 3, 4, 5].flatMap((n) => [
    [`gull-${n}`, 7, `s.gull(${here})`, { peak: [-24, -9], silentEnd: true }],
    [`songbird-${n}`, 6, `s.songbird(${here})`, { peak: [-30, -14], silentEnd: true }],
  ]),
  ['stamp', 3, 's.stamp()', { peak: [-22, -9], silentEnd: true }],
  ['stamp and postmark', 4, 's.stamp(true)', { peak: [-22, -9], silentEnd: true }],
  ['tram-bell-near', 4, `s.tramBell(${here})`, { peak: [-20, -8], silentEnd: true }],
  ['tram-bell-far', 4, `s.tramBell(${far})`, { peak: [-40, -18], silentEnd: true }],
  ...[['tram', 0], ['tram', 10], ['car', 1], ['car', 12], ['electric', 12], ['bus', 1], ['bus', 10], ['boat', 4]].map(([k, v]) =>
    [`${k}-${v}`, 5, `const m = s.voice('${k}'); m.set({ pan: 0, gain: 1, speed: ${v} }); at(4, () => m.stop());`, { from: 1, to: 4, lufs: v > 1 ? [-30, -19] : [-48, -30], silentEnd: true, events: [4] }]),
  ['bus-stops', 5, "const m = s.voice('bus'); for (let i = 0; i <= 10; i++) at(i * 0.2, () => m.set({ pan: 0, gain: 1, speed: 6 - 0.6 * i })); at(4, () => m.stop());", { from: 0.5, to: 4, peak: [-26, -8], silentEnd: true }],
  ['mix-cruise', 8, ride('asphalt', 8.5) + city, { from: 1, lufs: [-30, -22] }],
  ['mix-standing', 6, 's.setWind(0);' + city, { from: 2, lufs: [-44, -32] }],
  ['mix-sprint-sett', 8, ride('sett', 12.5) + city, { from: 1, lufs: [-25, -17] }],
  ['mix-everything', 6, ride('sett', 12.5) + `s.setAmbience({ hum: 1, water: 1, leaves: 1 });
    for (const k of ['tram', 'car', 'car', 'car', 'boat']) s.voice(k).set({ pan: 0, gain: 1, speed: 12 });
    at(2, () => { s.gull(${here}); s.tramBell(${here}); s.crash(1); s.setBrake(1, 8); s.rails(8, 1); });`, { from: 1, lufs: [-20, -9] }],
  ['mix-everything-full-volume', 6, 's.setMaster(2, 0.001);' + ride('sett', 12.5) + `s.setAmbience({ hum: 1, water: 1, leaves: 1 });
    for (const k of ['tram', 'car', 'car', 'car', 'boat']) s.voice(k).set({ pan: 0, gain: 1, speed: 12 });
    at(2, () => { s.gull(${here}); s.tramBell(${here}); s.crash(1); });`, { from: 1, peak: [-12, -0.1] }],
  ['mute', 3, ride('asphalt', 8.5) + city + 'at(1, () => s.setMaster(0));', { silentEnd: true, events: [1] }],
  ['tyres-stop', 3, "s.setTyres('sett', 8.5); at(1.5, () => s.setTyres('sett', 0));", { events: [1.5] }],
  ['volume-jump', 3, ride('asphalt', 8.5) + 'at(1, () => s.setMaster(2)); at(2, () => s.setMaster(0.1));', { events: [1, 2] }],
];

const vite = await createServer({ server: { port: 0 }, logLevel: 'error' });
await vite.listen();
const browser = await pw.chromium.launch();
let failed = 0;
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => { console.error(String(e)); failed++; });
  await page.goto(`http://localhost:${vite.httpServer.address().port}/credits.html`); // any page that is not the game
  await page.addScriptTag({ content: `window.measure = ${measure}; window.kWeight = ${kWeight}; window.renderCase = ${renderCase};` });
  const rows = await Promise.all(CASES.map(async ([name, seconds, code, want]) => {
    const r = await page.evaluate(([...a]) => renderCase(...a), [seconds, code, want, [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)]);
    writeFileSync(`${out}/${name}.wav`, Buffer.from(r.wav, 'base64'));
    delete r.wav;
    const bad = [];
    const inside = (v, w, what) => { if (w && !(v >= w[0] && v <= w[1])) bad.push(`${what} ${v} not in ${w.join('..')}`); };
    inside(r.lufs, want.lufs, 'loudness'); inside(r.peak, want.peak, 'peak');
    if (r.peak > -0.1) bad.push(`peak ${r.peak} dBFS`);
    if (!r.finite) bad.push('NaN or infinity');
    for (const [t, x] of Object.entries(r.clicks)) if (x > 1.5) bad.push(`click at ${t} s: ${x}x the sharpest moment before it`);
    if (r.startStep > 0.01) bad.push(`click at start ${r.startStep}`);
    if (want.silentEnd && r.endPeak > -66) bad.push(`still ${r.endPeak} dBFS at the end`);
    if (r.dc > 0.002) bad.push(`DC offset ${r.dc}`);
    for (const [b, x] of Object.entries(r.seams)) if (x > 5) bad.push(`loop seam in ${b}: ${x}x a normal step`);
    if (bad.length) failed++;
    return { name, 'LUFS': r.lufs, 'peak dB': r.peak, 'crest dB': r.crest, 'centroid Hz': r.centroid, '<200 %': r.bands[0], '-1k %': r.bands[1], '-4k %': r.bands[2], '>4k %': r.bands[3], 'L-R dB': r.lr, 'end dB': r.endPeak, 'cpu ms': r.ms, 'click x': Object.values(r.clicks).join(' '), result: bad.join('; ') || 'ok' };
  }));
  console.table(Object.fromEntries(rows.map(({ name, ...r }) => [name, r])));
} catch (e) { console.error(e); failed++; }
await browser.close();
await vite.close();
console.log(failed ? `${failed} FAILED` : 'all ok', `- WAV files in ${out}/ (please listen: these checks only cover levels and defects)`);
process.exit(failed ? 1 : 0);

// ---------- Runs in the page
async function renderCase(seconds, code, want, seed) {
  const { createSynth } = await import('/src/audio/synth.js');
  const rate = 48000, ac = new OfflineAudioContext(2, seconds * rate, rate);
  let a = seed; // mulberry32: the same render every run
  const random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const t0 = performance.now(), s = createSynth(ac, random);
  s.setMaster(1, 0.001);
  const at = (t, fn) => ac.suspend(t).then(() => { fn(); ac.resume(); });
  new Function('s', 'at', code)(s, at);
  const ms = Math.round(performance.now() - t0);
  const b = await ac.startRendering();
  const r = measure([b.getChannelData(0), b.getChannelData(1)], rate, want.from ?? 0, want.to ?? seconds);
  r.ms = ms;
  // Click: the sharpest corner in the 20 ms after an event, against the sharpest one in the half second before it.
  r.clicks = {};
  for (const t of want.events ?? []) {
    const d = b.getChannelData(0), corner = (from, to) => { let m = 1e-5; for (let i = Math.floor(from * rate); i < to * rate; i++) m = Math.max(m, Math.abs(d[i] - 2 * d[i - 1] + d[i - 2])); return m; };
    r.clicks[t] = +(corner(t - 0.001, t + 0.02) / corner(t - 0.5, t - 0.001)).toFixed(2);
  }
  // Seam: the step from the last sample back to the first, against a typical step inside the loop.
  r.seams = {};
  for (const [name, v] of Object.entries(s.buffers)) {
    if (!(v instanceof AudioBuffer) || v.duration < 1) continue;
    const d = v.getChannelData(0);
    let sum = 0;
    for (let i = 1; i < d.length; i++) sum += (d[i] - d[i - 1]) ** 2;
    r.seams[name] = +(Math.abs(d[0] - d[d.length - 1]) / Math.sqrt(sum / d.length)).toFixed(2);
  }
  // 16-bit stereo WAV
  const n = b.length, dv = new DataView(new ArrayBuffer(44 + n * 4));
  const text = (o, t) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  text(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); text(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
  dv.setUint32(24, rate, true); dv.setUint32(28, rate * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); text(36, 'data'); dv.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) dv.setInt16(44 + i * 4 + c * 2, Math.max(-1, Math.min(1, b.getChannelData(c)[i])) * 32767, true);
  let str = '';
  const bytes = new Uint8Array(dv.buffer);
  for (let i = 0; i < bytes.length; i += 32768) str += String.fromCharCode(...bytes.subarray(i, i + 32768));
  r.wav = btoa(str);
  return r;
}

function kWeight(x) { // ITU-R BS.1770 pre-filter + high-pass, 48 kHz
  const biquad = (d, b0, b1, b2, a1, a2) => {
    const y = new Float64Array(d.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < d.length; i++) { const v = b0 * d[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = d[i]; y2 = y1; y1 = v; y[i] = v; }
    return y;
  };
  return biquad(biquad(x, 1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585), 1, -2, 1, -1.99004745483398, 0.99007225036621);
}

function measure(ch, rate, from, to) {
  const a = Math.floor(from * rate), z = Math.min(ch[0].length, Math.floor(to * rate));
  const dB = (v) => +(20 * Math.log10(Math.max(v, 1e-6))).toFixed(1);
  let peak = 0, sum = 0, finite = true, dc = 0, startStep = 0, endPeak = 0;
  const power = ch.map((d) => {
    let mean = 0, p = 0;
    for (let i = a; i < z; i++) { const v = Math.abs(d[i]); if (!(v < 100)) finite = false; if (v > peak) peak = v; sum += v * v; mean += d[i]; }
    dc = Math.max(dc, Math.abs(mean / (z - a)));
    for (let i = 1; i < 64; i++) startStep = Math.max(startStep, Math.abs(d[i] - d[i - 1]));
    for (let i = d.length - Math.floor(0.05 * rate); i < d.length; i++) endPeak = Math.max(endPeak, Math.abs(d[i]));
    const k = kWeight(d);
    for (let i = a; i < z; i++) p += k[i] * k[i];
    return p / (z - a);
  });
  const rms = Math.sqrt(sum / (2 * (z - a)));
  // Average spectrum of the mono mix.
  const N = 4096, bands = [0, 0, 0, 0], win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  let total = 1e-20, weighted = 0;
  for (let o = a; o + N <= z; o += N) {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) { let j = 0; for (let b = 1, k = i; b < N; b <<= 1, k >>= 1) j = (j << 1) | (k & 1); re[j] = (ch[0][o + i] + ch[1][o + i]) * win[i]; }
    for (let size = 2; size <= N; size <<= 1) {
      const h = size / 2, w = (-2 * Math.PI) / size;
      for (let k = 0; k < h; k++) {
        const c = Math.cos(w * k), s = Math.sin(w * k);
        for (let i = k; i < N; i += size) { const tr = re[i + h] * c - im[i + h] * s, ti = re[i + h] * s + im[i + h] * c; re[i + h] = re[i] - tr; im[i + h] = im[i] - ti; re[i] += tr; im[i] += ti; }
      }
    }
    for (let k = 1; k < N / 2; k++) { const f = (k * rate) / N, p = re[k] ** 2 + im[k] ** 2; total += p; weighted += p * f; bands[f < 200 ? 0 : f < 1000 ? 1 : f < 4000 ? 2 : 3] += p; }
  }
  return {
    lufs: +(-0.691 + 10 * Math.log10(power[0] + power[1] + 1e-12)).toFixed(1), peak: dB(peak), crest: +(dB(peak) - dB(rms)).toFixed(1), finite, dc: +dc.toFixed(5),
    startStep: +startStep.toFixed(4), endPeak: dB(endPeak), centroid: Math.round(weighted / total), bands: bands.map((b) => Math.round((100 * b) / total)),
    lr: +(10 * Math.log10((power[0] + 1e-12) / (power[1] + 1e-12))).toFixed(1),
  };
}
