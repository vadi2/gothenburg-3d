// Kärralund: the villas and terraces round Aroseniusgatan and Anders Zornsgatan, the slabs of 1944 to 1948 down to Birkagatan and Iskällareliden, the
// school, Broströmsgården, the farm of Stora Torp, and the new quarter of brick south of Bö. After the city museum's book and the city's aerial photo of
// 2025, where a strip of wall shows beside most roofs; see docs/reference/karralund.md, also for what is a guess.
import { INDUSTRY, LAMELLA, PLAIN, STONE, WOOD } from '../styles.js';
import FLOORS from './floors-karralund.js';
import { houseAt, settleHouses } from './settle.js';
import { NEW_ROOFS } from './karralund-roofs.js';
import { topsAt } from './karralund-stacks.js';

const LIGHT = ['#e3e2dc', '#dfdcd1', '#e2d8c0', '#d2d5d3', '#e3e2dc', '#e8e6de'];
const render = (walls, more) => ({ style: LAMELLA, walls, tiles: 1, plain: 1, roof: 'gabled', pitch: 0.45, ...more });
/** Three floors with balconies, whose fronts are of corrugated sheet. */
const slab = (wall, more) => render([wall], { plain: undefined, balcony: { cols: ['#d2d0c8', '#b9bdb6'], every: 7, min: 20 }, ...more });
/** The same in brick, with doors framed in stone. */
const brick = (wall, more) => slab(wall, { brick: 1, stairwell: { stone: '#a39e93' }, ...more });
/** One of the tennis halls, `at` and `rows` as in districts/solar.js. */
const tennis = (at, rows) => hall('#6f7a83', { roof: 'gabled', pitch: 0.14, sheet: '#4f5962', ridge: [0.96, 0.28], cells: [{ at, rows, cols: 4, fill: [0.6, 0.97] }] });
/** Iskällareliden: under a tent roof, with crossed bars over the glass of the doors; `oriel`: its bay window. */
const tent = (oriel, more) => brick('#b9a880', { stairwell: { sides: 8, stone: '#a39e93', cross: 1, oriel }, roof: 'hipped', ...more });
const fresh = (wall, cap, more) => ({ style: LAMELLA, walls: [].concat(wall), roof: 'flat', cap, fresh: 1, ...more });

const LOW = { style: PLAIN, roof: 'flat', board: 0.18, rim: 0.06 }; // a shed under a flat lid with a thin edge
const greyRidge = (more) => fresh(['#ddd8cc', '#e2dfd6'], undefined, { roof: 'gabled', pitch: 0.18, sheet: '#444c53', ...more });
const blueRidge = (more) => fresh(['#e0dcd1'], undefined, { roof: 'gabled', pitch: 0.25, sheet: '#8199aa', ...more });
/** Terraces cut into a ridged roof, as low white boxes that end `h` metres up. */
const cuts = (h, rings) => rings.map((ring) => ({ ring, h, wall: '#e8e7e2', cap: '#e8e7e2' }));

/** A square bay set on its corner, `r` metres from the middle to each, `h` high under a white tent. */
const tentBay = (x, z, r, h, ground) => ({ ring: [x, -z + r, x - r, -z, x, -z - r, x + r, -z], h, ground, wall: '#ece7da', cap: '#e4e6e4', tent: { rise: r * 0.9, sheet: '#dfe3e3' }, ...(ground ? {} : { blind: 1 }) });
const TORP = '#e0dac9', torp = (more) => ({ style: STONE, hall: 2, walls: [TORP], tiles: 1, sheet: '#4a545b', cap: '#66736f', shut: 1, ...more }), hall = (wall, more) => ({ style: INDUSTRY, walls: [wall], ...more });

const RIDING_FALLS = { West: [3500, -458], East: [3700, -453], North: [3609, -300], South: [3615, -600] };
const threeRoofs = (more) => render(['#ded5c0'], { roof: 'hipped', felt: '#cd7a4c', stack: 0, ...more });
const field = (rows, cols, ...at) => ({ at, rows, cols, fill: [0.96, 0.96] }); // of solar cells, by its corners
const club = (more) => fresh('#c9c7bf', undefined, { roof: 'gabled', pitch: 0.4, sheet: '#48535a', lights: 0, ...more });
const FELT = '#66737b', PLANTED = '#86733f';
// The new quarter, on photos in sale adverts of 2025: terraces of cream brick whose roofs slope one way, and nine blocks of flats.
const EAST = [4000, -830], WEST = [1700, -830], ALONG = [0.46, -0.89];
const terrace = (more) => fresh('#dccfb8', undefined, { brick: 1, plain: 1, roof: 'skillion', ridge: ALONG, sheet: '#e6e7e3', eaves: 0.25, lights: 0, ...more });
const terraceDeck = (deck) => fresh('#dccfb8', '#e4dfd2', { brick: 1, plain: 1, felt: deck });
/** A storey over half of a home, with windows on to the terrace beside it. */
const terraceBox = (pitch) => terrace({ falls: EAST, pitch, overlook: 1 });
const BALCONY = { cols: ['#a3a9a8', '#8f9696'], every: 3 };
/** Light grey brick with a darker course at every floor, slate-coloured windows, balconies with bars; `felt`: colour of the flat roof, PLANTED for a green one. */
const greyBrick = (felt, more) => fresh('#a8a9a5', '#737b7f', { brick: 1, overlook: 1, seed: 120, bands: { col: '#7f7f7c', from: -0.05, to: 0.03 }, felt, balcony: BALCONY, ...more });
/** The two of the housing association Synvillan, 2017: dark brick, pale frames, glass round the balconies, a thin edge of grey sheet that hangs far out. */
const darkBrick = (more) => fresh('#5c5a58', '#7b868c', { brick: 1, overlook: 1, seed: 30, glazed: 1, balcony: BALCONY, ...more });
const NEW_BLOCKS = Object.fromEntries(Object.entries(NEW_ROOFS).map(([name, works]) => [name,
  name.startsWith('kaDark') ? darkBrick({ roof: 'gabled', pitch: 0.05, ridge: ALONG, eaves: 0.6, sheet: '#515e66', soffit: '#8d979c', lights: 0, works })
    : greyBrick(name.startsWith('kaGreen') ? PLANTED : FELT, { works })]));
/** Eaves in decimetres over the ground, base map: the lower side of the roofs that slope one way. */
const LOW_EAVES = 59;

export const LOOKS = {
  // The new quarter south of Bö, after 2010. The roofs of the terraces fall west or east (measured), less steeply in the four eastern rows (`Low`).
  kaTerraceW: terrace({ falls: WEST, pitch: 0.355 }),
  kaTerraceE: terrace({ falls: EAST, pitch: 0.355 }),
  kaTerraceWLow: terrace({ falls: WEST, pitch: 0.225 }),
  kaTerraceELow: terrace({ falls: EAST, pitch: 0.225 }),
  kaTerraceSolar: terrace({ falls: WEST, pitch: 0.355, cells: [{ at: [[2820.3, 820.8], [2823.0, 825.1], [2830.7, 821.4], [2828.3, 816.8]], rows: 5, cols: 3, fill: [0.96, 0.96] }] }),
  kaTerraceBox: terraceBox(0.49),
  kaTerraceBoxLow: terraceBox(0.15),
  kaTerraceDeck: terraceDeck('#8b8d8c'),
  kaTerraceSand: terraceDeck('#c9ae85'), // laid with boards
  ...NEW_BLOCKS,
  kaGreyDeck: greyBrick('#c9c8c2', { balcony: undefined }),
  kaGreenDeck: greyBrick('#b5b1aa', { balcony: undefined }),
  kaDarkDeck: darkBrick({ felt: '#c4c2bb', balcony: undefined }),
  kaShed: { style: PLAIN, walls: ['#dedbd0', '#a8a49a', '#c9c6bc'] },
  // The sheds between the gardens of the new terraces, upright grey boards on a photo, under pale or grey roofs; kaShedGrey also for two flat grey buildings elsewhere.
  kaShedWhite: { ...LOW, walls: ['#959793'], cap: '#e8e7e2', felt: '#dcdedb' },
  kaShedGrey: { ...LOW, walls: ['#959793'], cap: '#8c9296', felt: '#55616a' },
  // Four houses in two lines: a low ridge under grey sheet, and south of them two in blue-grey. White terraces are cut into four of these roofs.
  kaGreyRidge: greyRidge(),
  kaGreyRidgeNorth: greyRidge({ tower: cuts(15, [
    [3029.5, -721.8, 3025.9, -724.8, 3028.9, -728.3, 3032.4, -725.4],
    [3020.1, -729.6, 3016.5, -732.6, 3019.5, -736.1, 3023.0, -733.2],
    [3016.0, -733.0, 3012.5, -735.9, 3015.4, -739.5, 3018.9, -736.5],
  ]) }),
  kaGreyRidgeSouth: greyRidge({ tower: cuts(16.2, [
    [3053.6, -747.5, 3049.6, -749.7, 3051.8, -753.7, 3055.8, -751.5],
    [3043.8, -752.8, 3039.7, -755.0, 3041.9, -759.0, 3046.0, -756.9],
    [3039.0, -755.4, 3035.0, -757.6, 3037.2, -761.6, 3041.2, -759.4],
  ]) }),
  kaBlueRidgeWest: blueRidge({ tower: cuts(16.2, [
    [3052.6, -787.9, 3055.9, -786.6, 3054.4, -782.9, 3051.1, -784.2],
    [3070.8, -780.1, 3074.1, -778.8, 3072.6, -775.1, 3069.3, -776.4],
  ]) }),
  kaBlueRidgeEast: blueRidge({ tower: cuts(15.3, [
    [3093.0, -770.5, 3096.3, -769.2, 3094.8, -765.5, 3091.5, -766.8],
    [3112.3, -762.3, 3115.6, -761.0, 3114.1, -757.3, 3110.8, -758.6],
    [3131.6, -754.2, 3134.9, -752.9, 3133.4, -749.2, 3130.1, -750.5],
  ]) }),
  kaVilla: render(LIGHT),
  // Terraces of 1945 to 1948: two floors, plain light render.
  kaRow: render(['#e2dfd5'], { ridge: [0, 1] }),
  kaRowStreet: render(['#e2dccb'], { ridge: [1, 0] }),
  // Anders Zornsgatan and Carl Larssonsgatan, 1944 and 1945: yellow or red brick. Which is which does not show from above.
  kaYellowSlab: brick('#b8a57c'),
  kaRedSlab: brick('#8f5a47'),
  kaRedAngle: brick('#8f5a47', { roof: undefined }), // two wings: not a gabled roof but slopes all round
  kaStreetSlab: slab('#ddd6c4'), // Skillnadsgatan; three have dormers, white or red, on the slopes where the photo shows them
  kaStreetWhite: slab('#ddd6c4', { boxes: { col: '#ddd2c4', sill: 0.6, at: [0.11, 0.445, 0.593, 0.89], wide: 2, to: [0, -1] } }),
  kaStreetRed: slab('#ddd6c4', { boxes: { col: '#a34a3a', sill: 0.6, at: [0.165, 0.36, 0.62, 0.825], wide: 2 } }),
  kaStreetRedWest: slab('#ddd6c4', { boxes: { col: '#a34a3a', sill: 0.6, at: [0.21, 0.32, 0.44, 0.55, 0.665, 0.79], wide: 1, to: [-1, 0] } }),
  // Iskällareliden, 1946 to 1948: yellow brick under tent roofs.
  kaTent: tent(),
  // The three in the north-west: bays under small roofs of their own, one in the north and one with a slanting front on either long side, next to the balconies (measured).
  kaTentBays: tent([
    { to: [0, 1], at: 0.5, w: 3.6, deep: 0.9, cut: [0.8, 0.9], roof: '#b9603f' },
    { to: [1, 0], at: 0.146, w: 3.3, front: [[-1.3, 1.05]], roof: '#b9603f' },
    { to: [-1, 0], at: 0.859, w: 3.3, front: [[1.3, 1.05]], roof: '#b9603f' },
  ], { balcony: { cols: ['#d2d0c8', '#b9bdb6'], every: 1, from: 0, to: [-1, 0], at: [0.09, 0.36, 0.565, 0.94] } }), // as on the photo; left out: one more on the east side, south of the bay
  kaTentWest: tent({ to: [-1, 0], at: 0.27, w: 2.1, deep: 1.5, cut: [0.5, 0.4], garages: [0.12, 0.34, 0.62] }), // the bays of these two: size and place from the base map; the garages: a guess after a photo
  kaTentSouth: tent({ to: [0, -1], at: 0.5, w: 3.6, deep: 1.2 }),
  kaTentShops: render(['#b9a880'], { brick: 1, roof: 'hipped', pitch: 0.3 }),
  // Birkagatan, Göketorpsgatan, Lillatorpsgatan: light render today.
  kaYellowRender: slab('#d9c07e'),
  kaCreamRender: slab('#ddcfa4'),
  kaCreamAngle: slab('#ddcfa4', { roof: undefined }),
  kaWhiteRender: slab('#e4e2da'),
  kaRoseRender: slab('#e3d5ca'),
  kaPaleCream: slab('#e0d8c2'),
  kaPaleCells: slab('#e0d8c2', { cells: [field(3, 4, [3296.1, 291], [3301.6, 291.5], [3301.9, 287.5], [3296.4, 287])] }),
  kaPaleTwoCells: slab('#e0d8c2', { cells: [field(3, 4, [3276.3, 325], [3279.9, 325.4], [3280.2, 321.8], [3276.7, 321.5]), field(3, 4, [3325.7, 330.1], [3329.3, 330.5], [3329.6, 326.8], [3326, 326.5])] }),
  kaPaleCreamBrown: slab('#e0d8c2', { felt: '#9a7355' }),
  // Kärralundsskolan, 1949: red brick, a roof that hangs far out; its hall has a roof of green copper.
  kaSchool: render(['#8a5443'], { brick: 1, eaves: 1, tight: 1 }),
  kaSchoolWing: render(['#8a5443'], { brick: 1, eaves: 1, tight: 1, hall: 3 }), // the long one
  kaSchoolHall: { style: LAMELLA, walls: ['#8a5443'], brick: 1, plain: 1, shut: 1, blind: 1, gable: '#8a5443', across: { brick: 1 }, sheet: '#7cc0a2', skirt: [1.6, 0.7, '#7cc0a2'] },
  kaSchoolDoor: { style: LAMELLA, walls: ['#8a5443'], brick: 1, plain: 1, roof: 'flat', cap: '#7cc0a2' },
  // The farm of Stora Torp.
  kaFarm: { style: WOOD, walls: ['#7a3529', '#82392c'], tiles: 1, roof: 'gabled', pitch: 0.7 },
  kaGardener: { style: WOOD, walls: ['#e6e3d8'], tiles: 1, roof: 'gabled', pitch: 0.6 }, // the gardener's house in white boards
  kaStore: render(['#7f7a70'], { brick: 1, hall: 1 }), // the oldest: a storehouse of rough grey stone, here laid in courses
  // Lilla Torp, round its yard; the riding hall beside it, red under pale sheet.
  kaTorp: render(['#ddd3bd']),
  kaRiding: { style: WOOD, walls: ['#7a3529'], roof: 'gabled', pitch: 0.2, sheet: '#d3d5d4' },
  // Stora Torp, 1873: a house of stone in smooth pale plaster under slate, each part with a roof of its own: the middle with its round tower, a pavilion under a
  // cut-off roof, one like a tent, the front in the south, a square tower; a white house of 1987 beside it.
  kaTorpCastle: torp({ roof: 'hipped', pitch: 1, dormers: 1, shut: undefined, towers: [[3099.8, -899.7, 3.3, 'cone', 4.8, 0, '#4f5c65']] }),
  kaTorpPavilion: torp({ skirt: [2.9, 4, '#434f55'], dormers: 0 }),
  kaTorpTent: torp({ roof: 'pyramidal', pitch: 1.35, steep: 1, dormers: 1 }),
  kaTorpFront: torp({ skirt: [2.2, 3.8, '#434f55'], dormers: 1 }),
  kaTorpDeck: torp({ roof: 'flat', deck: ['#a9aca4'], sheet: undefined }),
  kaTorpTower: torp({ hall: 3, roof: 'pyramidal', pitch: 2.4, steep: 1 }),
  kaTorpLow: { style: STONE, hall: 1, walls: [TORP], roof: 'flat', cap: '#e9e4d6' },
  kaTorpBay: { style: STONE, hall: 1, walls: [TORP], roof: 'flat', cap: '#e9e4d6', shut: 1 }, // half round, on the pavilion's eastern wall
  kaTorpNew: fresh('#e3e1d8', '#f0eee6', { felt: '#74797c' }),
  kaTorpSpine: fresh('#e3e1d8', '#f0eee6', { felt: '#e4e1d6', blind: 1, gable: '#e3e1d8', shut: 1, noPlant: 1 }), // the white wall between the roofs of 1987
  kaTorpTurret: fresh('#e3e1d8', '#f0eee6', { felt: '#8a8781', blind: 1, gable: '#e3e1d8', shut: 1, noPlant: 1 }),
  kaTorpCourt: fresh('#e3e1d8', '#f0eee6', { felt: '#74797c', blind: 1, gable: '#e3e1d8', shut: 1, noPlant: 1 }), // a low roof between a turret and the wing
  // The tennis halls: sheet all over, the large one with two ridges.
  // The two halls under one gable each, dark, with solar cells on both southern slopes; those and the darker roofs around: seen.
  kaTennisHall: tennis([[3507.3, 776.4], [3553.9, 762.2], [3551, 749.9], [3503, 764.4]], 9),
  kaTennisHallSouth: tennis([[3517.4, 805.6], [3562.5, 792.2], [3560.4, 786.2], [3515.5, 799.6]], 5),
  kaTennisWest: hall('#7b868d', { roof: 'gabled', pitch: 0.06, sheet: '#4e5a62' }),
  kaTennisWhite: hall('#dfe3e1', { roof: 'flat', cap: '#e4e8e6', deck: ['#d5dedb'] }),
  kaTennisLow: hall('#8d979c', { roof: 'flat', cap: '#7d878c', deck: ['#566066'] }),
  kaTennisCells: hall('#8d979c', { roof: 'flat', cap: '#7d878c', deck: ['#5d666d'], solar: { at: [[3484.3, 748.3, 3479.9, 732.7, 7.6]] } }),
  kaTennisLink: hall('#c9cdcb', { roof: 'flat', cap: '#6b747a', deck: ['#5d666d'] }),
  kaPassage: { style: PLAIN, roof: 'flat', walls: ['#c9cdcb'], deck: ['#5d666d'] }, // the covered passage by Lilla Torp's gardener's house; its walls are a guess
  // The houses in the park at Töpelsgatan, under orange tiles.
  kaPark: render(['#e2dccb'], { dormers: 1 }),
  // Lilla Torp's gardener's house, after 1800: boards with white trim over a white cellar, on the book's photo; dark there, red is a guess.
  kaTorpGardener: { style: WOOD, walls: ['#7f3a2c'], tiles: 1, roof: 'gabled', pitch: 0.75, foot: [0.9, '#e4e1d8'], felt: '#b9693f' },
  kaFlatPale: { style: LAMELLA, walls: ['#e2dccb'], roof: 'flat', cap: '#6d6f70', felt: '#37393d', plain: 1 }, // Skillnadsgatan, between two gables
  kaGreySheet: render(['#d9d5c9'], { tiles: undefined, sheet: '#3f484d', pitch: 0.2 }), // the long low house by Lilla Torp; its walls are a guess
  // The football club's house of 2012, in three pieces (pipeline/blocks/karralund.py): grey sheet with seven fields of solar cells, a gable in the west; its walls and the slope of the roof are a guess.
  kaClubNorth: club({ hipAt: [3700, -1085], cells: [field(3, 14, [3648, 1065.4], [3662.8, 1071.8], [3664, 1069.1], [3649.2, 1062.7]), field(3, 5, [3672.3, 1076.4], [3677.3, 1078.6], [3678.7, 1075.5], [3673.6, 1073.3])] }),
  kaClubBend: club({ turn: [[3668.3, -1071.4], [3651, -1082.4], [3654.8, -1094.2], 5.5], cells: [field(3, 7, [3655.3, 1083.8], [3662.4, 1079.3], [3661.1, 1077.2], [3654, 1081.7]),
    field(4, 6, [3647.3, 1085.5], [3649, 1092.2], [3652.5, 1092.2], [3651.4, 1086.5]), field(4, 5, [3657, 1091.5], [3656.3, 1088.5], [3652.9, 1087], [3654.3, 1092])] }),
  kaClubSouth: club({ cells: [field(4, 6, [3649.2, 1093.5], [3650.2, 1099], [3653.7, 1099], [3652.7, 1092.9]), field(4, 6, [3658.2, 1099], [3657.1, 1092.5], [3654.8, 1092.9], [3654.9, 1099]),
    field(4, 7, [3650.6, 1101], [3650.6, 1109], [3654, 1109], [3653.8, 1101]), field(4, 7, [3658.6, 1109], [3658.4, 1101], [3655, 1101], [3655.1, 1109])] }),
  // The holiday village by the pond: cottages all alike under pale red tiles, two homes in each. Red boards are a guess.
  kaCabin: { style: WOOD, walls: ['#8a4434'], tiles: 1, roof: 'gabled', pitch: 0.4, ridge: [0, 1], felt: '#c08a74' },
  // The camp site: service houses with one ridge from end to end under orange tiles, the play barn with solar cells to the south. Their walls: a guess.
  kaCamp: { style: WOOD, walls: ['#ece7da'], tiles: 1, roof: 'gabled', pitch: 0.4, ridge: [0.97, 0.24], felt: '#c98663' },
  // The large riding hall and the low roofs that lean on it, the eastern one under pale sheet (pipeline/blocks/karralund.py); its walls are a guess.
  kaRidingHall: hall('#bdbab0', { roof: 'gabled', pitch: 0.155, span: 30, ridge: [0.09, -1], sheet: '#5d6b72', blind: 1, gable: '#bdbab0' }),
  ...Object.fromEntries(Object.entries({ West: '#66767f', East: '#cfdad6', North: '#66767f', South: '#7c8b92' }).map(([side, sheet]) => ['kaRidingHall' + side, hall('#bdbab0', { roof: 'skillion', pitch: 0.6, steep: 1, falls: RIDING_FALLS[side], sheet })])),
  kaPlayBarn: render(['#ece7da'], { roof: 'pyramidal', pitch: 0.45, felt: '#c4735a', cells: [
    { at: [[3735.3, 453.3], [3738.3, 448.7], [3736.3, 445], [3733, 447.3]], rows: 3, cols: 5, fill: [0.92, 0.92] },
    { at: [[3741.7, 452.7], [3748.3, 445.7], [3746.6, 443.4], [3740.5, 451]], rows: 2, cols: 8, fill: [0.92, 0.92] },
    { at: [[3741.3, 448.7], [3744.3, 446], [3743, 444.3], [3740.5, 447.3]], rows: 1, cols: 4, fill: [0.92, 0.92] },
  ] }),
  // A house of two storeys with sheet in blue-grey to the north and white to the south, fields of glass or solar cells and two glass ridges across it. Walls: a guess.
  kaSolar: render(['#d9dad6'], { tiles: undefined, fresh: 1, ridge: [1, 0], pitch: 0.25, sheet: '#9aa6ad', cells: [
    { at: [[3378.5, 694], [3368, 694], [3368, 699], [3378.5, 699]], rows: 3, cols: 7, fill: [0.92, 0.94] },
    { at: [[3414.5, 695], [3404, 695], [3404, 699.5], [3414.5, 699.5]], rows: 3, cols: 9, fill: [0.92, 0.94] },
    { at: [[3384, 692.5], [3380.5, 692.5], [3380.5, 700.5], [3384, 700.5]], rows: 6, cols: 3, fill: [0.96, 0.96] },
    { at: [[3402, 692.5], [3398.5, 692.5], [3398.5, 700.5], [3402, 700.5]], rows: 6, cols: 3, fill: [0.96, 0.96] },
  ] }),
  // The hostel at the camp site: white tents on square bays along both sides and three on the ridge. Place and size of the bays: base map; the height of the tents: from their shadows.
  kaHostelEnd: render(['#ece7da'], { roof: 'hipped', pitch: 0.4, felt: '#c98663' }),
  kaHostel: render(['#ece7da'], { roof: 'hipped', pitch: 0.4, felt: '#c98663', tower: [
    ...[[3719.4, 307.9], [3727.5, 308.1], [3735.7, 308.5], [3718.6, 320.2], [3735, 320.9]].map(([x, z]) => tentBay(x, z, 3.4, 3.4, 1)),
    ...[[3719, 314], [3727, 314.2], [3735.2, 314.5]].map(([x, z]) => tentBay(x, z, 2.2, 5.6)),
  ] }),
  kaWalker: { style: PLAIN, walls: ['#6b5a47'], well: '#6b5a47', roof: 'flat', cap: '#8a9297', felt: '#7f888e', plain: 1 }, // where the horses of the riding school walk in a ring, open in the middle; its walls are a guess
  // Three hipped roofs in a row that run into each other, solar cells on their southern slopes, and a round pavilion under paler red. Walls: a guess.
  kaThreeRoofsA: threeRoofs({ cells: [
    field(4, 4, [3507.3, 554.5], [3509.9, 551.1], [3504.6, 546.9], [3502.1, 550.3]),
    field(2, 3, [3509.9, 551.1], [3511.9, 548.3], [3509.6, 546.5], [3507.6, 549.3]),
  ] }),
  kaThreeRoofsB: threeRoofs({ cells: [
    field(3, 6, [3502.8, 561.7], [3507.9, 565.9], [3511.5, 563], [3505.6, 558.5]),
    field(2, 3, [3499.3, 559.1], [3501.9, 561], [3504.3, 559.1], [3502.1, 557.8]),
  ] }),
  kaThreeRoofsC: threeRoofs({ cells: [
    field(4, 10, [3507.6, 572.7], [3520, 582.6], [3520.9, 577.7], [3512.2, 571.1]),
    field(3, 5, [3523.3, 582.7], [3527.5, 577.3], [3522.2, 577.5], [3522.4, 579.9]),
  ] }),
  kaRound: threeRoofs({ roof: 'pyramidal', pitch: 0.4, felt: '#cc6e66', clay: [0.8, 0.6] }),
  kaRoundLink: threeRoofs({ roof: 'gabled', pitch: 0.35, felt: '#cc6e66', clay: [0.8, 0.6] }),
  kaCorner: render(['#b8a57c'], { brick: 1 }), // between two slabs of yellow brick
  kaFlat: { style: LAMELLA, walls: ['#b09a78'], brick: 1, roof: 'flat', cap: '#6d6f70', plain: 1 }, // the gym of the school, and the nursing home at Töpelsgatan
  // Broströmsgården, 1972: one floor round a yard, white brick that was rendered after 2000, a low saddle roof of black felt.
  // Green boards above the windows: the wall is green, its lower part rendered. The windows in bands with red frames; how long each band is: a guess.
  kaAtrium: render(['#5b7359'], { sober: 1, fresh: 1, pitch: 0.15, sheet: '#4a5055', foot: [2.45, '#e0dbce'], seed: 48, dress: { ribbon: { wall: '#e0dbce', frame: '#96382f', from: 0.95, to: 2.35, every: 3 } } }),
};

// Middle of each house on the map (x east, z south, metres), by look.
const HOUSES = {
  kaThreeRoofsA: [
    [3504.9, 546],
  ],
  kaThreeRoofsB: [
    [3508.8, 559.4],
  ],
  kaThreeRoofsC: [
    [3517.4, 573.2],
  ],
  kaRound: [
    [3531.1, 566.6],
  ],
  kaRoundLink: [
    [3528.9, 572.2],
  ],
  kaTerraceE: [
    [2804, 834], [2807, 840], [2851, 807], [2854, 813],
  ],
  kaTerraceW: [
    [2810, 846], [2813, 852], [2816, 859], [2819, 865], [2857, 819], [2860, 825], [2863, 831], [2866, 837], [2778, 849], [2781, 854], [2829, 827],
  ],
  kaTerraceELow: [
    [2875, 794], [2915, 811], [2923, 772], [2935, 796],
  ],
  kaTerraceWLow: [
    [2878, 800], [2884, 812], [2891, 824], [2900, 781], [2906, 793], [2912, 805], [2926, 778], [2932, 790], [2938, 802], [2947, 758], [2953, 771], [2960, 783],
  ],
  kaGreyAN: [
    [2927, 845],
  ],
  kaGreyAS: [
    [2945, 863],
  ],
  kaGreyBN: [
    [2888, 864],
  ],
  kaGreyBS: [
    [2909, 884],
  ],
  kaGreyCN: [
    [2934, 920],
  ],
  kaGreyCS: [
    [2951, 936],
  ],
  kaGreyDeck: [
    [2960, 951], [2992, 930],
  ],
  kaGreyDN: [
    [2967, 897],
  ],
  kaGreyDS: [
    [2984, 914],
  ],
  kaDarkEN: [
    [2967, 820],
  ],
  kaDarkDeck: [
    [2970, 837], [2988, 856], [3006, 894], [3023, 913],
  ],
  kaDarkES: [
    [2982, 841],
  ],
  kaDarkFN: [
    [3004, 878],
  ],
  kaDarkFS: [
    [3018, 898],
  ],
  kaGreenGN: [
    [2850, 882],
  ],
  kaGreenGS: [
    [2870, 903],
  ],
  kaGreenHN: [
    [2815, 904],
  ],
  kaGreenHS: [
    [2834, 928],
  ],
  kaGreenIN: [
    [2895, 934],
  ],
  kaGreenIS: [
    [2915, 953],
  ],
  kaGreenDeck: [
    [2927, 972],
  ],
  kaTerraceBox: [
    [2787, 859], [2790, 865], [2793, 871], [2796, 877], [2834, 832], [2837, 838], [2841, 843], [2844, 849],
  ],
  kaTerraceDeck: [
    [2782, 862], [2785, 868], [2788, 874], [2791, 880], [2878, 808], [2884, 820], [2900, 789], [2906, 801], [2926, 785], [2947, 766], [2954, 778], [2960, 790],
  ],
  kaTerraceSolar: [
    [2826, 821],
  ],
  kaTerraceSand: [
    [2829, 834], [2833, 840], [2836, 846], [2839, 852],
  ],
  kaTerraceBoxLow: [
    [2883, 805], [2889, 817], [2904, 786], [2911, 798], [2931, 783], [2952, 763], [2959, 776], [2965, 788],
  ],
  kaShed: [
    [2915, 289], [2920, 330], [2936, 292], [3031, 373], [3303, 88], [3720, 290],
  ],
  kaShedWhite: [
    [2866, 797], [2869, 802], [2872, 808], [2913, 774], [2916, 779], [2889, 784], [2919, 785], [2922, 791], [2895, 796], [2887, 800], [2902, 808], [2875, 814], [2908, 819], [2878, 820],
    [2882, 826], [2937, 761], [2943, 772], [2934, 777], [2949, 784], [2941, 789], [2955, 796], [2926, 797], [2929, 803],
    [2881, 789], [2885, 832], [2899, 824], [2905, 776], [2908, 781], [2911, 787], [2914, 793], [2921, 805], [2924, 811], [2928, 766], [2932, 809], [2947, 800], [2953, 752], [2956, 758],
    [2959, 764], [2962, 770], [2965, 776], [2968, 782], [2971, 788], [2893, 812], [2918, 799],
  ],
  kaShedGrey: [
    [2794, 838], [2797, 844], [2818, 846], [2803, 854], [2824, 858], [2794, 859], [2809, 866], [2800, 871], [2842, 810], [2832, 815], [2845, 816], [2865, 819], [2835, 821], [2850, 827],
    [2871, 830], [2841, 832], [2856, 838], [2826, 840], [2848, 843], [2832, 851], [3319, 369], [3375, 832],
    [2808, 830], [2812, 835], [2818, 822], [2820, 829], [2856, 802], [2860, 808], [2785, 843], [2788, 849], [2778, 867], [2785, 879],
  ],
  kaGreyRidge: [
    [3080, 730],
    [3052, 702],
  ],
  kaGreyRidgeNorth: [
    [3014, 732],
  ],
  kaGreyRidgeSouth: [
    [3037, 754],
  ],
  kaBlueRidgeWest: [
    [3062, 784],
  ],
  kaBlueRidgeEast: [
    [3111, 764],
  ],
  kaVilla: [
    [2869, 248], [2896, 255], [2848, 268], [2883, 276], [2848, 292], [2878, 298], [2847, 316], [2873, 322], [2899, 326], [2855, 343], [2876, 348], [2900, 352], [2924, 260], [2950, 265],
    [2975, 265], [3003, 272], [2907, 281], [2937, 285], [2962, 290], [2990, 295], [3016, 302], [2903, 303], [2933, 309], [2957, 313], [2986, 318], [3011, 323], [2928, 330], [2953, 336],
    [2981, 342], [3008, 346], [2971, 366], [2989, 369], [3034, 273], [2893, 350], [2849, 346], [3253, 477],
  ],
  kaRow: [
    [2869, 373], [2870, 380], [2871, 388], [2871, 395], [2907, 381], [2908, 388], [2945, 388], [2982, 395], [2946, 395], [2908, 395], [2946, 402], [2983, 402], [2909, 402], [2947, 409],
    [2984, 409], [2984, 417], [3069, 294], [3069, 300], [3069, 306], [3069, 312], [3069, 318], [3070, 324], [3052, 339], [3052, 346], [3053, 354], [3053, 361], [3054, 368], [3037, 385],
    [3038, 392], [3039, 399], [3040, 406], [3042, 413],
  ],
  kaRowStreet: [
    [2822, 413], [2815, 413], [2809, 413], [2802, 413], [2796, 413], [2789, 414], [2823, 442], [2816, 443], [2809, 443], [2803, 443], [2796, 443], [2789, 444], [2824, 473], [2817, 473],
    [2810, 473], [2803, 473], [2796, 474], [2789, 474], [2918, 360], [2924, 361], [2930, 362], [2935, 363], [2941, 364], [2947, 365],
  ],
  kaYellowSlab: [
    [2911, 429], [2952, 437], [3002, 505], [2999, 545], [2906, 582], [3022, 463], [3057, 503], [3083, 540], [3028, 579],
  ],
  kaRedSlab: [
    [2919, 538], [3074, 428], [3092, 460], [3127, 485],
  ],
  kaRedAngle: [
    [2928, 486],
  ],
  kaStreetSlab: [
    [2847, 540],
  ],
  kaStreetWhite: [
    [2870, 423],
  ],
  kaStreetRed: [
    [2898, 620],
  ],
  kaStreetRedWest: [
    [2850, 457],
  ],
  kaTentBays: [
    [3221, 700], [3242, 742], [3264, 784],
  ],
  kaTent: [
    [3269, 682], [3286, 835], [3337, 839], [3301, 869], [3358, 887], [3316, 903], [3337, 948], [3399, 979],
  ],
  kaTentWest: [
    [3401, 911],
  ],
  kaTentSouth: [
    [3428, 944],
  ],
  kaTentShops: [
    [3301, 715],
  ],
  kaYellowRender: [
    [3287, -55],
  ],
  kaCreamRender: [
    [3253, 36], [3328, -1], [3298, 60], [3307, 117],
  ],
  kaCreamAngle: [
    [3246, -3],
  ],
  kaWhiteRender: [
    [3322, -115], [3269, -110], [3323, -57], [3291, 2], [3335, 56], [3344, 113],
  ],
  kaRoseRender: [
    [3254, 73], [3259, 112], [3261, 148],
  ],
  kaPaleCream: [
    [3375, 213], [3336, 216], [3345, 267], [3379, 271], [3369, 322], [3299, 358], [3361, 366], [3377, 581], [3312, 638], [3489, 214], [3491, 266], [3486, 325],
    [3478, 384], [3476, 443], [3447, 532], [3412, 557], [3484, 616], [3444, 626], [3530, 228], [3523, 289],
  ],
  kaPaleCells: [
    [3295, 286],
  ],
  kaPaleTwoCells: [
    [3303, 323],
  ],
  kaPaleCreamBrown: [
    [3405, 634],
  ],
  kaSchool: [
    [3233, 436], [3295, 409],
  ],
  kaSchoolWing: [
    [3256, 417],
  ],
  kaSchoolHall: [
    [3314, 403],
  ],
  kaSchoolDoor: [
    [3316, 415],
  ],
  kaFarm: [
    [3206, 987], [3253, 1018], [3286, 1011], [3288, 1031],
  ],
  kaGardener: [
    [3195, 918],
  ],
  kaStore: [
    [3225, 1044],
  ],
  kaTorp: [
    [3576, 835], [3528, 846],
  ],
  kaRiding: [
    [3482, 871],
  ],
  kaTorpCastle: [
    [3108, 902],
  ],
  kaTorpPavilion: [
    [3120, 899],
  ],
  kaTorpTent: [
    [3104, 910],
  ],
  kaTorpFront: [
    [3113, 911],
  ],
  kaTorpDeck: [
    [3122, 909],
  ],
  kaTorpLow: [
    [3111, 896], [3114, 916],
  ],
  kaTorpTower: [
    [3125, 911],
  ],
  kaTorpBay: [
    [3125, 898],
  ],
  kaTorpNew: [
    [3130, 903], [3134, 889], [3139, 903], [3139, 918], [3132, 926],
  ],
  kaTorpSpine: [
    [3129, 889], [3135, 916],
  ],
  kaTorpTurret: [
    [3130, 919], [3127, 885],
  ],
  kaTorpCourt: [
    [3134, 920],
  ],
  kaTennisHall: [
    [3527, 753],
  ],
  kaTennisHallSouth: [
    [3538, 790],
  ],
  kaTennisWest: [
    [3445, 780],
  ],
  kaTennisWhite: [
    [3514, 717],
  ],
  kaTennisLow: [
    [3451, 734], [3480, 819],
  ],
  kaTennisCells: [
    [3482, 740],
  ],
  kaTennisLink: [
    [3498, 763],
  ],
  kaPassage: [
    [3468, 855], [3461, 844], [3456, 842], [3452, 839],
  ],
  kaPark: [
    [3571, 559], [3559, 587], [3546, 611],
  ],
  kaTorpGardener: [
    [3446, 856],
  ],
  kaFlatPale: [
    [2851, 429],
  ],
  kaGreySheet: [
    [3388, 804],
  ],
  kaClubNorth: [
    [3665, 1069],
  ],
  kaClubBend: [
    [3658, 1080],
  ],
  kaClubSouth: [
    [3654, 1104],
  ],
  kaCabin: [
    [3670, 289], [3670, 294], [3658, 296], [3658, 291], [3660, 281], [3649, 274], [3650, 270], [3663, 268], [3664, 263], [3660, 276], [3684, 276], [3683, 281], [3686, 262], [3685, 267],
    [3674, 252], [3674, 247], [3686, 248], [3686, 253], [3637, 250], [3648, 242],
  ],
  kaCamp: [
    [3770, 341], [3764, 342], [3751, 346], [3757, 344], [3742, 348], [3737, 349], [3722, 352], [3728, 351],
  ],
  kaRidingHall: [
    [3612, 454],
  ],
  kaRidingHallWest: [
    [3582, 458],
  ],
  kaRidingHallEast: [
    [3641, 453],
  ],
  kaRidingHallNorth: [
    [3609, 418],
  ],
  kaRidingHallSouth: [
    [3615, 491],
  ],
  kaPlayBarn: [
    [3740, 444],
  ],
  kaSolar: [
    [3391, 701],
  ],
  kaHostelEnd: [
    [3749, 322],
  ],
  kaHostel: [
    [3728, 316],
  ],
  kaWalker: [
    [3534, 890],
  ],
  kaCorner: [
    [2971, 450],
  ],
  kaFlat: [
    [3211, 450], [3380, 777],
  ],
  kaAtrium: [
    [3281, 218],
  ],
};

// Entrances where the aerial photo shows the way to them: [middle of the house, doors on its walls]. x, z, metres.
const DOORS = [
  [3114, 916, [3113.7, 917]], // Stora Torp, towards the lawn: steps on the photo
  [3312, 638, [3323.8, 629.1, 3314.4, 648.6]], // from the street in the east; in the west the garden lies two metres lower at one end
  [3221, 700, [3226.9, 687, 3226.6, 706.3]], [3242, 742, [3248.2, 729.3, 3247.9, 748.6]], [3264, 784, [3270, 771.2, 3269.6, 791]], // one plan: 10 and 29 m from the northern end
];

// Where the walls of Stora Torp begin, metres above the sea in the game, whose ground lies 2.2 m lower here than in the survey: its roofs lie level, though the ground falls four metres to the east.
export const TORP_FLOORS = [
  [3108, 902, 34.7], [3120, 899, 34.7], [3104, 910, 34.7], [3113, 911, 34.7], [3122, 909, 34.7], [3111, 896, 34.7], [3125, 911, 34.7], [3114, 916, 34.7], [3125, 898, 33.2], [3130, 903, 32.7], [3134, 889, 31.4], [3139, 903, 30.8], [3139, 918, 31], [3132, 926, 32.6], [3129, 889, 32.2], [3135, 916, 32.2], [3130, 919, 32.7], [3127, 885, 32.7], [3134, 920, 32.7],
];

/** Sets the look of the houses above; their heights are the map's. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look, /^kaTerrace[WE]/.test(look) ? LOW_EAVES : undefined])), LOOKS);
  for (const b of buildings) {
    const [x, y] = b.r[0], floor = x > 27000 && x < 38500 && y < 2000 && y > -12000 && houseAt(FLOORS, b.r[0]); // also houses without a look of their own
    if (floor) b.floor = floor[2]; // or it would sink into the slope
    if (!b.look?.startsWith('ka')) continue;
    if (/^kaTorp./.test(b.look)) b.c = 'office'; // the map gives no kind, and the yard of a block of flats would come to it
    const torp = houseAt(TORP_FLOORS, b.r[0]);
    if (torp) { b.floor = torp[2]; b.exact = true; }
    const tops = topsAt(b.r[0]), doors = houseAt(DOORS, b.r[0]);
    if (tops) { b.tops = tops; b.panes = ''; } // no other roof windows than those
    if (doors) b.doors = doors[2];
    if (houseAt([[3256, 417]], b.r[0])) b.rc = '#d0a080'; // the same tiles as on its wing
    if (houseAt([[3295, 409]], b.r[0])) b.gables = 'V[-19.1:-8.3] R@1.3:11.9'; // the school's eastern part: a roof along the main house, and one that runs into it
    if (/^ka(ThreeRoofs|Round)/.test(b.look)) b.panes = ''; // no roof windows on the photo
  }
  return found;
}
