// Finds the stutters: frames that take far longer than those before them. For each it writes down how long it took, where that time went and what
// happened in it, and gives it one word for the cause:
//   shader          the browser or the graphics card built a new shader program
//   upload          new shapes or textures went to the graphics card
//   feature:<name>  that feature took long in its onUpdate, feature:main what main.js does itself: fly-over and HUD
//   draw            three.js took long to draw, with nothing new
//   garbage         the browser cleared up all of its memory: it then looks at every object there is, spread over a few frames
//   outside         none of these: the graphics card, the browser, or another program
// Read it with __game.stutters(), or open the game with ?stutter (ui/stutter-panel.js). Nothing is sent anywhere and nothing is kept: with the page
// it is gone. If reports should ever be sent, summary() below is what there is to send, a few kB.
// Not while loading, behind the full map or in a hidden tab. A normal frame costs a few looks at the clock and makes no garbage: tests/stutter.mjs.
const SLOW = 50;       // ms: a frame shorter than this is no stutter
const TIMES = 2;       // nor one shorter than this many times the usual frame,
const LATELY = 2000;   // ms: the middle one of those in this time
const WAIT = 500;      // ms until the cause is told: what the browser says about a frame, and that it has cleared up, comes later
const FRESH = 1000;    // ms: a program made within this time may still be built when it is first drawn
const OLD = 10_000;    // ms after which the browser counts an object among the old ones, amply
const LAST = 40, WORST = 10; // stutters kept with all that is known, and how many of them, the longest, go into the summary
const FEW = 10;        // frames at least that make up the usual one
const RING = 512;      // frames remembered: 2 s at 240 a second

/** One word for what made this frame slow. `s`: as judge() below makes it. */
export function causeOf(s) {
  const { update, draw, rest, features: [first], fresh } = s, updating = update >= draw && update >= rest;
  if (updating ? fresh.by.includes(first[0]) : fresh.programs.length || fresh.lately) return 'shader'; // lately: the graphics card may build it only when all is drawn
  if (s.garbage) return 'garbage'; // makes everything slow, whoever's turn it is
  if (updating) return `feature:${first[0]}`;
  if (fresh.textures || fresh.geometries) return 'upload';
  return draw >= rest ? 'draw' : 'outside';
}

// Numbers of the frame that is running, in one array: a variable of its own for each would make the browser put every new number on its heap.
const START = 0, UPDATED = 1, DRAWN = 2, PROGRAMS = 3, TEXTURES = 4, GEOMETRIES = 5, NEWEST = 6, WORK = 7;
const round = (ms) => Math.round(ms * 10) / 10;

export function createStutters(ctx, now = () => performance.now()) {
  const { renderer: { info }, loading } = ctx, f = new Float64Array(8).fill(NaN);
  const took = ctx._took = new Float64Array(1024), built = ctx._built = new Float64Array(1024); // of each updater in this frame, filled in by context.js: ms, and programs there are after it
  const lengths = new Float32Array(RING), ends = new Float64Array(RING).fill(-Infinity);
  const waiting = [], last = [], causes = {}; // told after WAIT; the last ones; and { count, ms, worst } for each cause
  const long = [], arrived = [], cleared = []; // of the last seconds: what the browser said, files, and when memory was cleared up
  let gpu, frames = 0, seconds = 0, count = 0, ready = 0;

  // ---------- What the browser tells
  const few = (list, item, most = 40) => { list.push(item); if (list.length > most) list.shift(); };
  const listen = (type, take) => {
    if (!globalThis.PerformanceObserver?.supportedEntryTypes?.includes(type)) return; // long frames: Chromium only
    new PerformanceObserver((list) => list.getEntries().forEach(take)).observe({ type });
  };
  listen('long-animation-frame', (e) => few(long, e));
  listen('resource', (e) => few(arrived, { at: e.responseEnd, name: e.name.split('/').pop().split('?')[0], kb: Math.round(e.encodedBodySize / 1024) }));
  // An object that we let go when it is old: such a one goes only when all of the memory is cleared up. Then the next one. (Young ones go every second, which takes 2 ms.)
  let kept = {}, since = now();
  const registry = globalThis.FinalizationRegistry && new FinalizationRegistry(() => { few(cleared, now()); registry.register(kept = {}, 0); since = now(); });
  registry?.register(kept, 0);
  globalThis.document?.addEventListener('visibilitychange', () => { f[START] = NaN; });

  // ---------- One frame
  /** The usual length of a frame lately, or of the last few if there were not many. Makes a list, so only for slow ones. */
  function usual(at) {
    const some = [];
    for (let k = 1; k <= Math.min(frames, RING); k++) {
      const i = (frames - k) % RING;
      if (some.length >= FEW && at - ends[i] > LATELY) break;
      some.push(lengths[i]);
    }
    some.sort((a, b) => a - b);
    return some[some.length >> 1] ?? 0;
  }
  function judge(at, ms) {
    const middle = usual(at - ms);
    if (!middle || ms <= TIMES * middle) return; // none lately: the first picture
    const update = f[UPDATED] - f[START], draw = f[DRAWN] - f[UPDATED], sums = { main: update };
    ctx._owners.forEach((name, i) => { sums[name] = (sums[name] ?? 0) + took[i]; sums.main -= took[i]; });
    const player = ctx.player?.position;
    waiting.push({
      ms, usual: middle, update, draw, rest: at - f[DRAWN], from: f[START], at,
      features: Object.entries(sums).sort((a, b) => b[1] - a[1]).slice(0, 3),
      spare: ctx._spared(),
      fresh: {
        programs: info.programs.slice(f[PROGRAMS]).map((p) => p.name || p.type), by: ctx._owners.filter((_, i) => built[i] > (i ? built[i - 1] : f[PROGRAMS])), lately: f[START] - f[NEWEST] < FRESH,
        textures: info.memory.textures - f[TEXTURES], geometries: info.memory.geometries - f[GEOMETRIES],
      },
      mode: ctx.mode, speed: Math.round(Math.abs(ctx.player?.speed ?? 0) * 3.6),
      x: Math.round((player?.x ?? 0) / 100) * 100, z: Math.round((player?.z ?? 0) / 100) * 100, clock: ctx.sky ? round(ctx.sky.time) : null,
    });
  }
  /** Some time later: what the browser said about it, and the cause. */
  function tell(s) {
    const { from, at, fresh } = s, there = long.filter((e) => e.startTime < at && e.startTime + e.duration > from);
    s.garbage = cleared.some((t) => t >= from && t < at + WAIT);
    const { by, lately, ...news } = fresh, cause = causeOf(s), sum = causes[cause] ??= { count: 0, ms: 0, worst: 0 };
    sum.count++; sum.ms = Math.round(sum.ms + s.ms); sum.worst = Math.max(sum.worst, Math.round(s.ms));
    count++;
    few(last, {
      cause, ms: round(s.ms), usual: round(s.usual), update: round(s.update), draw: round(s.draw), rest: round(s.rest), features: s.features.map(([name, ms]) => [name, round(ms)]), spare: round(s.spare),
      new: Object.fromEntries(Object.entries(news).filter(([, n]) => n > 0 || n.length)), garbage: s.garbage,
      files: arrived.filter((a) => a.at > from - WAIT && a.at < at).slice(-5).map(({ name, kb }) => `${name} ${kb} kB`),
      scripts: there.flatMap((e) => e.scripts).sort((a, b) => b.duration - a.duration).slice(0, 3).map((e) => `${e.invoker?.split('/').pop()} ${e.sourceFunctionName} ${Math.round(e.duration)} ms`),
      mode: s.mode, speed: s.speed, x: s.x, z: s.z, clock: s.clock, minutes: round((from - ready) / 60_000),
    }, LAST);
  }

  /** What there is to say about this visit, a few kB. */
  function summary() {
    const gl = ctx.renderer.getContext(), more = gl.getExtension('WEBGL_debug_renderer_info');
    gpu ??= gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER); // once: the answer may take a while
    return {
      build: document.querySelector('meta[name=version]')?.content ?? '', quality: ctx.quality,
      gpu, screen: `${innerWidth} x ${innerHeight}`, ratio: ctx.renderer.getPixelRatio(),
      minutes: round(seconds / 60), frames, perSecond: round(frames / seconds || 0), usual: round(usual(now())), count, causes,
      worst: [...last].sort((a, b) => b.ms - a.ms).slice(0, WORST),
    };
  }

  return {
    /** At the start of every turn of the game loop: the frame before ends here. */
    begin() {
      const t = now(), length = t - f[START]; // NaN if the last turn is not to be judged
      const hidden = loading.active || ctx.covered;
      if (!hidden && loading.work === f[WORK] && length >= 0) { // work: a jump may load and end between two turns
        if (length > SLOW) judge(t, length);
        const i = frames++ % RING;
        lengths[i] = length; ends[i] = t; seconds += length / 1000;
      }
      if (kept && t - since > OLD) kept = null;
      while (waiting.length && t - waiting[0].at > WAIT) tell(waiting.shift());
      if (info.programs.length > f[PROGRAMS]) f[NEWEST] = t;
      f[START] = hidden || globalThis.document?.hidden ? NaN : t;
      if (!ready && !loading.active) ready = t;
      f[WORK] = loading.work;
      f[PROGRAMS] = info.programs.length; f[TEXTURES] = info.memory.textures; f[GEOMETRIES] = info.memory.geometries;
    },
    /** When the game has moved on, before the picture is drawn. */
    updated() { f[UPDATED] = f[DRAWN] = now(); },
    drawn() { f[DRAWN] = now(); },
    summary,
    /** For the console, tests and the panel: the summary, and the last stutters one by one. */
    report: () => ({ ...summary(), last: [...last] }),
  };
}
