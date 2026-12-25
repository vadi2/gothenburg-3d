// Överås: the villas on Prospect Hill, Överåsgatan, Valåsgatan and in Bö, the terraces round Daltorpsgatan and Brödragatan, Smaragdödlan, and the
// large houses of the 19th century among them. After the city museum's book and the city's aerial photo of 2025, where a strip of wall shows
// beside most roofs; see docs/reference/overas.md, also for what is a guess.
import { CHURCH, LAMELLA, PLAIN, STONE, WOOD } from '../styles.js';
import { ROOFS } from './overas-roofs.js';
import { houseAt, settleHouses } from './settle.js';

// Not one dark red house shows on the photo; white and light walls everywhere. Colours of roofs are read off the photo elsewhere, but for sheet.
const LIGHT = ['#e4e2da', '#dedbd0', '#e2d8c0', '#d2d5d3', '#e4e2da', '#e8e6de'], COPPER = '#9dc0ae', RED = '#a2574e';
// Sheet from dark to pale, by what the photo shows of each roof.
const DARK = '#3d484f', MID = '#565e64', PALE = '#8d969b', GREEN = '#6f9d92';
const boards = (more) => ({ style: WOOD, walls: LIGHT, tiles: 1, roof: 'gabled', pitch: 0.7, footing: 1, ...more });
const render = (more) => ({ style: LAMELLA, walls: LIGHT, tiles: 1, plain: 1, roof: 'gabled', pitch: 0.45, footing: 1, ...more });
/** Render under a roof of sheet instead of tiles. */
const sheeted = (sheet, more) => render({ tiles: undefined, sheet, ...more });
/** A terrace: one colour from end to end. */
const row = (wall, more) => render({ walls: [wall], footing: undefined, ...more });
/** A block with balconies: not plain. */
const slab = (wall, more) => row(wall, { plain: undefined, ...more });
const flat = (wall, cap, more) => ({ style: LAMELLA, walls: [].concat(wall), roof: 'flat', cap, plain: 1, ...more });

// Wide windows with dark frames flush with a smooth wall, one to a bay in every storey: Ingrid Wallberg's rows on the book's photos of 1937 and later.
const WIDE = { ribbon: { frame: '#4b4742', from: 0.95, to: 2.2, every: 1, rows: 1, pier: 0.45 } };
/** Terraces cut into a slope, `w` metres along the roof and 2.3 across it, up to `h` metres above the foot of the house. The roof runs towards (ax, ay), east and north. */
const cutIn = (h, w, [ax, ay], at) => at.map(([x, z]) => ({
  ring: [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([u, v]) => [x + (ax * u * w) / 2 - ay * v * 1.15, -z + (ay * u * w) / 2 + ax * v * 1.15]), h, wall: '#a8623f', cap: '#6f625a', deck: '#4d4742', noPlant: 1, blind: 1, gable: '#a8623f',
}));
const EKMAN = '#ded6c0', PLASTER = '#ddd6c2', SLATE = '#8b9095';

const yellowSlab = (more) => slab('#b8a57c', { stairwell: { sides: 12, stone: '#a39e93', teeth: 1 }, brick: 1, pitch: 0.5, eaves: 0, balcony: { cols: ['#cfcdc4', '#b9bdb6'], every: 7, min: 20 } , ...more });

export const LOOKS = {
  // Prospect Hill, Bö villastad and Örgryte Trädgårdsstad, 1890s to 1930: timber villas in light boards; Skogshyddan.
  ovBoards: boards(),
  ovBoardsHipped: boards({ roof: 'hipped' }),
  ovBoardsPaleSheet: boards({ pitch: 0.4, sheet: PALE }),
  ovBoardsWhiteSheet: boards({ pitch: 0.5, sheet: '#dfe3e0', roof: 'hipped' }),
  ovBoardsMidSheet: boards({ pitch: 0.4, sheet: MID }),
  ovBoardsDarkSheet: boards({ pitch: 0.4, sheet: DARK }),
  ovBoardsRedSheet: boards({ pitch: 0.4, sheet: RED }),
  ovBoardsRoseSheet: boards({ pitch: 0.4, sheet: '#94625b' }), // duller
  ovBoardsBrickSheet: boards({ pitch: 0.4, sheet: '#a5533b' }),
  ovBoardsCopper: boards({ roof: 'hipped', pitch: 0.4, sheet: COPPER }),
  ovBoardsGreen: boards({ roof: 'hipped', pitch: 0.4, sheet: GREEN }), // copper too, of a deeper green
  // Överåsgatan, 1925 to 1931: one floor under a very steep tiled roof with rooms in it.
  ovSteep: boards({ pitch: 1.1, steep: 1, highest: 7 }),
  ovSteepColumns: boards({ pitch: 1.1, steep: 1, highest: 7, dress: { columns: '#e9e5da' } }), // where the door has room for them: the roof is high enough and no house in the way
  // Valåsgatan to Barrskogsgatan, 1930s: smooth light render (a guess: the book gives the style, not the wall).
  ovRender: render(),
  ovRenderHipped: render({ roof: 'hipped', pitch: 0.5 }),
  ovRenderCream: render({ walls: ['#dccf9f', '#d9c88f', '#e0d6b0'] }),
  ovRenderPaleSheet: sheeted(PALE, { pitch: 0.3 }),
  ovRenderMidSheet: sheeted(MID, { pitch: 0.3 }),
  ovRenderDarkSheet: sheeted(DARK, { pitch: 0.3 }),
  ovRenderDarkHipped: sheeted(DARK, { roof: 'hipped', pitch: 0.4 }),
  ovRenderRedSheet: sheeted(RED, { pitch: 0.3 }),
  ovRenderCopper: sheeted(COPPER, { roof: 'hipped', pitch: 0.35 }),
  ovRenderGreen: sheeted(GREEN, { roof: 'hipped', pitch: 0.35 }),
  ovRenderFlatDark: flat(LIGHT, '#4a5257', { felt: '#46525c' }),
  ovRenderFlatGrey: flat(LIGHT, '#7b868c', { felt: '#8a979e' }),
  ovRenderFlatGreen: flat(LIGHT, '#a9c4b4', { felt: '#a9c4b4' }),
  ovRenderFlatPale: flat('#e6e4de', '#8b9195', { felt: '#8b9195' }),
  ovGlassTop: flat('#eceae4', '#e6e8e8', { deck: ['#c9d0d6'], pyramid: { at: [1771, 439.6], half: 3.4, rise: 1.6, way: [1, 0] } }),
  ovGlassTopWest: flat('#eceae4', '#e0dbcf', { deck: ['#d9d3c5'], solar: { at: [[1756.2, 435.3, 1756.6, 445.6, 3.9]] } }),
  ovSemi: render(), // in pairs
  // Garages and sheds from the survey: their walls hardly show, but none is red.
  ovShed: { style: PLAIN, walls: ['#dedbd0', '#a8a49a', '#c9c6bc', '#8c8579'] },
  ovShedPale: { style: PLAIN, walls: ['#dedbd0'], sheet: '#c3cbc8', cap: '#c9cdca', deck: ['#c3cbc8'] }, // between two houses, under pale sheet
  ovFlat: flat(LIGHT, '#d6d4cd'),
  // The garden of Wilhelmsberg, 1973.
  ovBrickVilla: render({ walls: ['#8a5a48', '#7f5243'], brick: 1 }),
  // Överås, 1861: smooth pale plaster, a roof of green copper with a flat middle.
  ovOveras: { style: STONE, dormers: 0, walls: [PLASTER], sheet: GREEN, skirt: [5, 1.8, '#4a4c50'] },
  ovOverasTower: { style: STONE, walls: [PLASTER], sheet: COPPER, roof: 'pyramidal', pitch: 0.4 }, // over the entrance, with eight sides
  ovOverasBay: { style: STONE, walls: [PLASTER], roof: 'flat', cap: '#e6e1d2' },
  // Wilhelmsberg, about 1870: pale brick over a basement, rooms in a steep roof of slate, round towers.
  ovWilhelmsberg: { style: STONE, walls: ['#c7b48d'], brick: 1, sheet: SLATE, skirt: [2.6, 3.5, '#83898e'], dormers: 1, cap: '#7f868c', towers: [[1870.6, -856.7, 3.1, 'cone', 2.2, 0], [1854.6, -865.4, 1.9, 'cone', 0.3, 0], [1865.2, -847.7, 1.3, 'cone', 0.3, 0]] },
  ovWilhelmsbergBay: render({ walls: ['#c7b48d'], brick: 1, roof: 'flat', cap: SLATE }),
  // Bö herrgård: two floors of plaster under a low roof of grey sheet.
  ovManor: sheeted('#858d92', { walls: ['#e2dcc6'], hall: 2, pitch: 0.12 }),
  ovManorWing: sheeted('#858d92', { walls: ['#e2dcc6'], pitch: 0.15 }),
  ovManorHouse: render({ walls: ['#e2dcc6'], pitch: 0.6, felt: '#d9874a' }), // the long house in the north-east of its yard
  ovManorLow: flat('#e2dcc6', '#6a7175', { felt: '#565d61' }),
  ovSchool: render({ walls: ['#e6dfcc'], pitch: 0.6 }), // Böskolan, 1889 and 1941
  ovSchoolRed: render({ walls: ['#e6dfcc'], pitch: 0.5, felt: '#c2583f' }), // its wing in the south
  ovSchoolDark: flat('#e6dfcc', '#4c5154', { felt: '#4c5154' }),
  ovSchoolLink: flat('#e6dfcc', '#7b8387', { felt: '#737b80' }),
  // The parish hall: the old house at the corner, a hall, and between them low roofs and a wing under green copper.
  ovParish: sheeted('#62666a', { walls: ['#ddd5c0'], pitch: 0.4 }),
  ovParishHouse: render({ walls: ['#ddd5c0'], roof: 'hipped', pitch: 0.9, sheet: '#50545a' }),
  ovParishGreen: sheeted('#668f82', { walls: ['#ddd5c0'], pitch: 0.4 }),
  ovParishLow: flat('#ddd5c0', '#6d7276', { felt: '#545f67' }),
  // Örgryte nya kyrka: the rest of it is in STEEPLES, roofs.js. A door under the tower, where the path arrives; what it looks like is a guess.
  ovChurch: { style: CHURCH, walls: ['#85604f'], brick: 1, art: [{ kind: 'doorway', to: [-0.42, -0.91], near: [2289.2, -498.3], hex: '#5a3a28', stone: '#a89a80', w: 2.1, h: 3.2, gabled: 1 }] },
  // Ekmanska, 1910: wings under dark sheet, round towers to the north, a flat annexe, a red roof and a terrace between the ends of the front.
  ovHospital: sheeted('#3f454b', { walls: [EKMAN], pitch: 0.6 }),
  ovHospitalFront: sheeted('#3f454b', { walls: [EKMAN], pitch: 0.55, cap: '#3f454b', towers: [[2483.4, -741.6, 3.4, 'hat', 1.3, 0], [2513.1, -742.2, 3.3, 'hat', 1.3, 0]] }),
  ovHospitalFlat: flat(EKMAN, '#4c5358', { felt: '#4c5358' }),
  ovHospitalRed: sheeted('#a5503f', { walls: [EKMAN], roof: 'skillion', pitch: 0.12, falls: [0, -9000], shut: 1 }),
  ovHospitalDeck: flat(EKMAN, '#e0ddd2', { deck: ['#d2ccbd'], shut: 1 }),
  ovNursing: sheeted('#5c666e', { walls: ['#dcd3bd'], pitch: 0.24 }), // the home itself: two wings and a link
  ovNursingEntry: flat('#dcd3bd', '#5c666e', { felt: '#4c5358' }),
  ovNursingTent: sheeted('#75838a', { walls: ['#dcd3bd'], roof: 'pyramidal', pitch: 0.35 }), // its pavilions, under three pale tents each
  // The school at Lilla Danska Vägen: roofs of one slope on both sides of a flat white one, grey links across them, wings in the east.
  ...Object.fromEntries(Object.entries({ N: [2300, 9000], S: [2300, -9000], W: [-9000, 100], E: [9000, 100] }).map(([side, falls]) =>
    [`ovHill${side}`, render({ walls: ['#e4e1d8'], roof: 'skillion', pitch: 0.6, eaves: 0, falls, felt: '#cf8a63' })])),
  ovHillHall: flat('#e4e1d8', '#d6d4cd', { felt: '#a9a9a4', noPlant: 1, solar: { at: [[2268.3, -57.8, 2285.1, -64.1, 7]] } }),
  ovHillSpine: flat('#e4e1d8', '#eceae4', { deck: ['#e6e4de'] }),
  ovHillLink: flat('#e4e1d8', '#8b9195', { felt: '#8b9195' }),
  ovHillDark: flat('#e4e1d8', '#4a4f53', { felt: '#4a4f53' }),
  ovHillTent: sheeted('#6b7276', { walls: ['#e4e1d8'], roof: 'pyramidal', pitch: 0.3, eaves: 0 }),
  ovApart: render({ walls: ['#e2dccb'], plain: undefined }),
  ovFlatDark: flat('#dddbd4', '#3f4144', { plain: undefined, fresh: 1 }),
  ovNewBlock: sheeted('#5c666d', { walls: ['#e6e1d2'], fresh: 1, pitch: 0.3 }),
  // Terraces. Överås Parkväg, 1977: with dormers in the north, tent roofs in the south.
  ovTerraceEast: row('#e2dfd5', { ridge: [0.81, 0.59], dormers: 1 }),
  ovTerraceTent: row('#e2dfd5', { roof: 'hipped', pitch: 0.4 }),
  // Daltorpsgatan, Bökersgatan, Bångejordsgatan, Silvandersgatan, 1934 to 1948: light smooth render.
  ovRow: row('#e4e1d7'),
  ovRowDormers: row('#e0dccf', { dormers: 1 }),
  ovRowSlope: row('#e4e1d7', { overlook: 1, dress: WIDE, roof: 'skillion', pitch: 0.16, falls: [3200, -400], tiles: undefined, sheet: '#b4b0a8' }),
  // Brödragatan by Ingrid Wallberg: a low roof of one slope, a terrace along the whole top floor to the west.
  ovRowTerrace: row('#e6e4dc', { overlook: 1, dress: WIDE, roof: 'skillion', pitch: 0.16, falls: [3200, -480], tiles: undefined, sheet: '#545b60' }),
  ovRowDeck: flat('#e6e4dc', '#dedcd4', { deck: ['#cfcabd', '#a9a294', '#b39a76'], shut: 1, dress: WIDE }), // the terrace of these two
  ovRowBand: row('#e4e1d7', { dress: { ribbon: { ...WIDE.ribbon, every: 2, pier: 0.5 } } }), // Bångejordsgatan, 1934: a band of windows along every storey, under tiles
  // Daltorpsgatan, 2760,452: ten homes, tiles on both sides of a broad flat strip of sheet.
  ovRowWest: row('#e6e4dc', { roof: 'skillion', pitch: 0.55, falls: [2000, -469] }),
  ovRowMid: { style: LAMELLA, walls: ['#e6e4dc'], roof: 'flat', plain: 1, shut: 1 },
  ovRowEast: row('#e6e4dc', { roof: 'skillion', pitch: 0.55, falls: [3500, -469] }),
  ovRowSquare: row('#e2dccb', { ridge: [0.68, -0.73], dormers: 1 }),
  ovRowBogatan: row('#e0d9c6', { ridge: [0.98, 0.21] }), // 1925 to 1938
  // East of Brödragatan, 1980s: white, brown concrete tiles.
  ovRow80: row('#e5e4de', { ridge: [1, 0] }),
  ovRow80Across: row('#e5e4de', { ridge: [0, 1] }),
  // Smaragdödlan, 1945 to 1948: three floors of yellow brick, tiled roofs that end at the wall, fronts of corrugated sheet on the balconies.
  ovYellowSlab: yellowSlab(),
  ovYellowSlabEast: yellowSlab({ lights: 1, tower: cutIn(12, 2.4, [0.67, 0.74], [[2703.8, 728.5], [2692.6, 741.3], [2685.7, 748.9], [2682.8, 751.8], [2678.2, 756.7]]) }),
  ovYellowSlabWest: yellowSlab({ lights: 1, tower: cutIn(11.9, 4, [0.62, 0.78], [[2646.5, 723.5], [2635, 738.3], [2629.8, 746.5]]) }),
  ovShops: row('#b8a57c', { brick: 1, pitch: 0.3 }), // Bö affärscentrum, and a low house by Smaragdödlan
  ovGreySlab: slab('#ddd7c8', { tiles: undefined, sheet: '#585f64', pitch: 0.12 }), // north of Brödragatan, under felt
  ovWhiteSlab: slab('#e4e2da', { pitch: 0.4 }),
  ovWhiteSlabCut: slab('#e4e2da', { pitch: 0.4, lights: 1, tower: cutIn(11.8, 2.2, [0.93, 0.36], [[2629, 800.4], [2636.1, 797.8], [2640.1, 796], [2650.1, 792.1], [2654.8, 790.1], [2664, 786.4]]) }),
  ovPaleSlabRed: slab('#ddd7c8', { pitch: 0.4, roof: 'hipped', felt: '#a5523c' }),
  ovPaleSlabPink: slab('#ddd7c8', { pitch: 0.4, felt: '#b59a90' }),
  ovPaleSlabDark: slab('#ddd7c8', { tiles: undefined, sheet: '#4d565e', pitch: 0.3, tower: cutIn(10.8, 4, [0.988, 0.153], [[2702.8, 425.6], [2711.2, 424.3], [2720.8, 422.8]]) }),
};

// Middle of each house on the map (x east, z south, metres), by look; for some the height in decimetres that the city surveyed, and 1 to use it.
const HOUSES = {
  ovBoardsWhiteSheet: [
    [1769, 601], [2088, 716],
  ],
  ovRenderFlatGreen: [
    [1999, 836],
  ],
  ovGlassTop: [
    [1771, 440],
  ],
  ovGlassTopWest: [
    [1759, 439],
  ],
  ovRenderFlatPale: [
    [1763, 440],
  ],
  ovRenderFlatGrey: [
    [2059, 722, 62, 1], [2368, 375],
  ],
  ovRenderFlatDark: [
    [2036, 832], [2206, 311],
  ],
  ovBoards: [
    [1805, 318], [1800, 341], [1792, 364], [1788, 385, 58, 1], [1777, 469], [1816, 491, 87, 1], [1719, 706], [1819, 708], [1745, 725], [1798, 727, 73, 1], [1716, 727, 56, 1], [1769, 737], [1793, 749], [1760, 766],
    [1788, 768, 78, 1], [1747, 788], [1751, 814], [1768, 835], [1911, 120], [1825, 335], [1822, 361, 42, 1], [1848, 383, 61, 1], [1880, 452], [1877, 518, 74, 1], [1896, 558], [1829, 653, 52, 1], [1937, 753], [1954, 724],
    [2031, 730], [2007, 744], [2036, 749], [1995, 762], [1981, 799], [2043, 805], [2025, 816], [1988, 818], [2056, 826], [1947, 842], [2024, 848], [1958, 865],
    [2045, 874], [2165, 603], [2066, 746], [2167, 762], [2070, 790], [2131, 800], [2077, 810], [2143, 831], [2114, 842], [2095, 846], [2077, 853], [2292, 578], [2207, 583],
    [2299, 602], [2224, 604], [2206, 617], [2187, 628], [2291, 638], [2202, 656], [2260, 656], [2275, 676], [2243, 680], [2289, 696, 31, 1], [2226, 712], [2238, 738], [2247, 758], [2216, 768],
    [2281, 780], [2337, -41], [2368, 433], [2411, 460], [2390, 463], [2412, 481], [2381, 560], [2350, 585], [2325, 597], [2413, 616], [2378, 618], [2410, 645, 65, 1], [2507, 396], [2483, 403],
    [2459, 409], [2438, 417], [2470, 427], [2498, 449], [2446, 457], [2521, 476], [2504, 498], [2482, 510], [2524, 533], [2514, 534], [2460, 544], [2494, 544], [2441, 551], [2421, 564],
    [2489, 572, 72, 1], [2430, 582], [2523, 590], [2475, 614], [2473, 637], [2441, 645], [2557, 528], [2557, 550], [2557, 571], [2556, 592], [2698, 523, 50, 1], [2672, 525], [2742, 536], [2699, 541],
    [2675, 546], [2699, 562], [2674, 568],
  ],
  ovBoardsHipped: [
    [1819, 408], [1820, 440], [1791, 502], [1729, 833], [1756, 923], [1870, 414], [1827, 517, 54, 1], [1872, 820], [1840, 892, 46, 1], [2034, 764], [1982, 778], [2014, 791], [2003, 861],
    [2021, 889], [2177, 583, 77, 1], [2147, 621], [2169, 637], [2130, 654], [2131, 699], [2076, 720], [2144, 724], [2150, 737, 44, 1], [2104, 739], [2119, 772], [2178, 787], [2094, 799], [2266, 606],
    [2187, 709], [2253, 790], [2222, 793], [2406, 582], [2386, 650], [2510, 418], [2517, 447], [2475, 454], [2448, 501], [2524, 506], [2524, 554], [2522, 572], [2441, 614], [2514, 649],
    [2705, 585], [2681, 592],
  ],
  ovBoardsPaleSheet: [
    [2204, 744], [2517, 620],
  ],
  ovBoardsMidSheet: [
    [1782, 903], [1777, 416], [1888, 531, 50, 1], [2459, 575],
  ],
  ovBoardsDarkSheet: [
    [1970, 888],
  ],
  ovBoardsRoseSheet: [
    [1784, 589], [1877, 480, 61, 1],
  ],
  ovBoardsBrickSheet: [
    [1825, 580, 60, 1],
  ],
  ovBoardsRedSheet: [
    [1730, 521], [1736, 612], [1744, 680], [2408, 431], [2403, 532],
  ],
  ovBoardsCopper: [
    [1719, 796, 72, 1], [1798, 796], [2165, 680], [2347, 525], [2324, 549],
  ],
  ovBoardsGreen: [
    [1872, 578, 98, 1],
  ],
  ovSteep: [
    [1791, 870], [1812, 877, 33, 1], [1803, 900], [1917, 683], [1896, 712], [1880, 727], [1930, 787], [1858, 836],
  ],
  ovSteepColumns: [
    [1791, 821], [1814, 837], [1801, 854], [1734, 861], [1760, 863], [1777, 882, 48, 1], [1875, 671], [1930, 677], [1828, 678, 55, 1], [1907, 698], [1855, 711], [1850, 732], [1876, 743], [1841, 753],
    [1868, 759], [1856, 781], [1832, 786], [1894, 797], [1823, 820], [1897, 829],
  ],
  ovRender: [
    [1993, 836], [2043, 839], [2032, 112], [2008, 115], [1977, 120], [2056, 132], [2013, 139], [1984, 144], [1944, 145], [2060, 153], [2017, 158], [1988, 163], [2023, 183], [1992, 185], [1966, 191], [2027, 202],
    [1998, 210], [2031, 222], [2002, 233], [2038, 246], [2008, 262, 57, 1], [2040, 267], [2013, 282], [2051, 289], [2024, 303], [2007, 929], [2121, 93], [2065, 108], [2100, 123],
    [2131, 136], [2134, 158], [2176, 167], [2066, 175], [2133, 179], [2162, 188], [2107, 192], [2138, 204], [2070, 209, 61, 1], [2104, 217], [2072, 236], [2135, 243], [2170, 253, 53, 1], [2123, 257],
    [2154, 265], [2112, 273], [2082, 274], [2105, 294], [2115, 333, 56, 1], [2132, 347], [2157, 353, 42, 1], [2097, 356], [2114, 371], [2164, 379], [2133, 390], [2104, 406], [2153, 430], [2131, 443],
    [2163, 460], [2145, 468], [2210, -29], [2184, -15, 39, 1], [2213, 18], [2210, 60, 44, 1], [2232, 74], [2215, 124], [2277, 168], [2228, 215, 72, 1], [2245, 216], [2207, 217, 53, 1], [2198, 242, 57, 1], [2212, 257],
    [2191, 295], [2272, 327], [2181, 357], [2343, 150], [2331, 177], [2326, 197, 39, 1], [2317, 217], [2314, 242], [2351, 326], [2335, 369], [2333, 404], [2472, 662], [2591, 584],
    [2634, 602], [2724, 324], [2693, 339], [2722, 344], [2761, 345], [2787, 325], [2815, 325], [2815, 344], [2786, 345], [2815, 364], [2786, 365], [2816, 384], [2788, 384], [2795, 654],
    [2045, 918], [2034, 905], [2500, 469],
  ],
  ovRenderHipped: [
    [2167, 65, 70, 1], [2145, 82, 80, 1], [2177, 90], [2179, 96], [2154, 235], [2140, 288, 64, 1], [2227, 99], [2182, 117], [2215, 155], [2252, 184], [2201, 188], [2269, 212], [2183, 226, 62, 1], [2255, 264],
    [2296, 312, 54, 1],
  ],
  ovRenderCream: [
    [2092, 102], [2128, 116], [2105, 145], [2108, 168], [2236, 2, 39, 1], [2297, 155], [2238, 643], [2330, 91], [2321, 113], [2311, 135, 71, 1], [2315, 381],
  ],
  ovRenderPaleSheet: [
    [2159, 317],
  ],
  ovRenderMidSheet: [
    [2071, 306],
  ],
  ovRenderDarkSheet: [
    [2462, 692, 46, 1],
  ],
  ovRenderDarkHipped: [
    [2306, 288], [2266, 241],
  ],
  ovRenderRedSheet: [
    [2761, 325],
  ],
  ovRenderCopper: [
    [2095, 238], [2144, 410], [2657, 598], [2091, 246],
  ],
  ovRenderGreen: [
    [2653, 574], [2193, 39], [2217, 280, 70, 1],
  ],
  ovSemi: [
    [2116, 462], [2122, 472], [2158, 495], [2153, 516], [2151, 525], [2147, 543], [2144, 552], [2137, 568], [2132, 576], [2183, 137, 71, 1], [2183, 144], [2181, 267, 58, 1], [2187, 274], [2214, 686],
    [2218, 694],
  ],
  ovShed: [
    [1725, 561], [1797, 452], [1807, 721], [1840, 366], [1835, 375], [1899, 483], [1956, 158], [1925, 798], [2105, 850], [2154, 604], [2180, 690], [2262, 213], [2275, 88], [2312, 267],
    [2334, 459], [2389, 623], [2440, 668], [2493, 463], [2516, 560], [2525, 545], [2579, 750], [2673, 461], [2681, 344], [2678, 449], [2691, 520], [2687, 534],
  ],
  ovShedPale: [
    [1808, 848], [1785, 876], [2252, 686],
  ],
  ovFlat: [
    [1818, 545, 95, 1], [1819, 595], [1718, 757], [1749, 893], [1774, 895], [1829, 464], [1856, 542, 111, 1], [1855, 551, 112, 1], [1836, 620, 38, 1], [1934, 931], [2019, 830], [2104, 316], [2179, 329], [2098, 386],
    [2216, 444], [2191, 564], [2366, 668], [2584, 594],
  ],
  ovBrickVilla: [
    [1849, 813], [1842, 831], [1833, 847], [1822, 862],
  ],
  ovOveras: [
    [2016, 617],
  ],
  ovOverasTower: [
    [2011, 627],
  ],
  ovOverasBay: [
    [2010, 632], [2032, 618], [2022, 630],
  ],
  ovWilhelmsberg: [
    [1860, 856],
  ],
  ovWilhelmsbergBay: [
    [1852, 854],
  ],
  ovManor: [
    [2323, 726], [2328, 743], [2332, 760],
  ],
  ovManorWing: [
    [2343, 772],
  ],
  ovManorHouse: [
    [2351, 697],
  ],
  ovManorLow: [
    [2342, 768], [2345, 777],
  ],
  ovSchool: [
    [2246, 369], [2203, 375],
  ],
  ovSchoolRed: [
    [2192, 425],
  ],
  ovSchoolDark: [
    [2183, 402],
  ],
  ovSchoolLink: [
    [2193, 396], [2188, 388],
  ],
  ovParish: [
    [2232, 532],
  ],
  ovParishHouse: [
    [2235, 563],
  ],
  ovParishGreen: [
    [2256, 556],
  ],
  ovParishLow: [
    [2243, 545],
  ],
  ovChurch: [
    [2298, 480],
  ],
  ovHospital: [
    [2499, 735], [2499, 716], [2502, 695], [2512, 708], [2523, 711],
  ],
  ovHospitalFront: [
    [2498, 749],
  ],
  ovHospitalFlat: [
    [2471, 742],
  ],
  ovHospitalRed: [
    [2492, 753],
  ],
  ovHospitalDeck: [
    [2503, 754],
  ],
  ovNursing: [
    [2419, 777], [2455, 778], [2437, 770],
  ],
  ovNursingEntry: [
    [2437, 762],
  ],
  ovNursingTent: [
    [2487, 772], [2482, 781], [2487, 790], [2510, 777], [2515, 786], [2510, 795],
  ],
  ovHillHall: [
    [2276, -59],
  ],
  ovHillSpine: [
    [2288, -95], [2344, -97],
  ],
  ovHillW: [
    [2262, -78], [2265, -100],
  ],
  ovHillLink: [
    [2260, -86], [2269, -114], [2298, -120], [2312, -109], [2297, -108], [2279, -104], [2273, -87],
  ],
  ovHillN: [
    [2285, -118], [2306, -119],
  ],
  ovHillS: [
    [2305, -106], [2289, -106], [2327, -99],
  ],
  ovHillE: [
    [2275, -95], [2275, -78], [2348, -110], [2351, -132],
  ],
  ovHillDark: [
    [2323, -106], [2340, -117],
  ],
  ovHillTent: [
    [2337, -107],
  ],
  ovApart: [
    [2251, 98],
  ],
  ovFlatDark: [
    [2202, -146],
  ],
  ovNewBlock: [
    [2364, 344],
  ],
  ovTerraceEast: [
    [2054, 490], [2047, 496], [2040, 501], [2034, 508], [2071, 481], [2062, 485],
  ],
  ovTerraceTent: [
    [2039, 531], [2041, 542], [2043, 553], [2045, 563], [2047, 574], [2078, 506], [2080, 517], [2082, 528], [2086, 548], [2088, 559], [2090, 570], [2092, 580],
  ],
  ovRow: [
    [2636, 378], [2605, 383], [2637, 384], [2573, 387], [2606, 390], [2638, 391], [2574, 393], [2606, 396], [2639, 398], [2575, 400], [2607, 402], [2640, 404], [2576, 406], [2608, 409],
    [2577, 413], [2543, 441], [2544, 449], [2547, 468], [2548, 476], [2551, 497], [2552, 505], [2730, 365], [2731, 372], [2700, 372], [2669, 376], [2701, 378], [2732, 378], [2669, 382],
    [2702, 384], [2733, 385], [2670, 388], [2702, 390], [2734, 391], [2671, 394], [2703, 395], [2672, 400],
  ],
  ovRowDormers: [
    [2718, 451], [2684, 455], [2719, 458], [2685, 460], [2720, 464], [2686, 465], [2686, 470], [2721, 471], [2687, 475], [2721, 477], [2688, 480], [2722, 483], [2688, 485], [2723, 490],
    [2689, 490], [2690, 495],
  ],
  ovRowSlope: [
    [2543, 391], [2544, 398], [2545, 404], [2546, 411], [2547, 417],
  ],
  ovRowTerrace: [
    [2651, 462], [2617, 466], [2652, 469], [2582, 471], [2618, 473], [2652, 476], [2583, 478], [2618, 480], [2653, 483], [2584, 484], [2619, 486], [2654, 489], [2585, 491], [2620, 493],
    [2585, 498],
  ],
  ovRowDeck: [
    [2538, 392], [2539, 398], [2540, 405], [2541, 411], [2542, 418], [2645, 463], [2611, 467], [2646, 470], [2577, 472], [2612, 474], [2647, 476], [2578, 479], [2613, 480], [2648, 483],
    [2578, 485], [2614, 487], [2648, 490], [2579, 492], [2615, 494], [2580, 498],
  ],
  ovRowBand: [
    [2628, 516], [2595, 516], [2628, 522], [2595, 522], [2595, 528], [2628, 528], [2595, 534], [2628, 535], [2595, 540], [2628, 541], [2595, 547], [2628, 547], [2595, 553], [2628, 554],
    [2595, 559], [2628, 560],
  ],
  ovRowWest: [
    [2756, 456], [2756, 462], [2757, 469], [2757, 475], [2757, 482], [2757, 488], [2755, 416], [2755, 423], [2755, 430],
  ],
  ovRowMid: [
    [2756, 450], [2760, 449], [2760, 456], [2761, 462], [2761, 469], [2761, 475], [2761, 481], [2761, 488], [2759, 416], [2760, 423], [2760, 430],
  ],
  ovRowEast: [
    [2764, 449], [2765, 456], [2765, 462], [2765, 468], [2765, 475], [2765, 481], [2766, 488], [2764, 416], [2764, 423], [2764, 430],
  ],
  ovRowSquare: [
    [2371, 494], [2376, 499], [2381, 505], [2386, 510],
  ],
  ovRowBogatan: [
    [2356, 623], [2348, 625], [2339, 627], [2329, 629], [2320, 631], [2310, 633], [2301, 635],
  ],
  ovRow80: [
    [2768, 515], [2761, 516], [2753, 517], [2733, 519], [2747, 519], [2740, 520], [2726, 520], [2719, 521], [2767, 570], [2760, 571], [2753, 571], [2746, 572], [2740, 575], [2733, 576],
    [2726, 576],
  ],
  ovRow80Across: [
    [2725, 538], [2726, 545], [2727, 552], [2728, 559],
  ],
  ovYellowSlab: [
    [2646, 654], [2567, 658], [2605, 659], [2563, 719], [2598, 731], [2775, 610], [2689, 647], [2729, 649], [2767, 658], [2845, 637], [2801, 672], [2836, 690],
  ],
  ovShops: [
    [2558, 746], [2880, 658],
  ],
  ovPaleSlabRed: [
    [2664, 429],
  ],
  ovPaleSlabPink: [
    [2682, 426],
  ],
  ovPaleSlabDark: [
    [2715, 421],
  ],
  ovGreySlab: [
    [2605, 437],
  ],
  ovWhiteSlab: [
    [2577, 788],
  ],
  ovWhiteSlabCut: [
    [2644, 789],
  ],
  ovYellowSlabEast: [
    [2686, 740],
  ],
  ovYellowSlabWest: [
    [2640, 735],
  ],
};

// A door each, [x, z of the house, x, z on its wall], for houses on slopes so steep that the game finds no place for one: where the ground along the wall
// is level, towards the street if it can be, upstairs or in the cellar as the slope has it. Which wall it is in is a guess.
const DOORS = [
  [1734, 861, 1733.9, 854.2], [1877, 480, 1883.3, 471.2], [1788, 768, 1780.2, 766.2], [2277, 168, 2282.5, 171.3], [2297, 155, 2296.2, 147], [1848, 383, 1849.1, 378.4],
  [1888, 531, 1891.3, 534.8], [1877, 518, 1871.5, 518.9], [1825, 580, 1828.5, 572.8], [1856, 542, 1863.8, 544.9], [1855, 551, 1863.4, 549.2],
];

/** Sets the look of the houses above, and the height of those that have one there. Returns how many were found. */
export function settle(buildings) {
  const houses = Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z, ...rest]) => [x, z, look, ...rest]));
  const found = settleHouses(buildings, houses, LOOKS), surveyed = houses.filter((h) => h[3]);
  // The map gives some of these villas no kind; gardens only come to houses that are villas (src/yards/plots.js).
  for (const b of buildings) {
    if (b.look?.startsWith('ov') && houseAt(surveyed, b.r[0])) b.e = b.h; // measured at the eaves: a pitched roof starts there, see isMeasured()
    if (!/^ov(Boards|Render|Steep|Flat|Semi|Glass|Hospital|Nursing$)/.test(b.look)) continue;
    if (!b.c && !/Semi/.test(b.look)) b.c = 'detached';
    const door = houseAt(DOORS, b.r[0]);
    if (door) b.doors = door.slice(2);
    const roof = houseAt(ROOFS, b.r[0])?.[2];
    if (!roof) continue;
    b.gables = roof;
    if (!/Hip|P|W/.test(roof)) b.rs = 'gabled'; // also where the map or the look says hipped
  }
  return found;
}
