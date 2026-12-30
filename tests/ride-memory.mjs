// What was built along the streets is let go of when the ride has moved on. A small function that a street remembered once kept all corners of its tile in memory with it, 1.5 MB for each
// tile ridden past: after some hundred places the page had 3 GB and crashed.
// Counts the long lists of numbers from which shapes are made. They are needed only while a tile is built; the finished shape has arrays of another kind.
// Build first (npm run build). Usage: node tests/ride-memory.mjs
// run-all: 25 s
import { cityPage } from './lib/city-page.mjs';

const LONG = 3000, MOST = 300; // numbers in a list; lists. 30 December: 84. With that fault 224 before the first ride, and about 120 more for each place
const PLACES = [[-60, -1010], [390, 900], [-1000, 1200], [1680, 1040], [490, -735]];
let city, exit = 0;
const check = (name, ok, detail) => { if (!ok) exit = 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${detail}`); };
try {
  city = await cityPage();
  const [laid, missing] = await city.page.evaluate(async (places) => {
    const { ctx, land } = window.__game, details = ctx.scene.getObjectByName('street-details'), before = ctx.streetDetails.laid, missing = [];
    const there = (x, z) => { const at = details.userData.laid; return at && Math.hypot(at.x - x, at.z - z) < 100; }; // all streets around the camera, which may still be on its way
    for (const [x, z] of places) {
      land(x, z);
      let i = 0;
      for (; i < 3000 && (i < 20 || !there(x, z)); i++) { ctx._update(0.1); if (i % 20 === 0) await new Promise((r) => { setTimeout(r, 0); }); } // how much is built in a frame depends on the machine
      if (i === 3000) missing.push(`${x},${z}`);
    }
    return [ctx.streetDetails.laid - before, missing];
  }, PLACES);
  check('streets were built along the way', laid >= 8 * PLACES.length && !missing.length, `${laid} tiles, at least ${8 * PLACES.length}; not finished at: ${missing.join(' ') || 'none'}`);
  await city.tidy();
  const cdp = await city.context.newCDPSession(city.page);
  const { result: lists } = await cdp.send('Runtime.evaluate', { expression: 'Array.prototype' });
  const { objects } = await cdp.send('Runtime.queryObjects', { prototypeObjectId: lists.objectId });
  const { result } = await cdp.send('Runtime.callFunctionOn', { objectId: objects.objectId, arguments: [{ value: LONG }], returnByValue: true, functionDeclaration: `function (long) {
    const kept = this.filter((a) => a.length > long && typeof a[0] === 'number');
    return [kept.length, Math.round(kept.reduce((n, a) => n + a.length * 8, 0) / 1e6)];
  }` });
  await cdp.send('Runtime.releaseObject', { objectId: objects.objectId });
  await cdp.detach();
  const [kept, size] = result.value;
  check('no lists are left of what was built', kept <= MOST, `${kept} long ones, at most ${MOST}; ${size} MB`);
  const errors = await city.errors();
  check('no page errors', !errors.length, errors.join(' | '));
} catch (e) { exit = 1; console.error(e); } finally { await city?.close(); }
process.exit(exit);
