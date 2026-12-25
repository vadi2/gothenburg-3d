// Porslinsfabriken between Kvillegatan and Backaplan, 377 flats of 2009 to 2013 where the china factory stood (Semrén & Månsson for Peab).
// Colours read off agents' photos of the yards, used as reference only; roofs and the parts of the tower from the city's air photo of 2025.
import { FRESH, LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const ROOF = ['#8d989f'], SHEET = '#dedfdc', TEAL = '#1f7a73', DARK = '#34373b';
const flats = (more) => ({ style: LAMELLA, fresh: 1, roof: 'flat', deck: ROOF, glazed: 1, ...more });
// Floors are 2.8 m here, lower than the game would guess, so each look has their number (`hall`).
/** By the moat in the north: pale plaster, windows joined by orange boards, dark balconies. */
const plaster = flats({ walls: ['#d8d4ca'], cap: '#3a3c3e', board: 0.25, balcony: { cols: [DARK], every: 3, min: 12 }, dress: { between: '#cf8522', min: 9 } });
/** Round the yard in the south: white panels, green-blue balconies on every side. */
const panels = flats({ walls: [SHEET], cap: '#a9afb1', board: 0.25, balcony: { cols: [TEAL], every: 4, from: 0, min: 14 } });

export const LOOKS = {
  porslin4: { ...plaster, hall: 4, plain: 1, balcony: undefined },
  porslin6: { ...plaster, hall: 6 },
  porslin7: { ...plaster, hall: 7 },
  porslinRedEnds: { ...plaster, hall: 6, gable: '#6b302c', ends: 0.4 },
  porslinPoint6: { ...panels, hall: 6 },
  porslinPoint7: { ...panels, hall: 7 },
  porslinLong: { ...panels, hall: 5, balcony: { cols: [TEAL], every: 3, min: 14 } },
  // The tower is three houses in one outline: pale panels to the north, beige plaster to the south-east, and between them a taller one of dark sheet.
  porslinTower: { ...panels, walls: ['#c9ccd0'], plain: 1, balcony: undefined, hall: 13, noPlant: 1, tower: [
    { ring: [-850.6, 1356.4, -844.7, 1349.65, -836.7, 1356.9, -842.9, 1363.7], h: 39.5, ground: 1, style: FRESH, wall: '#cbbf9f', cap: '#6b6558' },
    { ring: [-852, 1354.6, -842.7, 1363.3, -850.7, 1371.9, -859.7, 1363], h: 44.4, ground: 1, style: FRESH, wall: '#3b3b42', cap: '#4d4f55' },
  ] },
};

// A point inside each house (metres east and north), its look, its height in metres.
const HOUSES = [
  [-810, 1356, 'porslin6'], [-831, 1368, 'porslin6'], [-824, 1335, 'porslin4'], [-805, 1311, 'porslin7'],
  [-839, 1318, 'porslinRedEnds'],
  [-850, 1364, 'porslinTower', 37, 1],
  [-861, 1252, 'porslinPoint7'], [-841, 1269, 'porslinPoint7'], [-864, 1292, 'porslinPoint7'], [-894, 1299, 'porslinPoint7'],
  [-923, 1295, 'porslinPoint7'], [-879, 1232, 'porslinPoint7'], [-898, 1216, 'porslinPoint6'],
  [-935, 1255, 'porslinLong'],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
