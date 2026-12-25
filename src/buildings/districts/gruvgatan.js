// Gruvgatan in Högsbo, beyond the southern edge of the map, x -1500 to -1230 and z 4555 to 5055: the offices and works under Änggårdsbergen, and the few houses by Lille-Jons damm in the woods.
// Outlines: pipeline/gruvgatan.json. What was read off photos and what is a guess: docs/reference/gruvgatan.md.
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const BRICK = '#c08058', GLAZING = '#3d2326', PALE = '#cfdad6', COPPER = '#9db8a8', FELT = '#4b4d4f', OCHRE = '#c9ad78';
/** A slab of tinted glass in dark red frames from the ground to above the eaves, round [x, z]: `half` along the wall that looks [east, south], `deep` out of it and as far into it. */
const bay = ([x, z], [e, s], half, deep, h) => ({
  ring: [[-half, -deep], [half, -deep], [half - Math.min(half * 0.4, deep * 0.8), deep], [Math.min(half * 0.4, deep * 0.8) - half, deep]].flatMap(([u, v]) => [x - s * u + e * v, -(z + e * u + s * v)]),
  h, ground: 1, style: MODERN, seed: 255, wall: GLAZING, cap: PALE, noPlant: 1,
});
/** The lean-to before the door of such a stair, `out` metres from its wall. */
const porch = (at, way, out = 2.6) => bay([at[0] + way[0] * out, at[1] + way[1] * out], way, 2.4, 1.7, 3.4);
const office = (walls, more) => ({ style: LAMELLA, walls, roof: 'flat', stack: 0, plain: 1, grounded: 1, ...more });

export const LOOKS = {
  // No. 35: four floors of orange-red brick, a slope of pale sheet with dormers round the roof, stairs and a corner of dark glass, a hall of glass towards the rock and a lantern over it.
  gruvBrick: office([BRICK], {
    brick: 1, skirt: [4.5, 2.6, '#d5dcda'], sheet: PALE, dormers: 2, cheeks: PALE, noPlant: 1,
    tower: [bay([-1286.3, 4673.6], [-0.86, -0.51], 3.4, 2.2, 16.6), bay([-1268.5, 4668.7], [-0.21, -0.98], 2.6, 1.8, 16), bay([-1281, 4702.4], [-0.87, 0.5], 2.6, 1.8, 16),
      bay([-1247.3, 4689.4], [0.943, 0.333], 7, 1.2, 16.9), porch([-1268.5, 4668.7], [-0.21, -0.98]), porch([-1281, 4702.4], [-0.87, 0.5])],
    works: [{ at: [-1261.5, 4680, -1244.6, 4680.4, -1250, 4695.6, -1253.5, 4695], skin: 'glass', walls: 4.1, rise: 1.6, ridge: 0 }],
    pyramid: { at: [-1267, 4681], half: 3.2, rise: 4.2, way: [0.98, 0.21] },
  }),
  // No. 33: brick below, beige boards above, a red roof of sheet; its shed.
  gruvRed: office(['#d2c4a8'], { roof: 'gabled', pitch: 0.36, sheet: '#8f3a3a', eaves: 0.6, foot: [3, '#9b5f4a', 1] }),
  gruvShed: { style: PLAIN, walls: ['#d6cdbb'], roof: 'flat', felt: '#7f2f33', cap: '#7f2f33' },
  // The hall under Änggårdsbergen: green sheet, rows of windows, long north-lights.
  gruvGreen: office(['#647d68'], {
    cap: '#5f7a66', board: 0.6, felt: '#8f8a84', noPlant: 1,
    works: [[-1331, 4616.5, -1301.5, 4610.2], [-1286, 4607, -1264, 4602.3]].map(([ax, az, bx, bz]) => ({ at: [ax, az, bx, bz, bx + 0.5, bz + 2.2, ax + 0.5, az + 2.2], skin: ['glass', 'white'], walls: 0.4, rise: 0.9 }))
      .concat([[-1318, 4620], [-1296, 4616], [-1275, 4597], [-1262, 4612]].map(([x, z]) => ({ at: [x, z, x + 3.4, z - 0.7, x + 4, z + 2.1, x + 0.6, z + 2.8], skin: 'sheet', walls: 1.5 }))),
  }),
  gruvWhite: { style: PLAIN, walls: ['#c9cfca'], roof: 'flat', felt: '#d3d5d3', cap: '#7c8f82', gates: [-0.23, -0.97] },
  gruvPorch: { style: PLAIN, walls: ['#9aa19b'], roof: 'flat', cap: '#6d7673' },
  // The long bent one above the street: dark sheet between ribbons of windows, a roof that was pale in 2021 and slate blue in 2025.
  gruvDark: { style: MODERN, walls: ['#39434d'], seed: 90, roof: 'flat', felt: '#6c8496', cap: '#d5d2c6', board: 0.5, noPlant: 1, grounded: 1 },
  // The stepped block of ochre slabs with a rim of green copper round every roof, solar panels since after 2021.
  gruvOchre: office([OCHRE], {
    solar: { at: [[-1435.9, 4715.0, -1429.1, 4718.2, 5.5], [-1440.9, 4725.6, -1433.2, 4728.2, 4.5], [-1424.1, 4720.5, -1408.6, 4726.4, 6.8], [-1420.5, 4740.0, -1424.1, 4750.0, 5.5], [-1441.8, 4762.3, -1435.0, 4765.5, 5.9], [-1447.3, 4772.7, -1439.5, 4775.9, 5.5], [-1425.5, 4769.1, -1414.1, 4773.6, 6.4], [-1427.3, 4780.5, -1420.0, 4783.2, 6.4], [-1430.9, 4765.9, -1426.8, 4768.2, 4.5], [-1426.8, 4787.3, -1430.5, 4798.2, 4.5]] },
    cap: COPPER, board: 0.9, felt: '#b9c4b8', noPlant: 1,
    works: [[-1421, 4727, 5, 3], [-1424, 4778, 6, 3], [-1415, 4744, 6, 4], [-1436, 4785, 4, 3]].map(([x, z, w, d]) => ({ at: [x, z, x + w * 0.92, z + w * 0.39, x + w * 0.92 - d * 0.39, z + w * 0.39 + d * 0.92, x - d * 0.39, z + d * 0.92], skin: 'pale', walls: 1.9 })),
  }),
  // The hall and the round house under the rock.
  gruvHall: office(['#9b5f4a'], { brick: 1, felt: '#5b5d5f', cap: '#6b6e70', board: 0.5, noPlant: 1, solar: { at: [[-1320.2, 4740.8, -1311.2, 4739.2, 9.5], [-1312.1, 4738.8, -1303.3, 4737.1, 10.5], [-1304.0, 4736.2, -1294.2, 4734.3, 10.5], [-1333.3, 4738.3, -1324.2, 4736.5, 9.5], [-1330.7, 4748.3, -1326.2, 4747.3, 10.0]] } }),
  gruvRound: office(['#d3c5a8'], { shut: 1, bands: { col: '#a5654c', from: 0.05, to: 0.24, ground: 1 }, cap: COPPER, felt: PALE, noPlant: 1, towers: [[-1279.8, -4733, 13.9, 'plate', 0.1, 9, PALE, COPPER], [-1279.8, -4733, 1.9, 'hat', 4.6, 9, COPPER, '#dfe5e2']] }),
  // South of the bend: black boards under a black hipped roof; grey sheet; blue sheet; the row of green works.
  gruvBlack: office(['#33363a'], { roof: 'hipped', sheet: '#3b3e42', pitch: 0.24, eaves: 0.5, soffit: '#2c2e31' }),
  gruvGrey: office(['#a9adae'], { cap: '#6d7173', felt: FELT, bands: { col: '#c9cccb', from: 0.28, to: 0.78, ground: 1 } }),
  gruvBlue: office(['#3d7299'], { cap: '#2f3336', felt: FELT, board: 0.4 }),
  gruvRow: { style: INDUSTRY, walls: ['#8fa394'], roof: 'flat', felt: '#7e8286', cap: '#c9cfca', noPlant: 1 },
  gruvWorkshop: { style: INDUSTRY, walls: ['#8ba3b0'], roof: 'flat', felt: '#93a094', cap: '#6d7678', noPlant: 1 },
  gruvStore: { style: PLAIN, walls: ['#5b5148'], roof: 'gabled', felt: '#3e4042', pitch: 0.3 }, // a guess
  gruvHut: { style: PLAIN, walls: ['#c3c5c2', '#a9a59a'], roof: 'flat', cap: '#6d7173' },
  // By the pond in the woods: roofs of red clay tiles off the photo, walls a guess.
  gruvVilla: { style: WOOD, roof: 'hipped', walls: ['#e4e2da'], tiles: 2, pitch: 0.5 },
  gruvCottage: { style: WOOD, villa: 1, roof: 'gabled', walls: ['#8c4a3a', '#dfdccf'] },
  gruvGarage: { style: PLAIN, walls: ['#d2cec2'], roof: 'flat', cap: '#dcdcd8' },
};

// The middle of each house, x and z.
const HOUSES = {
  gruvBrick: [[-1262.45, 4691.7]],
  gruvRed: [[-1321.8, 4693.8]],
  gruvShed: [[-1298.4, 4690.3]],
  gruvGreen: [[-1298.4, 4615.55]],
  gruvPorch: [[-1277.35, 4637.65]],
  gruvDark: [[-1409, 4615.3]],
  gruvWhite: [[-1292.55, 4572.05], [-1271.75, 4565]],
  gruvOchre: [[-1428.1, 4757.15]],
  gruvHall: [[-1311.9, 4736.45]],
  gruvRound: [[-1279.8, 4733]],
  gruvBlack: [[-1420.85, 4840.7]],
  gruvGrey: [[-1392.05, 4878.3]],
  gruvBlue: [[-1373.15, 4928.65]],
  gruvRow: [[-1450.1, 4924.2]],
  gruvWorkshop: [[-1353.6, 4890.9]],
  gruvStore: [[-1311.75, 4999.65], [-1316.75, 5048.65]],
  gruvHut: [[-1458.4, 4643.5], [-1462.3, 4763.1], [-1398.45, 4809.25], [-166.9, 4646.85], [-150.45, 4695.35]],
  gruvVilla: [[-138, 4656.3]],
  gruvCottage: [[-114.85, 4702.9], [-155.65, 4687.9]],
  gruvGarage: [[-111.8, 4661.85]],
};

export const settle = (buildings) => settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look])), LOOKS);
