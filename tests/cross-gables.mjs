// Villas whose middle bay goes on up past the eaves (src/buildings/cross-gables.js, districts/cross-gables-*.js): the gable stands where it was measured, is closed and faces out, and every
// line of the list finds its house and is drawn. Without a browser, in a few seconds.
// Usage: node tests/cross-gables.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import GABLES from '../src/buildings/districts/cross-gables-grimmered.js';
import { raisedGables } from '../src/buildings/cross-gables.js';
import { gabledRoof } from '../src/buildings/gables.js';
import { boxMiddle } from '../src/buildings/districts/settle.js';
import { TileBuffer } from '../src/buildings/tile-buffer.js';

globalThis.location ??= { search: '', href: 'http://localhost/' };
const { settleHeights } = await import('../src/buildings/classify.js'), { extruder } = await import('../src/buildings/extrude.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const near = (a, b) => Math.abs(a - b) < 0.02;

// A house of 12 by 8 m, its long side to the east, with a bay 4 m wide that stands 1.5 m out to the south.
const HOUSE = [0, 0, 4, 0, 4, -1.5, 8, -1.5, 8, 0, 12, 0, 12, 8, 0, 8], BAY = { x: 6, y: -1.5, dx: 0, dy: -1, w: 4, deep: 1.5, up: 1 };
const { box, wings } = gabledRoof(HOUSE, 'I', 0.75, 'gabled', 5, [BAY]);
check(wings.length === 1 && near(box.cy, 4) && near(box.hw, 4) && near(box.rise, 3), 'the main roof covers the house without its bay');
check(gabledRoof(HOUSE, 'D@0:4', 0.75, 'gabled', 5, [BAY]).wings.length === 1, 'a gable that is raised is not drawn a second time');
check(gabledRoof(HOUSE, 'U@0:4', 0.75, 'gabled', 5, [BAY]).wings.length === 2, 'one on the other side stays');
const t = new TileBuffer(256), none = () => {};
raisedGables(t, [BAY], box, { yE: 5, eaves: 5, seed: 0, col: new THREE.Color(), wall: none, tiles: none, boards: none });
const { position: p, normal: n, index } = t.arrays(), ys = [...p].filter((_, i) => i % 3 === 1), zs = [...p].filter((_, i) => i % 3 === 2);
check(near(Math.max(...ys), 7.8), 'its ridge lies its own rise above its own eaves, below that of the house');
check(near(Math.max(...zs), 1.8) && Math.min(...zs) < -2, 'its roof hangs over in front and runs back into the main roof');
const wrong = [];
for (let i = 0; i < t.ni; i += 3) {
  const [a, b, c] = [0, 1, 2].map((k) => new THREE.Vector3().fromArray(p, index[i + k] * 3)), face = b.clone().sub(a).cross(c.clone().sub(a));
  if (face.length() < 1e-6 || face.normalize().dot(new THREE.Vector3().fromArray(n, index[i] * 4).normalize()) < 0.6) wrong.push(i / 3);
}
check(!wrong.length, `every face is turned the way it looks ${wrong.join(' ')}`);

const { buildings } = JSON.parse(readFileSync('public/data/buildings.json', 'utf8'));
settleHeights({ stats: {} }, buildings);
const raised = buildings.filter((b) => b.raised), at = (b) => boxMiddle(b.r[0]).map(Math.round).join();
const lost = GABLES.filter(([x, z]) => raised.filter((b) => Math.hypot(boxMiddle(b.r[0])[0] - x, boxMiddle(b.r[0])[1] - z) < 2).length !== 1);
check(!lost.length && raised.length === GABLES.length, `${GABLES.length} lines, each on a house of its own ${lost.map(([x, z]) => `${x},${z}`).join(' ')}`);
// As the game builds them: the wall at the two corners of its front ends `up` higher than if it stopped at the eaves (the edge of the roof there is 3 cm thick).
const top = (b, { x, y, dx, dy, w }) => {
  let high = -Infinity;
  for (const { position: q } of extruder.build({ THREE, heightAt: () => 0, stats: {} }, [b], new Map(), []).tiles) for (let i = 0; i < q.length; i += 3) {
    if (Math.abs(Math.hypot(q[i] - x, -q[i + 2] - y) - w / 2) < 0.05 && Math.abs((q[i] - x) * dx + (-q[i + 2] - y) * dy) < 0.05) high = Math.max(high, q[i + 1]);
  }
  return high;
};
const bare = raised.filter((b) => b.raised.some((g) => Math.abs(top(b, g) - top({ ...b, raised: b.raised.map((o) => ({ ...o, up: 0 })) }, g) - g.up) > 0.05));
check(!bare.length, `every one is drawn as high as it was measured ${bare.map(at).join(' ')}`);
process.exit(bad ? 1 : 0);
