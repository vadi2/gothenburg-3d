// The foot of Skansberget towards Skanstorget (T46): the climbers on the old wall and four spring toys on the lawn before it, after the city's aerial photos of 2021 and 2025 (CC0).
// The wall itself: pipeline/park_walls.py. That the brown band along its top is a hedge or climbers says docs/reference/kastellgatan-haga-streets.md. How far it stands out above the wall, and what the toys are, is a guess.
import { playPlaces } from './kalltorp-play.js';
import { row } from './linnegatan-west-gardens.js';

const TOP = [[-584.6, 1240.2], [-585.6, 1245.5], [-586.6, 1251], [-587.4, 1256.5], [-588.2, 1262.1], [-589, 1267.6], [-589.8, 1273.1], [-590.7, 1278.6], [-591.6, 1283.8]];

// Up to 0.4 m above the wall. The game's ground slopes where the wall holds a step, up to 2.9 m below its top: hence taller plants than the real ones. m
const HIGH = [3.1, 3, 2.6, 2.7, 2.9, 2.6, 2.2, 2];

/** Rows as features/yards.js takes them. */
export const FOOT_HEDGE = TOP.slice(1).map((to, i) => row(TOP[i], to, { kind: 'hedge', h: HIGH[i], wide: 1, luck: 0.6 }));

const PLACES = [{ things: [['rocker', -585.6, 1266.6, 0.3, 0.4, 'orange'], ['rocker', -583.4, 1266.6, 1.4, 0.6, 'orange'], ['rocker', -586.6, 1271, 0.8, 0.3, 'orange'], ['rocker', -586.6, 1275, 0.5, 0.7, 'orange']], edge: [] }];
export const footPlay = (ctx) => playPlaces(ctx, PLACES);
