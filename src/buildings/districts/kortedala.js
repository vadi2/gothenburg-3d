// Kortedala beyond the north-eastern edge of the map, x 3759 to 4500, z -5090 to -3950: the blocks round the square of 1955 to 1960, the towers on their hills, and the small houses south of them (T68).
// The houses are in public/data/far-houses.json, built by src/features/eastern-estates.js. Roofs and what lies on them are read off the city's aerial photo of 2025 (CC0), heights are surveyed;
// what the city's own survey of modern buildings says of the walls and what is a guess: docs/reference/kortedala.md.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const SUN = [0, -1], RED = ['#8f4d3b', '#96553f', '#874a3a'], BROWN = '#8b7468', CLAY = '#bd7350', WHITE = '#dfe1dd', SHEET = '#b9c4c6', DARK = '#5a666d';
/** Blocks of 1954 in red brick under tiles, three to four storeys, balconies on the sunny side. */
const slab = (felt, more) => ({ style: LAMELLA, walls: RED, brick: 1, roof: 'gabled', tiles: 1, felt, pitch: 0.32, balcony: { cols: ['#dcd8cc', '#d5d8d6'], every: 3, from: 1, min: 14, to: SUN }, ...more });
/** Towers of eleven to thirteen storeys, clad in sheet since the 1980s. */
const tower = (wall, felt, more) => ({ style: LAMELLA, walls: [wall], roof: 'flat', felt, cap: wall, fresh: 1, balcony: { cols: ['#e6e8e5'], every: 3, from: 1, min: 9, to: SUN }, ...more });
/** The huts of the allotments: boards, a door and windows, a low roof of felt. */
const cot = (wall, felt) => ({ style: WOOD, walls: [wall], roof: 'gabled', pitch: 0.3, felt, plain: 1, stack: 0 });
const shop = (wall, felt, more) => ({ style: MODERN, walls: [wall], roof: 'flat', felt, ...more });
const works = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
/** Small houses, each with the colour of its own roof on the photo. */
const small = (walls, pitch, more) => ({ style: LAMELLA, walls, roof: 'gabled', tiles: 1, pitch, plain: 1, ...more });
const port = (wall, felt) => ({ style: WOOD, walls: [wall], roof: 'flat', felt, cap: felt, noPlant: 1, stack: 0 });

/** On the square: a front of glass under a canopy towards `to`, `h` metres high, the offices above it as before. */
const fronts = (to, canopy, h = 2.8) => ({ shop: { to, h, canopy, portal: null, min: 9 } });
const FORUM = [-0.44, -0.9], COPPER = '#74877f';
/** The seven towers of Kalendervägen: white sheet with small windows, balconies of one colour each, and since about 2024 a flat roof inside a sloping edge of sheet. */
const star = (rail) => ({ style: LAMELLA, walls: ['#e4e5e1'], blind: 1, gable: '#e4e5e1', felt: '#8b979d', cap: '#e4e5e1', noPlant: 1, fresh: 1, skirt: [3, 2.8, '#71818b'], art: [{ kind: 'kortStar', min: 0, wall: '#eeefeb', rail, hall: [0.83, -0.55] }] });
const ACROSS = [0.98, -0.2], DOWN = [-0.2, -0.98], back = (to) => to.map((c) => -c); // [east, north]: over the street for walking, and along it

export const LOOKS = {
  kortSlab: slab(BROWN), kortSlabClay: slab(CLAY), 
  kortRow: slab(BROWN), kortRowClay: slab(CLAY),
  kortRing: slab('#7f8a74', { tiles: undefined, sheet: '#7f8a74', felt: undefined, pitch: 0.08 }),
  kortWhite: slab(undefined, { walls: ['#e2e0d8'], brick: undefined, tiles: undefined, sheet: '#c2cccb', pitch: 0.12, balcony: { cols: ['#e6e8e5'], every: 3, from: 0, min: 14, to: [-1, 0] } }),
  kortBlack: slab(undefined, { sheet: '#454c51', walls: ['#dcd9d0'], brick: undefined, balcony: { cols: ['#d5d8d6'], every: 3, from: 1, min: 14, to: [1, 0] } }),
  kortBlue: slab(undefined, { sheet: '#8397a1', walls: ['#dcd9d0'], brick: undefined, pitch: 0.12 }),
  kortStarRed: star('#a8705f'), kortStarYellow: star('#cbb184'), kortCopper: { ...tower('#e6e6e1', '#b4d0c0'), roof: 'hipped', sheet: '#93c8ae', pitch: 0.13, wings: 1 }, kortTriangle: tower('#dedccb', SHEET), 
  kortHigh: tower('#dfe1dd', '#7d878c', { balcony: { cols: ['#e6e8e5'], every: 2, from: 2, min: 7, to: SUN } }),
  // The square: two storeys round a paved street for walking, the Forum house under copper at its head
  kortWhiteOffice: shop(WHITE, '#dfe6e2'), kortShopWhite: shop(WHITE, '#dfe6e2', { ...fronts([ACROSS, DOWN], '#e6e8e5'), art: [ACROSS, DOWN].map((to) => ({ kind: 'kortShop', to, min: 9, wall: '#d6d4cc', set: 2, every: 2.6 })) }), kortShopGrey: shop('#cfd3d1', '#a3b2b8', { ...fronts([ACROSS, back(DOWN)], '#5f877b'), art: [ACROSS, back(DOWN)].map((to) => ({ kind: 'kortShop', to, min: 9, wall: '#e2e4e1', set: 3, every: 5.2, fascia: '#5f877b', pipe: 1 })) }), kortShopGreen: shop('#d8d6cb', '#c3cbbf', fronts([back(ACROSS), back(DOWN)], '#5f8fb0')), kortForum: shop('#d9dcd6', '#a9cbb8', { noPlant: 1, art: [{ kind: 'kortForum', to: FORUM, copper: COPPER, clock: 0.78, awning: [2.2, 9, '#5a9079'], doors: 3 }, { kind: 'kortCopper', skip: FORUM, min: 0, copper: COPPER }] }),
  kortForumWing: shop('#d9dcd6', '#e2e6e4', { noPlant: 1, art: [{ kind: 'kortForum', to: FORUM, awning: [4.5, 26, '#d9dcd6'], doors: 4 }] }), kortShopPale: shop('#a8584a', '#b3c4ba', fronts([back(ACROSS)], '#a8584a')), kortShopDark: shop('#a9785c', '#64727b', { brick: 1 }),
  kortDeck: { style: MODERN, walls: ['#b1b2ad'], blind: 1, gable: '#b1b2ad', roof: 'flat', felt: '#9a9a98', cap: '#b1b2ad', noPlant: 1, shut: 1 }, kortWorks: works('#a9785c', '#66757e', { brick: 1 }),
  kortChurch: shop('#8f5a48', '#8fae9f', { brick: 1, noPlant: 1 }), kortParish: { ...tower('#a5694f', '#66788a'), brick: 1, balcony: undefined }, kortClinic: { style: MODERN, walls: ['#d9d4c4'], roof: 'gabled', sheet: '#4f9fc4', pitch: 0.12 },
  kortSchool: slab('#c98458', { balcony: undefined, pitch: 0.4 }), kortCorner: slab(CLAY, { balcony: undefined }),
  kortNurseryClay: { ...slab(CLAY), balcony: undefined, brick: undefined, walls: ['#d9c9a4'], pitch: 0.4 }, kortNurseryDark: shop('#a0693f', '#66727a', { noPlant: 1 }), kortNurseryGreen: shop('#a5795c', '#6b5f45', { noPlant: 1 }),
  // Small houses: linked by their garages in the west, under dark felt in the east
  kortTerrace: small(['#d9cdb2'], 0.25), kortLink: small(['#d9cdb2', '#d6d3c8', '#cdb58c'], 0.25), kortVilla: small(['#dedcd3', '#b98f6a', '#a5795c'], 0.2), kortVillaTall: small(['#dedcd3', '#d2c6a8', '#a5795c'], 0.2), kortLate: small(['#dcdcd6'], 0.2),
  kortPort: port('#7a5b48', '#8b7f76'), kortPortDark: port('#5d5a55', '#626c72'), kortGarage: { ...port('#8f5a48', BROWN), brick: 1 }, kortGarageDark: port('#6b6f70', '#4b565d'),
  kortCotRed: cot('#7d3a2c', '#4d4f52'),
  kortCotPale: cot('#cfc6ae', '#5b5d5f'),
  kortCotGreen: cot('#6f7b62', '#6a6c6c'),
  kortCotBrown: cot('#6b5240', '#7a6a60'),
  kortShed: port('#7c3f31', '#626c72'), kortHut: small(['#c9b48c'], 0.2, { style: WOOD }), kortHutLink: port('#c9b48c', '#404448'), kortHome: shop('#a5795c', '#8f8478', { brick: 1, noPlant: 1 }),
};
for (const look of Object.values(LOOKS)) if (look.style === LAMELLA) look.grounded = 1; // doors on the real ground, see ground-doors.js

// Middle of each house, x east and z south in metres, by look.
const SPOTS = {
  kortSlab: [[3871.7, -4150.0], [3908.1, -4194.4], [3905.1, -4246.6], [3900.7, -4338.1], [3856.5, -4408.1], [4060.8, -4614.4], [3836.4, -4678.6], [3878.2, -4688.9], [3984.2, -4734.0], [3861.9, -4775.9], [3931.7, -4816.5], [4117.1, -4817.9], [3972.4, -4875.6], [3922.7, -4878.4], [4152.4, -4888.9], [4143.2, -4921.1], [4177.2, -4946.4], [4168.6, -4976.8], [4204.5, -4997.9], [4192.1, -5030.1], [4235.0, -5048.1], [4226.8, -5080.8]],
  kortSlabClay: [[3798.6, -4184.9], [3777.4, -4235.2], [3948.8, -4302.9], [3985.6, -4359.9], [3957.6, -4376.6], [3997.2, -4458.6], [4021.9, -4535.6], [3891.2, -4768.8], [3980.6, -4798.1]],
  kortRow: [[3894.4, -4500.7], [3969.7, -4567.0]],
  kortRowClay: [[4050.6, -4676.4]],
  kortRing: [[3793.4, -4289.6]],
  kortWhite: [[3757.1, -4838.0], [3775.6, -4777.1]],
  kortBlack: [[3817.0, -4869.7]],
  kortBlue: [[3798.7, -5044.2]],
  kortStarRed: [[3834.8, -4530.4], [3925.9, -4579.3], [3992.4, -4652.9], [4044.3, -4742.2]],
  kortStarYellow: [[3882.3, -4547.8], [3961.8, -4616.4], [4021.3, -4692.9]],
  kortCopper: [[4097.4, -4944.2], [4110.4, -4993.2], [4130.9, -5042.9]],
  kortTriangle: [[3835.6, -4244.2], [3846.2, -4291.2], [3842.3, -4335.5], [3808.4, -4381.6], [3771.3, -4415.8]],
  kortHigh: [[3755.0, -5065.1], [3931.9, -4992.2]],
  kortShopWhite: [[3848.0, -4981.6], [3844.6, -4997.6], [3861.2, -5009.1], [3840.3, -5015.7]],
  kortWhiteOffice: [[3782.6, -5059.9], [3770.7, -5068.1]],
  kortShopGrey: [[3841.2, -4944.1]],
  kortShopGreen: [[3887.3, -4933.6], [3892.6, -4965.8]],
  kortForum: [[3888, -5038.8]],
  kortForumWing: [[3909.8, -5021]],
  kortShopPale: [[3875.6, -4888.1]],
  kortShopDark: [[3868.9, -4849.0], [3850.7, -5043.4], [3833.1, -5055.4]],
  kortDeck: [[3778.7, -4956.8]],
  kortWorks: [[4042.3, -4293.4]],
  kortChurch: [[4025.9, -4932.2]],
  kortParish: [[4043.6, -4952.1]],
  kortClinic: [[4059.1, -4844.7]],
  kortSchool: [[4015.9, -5018.1], [4043.3, -5022.1]],
  kortCorner: [[3817.4, -4460.0], [3799.6, -4481.8]],
  kortNurseryClay: [[3931.6, -4476.6]],
  kortNurseryDark: [[4170.4, -4487.1]],
  kortNurseryGreen: [[3815.1, -4774.6]],
  kortHut: [[4274.1, -4916.4], [4261.1, -4930.3], [4331.4, -4994.9], [4329.4, -5003.1], [4319.0, -5013.6], [4313.1, -5023.9], [4383.9, -5045.0]],
  kortHutLink: [[4320.3, -5006.3]],
  kortHome: [[3987.4, -3987.1]],
  kortPort: [[4000.6, -3962.6], [3948.7, -3986.8], [3962.3, -4005.2], [4013.4, -4009.2], [4006.4, -4011.7], [4023.9, -4012.6], [4036.2, -4016.4], [4004.3, -4017.3], [3997.3, -4020.2], [3973.5, -4025.2], [3987.9, -4031.7], [4052.1, -4035.4], [3971.1, -4048.8], [4003.9, -4058.7], [4061.3, -4058.8], [3988.6, -4073.7], [4065.6, -4082.4], [4069.0, -4093.2], [4071.6, -4116.6], [4039.6, -4126.4], [4017.9, -4132.8], [4072.4, -4139.6], [4032.8, -4142.7], [4064.9, -4155.5], [4020.6, -4175.3]],
  kortLink: [[3959.7, -3992.7], [3972.3, -4012.8], [4012.8, -4015.8], [4003.4, -4023.4], [4044.1, -4025.3], [4021.1, -4037.2], [3984.4, -4037.8], [3978.9, -4046.2], [4055.6, -4047.4], [4023.7, -4047.9], [3968.4, -4055.1], [4028.7, -4058.7], [3961.1, -4064.2], [3995.4, -4065.8], [4032.2, -4069.8], [4062.9, -4070.9], [3955.4, -4073.6], [4035.4, -4080.9], [3982.1, -4091.7], [4038.3, -4092.8], [3988.8, -4098.8], [4069.3, -4104.4], [4040.7, -4104.7], [3995.9, -4107.9], [4041.3, -4116.9], [4003.2, -4117.1], [4010.6, -4126.4], [4070.9, -4129.1], [4040.8, -4145.9], [4024.5, -4147.2]],
  kortShed: [[3814.8, -3999.6], [4071.8, -4250.2], [4078.2, -4271.9], [3842.8, -4360.9], [3974.8, -4504.6], [4038.5, -4765.6], [3795.9, -4860.9], [3801.8, -4888.9], [4406.9, -4936.0], [4017.8, -4991.7], [3777.9, -5081.4]],
  kortPortDark: [[4456.9, -4031.4], [4280.2, -4150.9], [4250.0, -4200.8], [4300.3, -4203.6], [4224.9, -4212.7], [4107.4, -4228.0], [4090.2, -4231.7], [4102.4, -4231.9], [4248.9, -4239.5], [4081.7, -4242.4], [4119.0, -4252.4], [4226.9, -4255.9], [4110.1, -4256.8], [4249.2, -4259.0], [4089.2, -4266.4], [4284.5, -4266.7], [4244.4, -4267.6], [4101.2, -4268.6], [4168.1, -4269.9], [4093.2, -4271.4], [4229.4, -4271.8], [4179.4, -4273.4], [4182.9, -4275.4], [4174.6, -4277.7], [4127.9, -4278.1], [4081.4, -4278.4], [4117.1, -4283.3], [4261.6, -4283.8], [4178.9, -4284.1], [4270.9, -4290.4], [4232.5, -4291.8], [4293.1, -4292.9], [4096.4, -4293.6], [4146.4, -4296.5], [4268.1, -4299.4], [4125.8, -4306.8], [4248.5, -4309.7], [4194.1, -4311.2], [4173.6, -4312.0], [4226.0, -4313.8], [4103.6, -4317.9], [4157.6, -4320.1], [4108.6, -4323.9], [4083.0, -4328.4], [4138.8, -4332.1], [4181.4, -4339.6], [4241.4, -4343.9], [4118.6, -4345.1], [4294.9, -4348.6], [4098.4, -4355.6], [4263.9, -4356.1], [4196.7, -4359.7], [4201.9, -4368.3], [4141.2, -4369.1], [4106.9, -4387.6], [4268.5, -4396.6], [4233.9, -4398.6], [4205.2, -4403.8], [4111.8, -4408.1], [4209.1, -4412.9], [4169.8, -4420.6], [4242.9, -4424.6], [4188.8, -4424.7], [4137.3, -4425.8], [4252.8, -4434.7]],
  kortVillaTall: [[4252.4, -4121.8], [4240.1, -4138.1], [4275.6, -4142.7], [4272.9, -4166.5], [4242.3, -4177.4], [4230.5, -4282.1], [4260.8, -4306.5], [4183.9, -4312.4], [4236.8, -4314.2], [4150.9, -4327.5], [4265.6, -4331.7], [4247.2, -4337.6], [4194.8, -4337.8], [4229.7, -4340.1], [4130.4, -4340.8], [4174.1, -4342.9], [4160.3, -4351.6], [4108.9, -4352.8], [4292.8, -4355.7], [4144.6, -4361.8], [4291.1, -4367.0], [4194.8, -4367.4], [4128.2, -4372.1], [4289.7, -4378.1], [4195.1, -4378.8], [4111.1, -4379.4], [4159.6, -4388.8], [4289.6, -4388.9], [4195.9, -4390.6], [4148.5, -4394.1], [4289.4, -4399.9], [4257.5, -4400.2], [4198.0, -4402.2], [4267.6, -4404.2], [4177.5, -4407.3], [4289.1, -4410.2], [4168.6, -4412.1], [4158.1, -4416.8], [4266.3, -4429.9], [4278.4, -4430.9]],
  kortCotRed: [[4220.6, -4591.9], [4270.6, -4580.8], [4278.1, -4647.2], [4197.7, -4664.5], [4247.5, -4711.2], [4196.5, -4672.4]],
  kortCotPale: [[4230.1, -4569.7], [4219.0, -4570.8], [4280.2, -4674.4], [4249.6, -4720.9], [4218.6, -4553.9], [4201.0, -4656.7], [4195.0, -4639.3], [4266.6, -4716.9], [4203.0, -4710.3], [4202.3, -4616.4], [4276.2, -4636.9]],
  kortCotGreen: [[4166.6, -4563.1], [4203.6, -4604.6], [4166.4, -4554.9], [4278.9, -4655.8]],
  kortCotBrown: [[4258.2, -4712.4], [4232.2, -4715.3], [4218.8, -4561.7], [4273.8, -4629.3], [4271.9, -4589.2], [4274.6, -4612.7], [4195.6, -4680.6], [4202.8, -4648.1], [4280.0, -4686.0], [4281.1, -4663.6], [4274.7, -4620.6], [4265.4, -4702.6]],
  kortTerrace: [[3979.9, -4140.5], [4055.8, -4176.2]],
  kortVilla: [[4240.3, -4156.4], [4274.9, -4184.7], [4291.1, -4206.8], [4238.1, -4206.9], [4275.9, -4215.6], [4261.1, -4224.2], [4093.8, -4239.2], [4236.2, -4244.2], [4100.3, -4260.9], [4256.3, -4270.0], [4287.9, -4280.3], [4108.1, -4288.9], [4136.4, -4299.9], [4086.3, -4300.2], [4114.3, -4310.9], [4092.5, -4322.2], [4265.1, -4366.8], [4265.2, -4380.6], [4170.3, -4382.8], [4243.1, -4398.1], [4134.1, -4399.8], [4119.8, -4405.5], [4199.2, -4413.4], [4146.9, -4424.1], [4251.6, -4426.0], [4289.9, -4431.0]],
  kortGarage: [[3867.8, -4171.9], [3893.5, -4216.5], [3870.6, -4242.5], [3875.8, -4259.9], [3881.1, -4277.5], [3768.5, -4377.1], [4021.2, -4435.4], [4034.9, -4481.1], [4048.4, -4526.4]],
  kortLate: [[4118.9, -4220.9], [4131.0, -4244.9], [4143.1, -4269.1]],
  kortGarageDark: [[4103.3, -4522.4], [4110.8, -4547.7]],
};
export const HOUSES = Object.entries(SPOTS).flatMap(([look, spots]) => spots.map(([x, z]) => [x, z, look]));

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
