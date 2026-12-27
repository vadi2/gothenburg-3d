// The river by ferry, on foot or with the bike: down the gangway while one lies at the pontoon, over the water, and off at the other side.
// boats.js moves the ferries by its timetable and ferries/gates.js opens them. Here a ferry becomes something to stand on: ctx.blockedAt, ctx.heightAt and
// ctx.roofAt know it while the player is near, and after every move of it the player is carried along, with bike and camera. The deck stays level: no seasickness.
import { DECK, DOOR, HALL_ROOF, HALF_LENGTH, SILL, FLAP, over, solid, underRoof } from '../ferries/model.js';
import { LEAVE, OPENING, openness } from '../ferries/gates.js';
import { createFerryPanel } from '../ui/ferry-panel.js';
import { addPassengers } from '../ferries/passengers.js';

const FEEL = 60;      // m: a ferry nearer than this counts for walls and heights
const NEAR = 40;      // m from a gangway: here the panel says when the next one leaves
const WALKABLE = 0.95; // of the way open: from here on one can pass
const STEP_BACK = 3;  // m/s with which whoever stands in the gate is moved aside as it closes
const INSIDE = 13.3;  // m from the middle of the ship: clear of the gate, also with a bike
const FADE = 280;     // ms
const SHUT = { kind: 'water' }; // stops the bike, but not the camera's view
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export default {
  name: 'ferry-ride',
  order: 61, // right after the boats, which must have moved
  init(ctx) {
    const { boats, player, bridges } = ctx;
    if (!boats?.ferries.length || !bridges?.pierAt) return;
    const { ferries, period } = boats, deck = boats.level + DECK;

    // ---------- Where they lie, and how far the gangway reaches
    ferries.forEach((_, ferry) => [0, 1].forEach((end) => {
      const b = boats.berthed(ferry, end), s = end ? 1 : -1;
      const pier = (x, d) => { const w = world(b, x, s * d); return bridges.pierAt(w.x, w.z); };
      for (let d = SILL; d < SILL + 6; d += 0.05) {
        if ([-DOOR, 0, DOOR].some((x) => pier(x, d) === null || pier(x, d + 1.5) === null)) continue;
        const tip = d + 1, y = pier(0, tip); // over the kerb of the pontoon
        boats.berths.push({ ferry, end, stage: boats.stages[ferry][end], long: tip - SILL, rise: y + FLAP.drop - deck, y, ...world(b, 0, s * (tip + 1)), heading: b.heading + (end ? 0 : Math.PI) });
        return;
      }
      console.warn(`[ferry-ride] no pontoon where ferry ${ferry} ends at ${boats.stages[ferry][end]}`);
    }));
    const berthOf = (ferry, end) => boats.berths.find((q) => q.ferry === ferry && q.end === end);

    // ---------- A ferry as something to stand on
    let near = [], away = false; // the ferries round the player; away: someone looks for a street, and a ferry is none
    const local = {};
    /** x, z as seen from ferry b: m to its left side and towards its bow. */
    function onto(b, x, z) {
      const dx = x - b.x, dz = z - b.z, sin = Math.sin(b.heading), cos = Math.cos(b.heading);
      local.x = dx * cos - dz * sin; local.z = dx * sin + dz * cos;
      return local;
    }
    const openEnd = (b) => (b.at !== null && openness(b) > WALKABLE && berthOf(ferries.indexOf(b), b.at) ? (b.at ? 1 : -1) : 0);
    /** How far along the open gangway of b the spot in `local` is, 0 to 1, or -1. */
    function gangwayAt(b) {
      const end = Math.abs(local.x) < DOOR && Math.abs(local.z) >= SILL ? openEnd(b) : 0;
      if (!end || local.z * end < 0) return -1;
      const q = (local.z * end - SILL) / berthOf(ferries.indexOf(b), b.at).long;
      return q < 1 ? q : -1;
    }
    /** The ferry under x, z, its gangway included, with the height there; or null. */
    const found = { b: null, y: 0 };
    function under(x, z) {
      if (ctx.mode !== 'ride' || ctx.placing || away) return null;
      for (const b of near) {
        if (Math.abs(x - b.x) > 22 || Math.abs(z - b.z) > 22) continue;
        onto(b, x, z);
        const q = gangwayAt(b);
        if (q < 0 && !over(local.x, local.z)) continue;
        found.b = b;
        found.y = q < 0 ? deck : deck + berthOf(ferries.indexOf(b), b.at).rise * q - FLAP.drop * Math.max(0, (q - FLAP.from) / (1 - FLAP.from));
        return found;
      }
      return null;
    }
    const { blockedAt, heightAt, spawnOnRoad } = { blockedAt: ctx.blockedAt, heightAt: ctx.heightAt, spawnOnRoad: player.spawnOnRoad };
    ctx.blockedAt = (x, z) => {
      const on = near.length ? under(x, z) : null;
      if (!on) return blockedAt(x, z);
      return over(local.x, local.z) && solid(local.x, local.z, openEnd(on.b)) ? SHUT : null;
    };
    ctx.heightAt = (x, z, y) => (near.length ? under(x, z)?.y : undefined) ?? heightAt(x, z, y);
    const roof = { under: deck + HALL_ROOF.under, top: deck + HALL_ROOF.top };
    ctx.addRoof((x, z) => (near.length && under(x, z) && underRoof(local.x, local.z) ? roof : null));
    player.spawnOnRoad = (...where) => { away = true; try { spawnOnRoad(...where); } finally { away = false; } };

    // ---------- Aboard
    const was = ferries.map((b) => ({ x: b.x, z: b.z, heading: b.heading })); // where they lay in the last frame
    const settle = () => ferries.forEach(({ x, z, heading }, i) => Object.assign(was[i], { x, z, heading }));
    let aboard = null, sailed = false; // the ferry the player is on, and whether it has crossed since

    function board() {
      const p = player.position;
      const i = ctx.mode !== 'ride' || Math.abs(p.y - deck) > 1.5 ? -1 : was.findIndex((b) => { onto(b, p.x, p.z); return over(local.x, local.z); });
      if (ferries[i] !== aboard) { aboard = ferries[i] ?? null; sailed = false; }
      if (aboard && aboard.at === null) sailed = true;
      return i;
    }
    /** Nobody is left standing in the gate: aside, aboard or ashore. */
    function clearGate(dt) {
      const p = player.position;
      for (const b of near) {
        if (b.at === null || openEnd(b)) continue;
        const s = b.at ? 1 : -1, berth = berthOf(ferries.indexOf(b), b.at), { x, z } = onto(b, p.x, p.z), e = z * s;
        if (!berth || Math.abs(x) > DOOR + 0.3 || e < INSIDE + 0.4 || e > SILL + berth.long) continue;
        const to = e < HALF_LENGTH + 0.2 ? Math.max(INSIDE, e - STEP_BACK * dt) : Math.min(SILL + berth.long + 0.1, e + STEP_BACK * dt);
        const w = world(b, x, to * s);
        player.carry({ x: p.x, z: p.z, heading: 0 }, { ...w, heading: 0 });
        p.y = to > HALF_LENGTH ? Math.max(p.y, berth.y) : deck;
      }
    }

    // ---------- Who does not want to wait
    /** s until ferry i takes someone aboard at that end, and until it leaves if it already does. */
    function next(i, end) {
      const b = ferries[i], dwell = boats.dwells[i], run = period / 2 - dwell;
      if (b.at === end) return b.left > LEAVE + 1 ? { here: true, left: b.left } : { here: false, left: b.left + period - dwell };
      if (b.at !== null) return { here: false, left: b.left + run };
      return { here: false, left: b.to === end ? b.left : b.left + dwell + run };
    }
    const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });
    let hurrying = false;
    async function hurry() {
      const plan = panel.offer;
      if (hurrying || !plan || ctx.covered || ctx.loading.active) return;
      hurrying = true;
      try {
        panel.dark(true);
        await pause(FADE);
        if (aboard && aboard === plan.ferry && plan.far) await cross(aboard, plan.wait());
        else boats.update(Math.max(0, plan.wait())); // who is aboard is carried along in the next frame
      } finally { panel.dark(false); hurrying = false; }
    }
    /** The other side at once: what stands there is built first, and that takes a few steps of the game. */
    async function cross(b, wait) {
      const p = player.position, { x, z } = onto(b, p.x, p.z), h = player.heading - b.heading, then = boats.time.value + wait;
      await ctx.arrive(() => {
        boats.update(then - boats.time.value);
        settle(); // the player is put there, not carried
        const w = world(b, x, z);
        player.spawn(w.x, w.z, b.heading + h, deck);
        look();
      });
    }

    // ---------- In words
    function offer() {
      if (aboard) {
        const b = aboard, i = ferries.indexOf(b), [here, there] = b.at === null ? [1 - b.to, b.to] : [b.at, 1 - b.at], names = boats.stages[i];
        if (b.at === null) return { what: 'crossing', stage: names[there], left: b.left + OPENING, ferry: b, far: true, wait: b.left > 25 ? () => b.left - 9 : null };
        const wait = b.left > LEAVE + 3 && b.since > 3 ? () => b.left - LEAVE - 0.2 : null;
        return { what: sailed ? 'arrived' : 'aboard', stage: names[here], to: names[there], left: b.left, ferry: b, wait };
      }
      const p = player.position;
      let best = null, dist = NEAR;
      for (const q of boats.berths) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < dist) { dist = d; best = q; } }
      if (!best) return null;
      const lines = new Map();
      for (const q of boats.berths) {
        if (q.stage !== best.stage) continue;
        const to = boats.stages[q.ferry][1 - q.end], n = { to, ...next(q.ferry, q.end) }, had = lines.get(to);
        if (!had || (n.here && !had.here) || (n.here === had.here && n.left < had.left)) lines.set(to, n);
      }
      const rows = [...lines.values()], to = boats.stages[best.ferry][1 - best.end], mine = lines.get(to);
      const soonest = () => Math.min(...boats.berths.filter((q) => q.stage === best.stage && boats.stages[q.ferry][1 - q.end] === to).map((q) => next(q.ferry, q.end)).map((n) => (n.here ? 0 : n.left)));
      return { what: 'ashore', stage: best.stage, rows, ferry: null, wait: mine.here || mine.left < 6 ? null : () => soonest() + 0.5 };
    }
    const panel = createFerryPanel(ctx, hurry);

    // ---------- Every frame
    let since = 1;
    function look() { near = ferries.filter((b) => Math.hypot(b.x - player.position.x, b.z - player.position.z) < FEEL); }
    ctx.onUpdate((dt) => {
      const i = board();
      if (aboard) player.carry(was[i], aboard);
      settle();
      look();
      if (ctx.mode === 'ride' && near.length) clearGate(dt);
      if ((since += dt) > 0.2) { since = 0; panel.show(ctx.mode === 'ride' ? offer() : null); }
    });
    addPassengers(ctx, ferries, deck);

    ctx.ferry = {
      get aboard() { return aboard; },
      /** On a ferry or its gangway: what is drawn there is what ctx.heightAt says. */
      deckAt: (x, z) => near.length > 0 && under(x, z) !== null,
      /** Where no rain falls: under the roof of a ferry nearby. */
      sheltered: (x, z) => near.some((b) => { onto(b, x, z); return underRoof(local.x, local.z); }),
      /** The same for the shader of the rain: x, z, sine and cosine of the heading into `out`; returns the height of the roof, or null without a ferry nearby. */
      hall(out) {
        const p = player.position, away = (b) => Math.hypot(b.x - p.x, b.z - p.z), b = near.reduce((q, r) => (!q || away(r) < away(q) ? r : q), null);
        if (!b) return null;
        out.set(b.x, b.z, Math.sin(b.heading), Math.cos(b.heading));
        return roof.top;
      },
      /** Where one would stand ashore instead, or null for whoever is not aboard: the ferry will be elsewhere by then (quality.js). */
      ashore() {
        if (!aboard) return null;
        const q = berthOf(ferries.indexOf(aboard), aboard.at ?? aboard.to) ?? boats.berths[0];
        return { x: q.x, z: q.z, heading: wrap(q.heading) };
      },
    };
  },
};

/** Where x, z of ferry b lies in the world. */
function world(b, x, z) {
  const sin = Math.sin(b.heading), cos = Math.cos(b.heading);
  return { x: b.x + x * cos + z * sin, z: b.z - x * sin + z * cos };
}
