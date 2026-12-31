// Front gardens in the inner city, seen on the city's aerial photo of 2025 (CC0) (T42): the pavement ends at them, elsewhere it runs on to the wall. x east, z south, metres; their lawns are in pipeline/seen_ground.py.
import { pointInRing } from '../core/geo.js';

const FRONT_GARDENS = [
  [486, 1080, 486, 1096, 561, 1090.6, 561, 1075], // Geijersgatan, with the fronts of the houses
];

export const frontGarden = (x, z) => FRONT_GARDENS.some((ring) => pointInRing(x, z, ring));
