// Which failed tests run-all.mjs runs once more, alone. GitHub's machines are shared: one is up to three and a half times as slow as another, and the traffic has bad luck now and then. On 24 and
// 25 December 28 of 60 red runs of main had nothing else, and each held up the site by half an hour. A real fault fails twice.
const FEW = 3; // more than this many tests at once are not bad luck, and would take too long

/** results: [{ test, ok, again, late, memory }], one for each part of a test. Not again: what ran out of memory (a fault of the game's, and alone it would hide) or into its time limit (takes too long).  changed: the files this branch changes, or null if that is not known. What passes on main but not yet here is the branch's own to repair. */
export function secondChance(results, changed) {
  const failed = results.filter((r) => !r.ok && !r.again);
  if (!changed || new Set(failed.map((r) => r.test)).size > FEW) return [];
  return failed.filter((r) => !r.late && !r.memory && !changed.includes(`tests/${r.test}.mjs`));
}

/** The line of a test's log that says why it failed, on one line and not too long. Not a line that begins with ok: some of those tell of an error that was made on purpose. */
export const why = (log) => (/^(?! *\d+s +(?:[\d.]+s +)?ok ).*(?:\bFAIL\b|Error\b|Timeout|Stopped after).*$/m.exec(log)?.[0] ?? log.trim().split('\n').at(-1)).replace(/^ *\d+s /, '').trim().slice(0, 300);
