// How many pixels a Standard frame has. The graphics chip of a laptop can take twice as long for a 1440p window as for
// a 1080p one, so while the frame rate is poor the picture gets fewer pixels, and more again once there is time for them.
//
// A slow frame may also have other causes: the city being built around the rider, or another program. So the frame rate
// is compared before and after, and fewer pixels that did not help are taken back.
const SLOW = 40, FAST = 54, KEPT = 45;  // frames per second: below, give up pixels; above, try more; below, more was too many
const WINDOW = 2000, SETTLE = 300;      // ms over which frames are counted; ms after a change that do not count
const FULL_HD = 1920 * 1080;
const LEAST = 0.67;
const PATIENCE = 20_000, LONGEST = 320_000; // ms until something that failed is tried again; doubles every time

/** The lowest pixel ratio for a window: 1, or on larger screens what gives them the pixels of a 1080p screen. */
export const lowestRatio = (width, height) => Math.max(LEAST, Math.min(1, Math.sqrt(FULL_HD / (width * height))));

/** `ratio`: the pixel ratio to start with, which is also the highest. lowestOf(width, height): how far down it may go. */
export function createSharpness(ratio, lowestOf = lowestRatio) {
  const top = ratio;
  let from = -Infinity, frames = 0, code = 0, good = 0;
  let trial = null; // the change being judged: { was: the ratio before, fps: the frame rate before }
  const lowering = { until: 0, wait: PATIENCE }, raising = { until: 0, wait: PATIENCE };
  const failed = (what, now) => { what.until = now + what.wait; what.wait = Math.min(LONGEST, 2 * what.wait); };

  function change(to, now, next) {
    ratio = to; trial = next;
    from = now + SETTLE; frames = code = good = 0;
    return ratio;
  }

  /**
   * Call once per frame. now: ms; work: ms the game's own code took, which fewer pixels cannot make shorter.
   * Returns the new pixel ratio, or null to leave it.
   */
  return function frame(now, work, width, height) {
    if (from === -Infinity) from = now;
    if (now < from) return null;
    frames++; code += work;
    const time = now - from;
    if (time < WINDOW) return null;
    const fps = (frames * 1000) / time, busy = code / time, lowest = Math.min(top, lowestOf(width, height));
    from = now; frames = code = 0;
    if (time > 2 * WINDOW) { trial = null; good = 0; return null; } // the tab was in the background

    if (trial) {
      const { was, fps: before } = trial;
      trial = null;
      if (was > ratio) {
        // With nothing but pixels to wait for, the frame rate would grow as much as their number shrank. A quarter of that will do.
        if (fps < before * (1 + 0.25 * ((was / ratio) ** 2 - 1))) { failed(lowering, now); return change(was, now, null); }
        lowering.wait = PATIENCE;
      } else if (fps < KEPT) { failed(raising, now); return change(was, now, null); }
    }
    if (ratio < lowest) return change(lowest, now, null); // the window became smaller
    if (fps < SLOW && busy < 0.5 && ratio > lowest && now >= lowering.until) {
      const step = Math.max(0.7, Math.min(0.88, Math.sqrt(fps / 50)));
      return change(Math.max(lowest, ratio * step), now, { was: ratio, fps });
    }
    good = fps >= FAST ? good + 1 : 0;
    if (good >= 5 && ratio < top && now >= raising.until) return change(Math.min(top, ratio / 0.85), now, { was: ratio, fps });
    return null;
  };
}
