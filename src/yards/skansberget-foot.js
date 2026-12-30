// The foot of Skansberget towards Skanstorget (T46): the climbers on the old wall and four spring toys on the lawn before it, after the city's aerial photos of 2021 and 2025 (CC0).
// The wall itself: pipeline/park_walls.py. That the brown band along its top is a hedge or climbers says docs/reference/kastellgatan-haga-streets.md. How far it stands out above the wall, and what the toys are, is a guess.
import { playPlaces } from './kalltorp-play.js';
import { row } from './linnegatan-west-gardens.js';

const TOP = [[-583.9, 1240], [-584.9, 1245.5], [-585.9, 1251], [-586.7, 1256.5], [-587.5, 1262], [-588.3, 1267.5], [-589.1, 1273], [-590, 1278.5], [-590.9, 1284]];

// Up to 0.4 m above the wall. The game's ground slopes where the wall holds a step, some 3 m below its top: hence taller plants than the real ones. m
const HIGH = [3.2, 3.2, 3, 2.9, 3, 3.1, 2.8, 2.5];

/** Rows as features/yards.js takes them. */
export const FOOT_HEDGE = TOP.slice(1).map((to, i) => row(TOP[i], to, { kind: 'hedge', h: HIGH[i], wide: 0.8, luck: 0.6 }));

const PLACES = [{ things: [['rocker', -585.6, 1266.6, 0.3, 0.4, 'orange'], ['rocker', -583.4, 1266.6, 1.4, 0.6, 'orange'], ['rocker', -586.6, 1271, 0.8, 0.3, 'orange'], ['rocker', -586.6, 1275, 0.5, 0.7, 'orange']], edge: [] }];
export const footPlay = (ctx) => playPlaces(ctx, PLACES);
