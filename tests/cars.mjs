// The cars of src/features/cars and src/traffic/everyday.js: as large as the real ones, standing on the road, lamps on both sides, not too many triangles.
// Needs no browser and no build. Usage: node tests/cars.mjs   (to look at them: tests/car-studio.html)
import * as THREE from 'three';
import { buildCar } from '../src/features/cars/body.js';
import { CARS, PAINTS } from '../src/features/cars/specs.js';
import { EVERYDAY, EVERYDAY_PAINT } from '../src/traffic/everyday.js';
import { PART } from '../src/traffic/models.js';

let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) { failed++; console.log(`FAIL ${name} ${detail}`); } };
const BUDGET = [800, 1800, 24000]; // triangles: far away, usual, close by
const finish = (steps) => { for (;;) { const s = steps.next(); if (s.done) return s.value; } };

const ALL = { ...CARS, ...EVERYDAY }, COLOURS = { ...PAINTS, ...EVERYDAY_PAINT };
for (const [name, spec] of Object.entries(ALL)) {
  check(`${name} has paint`, COLOURS[name]?.length > 0);
  for (const detail of [0, 1, 2]) {
    const { body, glass } = finish(buildCar(THREE, spec, detail)), id = `${name} ${detail}`, { position: p, part, normal } = body.attributes;
    check(`${id} is made of numbers`, [p, normal].every((a) => a.array.every(Number.isFinite)));
    body.computeBoundingBox();
    const { min, max } = body.boundingBox, near = (a, b, e) => Math.abs(a - b) <= e;
    check(`${id} length`, near(max.z - min.z, spec.L, 0.05), `${max.z - min.z} for ${spec.L}`);
    check(`${id} height`, near(max.y, spec.H, 0.05), `${max.y} for ${spec.H}`);
    check(`${id} stands on the road`, near(min.y, 0, detail === 0 ? 0.06 : 0.03), min.y); // a wheel with few corners
    // Without mirrors: the widest point at sill height.
    let wide = 0;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.75) wide = Math.max(wide, Math.abs(p.getX(i)));
    check(`${id} width`, near(wide * 2, spec.W, 0.05), `${wide * 2} for ${spec.W}`);
    for (const [lamp, front] of [['HEADLIGHT', 1], ['BRAKE_LIGHT', -1], ['BLINK_LEFT', 0], ['BLINK_RIGHT', 0]]) {
      if (spec.indicators === false && lamp.startsWith('BLINK')) continue; // 1927: the driver's arm
      const at = [];
      for (let i = 0; i < p.count; i++) if (part.getX(i) === PART[lamp]) at.push([p.getX(i), p.getZ(i)]);
      check(`${id} ${lamp} on both sides`, at.some(([x]) => x > 0.3) || lamp === 'BLINK_RIGHT', at.length);
      check(`${id} ${lamp} on the right`, at.some(([x]) => x < -0.3) || lamp === 'BLINK_LEFT', at.length);
      check(`${id} ${lamp} at the right end`, front ? at.every(([, z]) => z * front > 0) : at.some(([, z]) => z > 0) && at.some(([, z]) => z < 0));
    }
    const triangles = (body.index.count + (glass?.index.count ?? 0)) / 3;
    check(`${id} triangles`, triangles <= BUDGET[detail], `${triangles}, at most ${BUDGET[detail]}`);
  }
}
console.log(failed ? `${failed} failed` : `ok, ${Object.keys(ALL).length} cars at 3 levels`);
process.exit(failed ? 1 : 0);
