// A branch that only changes houses, yards and data of the city runs fewer tests (lib/house-run.mjs): never one that changes anything else.
// Usage: node tests/house-run.mjs. No browser and no build, and git is only played.
// run-all: 1 s
import { readdirSync } from 'node:fs';
import { houseRun } from './lib/house-run.mjs';

let bad = 0;
const check = (what, ok, more) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `\n     ${JSON.stringify(more)}`}`); };
const TESTS = readdirSync('tests').filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4));
/** What runs for a branch that changes these files, and these lines of code. */
const run = (files, code = [], ok = true) => houseRun((...a) => ({ ok, lines: a.includes('--name-only') ? files : code }), 'head', 'main', TESTS);
const HOUSE = 'src/buildings/districts/haga.js', DATA = 'public/data/buildings.json';

let r = run([HOUSE, DATA, 'pipeline/blocks/haga.py', 'docs/team-b.md', 'src/yards/haga.js', 'credits/t60.html'], ['+++ b/src/buildings/districts/haga.js', '+  { x: 1, z: 2, storeys: 3 },']);
check('houses, yards and data: without the controls, the sound and the loading screen', ['keyboard', 'audio-ride', 'loading', 'cinematic'].every((t) => r.left?.includes(t) && !r.tests.includes(t)), r);
check('what shows a house in the wrong place or a broken city stays', ['smoke', 'types', 'city', 'city-sense', 'houses-drawn', 'closed-streets', 'doors', 'people-feet', 'cyclists', 'ride-feel', 'bike-share-docks', 'histories-city', 'packed-layers', 'language'].every((t) => r.tests?.includes(t)), r);
check('every test is either run or named', r.tests?.length + r.left?.length === TESTS.length, r);
// A test that is renamed would be left out no longer, without anybody noticing.
check('every name in the list is a test', run([HOUSE]).left?.length === 19, run([HOUSE]).left);
for (const f of ['src/buildings/extrude.js', 'src/core/context.js', 'src/main.js', 'src/features/a-new-one.js', 'public/data/roads.bin', 'public/data/terrain.bin', 'public/data/water.json', 'tests/lib/city-page.mjs', 'tests/run-all.mjs', 'package.json', 'index.html', '.github/workflows/ci.yml', 'public/language/sv.js']) {
  r = run([HOUSE, f]);
  check(`all tests for ${f}`, !r.tests && r.why?.includes(f), r);
}
r = run([HOUSE, 'tests/keyboard.mjs']);
check('a test that the branch changes is run', r.tests?.includes('keyboard') && r.left.includes('gamepad'), r);
for (const line of ['+  await ctx.load("x");', '-  ctx.later("yards", build);', "+  if (ctx.quality === 'cinematic') more();"]) {
  r = run([HOUSE], ['+++ b/src/buildings/districts/haga.js', line]);
  check(`the tests that boot the city, for "${line}"`, ['loading', 'cinematic', 'later'].every((t) => r.tests?.includes(t)) && r.left.includes('keyboard'), r);
}
check('the name of a file is no changed line', !run([HOUSE], ['+++ b/src/yards/cinematic.js', '--- a/src/yards/later(.js']).tests?.includes('loading'));
check('git fails: all tests', !run([HOUSE], [], false).tests);
check('nothing changed: all tests', !run([]).tests);
process.exit(bad ? 1 : 0);
