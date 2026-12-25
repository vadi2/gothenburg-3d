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
    check(`${id} middle`, near(max.z, -min.z, 0.25), `${min.z} to ${max.z}`);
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
      if (spec.towed && front > -1) { // a trailer: nothing shines ahead, its indicators are at the back
        check(`${id} ${lamp}`, front ? !at.length : at.length && at.every(([x, z]) => z < 0 && x > 0 === (lamp === 'BLINK_LEFT')), at.length);
        continue;
      }
      check(`${id} ${lamp} on both sides`, at.some(([x]) => x > 0.3) || lamp === 'BLINK_RIGHT', at.length);
      check(`${id} ${lamp} on the right`, at.some(([x]) => x < -0.3) || lamp === 'BLINK_LEFT', at.length);
      check(`${id} ${lamp} at the right end`, front ? at.every(([, z]) => z * front > 0) : at.some(([, z]) => z > 0) && at.some(([, z]) => z < 0));
    }
    const triangles = (body.index.count + (glass?.index.count ?? 0)) / 3;
    check(`${id} triangles`, triangles <= BUDGET[detail], `${triangles}, at most ${BUDGET[detail]}`);
  }
}

// The shapes as the game gets them (traffic/car-shapes.js): the same from the worker, and also when it breaks off, falls silent or never starts.
const JOBS = [['v60', 1], ['tourer', 0], ['lorry', 2], ['tractor', 2], ['trailer', 2], ['hatch', 2], ['taxi', 2]].map(([name, detail]) => ({ name, detail }));
const right = JOBS.map(({ name, detail }) => finish(buildCar(THREE, ALL[name], detail)));
const same = (a, b) => (!a && !b) || (a.index.array.constructor === b.index.array.constructor && a.index.array.every((v, i) => v === b.index.array[i]) && a.index.count === b.index.count
  && Object.keys(b.attributes).join() === Object.keys(a.attributes).join() && Object.entries(b.attributes).every(([k, { array, itemSize }]) => a.attributes[k].itemSize === itemSize && a.attributes[k].array.length === array.length && array.every((v, i) => v === a.attributes[k].array[i])));
let page = null; // the worker's own code runs here: what it posts goes to whoever listens
const sent = new Set(); // what arrived from it: a shape that the page made itself looks the same
globalThis.self = { postMessage: (data, moved) => page(structuredClone(data, { transfer: moved })) };
await import('../src/core/worker-cars.js');
const works = (most) => class { constructor() { page = (data) => { if (most-- > 0) setTimeout(() => { sent.add(data.body.attributes.position.array); this.onmessage({ data }); }); }; } terminate() { ended++; } postMessage(data) { self.onmessage({ data }); this.sent?.(); } };
let ended = 0, clock = 0, said = [];
const { warn } = console, { now } = performance;
for (const [name, Fake, words, theirs] of [
  ['from the worker', works(Infinity), 0, JOBS.length],
  ['when it breaks off after two', class extends works(2) { sent() { setTimeout(() => this.onerror({ message: 'broken on purpose' }), 20); } }, 1, 2],
  ['when it falls silent after two', class extends works(2) { sent() { setTimeout(() => { clock = 40_000; }, 20); } }, 1, 2],
  ['without a worker', class { constructor() { throw new Error('none here'); } }, 1, 0],
]) {
  globalThis.Worker = Fake; ended = 0; clock = 0; said = [];
  console.warn = (text) => said.push(text);
  performance.now = () => now.call(performance) + clock;
  const { carShapes } = await import(`../src/traffic/car-shapes.js?${name}`), shape = carShapes(JOBS), got = [];
  for (const { name: car, detail } of JOBS) {
    const steps = shape(car, detail);
    let step;
    while (!(step = steps.next()).done) await new Promise((r) => { setTimeout(r, 1); });
    got.push(step.value);
  }
  console.warn = warn; performance.now = now;
  check(`the same shapes ${name}`, got.every((g, i) => same(g.body, right[i].body) && same(g.glass, right[i].glass)) && got[2].glass);
  const used = got.filter((g) => sent.has(g.body.attributes.position.array)).length;
  check(`${name}: uses what the worker made`, used === theirs, `${used} of ${theirs}`);
  check(`${name}: said once if something went wrong`, said.length === words, said.join());
  check(`${name}: the worker has ended`, ended === (name === 'without a worker' ? 0 : 1), ended);
}
console.log(failed ? `${failed} failed` : `ok, ${Object.keys(ALL).length} cars at 3 levels`);
process.exit(failed ? 1 : 0);
