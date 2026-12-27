// For run-all.mjs. A branch that only changes houses, yards and data of the city can't break the keys, the sound or the page that says "no network".
// Those tests are left out before the pull request. On main all tests run before anything goes live, so what is wrongly left out is found there.
// Checked on 27 December against every run that had failed on GitHub: 44 were of such branches, and none of the tests below had found a fault in a house.

// Where such a branch may change something. One file elsewhere, and all tests run.
const HOUSES = /^(docs|credits|pipeline|src\/(buildings\/districts|yards|landmarks|features\/landmarks))\/|^[^/]+\.md$|^public\/credits\.html$|^tests\/[a-z0-9-]+\.mjs$|^src\/buildings\/suburbs\.js$|^src\/features\/(outskirts|far-yards|pitches|eastern-estates|terrain-yards|landmarks-city|landmarks-buildings)\.js$/;
// The data is of houses and what stands round them, but not these: the bike, the traffic and the trams go by them.
const DATA = /^public\/data\//, NOT_DATA = /^public\/data\/(roads|terrain|water|rail|tram)/;
const NOT = ['tests/run-all.mjs'];

// Tests of the controls, of sound, of the page around the game, of the switch between the levels and of the tools themselves.
const LEFT_OUT = ['audio', 'audio-ride', 'car-holes', 'clock', 'gamepad', 'histories', 'keyboard', 'live-card', 'look-around', 'quality', 'reflections', 'stutter', 'touch-controls', 'trouble', 'updates-page', 'wet-streets'];
// These boot the whole city, and find what comes too late or fails in Cinematic only. Left out, unless a changed line has to do with that.
const BOOT = ['cinematic', 'later', 'loading'], WAITS = /cinematic|quality|\.(later|background|waitFor|spare|load)\(|setTimeout|requestAnimationFrame|fetch\(|Worker|Promise|await|\bimport\(/i;

/** The tests for what this branch changes: { tests, left: [names] }, or { why } for all of them. */
export function houseRun(git, head, main, tests) {
  const range = `${main}...${head}`, changed = git('diff', '--name-only', '--no-renames', range);
  if (!changed.ok) return { why: 'git can\'t say what this branch changes' };
  if (!changed.lines.length) return { why: 'this branch changes nothing' };
  const other = changed.lines.find((f) => NOT.includes(f) || (DATA.test(f) ? NOT_DATA.test(f) : !HOUSES.test(f)));
  if (other) return { why: `this branch changes ${other}, not only houses, yards and their data` };
  const code = git('diff', '-U0', '--no-renames', range, '--', 'src');
  if (!code.ok) return { why: 'git can\'t show what this branch changes' };
  const waits = code.lines.some((l) => /^[+-](?!\+\+ |-- )/.test(l) && WAITS.test(l));
  const left = tests.filter((t) => (LEFT_OUT.includes(t) || (!waits && BOOT.includes(t))) && !changed.lines.includes(`tests/${t}.mjs`));
  return { left, tests: tests.filter((t) => !left.includes(t)) };
}
