// Eriksberg's old slipway in the game itself: a bike rides down it, stops at its wall and at the pier, and no pavement of the street runs into it.
// Without a browser: eriksberg-slipway.mjs. Build first (npm run build). Usage: node tests/eriksberg-slipway-city.mjs
// run-all: 20 s
import { SLOPE_HOLE } from '../src/bridges/eriksberg-slipway.js';
import { cityPage } from './lib/city-page.mjs';

let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
let city;
try {
  city = await cityPage({ x: -3322, z: 955 });
  const r = await city.page.evaluate(async (hole) => {
    const { ctx, player, land } = window.__game;
    const ride = (x, z, heading, seconds) => {
      player.spawn(x, z, heading);
      player.autopilot = { throttle: 1, steer: 0 };
      const way = [];
      for (let i = 0; i < seconds * 20; i++) { ctx._update(0.05); way.push([player.position.x, player.position.y, player.position.z, Math.abs(player.model.rotation.x)]); }
      player.autopilot = null;
      return { end: way.at(-1).slice(0, 3), tilt: Math.max(...way.map((w) => w[3])) };
    };
    land(-3322, 955);
    const down = ride(-3310, 962, 0, 14), wall = ride(-3331, 1000, -Math.PI / 2, 5), pier = ride(-3309, 1000, Math.PI / 2, 5);
    const inside = (x, z) => { let c = false; for (let i = 0, j = hole.length - 2; i < hole.length; j = i, i += 2) if ((hole[i + 1] > z) !== (hole[j + 1] > z) && x < ((hole[j] - hole[i]) * (z - hole[i + 1])) / (hole[j + 1] - hole[i + 1]) + hole[i]) c = !c; return c; };
    let paved = 0; // pavements and kerbs over the slope
    for (let x = -3341; x < -3300; x += 0.25) for (let z = 958; z < 1024; z += 0.25) if (inside(x, z) && ctx.streetDetails.pavedAt(x, z) > 0) paved++;
    const heights = [[-3319, 1000], [-3298, 1000], [-3344, 1000]].map(([x, z]) => ctx.heightAt(x, z));
    land(-3322, 955);
    return { down, wall, pier, paved, heights, drawn: !!ctx.scene.getObjectByName('bridge-structure') };
  }, SLOPE_HOLE);
  const [slope, deck, street] = r.heights, at = (p) => p.map((v) => v.toFixed(1)).join(', ');
  check('the slope lies below the pier and the street', slope < deck - 0.5 && slope < street - 0.5, at(r.heights));
  check('a bike rides down it', r.down.end[2] > 1005 && r.down.end[1] < -0.9, at(r.down.end));
  check('the wall below the street stops it', r.wall.end[0] > -3335.6 && r.wall.end[0] < -3331.5, at(r.wall.end));
  check('the edge of the pier stops it', r.pier.end[0] < -3303.9 && r.pier.end[0] > -3308.5, at(r.pier.end));
  check('it does not rear up against them', r.wall.tilt < 0.3 && r.pier.tilt < 0.3, `${r.wall.tilt.toFixed(2)}, ${r.pier.tilt.toFixed(2)} rad`);
  check('no pavement runs over the slope', !r.paved, `${r.paved} spots`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
