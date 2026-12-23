// The number of pixels follows what the graphics card can do (src/core/sharpness.js), on made-up machines.
import { createSharpness, lowestRatio } from '../src/core/sharpness.js';

let failed = 0;
const check = (what, ok, seen) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${seen})`); if (!ok) failed++; };

/** Frames of a machine whose card needs `perMp` ms per million pixels and `fixed` ms besides; its screen shows 60 a second. */
function run({ width, height, dpr = 1, seconds = 120, fixed = 4, perMp = 0, code = () => 3 }) {
  const frame = createSharpness(dpr), changes = [];
  let now = 1000, ratio = dpr, fps = 0;
  const end = now + seconds * 1000;
  while (now < end) {
    const t = now / 1000, work = code(t), mp = (width * height * ratio * ratio) / 1e6;
    const ms = Math.max(1000 / 60, work, fixed + mp * (typeof perMp === 'function' ? perMp(t) : perMp));
    now += ms; fps = 1000 / ms;
    const next = frame(now, work, width, height);
    if (next !== null) { ratio = next; changes.push([Math.round(t), +next.toFixed(2)]); }
  }
  return { ratio, fps, changes, seen: `${ratio.toFixed(2)}, ${fps.toFixed(0)} fps, changes ${JSON.stringify(changes)}` };
}

let r = run({ width: 1920, height: 1080, perMp: 30 });
check('a 1080p window keeps its pixels, however slow', r.changes.length === 0, r.seen);
r = run({ width: 2560, height: 1440, perMp: 12.5 });
check('1440p at 20 fps: as many pixels as 1080p, and over 30 fps', r.ratio === lowestRatio(2560, 1440) && r.fps > 30 && r.changes.length <= 3, r.seen);
r = run({ width: 1440, height: 900, dpr: 2, perMp: 3 });
check('a fast card on a sharp screen keeps every pixel', r.changes.length === 0, r.seen);
r = run({ width: 1440, height: 900, dpr: 2, perMp: 9 });
check('a sharp screen gives up only what it has to', r.ratio > 1 && r.ratio < 2 && r.fps >= 40, r.seen);
r = run({ width: 2560, height: 1440, perMp: 2, code: (t) => (t < 15 ? 40 : 3) });
check('slow through our own code: the pixels stay', r.changes.length === 0, r.seen);
r = run({ width: 2560, height: 1440, fixed: 40, perMp: 0.1 });
check('fewer pixels that do not help are taken back', r.ratio === 1 && r.changes.length <= 8, r.seen);
r = run({ width: 2560, height: 1440, perMp: (t) => (t < 30 ? 13 : 2) });
check('sharp again once there is time for it', r.ratio === 1 && r.fps > 55, r.seen);
r = run({ width: 1440, height: 900, dpr: 2, perMp: 6.5, seconds: 600 });
check('no going back and forth for ever', r.changes.length <= 12, r.seen);
process.exit(failed ? 1 : 0);
