// Cars, vans and buses give way to trams: they stop before a tram on their way, and nobody drives through one. Watches the traffic for six minutes
// of game time where streets and tracks share the ground or cross. Until 22 December 68 vehicles in six minutes had a tram around them.
// Draws nothing. Build first (npm run build). Usage: node tests/cars-and-trams.mjs
// run-all: 45 s
import { cityPage } from './lib/city-page.mjs';

const PLACES = [[0, 0], [-200, 160], [600, 800], [-650, 800]], SECONDS = 90;
// Two in a jam that wait for each other are told apart by the tram: after a minute it goes on, whatever stands there (PATIENCE in trams.js).
// On 25 December that was one vehicle in 14 minutes, against 11 in six where cars did not look out for trams (but trams for cars).
const INSIDE = 5, MET = 1; // MET: proof that there was something to see. 49 to 77 on a fresh page, 10 and 37 after other tests, when the trams are elsewhere
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

let city;
try {
  city = await cityPage({ looks: false });
  const r = await city.page.evaluate(async ({ PLACES, SECONDS }) => {
    const { ctx, land } = window.__game, inside = [], met = new Map(), went = new Set();
    const pause = () => new Promise((q) => { setTimeout(q, 0); });
    let looks = 0, found = 0; // is a tram there where one is?
    for (const [px, pz] of PLACES) {
      land(px, pz);
      const caught = new Set();
      for (let i = 0; i < SECONDS * 20 + 200; i++) {
        ctx._update(0.05);
        if (i % 50 === 0) await pause();
        if (i < 200 || i % 4) continue; // the first ten seconds everybody finds a place
        for (const t of ctx.trams.list) for (const c of t.cars) if (c.visible && c.depth < 3) { looks++; if (ctx.trams.at(c.x, c.z)) found++; }
        for (const v of ctx.traffic.vehicles) {
          if (v.gone || v.heading === null || !ctx.trams.at(v.x, v.z, 8)) continue;
          const first = met.get(v) ?? { x: v.x, z: v.z };
          met.set(v, first);
          if (Math.hypot(v.x - first.x, v.z - first.z) > 5) went.add(v);
          if (!ctx.trams.at(v.x, v.z, 0.3) || caught.has(v)) continue;
          caught.add(v);
          inside.push(`${v.x.toFixed(0)} ${v.z.toFixed(0)}`);
        }
      }
    }
    return { inside, met: went.size, looks, found };
  }, { PLACES, SECONDS });
  check('the trams are found where they are', r.looks > 100 && r.found === r.looks, `${r.found} of ${r.looks}`);
  check('cars meet trams', r.met >= MET, `${r.met} drove past within 8 m of one, at least ${MET}`);
  check('nobody drives through a tram', r.inside.length <= INSIDE, `${r.inside.length}, at most ${INSIDE}${r.inside.length ? `: ${r.inside.slice(0, 20).join(', ')}` : ''}`);
  // From the air their shadows are drawn in every frame, all others four times a second (src/core/sun-shadow.js, tests/kept-shadows.mjs).
  const late = await city.page.evaluate(() => {
    const out = [], kinds = { cars: /^traffic-/, trams: /^(old-)?trams/, cyclists: /^cyclists/ }, all = [];
    window.__game.ctx.scene.traverse((o) => { if (o.isInstancedMesh && o.castShadow && o.userData.cascade === undefined) all.push(o); });
    for (const [kind, name] of Object.entries(kinds)) {
      const theirs = all.filter((o) => name.test(o.name)), copies = (o) => o.children.filter((c) => c.userData.cascade !== undefined);
      if (!theirs.length) out.push(`no ${kind}`);
      for (const o of theirs) if (copies(o).length !== 2 || copies(o).some((c) => c.layers.mask !== 8)) out.push(o.name);
    }
    return out;
  });
  check('the shadows of cars, trams and cyclists follow them in every frame', !late.length, late.join(', ') || 'none is late');
  const errors = await city.errors();
  check('no errors', !errors.length, errors.slice(0, 5).join(' | ') || 'none');
} finally { await city?.close(); }
process.exit(failed ? 1 : 0); // the page that run-all.mjs lends would keep it waiting
