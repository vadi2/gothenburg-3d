// Högsbohöjd round Pennygången: the blocks on Växelmyntsgatan, rebuilt from 1995 to 2001, each by an architect of its own, and the new blocks of about 2020 on what used to be Pennygången's car park: brick to the street, sage green to
// the yard. Pennygången itself is in hogsbo.js. Sources and what is assumed: docs/reference/suburbs.md.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { boxMiddle, settleHouses } from './settle.js';

const BROWN = '#75665f', WHITE = '#cdd1d2', SAGE = '#80857b', IRON = '#3a3f42';
const rebuilt = (wall, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], roof: 'hipped', tiles: 1, pitch: 0.3, felt: BROWN, balcony: { cols: ['#dcdcd8'], every: 3, min: 9 }, ...more });
const recent = (wall, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], brick: 1, yard: SAGE, roof: 'flat', cap: IRON, felt: '#4b5053', board: 0.3, balcony: { cols: [IRON], every: 3, min: 9 }, ...more });

export const LOOKS = {
  // Idas gård: a dark red ground floor, pale sheet on top; its neighbour in the south has the same roof.
  vaxelIda: rebuilt('#d9d6cd', { pitch: 0.12, sheet: '#a3b4b5', foot: [3, '#7f3f33'] }),
  vaxelBent: rebuilt('#d3d0c7', { pitch: 0.12, sheet: '#a3b4b5' }),
  vaxelWhite: rebuilt('#d6d3ca', { pitch: 0.25, sheet: WHITE }),
  // Steep roofs, ochre ends; the few white dormers of the aerial photo are missing.
  vaxelSteep: rebuilt('#d8cdb8', { pitch: 0.65, eaves: 0.5, gable: '#b6925c', ends: 0.35 }),
  // Two long houses under low felt, each with a square end block a floor higher under a white hipped roof.
  vaxelLong: rebuilt('#cfc6b2', { roof: 'gabled', pitch: 0.12, eaves: 0.5 }),
  vaxelEnd: rebuilt('#a8794f', { brick: 1, pitch: 0.25, sheet: WHITE }),
  // Fredrikas gård: cream walls between a terracotta ground floor and a white roof that reaches far out.
  vaxelFredrika: rebuilt('#ddd3bb', { pitch: 0.1, sheet: WHITE, eaves: 1.6, foot: [3, '#9c6857'] }),
  vaxelRidge: rebuilt('#d3c6ae', { roof: 'gabled', pitch: 0.4, eaves: 0.5 }),
  vaxelBrown: rebuilt('#d3c6ae', { pitch: 0.55, eaves: 0.5 }),
  vaxelOrange: rebuilt('#d8cbb0', { pitch: 0.65, eaves: 0.5, felt: '#a9674d' }),
  vaxelRust: rebuilt('#ab7359', { pitch: 0.65, eaves: 0.5, felt: '#a9583f' }),
  vaxelCare: rebuilt('#d9d8d3', { roof: 'flat', felt: WHITE, cap: '#e2e3e1', board: 0.4, plain: 1, balcony: undefined }),
  // Garages between the rows, each under a small hipped roof.
  vaxelGarage: { style: PLAIN, walls: ['#8a6458'], pitch: 0.5, roof: 'hipped', felt: '#9a5f4c', plain: 1 },
  vaxelGarageRow: { style: PLAIN, walls: ['#8a6458'], pitch: 0.4, roof: 'gabled', felt: '#6f5b50', plain: 1 },
  hojdenWhite: recent('#bfbdb7'),
  hojdenRose: recent('#9c897f'),
  hojdenPoint: recent(SAGE, { brick: 0, yard: undefined }),
  hojdenCare: recent('#857f76', { brick: 0, yard: undefined, cap: '#8a5a3f', plain: 1, balcony: undefined }),
  // The point houses west of Tunnlandsgatan: low blue-grey sheet roofs in two slopes; the last few metres on the outer side, nearly white in the aerial photo, are not told apart here.
  hojdPoint: { style: LAMELLA, walls: ['#c9c7c0'], roof: 'gabled', pitch: 0.12, sheet: '#8d9ca6', balcony: { cols: ['#d8d8d3'], every: 2, min: 6 } },
  // The terraces of 1961 round Tolvskillingsgatan: boards on two floors, low dark sheet roofs; the paint is a guess. A cold store stands before every other door.
  hojdRow: { style: WOOD, walls: ['#c9c5ba'], hall: 2, roof: 'gabled', pitch: 0.12, eaves: 0.3, sheet: '#59626b', plain: 1 },
  hojdStore: { style: PLAIN, walls: ['#6d5f55'], roof: 'flat', cap: '#59626b', felt: '#59626b', board: 0.15 },
  // The school and two preschools: flat pale roofs. The third preschool: a low ridge of grey sheet. Walls not seen.
  hojdSchool: { style: LAMELLA, walls: ['#cdc3ab'], roof: 'flat', cap: '#d0d2d0', felt: '#c9cbca', board: 0.35, plain: 1 },
  hojdNursery: { style: LAMELLA, walls: ['#cdc3ab'], roof: 'gabled', pitch: 0.2, sheet: '#6f777c', plain: 1 },
  // One low house in every court, for laundry and the like, in the boards of Pennygången's ground floor.
  courtHouse: { style: LAMELLA, walls: ['#86665d'], roof: 'flat', cap: '#35383b', felt: '#3b3e42', board: 0.25, plain: 1 },
};
for (const look of Object.values(LOOKS)) if (look.style === LAMELLA) look.grounded = 1;

const LOW = 31;
// 155: eaves at 12 m as surveyed, and the roof, which counts with the height where the data calls it neither measured nor a guess.
const HOUSES = [
  [-3220, 3812, 'vaxelIda'], [-3241, 3883, 'vaxelBent'], [-3212, 3951, 'vaxelWhite'], [-3144, 3967, 'vaxelWhite'],
  [-3152, 3834, 'vaxelSteep', 155, 1], [-3166, 3897, 'vaxelSteep'], [-3100, 3890, 'vaxelLong'], [-3086, 3840, 'vaxelEnd'],
  [-3029, 3902, 'vaxelLong'], [-3029, 3850, 'vaxelEnd'], [-2975, 3874, 'vaxelFredrika'], [-2985, 3931, 'vaxelFredrika', 118], [-3017, 3989, 'vaxelCare'],
  [-2838, 3890, 'vaxelBrown'], [-2912, 3854, 'vaxelOrange'], [-2896, 3900, 'vaxelBrown'], [-2929, 3997, 'vaxelRidge'], [-2862, 4010, 'vaxelRidge'], [-2907, 4075, 'vaxelRust'],
  [-2931, 3874, 'vaxelGarage'], [-2937, 3906, 'vaxelGarage'], [-2944, 3941, 'vaxelGarage'], [-2951, 3959, 'vaxelGarage'], [-2952, 3988, 'vaxelGarage'],
  [-2957, 4020, 'vaxelGarage'], [-2998, 4109, 'vaxelGarageRow'], [-2992, 4074, 'vaxelGarageRow', 21],
  [-2871, 3631, 'hojdenWhite', 245], [-2892, 3648, 'hojdenPoint', 218], [-2856, 3654, 'hojdenPoint', 218], [-2905, 3550, 'hojdenCare', 200],
  [-3043, 3572, 'hojdenRose', 218], [-3083, 3579, 'hojdenRose', 190], [-3056, 3618, 'hojdenPoint', 218],
  [-2944, 4116, 'hojdPoint'], [-2902, 4120, 'hojdPoint'],
  [-2745, 3933, 'hojdSchool'], [-2735, 3801, 'hojdSchool'], [-2729, 3833, 'hojdSchool'], [-2772, 3759, 'hojdNursery'],
  [-3130, 3539, 'courtHouse', LOW], [-3178, 3760, 'courtHouse', LOW], [-2875, 3725, 'courtHouse', LOW], [-2974, 3676, 'courtHouse', LOW],
  [-3074, 3686, 'courtHouse', LOW], [-3166, 3666, 'courtHouse', LOW], [-3155, 3640, 'courtHouse', LOW], [-3067, 3598, 'courtHouse', LOW],
  [-2974, 3640, 'courtHouse', LOW], [-3124, 3849, 'courtHouse', LOW], [-3136, 3902, 'courtHouse', LOW], [-2783, 3791, 'courtHouse', LOW],
  [-3323, 3944, 'hojdStore', 24, 1],
];

// West, north, east and south of the terraces, in metres; what stands there in the parts that pipeline/blocks/hogsbohojd_rows.py cuts them into.
const ROWS = [-3385, 3488, -3210, 3825], ROW_LOOKS = { terrace: 'hojdRow', shed: 'hojdStore' };

export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (b.mh || b.look || !ROW_LOOKS[b.c]) continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (x < ROWS[0] || x > ROWS[2] || z < ROWS[1] || z > ROWS[3]) continue;
    b.look = ROW_LOOKS[b.c]; b.rc = LOOKS.hojdStore.felt; found++;
    if (b.c === 'shed') b.rs = 'flat';
  }
  for (const b of buildings) if (b.look === 'hojdStore') b.hut = 1; // its door: isLow() needs this for an outbuilding with a look
  return found;
}
