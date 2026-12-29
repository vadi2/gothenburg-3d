// The yard of the hauliers east of the bus terminal in Lundby: a sheet of asphalt with cars along its fences (the rows by the fence in the west: bays.json), lorries, trailers, containers and skips. Traced on the city's aerial photo of 2025 (CC0): places and colours are its own, the makes are not known. Format: ../far.js; x east and z south in metres.
const WHITE = '#e2e3e1', GREY = '#8f9598', BLUE = '#1f5f9e', SAND = '#cfc6b2', RUST = '#8a4a34', YELLOW = '#d3a62c';

export const YARDS = [
  [[[-3265, -1094.2], [-3248.3, -1082.5], [-3203.3, -1058.3], [-3150.8, -1027.5], [-3155.8, -1013.3], [-3175, -986.7], [-3183.3, -965.8], [-3200, -965.8], [-3246.7, -985.8], [-3286.7, -1008], [-3307.5, -1016.3], [-3305.8, -1021.7], [-3288.3, -1068.3]]],
];
/** A square of old concrete in the middle. */
export const COURTS = [['#8b8a80', [[-3255, -1045], [-3243, -1038.3], [-3250.8, -1025.8], [-3262.5, -1031.7]]]];

export const ROWS = [
  // The three along the northern fence stand 1.5 m further south than in the photo: the lane between them and the fence does so too on the open map
  [-3249.9, -1077.5, -3230.2, -1067, 5, 152, 100],
  [-3221, -1062, -3192.1, -1045.8, 7, 151, 100],
  [-3168.6, -1032.6, -3153.8, -1025.3, 4, 154, 100],
  [-3300.3, -1015.3, -3263.3, -995.8, 8, 152, 90],
];

export const TRAILERS = [
  [-3205.3, -1036.9, -3217.2, -1043.5, WHITE],
];

export const LORRIES = [
  [-3245, -1064, -3236.8, -1058.7, WHITE],
  [-3215.3, -1038.7, -3207, -1033.3, WHITE],
  [-3203.3, -1023.3, -3206.7, -1015, RUST],
  [-3263.7, -1016.7, -3264.2, -1007, BLUE],
  [-3259.7, -1015, -3256.2, -1005.3, WHITE],
  [-3249.2, -1010, -3251.3, -1000.8, YELLOW],
  [-3190, -998.7, -3198.3, -1001.3, WHITE],
  [-3189.2, -993.3, -3197.5, -996, WHITE],
  [-3186.7, -1010, -3194.2, -1015.8, BLUE],
];

/** Containers, and open skips. */
export const BLOCKS = [
  [-3190.6, -978.9, 12.2, 2.5, 2.6, 152, WHITE],
  [-3187.4, -986.3, 11.5, 2.5, 2.6, 154, WHITE],
  [-3224.8, -1041.8, 6.3, 2.5, 2.6, 151, BLUE],
  [-3220.7, -1024.5, 5.9, 2.5, 2.6, 155, WHITE],
  [-3183.8, -1024.3, 6.6, 2.5, 2.6, 153, SAND],
  [-3178, -1021.1, 6.3, 2.5, 2.6, 149, GREY],
  [-3174.4, -1016.9, 6.5, 2.5, 2.6, 54, BLUE],
  [-3170.3, -1015, 6.7, 2.5, 2.6, 57, BLUE],
  [-3200.8, -985, 9.7, 2.5, 2.6, 149, WHITE],
  [-3183.1, -998.1, 6.2, 2.5, 1.5, 2, RUST],
  [-3185.2, -992.4, 6.3, 2.5, 1.5, 6, RUST],
  [-3179.4, -1003.8, 6.3, 2.5, 1.5, 9, BLUE],
];
