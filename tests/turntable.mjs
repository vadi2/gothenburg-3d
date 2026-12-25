// The turntable in Sävenäs: an open pit where the tracks of the roundhouse end, which the bike cannot ride into, and no buffer stop at it or before the gates.
// Build first (npm run build). Usage: node tests/turntable.mjs
// run-all: 5 s
import { cityPage } from './lib/city-page.mjs';

const X = 3086.1, Z = -2022.6;
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

let city;
try {
  city = await cityPage();
  const r = await city.page.evaluate(({ X, Z }) => {
    const { ctx } = window.__game, { THREE, scene } = ctx, ray = new THREE.Raycaster();
    window.__game.land(X, Z + 16); // what is far away is not in the scene
    for (let i = 0; i < 6; i++) ctx._update(0.05);
    const ground = [];
    scene.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && (o.layers.mask & 1) && !/sky|cloud|shade/.test(o.name)) ground.push(o); });
    const yard = ctx.heightAt(X, Z + 14);
    /** How far below the yard the first thing lies that is seen from above. */
    const down = (x, z) => {
      ray.set(new THREE.Vector3(x, yard + 4, z), new THREE.Vector3(0, -1, 0));
      return yard - (ray.intersectObjects(ground, false).find((h) => h.face.normal.y > 0.5)?.point.y ?? NaN);
    };
    const stops = ctx.posts.filter((p) => p.kind === 'buffer-stop').flatMap((p) => p.items);
    return {
      pit: [[0, -7], [2, -6], [0, 6], [-3, 7]].map(([a, b]) => down(X + a, Z + b)), bridge: down(X - 0.6, Z - 2.3), // on the walkway: between the sleepers one looks through
      // Beside the pit in the north the ground is a bank: how far the wheels would be in it or over it.
      bank: Math.max(...[[1, -11.5], [-4, -11], [-7, -9.5], [0, -12.5]].map(([a, b]) => { ray.set(new THREE.Vector3(X + a, yard + 4, Z + b), new THREE.Vector3(0, -1, 0)); const hit = ray.intersectObjects(ground, false).find((h) => h.face.normal.y > 0.5); return Math.abs((hit?.point.y ?? NaN) - ctx.heightAt(X + a, Z + b)); })),
      closed: [[0, 0], [0, -7], [6, 5]].every(([a, b]) => ctx.blockedAt(X + a, Z + b)), yard: !!ctx.blockedAt(X, Z + 14),
      near: stops.filter((q) => Math.hypot(q.x - X, q.z - Z) < 40).length, all: stops.length,
    };
  }, { X, Z });
  check('the pit is open and 1.5 m deep', r.pit.every((d) => d > 1.2 && d < 2), r.pit.map((d) => d.toFixed(2)).join(' '));
  check('the bridge lies level with the yard', Math.abs(r.bridge) < 0.5, r.bridge.toFixed(2));
  check('the bike stands on the bank beside the pit, not in it', r.bank < 0.08, r.bank.toFixed(3));
  check('no bike rides into the pit, but the yard beside it is free', r.closed && !r.yard, `${r.closed}, ${!r.yard}`);
  check('no buffer stops at the pit and before the gates, but elsewhere', !r.near && r.all > 5, `${r.near} of ${r.all}`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city?.close(); }
process.exit(failed ? 1 : 0);
