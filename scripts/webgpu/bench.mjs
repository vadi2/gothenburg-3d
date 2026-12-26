// The speed test of the WebGPU renderer (src/webgpu/bench.js) in a hidden Chrome, on a computer with a real graphics card. Needs `npm run build` before it, and nothing but node 22 and Chrome.
//   node scripts/webgpu/bench.mjs [--chrome /usr/bin/google-chrome] [--size 1920x1080] [--out test-results/bench] ["quality=cinematic" "share=1" ...]
// On a laptop with two graphics cards under Linux (tried with an Nvidia one, 26 December) Chrome takes the right one with
//   VK_DRIVER_FILES=/usr/share/vulkan/icd.d/nvidia_icd.json __EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/10_nvidia.json
//   and --flags "--use-angle=gl-egl --disable-vulkan-surface --disable-gpu-compositing"; the picture at the end then lacks the canvas.
// One ride for each text at the end, which is added to the address; without any: Standard as it is. For each ride <out>/<n>.json (the figures) and <n>.png (what stood on the screen at the end).
// The browser has a profile of its own, which is deleted afterwards, and pictures are not held back to the screen's rate.
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), arg = {}, rides = [];
while (args.length) { const a = args.shift(); if (a.startsWith('--')) arg[a.slice(2)] = args.shift(); else rides.push(a); }
if (!rides.length) rides.push('');
const dist = resolve(fileURLToPath(import.meta.url), '../../../dist'), out = resolve(arg.out ?? 'test-results/bench'), size = (arg.size ?? '1920x1080').split('x');
const LIMIT = 8 * 60000, wait = (ms) => new Promise((next) => { setTimeout(next, ms); });
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
if (!existsSync(join(dist, 'index.html'))) throw new Error('no dist/: run `npm run build` first');
mkdirSync(out, { recursive: true });

const server = createServer((req, res) => {
  const path = resolve(dist, `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`), file = path === dist ? join(dist, 'index.html') : path;
  if (!file.startsWith(dist + sep) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Content-Length': statSync(file).size });
  createReadStream(file).pipe(res);
});
await new Promise((done) => { server.listen(0, '127.0.0.1', done); });

async function ride(n, more) {
  const profile = mkdtempSync(join(out, 'profile-'));
  const chrome = spawn(arg.chrome ?? '/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `--window-size=${size}`, '--no-first-run', '--no-default-browser-check',
    '--mute-audio', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--force_high_performance_gpu', '--enable-dawn-features=allow_unsafe_apis,disable_timestamp_query_conversion', '--disable-gpu-vsync', '--disable-frame-rate-limit', '--enable-precise-memory-info',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', ...(arg.flags?.split(' ') ?? []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], detached: true });
  // Interrupted, it still takes its Chrome and the profile along: nothing else would stop them.
  const stop = () => { try { process.kill(-chrome.pid); } catch { /* ended by itself */ } }; // the group: Chrome and what it started, nothing else
  const clear = () => rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  const cut = () => { stop(); setTimeout(() => { clear(); process.exit(130); }, 1000); }, CUTS = ['SIGINT', 'SIGTERM', 'SIGHUP'];
  for (const s of CUTS) process.on(s, cut);
  let socket, late;
  const tooLate = new Promise((_, failed) => { late = setTimeout(() => failed(new Error(`no answer within ${LIMIT / 60000 + 1} minutes`)), LIMIT + 60000); });
  try {
    await Promise.race([tooLate, run()]);
  } finally {
    clearTimeout(late); socket?.close(); stop();
    await wait(1500); clear();
    for (const s of CUTS) process.off(s, cut);
  }
  async function run() {
    const browser = await new Promise((found, failed) => {
      let text = ''; chrome.on('error', failed); chrome.on('exit', (code) => failed(new Error(`Chrome ended (${code}): ${text.slice(-800)}`)));
      chrome.stderr.on('data', (d) => { text += d; const m = text.match(/DevTools listening on ws:\/\/([^/]+)/); if (m) found(m[1]); });
    });
    const page = (await (await fetch(`http://${browser}/json/list`)).json()).find((p) => p.type === 'page');
    socket = new WebSocket(page.webSocketDebuggerUrl); await new Promise((open, failed) => { socket.onopen = open; socket.onerror = () => failed(new Error('no connection to Chrome')); });
    let id = 0; const asked = new Map(), said = [];
    socket.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (m.id) { asked.get(m.id)?.(m.result ?? { error: m.error }); asked.delete(m.id); }
      if (m.method === 'Runtime.exceptionThrown') said.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) said.push(m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 500));
    };
    let gone = false; // Chrome has ended or crashed: every question gets an answer all the same
    socket.onclose = () => { gone = true; for (const done of asked.values()) done({}); };
    const ask = (method, params = {}) => new Promise((done) => { if (gone) { done({}); return; } asked.set(++id, done); socket.send(JSON.stringify({ id, method, params })); });
    const value = async (expression) => (await ask('Runtime.evaluate', { expression, returnByValue: true })).result?.value;
    await ask('Runtime.enable'); await ask('Page.enable');
    await ask('Emulation.setDeviceMetricsOverride', { width: +size[0], height: +size[1], deviceScaleFactor: 1, mobile: false });
    const begun = Date.now(); let ready = 0, report = null;
    await ask('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/?renderer=webgpu&bench${more && `&${more}`}` });
    while (!report && Date.now() - begun < LIMIT && !gone) {
      await wait(1000);
      if (!ready && await value('!!window.__game?.ready')) ready = Date.now() - begun;
      report = await value('window.__game?.bench');
    }
    const shot = (await ask('Page.captureScreenshot', { format: 'png' })).data;
    if (shot) writeFileSync(join(out, `${n}.png`), Buffer.from(shot, 'base64'));
    const result = { ride: more || 'as it is', 'seconds until the city was ready': Math.round(ready / 1000), ...(report ?? { failed: 'no figures', page: await value('JSON.stringify({ mode: window.__game?.ctx?.mode, errors: window.__game?.errors, gpu: !!navigator.gpu })') }), said: [...new Set(said)].slice(0, 20) };
    writeFileSync(join(out, `${n}.json`), JSON.stringify(result, null, 1)); console.log(JSON.stringify(result));
    if (!report) process.exitCode = 1;
  }
}

try { for (const [i, more] of rides.entries()) await ride(i + 1, more).catch((err) => { process.exitCode = 1; console.error(`ride ${i + 1} (${more || 'as it is'}):`, err.message); }); } finally { server.close(); server.closeAllConnections(); }
