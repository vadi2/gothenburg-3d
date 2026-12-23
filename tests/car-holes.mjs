// Nobody looks through a car of src/traffic/everyday.js at the road: seen from a rider's height all round, where the car is, something is drawn.
// Needs no browser and no build. Usage: node tests/car-holes.mjs [--all]   (--all also lists the cars of src/features/cars that body.js draws, without judging them)
import * as THREE from 'three';
import { buildCar, curve } from '../src/features/cars/body.js';
import { CARS } from '../src/features/cars/specs.js';
import { EVERYDAY } from '../src/traffic/everyday.js';

const LIMIT = 60; // cm², from any one side: a line of a centimetre along the foot of the far window
const N = 700, STEP = 6 / N; // a picture of 6 x 6 m
const finish = (steps) => { for (;;) { const s = steps.next(); if (s.done) return s.value; } };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], minus = (a, b) => a.map((v, d) => v - b[d]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** cm² where the graphics card draws nothing although part of the car is there, facing away. */
function holes(triangles, waist, around, down) {
  const D = [-Math.sin(around) * Math.cos(down), -Math.sin(down), Math.cos(around) * Math.cos(down)], U = [Math.cos(around), 0, Math.sin(around)], V = cross(U, D);
  const drawn = new Uint8Array(N * N), hidden = new Uint8Array(N * N);
  for (const t of triangles) {
    const facing = dot(cross(minus(t[1], t[0]), minus(t[2], t[0])), D) < 0, [a, b, c] = t.map((p) => { const q = [p[0], p[1] - 0.7, p[2]]; return [dot(q, U) / STEP + N / 2, dot(q, V) / STEP + N / 2]; });
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), into = facing ? drawn : hidden;
    if (!area || (!facing && Math.min(t[0][1], t[1][1], t[2][1]) > waist(t[0][2]) - 0.05)) continue; // above the waist: in at one window and out past the edge of another
    const from = (d) => Math.max(0, Math.ceil(Math.min(a[d], b[d], c[d]))), to = (d) => Math.min(N - 1, Math.floor(Math.max(a[d], b[d], c[d])));
    for (let y = from(1); y <= to(1); y++) for (let x = from(0); x <= to(0); x++) {
      const u = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / area, v = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / area;
      if (u > -1e-6 && v > -1e-6 && u + v < 1 + 1e-6) into[y * N + x] = 1;
    }
  }
  // What is open towards the edge of the picture is the road around the car, also behind a strip that stands a centimetre proud of it.
  const todo = [0];
  drawn[0] = 1;
  while (todo.length) { const i = todo.pop(); for (const k of [i - 1, i + 1, i - N, i + N]) if (k >= 0 && k < N * N && !drawn[k]) { drawn[k] = 1; todo.push(k); } }
  let n = 0;
  for (let i = 0; i < N * N; i++) if (hidden[i] && !drawn[i]) n++;
  return n * STEP * STEP * 1e4;
}

let failed = 0;
for (const [name, spec] of Object.entries(process.argv.includes('--all') ? { ...EVERYDAY, ...CARS } : EVERYDAY)) {
  if (spec.build) continue; // drawn by a builder of its own
  const { body } = finish(buildCar(THREE, spec, 2)), p = body.attributes.position.array, index = body.index.array, triangles = [], waist = curve(spec.top);
  for (let i = 0; i < index.length; i += 3) triangles.push([0, 1, 2].map((k) => [...p.slice(index[i + k] * 3, index[i + k] * 3 + 3)]));
  let worst = [0];
  for (const around of [0, 35, 90, 145, 180]) for (const down of [15, 30, 45]) {
    const area = holes(triangles, waist, around * Math.PI / 180, down * Math.PI / 180);
    if (area > worst[0]) worst = [area, around, down];
  }
  const ok = worst[0] <= LIMIT, judged = name in EVERYDAY;
  if (!ok && judged) failed++;
  console.log(`${ok ? 'ok  ' : judged ? 'FAIL' : 'open'} ${name}: at most ${Math.round(worst[0])} cm2 of road through the car${worst[0] ? `, seen ${worst[1]} degrees round from behind and ${worst[2]} down` : ''}`);
}
process.exit(failed ? 1 : 0);
