// The foot of Skansberget towards Skanstorget (T46): the climbers on the old wall and the thick orange and yellow rings and waves that lie on the lawns before it and across the street, after the city's aerial photos of 2021 and 2025 (CC0).
// The wall itself: pipeline/park_walls.py. That the brown band along its top is a hedge or climbers says docs/reference/kastellgatan-haga-streets.md. How far it stands out above the wall, and what the rings are, some 0.4 m high and to sit or balance on, is a guess.
import { playPlaces } from './kalltorp-play.js';
import { row } from './linnegatan-west-gardens.js';

const TOP = [[-583.9, 1240], [-584.9, 1245.5], [-585.9, 1251], [-586.7, 1256.5], [-587.5, 1262], [-588.3, 1267.5], [-589.1, 1273], [-590, 1278.5], [-590.9, 1284]];

// Up to 0.4 m above the wall. The game's ground slopes where the wall holds a step, some 3 m below its top: hence taller plants than the real ones. m
const HIGH = [3.2, 3.2, 3, 2.9, 3, 3.1, 2.8, 2.5];

/** Rows as features/yards.js takes them. */
export const FOOT_HEDGE = TOP.slice(1).map((to, i) => row(TOP[i], to, { kind: 'hedge', h: HIGH[i], wide: 0.8, luck: 0.6 }));

const PLACES = [
  { things: [['ring', -584.2, 1266.2, 0, 0.4, 'orange'], ['ring', -582, 1267.1, 0, 0.6, 'orange'], ['wave', -585.8, 1271.1, 0.53, 0.3, 'orange'], ['wave', -586, 1275.4, 0.5, 0.7, 'orange']], edge: [] },
  { things: [['ring', -532.6, 1269.7, 0, 0.4, 'orange'], ['wave', -529.8, 1271, -0.42, 0.5, 'orange'], ['ring', -536.8, 1272.5, 0, 0.3, 'yellow']], edge: [] }, // on Skanstorget's lawn (T42)
];
export const footPlay = (ctx) => playPlaces(ctx, PLACES);
