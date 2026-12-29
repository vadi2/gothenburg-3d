// Mandolingatan's star houses and the slabs round them, x -3950 to -3525, z 5720 to 6070 (T57): Stjärnhusen of 1961 to 1964 (GAKO, Lars Ågren), fourteen houses with five points of homes round a stair drum; the stepped slabs on
// Speldosegatan and Lergöksgatan, the red tower between the stars, the parking house, offices and works. Outlines and heights: the city's survey (pipeline/far/mandolingatan.json), but the southern half of the slab on Lergöksgatan, younger than its roofs there,
// was drawn from the survey's lines of the walls and its heights are off its shadow. Roofs: the aerial photo of 2025. Walls: as far as they show from above, else a guess; those of the stars: a photo, see frolunda-art.js. docs/reference/frolunda.md
import { INDUSTRY, MODERN } from '../styles.js';
import { DECKS } from '../../yards/far/mandolingatan.js';
import { DECK, floorsOf, pinDecks } from './backa.js';
import { openRoofs } from './roof-pieces.js';
import { all, FELT, flat, floors, markStores, nameLooks, settleHouses, store } from './settle.js';

const DARK = '#434d55', SEDUM = '#6b6340', RED = '#c2503a';
/** Sixteen corners round (x, z), `r` metres away: [east, north, ...]. */
const drum = (x, z, r) => Array.from({ length: 16 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 8), -z + r * Math.sin((k * Math.PI) / 8)]).flat();
/** A star of nine floors; the drum of its stairs stands out of the roof. */
const star = ([x, z]) => [x, z, flat('#c9c3b5', '#56656f', { cap: '#a8a398', art: [{ kind: 'starface', wall: '#c9c3b5', field: '#a0978a', rail: '#d3cdbd' }], tower: [{ ring: drum(x - 0.1, z + 0.2, 7.5), h: 27.2, wall: '#5c6c74', gable: '#5c6c74', blind: 1, noPlant: 1, deck: '#56656f', cap: '#6b7780' }] })];
const STARS = [[-3578.4, 5737.3], [-3626.8, 5748.9], [-3571.1, 5786.75], [-3727.45, 5844.4], [-3678.65, 5834.2], [-3616.65, 5829.35], [-3567.25, 5836.5], [-3644.65, 5870.65], [-3672.65, 5911.95], [-3636.15, 5945.8], [-3596.25, 5915.95], [-3546.55, 5919.55], [-3539.85, 5969.1], [-3556.45, 6016.25]];
const speldose = flat(['#dcd6c8'], '#607880', { fresh: 1, balcony: { cols: ['#d5d2c8', '#a9623f', '#8ea0a8'], every: 2, from: 0, to: [0.16, -0.99], wide: 1, min: 12 } });
/** Pale to the street, over shops behind dark fronts; to the yard glazed balconies in three colours. */
const lergok = flat(['#d9d5ca', '#cfcbc0'], DARK, { fresh: 1, foot: [3.4, '#4a4d4f'], glazed: 1, balcony: { cols: ['#d7a63a', '#a9623f', '#8ea0a8'], every: 2, from: 1, to: [0.75, 0.66], wide: 1, min: 9 } });
const office = flat('#d8d6cc', undefined, { style: MODERN, roof: 'hipped', pitch: 0.12, sheet: '#bcc4b4', felt: undefined, cap: undefined });

/** The parking house: open floors, for on the aerial photo the sun shines through them into its shadow. The ramp in the west winds round an opening. The way in from the street is a guess. */
const DECK_BANDS = { kind: 'parked', slabs: [[-3, 0.5], [2.3, 3.4], [5.2, 6.3], [8.1, 9.2], [11, 12.1], [13.95, 15.05]], hex: '#a9aca9' };
const PARKED = { ...DECK, art: [{ ...DECK_BANDS, near: [-3688.55, -5976.8], ways: [[52, 60, 2.7]] }, ...[[-3669.3, -6020.5], [-3699.6, -6014.95], [-3728.8, -5957.15]].map((near) => ({ ...DECK_BANDS, near }))] };

const { LOOKS, named } = nameLooks('mandolin', [
  ...floors(9, STARS.map(star)),
  ...floors(7, [[-3747, 5802.55, speldose]]), ...floors(6, [[-3716.7, 5797.55, speldose]]), ...floors(5, [[-3690.75, 5793.25, speldose]]), ...floors(8, [[-3663.25, 5788.85, speldose]]),
  // Lergöksgatan from the north-west
  ...floors(8, [[-3784.7, 5814.2, lergok]]), ...floors(7, all(lergok, [[-3774.9, 5830.4], [-3740.9, 5878.9], [-3634.6, 5985.95], [-3605.55, 6011], [-3563.7, 6050.65]])),
  ...floors(6, all(lergok, [[-3759.8, 5855.65], [-3696.4, 5930.85]])), ...floors(9, all(lergok, [[-3725.05, 5890.3], [-3618.9, 5996.15]])), ...floors(8, [[-3716.45, 5908.3, lergok]]),
  ...floors(5, all(lergok, [[-3657.15, 5968.1], [-3586.6, 6033.15]])),
  ...floors(15, [[-3553.8, 5876.4, flat(RED, '#707c84', { fresh: 1, cap: RED, tower: [{ ring: [-3562.5, -5866, -3547.5, -5867.5, -3550.5, -5889, -3564.5, -5887], h: 49, wall: '#b9604c', gable: '#b9604c', blind: 1, noPlant: 1, deck: '#707c84', cap: '#c98a7a' }] })]]),
  // Works and offices west of the street
  ...floors(2, [[-3878.8, 5797.4, flat('#b9bbb6', '#687880', { style: INDUSTRY })], [-3826.6, 5885.5, flat('#cfcfc8', '#d0d8d0', { style: INDUSTRY })], ...all(office, [[-3805.85, 5933.1], [-3751.5, 5945.4]]),
    [-3782, 5955.8, flat('#d8d6cc', '#c0d0c0', { style: MODERN })], [-3780.7, 5945.8, flat('#a9b8b4', '#889890', { style: MODERN })]]),
  [-3704.6, 5990.05, PARKED], [-3709.65, 6014.85, store('#a9aca9', SEDUM)],
  // Laundries, stores and garages; the younger ones under sedum
  ...all(store('#b9b3a4', FELT), [[-3569.4, 5760.65], [-3746.85, 5925]]), ...all(store('#8a7a68', '#707880'), [[-3809.4, 5838.75], [-3838.8, 5830.4], [-3537.3, 5812.7], [-3643.05, 5845.9]]),
  ...all(store('#77695a', SEDUM), [[-3583.6, 5882.35], [-3533.85, 5886.85], [-3570.65, 5935.75], [-3530.4, 6051.8]]), [-3536.2, 5944.15, store('#b9b3a4', FELT)],
]);
export { LOOKS };

/** Looks for the houses round Mandolingatan. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  // Its two sharp ends are cut off: a roof with a corner below 50 degrees gets no parapet
  openRoofs(buildings, [[-3704.6, 5990.05, [[-3741, 5976.4], [-3742.2, 5976.6], [-3741.6, 5982.4], [-3738, 5990], [-3730.6, 5995.8], [-3723.4, 5995.3], [-3722.9, 5994.1]]]]);
  pinDecks(buildings, floorsOf(DECKS)); // its cars stand on its roof: far-yards.js
  markStores(buildings, LOOKS);
  return found;
}
