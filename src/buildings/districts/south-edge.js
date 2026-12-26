// Beyond the southern edge of the map in Mölndal, up to z 4620: offices, halls and shops on both sides of the river and the motorway, the houses on the slope behind Krokslätts Fabriker, and
// the hotel tower. Outlines, roofs and heights: pipeline/south-edge.json. What is measured and what is a guess: docs/reference/south-edge.md.
import { ARM_OFFICE, BAYS_HALL, BLUE_VENTS, SEAM_HALL, SEAM_OFFICE, TOOTH_PLANT } from './mill-street-roofs.js';
import { ATRIUM, DECK as SOUTH_DECK, PLANT } from './molndal-south-roofs.js';
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const PALE = ['#cfcfca', '#c4c5c1', '#d8d6cd'], GREY = '#62666a', DARK = '#565b5a', SEDUM = '#6d4337';
const hall = (walls, more) => ({ style: INDUSTRY, walls, roof: 'flat', ...more });
const office = (walls, more) => ({ style: MODERN, walls, roof: 'flat', fresh: 1, plain: 1, felt: GREY, cap: '#b9bbb9', ...more });
const tiled = (more) => ({ style: LAMELLA, walls: ['#d9d2c0'], roof: 'gabled', tiles: 1, plain: 1, pitch: 0.4, ...more });

// What stands on the roofs, off the photo of 2021. K21: a long row of plant between two white boxes. The hall by the motorway: six dark ridges on a paler roof.
const K21 = [
  { at: [2588.4, 4224.8, 2597.8, 4224.4, 2598.3, 4241, 2588.9, 4241.3], skin: 'white', walls: 4 },
  { at: [2591.5, 4271.6, 2601, 4271, 2601.7, 4288.3, 2592.2, 4288.8], skin: 'white', walls: 4 },
  { at: [2586.6, 4242, 2596.5, 4241.7, 2599.2, 4270.5, 2589.5, 4271], skin: 'light', walls: 1.2 },
];
const RIDGES = [0, 1, 2, 3, 4, 5].map((k) => {
  const x = 2891 + k * 10, z = 4355.8 - k * 1.57;
  return { at: [x, z, x + 5, z + 29.7, x + 9, z + 29, x + 4, z - 0.7], skin: 'dark', rise: 1.7, ridge: 0.3 };
});
const TOP = [{ at: [3006.5, 4440.6, 3032.6, 4435.7, 3037.5, 4464.5, 3009.2, 4469.4], skin: 'tarred', walls: 3.2 }];
const TOWER_TOP = [{ at: [2594.7, 4372.9, 2614, 4371.6, 2614.7, 4388.2, 2595.6, 4389.6], skin: 'dark', walls: 0.6 }];
const SKYLIGHTS = [{ at: [3016.8, 4332.4, 3020.9, 4331.7, 3025.4, 4362.1, 3021.3, 4362.8], skin: 'glass', rise: 1, walls: 0.4 }, { at: [3026.8, 4330.2, 3030.8, 4329.5, 3035.1, 4360.1, 3031.2, 4360.8], skin: 'glass', rise: 1, walls: 0.4 }, { at: [3036.6, 4328.3, 3040.2, 4327.5, 3044.7, 4358, 3041.1, 4358.7], skin: 'glass', rise: 1, walls: 0.4 }];
const SHOP_LIGHTS = [{ at: [2582.1, 4502.8, 2610, 4500.9, 2610.4, 4504.3, 2582.5, 4506.3], skin: 'glass', rise: 0.6, walls: 0.3 }, { at: [2583, 4513.1, 2610, 4511.1, 2610.4, 4514.2, 2583.4, 4516.2], skin: 'glass', rise: 0.6, walls: 0.3 }];

// The deck for cars on the roof at 2535, 4360: lines of its bays, by the photo of 2021 moved back to the walls by how far that leans. A row: where it begins and ends on one side, then on the other; how many bays.
const BAYS = [[2547.8, 4320.4, 2552.9, 4388, 2556.3, 4387.7, 2551.9, 4320.1, 28], [2531.5, 4327.4, 2536, 4393, 2540.6, 4392.6, 2536.3, 4327.4, 26], [2537, 4327.2, 2541.3, 4392.5, 2545.9, 4392.2, 2541.5, 4327.2, 26], [2519.4, 4331.5, 2522.4, 4371, 2527, 4370.7, 2524.6, 4331.2, 16], [2524, 4394.3, 2524.4, 4399.2, 2529, 4399, 2528.7, 4394.1, 2]];
const DECK = [
  ...BAYS.map(([ax, az, dx, dz, cx, cz, bx, bz, rows]) => ({ at: [ax, az, bx, bz, cx, cz, dx, dz], skin: 'white', walls: 0.03, rows, fill: 0.04 })),
  { at: [2518.5, 4336.5, 2519, 4336.5, 2522.6, 4394.5, 2522.1, 4394.5], skin: 'light', walls: 1 }, // the edge of the strip along the west side
  { at: [2522.7, 4372.3, 2526.8, 4372, 2527.6, 4384.6, 2523.4, 4384.9], skin: 'tarred', walls: 1.8 }, // plant
  { at: [2523.6, 4373.2, 2526, 4373, 2526.7, 4383.8, 2524.3, 4384], skin: 'dark', walls: 2.1, rows: 9, fill: 0.7 },
];
const stairs = (h, ring) => ({ ring, h, wall: '#8f969b', gable: '#8f969b', blind: 1, cap: '#8f969b', noPlant: 1 });

export const LOOKS = {
  // On the slope: square houses of five or six floors under green roofs, turned to the corner, and the long house at its foot with balconies to the west.
  sePoint: { style: LAMELLA, walls: ['#d9d8d2'], roof: 'flat', fresh: 1, felt: SEDUM, cap: '#4a4744', noPlant: 1 },
  seLong: { style: LAMELLA, walls: ['#5b5a57'], roof: 'flat', fresh: 1, felt: '#72726c', cap: '#8d908f', rail: '#a8835c' },
  seK21: office(['#8d4f3f'], { felt: SEDUM, cap: '#d8d8d4', noPlant: 1, works: K21, solar: { at: [[2598.5, 4209, 2605, 4298.7, 3.6]] } }),
  // The hotel of 2021: tall, narrow strips of glass and of sheet from dark copper to bare metal.
  seTower: office(['#54402f'], { hall: 21, brick: 1, seed: 60, cap: '#8f8a84', felt: '#4d5052', fields: { col: '#8f8a84', at: [[0.08, 0.2], [0.34, 0.42], [0.55, 0.67], [0.8, 0.88]] }, noPlant: 1, works: TOWER_TOP }),
  seHotelMid: office(['#6b3a33'], { felt: SEDUM, cap: '#6b3a33' }),
  seHotelLow: office(['#6b3a33'], { felt: '#8d8f8e', cap: '#6b3a33' }),

  seOffice: office(PALE),
  seOffice3: office(['#dcdcd7'], { felt: '#8f979b', cap: '#e2e2de', set: [3.4, 3, '#a9adae'] }),
  seOfficeHip: office(['#cfcfca'], { roof: 'hipped', pitch: 0.16, sheet: '#6f7677' }),
  seOfficeSmall: office(['#cfcfca'], { felt: '#6b7072', noPlant: 1, works: SEAM_OFFICE }),
  seOfficeArm: office(PALE, { noPlant: 1, works: ARM_OFFICE }),
  seOfficePale: office(PALE, { felt: '#a3adb4', noPlant: 1, works: BLUE_VENTS }),
  seOfficeYard: office(['#c9cac6'], { works: ATRIUM }),
  sePlant: office(['#d3d4d1'], { noPlant: 1, works: PLANT }),
  seBlock: office(['#b9bab6']),
  seBlockTop: office(['#c9cac6'], { noPlant: 1, works: TOP }),
  seBlockTall: office(['#d6d8d6'], { cap: '#d6d8d6' }),
  seBlockRed: office(['#8a4334'], { brick: 1, cap: '#7a382c' }),

  seGrey: hall(PALE, { felt: GREY }),
  seHallDark: hall(['#b4b5b2', '#c4c3bd'], { felt: DARK }),
  seHallBays: hall(['#b4b5b2'], { felt: '#666a6a', noPlant: 1, works: BAYS_HALL }),
  seHallSeams: hall(['#c4c3bd'], { felt: DARK, noPlant: 1, works: SEAM_HALL }),
  seLink: hall(PALE, { felt: '#b3aea4', noPlant: 1 }),
  seGreyBare: hall(PALE, { felt: '#5f6466', noPlant: 1 }),
  seHallBlue: hall(['#c9cbca'], { roof: 'gabled', pitch: 0.06, sheet: '#84909a', span: 20 }),
  seBlueLow: hall(['#7d95a3'], { felt: '#8fa0aa' }),
  seWhite: hall(['#dfe0dc'], { felt: '#c5c6c1', cap: '#dfe0dc' }),
  sePale: hall(['#cdd0d0'], { felt: '#b5bcc1', cap: '#cdd0d0' }),
  seWhiteLit: hall(['#d5d8d8'], { felt: '#b5bcc1', cap: '#cdd0d0', noPlant: 1, works: SKYLIGHTS }),
  seGreyPale: hall(['#c4c8c9'], { felt: '#8f989b' }),
  seSheds: hall(['#b4b5b2'], { felt: '#8a9092', noPlant: 1, works: [...RIDGES, ...TOOTH_PLANT] }),
  seGabled: hall(['#c4c3bd'], { roof: 'gabled', pitch: 0.2, sheet: '#9a9d98' }),
  seGabledDark: hall(['#c4c3bd'], { roof: 'gabled', pitch: 0.1, sheet: '#6a6e6d', span: 18 }),
  seGreen: office(['#d5d8cd'], { felt: '#a9bba6', cap: '#c6d2c2', noPlant: 1 }),
  seCanopy: { style: INDUSTRY, walls: ['#d5d1c0'], blind: 1, gable: '#d5d1c0', roof: 'flat', felt: '#c9c4b2', cap: '#d5d1c0', noPlant: 1 },
  seDeck: { style: INDUSTRY, plain: 1, blind: 1, paved: 1, street: 1, hall: 4, walls: ['#3b3c3c'], gable: '#3b3c3c', bands: { col: '#a9aaa6', from: 0, to: 0.4 }, roof: 'flat', deck: ['#a3a19d'], cap: '#b9bab6', board: 1, noPlant: 1, works: SOUTH_DECK },
  // Its open sides as in parking-west.js: dark between bands of concrete.
  seDeckOpen: {
    style: INDUSTRY, plain: 1, blind: 1, paved: 1, street: 1, hall: 4, walls: ['#3b3c3c'], gable: '#3b3c3c', bands: { col: '#8d8e8a', from: 0, to: 0.4 }, roof: 'flat', deck: ['#85847f'], cap: '#9b9c98', board: 1, noPlant: 1, works: DECK,
    tower: [stairs(15.8, [2518.6, -4322.6, 2523.9, -4322.3, 2524.4, -4329.8, 2518.9, -4330]), stairs(15.8, [2553.3, -4392.4, 2556.7, -4392.2, 2557.1, -4399, 2553.7, -4399.2])],
  },

  seShop: hall(['#b4b5b2'], { felt: GREY }),
  seShopEast: hall(['#c9c4b8'], { felt: GREY }),
  seShopLit: hall(['#b4b5b2'], { felt: GREY, noPlant: 1, works: SHOP_LIGHTS }),
  seShopPale: hall(['#b4b5b2'], { felt: '#7f8a92' }),
  seShopBlue: hall(['#5d9db8'], { felt: GREY, cap: '#5d9db8' }),

  seTiled: tiled(),
  seTiledHip: tiled({ roof: 'hipped' }),
  seBrownHip: tiled({ roof: 'hipped', felt: '#5b4640' }),
  seVilla: { style: LAMELLA, walls: ['#ddd5c0'], roof: 'hipped', tiles: 1, plain: 1, pitch: 0.6, felt: '#8d5040' },
  seShed: hall(['#8d8f8c'], { felt: '#4f5352' }),
  seShedRust: hall(['#7a5140'], { felt: '#7d4b38' }),
};
for (const look of Object.values(LOOKS)) if (look.style === LAMELLA) look.grounded = 1; // doors on the real ground, see ground-doors.js

// Middle of each house on the map, x east and z south in metres, by look.
const HOUSES = {
  sePoint: [[2515.9, 4231.9], [2469.8, 4237], [2417, 4246.6], [2522.5, 4284.6], [2476.7, 4284.9], [2425.7, 4295.9]],
  seGrey: [[2509.4, 4150.3], [2645.7, 4168.8], [2652.1, 4216.1], [2659.5, 4267.2], [2673.7, 4417.3], [2713.5, 4230.1], [2714.7, 4307.4], [2753.8, 4280.6], [2761.2, 4349.2], [2794, 4473.9], [2782.8, 4534], [2820.7, 4553.6], [2797.2, 4556.6], [2756.1, 4585.8], [2787.6, 4580.1], [3173.9, 4454.1], [3252.8, 4426.2], [3095.2, 4417]],
  seLink: [[2994.1, 4286]],
  seGreyBare: [[2842.8, 4160.9], [2897.1, 4223.1]],
  seOfficeSmall: [[2862.9, 4177.4, 140, 1]],
  seOfficeHip: [[2877.9, 4372.4, 100, 1]],
  seHallBays: [[2872.6, 4258.4]],
  seHallSeams: [[2892.2, 4169.6]],
  seOffice3: [[2590.8, 4162.2]],
  seShed: [[2665.9, 4162.2], [2666.8, 4171.6], [2523.2, 4205.2], [2531.4, 4212.9], [2534.6, 4221.2], [2449.6, 4225.8], [2439.9, 4230.6], [2446.2, 4229.4], [2539.8, 4426.3], [2689.9, 4533.8], [2787, 4352.9], [2813.7, 4534.4], [3069.8, 4359.4]],
  seOffice: [[2505.3, 4170.1], [2841, 4233.1], [3065.9, 4252.9], [3230.1, 4438.8]],
  seShedRust: [[2541.1, 4176.2], [2543.3, 4297.2]],
  seTiled: [[2648.3, 4201.9], [3142.8, 4335.4]],
  seLong: [[2557.9, 4254.6]],
  seK21: [[2591.6, 4253.8]],
  seDeck: [[2964.6, 4611.9, 124, 1]],
  seDeckOpen: [[2534.9, 4360, 132, 1]], // a guess: at 12 m, as in the data, the hill came through the roof in its south-western corner
  seHotelMid: [[2601.6, 4345.9]],
  seHotelLow: [[2587.2, 4352.4]],
  seTower: [[2604.1, 4381.2]],
  seShop: [[2565.4, 4523.2], [2569.1, 4565.3], [2581.7, 4463.4]],
  seShopLit: [[2596.9, 4507.5]],
  seShopEast: [[2619.9, 4500.7], [2617.9, 4463.7]],
  seShopBlue: [[2602.4, 4536.5]],
  seShopPale: [[2567.4, 4443.8]],
  seHallBlue: [[2721.4, 4210.9]],
  seHallDark: [[2733.8, 4289.4], [2761.8, 4444.9], [3005.4, 4211.6], [3017.4, 4281.1], [3099.2, 4333.9], [3184.4, 4395.7], [3263.1, 4469.1], [3203, 4505.1]],
  seBlueLow: [[2737.6, 4321.4]],
  seWhite: [[2743, 4399.2]],
  seGabled: [[2732.6, 4449.4]],
  seGreen: [[2741.2, 4491.3], [2769.8, 4497.8]],
  seGabledDark: [[2754.8, 4539.6]],
  seCanopy: [[2901.8, 4258.1]],
  seVilla: [[2938.6, 4265.4]],
  seSheds: [[2922.3, 4365.9]],
  sePale: [[3080.5, 4277.7], [3165.8, 4445.6]],
  seOfficeArm: [[2975.7, 4217.2]],
  seOfficePale: [[2981.1, 4287.1]],
  seTiledHip: [[2992.6, 4355.6], [3141.5, 4597.1]],
  seWhiteLit: [[3031.9, 4345.9]],
  seBrownHip: [[3152.7, 4378.7]],
  seGreyPale: [[3177.5, 4469.9]],
  seOfficeYard: [[2929.7, 4442.5]],
  sePlant: [[2947.1, 4521.8]],
  seBlockTop: [[3022.3, 4448.1]],
  seBlockRed: [[3063.2, 4452.9]],
  seBlockTall: [[3103.9, 4453], [3139.4, 4442.4]],
  seBlock: [[3109.3, 4490.4], [3018.7, 4516.4], [3048.3, 4513.3], [3076.7, 4514], [3033.8, 4519.2], [3061.9, 4517.4]],
};

export function settle(buildings) {
  const found = settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z, ...height]) => [x, z, look, ...height])), LOOKS);
  keepDecks(buildings, LOOKS);
  return found;
}
