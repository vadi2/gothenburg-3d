// The workbench for the WebGPU renderer: keeps ONE browser open with the finished city in it, so that a change to src/webgpu/ is looked at in seconds, not
// after another start of a minute and a half. All agents share it; jobs wait for each other.
//   node scripts/webgpu/workbench.mjs [--quality standard] [--x 640 --z 950 --t 12] [--port 7400]     (after `npm run build`; leave it running)
//   --renderer three: the game with three.js, to compare with; as a rule it is our own, whose card and textures a job can use (game.ctx.renderer.opened, .ours.textures)
//   node scripts/webgpu/job.mjs job.js [--root /path/to/worktree] [--out folder] [--limit seconds]
//   node scripts/webgpu/job.mjs --reload [--x .. --z .. --t .. --quality ..]     starts the game again, after the features or the build have changed
// job.js is the body of an async function (game, load, log, picture):
//   const { start } = await load('index.js');      src/webgpu/index.js of your worktree, fresh each time, with all it imports
//   await picture('street', canvas);               saves <out>/street.png
//   await __profile(true); ...; log(await __profile(false));   where the page's time goes in between: per cent, function, file:line of the 45 longest, then the 45 longest lines
//   return anything;                               printed as JSON
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gameReady, startUndrawn } from '../../tests/lib/frames.mjs';

const home = resolve(fileURLToPath(import.meta.url), '../../..');
const arg = Object.fromEntries(process.argv.slice(2).flatMap((a, i, all) => (a.startsWith('--') ? [[a.slice(2), all[i + 1]]] : [])));
const port = +(arg.port ?? 7400);
const place = { quality: arg.quality ?? 'standard', x: arg.x ?? '640', z: arg.z ?? '950', t: arg.t ?? '12', renderer: arg.renderer ?? 'webgpu' };
const roots = new Map(); // number -> worktree
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };

function file(res, path, headers = {}) {
  if (!existsSync(path) || !statSync(path).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream', 'Content-Length': statSync(path).size, ...headers });
  createReadStream(path).pipe(res);
}
const inside = (root, path) => { const full = resolve(root, `.${path}`); return full.startsWith(root + sep) ? full : ''; };

const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
let browser, page, turn = Promise.resolve(), said = [], last = '';
async function open() {
  await browser?.close();
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-vulkan-surface', '--use-vulkan=swiftshader', '--enable-unsafe-webgpu', '--enable-features=Vulkan', /* or there is no canvas for WebGPU, and asking for one ends the graphics process */ '--js-flags=--expose-gc', ...(process.env.DEBUG ? ['--enable-logging=stderr'] : [])] });
  page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('console', (m) => { if (m.type() !== 'debug') said.push(`${m.type()}: ${m.text().slice(0, 1500)}`); });
  page.on('crash', () => console.log('CRASH after', last, said.slice(-25).join('\n')));
  page.on('pageerror', (e) => said.push(`page: ${e.stack ?? e}`));
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__profile', async (on) => {
    if (on) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); return ''; }
    return longest((await cdp.send('Profiler.stop')).profile);
  });
  await startUndrawn(page);
  const t0 = Date.now();
  await page.goto(`http://localhost:${port}/?ride&${new URLSearchParams(place)}`, { waitUntil: 'commit' });
  await gameReady(page);
  // The game stands still from here on: a job moves it with game.ctx._update(dt).
  await page.evaluate(() => { window.__game.ctx.renderer.setAnimationLoop(null); });
  console.log(`city ready after ${Math.round((Date.now() - t0) / 1000)} s`, JSON.stringify(place));
}

function longest({ nodes }) {
  const by = new Map(), lines = new Map(); let all = 0;
  const add = (map, key, n) => map.set(key, (map.get(key) ?? 0) + n);
  for (const { callFrame: { functionName, url, lineNumber }, hitCount = 0, positionTicks = [] } of nodes) {
    if (functionName === '(idle)') continue;
    const file = url.replace(/^.*\//, ''); all += hitCount;
    add(by, `${functionName || '?'} ${file}:${lineNumber + 1}`, hitCount);
    for (const { line, ticks } of positionTicks) add(lines, `${file}:${line}`, ticks);
  }
  const top = (map) => [...map].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([key, n]) => `${(100 * n / all).toFixed(1)} ${key}`).join('\n');
  return `${top(by)}\n-- lines\n${top(lines)}`;
}

let jobs = 0;
async function run({ code, root = home, limit = 120 }) {
  const id = ++jobs;
  roots.set(String(id), resolve(root));
  said = [];
  const pictures = {}, t0 = Date.now();
  const work = page.evaluate(async ({ code, id }) => {
    const pictures = {}, logs = [];
    const load = (path) => import(`/v/${id}/src/webgpu/${path}`);
    const log = (...a) => logs.push(a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '));
    const picture = async (name, canvas) => { pictures[name] = typeof canvas === 'string' ? canvas : canvas.toDataURL('image/png'); };
    try {
      const Job = Object.getPrototypeOf(async () => {}).constructor;
      const value = await new Job('game', 'load', 'log', 'picture', code)(window.__game, load, log, picture);
      return { value, logs, pictures };
    } catch (e) { return { error: e.stack ?? String(e), logs, pictures }; }
    finally { const { scene, camera, renderer } = window.__game.ctx; scene.onAfterRender(renderer, scene, camera); } // core/skip-hidden.js gives the scene its hidden parts back
  }, { code, id });
  let timer;
  const late = new Promise((ok) => { timer = setTimeout(() => ok({ late: true, error: `not done after ${limit} s: the game is started again` }), limit * 1000); });
  const answer = await Promise.race([work.catch((e) => ({ error: String(e), late: true })), late]);
  clearTimeout(timer);
  Object.assign(pictures, answer.pictures);
  if (answer.late) turn = turn.then(open);
  return { ...answer, pictures, said, seconds: (Date.now() - t0) / 1000 };
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://x'), raw = new URL(req.url, 'http://x').searchParams.has('raw');
  if (req.method === 'POST') {
    const parts = []; for await (const p of req) parts.push(p);
    const ask = JSON.parse(Buffer.concat(parts));
    const mine = turn.then(async () => {
      if (!ask.reload) return run(ask);
      Object.assign(place, ask.place); await open(); return { value: 'ready' };
    });
    turn = mine.catch(() => {});
    const answer = await mine.catch((e) => ({ error: String(e) }));
    res.end(JSON.stringify(answer));
    return;
  }
  if (pathname.startsWith('/say/')) { last = decodeURIComponent(pathname.slice(5)); res.end(); return; } // for a job that hunts a crash: the last word before it, by a synchronous request
  const own = pathname.match(/^\/v\/(\d+)(\/.*)$/);
  if (own) {
    const path = inside(roots.get(own[1]) ?? home, decodeURIComponent(own[2]));
    if (raw && existsSync(path)) { res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(`export default ${JSON.stringify(readFileSync(path, 'utf8'))};`); return; } // as Vite does with ?raw
    // What the features share with us may import three.js: it gets the game's own copy.
    const code = /\.m?js$/.test(path) && existsSync(path) ? readFileSync(path, 'utf8') : '';
    if (/ from 'three';/.test(code)) { res.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' }); res.end(code.replace(/^import \* as (\w+) from 'three';/gm, 'const $1 = window.__game.ctx.THREE;')); return; }
    file(res, path, { 'Cache-Control': 'no-store' });
    return;
  }
  const built = inside(join(home, 'dist'), pathname === '/' ? '/index.html' : decodeURIComponent(pathname));
  // The game that three.js draws here throws away corners once they are on its card (far-models.js: release); a job wants to read them.
  if (/^\/assets\/index-.*\.js$/.test(pathname) && existsSync(built)) { res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(readFileSync(built, 'utf8').replaceAll('{this.array=null}', '{}')); return; }
  file(res, built);
}).listen(port, '127.0.0.1');
turn = open();
await turn;
process.on('SIGTERM', async () => { await browser?.close(); process.exit(); });
