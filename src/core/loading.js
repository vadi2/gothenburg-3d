// Everything the city still waits for, in one place. The loading screen stays up until nothing is left (main.js), so that
// no tree, kerb or texture arrives while the player looks on. What is known here by itself:
//   - every download on this page: fetch() is counted, byte by byte
//   - every building step done with ctx.spare(), and every job given to ctx.later()
//   - work handed to ctx.background(name, promise), at any time: use it for a worker or a promise of your own
//   - ctx.waitFor(name, () => boolean): true as long as something is still to come
// While loading, the game is run without showing it (first-draws.js draws a little, unseen). The same is done, shorter, after a jump to a far place (settle).
//
// Nothing here may stop the game for good: a download that has been silent for SILENT is given up, and when nothing at all
// has moved for STILL the game starts with what there is and says in the console what it stopped waiting for.
const SILENT = 30_000;   // ms without a byte: this download is given up
const STILL = 60_000;    // ms in which nothing at all moved, though this page had its turns; a worker may be busy for long on a slow machine
const NEXT = 10_000;     // ms of that for the next one, when another that was waited for since the same moment has just been given up: something moved in between, and what it waited for may be on its way
const BUSY = 20_000;     // ms: the page was busy itself if its turn comes this late, not just slow. What the game waits for could not arrive meanwhile, so that is no stillness
const EXCUSED = 120_000; // ms of that at most, until something moves: a hidden tab may get one timer a minute, and is not busy
const MOST = 700_000;    // ms for one settling, however busy it is: only against something that never gets done. A slow machine with much else to do has taken 480 s, and lost its yards at 400
const SLICE = 50;        // ms of work between two breaths, so that the bar can move
const CALM = 20;         // rounds in a row in which nothing happened
const TIDY = 3000;       // ms at most for the browser to clear up what loading left behind: 600 as a rule, 2500 if it takes three rounds (below)
const SLOW = 0.04;       // or this share of the time loading took, if that is more
const SCRAP = 16 * 2 ** 20, SCRAPS = 64; // bytes, and how many: these make it do so (16 did not, 32 did)
const AGAIN = 300;       // ms without effect until they are made anew, or as long as it took to make them
const STEP = 0.1;        // s of the game per round: what looks around "twice a second" gets its turn

function createLoading() {
  const downloads = new Map(), pending = new Map(), watched = [], told = new Set();
  const state = { work: 0, doing: '', active: true, stopped: false }; // stopped: for good, whoever takes a breath never comes back
  let moved = performance.now(), turn = moved, worked = 0, ids = 0, heard = 0, end = 0, excused = 0, lost = NaN; // lost: since when the last one that was given up had been waited for
  const stir = () => { moved = performance.now(); excused = 0; };
  /** The time now. A long wait for this turn, which was due soon after `from`, is not counted as stillness. */
  const turned = (from) => {
    const now = performance.now(), late = now - from > BUSY ? Math.min(now - from, EXCUSED - excused) : 0;
    moved = Math.min(now, moved + late);
    excused += late;
    return now;
  };

  // ---------- Downloads
  const plain = window.fetch.bind(window);
  async function counted(input, init = {}) {
    const id = ++ids, stop = new AbortController(), url = String(input?.url ?? input);
    let last = performance.now();
    init.signal?.addEventListener('abort', () => stop.abort(init.signal.reason));
    // The browser fetches a few at a time: while others still arrive, this one may only be waiting for its turn.
    const watch = setInterval(() => { if (performance.now() - Math.max(last, heard) > SILENT) stop.abort(new Error(`${url}: no answer for ${SILENT / 1000} s`)); }, 1000);
    const over = () => { clearInterval(watch); downloads.delete(id); stir(); };
    downloads.set(id, url.split('/').pop());
    try {
      const answer = await plain(input, { ...init, signal: stop.signal });
      last = heard = performance.now(); stir();
      if (!answer.body) { over(); return answer; }
      const reader = answer.body.getReader();
      const body = new ReadableStream({
        async pull(to) {
          try {
            const { done, value } = await reader.read();
            last = heard = performance.now(); stir();
            if (done) { to.close(); setTimeout(over, 0); return; } // whoever reads it has had time to begin with it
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
    return performance.now() - turn < SLICE && !state.stopped ? Promise.resolve() : pass();
  }
  /** The same at once. */
  function pass() {
    if (state.stopped) return new Promise(() => {});
    return new Promise((r) => { turns.push(() => { if (state.stopped) return; turn = performance.now(); r(); }); channel.port2.postMessage(0); });
  }
  function wait(name, promise) {
    const id = ++ids, over = () => { pending.delete(id); stir(); };
    pending.set(id, { name, promise });
    promise.then(over, over);
  }
  const waiting = () => [...new Set([...downloads.values(), ...[...pending.values()].map((p) => p.name), ...watched.filter((w) => !w.lost && w.busy()).map((w) => w.name)])];

  /** Resolves with the promise's value, or rejects when nothing at all has moved for STILL, neither this nor anything else, since `since` or later. */
  function limited(name, promise, since = performance.now()) {
    return new Promise((resolve, reject) => {
      let last = performance.now();
      const timer = setInterval(() => {
        last = turned(last + 1000); // when it was due
        if (last - Math.max(moved, since) < (since === lost ? NEXT : STILL)) return;
        lost = since;
        clearInterval(timer);
        for (const [id, p] of pending) if (p.promise === promise) pending.delete(id); // settle() need not wait for it again
        reject(new Error(`${name}: still not there, going on without it`));
      }, 1000);
      promise.then(resolve, reject).finally(() => { clearInterval(timer); stir(); });
    });
  }

  /**
   * Runs the game, unseen, until nothing is left to do. round(dt): one step of the game; onRound(calmness) is called after each:
   * 0 while there is work, rising to 1 as nothing happens; back to 0 if something does.
   * Returns what it stopped waiting for: nothing, normally. That is said in the console, and nobody waits for it a second time;
   * quietly: neither of the two. All the settlings of a start share MOST.
   */
  async function settle(round, { calm = CALM, onRound, most, quietly = false } = {}) {
    const until = most ? performance.now() + most : (end ||= performance.now() + MOST);
    stir();
    for (let quiet = 0; quiet < calm;) {
      if (state.stopped) await pass();
      const began = performance.now();
      worked = 0;
      round(STEP);
      const left = waiting();
      if (worked > 1) stir();
      quiet = left.length || worked > 1 ? 0 : quiet + 1;
      onRound?.(quiet / calm);
      if (left.length && worked <= 1) await new Promise((r) => { setTimeout(r, 10); }); // others are at work
      else if (quiet === calm - 1) await new Promise((r) => { setTimeout(r); }); // is it really quiet? A timer may be due. Once: a hidden tab gets one a second
      else if (quiet) await pass();
      else await breath();
      const now = turned(began);
      if (now - moved > STILL || now > until) {
        const names = left.length ? left : [state.doing || 'something'];
        if (!quietly) {
          const news = names.filter((n) => !told.has(n));
          if (news.length) console.warn(`[loading] started without waiting any longer for: ${news.join(', ')}`);
          news.forEach((n) => told.add(n));
          pending.clear();
          for (const w of watched) w.lost ||= w.busy();
        }
        return names;
      }
    }
    return [];
  }

  // ---------- Clearing up
  let old = {}, cleared = false;
  const clearing = new FinalizationRegistry(() => { cleared = true; }); // out here: a registry nobody holds says nothing
  /**
   * Building the city leaves 150 MB of rubbish. The browser clears it up when it likes, and in the first second of play that made five
   * frames of 0.2 s in a row. So have it done now. `old` tells when: having been here from the start, it goes only with the large clearing up,
   * not with the small ones that happen all the time. One that was under way already lets it be, as it was still in use when that
   * looked; the next comes only if more is thrown away. So if the scraps have no effect, all are dropped and made again. TIDY or SLOW ends the wait.
   */
  async function tidy() {
    const from = performance.now(), most = Math.max(TIDY, SLOW * from);
    clearing.register(old, null);
    old = null;
    const scraps = []; // never written to, so they take hardly any real memory. All kept: one thrown away at once goes with a small clearing up, and the large one never comes
    const how = state.tidying = { ms: 0, rounds: 1, scraps: 0, noRoom: 0 }; // for the test to tell
    let begun = from, full = 0; // when this round began, and when it had all its scraps
    while (!cleared && performance.now() - from < most) {
      const now = performance.now();
      if (!full) {
        try { scraps.push(new ArrayBuffer(SCRAP)); how.scraps++; } catch { how.noRoom++; full = now; }
        if (scraps.length === SCRAPS) full = now;
      } else if (now - full > Math.max(AGAIN, full - begun)) { scraps.length = full = 0; begun = now; how.rounds++; }
      await new Promise((r) => { setTimeout(r, 5); });
    }
    how.ms = Math.round(performance.now() - from);
    return cleared;
  }

  return Object.assign(state, {
    /** Has nothing been given up? If something has, it may still be at work. */
    complete: () => !told.size && Number.isNaN(lost),
    tidy, breath, wait, limited, settle, waiting,
    watch(name, busy) { watched.push({ name, busy }); },
    /** Work of `ms` was done, for `name`. */
    did(name, ms, finished) {
      state.work += ms;
      worked += ms;
      if (ms > 1 && name) state.doing = name;
      if (!finished) worked += 2; // it goes on, or waits for others
    },
    /** For work in small steps that does not go through spare(): there is more to come. */
    more() { worked += 2; },
    stir,
  });
}

/** One for the page. index.html loads this file before the game, whose features begin to download as soon as they are read. None without a page: some tests read a feature's shapes in Node. */
export const loading = globalThis.window ? createLoading() : null;
