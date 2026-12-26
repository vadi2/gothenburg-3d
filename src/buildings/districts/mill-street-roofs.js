// What stands on the roofs along the street east of the motorway in Mölndal, z 3960 to 4400: the long house below the wood (2921, 4011), the hall south of it (2958, 4142), and the halls across the street.
// Off the city's aerial photo of 2021, in metres, x east and z south. Heights by the shadows, to about half a metre; how high the plant is, is a guess. docs/reference/molndal-edge.md
import { MODERN } from '../styles.js';
import { box, units } from './molndal-south-roofs.js';

/** The long house: a storey more over its middle, half under darker felt, and two groups of plant. */
export const LONG_HOUSE = [
  box('tarred', 3.35, [2904.6, 3990, 2909.3, 3988.8, 2918.4, 4017, 2913.7, 4018.4]),
  box('pale', 1.8, [2903.3, 3970.8, 2908, 3970, 2910.3, 3976, 2905.6, 3977.3], { rows: 5, fill: 0.8 }), box('pale', 2.4, [2907.2, 3977.3, 2911.3, 3975.8, 2911.9, 3979.2, 2907.7, 3980.6]),
  box('drab', 1.6, [2923.8, 4016.6, 2928.3, 4015.6, 2929.3, 4018.9, 2924.6, 4021]),
  ...units('ash', 4, 0.9, [[2913.3, 3993], [2912.9, 3996.4], [2916.8, 4000.8], [2912.7, 4002.2]]), ...units('ash', 4.2, 1.6, [[2916.9, 4005.1]]), ...units('ash', 0.9, 1.1, [[2903.3, 3965], [2919, 4019.8]]),
];
export const STOREY = { style: MODERN, ring: [2904.4, -3989.8, 2913.4, -4018.7, 2925.3, -4015.4, 2915.7, -3987.2], h: 11.6, wall: '#c9cbca', cap: '#8f9493', top: '#858a87', noPlant: 1 };

/** The hall south of it, in two parts: coolers at the joint, a duct, vents. */
export const STREET_HALL = [
  box('ash', 0.12, [2949.4, 4147.45, 2975.6, 4142.6, 2975.7, 4143, 2949.5, 4147.85]),
  box('pale', 1.5, [2961, 4140, 2963.2, 4139.6, 2964, 4144.6, 2961.8, 4145], { rows: 4, fill: 0.85 }), box('sheet', 0.7, [2960.3, 4133.8, 2961.4, 4133.6, 2962.4, 4139.4, 2961.3, 4139.6]),
  box('sheet', 0.5, [2969.3, 4126.4, 2971.2, 4126.1, 2972.1, 4131.6, 2970.2, 4131.9], { rows: 4, fill: 0.5 }),
  ...units('pale', 0.9, 0.8, [[2965, 4121.5], [2969.9, 4115.5], [2972.8, 4130.3], [2973, 4133.6]]), ...units('pale', 1.1, 1.3, [[2953.2, 4149.4], [2957.5, 4148.4], [2955.8, 4145.8], [2965.5, 4140.6]]), ...units('pale', 1.4, 2, [[2957.9, 4152.1], [2957, 4154.5]]),
];

/** The large hall by the motorway: eleven bays of dark felt from wall to wall, each a little higher in the middle. */
export const BAYS_HALL = [
  box('tarred', 0, [2846.2, 4219.9, 2885.3, 4213.5, 2899.2, 4296.6, 2860, 4303.2], { rise: 0.55, rows: 11 }),
  box('pale', 2.2, [2866, 4266.5, 2871.6, 4265.7, 2872.1, 4268.8, 2866.4, 4269.6]), box('pale', 1.6, [2871.7, 4266, 2876.8, 4265.2, 2877, 4267, 2872, 4267.8]),
  box('sheet', 1.7, [2847, 4227, 2849.2, 4226.7, 2851.6, 4240.6, 2849.4, 4241], { rows: 5, fill: 0.8 }),
  ...units('pale', 1.6, 1.9, [[2873.7, 4259.7], [2883.3, 4220.4]]), ...units('ash', 1.4, 1.1, [[2850.6, 4224.6], [2857.7, 4227.2], [2887.6, 4238.9], [2875.3, 4273.6], [2891.4, 4293.6], [2865.8, 4297]]),
];

/** The hall north of it: two worn seams, hardly anything on the roof. */
export const SEAM_HALL = [
  box('drab', 0.04, [2867.6, 4165.8, 2912.4, 4158.8, 2912.5, 4159.5, 2867.7, 4166.5]), box('drab', 0.04, [2869.6, 4179.1, 2914.7, 4171.6, 2914.8, 4172.3, 2869.7, 4179.8]),
  box('sheet', 0.7, [2872, 4190.7, 2877.4, 4189.8, 2877.6, 4191.2, 2872.2, 4192.1], { rows: 2, fill: 0.4 }), ...units('pale', 1, 1.4, [[2911.3, 4164.7], [2914.8, 4183.2]]),
];
/** The office at its western end, four floors by its shadow. */
export const SEAM_OFFICE = [box('pale', 1.6, [2866, 4178.6, 2868.2, 4178.3, 2869, 4183, 2866.8, 4183.4], { rows: 3, fill: 0.85 }), ...units('pale', 1.4, 1.8, [[2864, 4175.7]]), ...units('ash', 1, 1.2, [[2860.8, 4168.2]])];

/** Between the teeth of the hall south of the large one. */
export const TOOTH_PLANT = [
  box('white', 1.4, [2896.5, 4387.1, 2901.8, 4386.3, 2902, 4387.9, 2896.8, 4388.7], { rows: 1 }), box('pale', 1, [2906, 4385.3, 2912, 4384.3, 2912.2, 4385.7, 2906.2, 4386.7]), box('sheet', 1, [2915.6, 4383.2, 2919.8, 4382.5, 2920, 4384, 2915.8, 4384.7]),
  ...units('drab', 1.3, 1.6, [[2900.2, 4367.8], [2930.3, 4366.9], [2929, 4370], [2888.8, 4369.4], [2901, 4377.6]]),
];

/** East of the street, the office with an arm to the hall behind it (2976, 4216): plant, a pale edge round the arm, a glazed court in the corner. The blue-grey one south of it (2981, 4287) has vents only. */
export const ARM_OFFICE = [
  box('pale', 2.2, [2973, 4219.4, 2978, 4218.7, 2978.5, 4222.3, 2973.5, 4223]), box('drab', 2.2, [2970.1, 4211.3, 2974, 4210.7, 2974.7, 4216, 2970.8, 4216.6]),
  box('pale', 0.3, [2970.7, 4217, 2971.3, 4216.9, 2973.1, 4229.5, 2972.5, 4229.6]), box('pale', 0.3, [2972.5, 4229, 2988.6, 4226.8, 2988.7, 4227.4, 2972.6, 4229.6]),
  box('glass', 0.25, [2979, 4229.4, 2983.4, 4228.8, 2984.4, 4235.6, 2980, 4236.4]), box('pale', 0.08, [2983.6, 4228.8, 2988.7, 4228, 2989.7, 4234.8, 2984.6, 4235.6]),
  ...units('pale', 0.9, 1, [[2968.5, 4197.4], [2965.6, 4205], [2969.7, 4216.4], [2969.8, 4222.9], [2969.3, 4230], [2981.4, 4226]]),
];
export const BLUE_VENTS = [...units('drab', 1, 1, [[2982.5, 4285.2], [2984.2, 4286.3], [2978.4, 4287.2]]), ...units('pale', 1.2, 1.4, [[2983.8, 4289]]), ...units('ash', 0.6, 1.8, [[2984.4, 4292.8]])];
