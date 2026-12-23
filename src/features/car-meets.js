// Gatherings of old cars built in Gothenburg, at two places by the water. Placed by the generator given to ctx.parking;
// src/traffic/parked.js draws them with its own cars and makes them solid.
import { rng } from '../core/geo.js';

// Owners of old ones like to meet by the water on a summer evening: middle of the row, which way they face, and who is there.
const MEETS = [
  { x: -362, z: 2, rot: 5 * Math.PI / 12, cars: ['amazon2', 'pv', 'p1800', 'amazonEstate', 's144'] },   // Packhusplatsen
  { x: -1640, z: 44, rot: 7 * Math.PI / 12, cars: ['pv', 'tourer', 'amazon', 'p1800'] },          // Lindholmen, not far from where the first one left the works in 1927
];
const LIFT = 0.08, PAVING = 0.02; // m: what parked.js adds to y; how far the paving lies above the ground

export default {
  name: 'car-meets',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick) {
      const found = [], me = ctx.player.position;
      gather(ctx, found, pick);
      const free = cars.filter((c) => !found.some((f) => Math.hypot(c.x - f.x, c.z - f.z) < 5)); // they have this corner of the car park
      cars.length = 0; for (const c of free) cars.push(c);
      for (const c of found) if (Math.hypot(c.x - me.x, c.z - me.z) > 5) cars.push(c); // not on top of the rider
      yield;
    });
  },
};

/** A car as parked.js wants it, with its wheels on the ground. */
function standing({ heightAt }, x, z, rot, type, paint, random) {
  const s = Math.sin(rot), c = Math.cos(rot), half = type.wheelbase / 2, front = heightAt(x + s * half, z + c * half), back = heightAt(x - s * half, z - c * half);
  const roll = Math.atan2(heightAt(x + c * 0.8, z - s * 0.8) - heightAt(x - c * 0.8, z + s * 0.8), 1.6);
  return { x, z, y: (front + back) / 2 + PAVING - LIFT, rot, pitch: -Math.atan2(front - back, half * 2), roll, type, paint, looks: random(), fade: 0.7 + 0.3 * random() };
}

function gather(ctx, out, pick) {
  for (const { x, z, rot, cars } of MEETS) {
    const random = rng(Math.round(x * 7 + z)), s = Math.sin(rot), c = Math.cos(rot);
    cars.forEach((name, i) => {
      const side = (i - (cars.length - 1) / 2) * 3.1, along = (random() - 0.5) * 0.5, { type, paint } = pick(random, name);
      const car = standing(ctx, x + side * c + along * s, z - side * s + along * c, rot + (random() - 0.5) * 0.12, type, paint, random);
      if (![-1.8, 0, 1.8].some((d) => ctx.blockedAt(car.x + d * s, car.z + d * c) || ctx.postAt?.(car.x + d * s, car.z + d * c, 0.5, 1, 0.01))) out.push(car);
    });
  }
}
