// Where a street crosses tram tracks no scrap of raised pavement lies between the rails or in the middle of the junction, and the corners beside them keep theirs.
// Build first (npm run build). Usage: node tests/track-scraps.mjs
// run-all: 5 s
import { cityPage } from './lib/city-page.mjs';

// Each: where a scrap lay on 25 December, and a corner nearby that is really paved.
const PLACES = [
  { name: 'Järntorget', scraps: [[-715, 571], [-711, 574], [-706, 573]], corner: [-695, 573] },
  { name: 'Varbergsgatan', scraps: [[2142, 3021], [2144, 3028]], corner: [2149, 3026] },
  { name: 'Lindholmsallén', scraps: [[-1345, -491], [-1351, -484]], corner: [-1350, -495] },
];
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

let city;
try {
  city = await cityPage();
  for (const { name, scraps, corner } of PLACES) {
    const r = await city.page.evaluate(async ({ scraps, corner }) => {
      const { ctx } = window.__game, [x, z] = scraps[0];
      window.__game.land(x, z);
      // Every tile around here must be there: its pieces are laid one after the other.
      const laid = () => { const at = ctx.scene.getObjectByName('street-details').userData.laid; return at && Math.hypot(at.x - x, at.z - z) < 30; }, { pavementAt } = ctx.streetDetails;
      for (let i = 0; i < 3000 && !laid(); i++) { ctx._update(0.02); if (i % 20 === 19) await new Promise((done) => { setTimeout(done, 0); }); }
      return { laid: laid(), left: scraps.filter((q) => pavementAt(...q)), corner: !!pavementAt(...corner) };
    }, { scraps, corner });
    check(`${name}: the corner is paved`, r.laid && r.corner, corner.join(' '));
    check(`${name}: nothing raised between the tracks`, !r.left.length, r.left.length ? r.left.join('; ') : `${scraps.length} places`);
  }
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city?.close(); }
process.exit(failed ? 1 : 0);
