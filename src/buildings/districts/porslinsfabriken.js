// Porslinsfabriken between Kvillegatan and Backaplan, 377 flats of 2009 to 2013 where the china factory stood (Semrén & Månsson for Peab).
// Colours read off agents' photos of the yards, used as reference only; the parts of the tower also from the city's air photo of 2025.
import { FRESH, LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const SHEET = '#dedfdc', TEAL = '#2a8078', DARK = '#34373b';
const flats = (more) => ({ style: LAMELLA, stack: 0, roof: 'flat', ...more });
// Floors are 2.8 m here, lower than the game would guess, so each look has their number (`hall`).
/** By the moat in the north: pale plaster, windows joined by orange boards, dark balconies. */
const plaster = flats({ walls: ['#d8d4ca'], cap: '#3a3c3e', board: 0.25, balcony: { cols: [DARK], every: 3, min: 12 }, dress: { between: '#cf8522', min: 9 } });
/** Round the yard in the south: white panels, green-blue balconies on most sides. */
const panels = flats({ walls: [SHEET], cap: '#a9afb1', board: 0.25, balcony: { cols: [TEAL], every: 4, from: 0, min: 14 } });

export const LOOKS = {
  porslin4: { ...plaster, hall: 4, plain: 1, balcony: undefined },
  porslin6: { ...plaster, hall: 6 },
  porslin7: { ...plaster, hall: 7 },
  porslinRedEnds: { ...plaster, hall: 6, gable: '#5f3733', ends: 0.4 },
  porslinPoint6: { ...panels, hall: 6, balcony: { ...panels.balcony, min: 10 } },
  porslinPoint7: { ...panels, hall: 7 },
  porslinLong: { ...panels, hall: 5, balcony: { cols: [TEAL], every: 3, min: 14 } },
  // The tower is three houses in one outline: pale panels to the north, beige plaster to the south-east, and between them a taller one of dark sheet.
  // Their heights are those of the roofs in the city's base map.
  // The two blocks stand 0.1 to 0.2 m outside the outline, or its walls would show through them. Where its door is, is not known (`shut`).
  porslinTower: { ...panels, walls: ['#c9ccd0'], plain: 1, balcony: undefined, hall: 16, noPlant: 1, shut: 1, tower: [
    { ring: [-850.7, 1356.33, -844.8, 1349.57, -836.7, 1356.9, -842.9, 1363.7], h: 45.8, ground: 1, style: FRESH, wall: '#c6bda9', cap: '#6b6558' },
    { ring: [-852, 1354.6, -842.55, 1363.43, -850.45, 1372.12, -859.7, 1363], h: 53.3, ground: 1, style: FRESH, wall: '#3a3c3f', cap: '#4d4f55' },
  ] },
};

// A point inside each house (metres east and north), its look, its height in metres.
const HOUSES = [
  [-810, 1356, 'porslin6'], [-831, 1368, 'porslin6'], [-824, 1335, 'porslin4'], [-805, 1311, 'porslin7'],
  [-839, 1318, 'porslinRedEnds'],
  [-850, 1364, 'porslinTower', 45.1, 1],
  [-861, 1252, 'porslinPoint7'], [-841, 1269, 'porslinPoint7'], [-864, 1292, 'porslinPoint7'], [-894, 1299, 'porslinPoint7'],
  [-923, 1295, 'porslinPoint7'], [-879, 1232, 'porslinPoint7'], [-898, 1216, 'porslinPoint6'],
  [-935, 1255, 'porslinLong'],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
