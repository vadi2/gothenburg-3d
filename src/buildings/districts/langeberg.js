// Works, offices, car dealers, a riding stable and a prison on both sides of Söderleden, west and south of Eklanda in Mölndal, x -1000 to 0, z 4000 to 6750 (pipeline/mapped/langeberg.json; in public/data/far-houses.json).
// Shapes, colours and heights of the roofs are read off the city's aerial photo of 2021 and its shadows (the prison's northern house, the hall in the works yard and the dark roofs with solar panels: of 2025); no open source shows the walls: what they are made of is a guess in the manner of such places. docs/reference/langeberg.md
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { all, boxMiddle, nameLooks, settleHouses } from './settle.js';

const PALE = '#cfd2cd', GREY = '#9aa3a6', WHITE = '#e4e6e3', DARK = '#5d6468', BLUE = '#7d8f9e', SAND = '#cbbf9f', BRICK = '#8a5646', BOARDS = '#8a3b32', RIBBED = '#bfc2ba', FELT = '#474e55', TILES = '#a35f4b';
const NORTH = [0, 1], EAST = [1, 0], SOUTH = [0, -1], WEST = [-1, 0];
const hall = (wall, more) => ({ style: INDUSTRY, walls: [wall], brick: +(wall === BRICK), roof: 'flat', cap: '#c3c8c9', noPlant: 1, ...more });
const flatHouse = (wall, felt) => ({ style: LAMELLA, walls: [wall], plain: 1, stack: 0, lights: 0, sober: 1, roof: 'flat', felt, cap: '#d5d6d2', noPlant: 1 });
const office = (wall, more) => hall(wall, { style: MODERN, ...more });
const store = (wall) => hall(wall, { blind: 1, gable: wall, shop: { to: [], row: { y: 5, h: 0.7, w: 2.4, step: 9 } } }); // bare walls with a few windows high up
const showroom = (wall, ...to) => hall(wall, { blind: 1, gable: wall, shop: { to, h: 3.4, every: 40, min: 12, canopy: DARK, portal: PALE } }); // glass from the ground towards the street, no names on it
const gabled = (wall, sheet, pitch, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', pitch, sheet, noPlant: 1, ...more });
/** Roof lights and plant on a flat roof, so many metres east and south each. */
const lights = ([w, l], places, skin = 'white', walls = 0.5) => places.map(([x, z]) => ({ at: [x - w / 2, z - l / 2, x + w / 2, z - l / 2, x + w / 2, z + l / 2, x - w / 2, z + l / 2], skin, walls }));

/** x east and z south of the middle in metres, and the look. */
const { LOOKS: NAMED, named } = nameLooks('langeberg', [
  // The office by the half-round car park, about 25 m high with glass over its yard, and its lower parts
  [-684.6, 6140.2, office(GREY, { felt: '#7f8488', works: [ // a cross of glass, and grey roofs that slope down from it
    { at: [-701.5, 6121.2, -656.2, 6152.3, -663, 6162.3, -708.5, 6131.7], skin: 'glass', walls: 2.4, rise: 3, hip: [0, 0.12] }, { at: [-674.6, 6125, -694.8, 6155.2, -705, 6148, -685.2, 6118], skin: 'glass', walls: 2.4, rise: 3 },
    { at: [-672.3, 6119.8, -648.6, 6136, -658.4, 6150.6, -681.9, 6134.5], skin: 'ash', walls: 0.4, rise: 2.6, hip: 0.22 }, { at: [-694, 6134, -664, 6154.4, -675.4, 6171, -705.2, 6150.6], skin: 'ash', walls: 0.4, rise: 2.6, hip: 0.22 },
    { at: [-700.6, 6103.2, -683, 6115.2, -690.2, 6126, -707.6, 6114], skin: 'ash', walls: 0.4, rise: 2, hip: 0.25 }, { at: [-716.3, 6126.4, -699, 6138.2, -706.4, 6149.2, -723.5, 6137.6], skin: 'ash', walls: 0.4, rise: 2, hip: 0.25 },
  ] }), undefined, undefined, undefined, 6],
  ...all(office(WHITE), [[-624.1, 6089.3], [-659.6, 6076.2], [-597.9, 6146.1]]),
  [-600.5, 6043.9, store(WHITE)],
  // The prison: the northern house has a long slab, half its roof of glass, and a lower wing with ribs on its roof
  [-744.7, 5811.8, { ...flatHouse(PALE, '#33383c'), works: [
    { at: [-772.7, 5815.5, -719.9, 5797.5, -718.1, 5802.8, -770.9, 5820.8], skin: 'glass', walls: 0.6, rise: 0.25 },
    { at: [-775.6, 5816.9, -773.1, 5816, -769.8, 5825.9, -772.3, 5826.7], skin: 'pale', walls: 0.65 }, { at: [-719.4, 5797.7, -716.9, 5796.8, -713.6, 5806.4, -716.1, 5807.2], skin: 'pale', walls: 0.65 },
  ] }],
  [-725.8, 5830, { ...flatHouse(PALE, RIBBED), works: [
    { at: [-746.9, 5818.8, -738.8, 5816, -734.1, 5830, -742.2, 5832.8], skin: 'white', walls: 0.3, rows: 6, fill: 0.07 }, { at: [-741, 5836.2, -738.2, 5844.2, -704.6, 5832.8, -708.5, 5824.7], skin: 'white', walls: 0.3, rows: 8, fill: 0.06 },
  ] }],
  ...all(flatHouse(PALE, RIBBED), [[-776.7, 5823], [-712.5, 5800.8]]),
  ...all({ style: LAMELLA, walls: [SAND], roof: 'hipped', pitch: 0.16, bend: 1, sheet: '#7f3f36', stack: 0, lights: 0, sober: 1, eaves: 0.4, plain: 1, noPlant: 1 }, [[-875, 5883.9], [-766.5, 5881.6], [-873.5, 5921.6]]),
  // The riding stable
  ...all(gabled(GREY, '#5f686c', 0.2), [[-846.8, 5989.2]]),
  ...all(gabled(PALE, '#a9b0b3', 0.2), [[-827.9, 6088.4]]),
  ...all(gabled(BOARDS, '#6d757a', 0.35), [[-831.8, 6016.6], [-878, 6030.6]]),
  // Roofs of red and orange sheet by the crossing
  [-563.9, 6449.1, office(SAND, { felt: '#ab6a62', cap: '#8f5049' })],
  [-497.6, 6454.1, { style: MODERN, walls: [SAND], roof: 'hipped', pitch: 0.14, bend: 1, sheet: '#ac6851', noPlant: 1, works: [{ at: [-507.7, 6450.1, -488, 6460.3, -505.7, 6463.2, -505.7, 6463.2], skin: 'glass', walls: 1.8 }] }],
  // Two halls with a street of glass between them, and a cube
  [-530.3, 6579.1, hall(BRICK, { felt: FELT, works: [...lights([1.4, 4.5], [[-539.3, 6545], [-530.8, 6544.3], [-528, 6544.3], [-521.8, 6543.8], [-538.3, 6563], [-529.8, 6562.5], [-527, 6562.3], [-519.3, 6561.8], [-537, 6581.3], [-528.3, 6580.5], [-525.7, 6580.3], [-518, 6580]]),
    ...lights([3.4, 3], [[-542, 6591], [-532.3, 6590.5], [-527, 6596.5], [-519.5, 6596.3]], 'sheet', 1), ...lights([2, 9], [[-533.2, 6597.5]], 'sheet', 1.2)] })],
  [-486.8, 6581.4, hall(BRICK, { felt: FELT, pyramid: { at: [-484.3, 6586], half: [9, 4.6], rise: 3, way: [-0.07, 1] }, works: lights([3.6, 7], [[-495.5, 6557]], 'steel', 5.6), // the light lies on the higher north part
    tower: { ring: [-503.3, -6548.3, -475.6, -6546.7, -474.3, -6563, -502.1, -6565], h: 15.2, wall: BRICK, brick: 1, cap: '#c3c8c9', deck: FELT, gable: BRICK, blind: 1, noPlant: 1 } })],
  [-207, 6567, office(DARK, { pyramid: { at: [-207.8, 6561.6], half: 4, rise: 2, way: [1, 0.05] } })],
  ...all(office(WHITE), [[-526.5, 6678.1], [-537.5, 6711], [-241.5, 6718.4], [-590.5, 5963.4], [-969, 6083.3]]),
  ...all(office(GREY), [[-237.5, 6479.2], [-594.2, 5921.2], [-969.6, 6501.1]]),
  ...all(office(BRICK), [[-993.4, 5991.3], [-154.6, 6505.7], [-524.5, 5930]]),
  [-993.4, 5972.1, { style: MODERN, walls: [BRICK], brick: 1, roof: 'hipped', pitch: 0.4, bend: 1, sheet: '#5b504d', noPlant: 1 }], // round a small yard
  // Car dealers and shops, their glass towards the streets
  ...all(showroom(PALE, SOUTH), [[-303.7, 6429.8], [-172.6, 6426.1], [-119.4, 6435]]),
  [-222, 6413.1, showroom(DARK, SOUTH)],
  [-31.7, 6453.1, showroom(DARK, WEST, SOUTH)],
  [-291.9, 6583.2, showroom(PALE, EAST)],
  [-290, 6538, showroom(WHITE, NORTH)],
  [-638.7, 6444.9, showroom(GREY, NORTH, WEST)],
  [-726.7, 6486.5, showroom(BLUE, SOUTH, EAST)],
  // Solar panels in rows on a dark roof, a raised part in the middle and pale sheet over the round corner
  [-797.5, 6616.5, { ...showroom(PALE, EAST), felt: FELT,
    solar: { at: [[-825.5, 6556, -770.5, 6556, 8], [-825.5, 6576, -772, 6576, 8], [-826, 6596, -771, 6596, 8], [-826.5, 6616, -794, 6616, 8], [-779, 6616, -772, 6616, 7.5], [-827, 6625, -785.5, 6625, 5], [-828, 6686.7, -801, 6686.7, 24], [-799, 6686.7, -771, 6686.7, 24]] },
    tower: [{ ring: [-800.5, -6640, -769.4, -6641, -769.4, -6672, -800.5, -6672], h: 14.3, wall: '#8b9192', cap: '#d9dcda', deck: '#747b7b', gable: '#8b9192', blind: 1, noPlant: 1 }, { ring: [-815.5, -6632, -800.7, -6632, -800.7, -6671, -815.5, -6671], h: 9.6, wall: '#8b9192', cap: '#9ba1a2', deck: '#676d70', gable: '#8b9192', blind: 1, noPlant: 1 }],
    works: [{ at: [-770.4, 6673, -767, 6676.2, -757.6, 6687.6, -770.4, 6687.6], skin: 'estrid', walls: 0.5 }, { at: [-770.4, 6687.6, -757.6, 6687.6, -752, 6702.2, -770.4, 6702.2], skin: 'estrid', walls: 0.5 }, { at: [-768.6, 6702.2, -752, 6702.2, -752, 6710, -768.6, 6709.4], skin: 'estrid', walls: 0.5 }] }],
  [-27.1, 6540.2, { ...showroom(WHITE, SOUTH), works: [ // solar panels in rows: the corners of a field, and how many
    [-49.7, 6514.8, -33.5, 6518.8, -34.5, 6524.8, -51.2, 6520.4, 4], [-32.5, 6519.5, -15.7, 6523.8, -17, 6529.8, -33.7, 6525.4, 4], [-14.5, 6524.5, 0, 6528.3, -1, 6534.5, -16, 6530, 4],
    [-51.7, 6523.2, -35.7, 6527.5, -39.5, 6542.8, -56.2, 6538.8, 9], [-34.5, 6527.8, -18.2, 6532.5, -22.4, 6547.8, -38.6, 6543.8, 10], [-17, 6533.2, -2.2, 6537.3, -4.7, 6545.8, -19.1, 6541.8, 6],
  ].map((field) => ({ at: field.slice(0, 8), skin: 'panel', walls: 0.3, rows: field[8], fill: 0.62 })) }],
  [-400.5, 6517.8, store(WHITE)],
  // An eight-sided tower, and beside it a roof that is steep to the north and gentle to the south, with a terrace
  [-424.1, 6475.5, { style: MODERN, walls: [BRICK], brick: 1, roof: 'hipped', pitch: 0.3, bend: 1, sheet: '#8d6f60', noPlant: 1 }],
  [-417.8, 6488.4, office(BRICK, { felt: '#5d5149', works: [{ at: [-435.6, 6480.8, -411, 6480.4, -411, 6498.2, -434.6, 6499.2], skin: ['landalaBrown', 'pinkSheet'], walls: 0.7, rise: 2.4, ridge: 0.33 }, { at: [-411, 6486.2, -399.8, 6485.6, -399.8, 6497.7, -411, 6498.2], skin: 'pinkSheet', walls: 0.7, rise: 2.4, ridge: 0 }] })],
  // Stores and works
  [-505.7, 6582.7, office(PALE, { works: [{ at: [-503, 6548.8, -498.8, 6615.8, -508.2, 6616.6, -512.6, 6549.4], skin: 'glass', walls: 0.8, rise: 0.8, ridge: 1 }] })], // the street of glass
  [-989.8, 6436.4, store(PALE)],
  [-148.6, 6658, { ...store(GREY), solar: { at: [[-105.6, 6610, -124.4, 6673.3, 8], [-97.8, 6612.2, -114.4, 6675.6, 5]] } }],
  ...all(store(PALE), [[-479.5, 6690.5], [-466.8, 6033.9], [-948.7, 6669], [-55.1, 6674.9]]),
  [-598.2, 6694.6, { ...store(PALE), felt: '#5f6265', works: [ // three dark fields, and pale sheet along the east
    { at: [-605.5, 6661.6, -570.3, 6661.6, -570.3, 6690, -605.5, 6690], skin: 'slate', walls: 0.15 }, { at: [-605.5, 6690.3, -570.3, 6690.3, -570.3, 6720.4, -605.5, 6720.4], skin: 'dark', walls: 0.15 },
    { at: [-569.8, 6673.2, -560.2, 6673.2, -560.2, 6720.5, -569.8, 6720.5], skin: 'light', walls: 0.15 }, { at: [-605.4, 6667, -599.3, 6667, -599.3, 6685, -605.4, 6685], skin: 'steel', walls: 2.2 },
    ...lights([2.2, 1.6], [[-579, 6664.8], [-579, 6673.4], [-579, 6682], [-579, 6689], [-597, 6682], [-597, 6689], [-595, 6698], [-577.3, 6698], [-595, 6712.5], [-577.3, 6712.5]]),
  ] }],
  ...all(store(GREY), [[-401.8, 6700.5], [-960.4, 6544.1], [-960.8, 6719.9]]),
  ...all(store(DARK), [[-302.2, 6711.3], [-521, 5996.6]]),
  ...all(hall(PALE), [[-613.2, 6546.3], [-951.5, 6582.5]]),
  ...all(hall(GREY), [[-967.9, 6113.4], [-404.6, 6604.1]]),
  [-919.3, 5747, hall(GREY, { felt: '#50585c', street: 1 })], // in the works yard under the rock
  ...all(hall(BLUE), [[-923.1, 6454.1], [-619.6, 6621.8]]),
]);
/** The kinds that are not in that list. */
const OTHER = {
  langebergHall: hall(PALE), langebergGrey: hall(GREY), langebergWhite: hall(WHITE), langebergShed: { style: PLAIN, walls: ['#9aa09f', '#b9bdb9', '#7c8384'], roof: 'flat' }, langebergHut: { style: PLAIN, walls: [BOARDS, '#6f5a48', '#8b7a62'] },
  // Homes in the wood under red tiles; what their walls are made of does not show from above
  langebergHome: { style: WOOD, walls: ['#8a3b2e', '#e6e3da'], roof: 'gabled', pitch: 0.6 },
  langebergSchool: { style: PLAIN, walls: [BOARDS], roof: 'gabled', pitch: 0.42, sheet: '#5f676c', noPlant: 1 }, langebergTiled: { style: PLAIN, walls: [SAND], roof: 'flat', felt: TILES },
};
export const LOOKS = { ...NAMED, ...OTHER };

const WOODED = [-1000, 4000, 0, 5800], SCHOOL = [-520, 6320, -430, 6385], WIDE = 58; // m2
const area = (r) => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += r[j] * r[i + 1] - r[i] * r[j + 1]; return Math.abs(a) / 200; };

/** Sets looks and roofs. Returns how many houses it found. */
export function settle(buildings) {
  let found = settleHouses(buildings, named, NAMED);
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const [x, z] = boxMiddle(b.r[0]), within = ([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1;
    if (!within([-1000, 4000, 0, 6750]) || within([-440, 5450, 0, 6390]) || b.c === 'carport') continue; // Eklanda and roofs on posts
    found++;
    const small = area(b.r[0]) < WIDE;
    if (within(WOODED)) { b.look = b.c === 'house' || b.c === 'detached' ? 'langebergHome' : 'langebergHut'; b.rs ??= 'gabled'; }
    else if (within(SCHOOL)) b.look = 'langebergSchool';
    else if (/^#c[0-9a-f]b0/.test(b.k ?? '') && !small) b.look = 'langebergTiled';
    else b.look = small ? 'langebergShed' : ['langebergHall', 'langebergGrey', 'langebergWhite'][Math.abs(Math.round(x + z)) % 3];
    if (LOOKS[b.look].roof === 'flat') { b.rs = 'flat'; if (LOOKS[b.look].felt) b.rc = LOOKS[b.look].felt; }
  }
  return found;
}
