// The works at the foot of the wood south of Sandarna (T39), once drawn as three halls: roofs read off the city's aerial photo of 2025, with the city's roof outlines (CC0); the houses are cut
// in pipeline/blocks/sandarna_works.py. What the walls are made of cannot be seen from the air: plain render or sheet is assumed, and so is how high the ridges stand over the eaves.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const flat = { plain: 1, roof: 'flat', cap: '#6d7374', deck: ['#5b6167'], noPlant: 1, stack: 0 };
const house = (wall, more) => ({ style: LAMELLA, walls: [wall], brick: 0, balcony: 0, ...flat, ...more }), shop = (wall, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, ...flat, ...more });
const long = (wall, felt) => ({ style: INDUSTRY, walls: [wall], brick: 0, plain: 1, roof: 'gabled', pitch: 0.12, pasted: 1, felt, lights: 0, stack: 0, noPlant: 1 });
/** Two slopes of sheet on a flat roof, up to its edge; `skin`: of the side of the first two corners, then of the other. */
const slopes = (skin, at, more) => ({ at, skin, walls: 0.6, rise: 1.4, ...more });
/** A long roof light; the first two corners are those of a long side. */
const strip = (skin, at, rise = 0.7) => ({ at, skin, walls: 0.3, rise });

export const LOOKS = {
  worksRedGable: { style: LAMELLA, walls: ['#d3c6b2'], brick: 0, plain: 1, roof: 'gabled', tiles: 1, pitch: 0.4, felt: '#c2765a', lights: 0 },
  worksRoad: house('#b9b3a4', { works: [slopes(['zinc', 'slate'], [-3585, 2833.2, -3599.4, 2846.6, -3588.4, 2856.4, -3580.6, 2843.4])] }),
  worksWestEnd: house('#c9c1b0', { deck: ['#7f8b92'] }),
  worksBend: house('#c9c1b0', { works: [slopes(['zinc', 'steel'], [-3597.4, 2862.4, -3583.9, 2865.2, -3583.4, 2881.2, -3600.9, 2877.9], { ridge: 0.55 })] }),
  worksBendEast: house('#c9c1b0', { works: [slopes(['zinc', 'steel'], [-3583.6, 2865.2, -3563.5, 2859.1, -3557.4, 2873.9, -3583, 2881.2], { ridge: 0.6 })] }),
  worksTerrace: shop('#c9c1b0', { deck: ['#b9c2b8'] }),
  worksLowRow: shop('#a8705a'),
  worksLongWest: house('#c4c0b4', { works: [slopes(['steel', 'estrid'], [-3649, 2926.6, -3625, 2886.6, -3620.9, 2896.8, -3640.7, 2931], { ridge: 0.5 })] }),
  worksLongNorth: house('#c4c0b4', { works: [slopes(['steel', 'steel'], [-3623.4, 2886.6, -3583.6, 2893.4, -3585.4, 2902, -3620, 2895.8])] }),
  worksAcross: house('#c4c0b4', { works: [slopes(['estrid', 'paleBlue'], [-3587.2, 2917, -3582.7, 2894, -3572.4, 2895.8, -3576.9, 2917])] }),
  worksWorkshop: shop('#b9b3a4', { deck: ['#7a838a'], works: [
    strip('glass', [-3610.7, 2899.8, -3612.8, 2915.2, -3615.4, 2914.8, -3613.5, 2900.2]), strip('glass', [-3600, 2900.6, -3602, 2916.6, -3604.6, 2916.4, -3602.8, 2900.8]),
    strip('glass', [-3593.9, 2902.2, -3595.4, 2916.8, -3597.3, 2916.8, -3595.8, 2902.4]), strip('glass', [-3589.6, 2903.2, -3590.8, 2916.6, -3592.6, 2916.6, -3591.4, 2903.4]),
  ] }),
  worksSouth: shop('#a3a7a6', { works: [slopes(['steel', 'link'], [-3615.2, 2927.6, -3602.6, 2929.9, -3603.3, 2942.2, -3617, 2939.7], { rise: 1 })] }),
  worksBetween: shop('#a3a7a6', { deck: ['#676c67'] }),
  worksSmall: shop('#b9b3a4', { deck: ['#6b767e'] }),
  worksPaleBlue: shop('#8c989c', { works: [slopes(['paleBlue', 'estrid'], [-3549, 2907.4, -3536.2, 2918.3, -3549.3, 2933.4, -3562.4, 2921.9], { rows: 2, rise: 1.1 })] }),
  worksCorner: shop('#cfcdc5', { deck: ['#c3c8c1'], works: [slopes(['white', 'steel'], [-3550.2, 2934.6, -3559.8, 2946.4, -3565, 2939.6, -3556.1, 2929.9], { rise: 1 })] }),
  worksYardWing: shop('#9c6a55', { deck: ['#75655f'] }),
  worksWhiteHigh: house('#cfcdc5', { deck: ['#d6d7d1'] }),
  worksWhite: shop('#cfcdc5', { deck: ['#d6d7d1'], works: [strip('soot', [-3498.9, 2876, -3492.4, 2905.8, -3495.6, 2905.8, -3502, 2876]), strip('soot', [-3487, 2869.6, -3479.8, 2903, -3482.9, 2903.2, -3490.3, 2870])] }),
  worksLowCorner: shop('#a3a7a6', { deck: ['#656a6d'] }),
  worksFeltYellow: shop('#c2ad7c', { brick: 1, deck: ['#50565b'] }), worksFeltBrown: shop('#8a5a48', { brick: 1, deck: ['#5a6065'] }),
  worksLongRoad: long('#a3a7a6', '#757a7e'), worksLongWood: long('#b9b3a4', '#6d7378'),
};

/** Middle of the box round each house (x east, z south, metres), and its look. */
const HOUSES = [
  [-3547.3, 2857.7, 'worksRedGable'], [-3588.4, 2844.6, 'worksRoad'], [-3604.4, 2862.7, 'worksWestEnd'], [-3592.5, 2871.9, 'worksBend'], [-3570.3, 2870.2, 'worksBendEast'], [-3576.9, 2853.8, 'worksTerrace'],
  [-3553, 2843.9, 'worksLowRow'],
  [-3634.8, 2908.9, 'worksLongWest'], [-3603.2, 2894.3, 'worksLongNorth'], [-3579.6, 2905.4, 'worksAcross'], [-3601.3, 2908.3, 'worksWorkshop'], [-3608.8, 2935.4, 'worksSouth'], [-3594.8, 2931.8, 'worksBetween'],
  [-3567.2, 2913.6, 'worksSmall'], [-3549.4, 2920.4, 'worksPaleBlue'], [-3558.3, 2939.9, 'worksCorner'], [-3562.5, 2926.1, 'worksYardWing'],
  [-3498, 2866.1, 'worksWhiteHigh'], [-3491.1, 2888.4, 'worksWhite'], [-3504.5, 2907.8, 'worksLowCorner'], [-3523.7, 2930.8, 'worksLongRoad'], [-3513, 2940.1, 'worksLongWood'],
  [-3526.3, 2835, 'worksFeltYellow'], [-3512.7, 2842.3, 'worksFeltYellow'], [-3490.9, 2833.6, 'worksFeltBrown'], // their heights: masthugget-heights.js
];

export function settle(buildings) { settleHouses(buildings, HOUSES, LOOKS); keepDecks(buildings, LOOKS); }
