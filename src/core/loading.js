// Everything the city still waits for, in one place. The loading screen stays up until nothing is left (main.js), so that
// no tree, kerb or texture arrives while the player looks on. What is known here by itself:
//   - every download on this page: fetch() is counted, byte by byte
//   - every building step done with ctx.spare(), and every job given to ctx.later()
//   - work handed to ctx.background(name, promise), at any time: use it for a worker or a promise of your own
//   - ctx.waitFor(name, () => boolean): true as long as something is still to come
// While loading, the game is run without drawing it. The same is done, shorter, after a jump to a far place (settle).
//
// Nothing here may stop the game for good: a download that has been silent for SILENT is given up, and when nothing at all
// has moved for STILL the game starts with what there is and says in the console what it stopped waiting for.
const SILENT = 30_000;   // ms without a byte: this download is given up
const STILL = 60_000;    // ms in which nothing at all moved; a worker may be busy for long on a slow machine
const MOST = 400_000;    // ms for one settling, however busy it is: only against something that never gets done
const SLICE = 50;        // ms of work between two breaths, so that the bar can move
const CALM = 20;         // rounds in a row in which nothing happened
const STEP = 0.1;        // s of the game per round: what looks around "twice a second" gets its turn

export function createLoading() {
  const downloads = new Map(), pending = new Map(), watched = [];
  const state = { bytes: 0, work: 0, doing: '', active: true };
  let moved = performance.now(), turn = moved, worked = 0, ids = 0;
  const stir = () => { moved = performance.now(); };

  // ---------- Downloads
  const plain = window.fetch.bind(window);
  async function counted(input, init = {}) {
    const id = ++ids, stop = new AbortController(), url = String(input?.url ?? input);
    let last = performance.now();
    init.signal?.addEventListener('abort', () => stop.abort(init.signal.reason));
    const watch = setInterval(() => { if (performance.now() - last > SILENT) stop.abort(new Error(`${url}: no answer for ${SILENT / 1000} s`)); }, 1000);
    const over = () => { clearInterval(watch); downloads.delete(id); stir(); };
    downloads.set(id, url.split('/').pop());
    try {
      const answer = await plain(input, { ...init, signal: stop.signal });
      last = performance.now(); stir();
      if (!answer.body) { over(); return answer; }
      const reader = answer.body.getReader();
      const body = new ReadableStream({
        async pull(to) {
          try {
            const { done, value } = await reader.read();
            last = performance.now(); stir();
            if (done) { to.close(); setTimeout(over, 0); return; } // whoever reads it has had time to begin with it
            state.bytes += value.length;
            to.enqueue(value);
          } catch (err) { over(); to.error(err); }
        },
        cancel(why) { over(); return reader.cancel(why); },
      }, { highWaterMark: Infinity }); // to the end, also if nobody reads it (a page that was not found)
      return new Response(body, { status: answer.status, statusText: answer.statusText, headers: answer.headers });
    } catch (err) { over(); throw err; }
  }
  window.fetch = counted;

  // ---------- Other work
  const channel = new MessageChannel(), turns = [];
  channel.port1.onmessage = () => turns.shift()?.();
  /** Lets the browser paint and answer, once SLICE is used up. Not with a timer or a frame: a tab in the background gets few of those. */
  function breath() {
    if (performance.now() - turn < SLICE) return Promise.resolve();
    return new Promise((r) => { turns.push(() => { turn = performance.now(); r(); }); channel.port2.postMessage(0); });
  }
  function wait(name, promise) {
    const id = ++ids, over = () => { pending.delete(id); stir(); };
    pending.set(id, name);
    promise.then(over, over);
  }
  const waiting = () => [...new Set([...downloads.values(), ...pending.values(), ...watched.filter((w) => w.busy()).map((w) => w.name)])];

  /** Resolves with the promise's value, or rejects when nothing at all has moved for STILL: neither this nor anything else. */
  function limited(name, promise) {
    return new Promise((resolve, reject) => {
      const timer = setInterval(() => { if (performance.now() - moved > STILL) reject(new Error(`${name}: still not there, going on without it`)); }, 1000);
      promise.then(resolve, reject).finally(() => { clearInterval(timer); stir(); });
    });
  }

  /**
   * Runs the game, unseen, until nothing is left to do. round(dt): one step of the game; onRound() is called after each.
   * Returns what it stopped waiting for: nothing, normally. quietly: no word about that in the console.
   */
  async function settle(round, { calm = CALM, onRound, most = MOST, quietly = false } = {}) {
    const start = performance.now();
    stir();
    for (let quiet = 0; quiet < calm;) {
      worked = 0;
      const things = round(STEP), left = waiting();
      if (worked > 1) stir();
      quiet = left.length || worked > 1 || things ? 0 : quiet + 1;
      onRound?.(quiet / calm);
      if (left.length && worked <= 1) await new Promise((r) => { setTimeout(r, 10); }); // others are at work
      else await breath();
      const now = performance.now();
      if (now - moved > STILL || now - start > most) {
        const names = left.length ? left : [state.doing || 'something'];
        if (!quietly) console.warn(`[loading] started without waiting any longer for: ${names.join(', ')}`);
        return names;
      }
    }
    return [];
  }

  return Object.assign(state, {
    breath, wait, limited, settle, waiting,
    watch(name, busy) { watched.push({ name, busy }); },
    /** Work of `ms` was done, for `name`. */
    did(name, ms, finished) {
      state.work += ms;
      worked += ms;
      if (ms > 1 && name) state.doing = name;
      if (!finished) worked += 2; // it goes on
    },
    /** For work in small steps that does not go through spare(): there is more to come. */
    more() { worked += 2; },
    stir,
  });
}
