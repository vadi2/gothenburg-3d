// The photographed materials: read by src/core/materials.js (the game) and scripts/fetch-materials.mjs (which makes the files).
//   source   id on polyhaven.com, or `ambientcg.com/` and the id there, all CC0
//   own      instead of a source: photographed in Gothenburg by the owner of this game, and where
//   size     metres that one copy of the picture covers, across and up. Where this differs from the size its maker
//            gives, bricks, setts and tiles have been brought to the size they have in Gothenburg.
//   break    how `...Loose` hides that the picture repeats: 'turn' mixes in a turned copy (no direction: asphalt, plaster),
//            'along' a copy shifted sideways (courses stay in line: bricks, boards)
//   shift    how far 'along', in widths of the picture: a whole number of slabs or boards, so that joints meet
//   flat     0..1: how much of the slow change of colour over the whole picture is taken out, or it shows as a grid
//   clean    0..1: how much of its stains and patches is taken out too. Wear is drawn where a house is meant to have it, not repeated on every wall
//   grain    for a photo of nothing but fine grain, 0..1: how much of its contrast and relief is laid. Standard then takes away more at a low angle
//   flush    bricks whose joints were raked out deep, which Gothenburg's are not: fills them nearly up to the face, and makes the mortar
//            this many times as bright in red, green and blue
//   lift     0..1: how much of what is much darker than the rest is taken out, as single bricks burnt nearly black, which would show where the picture repeats
//   busy     true: so full of small stones that a lower quality of the relief does not show in Standard, which may fetch 8 MB in all
//   near     true: only fetched once the camera comes near a place that has it. The feature that lays it says where:
//            see materials.js
//   standard false: too special for the small download of the Standard level
export const MATERIALS = {
  'brick-red': { source: 'ambientcg.com/Bricks101', size: [1.92, 1.85], break: 'along', flat: 0.8, flush: [0.75, 0.7, 0.68], lift: 0.6 },
  'brick-yellow': { source: 'ambientcg.com/Bricks053', size: [1.3, 1.38], break: 'along', shift: 2 / 5, flat: 0.8, flush: [0.9, 0.8, 0.65] },
  'brick-dark': { source: 'brick_wall_10', size: [1.9, 1.8], break: 'along', flat: 0.8 },
  'plaster-smooth': { source: 'painted_plaster_wall', size: [2.6, 2.6], break: 'turn', flat: 0.8, clean: 0.8 },
  'plaster-rough': { source: 'plastered_wall', size: [2, 2], break: 'turn', flat: 0.8 },
  'granite-blocks': { source: 'medieval_blocks_03', size: [2.2, 2.2], break: 'along', flat: 0.7 },
  'granite-slabs': { source: 'granite_tile_03', size: [1.8, 1.8], break: 'along', shift: 1 / 3, flat: 0.8 },
  setts: { source: 'cobblestone_square', size: [1.4, 1.4], break: 'along', flat: 0.8 },
  'setts-arcs': { own: 'Kungstorget', size: [2.81, 2.28], break: 'along', shift: 1, flat: 0.8, near: true }, // two arcs wide; shift 1: a second copy would cut across them
  cobbles: { source: 'cobblestone_02', size: [4, 4], break: 'turn', flat: 0.8, near: true }, // laid twice as large as it was taken: field stones of 10 to 20 cm
  rubble: { source: 'stone_wall', size: [2.4, 2.4], break: 'along', flat: 0.8, near: true }, // fitted boulders of 25 to 50 cm, dry laid
  'concrete-slabs': { source: 'concrete_pavement_02', size: [2.1, 2.1], break: 'along', shift: 1 / 2, flat: 0.8 },
  'asphalt-new': { own: 'Gothenburg', size: [1.6, 1.6], break: 'turn', flat: 0.9, grain: 0.65 }, // every stone in it has a dark and a bright rim, as sharpened pictures have: laid in full, it looks like felt from the saddle
  'asphalt-worn': { source: 'asphalt_04', size: [4, 4], break: 'turn', flat: 0.6 },
  'wood-panel': { source: 'white_planks_clean', size: [2.4, 2.4], break: 'along', shift: 9 / 21, flat: 0.8 },
  timber: { source: 'wood_planks_grey', size: [1.5, 1.5], break: 'along', flat: 0.7 }, // weathered boards, upright. For single boards: cut from inside one
  'paint-peeling': { source: 'wood_peeling_paint_weathered', size: [1.1, 1.1], break: 'along', flat: 0 }, // dark paint on orange wood, grain across. Red against blue tells which
  'brick-bare': { source: 'red_brick_plaster_patch_02', size: [1.5, 1.5], break: 'along', flat: 0.5 }, // what fallen render lays bare: rough, with smears of mortar
  'roof-tiles': { source: 'roof_09', size: [2.7, 2.2], break: 'along', flat: 0.8 },
  'sheet-metal': { source: 'blue_metal_plate', size: [2.5, 2.5], break: 'turn', flat: 0.7, metal: 0.6 },
  'painted-metal': { source: 'green_metal_rust', size: [1.2, 1.2], break: 'turn', flat: 0.8, standard: false },
  concrete: { source: 'concrete_wall_008', size: [2.7, 2.7], break: 'along', flat: 0.7 },
  gravel: { source: 'stadium_limestone_gravel_floor', size: [2, 2], break: 'turn', flat: 0.9, busy: true }, // rolled grit with single stones in it. Stones of one size turn to felt in Standard, where 1 cm is less than three pixels
  ballast: { source: 'terrain_red_01', size: [1.5, 1.5], break: 'turn', flat: 0.9, busy: true }, // broken stone of 3 to 6 cm under railway tracks
  soil: { source: 'brown_mud_dry', size: [1.3, 1.3], break: 'turn', flat: 0.8 },
  lawn: { source: 'grass_ground', size: [2.5, 2.5], break: 'turn', flat: 0.8 },
  'forest-floor': { source: 'forest_leaves_02', size: [3, 3], break: 'turn', flat: 0.8, near: true },
  rock: { source: 'mossy_rock', size: [3, 3], break: 'turn', flat: 0.8, near: true }, // worn round by the ice, with lichen
  'rock-face': { source: 'ambientcg.com/Rock023', size: [4, 4], break: 'along', flat: 0.8, near: true, standard: false }, // steep: grey gneiss in layers. On the ground they keep one direction through the whole city, as real ones do
  bark: { source: 'bark_willow_02', size: [1.6, 1.6], break: 'along', flat: 0.8 },
  denim: { source: 'denmin_fabric_02', size: [0.2, 0.2], break: 'turn', flat: 0.7, standard: false },
  leather: { source: 'brown_leather', size: [0.3, 0.3], break: 'turn', flat: 0.8, standard: false },
};

/** Two pictures for each: `<name>-colour.webp` and `<name>-relief.webp`, `px` square. How they are laid out is told in materials.js. */
export const LEVELS = {
  standard: { px: 512, dir: 'materials', planes: ['x', 'y', 'occlusion'], quality: { colour: 72, relief: 62 } },
  cinematic: { px: 1024, dir: 'cinematic/materials', planes: ['x', 'y', 'occlusion', 'roughness'], quality: { colour: 82, relief: 80 } },
};
/** The page of a material's `source`. */
export const pageOf = (source) => (source.startsWith('ambientcg.com/') ? `https://${source.replace('/', '/a/')}` : `https://polyhaven.com/a/${source}`);
/** The colour is divided by its mean, times this, and then stored as sRGB: nothing up to four times the mean is lost. */
export const MEAN = 0.25;
/** The occlusion likewise: stored so that its mean is this. */
export const OPEN = 0.75;
