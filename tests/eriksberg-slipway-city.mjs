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
    const down = ride(-3310, 962, 0, 14), wall = ride(-3331, 1009, -Math.PI / 2, 2.5), pier = ride(-3309, 1000, Math.PI / 2, 5);
    const wheels = ([x, z]) => { // m from the ground of the map to the lowest point of the drawn bike
      player.spawn(x, z, 0);
      for (let i = 0; i < 40; i++) ctx._update(0.05);
      player.model.updateMatrixWorld(true);
      return new ctx.THREE.Box3().setFromObject(player.model).min.y - ctx.heightAt(player.position.x, player.position.z);
    };
    const top = [[-3338, 982], [-3337.4, 992], [-3335.5, 1012]].map(wheels), bare = wheels([-3322, 985]); // on the wall beside the street, and on the slope
    const inside = (x, z) => { let c = false; for (let i = 0, j = hole.length - 2; i < hole.length; j = i, i += 2) if ((hole[i + 1] > z) !== (hole[j + 1] > z) && x < ((hole[j] - hole[i]) * (z - hole[i + 1])) / (hole[j + 1] - hole[i + 1]) + hole[i]) c = !c; return c; };
    const paved = [], v = new ctx.THREE.Vector3(); // corners of drawn kerbs and slabs over the slope
    let stones = 0;
    ctx.scene.getObjectByName('street-details').traverse((o) => {
      const p = o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position;
      for (let i = 0; p && i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
        if (Math.hypot(v.x + 3340, v.z - 990) < 40) { stones++; if (inside(v.x, v.z)) paved.push([v.x.toFixed(2), v.z.toFixed(2)]); }
      }
    });
    const heights = [[-3319, 1000], [-3298, 1000], [-3344, 1000]].map(([x, z]) => ctx.heightAt(x, z));
    land(-3322, 955);
    return { down, wall, pier, top, bare, paved, stones, heights, drawn: !!ctx.scene.getObjectByName('bridge-structure') };
  }, SLOPE_HOLE);
  const [slope, deck, street] = r.heights, at = (p) => p.map((v) => v.toFixed(1)).join(', ');
  check('the slope lies below the pier and the street', slope < deck - 0.5 && slope < street - 0.5, at(r.heights));
  check('a bike rides down it', r.down.end[2] > 1005 && r.down.end[1] < -0.9, at(r.down.end));
  const [nw, ne, se, , , sw] = Array.from({ length: SLOPE_HOLE.length / 2 }, (_, i) => SLOPE_HOLE.slice(2 * i, 2 * i + 2)); // it slides along them: m from the edge
  const off = ([x, , z], [ax, az], [bx, bz]) => Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / Math.hypot(bx - ax, bz - az), wall = off(r.wall.end, nw, sw), pier = off(r.pier.end, ne, se);
  check('the wall below the street stops it', wall > 0.55 && wall < 1 && r.wall.end[0] > -3337, `${at(r.wall.end)}: ${wall.toFixed(2)} m from it`);
  check('the edge of the pier stops it', pier > 0.55 && pier < 1 && r.pier.end[0] < -3303, `${at(r.pier.end)}: ${pier.toFixed(2)} m from it`);
  check('it does not rear up against them', r.wall.tilt < 0.3 && r.pier.tilt < 0.3, `${r.wall.tilt.toFixed(2)}, ${r.pier.tilt.toFixed(2)} rad`);
  check('its wheels stand on the wide top of the wall', r.top.every((h) => Math.abs(h - r.bare - 0.2) < 0.06), `${r.top.map((h) => h.toFixed(2)).join(', ')}; on the slope ${r.bare.toFixed(2)} m`);
  check('no pavement runs over the slope', !r.paved.length && r.stones > 100, `${r.stones} corners, ${r.paved.length} over it ${r.paved.slice(0, 6).map((q) => q.join(' ')).join('; ')}`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
