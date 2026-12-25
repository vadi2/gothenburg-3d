// Villas whose middle bay goes on up past the eaves (src/buildings/cross-gables.js, districts/cross-gables-*.js): the gable stands where it was measured, is closed and faces out, and every
// line of the list finds its house and is drawn. Without a browser, in a few seconds.
// Usage: node tests/cross-gables.mjs
// run-all: 1 s
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import GABLES from '../src/buildings/districts/cross-gables-grimmered.js';
import { raisedGables, risesFrom } from '../src/buildings/cross-gables.js';
import { gabledRoof, wingPlans } from '../src/buildings/gables.js';
import { boxMiddle, houseAt } from '../src/buildings/districts/settle.js';
import { inside } from '../src/buildings/shapes.js';
import { TileBuffer } from '../src/buildings/tile-buffer.js';

globalThis.location ??= { search: '', href: 'http://localhost/' };
const { settleHeights } = await import('../src/buildings/classify.js'), { extruder } = await import('../src/buildings/extrude.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const near = (a, b) => Math.abs(a - b) < 0.02;

// A house of 12 by 8 m, its long side to the east, with a bay 4 m wide that stands 1.5 m out to the south.
const HOUSE = [0, 0, 4, 0, 4, -1.5, 8, -1.5, 8, 0, 12, 0, 12, 8, 0, 8], BAY = { x: 6, y: -1.5, dx: 0, dy: -1, w: 4, deep: 1.5, up: 1 };
const FLUSH = [0, 0, 12, 0, 12, 8, 0, 8];
const { box, wings } = gabledRoof(HOUSE, 'I', 0.75, 'gabled', 5, [BAY]);
check(wings.length === 1 && near(box.cy, 4) && near(box.hw, 4) && near(box.rise, 3), 'the main roof covers the house without its bay');
check(gabledRoof(HOUSE, 'D@0:4', 0.75, 'gabled', 5, [BAY]).wings.length === 1, 'a gable that is raised is not drawn a second time');
check(gabledRoof(HOUSE, 'U@0:4', 0.75, 'gabled', 5, [BAY]).wings.length === 2, 'one on the other side stays');
const [{ cx: plain }, { cx: turned }] = [undefined, [BAY]].map((r) => gabledRoof(HOUSE, 'U@2:3', 0.75, 'gabled', 5, r).wings[1]), side = [{ ...BAY, x: 12, y: 4, dx: 1, dy: 0, deep: 2 }];
check(near(plain, turned) && near(gabledRoof(FLUSH, 'U@2:3', 0.75, 'gabled', 5, side).wings[1].cx, 8), 'the gables in the text stay where they were read');
check(String(risesFrom([{ ...BAY, y: 0, deep: 0 }], 0, 0, 12, 0).flat().map((s) => s.toFixed(2))) === '0.33,0.67' && !risesFrom([BAY], 0, 0, 12, 0).length, 'the underside of the eaves stops at one that rises straight from the wall');
check(near(gabledRoof(HOUSE, 'I', 0.75, 'gabled', 5, [{ ...BAY, up: 2.5 }]).box.rise, 3.7), 'the main roof rises to meet a gable that is higher');
const EDGE = [-0.5, -0.5, 12.5, -0.5, 12.5, 8.5, -0.5, 8.5];
const [plan] = wingPlans(gabledRoof(FLUSH, 'I', 0.75, 'gabled', 5, [{ ...BAY, y: 0, deep: 0 }]).wings, EDGE, 0.5);
check([4, 8].every((x) => plan.some((v, i) => i % 2 === 0 && near(v, x) && near(plan[i + 1], 0))), 'no eaves run across one that rises straight from the long wall');
const t = new TileBuffer(256), none = () => {};
raisedGables(t, [BAY], box, { yE: 5, eaves: 5, seed: 0, col: new THREE.Color(), wall: none, tiles: none, boards: none });
const { position: p, normal: n, index } = t.arrays(), ys = [...p].filter((_, i) => i % 3 === 1), zs = [...p].filter((_, i) => i % 3 === 2);
check(near(Math.max(...ys), 7.8), 'its ridge lies its own rise above its own eaves, below that of the house');
check(near(Math.max(...zs), 1.8) && Math.abs(Math.min(...zs) + 3.73) < 0.1, 'its roof hangs over in front and runs back into the main roof');
check(Math.abs(Math.min(...zs.filter((_, i) => near(ys[i], 6))) + 1.33) < 0.1, 'its side walls run back to the main roof');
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
check(!lost.length && raised.length === GABLES.length && raised.every((b) => b.raised.every((g) => g.up === houseAt(GABLES, b.r[0])[2])), `${GABLES.length} lines, each on a house of its own ${lost.map(([x, z]) => `${x},${z}`).join(' ')}`);
const onWall = (b, g) => [-0.4, 0, 0.4].every((u) => [-0.3, 0.3].every((d) =>
  inside(b.r[0], (g.x - g.dy * u * g.w + g.dx * d) * 10, (g.y + g.dx * u * g.w + g.dy * d) * 10) === d < 0));
const astray = raised.filter((b) => !b.raised.every((g) => onWall(b, g)));
check(!astray.length, `every front stands on a wall of its house and looks out of it ${astray.map(at).join(' ')}`);
// As the game builds them: the wall ends `up` above the eaves at the two corners of its front.
const top = (b, { x, y, dx, dy, w }) => {
  let high = -Infinity;
  for (const { position: q } of extruder.build({ THREE, heightAt: () => 0, stats: {} }, [b], new Map(), []).tiles) for (let i = 0; i < q.length; i += 3) {
    if (Math.abs(Math.hypot(q[i] - x, -q[i + 2] - y) - w / 2) < 0.05 && Math.abs((q[i] - x) * dx + (-q[i + 2] - y) * dy) < 0.05) high = Math.max(high, q[i + 1]);
  }
  return high;
};
const bare = raised.filter((b) => b.raised.some((g) => !near(top({ ...b, floor: undefined }, g), b.h / 10 + g.up)));
check(!bare.length, `every one is drawn as high as it was measured ${bare.map(at).join(' ')}`);
// A gable that rises straight from the wall: no eaves, neither roof nor underside, 20 cm in front of it.
const crossed = (b) => {
  const { tiles } = extruder.build({ THREE, heightAt: () => 0, stats: {} }, [{ ...b, floor: undefined }], new Map(), []), v = [0, 1, 2].map(() => new THREE.Vector3()), hit = new THREE.Vector3();
  const rays = b.raised.filter((g) => !g.deep).flatMap((g) => [-g.w / 4, 0, g.w / 4].map((u) => ({ g, ray: new THREE.Ray(new THREE.Vector3(g.x - g.dy * u + g.dx * 0.2, b.h / 10 - 0.6, -(g.y + g.dx * u + g.dy * 0.2)), new THREE.Vector3(0, 1, 0)) })));
  return tiles.some(({ position: q, index: ix }) => {
    for (let i = 0; i < ix.length; i += 3) {
      v.forEach((c, k) => c.fromArray(q, ix[i + k] * 3));
      if (rays.some(({ g, ray }) => ray.intersectTriangle(...v, false, hit) && hit.y < b.h / 10 + g.up)) return true;
    }
    return false;
  });
};
const striped = raised.filter(crossed);
check(!striped.length, `no eaves run across the foot of one ${striped.map(at).join(' ')}`);
process.exit(bad ? 1 : 0);
