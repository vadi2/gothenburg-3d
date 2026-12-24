// Runs every test in this folder, three at a time, and fails if one fails. New tests/*.mjs files are picked up by
// themselves: exit 0 is a pass, results go to the folder given as the first argument. Build first (npm run build).
// Usage: node tests/run-all.mjs [outDir] [--jobs=3] [--only=smoke,city]
import { spawn } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

// Tools, not tests: they take arguments or run for minutes.
const NOT_TESTS = ['run-all', 'load-compare', 'robot-rider'];
const LIMIT = 10 * 60_000; // per test, for one that hangs; the longest take 3 minutes on a fast machine of GitHub's and 6 on a slow one
// Long tests that take --part=1/n: the parts run as tests of their own, and the test passes if every part does.
const PARTS = { 'bike-share-docks': 3, 'closed-streets': 2, 'ride-feel': 2 };

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const out = resolve(args.find((a) => !a.startsWith('--')) || 'test-results');
const jobs = Number(option('jobs')) || 3; // more would slow down software rendering until tests time out
const only = option('only')?.split(',');
const tests = readdirSync('tests').filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4))
  .filter((t) => (only ? only.includes(t) : !NOT_TESTS.includes(t)));
if (!tests.length || only?.some((t) => !tests.includes(t))) { console.error('No such test:', only ?? 'none found'); process.exit(1); }

// Every test gets a port of its own. Random ones clash now and then, and the test then fails at once.
let port = 7000; // up to 8000 there are no ports Chromium refuses
const free = (p) => new Promise((r) => {
  const s = createServer().once('error', () => r(false)).listen(p, 'localhost', () => s.close(() => r(true)));
});
async function nextPort() {
  for (;;) { const p = port++; if (await free(p)) return p; }
}

async function run({ test, part, parts }) {
  const name = parts > 1 ? `${test}-${part}` : test;
  // Vite allows one preview server per project folder, so each test gets its own.
  const dir = mkdtempSync(join(tmpdir(), `test-${name}-`));
  for (const f of ['dist', 'src', 'tests', 'public', 'package.json', 'vite.config.js']) cpSync(f, join(dir, f), { recursive: true });
  symlinkSync(resolve('node_modules'), join(dir, 'node_modules'));
  mkdirSync(join(out, name), { recursive: true });
  const t0 = Date.now();
  let log = '';
  const child = spawn(process.execPath, [`tests/${test}.mjs`, join(out, name), ...(parts > 1 ? [`--part=${part}/${parts}`] : [])], { cwd: dir, env: { ...process.env, TEST_PORT: await nextPort() }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  for (const s of [child.stdout, child.stderr]) s.on('data', (d) => { log += d; });
  const timer = setTimeout(() => { log += `\nStopped after ${LIMIT / 60_000} minutes.\n`; process.kill(-child.pid, 'SIGKILL'); }, LIMIT);
  const code = await new Promise((r) => child.on('close', r));
  clearTimeout(timer);
  try { process.kill(-child.pid, 'SIGKILL'); } catch { /* nothing left: a test that crashed leaves its server behind */ }
  rmSync(dir, { recursive: true, force: true });
  const result = { test, name, ok: code === 0, seconds: Math.round((Date.now() - t0) / 1000) };
  console.log(`\n===== ${name}: ${result.ok ? 'passed' : 'FAILED'} in ${result.seconds} s\n${log.trimEnd()}`);
  if (!result.ok && process.env.GITHUB_ACTIONS) console.log(`::error title=Test ${name} failed::See the end of its section in this log.`);
  return result;
}

const queue = tests.flatMap((test) => Array.from({ length: PARTS[test] ?? 1 }, (_, i) => ({ test, part: i + 1, parts: PARTS[test] ?? 1 }))), results = [];
await Promise.all(Array.from({ length: jobs }, async () => { while (queue.length) results.push(await run(queue.shift())); }));
results.sort((a, b) => a.ok - b.ok || b.seconds - a.seconds);
console.log(`\n${results.map((r) => `${r.ok ? 'ok  ' : 'FAIL'} ${r.name} (${r.seconds} s)`).join('\n')}`);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Tests\n\n| Test | Result | Seconds |\n|---|---|--:|\n${results.map((r) => `| ${r.name} | ${r.ok ? 'passed' : '**failed**'} | ${r.seconds} |`).join('\n')}\n\n`);
}
// Read by the workflow's report jobs.
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `passed=${tests.filter((t) => results.every((r) => r.test !== t || r.ok)).join(' ')}\n`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
