// The works farther north along the railway, z -3562 to -3120 (T65): outlines from pipeline/beyond_edge.py (northworks), cut by
// pipeline/blocks/railway_works_north.py, with the parts the map lacks from pipeline/railway-works-north.json. Heights: the city's building survey. Colours, ridges and what stands
// on the roofs: its aerial photo of 2025. No photo from the street was found, so walls, windows and gates are a guess.
import { INDUSTRY, MODERN, PLAIN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const PALE = '#c3c8c8', GREY = '#a7aeb0', DARK = '#8a969d', WHITE = '#d9dad6', CREAM = '#d3cfbd', BLACK = '#565d61';
const works = (wall, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', noPlant: 1, ...more });
/** Under two low slopes of sheet with the ridge along the hall. */
const ridged = (wall, sheet, pitch = 0.08) => ({ style: INDUSTRY, hall: 1, walls: [wall], roof: 'gabled', pitch, sheet: [sheet], stack: 0 });
const office = (wall, more) => ({ style: MODERN, walls: [wall], brick: 0, roof: 'flat', noPlant: 1, ...more });
const hut = (wall) => ({ style: PLAIN, plain: 1, walls: [wall], roof: 'flat', noPlant: 1, stack: 0 });
const domes = (...at) => at.map(([x, z]) => ({ skin: 'light', walls: 0.35, at: [x - 1.1, z - 0.4, x + 0.9, z - 1, x + 1.2, z, x - 0.8, z + 0.6] }));

const { LOOKS, named: HOUSES } = nameLooks('railwayNorth', [
  // West of the street, from the north
  [-841, -3561.1, ridged(PALE, '#687880')], [-856.4, -3514.2, works(BLACK)], [-841.8, -3517.6, office(WHITE)], [-818.7, -3523.9, office(WHITE)], [-830.1, -3504.7, hut(CREAM)],
  [-808.8, -3496, office(GREY)], [-851, -3477.9, works(DARK)], [-845.1, -3429.5, works(GREY)],
  [-805, -3456.9, ridged(PALE, '#88a0b0', 0.12)], [-791.6, -3459.4, works(GREY)], [-784.1, -3444.4, office(GREY)],
  // the large plant under pale roofs, its highest part in the middle with the coolers
  [-800, -3376.9, works(WHITE)], [-798, -3372.2, works(WHITE)], [-791.4, -3347.4, works(WHITE)], [-768.2, -3366.6, works(CREAM)], [-775.6, -3338.1, works(WHITE)],
  [-792.1, -3360.7, works(WHITE, { works: [
    { skin: 'dark', walls: 1.6, at: [-793.6, -3361.4, -785.4, -3363.6, -784.5, -3360.4, -792.7, -3358.2] }, // coolers over the length of the hall
    { skin: 'dark', walls: 1.2, at: [-804.3, -3359.9, -797.6, -3361.7, -797.1, -3359.9, -803.8, -3358.1] }] })],
  [-840.6, -3367.9, works(BLACK)], [-834.5, -3368.8, works(BLACK)], [-813.5, -3344.8, works(BLACK)], [-808.3, -3336.6, works(BLACK)], [-799.2, -3331.1, works(BLACK)],
  // south of it
  [-778.2, -3287.4, ridged(WHITE, '#d0d8d8', 0.1)], [-781.7, -3258.8, works(WHITE)], [-793.5, -3294.9, works(PALE)],
  [-743.1, -3288.2, works(PALE, { works: [[-742.8, -3306], [-738.2, -3287], [-733.3, -3269.5]].map(([x, z]) => ({ skin: 'glass', walls: 0.5, rise: 0.7, at: [x - 3.5, z - 5.5, x - 0.9, z - 6.2, x + 2.1, z + 5.5, x - 0.5, z + 6.2] })) })],
  [-728, -3256.8, works(PALE)], [-746.3, -3263.5, works(PALE)],
  [-771.7, -3210.5, ridged(DARK, '#5a6670', 0.12)], [-741, -3155, ridged(WHITE, '#5a6e7c', 0.12)], [-766, -3148.1, office(GREY)],
  // between the street and the railway
  [-756.1, -3558.2, ridged(DARK, '#5e6b73', 0.14)], [-759.5, -3548.2, office(WHITE)],
  [-751.1, -3508.8, works(PALE, { solar: { at: [[-766, -3533.5, -751.7, -3478.5, 12.4], [-749.8, -3537.5, -736.8, -3483, 11.4]] } }), 0, 0, '#69767f'], // the panels hide the roof's own colour
  [-755.3, -3466.9, works(PALE, { works: [{ skin: 'glass', walls: 0.5, rise: 0.8, at: [-756.6, -3467, -754.2, -3467.7, -751.6, -3458.2, -754, -3457.5] }] })],
  [-722.6, -3441, hut(GREY)], [-748.9, -3425.9, hut(GREY)],
  [-726.4, -3401, office(CREAM, { roof: 'hipped', pitch: 0.2, sheet: '#c8c8b8', eaves: 1.2, stack: 0 })],
  [-717, -3355.7, works(GREY, { works: domes([-725, -3368.5], [-721, -3369.5], [-722, -3357], [-718, -3358], [-717.5, -3339.5], [-713.5, -3340.5]) })],
  [-703.5, -3306.2, works(DARK, { works: domes([-713.5, -3321.5], [-706, -3317], [-710.5, -3309.5], [-703, -3305.5], [-702, -3301.5]) })],
  [-706.6, -3386.3, works(PALE)], [-692, -3326.3, works(GREY)], [-681.8, -3306.2, works(PALE)],
  [-691, -3261.5, works(WHITE, { works: domes([-701.5, -3265.5], [-696, -3267], [-687, -3252.5], [-697.5, -3250], [-691.5, -3250]) })],
  [-685.7, -3218.8, works(WHITE, { works: domes([-689.5, -3231.5], [-685.5, -3214.5], [-684, -3208.5], [-682.5, -3203]) })], [-673.9, -3239.7, works(WHITE)], [-684.9, -3197.8, works(PALE)],
  [-666.1, -3155.4, ridged(PALE, '#384850', 0.06)],
  // by the brook
  [-997.4, -3279, works(GREY)], [-957.9, -3185.2, works(GREY)], [-994, -3174.2, works(GREY)], [-979, -3148.8, works(GREY)], [-886.2, -3481.2, hut('#7d5346')],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
