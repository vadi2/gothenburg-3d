// A branch that only changes houses, yards and data of the city runs fewer tests (lib/house-run.mjs): never one that changes anything else.
// Usage: node tests/house-run.mjs. No browser and no build, and git is only played.
// run-all: 1 s
import { readdirSync } from 'node:fs';
import { BOOT, houseRun, LEFT_OUT } from './lib/house-run.mjs';

let bad = 0;
const asked = [];
const check = (what, ok, more) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `\n     ${JSON.stringify(more)}`}`); };
const TESTS = readdirSync('tests').filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4));
/** What runs for a branch that changes these files, and these lines of code. */
const run = (files, code = [], ok = true, codeOk = ok) => houseRun((...a) => (asked.push(a.join(' ')), a.includes('--name-only') ? { ok, lines: files } : { ok: codeOk, lines: code }), 'head', 'main', TESTS);
const HOUSE = 'src/buildings/districts/haga.js', DATA = 'public/data/buildings.json';

let r = run([HOUSE, DATA, 'pipeline/blocks/haga.py', 'docs/team-b.md', 'src/yards/haga.js', 'credits/t60.html'], ['+++ b/src/buildings/districts/haga.js', '+  { x: 1, z: 2, storeys: 3 },']);
check('houses, yards and data: without the controls, the sound, the traffic and the loading screen', ['keyboard', 'audio-ride', 'queues', 'loading', 'cinematic'].every((t) => r.left?.includes(t) && !r.tests.includes(t)), r);
check('what shows a house in the wrong place or a broken city stays', ['types', 'city', 'city-sense', 'houses-drawn', 'parked-cars', 'doors', 'people-feet', 'cyclists', 'ride-feel', 'walk', 'tunnel-rides', 'far-shore', 'map', 'histories-city', 'quality', 'packed-layers', 'language'].every((t) => r.tests?.includes(t)), r);
check('every test is either run or named', r.tests?.length + r.left?.length === TESTS.length, r);
check('git is asked for everything since the branch began: moved and deleted files too', asked.join() === 'diff --name-only --no-renames main...head,diff -U0 --no-color --no-ext-diff --text --no-renames main...head -- src', asked);
// A test that is renamed would be left out no longer, without anybody noticing.
const gone = [...LEFT_OUT, ...BOOT].filter((t) => !TESTS.includes(t));
check('every name in the lists is a test', !gone.length, gone);
check('no more names than were checked against the runs that failed: whoever adds one does that too', LEFT_OUT.length + BOOT.length === 33, [LEFT_OUT, BOOT]);
for (const f of ['src/buildings/extrude.js', 'src/buildings/roofs.js', 'src/bike/bike.js', 'src/audio/synth.js', 'src/ui/live-card.js', 'src/features/roads.js', 'src/features/cars/body.js', 'public/updates/page.js', 'src/core/context.js', 'src/main.js', 'src/features/a-new-one.js', 'public/data/roads.bin', 'public/data/terrain.bin', 'public/data/water.json', 'public/data/beyond-rails.json', ...['furniture', 'trees', 'bays', 'tram-lines', 'kerb-parking', 'train-platforms', 'stop-ground', 'road-asphalt', 'highway-signs'].map((d) => `public/data/${d}.json`), 'tests/lib/city-page.mjs', 'tests/run-all.mjs', 'package.json', 'pipeline/pack.py', 'index.html', '.github/workflows/ci.yml', 'public/language/sv.js']) {
  r = run([f, HOUSE]);
  check(`all tests for ${f}`, !r.tests && r.why?.includes(f), r);
}
r = run([HOUSE, 'tests/keyboard.mjs']);
check('a test that the branch changes is run', r.tests?.includes('keyboard') && r.left.includes('gamepad'), r);
for (const line of ["ctx.quality === 'x'", 'CINEMATIC', 'if (rich) add()', 'if (f.lush) add()', 'ctx.onUpdate(f)', 'f().then(g)', 'ctx.later(f)', 'ctx.background(f)', 'ctx.waitFor(f)', 'ctx.spare()', 'ctx.load(f)', 'setTimeout(f)', 'setInterval(f)', 'requestAnimationFrame(f)', 'fetch(f)', 'new Worker(f)', 'new Promise(f)', 'await f', 'import(f)', 'yield* layersOf(ctx, f)', 'waiting()']) for (const sign of '+-') {
  r = run([HOUSE], ['+++ b/src/buildings/districts/haga.js', sign + line]);
  if (!BOOT.every((t) => r.tests?.includes(t)) || !r.left.includes('keyboard')) check(`the tests that boot the city, for "${sign}${line}"`, false, r);
}
check('the name of a file is no changed line', !run([HOUSE], ['+++ b/src/yards/cinematic.js', '--- a/src/yards/later(.js']).tests?.includes('loading'));
check('git fails: all tests', !run([HOUSE], [], false).tests && !run([HOUSE], [], true, false).tests);
check('nothing changed: all tests', !run([]).tests);
process.exit(bad ? 1 : 0);
