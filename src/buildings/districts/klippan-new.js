// Klippan's houses of the 2000s, between the old brewery and Oscarsleden: flats in brown brick under sheet, white cubes and a black terrace in their yard, flats and an office
// by the empty yard of Kungsladugården, and the big block of the 1990s with a glass roof. From photos in two reports on the plan for that yard and the
// aerial photo of 2025, see docs/reference/klippan-manor.md. Which side has what is read off slanting aerial photos where no photo shows it from the ground.
import { LAMELLA, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const all = { from: 0, upto: 1 }, GREY = '#70767a', FRAME = '#8d9496';
const STREET = [-0.56, 0.83], YARD = [0.56, -0.83]; // the way the long sides of the brown row by the lane look, [east, north]

/** The windows of a nearly closed gable of 13 m: one wide and two slits on each floor, two slits in the attic. */
const gable = { ...all, bare: 1, smooth: 1, frame: '#77797a', panes: [...[1, 4.1, 7.1].flatMap((y) => [[0.43, y, 1.7, 1.2], [0.64, y, 0.5, 1.2], [0.78, y, 0.5, 1.2]]), [0.5, 10, 0.55, 1.1], [0.6, 12, 0.5, 1]] };
/** Brown brick, three floors and an attic under pale sheet, grey balconies to the yard. */
const row = (sheet, yard) => ({
  style: LAMELLA, fresh: 1, plain: 1, walls: ['#7c7063'], brick: 1, roof: 'gabled', pitch: 0.88, steep: 1, eaves: 0.25, soffit: GREY, sheet, cap: GREY, lights: 1,
  dress: { fronts: [{ to: yard, min: 15, parts: [{ ...all, boxes: GREY, every: 5.2 }] }, { max: 15, parts: [gable] }] },
});

export const LOOKS = {
  klippanRow: row('#9ca5a9', YARD),
  klippanRowWest: row('#8b989f', [0.91, 0.41]),
  klippanCube: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#e6e6e2'], roof: 'flat', felt: '#e4e4e2', cap: '#9a9e9f', noPlant: 1, stack: 0, dress: { fronts: [{ to: [-0.76, 0.65], parts: [{ ...all, boxes: '#8d9293', every: 5.5 }] }] } },
  klippanTerrace: { style: WOOD, fresh: 1, plain: 1, walls: ['#303234'], brick: 1, roof: 'gabled', pitch: 0.3, sheet: '#76868f', cap: '#4c5357', soffit: '#4c5357', lights: 0, dress: { fronts: [{ parts: [{ ...all, bands: 2, every: 3.9, gap: 0.95, frame: '#5a5e60' }] }] } },
  klippanShed: { style: WOOD, fresh: 1, plain: 1, walls: ['#26282a'], brick: 1, roof: 'flat', felt: '#d5dadb', cap: '#d9dcdc', noPlant: 1, stack: 0, blind: 1, gable: '#26282a' },
  // Boards of oiled wood. To the empty yard high wide windows and one tall door, up in the gable a bay of glass, four dark boxes along the ridge.
  klippanOffice: {
    style: WOOD, fresh: 1, plain: 1, walls: ['#6c5030'], brick: 1, roof: 'gabled', pitch: 0.42, eaves: 0.15, soffit: '#5a6468', sheet: '#7b8a92', cap: '#5a6468', lights: 0,
    chimneys: [{ at: [0.14, 0.38, 0.62, 0.86], off: 0.18, size: [1.25, 0.8], up: 1, col: '#4a5356' }],
    dress: { fronts: [
      { to: [0.53, -0.85], parts: [{ ...all, bare: 2, frame: '#59666a', panes: [[0.62, 5, 1.5, 2.5, 0.4], [0.06, 3.9, 0.55, 1]] }] },
      { to: [0.85, 0.53], parts: [{ ...all, bare: 2, frame: '#3c3a34', panes: [[0.42, 3.9, 3.3, 1.15], [0.66, 3.9, 3.3, 1.15], [0.89, 3.9, 3.3, 1.15], [0.89, 0.9, 3.3, 1.2]], plates: [[0.16, 0.05, 2.9, 3.9, '#664419']] }] },
      { to: [-0.85, -0.53], parts: [{ ...all, bare: 2, frame: '#3c3a34', panes: [[0.15, 3.9, 3.3, 1.15], [0.4, 3.9, 3.3, 1.15], [0.65, 3.9, 3.3, 1.15], [0.88, 3.9, 3.3, 1.15], [0.65, 0.9, 3.3, 1.2]] }] },
      { to: [-0.53, 0.85], parts: [{ ...all, bare: 2 }] },
    ] },
  },
  // Dark brick under steep blue-grey sheet: long balconies and strips of glass to the lawn, four pale boxes on the roof to the lane.
  klippanLawn: {
    style: LAMELLA, fresh: 1, plain: 1, walls: ['#664f45'], brick: 1, roof: 'gabled', pitch: 1, steep: 1, eaves: 0.2, soffit: '#6d7b84', sheet: '#74858f', cap: '#6d7b84', lights: 0,
    boxes: [{ col: '#5f6a68', sill: 0.5, at: [0.2, 0.36, 0.6, 0.76], wide: 3, to: [-0.66, -0.76] }, { col: '#c3cbce', sill: 1.4, at: [0.1, 0.42, 0.58, 0.9], wide: 2, to: [0.66, 0.76] }],
    dress: { fronts: [
      { to: [-0.66, -0.76], parts: [
        { from: 0, upto: 0.37, bands: 1, every: 3.2, gap: 0.5, frame: '#d9dad6', gallery: '#7f8788', doors: 0 }, { from: 0.37, upto: 0.43, bands: '#87938f', every: 2.1, gap: 0.2, frame: '#a9b2b0' },
        { from: 0.43, upto: 0.93, bands: 1, every: 3.2, gap: 0.5, frame: '#d9dad6', gallery: '#7f8788', doors: 0 }, { from: 0.93, upto: 1, bands: '#87938f', every: 2.4, gap: 0.2, frame: '#a9b2b0' },
      ] },
      { max: 14, parts: [{ ...all, bare: 1, smooth: 1, frame: '#8b9294', panes: [[0.5, 9.6, 1, 1.2], ...[1.5, 4.3, 7.1].map((y) => [0.48, y, 0.45, 0.55])] }] },
    ] },
  },
  // Orange plaster over a grey ground floor, a white field in the front to the yard, dark balconies; between them a hall under a ridge of glass.
  klippanBig: {
    style: LAMELLA, walls: ['#a26a4a'], roof: 'flat', felt: '#727a80', cap: '#3f4447', noPlant: 1, stack: 0, foot: [3.1, '#8f9294'], fields: { col: '#dcdedd', at: [[0.31, 0.86]], to: [0.86, 0.5] },
    balcony: { cols: ['#51575c'], every: 4, min: 20 }, pyramid: { at: [-3478.5, 1942.5], half: [8.5, 5.5], rise: 2.2, way: [0.506, -0.862] },
  },
  klippanBigTop: { style: LAMELLA, walls: ['#a26a4a'], roof: 'flat', felt: '#727a80', cap: '#3f4447', stack: 0, foot: [3.1, '#8f9294'], overlook: 1, balcony: { cols: ['#51575c'], every: 4, min: 10 } },
};

const HOUSES = [
  [-3439.9, 1922.3, 'klippanOffice', undefined, undefined, undefined, 2], [-3415.3, 1885.1, 'klippanLawn', undefined, undefined, undefined, 3],
  ...[[-3442.2, 1955.4], [-3463.3, 1975.2], [-3492.2, 1989.9]].map((p) => [...p, 'klippanRow', undefined, undefined, undefined, 3]), [-3509.3, 2020.1, 'klippanRowWest', undefined, undefined, undefined, 3],
  ...[[-3438.8, 1983.5], [-3459, 1999.6], [-3482.6, 2012.7]].map((p) => [...p, 'klippanCube', undefined, undefined, undefined, 3]),
  [-3449.5, 2004, 'klippanTerrace', undefined, undefined, undefined, 2], [-3423.6, 1962, 'klippanShed'],
  [-3476, 1945.1, 'klippanBig', undefined, undefined, undefined, 7], [-3489.3, 1926.5, 'klippanBigTop', undefined, undefined, undefined, 10],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
