// Where a street crosses tram tracks no scrap of raised pavement lies between the rails or in the middle of the junction, and the corners beside them keep theirs.
// And rails run on without a step where a track leaves the street for a bed of its own, or for a bridge.
// Build first (npm run build). Usage: node tests/track-scraps.mjs
// run-all: 5 s
import { cityPage } from './lib/city-page.mjs';

// Each: where a scrap lay on 25 December, and a corner nearby that is really paved.
const PLACES = [
  { name: 'Järntorget', scraps: [[-715, 571], [-711, 574], [-706, 573]], corner: [-695, 573] },
  { name: 'Varbergsgatan', scraps: [[2142, 3021], [2144, 3028]], corner: [2149, 3026] },
  { name: 'Lindholmsallén', scraps: [[-1345, -491], [-1351, -484]], corner: [-1350, -495] },
];
// Where tracks leave the street. top: at the end of a bridge, the most that rails may lie above the asphalt or the deck, whichever is higher: those on the deck lie 0.10 to 0.14 m above it.
const ENDS = [
  { name: 'Mariaplan', at: [-1925, 890] },
  { name: 'the crossing by the stop in Kortedala', at: [3302, 538] },
  { name: 'the bridge over the Mölndalsån', at: [1554.2, 1089.7], top: 0.15 },
];
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

let city;
/** Lands at x,z and waits for every tile around it: its pieces are laid one after the other. */
const goTo = (x, z) => city.page.evaluate(async ([x, z]) => {
  const { ctx } = window.__game;
  window.__game.land(x, z);
  const laid = () => { const at = ctx.scene.getObjectByName('street-details').userData.laid; return !!at && Math.hypot(at.x - x, at.z - z) < 30; };
  for (let i = 0; i < 3000 && !laid(); i++) { ctx._update(0.02); if (i % 20 === 19) await new Promise((done) => { setTimeout(done, 0); }); }
  return laid();
}, [x, z]);
try {
  city = await cityPage();
  for (const { name, scraps, corner } of PLACES) {
    const laid = await goTo(...scraps[0]);
    const r = await city.page.evaluate(({ scraps, corner }) => {
      const { pavementAt } = window.__game.ctx.streetDetails;
      return { left: scraps.filter((q) => pavementAt(...q)), corner: !!pavementAt(...corner) };
    }, { scraps, corner });
    check(`${name}: the corner is paved`, laid && r.corner, corner.join(' '));
    check(`${name}: nothing raised between the tracks`, !r.left.length, r.left.length ? r.left.join('; ') : `${scraps.length} places`);
  }
  for (const { name, at, top } of ENDS) {
    const laid = await goTo(...at);
    const r = await city.page.evaluate(([x, z]) => {
      const { ctx } = window.__game, spots = new Map(), steps = [];
      let steepest = 0;
      let points = 0, highest = null;
      for (const m of ctx.scene.getObjectByName('street-details').children.flatMap((made) => made.children)) {
        if (m.name !== 'tram-rails') continue;
        const p = m.geometry.attributes.position;
        // How much they rise along each strip (two triangles, six points) that is longer than wide, but for what the ground does.
        for (let i = 0; i < p.count; i += 6) for (let a = 0; a < 6; a++) for (let b = 0; b < a; b++) {
          const [q, r] = [i + a, i + b].map((k) => ({ x: p.getX(k), z: p.getZ(k), y: p.getY(k) - ctx.heightAt(p.getX(k), p.getZ(k)) })), l = Math.hypot(q.x - r.x, q.z - r.z);
          if (l > 0.27 && Math.hypot(q.x - x, q.z - z) < 60) steepest = Math.max(steepest, Math.abs(q.y - r.y) / l);
        }
        for (let i = 0; i < p.count; i++) {
          const px = p.getX(i), y = p.getY(i), pz = p.getZ(i), off = Math.hypot(px - x, pz - z);
          if (off > 60) continue;
          points++;
          if (off < 1.5) highest = Math.max(highest ?? -1, y - Math.max(ctx.groundAt(px, pz) + 0.14, ctx.heightAt(px, pz)));
          const spot = `${Math.round(px * 100)},${Math.round(pz * 100)}`, before = spots.get(spot);
          if (before === undefined) spots.set(spot, y); else if (Math.abs(before - y) > 0.02) steps.push(`${px.toFixed(1)} ${pz.toFixed(1)}`);
        }
      }
      return { points, highest: highest && +highest.toFixed(3), steepest: +steepest.toFixed(3), steps: [...new Set(steps)] };
    }, at);
    check(`${name}: the rails have no step`, laid && r.points > 100 && !r.steps.length && r.steepest < 0.1 && (!top || (r.highest !== null && r.highest < top)), `${r.points} points, ${r.highest ?? '-'} m above the street, steepest ${r.steepest}, ${r.steps.length} steps: ${r.steps.slice(0, 6).join('; ')}`);
  }
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city?.close(); }
process.exit(failed ? 1 : 0);
