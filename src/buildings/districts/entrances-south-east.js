// Doors in Skår, Kallebäck and along Mölndal's edge, given to the houses by entrances.js (T54). [x, z] on a wall, in metres.
import { giveDoors } from './entrances.js';

// From OpenStreetMap (ODbL), 25 December 2026: nodes with the tag `entrance`. Nobody has mapped more of them here.
const MAPPED = [
  [2668.0, 3618.8], [2709.5, 3640.1], [2730.0, 3695.3], [2718.9, 3653.8], // works on the slope at Flöjelbergsgatan
  [2542.5, 3666.8], [2549.6, 3692.1], [2555.9, 3714.3], [2557.1, 3763.2], [2570.6, 3799.0], [2587.5, 3883.5], // and by the river
  [2879.9, 4021.7], [2868.2, 3978.5], [2831.5, 4131.6], [2948.0, 4154.3], [2946.9, 4133.9], // round the yard with the red shed
  [2918.3, 4181.5], [2964.5, 4222.8], [2975.1, 4287.3], [2970.2, 4434.5], [3011.5, 4518.0], // south of it
];
// Guesses. These houses had a door against a garage, a shed or a garden wall, or none at all; now it is in the middle of the wall towards the street or the yard.
const BY_HAND = [
  [2699.3, 2118.7], [2804.6, 2232.3], [2580.2, 2099.8], [2648.2, 1798.7], // villas in Skår
  [2498.9, 2982.8], [2744.8, 3676.9], // the office by the motorway, a hall at Flöjelbergsgatan
  [2569, 4431.1], [2561, 4492.5], [2545, 4400.2], // shops and the parking deck at the southern edge: where they were, now on the ground
  [2746.3, 4382.9], [2754, 4413.4], [3045.9, 4444.2], // a white hall and an office there: the same
  [2121.9, 3849.7], // a villa at Krokslätt: past the shed that stood before its door
  [2434.2, 2276], [2451.3, 2272], [2466.6, 2271.3], [2484.1, 2272.9], // the long house in Kallebäck: at the end of its paved ways, between the balconies
  [2542.8, 4080.4], [2523.8, 4025.1], // the school at Krokslätts Fabriker: two free walls, not the one behind the glazed restaurant
];

export const LOOKS = {};
export const settle = (buildings) => giveDoors(buildings, [...MAPPED, ...BY_HAND].flat());
