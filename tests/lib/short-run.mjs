// For run-all.mjs. All tests passed on a commit, and then main moved and conflicted: which tests have to run again on the merge?
import { spawnSync } from 'node:child_process';

const HOURS = 3; // after that main has changed too much for an old pass to say something
// A conflict here is two entries in one list, or two houses in one file. Anywhere else it is code that works together, and all tests run again.
const LISTS = /^(public\/data|docs|credits|pipeline|tests|src\/buildings\/districts)\/|^[^/]+\.md$|^public\/credits\.html$|^src\/buildings\/suburbs\.js$/;
// No test and no build reads these. If nothing else conflicted, the merge is the one GitHub makes by itself of a branch without a conflict, and that one runs no tests here either.
const PAPER = /^docs\/|^[^/]+\.md$/;
// What shows a city that a merge broke. With them go the tests that took no more than SECONDS, and those that the branch itself changes.
const ALWAYS = ['smoke', 'city', 'city-sense', 'houses-drawn'], SECONDS = 20;

/** git in that folder: { ok, lines }. */
export const gitIn = (cwd, env) => (...args) => {
  const r = spawnSync('git', args, { cwd, env, encoding: 'utf8', maxBuffer: 2 ** 28, timeout: 120_000 });
  return { ok: r.status === 0, status: r.status, lines: (r.stdout ?? '').split('\n').filter(Boolean) };
};

/** What git makes of merging b into a by itself: { tree, conflicts: [files] }, or null if it can't say. */
export function merged(git, a, b) {
  const r = git('merge-tree', '--write-tree', '--name-only', '--no-messages', a, b);
  return r.status > 1 || r.status === null || !r.lines.length ? null : { tree: r.lines[0], conflicts: r.lines.slice(1) };
}

/** Whether head is `commit` with nothing but main merged into it since: { paper }, true if that met conflicts and all of them in documents, else { why } not. */
export function onlyMainSince(git, commit, head, main) {
  if (!git('merge-base', '--is-ancestor', commit, head).ok) return { why: 'it is not in the history of this commit' };
  const since = git('rev-list', '--parents', head, `^${commit}`, `^${main}`), byHand = []; // the files that are not as git merges them
  if (!since.ok) return { why: 'git does not know its history' };
  for (const line of since.lines) {
    const [merge, ...parents] = line.split(' ');
    if (parents.length !== 2) return { why: `${merge.slice(0, 9)} is a change of your own` };
    const auto = merged(git, ...parents);
    if (!auto) return { why: `git can't repeat the merge ${merge.slice(0, 9)}` };
    const code = auto.conflicts.find((f) => !LISTS.test(f));
    if (code) return { why: `${code} conflicted` };
    const other = git('diff', '--name-only', '--no-renames', auto.tree, merge);
    if (!other.ok) return { why: `git can't compare the merge ${merge.slice(0, 9)}` };
    // A layer that one side had changed may differ without a conflict: its script was run again.
    const [a, b] = parents, layers = [`${a}...${b}`, `${b}...${a}`].flatMap((range) => git('diff', '--name-only', '--no-renames', range, '--', 'public/data').lines);
    const own = other.lines.find((f) => !auto.conflicts.includes(f) && !layers.includes(f));
    if (own) return { why: `the merge ${merge.slice(0, 9)} also changes ${own}` };
    byHand.push(...auto.conflicts, ...other.lines);
  }
  return { paper: byHand.length > 0 && byHand.every((f) => PAPER.test(f)) };
}

/** The tests to run on head: { tests, commit } after a pass that still counts, or { why } for all of them. `passes`: [{ commit, at, seconds: { test: s } }], the newest last. */
export function shortRun(git, passes, head, main, tests) {
  let why; // of the newest pass: that is the one people know
  for (const { commit, at, seconds } of [...passes].reverse()) {
    if (commit === head) return { why: 'this commit passed before' };
    const { why: no, paper } = Date.now() - at > HOURS * 3600_000 ? { why: `the last full pass is more than ${HOURS} hours old` } : onlyMainSince(git, commit, head, main);
    why ??= no;
    if (no) continue;
    if (paper) return { commit, tests: ['types'] };
    const changed = git('diff', '--name-only', '--no-renames', `${main}...${head}`, '--', 'tests');
    if (!changed.ok || changed.lines.some((f) => f.startsWith('tests/lib/') || f === 'tests/run-all.mjs')) return { why: 'this branch changes what the tests share' };
    return { commit, tests: tests.filter((t) => ALWAYS.includes(t) || !(seconds[t] > SECONDS) || changed.lines.includes(`tests/${t}.mjs`)) };
  }
  return { why: why ?? 'no full pass is known here' };
}

/** What to do now that the tests have passed on head: a sentence for the agent. */
export function next(git, head, main) {
  const behind = Number(git('rev-list', '--count', `${head}..${main}`).lines[0]), now = merged(git, head, main);
  if (!now || Number.isNaN(behind)) return 'Could not compare with main: push this commit, and merge main only if GitHub shows a conflict.';
  if (!now.conflicts.length) return `Push this commit as it is${behind ? `. main is ${behind} commits ahead, without a conflict: do NOT merge it, that would only make the pass worthless` : ''}.`;
  const paper = now.conflicts.every((f) => PAPER.test(f)), short = now.conflicts.every((f) => LISTS.test(f));
  return `main conflicts now in ${now.conflicts.join(', ')}: merge it, commit nothing else, and run this again${paper ? ' (seconds: only documents conflict)' : short ? ' (a short run)' : ''}.`;
}
