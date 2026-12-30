// The cars on the roofs of parking decks. Where they stand: buildings/districts/parking-west.js, south-of-the-hospital.js, works-roofs.js, molndal-south-roofs.js, krokslatt-north-offices.js, lorensberg-deck.js, biskopsgarden-decks.js, fyrklover.js, hogsbo-tops.js, kanold.js, masthugg-riverfront.js and landmarks/focushuset.js. src/traffic/parked.js draws them with all others.
import { flatToXZArray, pointInRing, rng } from '../core/geo.js';
import { PARAPET } from '../buildings/roofs.js';
import { CARS as WEST_CARS } from '../buildings/districts/parking-west.js';
import { CARS as SOUTH_CARS } from '../buildings/districts/south-of-the-hospital.js';
import { DECK_CARS } from '../buildings/districts/works-roofs.js';
import { CARS as MOLNDAL_SOUTH } from '../buildings/districts/molndal-south-roofs.js';
import { CARS as KROKSLATT } from '../buildings/districts/krokslatt-north-offices.js';
import { DECK_CARS as KVILLERED_CARS } from '../buildings/districts/fyrklover.js';
import { CARS as BISKOPSGARDEN } from '../buildings/districts/biskopsgarden-decks.js';
import { CARS as LORENSBERG } from '../buildings/districts/lorensberg-deck.js';
import { CARS as FOCUS } from './landmarks/focushuset.js';
import { CARS as HOGSBO } from '../buildings/districts/hogsbo-tops.js';
import { CARS as KANOLD } from '../buildings/districts/kanold.js';
import { CARS as RIVERFRONT } from '../buildings/districts/masthugg-riverfront.js';

const CARS = [...WEST_CARS, ...SOUTH_CARS, ...DECK_CARS, ...LORENSBERG, ...KROKSLATT, ...MOLNDAL_SOUTH, ...KVILLERED_CARS, ...BISKOPSGARDEN, ...HOGSBO, ...FOCUS, ...KANOLD, ...RIVERFRONT];
const LONG = 5, WIDE = 1.95; // m: what fits between the lines
const LIFT = 0.08, CLEAR = 0.02; // m: what parked.js adds for the asphalt it lays elsewhere, and what is left of it here

export default {
  name: 'roof-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick) {
      if (!ctx.buildings) return; // ?only=
      const list = ctx.buildings.data;
      const left = new Set(CARS), random = rng(48), own = rng(53);
      const park = (row, y) => {
        const along = Math.atan2(row.way[0], -row.way[1]);
        const dice = row.rise ? own : random; // the cars on the other roofs stay as they were
        for (const [x, north] of row.cars) {
          let car = pick(dice);
          for (let t = 0; t < 20 && (car.type.length > LONG || car.type.width > WIDE); t++) car = pick(dice);
          cars.push({ x, z: -north, y, rot: along + (dice() < 0.7 ? 0 : Math.PI) + (dice() - 0.5) * 0.04, pitch: 0, roll: 0, type: car.type, paint: car.paint, looks: dice(), lot: true, onRoof: true });
        }
      };
      for (let i = 0; i < list.length; i++) {
        if (i % 2000 === 1999) yield;
        const b = list[i];
        if (b.c !== 'parking' && b.look !== 'mileLow') continue; // the shops of molndalsvagen.js have a car park on the roof
        const ring = flatToXZArray(b.r[0]);
        for (const row of left) {
          if (!row.on || !pointInRing(row.on[0], -row.on[1], ring)) continue;
          left.delete(row);
          let low = Infinity;
          for (let k = 0; k < ring.length; k += 2) low = Math.min(low, ctx.heightAt(ring[k], ring[k + 1]));
          park(row, Math.max(low, b.floor ?? -Infinity) + (row.rise ?? 0) + b.h / 10 - PARAPET - LIFT + CLEAR);
        }
      }
      if (ctx.landmarksReady) for (const row of [...left]) if (row.top !== undefined) { left.delete(row); park(row, row.top - LIFT + CLEAR); } // the deck of a landmark, which is not in the list
      ctx.stats.roofCars = CARS.reduce((n, row) => n + (left.has(row) ? 0 : row.cars.length), 0);
      yield;
    });
  },
};
