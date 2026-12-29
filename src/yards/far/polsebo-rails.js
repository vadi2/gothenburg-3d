// The harbour railway at Pölsebo, beyond the old western edge, x -4190 to -3973, z 821 to 973 (T51): its wide bed of grey stone below the bridges, and the level yard of gravel between the tracks and Västra Eriksbergsgatan.
// Traced on the city's aerial photo of 2025 and on the edges of its survey (both CC0), metres, x east and z south. Not built: the yard's level floor. The game's ground slopes there, so the walls along the tracks are lower than the real ones.
const STONE = '#77736f', YARD = '#686c70';

export const YARDS = [
  // The plot with a hut between the cycle path and the tracks
  [[[-4154.5, 906.5], [-4144.5, 906.5], [-4140.5, 911], [-4141, 918.5], [-4146.5, 921.5], [-4151, 918], [-4157, 909.5]]],
];
export const COURTS = [
  // East of the bridge: the yard, and its end behind the bushes
  [YARD, [[-3973, 837.5], [-3991, 846], [-4017.5, 860], [-4018, 864], [-4020, 876], [-4023, 885], [-4019, 890.5], [-4010, 887], [-4000, 881.5], [-3986, 872], [-3973, 865]]],
  [YARD, [[-4026, 867], [-4053, 881], [-4048, 889.5], [-4034, 885.5], [-4030.5, 876]]],
];
export const BALLAST = [
  [STONE, [[-4190, 936], [-4175, 929], [-4172, 924], [-4157, 918.5], [-4151.5, 919], [-4146.5, 922.5], [-4140, 919.5], [-4138, 912], [-4120, 904], [-4100, 893], [-4084, 881.5], [-4060, 866.5], [-4033, 852], [-4016, 843], [-3973, 821],
    [-3973, 836.5], [-3991, 845], [-4017.5, 859], [-4025, 863.5], [-4026, 866], [-4053, 880], [-4064, 900], [-4084, 909], [-4084.5, 913], [-4091, 914], [-4104, 920], [-4123, 932], [-4139, 942], [-4150, 951], [-4166, 966], [-4175, 971], [-4190, 973]]],
];
export const GOODS = [['hut', -4144.2, 915, 25, '#8d938f', 3, 2.6]];
/** The photo has no tree on that plot. */
export const FELLED = [[-4144.5, 910.5]];
