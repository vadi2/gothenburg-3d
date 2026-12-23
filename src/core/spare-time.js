// Time for work that goes on while the player rides: placing trees, matching shops, building kerbs around the corner.
// A dozen features do that in the first seconds. All of them share one allowance per frame, or together they
// take the time of several frames, and a slow frame would hand each of them even more.
//
//   ctx.onUpdate(() => { if (!done) done = ctx.spare(() => steps.next().done); });
const LEAST = 8, MOST = 100; // ms per frame
const SHARE = 0.35;          // of a frame, on machines whose frames are slow anyway: they must not wait forever

export function createSpareTime() {
  let left = 0, asked = 0, expected = 1, start = -Infinity, gap = 0;

  /** What the feature that asks now may use: its part of what is left, so what others leave over is passed on. */
  function part(weight = 1) {
    asked += weight;
    return (left * weight) / (Math.max(0, expected - asked) + weight);
  }
  return {
    /** Once per frame, before anyone asks. */
    frame() {
      const now = performance.now(), before = gap;
      gap = now - start;
      start = now;
      // The shorter of two frames: one hiccup is no reason for a second.
      left = Math.min(MOST, Math.max(LEAST, Math.min(gap, before) * SHARE));
      expected = asked;
      asked = 0;
    },
    /** Calls step() until it returns true (finished) or the time is up. Returns whether it finished. weight: 2 gets twice the time of 1. */
    spare(step, weight) {
      const until = part(weight);
      const t = performance.now();
      let finished = false, used = 0;
      while (!finished && used < until) { finished = step(); used = performance.now() - t; }
      left -= used;
      return finished;
    },
    /** For async work: `await rest()` between two steps goes on at once, or in a later frame when the time is up. */
    rests(onUpdate) {
      let resume = null, until = performance.now() + LEAST;
      onUpdate(() => {
        if (!resume) return;
        const ms = part();
        if (ms <= 0) return;
        left -= ms;
        const go = resume;
        resume = null;
        go(ms);
      });
      return async () => {
        if (performance.now() < until) return;
        const ms = await new Promise((r) => { resume = r; });
        until = performance.now() + ms;
      };
    },
  };
}
