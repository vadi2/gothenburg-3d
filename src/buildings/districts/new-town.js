// Houses of 1980 to 2020: by the river and in Kvillebäcken, one by one or by the block, in the way of ../postwar.js. The ones with a shape of their own are models
// in src/features/landmarks/: hisingsbron.js, tradriket.js, cyklisten.js. Read off a photo of July 2026 from the quay east of Kaj 16.
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const GREY = ['#565d62', '#5f6465', '#6a6c6b'], SEDUM = ['#5f5a48', '#5c6045', '#66614c'];

const kville = { style: LAMELLA, fresh: 1, level: 1, roof: 'flat', cap: '#6f777b', deck: GREY, rail: '#e6e9e8', glazed: 1 };
const gran = { ...kville, rail: '#b5a274', glazed: 0 }, granSedum = { ...gran, roof: 'gabled', planted: 1, deck: SEDUM }, granBricks = { ...gran, brick: 1, cap: '#e3e4e0' };
const orange = { ...kville, brick: 1, cap: '#34383a', rail: '#b9532f', glazed: 0, set: [3, 1.9, '#4a4f52'] }; // orange balconies, seen from the air

export const LOOKS = {
  steelBands: { style: MODERN, walls: ['#a3a7ab'], seed: 45, foot: [3.7, '#4b5155'], roof: 'flat', cap: '#8f9498' }, // bright steel between dark bands of windows
  beigeBands: { style: MODERN, walls: ['#b3a68f'], seed: 62, foot: [3.7, '#5d564c'], roof: 'flat', cap: '#8d8a84' },
  // Offices of about 1990 by Lilla Bommens torg, beside the ones modelled in src/features/landmarks/lilla-bommen.js, in the colours of those.
  quayOffice: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#b8b4ac', '#cdc9c4'], foot: [4.2, '#9f978e'], roof: 'flat', cap: '#bfc4c5', deck: GREY },
  // Kvillebäcken, 2010 to 2018 (docs/reference/suburbs.md): every block by other architects. Roofs from the city's aerial photo of 2025,
  // heights as measured there (pipeline/set_heights.py). `level`: ramps instead of steps at the doors (ramps.js).
  // `set`: [height, metres in from the edge, wall] of the top floor; `deck`: colours of the roof; `planted`: with sedum; `rail`: the balconies.
  // Grangläntan (2015), after its architects' photos: blue-green plaster, lighter or darker house by house, under sedum on a pitched roof;
  // pale and grey-brown brick under flat ones; balconies of gold-coloured expanded metal.
  granGreen: { ...granSedum, walls: ['#536c65'] },
  granPale: { ...granSedum, walls: ['#93a8a2'] },
  granBrick: { ...granBricks, walls: ['#a89b8c'] },
  granStone: { ...granBricks, walls: ['#77726a'] },
  // HSB's two by the creek (2018; the eastern one, and the other three that stand alone there, are models: kvillebacken-creek.js), after their architects' photos: white plaster, a top floor in seamed sheet, a white roof.
  // That it is these two houses is a guess, see suburbs.md.
  hsbWhite: { ...kville, walls: ['#dcdcd8'], cap: '#c3c7c8', deck: ['#c9cccc'], foot: [3, '#8f918f', 1], set: [3, 0.05, '#aeb4b6'] },
  // Walls from here on are guesses, except where a line says otherwise: brick in several colours for the rented blocks of one builder, pale yellow brick, beige and white plaster.
  kvilleRust: { ...orange, walls: ['#8d5a45'] },
  kvilleUmber: { ...orange, walls: ['#6f5f55'] },
  kvilleSand: { ...kville, walls: ['#c3b698'], brick: 1 },
  kvilleBeige: { ...kville, walls: ['#d2c8b4'], cap: '#8b8f90', rail: '#c9ccca' },
  kvilleOlive: { ...kville, walls: ['#bfb4a2'], cap: '#5d656a', rail: '#a39a55' },                                  // both by the creek, in a photo of the quarter from the south
  kvilleRose: { ...kville, walls: ['#cbbfb4'], cap: '#5d656a', rail: '#4a4f51' },
  kvillePink: { ...kville, walls: ['#a59388'], brick: 1 },                                                           // beside Trädriket, in its photos
  kvilleSedum: { ...kville, walls: ['#d8d4c6'], cap: '#8b9194', deck: SEDUM, planted: 1 },
  kvilleClay: { ...kville, walls: ['#9c8070'], brick: 1, cap: '#8b9194', deck: SEDUM, planted: 1, rail: '#d8dad8' },
  kvilleWhite: { ...kville, walls: ['#dfe0dc'], set: [3, 1.9, '#5b646a'] },
  kvillePlain: { ...kville, walls: ['#dcdcd6'] },
  kvilleSheet: { ...kville, walls: ['#dfe0dc'], roof: 'gabled', pitch: 0.25, sheet: '#dfe3e4', cap: '#c3c7c8' },   // low ridge under white sheet
  kvilleRidge: { ...kville, walls: ['#cfc6b2'], roof: 'gabled', pitch: 0.2, sheet: '#646e74', cap: '#5b6469' },     // and under grey
  kvilleGrey: { ...kville, walls: ['#a3a9ab'], cap: '#d5d7d4' },
  kvilleSlate: { ...kville, walls: ['#6d757a'], cap: '#8b9194', rail: '#d8dad8' },
  kvilleSolar: { ...kville, walls: ['#d6d8d6'], deck: ['#2f4c66'] },                                                // a roof full of solar cells
  kvilleOld: { style: LAMELLA, walls: ['#d3bf92'], roof: 'hipped', pitch: 0.6, tiles: 1, plain: 1 },                 // the one that was there before
  kvilleTower: { ...kville, walls: ['#dadbd7', '#c9cdce'], cap: '#7a8286' },
  // The boat yard beside Hisingsbron, from the aerial photo of 2025: a hall under blue tarpaulin and the long shed beside it, grey sheet.
  tarpaulinHall: { style: INDUSTRY, hall: 1, walls: ['#2467a6'], roof: 'gabled', sheet: '#1f72b8' },
  boatShed: { style: INDUSTRY, hall: 1, walls: ['#8d9698'], roof: 'gabled', pitch: 0.2, sheet: '#828e94' },
  // Two blocks round open courts between Kvillebäcken and the motorway (pipeline/blocks/kvillebacken_courts.py), off the city's aerial photo of 2025: peach-coloured walls,
  // the lower one's roof with steep dark slopes round a flat top. The kind of wall and the balconies are guesses.
  motorwayCourt: { ...kville, walls: ['#cfae8c'], cap: '#59636a', felt: '#4a5258', noPlant: 1, solar: { at: [[-421.2, -1999.8, -399.8, -1989.2, 6], [-392.1, -1985.3, -366.7, -1970.7, 6], [-445.2, -1944.4, -414.4, -1921.8, 4], [-401.2, -1919.8, -371.8, -1941.8, 4], [-361.7, -1968.5, -352.4, -1955.5, 5]] } },
  motorwayWedge: { ...kville, walls: ['#d6c9b4'], skirt: [2.8, 3.2, '#474b50'], sheet: '#474b50', cap: '#474b50' },
  glasshouse: { style: MODERN, walls: ['#9aa5a8'], seed: 225, roof: 'flat', cap: '#b9bfc0', deck: SEDUM, planted: 1 }, // a long glass office along the railway, in an air photo of 2015
};

// Whole blocks: [west, south, east, north] in metres, the kinds of building, and the looks they take turns with.
const TURNS = ['kvilleWhite', 'kvilleGrey', 'kvilleSand', 'kvillePlain'];
const PLACES = [
  { area: [-1352, 1500, -1040, 1850], kinds: ['apartments'], look: TURNS },
];

// A point inside each house (metres east and north), its look, its height in metres.
const HOUSES = [
  [264, 818, 'steelBands', 20], // five floors
  [330, 740, 'beigeBands'],
  [12, 490, 'quayOffice'],
  [20, 512, 'quayOffice'],
  [3, 587, 'quayOffice'],
  [-8, 544, 'quayOffice'],
  [62, 1033, 'tarpaulinHall', 6.5],
  [28, 1037, 'boatShed', 5],
  [-391, 1984, 'motorwayCourt'], [-303, 2022, 'motorwayWedge'],
  [-1186, 1533, 'glasshouse'],
  [-1085, 1532, 'kvilleGrey'],
  // Between Borstbindaregatan and Långängen, from the west: brick with orange balconies, long grey roofs, Grangläntan, HSB's. South of them stands Klätterträdet, a model (cyklisten.js).
  [-1319, 1615, 'kvilleUmber'], [-1304, 1583, 'kvilleRust'], [-1330, 1575, 'kvilleUmber'],
  [-1261, 1592, 'kvillePlain'], [-1228, 1612, 'kvilleRidge'], [-1229, 1570, 'kvilleRidge'],
  [-1183, 1610, 'granGreen'], [-1146, 1596, 'granPale'], [-1190, 1581, 'granBrick'], [-1157, 1566, 'granStone'],
  [-1104, 1606, 'hsbWhite'],
  // Between Långängen and Solventilsgatan
  [-1314, 1687, 'kvilleRust'], [-1301, 1654, 'kvilleUmber'], [-1327, 1646, 'kvilleRust'],
  [-1258, 1663, 'kvilleSand'], [-1224, 1684, 'kvilleSheet'], [-1236, 1640, 'kvilleGrey'], [-1210, 1653, 'kvilleOld'],
  [-1185, 1639, 'kvilleClay'], [-1167, 1660, 'kvilleClay'],
  [-1132, 1670, 'kvilleSedum'], [-1102, 1677, 'kvilleSedum'], [-1087, 1634, 'kvilleRose'],
  // Between Solventilsgatan and Rundbäcksgatan; Trädriket is a model (tradriket.js)
  [-1310, 1757, 'kvilleSheet'], [-1323, 1717, 'kvilleSheet'], [-1298, 1724, 'kvilleSolar'],
  [-1255, 1734, 'kvilleGrey'], [-1220, 1754, 'kvilleSedum'], [-1208, 1710, 'kvilleBeige'], [-1179, 1739, 'kvilleClay'],
  [-1074, 1705, 'kvilleOlive'],
  // North of Rundbäcksgatan; Cyklisten and the tower with the houses beside it are models (cyklisten.js, kvillebacken-tower.js)
  [-1319, 1824, 'kvilleTower'], [-1296, 1807, 'kvilleSlate'],
  [-1249, 1804, 'kvilleBeige'], [-1221, 1781, 'kvilleRidge'], [-1212, 1824, 'kvilleSand'], [-1190, 1793, 'kvilleSlate'],
  [-1130, 1779, 'kvillePink'], [-1093, 1819, 'kvilleWhite'],
];

/** Sets look and height of the houses above, then the look of the blocks around them. Returns how many were found. */
export function settle(buildings, chance) {
  let found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) {
    if (b.look === 'kvilleSolar' || b.look === 'hsbWhite') b.rc = undefined; // roofs.json would make solar cells and white felt plain grey, see extrude.js
    if (b.look === 'motorwayCourt') b.rc = LOOKS.motorwayCourt.felt;
    if (b.mh || b.look) continue;
    const x = b.r[0][0] / 10, y = b.r[0][1] / 10;
    const place = PLACES.find(({ area: [x0, y0, x1, y1], kinds }) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && kinds.includes(b.c));
    if (!place) continue;
    b.look = place.look[Math.floor(chance(b) * place.look.length)];
    found++;
  }
  return found;
}
