// Load time and drawing cost of two builds: until the loading screen goes, which is when all of the city is there. Each round loads both at the same moment and compares that pair:
// the speed of a shared machine drifts by 20% within a minute, but then it drifts for both. The same build against
// itself gave -4% to +1% this way, and -15% to +14% when loading in turns. Reports only, it never fails on a slow result.
// Usage: node tests/load-compare.mjs <base dist> <new dist> [rounds=4]
// Four rounds, since each now lasts until all of the city is there: seven would take longer than the job may.
// It stops earlier, after three rounds or more, once the rounds that are left could no longer lead to the warning.
// In GitHub Actions the table goes to the run's summary page, with a warning when loading got over 10% slower.
import { execSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const [baseDir, newDir, n = '4'] = process.argv.slice(2);
if (!newDir) { console.error('Usage: node tests/load-compare.mjs <base dist> <new dist> [rounds]'); process.exit(1); }
const SPOTS = [['Gustaf Adolfs torg', 0, 0], ['Järntorget', -820, 760], ['Korsvägen', 1330, 1230]];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

// One plain server per build, without compression or caching.
async function serve(dir) {
  const sent = { bytes: 0 };
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    try {
      const body = await readFile(join(dir, path.endsWith('/') ? `${path}index.html` : path));
      sent.bytes += body.length;
      res.writeHead(200, { 'content-type': TYPES[extname(path) || '.html'] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { sent, url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

const servers = [await serve(baseDir), await serve(newDir)];
const browsers = await Promise.all([0, 1].map(() => pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })));

async function load(k, spots) {
  const { url, sent } = servers[k];
  sent.bytes = 0;
  const context = await browsers[k].newContext({ viewport: { width: 640, height: 360 } });
  const page = await context.newPage();
  // No frames, and nothing drawn behind the loading screen: only loading is timed, and drawing is asked for explicitly below.
  await page.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    const gl = WebGL2RenderingContext.prototype;
    for (const f of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const draw = gl[f];
      gl[f] = function (...a) { if (window.__game?.ready) draw.apply(this, a); };
    }
  });
  await page.goto(`${url}/?ride&x=0&z=0`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 240_000, polling: 100 });
  const { timings, draws } = await page.evaluate((list) => {
    const { ctx, land } = window.__game;
    return { timings: { ...ctx.timings }, draws: list.map(([, x, z]) => {
      land(x, z);
      for (let i = 0; i < 20; i++) ctx._update(0.05);
      ctx.renderer.render(ctx.scene, ctx.camera);
      const { calls, triangles } = ctx.renderer.info.render;
      return { calls, triangles };
    }) };
  }, spots);
  await context.close();
  // A build from before the loading screen waited for everything: only the first part of loading can be compared.
  timings.compared = timings.built ?? timings.ready;
  return { timings, draws, bytes: sent.bytes };
}

const median = (list) => { const s = [...list].sort((a, b) => a - b); return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2; };
// One slow pair is noise: nearly all of them have to agree.
const slower = (list) => median(list) > 1.1 && list.filter((q) => q > 1).length >= list.length * 0.8;
const rounds = Number(n), runs = [[], []], draws = [], ratios = [];
let measured = 'ready';
for (let i = 0; i < rounds; i++) {
  if (i >= 3 && !slower([...ratios, ...Array(rounds - i).fill(Infinity)])) break; // not even if all the others were slow
  const order = i % 2 ? [1, 0] : [0, 1]; // neither build always starts first
  const pair = await Promise.all(order.map((k) => load(k, [])));
  order.forEach((k, j) => runs[k].push(pair[j]));
  measured = pair.every((r) => r.timings.built) ? 'ready' : 'compared';
  ratios.push(runs[1][i].timings[measured] / runs[0][i].timings[measured]);
}
// Drawing comes last: its leftover GPU work would delay the start of the next load by seconds.
for (const k of [0, 1]) draws.push((await load(k, SPOTS)).draws);
await Promise.all(browsers.map((b) => b.close()));
servers.forEach((s) => s.close());

const timing = (k, name) => median(runs[k].map((r) => r.timings[name] ?? 0));
const diff = (name) => median(runs[0].map((r, i) => (runs[1][i].timings[name] ?? 0) - (r.timings[name] ?? 0)));
const ratio = median(ratios), percent = (q) => `${q >= 1 ? '+' : ''}${((q - 1) * 100).toFixed(0)}%`;
const change = (a, b) => (a ? percent(b / a) : 'new');
const rows = [];
const row = (name, a, b, unit = '', f = (v) => Math.round(v).toLocaleString('en')) => rows.push(`| ${name} | ${f(a)}${unit} | ${f(b)}${unit} | ${change(a, b)} |`);
rows.push(`| **${measured === 'ready' ? 'Ready to ride' : 'Features built'}** | ${Math.round(timing(0, measured))} ms | ${Math.round(timing(1, measured))} ms | **${percent(ratio)}** |`);
row('Downloaded, uncompressed', median(runs[0].map((r) => r.bytes)) / 1e6, median(runs[1].map((r) => r.bytes)) / 1e6, ' MB', (v) => v.toFixed(1));
SPOTS.forEach(([name], i) => {
  row(`Draw calls, ${name}`, draws[0][i].calls, draws[1][i].calls);
  row(`Triangles, ${name}`, draws[0][i].triangles, draws[1][i].triangles);
});
const names = new Set(runs.flat().flatMap((r) => Object.keys(r.timings)).filter((t) => t.startsWith('feature:') || t === 'perf'));
const steps = [...names].map((t) => [t, diff(t)]).filter(([, d]) => Math.abs(d) >= 40).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]));
// Second number: base plus the typical difference within a pair, which is steadier than the plain median.
for (const [t, d] of steps) rows.push(`| ${t} | ${Math.round(timing(0, t))} ms | ${Math.round(timing(0, t) + d)} ms | ${d > 0 ? '+' : ''}${Math.round(d)} ms |`);

const text = ['## Load time against the base', '', '| | Base | This change | |', '|---|--:|--:|--:|', ...rows, '',
  `Medians of ${ratios.length} pairs, both builds loading at the same moment, with software rendering. Ready time per pair: ${ratios.map(percent).join(', ')}.`,
  'Differences under 5% are noise. Features are listed when they changed by 40 ms or more.', ''].join('\n');
console.log(text);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
if (slower(ratios)) {
  const why = `Loading until ready to ride: ${percent(ratio)} against the base. Make it cheaper, or say why in the PR that caused it.`;
  console.log(process.env.GITHUB_ACTIONS ? `::warning title=Slower to load::${why}` : why);
}
