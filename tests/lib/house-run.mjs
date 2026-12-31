// For run-all.mjs. A branch that only changes houses, yards and data of the city can't break the keys, the sound, the page that says "no network" or how trams and cars give way.
// Those tests are left out before the pull request. On main all tests run before anything goes live, so what is wrongly left out is found there.
// Checked on 27 December against every run that had failed on GitHub: 44 were of such branches, and none of the tests below had found a fault in a house.
// And on 30 December, for the tests of the traffic, against 92 such runs: they had failed by chance, near a limit or for lack of time. The one fault of a branch like that,
// cars that floated over a parking deck, is what parked-cars.mjs looks for: it stays.

// Where such a branch may change something. One file elsewhere, and all tests run.
const HOUSES = [
  /^(docs|credits|pipeline(?!\/pack\.py))\/|^[^/]+\.md$|^public\/credits\.html$/, // pack.py: the build makes the .bin files with it
  /^tests\/(?!run-all\.)[a-z0-9-]+\.mjs$/,
  /^public\/data\/(?!roads|terrain|water|beyond-rails|tram-lines|train-platforms|furniture|trees|stop-ground|road-asphalt|highway-signs|kerb-parking|bays)/, // the bike, the traffic and the trams go by these, and no tree may stand in the racks of the bike-share
  /^src\/(buildings\/districts|yards|landmarks|features\/landmarks)\/|^src\/buildings\/suburbs\.js$/,
  /^src\/features\/(outskirts|far-yards|pitches|eastern-estates|terrain-yards|landmarks-city|landmarks-buildings)\.js$/,
];

// Tests of the controls, the sound, the clock, the page around the game, the shape of cars, and light and rain on materials.
export const LEFT_OUT = ['audio', 'audio-ride', 'car-holes', 'clock', 'gamepad', 'histories', 'keyboard', 'live-card', 'look-around', 'reflections', 'stutter', 'touch-controls', 'trouble', 'updates-page', 'wet-streets',
  // How cars, trams and people move and give way, the docks of the bike-share, the lamps' light on the ground, and starting with WebGPU.
  'bike-share-docks', 'cars-and-trams', 'closed-streets', 'light-on-the-ground', 'people-lights', 'people-meet', 'queues', 'red-crossings', 'ride-memory', 'tram-boarding', 'tram-junctions', 'tram-lines', 'webgpu-start',
  'smoke']; // GitHub runs it for every pull request
// These boot the whole city, and find what comes too late or fails in Cinematic only. Left out, unless a changed line has to do with that.
export const BOOT = ['cinematic', 'later', 'loading', 'loading-faults'];
const WAITS = /cinematic|quality|\b(rich|lush)\b|onUpdate|\.then\(|\.(later|background|waitFor|spare|load)\(|setTimeout|setInterval|requestAnimationFrame|fetch\(|Worker|Promise|await|\bimport\(|layersOf|\bwaiting\(/i;

/** The tests for what this branch changes: { tests, left: [names] }, or { why } for all of them. */
export function houseRun(git, head, main, tests) {
  const range = `${main}...${head}`, changed = git('diff', '--name-only', '--no-renames', range);
  if (!changed.ok) return { why: 'git can\'t say what this branch changes' };
  if (!changed.lines.length) return { why: 'this branch changes nothing' };
  const other = changed.lines.find((f) => !HOUSES.some((r) => r.test(f)));
  if (other) return { why: `this branch changes ${other}, not only houses, yards and their data` };
  const code = git('diff', '-U0', '--no-color', '--no-ext-diff', '--text', '--no-renames', range, '--', 'src');
  if (!code.ok) return { why: 'git can\'t show what this branch changes' };
  const waits = code.lines.some((l) => /^[+-](?!\+\+ |-- )/.test(l) && WAITS.test(l));
  const left = tests.filter((t) => (LEFT_OUT.includes(t) || (!waits && BOOT.includes(t))) && !changed.lines.includes(`tests/${t}.mjs`));
  return { left, tests: tests.filter((t) => !left.includes(t)) };
}
