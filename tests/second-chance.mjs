// Of the tests that fail, run-all.mjs repeats only what may have been bad luck (lib/second-chance.mjs).
// Usage: node tests/second-chance.mjs. No browser and no build.
// run-all: 1 s
import { secondChance, why } from './lib/second-chance.mjs';

let bad = 0;
const check = (what, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : ` ${JSON.stringify(got)}`}`); };
const failed = (...names) => names.map((name) => ({ test: name.replace(/-\d$/, ''), name, ok: false }));
const repeats = (results, changed = []) => secondChance([{ test: 'fine', name: 'fine', ok: true }, ...results], changed).map((r) => r.name);

check('one that failed', repeats(failed('cyclists')), ['cyclists']);
check('three, and only the part that failed', repeats(failed('cyclists', 'keyboard', 'loading-1', 'loading-2')), ['cyclists', 'keyboard', 'loading-1', 'loading-2']);
check('four at once: none', repeats(failed('cyclists', 'keyboard', 'loading-1', 'map')), []);
check('not one that the branch changed itself', repeats(failed('cyclists', 'keyboard'), ['tests/keyboard.mjs', 'src/main.js']), ['cyclists']);
check('none if git does not say what changed', repeats(failed('cyclists'), null), []);
check('not one that has run again already', repeats([{ test: 'map', name: 'map', ok: false, again: 'alone' }]), []);
check('not one that ran out of memory, or into its time limit', repeats([{ test: 'map', name: 'map', ok: false, memory: true }, { test: 'smoke', name: 'smoke', ok: false, late: true }]), []);
check('it says why', why('  3s ok   all calm\n 21s FAIL nobody stands still longest 69 s, at most 60\n 21s ok   no errors 0'), 'FAIL nobody stands still longest 69 s, at most 60');
check('not with a line that is ok', why('239s ok   and is reported, once Error: on purpose\n240s  2.1s ok   Timeout\n343s FAIL what fails late is reported terrain'), 'FAIL what fails late is reported terrain');
check('also if it was stopped', why('  3s ok   all calm\n\nStopped after 10 minutes.\n'), 'Stopped after 10 minutes.');
check('or says nothing special', why('  3s ok   all calm\n  4s 2 failed\n'), '2 failed');
console.log(bad ? `${bad} failed` : 'all passed');
process.exit(bad ? 1 : 0);
