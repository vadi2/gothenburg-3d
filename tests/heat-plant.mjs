// The heat plant at Rosenlund: it finds its outlines on the map, its chimneys have their height and nothing stands on a street.
// No browser or build needed: node tests/heat-plant.mjs
import * as THREE from 'three';
import { heatPlantModel } from '../src/landmarks/heat-plant.js';
import { STREETS, openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water');
const city = openCity({ buildings, segments, water });
const points = (r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, r[2 * i + 1] / 10]);
const inside = (e, n, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > n) !== (r[j][1] > n) && e < ((r[j][0] - r[i][0]) * (n - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const take = ([e, n]) => { const b = buildings.find((x) => inside(e, n, points(x.r[0]))); return b && points(b.r[0]); };

const tips = [], model = heatPlantModel(tips), ring = take([model.e, model.n]), extra = model.extra.map(take);
check('the plant, the drum and the small house are on the map', !!ring && extra.every(Boolean), `${[ring, ...extra].filter(Boolean).length} of 3`);
// Every point the builder draws from: the highest one is the mouth of the chimney.
let top = 0;
const seen = (x) => { if (Array.isArray(x)) { if (x.length === 3 && x.every(Number.isFinite)) top = Math.max(top, x[2]); else x.forEach(seen); } };
const pen = new Proxy({}, { get: () => (...a) => a.forEach(seen) });
const solids = model.build(pen, ring, () => 0, extra.map((r) => ({ ring: r })));
check('the tall chimney reaches 98 m', top > 97 && top < 101, `${top.toFixed(1)} m`);
check('its red lamps hang on it', tips.length === 6 && tips.every(([e, , n]) => Math.hypot(e + 697.2, n + 471.3) < 5), `${tips.length} lamps`);
const area = (r) => Math.abs(THREE.ShapeUtils.area(r.map(([x, y]) => new THREE.Vector2(x, y))));
check('the bike is stopped by the plant, drum, small house and yard', solids.length === 4 && solids.every((r) => area(r) > 50), solids.map((r) => area(r).toFixed(0)).join(', ') + ' m²');
const rim = solids.slice(2).flatMap((yard) => yard.flatMap(([e, n], i) => { const [a, b] = yard[(i + 1) % yard.length]; return Array.from({ length: 12 }, (_, k) => [e + ((a - e) * k) / 12, -(n + ((b - n) * k) / 12)]); }));
const on = rim.filter(([x, z]) => city.linesAt(x, z).some(({ s }) => STREETS.has(s.c)));
check('the yard wall and the small house stand on no street', !on.length, `${on.length} of ${rim.length} places`);
check('and not in the water', rim.every(([x, z]) => !city.wetAt(x, z)), `${rim.length} places`);
process.exit(failed ? 1 : 0);
