// What stands in the street, such as bike racks with their bikes, bins, signs, bollards and stops, stands on what is drawn under it: a raised pavement, a lawn, a tram platform, an island.
// The lights of a traffic signal are at their lenses. On 2 January the bikes beside Nordstan were 21 cm deep in the pavement: they had the height of the bare ground. Measures from the foot of each thing to the surface under it.
// Build first (npm run build). Usage: node tests/things-stand.mjs [outDir]. Writes things-stand-report.json.
// run-all: 40 s
import { mkdirSync, writeFileSync } from 'node:fs';
import { cityPage } from './lib/city-page.mjs';

// Which kinds stand there is part of it: a list that is empty by mistake would pass.
const PLACES = [
  ['Östra Hamngatan, the raised pavement by Nordstan', 46, -90, ['rack', 'bike', 'bin', 'bollard', 'sign', 'stop', 'shelter', 'postbox']],
  ['Järntorget, a track bed', -760, 540, ['signal', 'sign']],
  ['Avenyn', 549, 850, ['bin', 'sign']],
  ['Korsvägen, a traffic island', 1290, 1130, ['sign', 'rack', 'bike']],
  ['Hisingen, a lawn', -700, -1000, ['bin', 'rack', 'bike']],
  ['Vasagatan', 290, 866, ['sign', 'bin']],
  ['by Hisingsbron', 300, -500, ['sign', 'signal', 'bin']],
];
const KINDS = ['rack', 'bike', 'bin', 'postbox', 'bollard', 'sign', 'signal', 'stop', 'shelter', 'seat', 'pot', 'planter'];
const AROUND = 60; // m
const OFF = 0.05;  // m a foot may be off: bare ground is laid only roughly

const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
let city, exit = 0;
try {
  city = await cityPage();
  const places = [];
  for (const [name, x, z, expected] of PLACES) {
    const things = await city.page.evaluate(({ x, z, KINDS, AROUND }) => {
      const { ctx, player } = window.__game, { THREE, scene } = ctx, m = new THREE.Matrix4(), key = (x, z) => `${x.toFixed(2)},${z.toFixed(2)}`;
      player.autopilot = { throttle: 0, steer: 0 };
      player.spawn(x, z, 0);
      // Standing still, while the street is laid around the bike.
      for (let i = 0; i < 6000 && !(i > 60 && ctx.floor.knows(x, z)); i++) ctx._update(0.05);
      for (let i = 0; i < 40; i++) ctx._update(0.05);
      if (!ctx.floor.knows(x, z)) return null;
      scene.updateMatrixWorld();
      const drawn = new Map(), lights = [], ground = []; // drawn: heights at a spot, for a small island can lie round the foot of a pole
      scene.getObjectByName('street-details').traverse((o) => {
        if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m);
          const [x, y, z] = m.elements.slice(12), k = key(x, z);
          if (o.geometry.type === 'CircleGeometry') lights.push([x, y, z]); else if (drawn.has(k)) drawn.get(k).push(y); else drawn.set(k, [y]);
        }
      });
      scene.traverseVisible((o) => {
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !(o.layers.mask & 1) || /sky|cloud|shade|water/.test(o.name) || /street (dirt|wear)/.test(o.material.name)) return;
        for (let a = o; a; a = a.parent) if (a === player.model) return;
        ground.push(o);
      });
      return ctx.posts.filter((p) => KINDS.includes(p.kind)).flatMap(({ kind, items }) => items
        .filter((it) => Math.hypot(it.x - x, it.z - z) < AROUND && drawn.has(key(it.x, it.z))).map((it) => {
          const ys = drawn.get(key(it.x, it.z));
          const hit = new THREE.Raycaster(new THREE.Vector3(it.x, Math.max(...ys) + 0.7, it.z), new THREE.Vector3(0, -1, 0), 0, 2).intersectObjects(ground, false).find((h) => h.face.normal.y > 0.5);
          const y = hit && ys.reduce((a, b) => (Math.abs(b - hit.point.y) < Math.abs(a - hit.point.y) ? b : a));
          const light = kind === 'signal' ? lights.find((l) => Math.hypot(l[0] - it.x, l[2] - it.z) < 0.2) : null; // 2.55 green, 2.83 amber, 3.11 red, above the foot
          return { kind, x: +it.x.toFixed(1), z: +it.z.toFixed(1), off: hit ? +(y - hit.point.y).toFixed(3) : null, light: light && hit ? +Math.min(...[2.55, 2.83, 3.11].map((up) => Math.abs(light[1] - y - up))).toFixed(3) : undefined };
        }));
    }, { x, z, KINDS, AROUND });
    if (!things) { exit = 1; console.log(`FAIL ${name}: the pavements were not laid in time, nothing measured`); continue; }
    const wrong = things.filter((t) => t.off === null || Math.abs(t.off) > OFF || t.light > 0.01), missing = expected.filter((k) => !things.some((t) => t.kind === k));
    if (expected.includes('signal') && !things.some((t) => t.light !== undefined)) missing.push('light of a signal');
    const bad = wrong.length || missing.length;
    if (bad) exit = 1;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${name}: ${things.length - wrong.length} of ${things.length} things stand on what is under them${missing.length ? `; none found of: ${missing.join(', ')}` : ''}`);
    for (const t of wrong.slice(0, 8)) console.log(`       ${t.kind} at ${t.x}, ${t.z}: ${t.off === null ? 'nothing under it' : `${Math.abs(t.off * 100).toFixed(0)} cm ${t.off < 0 ? 'too low' : 'too high'}`}${t.light > 0.01 ? `, its light ${(t.light * 100).toFixed(0)} cm beside the lens` : ''}`);
    places.push({ name, things });
  }
  const errors = await city.errors();
  if (errors.length) { exit = 1; console.error(errors.join('\n')); }
  writeFileSync(`${out}/things-stand-report.json`, JSON.stringify({ places, errors }, null, 1));
} catch (err) {
  console.error(err);
  exit = 1;
} finally {
  await city?.close();
}
process.exit(exit);
