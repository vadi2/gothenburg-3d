// A count that grows with every round of new houses passes its limit when two pull requests meet, and then main is red. So a test says it while
// there is still room, and run-all.mjs repeats it in its last lines.
export const NEAR = 'NEAR ';
/** Says so when more than four fifths of a limit are used up. Not for limits of a few, which are a list of known places. */
export function near(what, count, most) {
  if (most >= 5 && count > 0.8 * most && count <= most) console.log(`${NEAR}${what}: ${count}, at most ${Math.floor(most)}`);
}
/** Is what near() said at the limit, or one below it? On main that is written into the issue about unstable tests (ci.yml). */
export const atLimit = (said) => { const [, count, most] = /: (\d+), at most (\d+)$/.exec(said) ?? []; return most - count <= 1; };
