// After a merge of main run-all.mjs repeats only some of the tests (lib/short-run.mjs): never after any other change.
// Usage: node tests/short-run.mjs. No browser and no build: a small repository of its own, a few seconds.
// run-all: 2 s
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { gitIn, next, shortRun } from './lib/short-run.mjs';

const dir = mkdtempSync(join(tmpdir(), 'short-run-')), env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid', GIT_CONFIG_GLOBAL: '/dev/null' };
for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) delete env[k];
const git = gitIn(dir, env), sh = (...a) => execFileSync('git', a, { cwd: dir, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const write = (files) => { for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text); } };
const commit = (files) => { write(files); sh('add', '-A'); sh('commit', '-q', '-m', 'x'); return sh('rev-parse', 'HEAD'); };
let bad = 0;
const check = (what, ok, more) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `\n     ${JSON.stringify(more)}`}`); };

const TESTS = ['smoke', 'city', 'quick', 'slow', 'mine', 'new'], seconds = { smoke: 100, city: 100, quick: 3, slow: 90, mine: 90 };
const HOUSES = 'src/buildings/districts/haga.js', CODE = 'src/buildings/extrude.js', ROOFS = 'public/data/roofs.json', NOTES = 'docs/found/t22.md';
/** What runs on head after a full pass on `passed`. */
const runOn = (head, passed, at = Date.now()) => shortRun(git, [{ commit: passed, at, seconds }], head, 'main', TESTS);
/** A branch and main that both go on from one commit; then main is merged, and `resolve` is written into the merge. */
function world({ ours = {}, theirs = {}, resolve = {}, after }) {
  sh('checkout', '-q', '--orphan', 'new'); git('rm', '-rfq', '.');
  commit({ [HOUSES]: 'a\nb\n', [CODE]: 'a\nb\n', [ROOFS]: 'a\n', [NOTES]: 'a\nb\n', 'tests/mine.mjs': 'a\n' });
  sh('branch', '-f', 'main'); sh('branch', '-f', 'branch');
  sh('checkout', '-q', 'main'); commit({ 'theirs.js': 'x', ...theirs });
  sh('checkout', '-q', 'branch'); const passed = commit({ 'ours.js': 'x', ...ours });
  const before = next(git, passed, 'main');
  git('merge', '-q', '--no-commit', '--no-ff', 'main');
  let head = commit(resolve);
  if (after) head = commit(after);
  sh('branch', '-D', 'new');
  return { passed, head, before, run: (at) => runOn(head, passed, at) };
}
sh('init', '-q', '-b', 'start');
try {
  let w = world({});
  check('a clean merge of main: the four that show a broken city, the quick ones, and one that was not there yet', w.run().tests?.join() === 'smoke,city,quick,new', w.run());
  check('main ahead without a conflict: push, don\'t merge', /^Push this commit as it is\. main is 1 commits ahead/.test(w.before), w.before);
  check('nothing merged since: the same commit again is a full run', !runOn(w.head, w.head).tests);
  check('a pass of four hours ago does not count', !w.run(Date.now() - 4 * 3600_000).tests);
  check('without a pass all tests run', !shortRun(git, [], w.head, 'main', TESTS).tests);
  w = world({ ours: { [HOUSES]: 'a\nours\n', 'tests/mine.mjs': 'b\n' }, theirs: { [HOUSES]: 'a\ntheirs\n' }, resolve: { [HOUSES]: 'a\nours\ntheirs\n' } });
  check('two entries in one list: a short run, with the test the branch changes', w.run().tests?.join() === 'smoke,city,quick,mine,new', w.run());
  check('a conflict in a list is announced, with a short run', w.before.includes(HOUSES) && w.before.includes('short run'), w.before);
  w = world({ ours: { [NOTES]: 'a\nours\n', 'tests/lib/x.mjs': 'x' }, theirs: { [NOTES]: 'a\ntheirs\n' }, resolve: { [NOTES]: 'a\nours\ntheirs\n' } });
  check('a conflict in documents only: no browser, just the names in the code', w.run().tests?.join() === 'types', w.run());
  check('a conflict in documents only is announced as one of seconds', w.before.includes('seconds'), w.before);
  check('a conflict in documents, four hours after the pass: all tests', !w.run(Date.now() - 4 * 3600_000).tests);
  w = world({ ours: { [NOTES]: 'a\nours\n' }, theirs: { [NOTES]: 'a\ntheirs\n' }, resolve: { [NOTES]: 'a\nours\n', [CODE]: 'a\nsmuggled\n' } });
  check('a change of code hidden behind a conflict in documents: all tests', !w.run().tests && w.run().why.includes(CODE), w.run());
  w = world({ ours: { [NOTES]: 'a\nours\n', [HOUSES]: 'a\nours\n' }, theirs: { [NOTES]: 'a\ntheirs\n', [HOUSES]: 'a\ntheirs\n' }, resolve: { [NOTES]: 'b\n', [HOUSES]: 'a\nours\ntheirs\n' } });
  check('documents and a list: a short run', w.run().tests?.includes('city') && w.before.includes('short run'), w.run());
  w = world({ ours: { [NOTES]: 'a\nours\n', [ROOFS]: 'ours\n' }, theirs: { [NOTES]: 'a\ntheirs\n' }, resolve: { [NOTES]: 'b\n', [ROOFS]: 'made again\n' } });
  check('documents, and a layer made again: a short run', w.run().tests?.includes('city'), w.run());
  w = world({ ours: { [CODE]: 'a\nours\n' }, theirs: { [CODE]: 'a\ntheirs\n' }, resolve: { [CODE]: 'a\nboth\n' } });
  check('a conflict in code: all tests', !w.run().tests && w.run().why.includes(CODE), w.run());
  const reason = shortRun(git, [{ commit: w.passed, at: 0, seconds }, { commit: w.passed, at: Date.now(), seconds }], w.head, 'main', TESTS);
  check('after an old pass and a new one: why the new one does not count', !reason.tests && reason.why.includes(CODE), reason);
  check('a conflict in code is announced, without a short run', w.before.includes(CODE) && !w.before.includes('short run'), w.before);
  w = world({ resolve: { [CODE]: 'a\nsmuggled\n' } });
  check('a change of code hidden in the merge: all tests', !w.run().tests && w.run().why.includes(CODE), w.run());
  w = world({ resolve: { [ROOFS]: 'not mine\n' } });
  check('a layer changed in the merge that neither side had changed: all tests', !w.run().tests && w.run().why.includes(ROOFS), w.run());
  w = world({ ours: { [ROOFS]: 'ours\n' }, resolve: { [ROOFS]: 'made again\n' } });
  check('a layer made again in the merge: a short run', !!w.run().tests, w.run());
  w = world({ after: { [HOUSES]: 'a\nmore\n' } });
  check('a commit after the merge: all tests', !w.run().tests, w.run());
  w = world({ ours: { 'tests/lib/x.mjs': 'x' } });
  check('a branch that changes what the tests share: all tests', !w.run().tests, w.run());
  w = world({});
  sh('checkout', '-q', '-b', 'other', w.passed); commit({ 'other.js': 'x' }); sh('checkout', '-q', 'branch'); sh('merge', '-q', '--no-ff', '--no-edit', 'other');
  check('another branch merged in: all tests', !runOn(sh('rev-parse', 'HEAD'), w.passed).tests);
} finally { rmSync(dir, { recursive: true, force: true }); }
process.exit(bad ? 1 : 0);
