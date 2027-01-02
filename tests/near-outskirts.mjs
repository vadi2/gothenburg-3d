// The ground and the streets beyond the map (src/features/outskirts.js) are on the graphics card only, and the kerbs and hedges there wait folded until the rider comes near (userData.onCard in
// src/core/perf.js). What comes back from the card is what was built: the same page with ?perf=off has it untouched. Build first (npm run build). Usage: node tests/near-outskirts.mjs
// run-all: 150 s, 3 GB
import { check, finish, open } from './lib/loading-page.mjs';
import { drawOnce, gameReady } from './lib/frames.mjs';

const QUERY = '?ride&x=545&z=800&t=13&only=environment,terrain,roads,outskirts', THERE = [-4700, 3600]; // in the town; and west of the map's edge, where there are kerbs
const NEAR = 0.0005; // m that folding may move a corner

/** In the page: per kind of shape, how many megabytes it has and how many of them are in the page's own memory. Asks for no numbers. */
const held = (page) => page.evaluate(() => {
  const kinds = {}, seen = new Set();
  for (const m of window.__game.ctx.scene.getObjectByName('outskirts').children) {
    if (!m.userData.onCard) continue;
    const kind = kinds[m.name || 'ground'] ??= { meshes: 0, all: 0, own: 0 };
    kind.meshes++;
    for (const a of [m.geometry.index, ...Object.values(m.geometry.attributes)]) {
      const own = a?.data ?? a;
      if (!own || seen.has(own)) continue;
      seen.add(own);
      const array = Object.getOwnPropertyDescriptor(own, 'array'), size = a.count * (own.stride ?? own.itemSize); // numbers: how wide each is, only the array knows
      kind.all += size;
      if (!array.get) kind.own += size;
    }
  }
  return kinds;
});

/** In the page: the corners and triangles of every shape, as sums that are small enough to send. */
const numbers = (page) => page.evaluate(() => window.__game.ctx.scene.getObjectByName('outskirts').children.filter((m) => m.userData.onCard).map(({ name, geometry: { attributes: { position }, index } }) => {
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity], some = [];
  let triangles = 0;
  for (let i = 0; i < position.count; i++) {
    const at = [position.getX(i), position.getY(i), position.getZ(i)];
    at.forEach((v, k) => { low[k] = Math.min(low[k], v); high[k] = Math.max(high[k], v); });
    if (i % 97 === 0) some.push(...at);
  }
  if (index) for (let i = 0; i < index.count; i++) triangles = (triangles * 31 + index.getX(i)) % 1000003;
  return { name: name || 'ground', corners: position.count, points: [...low, ...high, ...some], triangles };
}));

try {
  const plain = await open(`${QUERY}&perf=off`);
  await gameReady(plain.page);
  const built = await numbers(plain.page);
  check('the page with ?perf=off', !plain.errors.length && built.length > 50, `${built.length} shapes; errors: ${plain.errors.join(' | ') || 'none'}`);
  await plain.page.context().close();

  const { page, errors } = await open(QUERY);
  await gameReady(page);
  await drawOnce(page); // the first picture: by now all of the ground and the streets is on the card
  const start = await held(page), share = (kind) => start[kind].own / start[kind].all;
  for (const kind of ['ground', 'outskirts-streets']) check(`${kind}: only the graphics card has the numbers`, share(kind) < 0.05, JSON.stringify(start[kind]));
  for (const kind of ['outskirts-kerbs', 'outskirts-near-hedges']) check(`${kind}: wait folded`, share(kind) < 0.5, JSON.stringify(start[kind]));
  const left = await page.evaluate(() => window.__game.ctx.scene.getObjectByName('outskirts').children.filter((m) => m.userData.onCard && m.userData.maxDist === undefined && !m.frustumCulled).length);
  check('what lies behind the camera is left out again after the first picture', left === 0, `${left} shapes are always drawn`);

  await page.evaluate(([x, z]) => window.__game.land(x, z), THERE);
  // Unfolded in spare time: as many frames as that takes.
  const ready = await page.waitForFunction(() => {
    const { ctx } = window.__game, close = ctx.scene.getObjectByName('outskirts').children.filter((m) => m.name === 'outskirts-kerbs' && m.visible);
    const folded = (m) => [m.geometry.index, ...Object.values(m.geometry.attributes)].some((a) => a && Object.getOwnPropertyDescriptor(a.data ?? a, 'array').get);
    return close.length > 0 && close.every((m) => m.layers.mask && !folded(m)) && close.length;
  }, null, { timeout: 600_000 }).then((h) => h.jsonValue(), (e) => { console.log(String(e)); return 0; });
  check('the kerbs near the rider are there, unfolded before they are drawn', ready > 0, `${ready} squares`);
  await drawOnce(page);

  const back = await numbers(page); // from the card, or unfolded
  let worst = 0, wrong = back.length === built.length ? 0 : Infinity;
  for (let i = 0; i < back.length && wrong < Infinity; i++) {
    const a = built[i], b = back[i];
    if (a.name !== b.name || a.corners !== b.corners || a.triangles !== b.triangles) { wrong++; continue; }
    for (let k = 0; k < a.points.length; k++) worst = Math.max(worst, Math.abs(a.points[k] - b.points[k]));
  }
  check('the shapes are as they were built', wrong === 0 && worst <= NEAR, `${wrong} of ${built.length} have other corners or triangles; a corner is off by ${worst.toFixed(6)} m at most`);
  check('no page errors', !errors.length, errors.join(' | '));
} catch (e) { check('the test ran to its end', false, String(e?.stack ?? e)); }
await finish();
