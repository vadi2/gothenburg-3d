// For loading.mjs and loading-faults.mjs: opens the game, undrawn, and keeps what it asked for and said.
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { paceFrames, startUndrawn } from './frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
export const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
export const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

export async function open(query, before) {
  const page = await (await browser.newContext({ viewport: { width: 480, height: 270 } })).newPage(), errors = [], requests = [], said = [], complaints = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { said.push(m.text()); if (m.type() === 'error') complaints.push(m.text()); });
  page.on('request', (r) => { if (r.url().startsWith('http')) requests.push(new URL(r.url()).pathname); });
  await paceFrames(page);
  await startUndrawn(page);
  await before?.(page);
  await page.goto(`http://localhost:${PORT}/${query}`, { timeout: 900_000 }); // the whole page: some look at the loading screen at once
  return { page, errors, requests, said, complaints };
}
export const shown = (page) => page.evaluate(() => getComputedStyle(document.getElementById('loading')).opacity !== '0' && !document.getElementById('loading').classList.contains('done'));

export async function finish() {
  await browser.close();
  server.kill();
  process.exit(failed ? 1 : 0);
}
