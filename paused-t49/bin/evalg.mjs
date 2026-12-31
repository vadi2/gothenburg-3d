// evalg.mjs x z "js expression using g, ctx"  (ROOT=dist dir's folder)
import { createRequire } from 'node:module';
import { spawn, execSync } from 'node:child_process';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const { paceFrames, startUndrawn } = await import('/home/user/gothenburg-3d/tests/lib/frames.mjs');
const [,, x, z, js] = process.argv, port = 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort', '--bypass-lock'], { stdio: 'pipe', cwd: process.env.ROOT });
await new Promise((r) => server.stdout.on('data', (d) => String(d).includes(String(port)) && r()));
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); page.on('console', (m) => /DBG/.test(m.text()) && console.log(m.text()));
await paceFrames(page); await startUndrawn(page);
await page.goto(`http://localhost:${port}/?ride&x=${x}&z=${z}&t=14`);
await page.waitForFunction(() => window.__game?.ready, null, { timeout: 400000 });
console.log(JSON.stringify(await page.evaluate((js) => { const g = window.__game, ctx = g.ctx; return eval(js); }, js)));
await browser.close(); server.kill(); process.exit(0);
