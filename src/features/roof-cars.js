// The cars on the roofs of parking decks and of the tram depot in Gårda. Where they stand: buildings/districts/parking-west.js, south-of-the-hospital.js, works-roofs.js, molndal-south-roofs.js, krokslatt-north-offices.js, lorensberg-deck.js, biskopsgarden-decks.js, fyrklover.js, hogsbo-tops.js and decks-from-above.js. src/traffic/parked.js draws them with all others.
import { flatToXZArray, pointInRing, rng } from '../core/geo.js';
import { PARAPET, behindParapet } from '../buildings/roofs.js';
import { signedArea } from '../buildings/shapes.js';
import { WALL } from '../buildings/styles.js';
import { CARS as WEST_CARS } from '../buildings/districts/parking-west.js';
import { CARS as SOUTH_CARS } from '../buildings/districts/south-of-the-hospital.js';
import { DECK_CARS } from '../buildings/districts/works-roofs.js';
import { CARS as MOLNDAL_SOUTH } from '../buildings/districts/molndal-south-roofs.js';
import { CARS as KROKSLATT } from '../buildings/districts/krokslatt-north-offices.js';
import { DECK_CARS as KVILLERED_CARS } from '../buildings/districts/fyrklover.js';
import { CARS as BISKOPSGARDEN } from '../buildings/districts/biskopsgarden-decks.js';
import { CARS as LORENSBERG } from '../buildings/districts/lorensberg-deck.js';
import { CARS as HOGSBO } from '../buildings/districts/hogsbo-tops.js';
import { CARS as FROM_ABOVE } from '../buildings/districts/decks-from-above.js';

const CARS = [...WEST_CARS, ...SOUTH_CARS, ...DECK_CARS, ...LORENSBERG, ...KROKSLATT, ...MOLNDAL_SOUTH, ...KVILLERED_CARS, ...BISKOPSGARDEN, ...HOGSBO, ...FROM_ABOVE];
const LONG = 5, WIDE = 1.95; // m: what fits between the lines
const PATIENCE = 900; // frames for the houses to be built
const LIFT = 0.08, CLEAR = 0.02; // m: what parked.js adds for the asphalt it lays elsewhere, and what is left of it here

export default {
  name: 'roof-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick) {
      if (!ctx.buildings) return; // ?only=
      const list = ctx.buildings.data;
      const left = new Set(CARS), random = rng(48), own = rng(53);
      for (let i = 0; i < list.length; i++) {
        if (i % 2000 === 1999) yield;
        const b = list[i];
        if (b.c !== 'parking' && b.look !== 'mileLow' && b.look !== 'gardaDepot') continue; // cars also stand on the tram depot in Gårda; the shops of molndalsvagen.js have a car park on the roof
        const ring = flatToXZArray(b.r[0]);
        for (const row of left) {
          if (!pointInRing(row.on[0], -row.on[1], ring)) continue;
          left.delete(row);
          let low = Infinity;
          for (let k = 0; k < ring.length; k += 2) low = Math.min(low, ctx.heightAt(ring[k], ring[k + 1]));
          let top = Math.max(low, b.floor ?? -Infinity) + (row.rise ?? 0) + b.h / 10 - PARAPET;
          if (b.works) { // where the house as built has its roof: on a slope that is higher
            for (let n = 0; n < PATIENCE && !ctx.buildings.walls; n++) yield 'wait';
            const { walls, drawn } = ctx.buildings;
            if (walls) {
              const [base, eaves] = walls.subarray(drawn.indexOf(b) * WALL);
              top = base + eaves - (behindParapet(Math.abs(signedArea(ring)), b.h / 10) ? PARAPET : 0);
            }
          }
          const y = top - LIFT + CLEAR, along = Math.atan2(row.way[0], -row.way[1]);
          const dice = row.rise ? own : random; // the cars on the other roofs stay as they were
          for (const [x, north] of row.cars) {
            let car = pick(dice);
            for (let t = 0; t < 20 && (car.type.length > LONG || car.type.width > WIDE); t++) car = pick(dice);
            cars.push({ x, z: -north, y, rot: along + (dice() < 0.7 ? 0 : Math.PI) + (dice() - 0.5) * 0.04, pitch: 0, roll: 0, type: car.type, paint: car.paint, looks: dice(), lot: true, onRoof: true });
          }
        }
      }
      ctx.stats.roofCars = CARS.reduce((n, row) => n + (left.has(row) ? 0 : row.cars.length), 0);
      yield;
    });
  },
};
