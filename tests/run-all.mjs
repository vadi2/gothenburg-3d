// Runs every test in this folder, three at a time, and fails if one fails. New tests/*.mjs files are picked up by
// themselves: exit 0 is a pass, results go to the folder given as the first argument. One that takes long, or more than 1 GB, says so at its top (GUESS below).
// Usage: node tests/run-all.mjs [outDir] [--jobs=3] [--only=smoke,city] [--machine=1] [--all] [--slow] [--changed]
// Without --only and --machine: every test on the last commit, which it builds in a folder of its own, so you can go on working. Large tests one
// after another, for two at once are too much for 16 GB. Ends with one line that says what was tested and how it went.
// Did all tests pass here on an earlier commit, and has only main been merged in since? Then a short run is enough (lib/short-run.mjs says when,
// and which tests): on main all of them run again. --all runs them all the same.
// Does the branch only change houses, yards and data of the city? Then the tests of the controls, the sound, the page and mostly the loading screen are left out (lib/house-run.mjs). Again: on main all run, and --all runs them here.
// --machine=1, 2 and 3 together run every test once: CI does all three at the same time, on three machines. With --machine, --only or --slow, build first (npm run build).
// A few tests failed? Each runs once more, alone, when the others are done (lib/second-chance.mjs says which). If it passes, that counts, and it is named at the end as unstable. (Not with --slow, nor by hand with --only or --machine.)
// --slow: the tests that open the game themselves, with a browser as slow as GitHub's worst (lib/slow-machine.mjs). slow-tests.yml does this every night, so no pull request waits for it.
// --changed: the tests that the last commit adds or changes against its first parent, if they take less than FEW seconds together. For a pull request on GitHub (ci.yml, a trial: issue 2014).
import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { keepBaked } from '../scripts/keep-baked.mjs';
import { freeMemory } from './lib/memory.mjs';
import { houseRun } from './lib/house-run.mjs';
import { NEAR } from './lib/near.mjs';
import { secondChance, why } from './lib/second-chance.mjs';
import { gitIn, next, shortRun } from './lib/short-run.mjs';

// Tools, not tests: they take arguments or run for minutes.
const NOT_TESTS = ['run-all', 'load-compare', 'robot-rider'];
const LIMIT = 20 * 60_000; // per test, for one that hangs, not for a slow one: the longest take 4 minutes here, and up to 3.5 times as long on a bad day of GitHub's
// Each test says in the comment at its top what it needs: `// run-all: 45 s, 3 GB`, both or one. So two branches with a new test do not meet here.
// Seconds (each part) on a middling machine of GitHub's, to start with the longest. A guess is good enough. Without: GUESS, for were a new, long one to
// start last, the machine would wait for it alone. GB: the most memory it takes at any moment, measured in a full run: a test starts only if there is
// room for it beside what runs. The whole city takes most while it loads. Tests on a shared city take next to nothing themselves. Without: LITTLE.
const FEW = 300, NEW = 60, CITY = 130, STOP = 420; // --changed: s; STOP: then it ends, whatever still runs; NEW: a test that does not say how long it takes; CITY: until a shared city is there
const GUESS = 80, LITTLE = 1, WITHOUT_BROWSER = 0.2;
// Measured 26 December, one at a time, less what the machine takes by itself: 7.4 while a city loads, up to 8.1 with tests that draw on it, 6.2 to 7.2 after those. With 0.5 for the houses that are still to come.
const LOADING = 7.9, DRAWING = 8.6, LOADED = 6.7; // a shared city, with a test on it that says no number of its own; DRAWING: for the tests that draw on it, see lib/city-page.mjs
// Tests that load the city or draw many large pictures, on all processors at once: only one of these at a time, and none starts while a shared city loads. Beside both parts of houses-drawn, cinematic was
// not even loaded after 400 s on GitHub (25 December), and alone with smoke it had passed in 140. Beside houses-drawn
// and blue-hour the shared city was not there after 540 s, and alone in 276 (27 December).
const PAINTERS = ['cinematic', 'houses-drawn', 'loading', 'loading-faults', 'smoke'];
// Long tests that take --part=1/n: the parts run as tests of their own, and the test passes if every part does.
const PARTS = { 'bike-share-docks': 3, 'closed-streets': 2, 'ride-feel': 2, 'houses-drawn': 2 };

// Tests and shared cities that are running, and the folders they use. They are process groups of their own, so they would go on if this program were stopped.
const running = new Set(), folders = new Set();
const remove = (dir) => { folders.delete(dir); try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { console.error(`Could not remove ${dir}: ${e.message}`); } };
const kill = (child) => { running.delete(child); try { process.kill(-child.pid, 'SIGKILL'); } catch { /* nothing left: a test that crashed leaves its server behind */ } };
process.on('exit', () => { running.forEach(kill); folders.forEach(remove); });
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(1));

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const out = resolve(args.find((a) => !a.startsWith('--')) || 'test-results');
const jobs = Number(option('jobs') ?? 3); // more would slow down software rendering until tests time out
if (!Number.isInteger(jobs) || jobs < 1) { console.error('--jobs is a whole number from 1'); process.exit(1); }
const only = option('only')?.split(','), machine = option('machine'), slow = args.includes('--slow'), changed = args.includes('--changed');
if (machine && !['1', '2', '3'].includes(machine)) { console.error('--machine is 1, 2 or 3'); process.exit(1); }
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const full = !machine && !only && !slow && !changed, repo = gitIn(process.cwd());
let commit, main, passes = [], passesFile; // the full passes on this machine
if (full) {
  if (git('status', '--porcelain')) { console.error('Commit first: a full run tests the last commit. For what is not committed yet: npm run build, then --only=...'); process.exit(1); }
  // Two at once run out of memory. The port is free again when this one ends, however it ends.
  await new Promise((r) => createServer().once('error', () => { console.error('Another full run is busy on this machine (port 6999 is taken).'); process.exit(1); }).listen(6999, 'localhost', r).unref());
  commit = git('rev-parse', 'HEAD'); // in full: ci.yml compares it with the head of the pull request
  try { main = git('rev-parse', '--short=12', git('merge-base', 'HEAD', 'origin/main')); } catch { main = 'unknown'; }
  // CI installs what the lock file says, so a pass with other packages would say nothing about this commit.
  const packages = (file) => JSON.parse(readFileSync(file, 'utf8')).packages, wanted = packages('package-lock.json'), installed = packages('node_modules/.package-lock.json');
  const other = Object.keys(wanted).filter((k) => k && (installed[k] ? installed[k].version !== wanted[k].version : !wanted[k].optional));
  if (other.length) { console.error(`Run npm ci first: ${other.join(', ')} not as in package-lock.json`); process.exit(1); }
  passesFile = join(resolve(git('rev-parse', '--git-common-dir')), 'tests-passed.json');
  try { passes = JSON.parse(readFileSync(passesFile, 'utf8')); } catch { /* none yet */ }
  const root = process.cwd(), dir = mkdtempSync(join(tmpdir(), 'test-commit-'));
  process.on('exit', () => { remove(dir); try { execFileSync('git', ['worktree', 'prune'], { cwd: root }); } catch { /* git has said why */ } });
  git('worktree', 'add', '--detach', dir, commit);
  symlinkSync(resolve('node_modules'), join(dir, 'node_modules'));
  process.chdir(dir);
  execFileSync('npm', ['run', 'build'], { stdio: 'inherit' });
}
// Tests that use lib/city-page.mjs: one after another on the same loaded page. One page on a machine of 16 GB, two where both
// fit: a page takes 6 to 8 GB. Read after the change of folder above, so that a full run looks at the tests of the commit.
const SHARE = readdirSync('tests').filter((f) => f.endsWith('.mjs') && readFileSync(join('tests', f), 'utf8').includes("from './lib/city-page.mjs'")).map((f) => f.slice(0, -4));
const says = (words) => (t) => words.test(readFileSync(join('tests', `${t}.mjs`), 'utf8'));
const DRAW = SHARE.filter(says(/cityPage\(\{[^}]*draws: true/)); // pictures of the shared city
const needs = new Map(readdirSync('tests').filter((f) => f.endsWith('.mjs') && f !== 'run-all.mjs').map((f) => {
  const line = /^\s*\/\/\s*run-all\b.*$/im.exec(readFileSync(join('tests', f), 'utf8'))?.[0].trim();
  const [ok, s, gb] = /^\/\/ run-all: (?!,)(?:(\d+(?:\.\d+)?) s)?(?:(?:, |(?<=: ))(\d+(?:\.\d+)?) GB)?$/.exec(line ?? '') ?? [];
  if (line && !(ok && (s || gb))) { console.error(`tests/${f}: "${line}" is not like "// run-all: 45 s, 3 GB"`); process.exit(1); }
  return [f.slice(0, -4), { s: Number(s ?? (changed ? NEW : GUESS)), gb: gb && Number(gb) }];
}));
const seconds = (t) => needs.get(t).s;
const memory = (t) => needs.get(t).gb ?? (says(/playwright|-page\.mjs/)(t) ? LITTLE : WITHOUT_BROWSER);
// So that the three machines of CI take about as long. What counts are the tests of 6 GB and more, for they run one after another: those on a shared city are on the first
// two, each with a city of its own, and the third has those that load one themselves: loading and cinematic. The others fill the first two up, and what is not named here is on the third.
const SECOND = ['bike-share-docks', 'city-sense', 'cyclists', 'queues', 'live-card', 'ride-feel', 'lamp-programs', 'wet-streets'];
const machineOf = (t) => (SECOND.includes(t) ? '2' : SHARE.includes(t) || ['map', 'houses-drawn'].includes(t) ? '1' : '3');
let tests = readdirSync('tests').filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4))
  .filter((t) => (only ? only.includes(t) : !NOT_TESTS.includes(t)) && (!machine || machineOf(t) === machine) && (!slow || only || (!SHARE.includes(t) && says(/\.launch\(|(quality|loading)-page\.mjs/)(t))));
if (changed) {
  const { ok, lines } = repo('diff', '--name-only', '--no-renames', '--diff-filter=AM', 'HEAD^1', 'HEAD', '--', 'tests/');
  if (!ok) { console.error('--changed needs the commit before the last one, too: a checkout with fetch-depth 2'); process.exit(1); }
  tests = tests.filter((t) => lines.includes(`tests/${t}.mjs`) && !['smoke', 'types'].includes(t)); // those two run for every pull request
  const long = tests.reduce((sum, t) => sum + seconds(t) * (PARTS[t] ?? 1), tests.some((t) => SHARE.includes(t)) ? CITY : 0);
  if (!tests.length || long >= FEW) {
    console.log(tests.length ? `Changed tests, not run here: ${tests.join(', ')} take about ${long} s, and only less than ${FEW} s is run before the merge.` : 'No test was changed, so none runs here.');
    process.exit(0);
  }
  console.log(`Changed tests: ${tests.join(', ')}, about ${long} s.`);
}
if (slow && tests.some((t) => SHARE.includes(t))) { console.error('--slow is not for tests on the shared city: they step the game themselves, however long a picture takes'); process.exit(1); }
if (!tests.length || only?.some((t) => !tests.includes(t))) { console.error('No such test:', only ?? 'none found'); process.exit(1); }
const fewer = full && !args.includes('--all'), houses = fewer ? houseRun(repo, commit, 'origin/main', tests) : {};
if (houses.tests) {
  console.log(`\nOnly houses, yards and their data are changed: ${houses.tests.length} of ${tests.length} tests, without ${houses.left.join(', ')}. --all runs those too.`);
  tests = houses.tests;
} else if (houses.why) console.log(`\nNo test is left out: ${houses.why}.`);
const count = tests.length, short = fewer ? shortRun(repo, passes, commit, 'origin/main', tests) : {};
if (short.tests) {
  tests = short.tests;
  console.log(`\nA short run, ${tests.length} of ${count} tests: they passed on ${short.commit}, and since then only main was merged in.`);
} else if (short.why) console.log(`\nNo short run: ${short.why}.`);
if (!only && tests.includes('loading')) tests = tests.filter((t) => t !== 'smoke'); // loading.mjs rides like smoke.mjs once the city is there: one city less to load, 3 minutes

// Every test gets a port of its own. Random ones clash now and then, and the test then fails at once.
let port = 7000; // up to 8000 there are no ports Chromium refuses
const free = (p) => new Promise((r) => {
  const s = createServer().once('error', () => r(false)).listen(p, 'localhost', () => s.close(() => r(true)));
});
async function nextPort() {
  for (;;) { const p = port++; if (await free(p)) return p; }
}

/** A folder of its own for a test: Vite allows one preview server per project folder. */
function copy(name) {
  const dir = mkdtempSync(join(tmpdir(), `test-${name}-`));
  folders.add(dir);
  for (const f of ['dist', 'src', 'tests', 'public', 'scripts', 'package.json', 'tsconfig.json', 'vite.config.js']) cpSync(f, join(dir, f), { recursive: true });
  symlinkSync(resolve('node_modules'), join(dir, 'node_modules'));
  return dir;
}
/** How many programs Linux has killed since the machine started because the memory was full. 0 where that is not known. */
const memoryKills = () => { try { return Number(/^oom_kill (\d+)/m.exec(readFileSync('/proc/vmstat', 'utf8'))?.[1] ?? 0); } catch { return 0; } };

// Where hedges, beds and graves stand takes the browser half a minute to work out, and visitors get it from a file (src/core/baked.js). In a full run the first shared city works it out, and hands it on
// to the tests that load the city after it: so both ways are tested. Cinematic has files of its own, and works them out itself.
let handedOn = false;
/** Loads the city for the tests that share it. Without one (it failed) each of them loads its own, and says what is wrong. */
async function openCity() {
  const t0 = Date.now(), kills = memoryKills(), dir = copy('city-page'), kept = full && !handedOn ? join(dir, 'baked.json') : '';
  const child = spawn(process.execPath, ['tests/lib/city-page.mjs', String(await nextPort())], { cwd: dir, env: { ...process.env, KEEP_BAKED: kept, TEST_PORT: await nextPort() }, stdio: ['ignore', 'pipe', 'inherit'], detached: true });
  running.add(child);
  const city = await new Promise((r) => {
    let said = '';
    const timer = setTimeout(() => kill(child), LIMIT);
    child.stdout.on('data', (d) => { said += d; const page = /^CITY_PAGE=(.*)$/m.exec(said)?.[1]; if (page) { clearTimeout(timer); r(page); } });
    child.on('exit', () => { clearTimeout(timer); r(null); });
  });
  console.log(`\n===== ${city ? 'loaded' : 'FAILED to load'} the city for the tests that share it in ${Math.round((Date.now() - t0) / 1000)} s`);
  if (city && kept) { console.log(`Handed on to the next: ${keepBaked('dist', JSON.parse(readFileSync(kept, 'utf8'))).join(', ')}`); handedOn = true; }
  const profile = city && join(JSON.parse(city).log, '..');
  if (city) folders.add(profile);
  return { page: city, kills, close() { kill(child); if (city) remove(profile); remove(dir); } };
}

async function run({ test, part, parts }, city, suffix = '', limit = LIMIT) {
  const name = parts > 1 ? `${test}-${part}` : test, folder = join(out, name + suffix);
  const dir = copy(name);
  mkdirSync(folder, { recursive: true });
  const t0 = Date.now(), kills = city?.kills ?? memoryKills(); // the page of a shared city may have been killed before this test began
  let log = '', late = false;
  const child = spawn(process.execPath, [`tests/${test}.mjs`, folder, ...(parts > 1 ? [`--part=${part}/${parts}`] : [])], { cwd: dir, env: { ...process.env, ...(slow ? { NODE_OPTIONS: `--import=${pathToFileURL(resolve('tests/lib/slow-machine.mjs'))}` } : {}), PIPELINE: resolve('pipeline'), TEST_PORT: await nextPort(), ...(city?.page ? { CITY_PAGE: city.page } : {}) }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  running.add(child);
  // Every line gets the second it came in, to see in CI what a slow test spends its time on.
  for (const s of [child.stdout, child.stderr]) s.on('data', (d) => { log += String(d).replace(/^(?=.)/gm, `${String(Math.round((Date.now() - t0) / 1000)).padStart(3)}s `); });
  const timer = setTimeout(() => { late = true; log += `\nStopped after ${Math.round(limit / 60_000)} minutes.\n`; kill(child); }, limit);
  const code = await new Promise((r) => child.on('close', r));
  clearTimeout(timer);
  kill(child);
  remove(dir);
  const result = { test, part, parts, name, ok: code === 0 && !late, late, shared: Boolean(city?.page), near: [...log.matchAll(new RegExp(`^ *\\d+s ${NEAR}(.*)$`, 'gm'))].map((m) => m[1]), seconds: Math.round((Date.now() - t0) / 1000) };
  if (!result.ok) result.memory = memoryKills() > kills;
  if (city) city.kills = memoryKills();
  console.log(`\n===== ${name}: ${result.ok ? 'passed' : 'FAILED'} in ${result.seconds} s${result.memory ? ', and Linux killed a program meanwhile because the memory was full' : ''}\n${log.trimEnd()}`);
  if (!result.ok) result.why = why(log);
  return result;
}

const results = [], again = [], room = freeMemory() - 1 || Infinity; // GB for the tests; Infinity: not known
/** Runs these tests, `jobs` at a time, with at most `pages` shared cities open. */
async function runAll(names, pages) {
  const queue = names.flatMap((test) => Array.from({ length: PARTS[test] ?? 1 }, (_, i) => ({ test, part: i + 1, parts: PARTS[test] ?? 1 })));
  queue.sort((a, b) => seconds(b.test) - seconds(a.test));
  const drawing = queue.filter(({ test }) => DRAW.includes(test)), plain = queue.filter(({ test }) => SHARE.includes(test) && !DRAW.includes(test)), others = queue.filter(({ test }) => !SHARE.includes(test));
  const done = (result) => (full && result.memory ? again : results).push(result); // CI stays strict: there the memory is part of the test
  let painting = 0, busy = 0, taken = 0, wanted = 0; // painting: PAINTERS that run and cities that load. busy: tests that run and cities that load. GB: by what runs, and by a city that waits for its turn, before which nothing else starts
  const fits = (gb) => taken < 0.01 || taken + gb <= room; // 0.01: adding and subtracting leaves a trace
  const pause = () => new Promise((r) => { setTimeout(r, 500); });
  /** The next test that fits beside what is running, or null when none is left. Its memory counts from here on, or two jobs would take the same room. */
  const take = async () => {
    for (; others.length; await pause()) {
      const i = others.findIndex(({ test }) => fits(memory(test) + wanted) && !(painting && PAINTERS.includes(test)));
      if (i >= 0) { taken += memory(others[i].test); painting += PAINTERS.includes(others[i].test); return others.splice(i, 1)[0]; }
    }
    return null;
  };
  const go = async (...what) => { busy++; const result = await run(...what); busy--; done(result); return result; };
  const runOther = async (next) => {
    await go(next);
    taken -= memory(next.test);
    painting -= PAINTERS.includes(next.test);
  };
  // A page that has let go of its graphics (lib/city-page.mjs) cannot draw again: one job has the tests that draw, and does them first. With two pages
  // that is the one that loads last, for a page that loads and one that draws do not fit side by side.
  // A second page that never finds room would keep everything else waiting, so none is planned then.
  pages = Math.min(pages, jobs, room >= LOADED + Math.max(LOADING, DRAWING) ? 2 : 1);
  const drawer = pages - 1;
  await Promise.all(Array.from({ length: jobs }, async (_, job) => {
    let city = null, held = 0, failed = 0; // held: GB, by the city; failed: cities that did not load
    const hold = (gb) => { taken += gb - held; held = gb; };
    const close = () => { city?.close(); city = null; hold(0); };
    const left = () => (job < pages ? [...(job === drawer ? drawing : []), ...plain] : []);
    // The second city loads after the first, and this job tests something else meanwhile.
    if (job > 0 && left().length > 1) { const next = await take(); if (next) await runOther(next); }
    const worthIt = () => !job || city || (job === drawer && drawing.length) || plain.reduce((sum, { test }) => sum + seconds(test), 0) > 200; // loading takes over a minute
    while (left().length && worthIt()) {
      if (!city) {
        wanted += LOADING;
        while (left().length && !fits(LOADING)) await pause();
        wanted -= LOADING;
        if (!left().length) break; // the other city had time for the last ones
        hold(LOADING);
        if (left().length > 1) { busy++; painting++; city = await openCity(); busy--; painting--; if (!city.page) failed++; } // else the test loads one itself
      }
      const draws = job === drawer && drawing.length > 0, next = (draws ? drawing : plain).shift();
      if (!next) break;
      if (city?.page) { // without one the test loads a city itself, for which LOADING is held
        const need = Math.max(draws ? DRAWING : LOADED, needs.get(next.test).gb ?? 0), more = Math.max(0, need - held);
        wanted += more;
        while (more && busy && !fits(more)) await pause(); // busy: two cities must not wait for each other
        wanted -= more;
        hold(need);
      }
      const result = await go(next, city);
      if (!result.ok || !city || (!city.page && failed < 3)) close(); // whatever went wrong may still be in the page; a city that did not load is tried again, twice
    }
    close();
    for (let next = await take(); next; next = await take()) await runOther(next);
  }));
}

const t0 = Date.now();
let least = freeMemory(); // the least that was free at any moment, in GB
const watch = setInterval(() => { least = Math.min(least, freeMemory()); }, 1000);
if (changed) {
  setTimeout(() => { // a slow machine says nothing about a test that is not done, but one that has failed counts
    const names = (list) => list.map((r) => r.name).join(', '), bad = results.filter((r) => !r.ok), done = results.filter((r) => r.ok);
    console.log(`::${bad.length ? 'error' : 'warning'} title=Changed tests not finished::Stopped after ${STOP / 60} minutes. Passed until then: ${names(done) || 'none'}. Failed: ${names(bad) || 'none'}. Of the others this says nothing.`);
    process.exit(bad.length ? 1 : 0);
  }, STOP * 1000);
}
await runAll(tests, 2);
// If Linux killed a program for lack of memory while a test ran, its failure says nothing certain about the game: once more, with the machine to itself, and that counts.
for (const next of again) results.push({ ...await run(next), again: 'alone after the memory ran out' });
// What this branch changes; main is no branch. Not for a run by hand of a few tests: who repairs one wants to see it fail.
const unstable = [], ci = process.env.GITHUB_ACTIONS, onMain = process.env.GITHUB_REF === 'refs/heads/main';
const changes = full ? repo('diff', '--name-only', `${main}...${commit}`) : ci && !onMain ? repo('diff', '--name-only', 'HEAD^1', 'HEAD') : { ok: ci && !slow, lines: [] };
for (const first of secondChance(results, changes.ok ? changes.lines : null)) {
  // The machine is GitHub's for 75 minutes (ci.yml), with building before and after: if they run out, all that this run knows is lost.
  const longest = Math.min(LIMIT, (2 * first.seconds + 180) * 1000), left = ci ? 65 * 60_000 - (Date.now() - t0) : LIMIT;
  if (longest > left) { console.log(`\nNo time left to run ${first.name} again.`); continue; }
  const second = { ...await run(first, null, '-again', Math.min(LIMIT, left)), again: 'alone, after it had failed' };
  results[results.indexOf(first)] = second;
  if (second.ok) unstable.push(`${first.name}${first.shared ? ' (on the shared city, and passed on one of its own)' : ''}: ${first.why}`);
}
clearInterval(watch);
results.sort((a, b) => a.ok - b.ok || b.seconds - a.seconds);
console.log(`\n${results.map((r) => `${r.ok ? 'ok  ' : 'FAIL'} ${r.name} (${r.seconds} s${r.again ? `, ${r.again}` : ''})`).join('\n')}`);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Tests\n\n| Test | Result | Seconds |\n|---|---|--:|\n${results.map((r) => `| ${r.name} | ${r.ok ? 'passed' : '**failed**'} | ${r.seconds} |`).join('\n')}\n\n`);
}
// A test without a result, or with one for only some of its parts, has not passed.
const passed = tests.filter((t) => results.filter((r) => r.test === t && r.ok).length === (PARTS[t] ?? 1)), failed = tests.filter((t) => !passed.includes(t));
// Read by the workflow's report jobs.
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `passed${machine ? `_${machine}` : ''}=${passed.join(' ')}\nunstable${machine ? `_${machine}` : ''}=${unstable.join(' | ')}\nfailed=${results.filter((r) => !r.ok).map((r) => `${r.name}: ${r.why}`).join(' | ')}\n`);
if (process.env.GITHUB_ACTIONS) for (const r of results.filter((x) => !x.ok)) console.log(`::error title=Test ${r.name} failed::${r.why}`);
if (unstable.length) console.log(`\nUnstable: failed, and passed when they ran again alone. Something in them depends on luck or on how fast the machine is:\n  ${unstable.join('\n  ')}`);
if (least >= 0) console.log(`Least memory free: ${least.toFixed(1)} GB`);
const close = results.flatMap((r) => r.near.map((n) => `  ${r.test}: ${n}`));
if (close.length) console.log(`\nClose to a limit. The next change may turn the test red: repair some of it first, if your change adds to it.\n${close.join('\n')}`);
if (full) {
  const repeated = results.filter((r) => r.ok && r.again).map((r) => `${r.name} (${r.again})`);
  console.log(`\nFor the pull request:\nTests: ${failed.length ? `**${failed.length} of ${tests.length} FAILED** (${failed.join(', ')})` : `all ${tests.length} passed`} on ${commit}, with main up to ${main}, in ${Math.round((Date.now() - t0) / 60_000)} minutes${repeated.length ? `; run again: ${repeated.join(', ')}` : ''}${short.tests ? `; a short run, because the tests passed on ${short.commit} and only main was merged in since` : ''}${houses.tests ? `; only houses, yards and their data changed, so without ${houses.left.join(', ')}` : ''}`);
  if (!failed.length) {
    if (!short.tests) {
      const took = {};
      for (const r of results) took[r.test] = (took[r.test] ?? 0) + r.seconds;
      try { writeFileSync(passesFile, JSON.stringify([...passes, { commit, at: Date.now(), seconds: took }].slice(-20))); } catch (e) { console.error(`Could not note this pass, so the next run is a full one too: ${e.message}`); }
    }
    const fetched = repo('fetch', '-q', 'origin', 'main').ok;
    console.log(`\nNext: ${fetched ? next(repo, commit, 'origin/main') : 'Could not fetch main. Fetch it, and look whether it conflicts (git merge-tree --write-tree HEAD origin/main) before you push this commit.'}`);
  }
}
process.exit(failed.length ? 1 : 0);
