// What houses and roofs are painted, and the few set by hand after a photo.
import { LANDSHOVDING, STONE, LAMELLA, WOOD, MODERN, INDUSTRY, CHURCH, PLAIN } from './styles.js';
import { inside } from './shapes.js';

export const PALETTE = {
  [LANDSHOVDING]: ['#e6e2d6', '#d6d5cc', '#e4d8b8', '#dac591', '#c8ccbe', '#bcc2c0', '#dfd3bf', '#e9e6de', '#cdb99c', '#9c5b4c', '#64745f'],
  [STONE]: ['#e6e2d7', '#dbd8ce', '#cdcfcb', '#e6dcc4', '#d6cab0', '#c6bca7', '#dbc391', '#d0ab92', '#c1c5b6', '#e2dccd'],
  [LAMELLA]: ['#e2d8bd', '#d9c79c', '#d0cbbf', '#c9bba4', '#dedad0', '#e6e4dd', '#c8cbc7'],
  [WOOD]: ['#8a4437', '#7f3f34', '#e8e4da', '#dcc68f', '#e8dcbd', '#b2babb', '#bfc5b3', '#ece9e1', '#d8d8d2'],
  [MODERN]: ['#b8bdbf', '#d3d0c8', '#9aa1a5', '#bfae98', '#8e6b5c', '#dcd9d2'],
  [INDUSTRY]: ['#a3a7a6', '#b9b3a4', '#8c989c', '#9c6a55', '#c4c0b4'],
  [CHURCH]: ['#d9cdb2', '#9a5642', '#cbbfa6'],
  [PLAIN]: ['#8f3a2d', '#8d8375', '#a49a88', '#6f7468', '#b5ab97'],
};
// Walls read off aerial photos by eye. Every word of WORDS in pipeline/wall_colours.py must be here, with the shades it may have.
export const READ_WALLS = {
  white: ['#ece9e1', '#e8e4da', '#e9e8e4', '#e2e0da'], cream: ['#e8dcbd', '#e6dcc4'], yellow: ['#dcc68f', '#dac591'], peach: ['#dfc3a6', '#d9bb9f'], red: ['#8a4437', '#7f3f34'],
  brown: ['#7d5a45', '#6f5140'], grey: ['#b9bcba', '#a9aeae'], dark: ['#55585a', '#4a4d50'], blue: ['#b2babb', '#a9b7bf'], green: ['#bfc5b3', '#a9b39c'],
};
export const BRICK = ['#9c6a57', '#8c5b4b', '#ab7a60', '#b59c74', '#bea986', '#a98f6c']; // red and Gothenburg-yellow brick
// What the photos in docs/reference show: next-door houses in Haga hardly ever share a colour, and a third of them are dark.
export const HAGA_WALLS = ['#e9e7df', '#cfd0cb', '#d8cdb8', '#b9bfae', '#68685a', '#80604f', '#d9c48c', '#bfb3a4', '#e3dccd', '#70584f', '#c9b48f'];
export const HAGA_NYGATA = [-812, -920, -340, -995];
export const AVENYN = [191, -385, 751, -1093], AVENYN_WIDTH = 110; // its middle line, metres east/north
export const AVENYN_WALLS = ['#dad8d0', '#d1cdbf', '#c3c7c8', '#d9d1bb', '#cdc2a9', '#cfcfc9', '#cdb78e'];
// Långgatorna west of Järntorget, 1860 to 1930: more brick than plaster, and red roofs on nearly all (docs/reference/langgatorna.md).
export const LANGGATORNA = [-1215, -880, -1050, -790, -890, -770, -880, -860, -925, -990, -960, -1090, -1100, -1125, -1190, -1060];
export const LANG_BRICK = ['#a8977c', '#9c8a6e', '#77695c', '#6a4438', '#7d5243', '#b0a084'];
export const LANG_PLASTER = ['#d9d1be', '#cfcdc6', '#c6c0b4', '#ddd8cc', '#c9bfa6'];
export const LANG_ROOFS = ['#855048', '#7e463f', '#8b574a', '#744340', '#8c5f55', '#855048', '#7a4a44', '#4b4e50'];
// The two blocks at Vasaplatsen: yellow-brown and pinkish-grey brick, plaster the exception, red sheet roofs (docs/reference/landmarks-compared.md).
export const VASAPLATSEN = [58, -858, 122, -812, 152, -800, 210, -755, 282, -848, 224, -892, 158, -940, 95, -958];
export const VASA_BRICK = ['#a08c74', '#8c7b70', '#a89478', '#8d7566', '#988470'];
export const VASA_PLASTER = ['#d3c7ae', '#cfcabd'];
export const VASA_ROOFS = ['#8a4a40', '#7e463f', '#91534a', '#8a4a40', '#4b4e50'];
// The hill between Linnégatan and Vegagatan: old brick houses, steep roofs of tile and sheet in red and orange (docs/reference/linnegatan.md).
export const LINNE_HILL = [-1115, -1112, -992, -1088, -950, -1230, -950, -1372, -1080, -1372, -1112, -1206];
export const HILL_BRICK = ['#876355', '#7a574b', '#978774', '#8f6d5e', '#9d8c74', '#806153'];
export const HILL_PLASTER = ['#cdbd9e', '#c9b9a4', '#d2cab8'];
export const HILL_ROOFS = ['#805248', '#856057', '#7f4a42', '#876355', '#6f4642', '#7f5a4f', '#574a47'];
// Vasastaden behind Vasakyrkan, along Aschebergsgatan: pale yellow and brown brick, red sheet roofs (docs/reference/landmarks-compared.md).
export const ASCHEBERG = [195, -1255, 228, -1200, 255, -1180, 330, -1195, 402, -1360, 360, -1415, 340, -1405, 300, -1335, 255, -1358];
export const ASCHE_BRICK = ['#b3a184', '#8d7566', '#a89478', '#7f6455', '#ab9b80', '#96806a'];
export const ASCHE_PLASTER = ['#d6cbb3', '#cfcabd', '#c9b99c'];
export const ASCHE_ROOFS = ['#7d5149', '#74473f', '#80584d', '#6b4742', '#4b4e50', '#84625a', '#5a5350', '#7a4d45'];
// Vasaplatsen's ground floors: reddish stone under round arches. The seeds are the shader's for arches in smooth blocks.
export const VASA_FOOT = ['#8f3a1a', '#7d3d24', '#8e4628']; // the shader greys them
export const ARCHED = [129, 134, 139, 144, 163, 168, 173, 187, 192, 201, 206, 211, 216, 221, 230, 235, 240, 245, 250];
// Parts of town with colours of their own: `bricks` is the share of houses laid in brick, `iron` that with stacks of iron balconies.
export const QUARTERS = [
  { ring: LANGGATORNA, bricks: 0.6, brick: LANG_BRICK, plaster: LANG_PLASTER, roofs: LANG_ROOFS },
  { ring: LINNE_HILL, bricks: 0.8, brick: HILL_BRICK, plaster: HILL_PLASTER, roofs: HILL_ROOFS },
  { ring: ASCHEBERG, bricks: 0.75, brick: ASCHE_BRICK, plaster: ASCHE_PLASTER, roofs: ASCHE_ROOFS, iron: 0.45 },
  { ring: VASAPLATSEN, bricks: 0.85, brick: VASA_BRICK, plaster: VASA_PLASTER, roofs: VASA_ROOFS, iron: 0.7, foot: VASA_FOOT, seeds: ARCHED, round: 1 },
];
/** The ground floor's own stone in the quarter round (x, y), or undefined: extrude.js draws it, and shops keep to its arches. */
export const footAt = (x, y) => QUARTERS.find((q) => q.foot && inside(q.ring, x, y))?.foot;
// Houses set by hand after a photo: a point inside, then what stands there.
// `brick`: laid in brick; `tiles`: a tiled roof, all others are sheet;
// `towers`: round towers on corners, see cornerTower in roofs.js, `cap` their sheet;
// `bays`: flat bays under a pointed gable, see gabledBay there;
// `round`: a close row of dormers with round tops, also on a quarter above;
// `iron`: 1 for stacks of iron balconies;
// `steps`: [height, metres in from the edge] of blocks set back above each other;
// `seed` (0 to 255) picks the details the shader makes up: here arches of two colours and red-brown casements. docs/reference/houses-by-address.md has the sources.
export const SEEN = [
  { at: [405, -563], style: 2, wall: '#c9cccc', roof: '#8d9496' },   // Parkgatan's east corner: grey-white palace, pale sheet roof
  { at: [333, -621], style: 2, wall: '#dbd4c2', roof: '#6a3a38' },   // its west corner: cream, wine-red mansard
  { at: [450, -600], style: 3, wall: '#d6d7d3', roof: '#8fa38c' },
  { at: [460, -642], style: 3, wall: '#d2d4d1' },
  { at: [469, -664], style: 3, wall: '#d2d4d1' }, // the same house, cut by cut_levels.py
  { at: [466, -626], style: 3, wall: '#d2d4d1' }, // the same house, cut by cut_levels.py
  { at: [353, -663], style: 2, wall: '#d9ceb3', roof: '#a1553f' },
  // Kungsportsplatsen's long house: grey-beige plaster, black glazed tiles, red-brown casements (docs/reference/curiosa-artilleriet-old-library.md)
  { at: [200, -330], style: 2, wall: '#a79e92', seed: 76, roof: '#34363a', tiles: 1, round: 1 },
  // Haga along the park, from the west
  { at: [-461, -853], style: 2, wall: '#a88b66', brick: 1, seed: 250, roof: '#8a5a4c' },
  { at: [-434, -855], style: 4, wall: '#dccfba', roof: '#80503f', tiles: 1 },  // the hussars' barracks
  { at: [-408, -868], style: 1, wall: '#66675a', roof: '#3b3c3c' },
  { at: [-394, -861], style: 1, wall: '#6a544a', roof: '#3b3c3c' },
  { at: [-373, -864], style: 1, wall: '#80604f', roof: '#4a4d50' },
  { at: [-367, -883], style: 4, wall: '#cbc3bb', roof: '#704235', tiles: 1 },
  { at: [-376, -906], style: 2, wall: '#ebe2d8', roof: '#7a463c' },
  { at: [-377, -932], style: 1, wall: '#d3c5b6', roof: '#8d5a4c' },
  { at: [-372, -964], style: 1, wall: '#d3c5b6', roof: '#8d5a4c' },
  { at: [-381, -979], style: 1, wall: '#b4b8a6', roof: '#8d5a4c' },
  { at: [-378, -1005], style: 2, wall: '#e6dcd6', roof: '#7a4a3e' },
  { at: [-408, -976], style: 2, wall: '#a88a64', brick: 1, seed: 143, roof: '#45484b', towers: [[-419, -982, 2.1, 'hood', 0.4]] },  // Haga Nygata 24
  { at: [-915, -1118], style: 2, wall: '#8d674f', brick: 1, seed: 91, roof: '#8fae9f', cap: '#8fae9f', towers: [[-914.8, -1121.8, 2.7, 'dome', 1.8]] }, // Haga's corner at Linnégatan, 1906
  // Vasastaden, facing the park
  { at: [-188, -877], style: 3, wall: '#cfc0a8' },
  { at: [-202, -874], style: 3, wall: '#cfc0a8' }, // the same house, cut by cut_levels.py
  { at: [-211, -933], style: 2, wall: '#d3d2cc', roof: '#3f4143' },
  { at: [-208, -960], style: 2, wall: '#d6c9b5', roof: '#5b4a45' },
  { at: [-216, -1004], style: 2, wall: '#d2cbc2', roof: '#6a3436' },
  { at: [-216, -1033], style: 2, wall: '#9c614f', brick: 1, roof: '#8d9496', towers: [[-228.5, -1046.2, 3.1, 'dome', 1.2, 0]] },
  { at: [-218, -1101], style: 2, wall: '#b8b5ae', roof: '#4a4d50' },
  // Vasaplatsen, towards the green: which house has the bay is made up, that some do is seen
  { at: [126, -861], style: 2, wall: '#a08c74', brick: 1, iron: 1, seed: 201, roof: '#8a4a40', round: 1, bays: [[130.8, -856, 5.2, 3.4]] },
  { at: [139, -901], style: 2, wall: '#8c7b70', brick: 1, iron: 1, seed: 163, roof: '#8a4a40', round: 1, bays: [[143.5, -899.5, 7.8, 4.8]] },
  { at: [182, -826], style: 2, wall: '#a89478', brick: 1, iron: 1, seed: 216, roof: '#8a4a40', round: 1, bays: [[179, -833, 7.8, 4.6]] },
  // The hill behind Linnégatan's bend: a pale green copper turret and a pointed red hood are seen from Järntorget, on which corners is a guess
  { at: [-988, -1230], style: 2, wall: '#85604f', brick: 1, roof: '#855c50', cap: '#8ca89f', towers: [[-978.5, -1229.5, 2.6, 'dome', 1.8]] },
  { at: [-988, -1198], style: 2, wall: '#966c58', brick: 1, roof: '#855c50', cap: '#8a4a40', towers: [[-986.5, -1202, 2.6, 'hood', 2.2]] },
  // Linnéplatsen, docs/reference/linneplatsen-and-slottsskogen.md
  { at: [-935, -1808], style: 2, wall: '#a3917a', brick: 1, roof: '#8a5a50', tiles: 1, cap: '#93a39a', towers: [[-928.5, -1812.5, 2.6, 'hood', 1.2, 0], [-939.2, -1839.2, 2.6, 'hood', 1.2, 0]] }, // Malmgården
  // Linnégatan south of the church and at no. 40, docs/reference/linnegatan.md: the brick is what most of the street has, its shade is by eye
  { at: [-906, -1408], style: 2, wall: '#8c6250', brick: 1, roof: '#8a4a40', bays: [[-896.6, -1405.6, 7.8, 5.4]] },
  { at: [-899, -1425], style: 2, wall: '#b39a74', brick: 1, roof: '#8a4a40', cap: '#717d76', towers: [[-893.2, -1432.3, 2.3, 'hood', 1.4]] },
  { at: [-848, -1370], style: 2, wall: '#a08c70', brick: 1, roof: '#8f9b92', cap: '#7f9a8e', towers: [[-857.4, -1364.2, 2.7, 'dome', 1.8]], bays: [[-854, -1385.5, 5.2, 3.6]] },
  { at: [-954, -1636], style: 2, wall: '#cfc8b6', roof: '#8a5548', tiles: 1, bays: [[-967, -1629, 7.8, 5.6, 0]] }, // Nordenskiöldsgatan 20
  { at: [-906, -1756], style: 2, wall: '#a89f8a', brick: 1, roof: '#956264' },  // Bäckebron
  { at: [-843, -1825], style: 3, wall: '#a08f74', brick: 1, roof: '#7a4038' },  // the rounded house of 1985, west and east
  { at: [-798, -1791], style: 3, wall: '#a08f74', brick: 1, roof: '#7a4038' },
  { at: [-745, -1716], style: 2, wall: '#cdbb94', brick: 1, seed: 91, roof: '#8f4a40', iron: 1, towers: [[-742.6, -1713.8, 3.1, 'hood', 0.6, 1]] }, // Olivedalsgatan's corner, 1904, docs/reference/annedal.md
  { at: [-758, -1924], style: 3, wall: '#8a5340', brick: 1 },                    // psychology
  // The climbing hall at Kristinedal, once SKF's offices: glass in a grid of red sheet
  { at: [2583, 2199], style: 5, wall: '#5e342d', seed: 60 },
  // The canal and the harbour
  { at: [-336, -174], style: 2, wall: '#e6e3da', roof: '#9fb0a5', towers: [[-333.9, -158.6, 4.2, 'dome', 1.4, 0]] }, // Wijkska huset
  // Järntorget
  { at: [-830, -865], style: 2, wall: '#b98a76', brick: 1, roof: '#8f5a50', cap: '#66788e', towers: [[-848.2, -857.6, 2.4, 'onion', 2.2], [-828.4, -853.8, 2.6, 'onion', 2.8], [-807, -859.2, 2.4, 'onion', 2.2]] },
  { at: [-786, -872], style: 2, wall: '#ddd0c6', roof: '#96493c' },
  // Korsvägen, docs/reference/korsvagen-liseberg-orgryte.md: the corner house of 1912 with its turret, and the block above it
  { at: [1130, -1136], style: 2, wall: '#8c6a55', brick: 1, roof: '#7a4a48', tiles: 1, cap: '#95b8ab', towers: [[1161.2, -1124.2, 2.5, 'dome', 2.4, 2]] },
  { at: [1152, -1090], style: 2, wall: '#8c6a55', brick: 1, roof: '#7a4a48', tiles: 1 },
  { at: [1098, -1168], style: 3, wall: '#7c594c', brick: 1, roof: '#a5533c', tiles: 1 },
  { at: [1099, -1161], style: 3, wall: '#7c594c', brick: 1, roof: '#a5533c', tiles: 1 }, // the same house, cut by cut_levels.py
  { at: [1080, -1149], style: 3, wall: '#7c594c', brick: 1, roof: '#a5533c', tiles: 1 },
  { at: [1083, -1190], style: 3, wall: '#7c594c', brick: 1, roof: '#a5533c', tiles: 1 },
];
export const BALCONY = ['#d8d4c8', '#c9b98e', '#8fa3a0', '#b7a48c', '#7f8f9c', '#a8553f'];
export const TILE_ROOF = ['#97523c', '#84452f', '#7c4534', '#6b3828', '#5a352c', '#403c3a'];
export const METAL_ROOF = ['#4a4d50', '#45443f', '#8b9294', '#7a463c', '#8b9e86', '#824e44', '#a0a7a8'];
/** Is a roof of this colour, '#rrggbb', red or brown like fired clay? Grey, black and verdigris ones are sheet on a stone house. */
export const clay = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r > g * 1.18 && r > b * 1.12; };
/** How far a colour is from grey, 0 to 1. The `s` of HSL is no use for that in pale colours: near-white has plenty of it. */
export const depthOf = ({ s, l }) => { const chroma = s * (1 - Math.abs(2 * l - 1)); return chroma / (l + chroma / 2); };
/** Green copper, as an aerial photo shows it, often weathered to a pale yellowish green. White and grey sheet comes out as pale cyan there and dark felt or moss as a dull green: copper is greener or deeper. */
export const verdigris = (c) => c.h > (c.l > 0.55 ? 0.24 : 0.28) && c.h < 0.52 && c.s > 0.09 && depthOf(c) > (c.l < 0.45 ? 0.3 : c.h < 0.49 ? 0.05 : 0.1);
export const SOFFIT = '#d9d4c6', STEP = { r: 0.3, g: 0.29, b: 0.27 }; // granite, linear
export const FELT = ['#5e6266', '#575a5c', '#6d6c68', '#7c7d7a', '#8f918e', '#666f6c']; // old felt, gravel, pale membrane
export const PLANT = ['#a9adad', '#8f9596', '#bcbab2', '#7d8486'];
export const GLASS = '#9fb4ba';
export const SEAT = ['#667f94', '#7c8894', '#8f6054'];
export const SHED_WALLS = ['#7f3f34', '#8a4437', '#8d8375', '#6f7468', '#d9d5c8'];
// Small unclassified buildings with no house nearby (b.hut): substations, bin sheds, bike sheds, technical huts and kiosks.
export const HUT_WALLS = ['#565b56', '#6d716c', '#8b8a83', '#5c574f', '#6b5747', '#a7a59c', '#55625b', '#7a6a58']; // sheet metal, concrete, stained boards
