// Time for work that goes on while the player rides: placing trees, matching shops, building kerbs around the corner.
// A dozen features do that in the first seconds. All of them share one allowance per frame, or together they
// take the time of several frames, and a slow frame would hand each of them even more.
// Behind the loading screen (loading.js) nothing is drawn, so there they get RUSH.
//
//   ctx.onUpdate(() => { if (!done) done = ctx.spare(() => steps.next().done); });
const LEAST = 8, MOST = 100, RUSH = 200; // ms per frame
const QUICK = 0.2, BATCH = 16; // behind the loading screen reading the clock would cost more than small steps do: while they take less than QUICK ms together, twice as many go before the next look, up to BATCH
const TURN = 3, PATIENT = 10; // ms, frames; see turn()
const SHARE = 0.5;           // of what the rest of a frame takes, on machines whose frames are slow anyway: they must not wait forever

let waits = false;
/** For a generator that waits for others: while (!there) { waiting(); yield; }. Ends the turn; without it the feature would ask again and again until its time is up. */
export function waiting() { waits = true; }

/** For a generator: data = yield* layersOf(ctx, ['roads'], { extra: what to do without it }). A layer that does not come ends the work, unless it is an extra. */
export function* layersOf(ctx, names, extras = {}) {
  let data = null, lost = null;
  const get = async (name) => [name, await ctx.load(name).catch((err) => { if (!(name in extras)) throw err; console.warn(`[data] going on without ${name}:`, err.message); return extras[name]; })];
  Promise.all([...names, ...Object.keys(extras)].map(get)).then((list) => { data = Object.fromEntries(list); }, (err) => { lost = err; });
  while (!data && !lost) { waiting(); yield; }
  if (lost) throw lost;
  return data;
}

/** hurried(): is the city hidden behind the loading screen? */
export function createSpareTime(hurried = () => false) {
  let left = 0, asked = 0, expected = 1, start = Infinity, spent = 0, looked = 0, pressed = false;
  const refused = new Map(); // who -> frames in a row
  const rest = [0, 0, 0]; // ms the last frames took without the work done here, or that work would earn itself more time

  /** What the feature that asks now may use: its part of what is left, so what others leave over is passed on. */
  function part(weight = 1) {
    asked += weight;
    return (left * weight) / (Math.max(0, expected - asked) + weight);
  }
  return {
    /** Once per frame, before anyone asks. */
    frame() {
      const now = performance.now();
      rest.shift();
      rest.push(Math.max(0, now - start - spent));
      start = now;
      spent = 0;
      looked = 0;
      pressed = false;
      // The shortest of three: a hiccup, or the slow frames in which the city starts, are no reason for another.
      left = hurried() ? RUSH : Math.min(MOST, Math.max(LEAST, Math.min(...rest) * SHARE));
      expected = asked;
      asked = 0;
    },
    /**
     * May this feature look anew at what is near in this frame? The first always, others only shortly after it: all of them do that every few
     * metres, and together when the camera comes down. Who has waited PATIENT frames gets a turn all the same, but only one of them per frame.
     */
    turn(who) {
      const now = performance.now(), waited = refused.get(who) ?? 0, late = waited >= PATIENT && !pressed;
      const yes = hurried() || !looked || now - looked < TURN || late;
      pressed ||= late;
      looked ||= now;
      refused.set(who, yes ? 0 : waited + 1);
      return yes;
    },
    /** ms of work done here since frame(). */
    spent: () => spent,
    /** Calls step() until it returns true (finished), waits for others or the time is up. Returns whether it finished. weight: 2 gets twice the time of 1. */
    spare(step, weight) {
      const until = part(weight);
      const t = performance.now(), most = hurried() ? BATCH : 1;
      let finished = false, used = 0, many = 1;
      waits = false;
      while (!finished && !waits && used < until) {
        const before = used;
        for (let i = 0; i < many && !finished && !waits; i++) finished = step();
        used = performance.now() - t;
        many = used - before < QUICK ? Math.min(2 * many, most) : 1;
      }
      left -= used;
      spent += used;
      return finished;
    },
  };
}
