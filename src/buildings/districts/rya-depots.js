// The halls, workshops and offices among the oil depots of Rya, x -5712 to -5012, z 905 to 1800, in the port west of them, north of that, and what was left in the east (T61). Outlines and eaves are the city's survey (pipeline/far/rya-depots.json, rya-port.json, rya-halls.json, rya-rest.json), the colours of the roofs its aerial photo of 2025;
// the walls are a guess, drawn by lot from what works of this kind are built of: sheet in white, grey and blue, concrete, and some brick. Only the few houses named here have a look of their own.
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import { signedArea } from '../shapes.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';

const AREAS = [[-5712, 905, -5012, 1802], [-6592, 905, -5712, 2100], [-6592, 290, -5712, 905], [-5012, 1500, -4940, 1660], [-4500, 465, -4225, 985]]; // the depots, the port west of them, the halls north of that, and what was left in the east
const WHITE = '#e0e1dd', PALE = '#cdd0cc', GREY = '#a2abaf', BLUE = '#8799a4', CONCRETE = '#b5b1a7', BRICK = '#8a5a48', YELLOW = '#c3a676';
const sheet = (wall, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', ...more }), office = (wall, brick) => ({ style: LAMELLA, walls: [wall], brick, plain: 1, roof: 'flat', stack: 0, grounded: 1 });

const shed = (wall) => ({ style: PLAIN, plain: 1, walls: [wall], brick: 0, roof: 'flat' }); // pump houses, stores and garages, not the red boards of a garden
const tower = (wall, to, every = 2.9) => ({ ...shed(wall), art: [{ kind: 'quaygates', to, leaf: '#7d868a', every, min: 2.5 }] }); // from 6 m on a shed gets no door of the game's own, see isLow(); `to`: a wall with nothing before it, [east, north]
const store = (docks, more, min = 30) => sheet(WHITE, { cap: '#e4e8e8', hall: 1, art: docks.map((to) => ({ kind: 'quaygates', to, leaf: '#c9cdcc', every: 4.4, min })), ...more }); // a great hall for goods, gates for lorries side by side on the walls of `min` m and more that look to `docks`, [east, north]

const RULE = {
  ryaDepotWhite: sheet(WHITE, { cap: WHITE }), ryaDepotPale: sheet(PALE), ryaDepotGrey: sheet(GREY), ryaDepotBlue: sheet(BLUE), ryaDepotConcrete: sheet(CONCRETE), ryaDepotBrick: { ...sheet(BRICK), brick: 1 },
  ryaDepotShedPale: shed(PALE), ryaDepotShedGrey: shed(GREY), ryaDepotShedBlue: shed(BLUE), ryaDepotShedConcrete: shed(CONCRETE),
  ryaDepotHall: sheet(PALE, { hall: 1 }), ryaDepotHallGrey: sheet(GREY, { hall: 1 }), // one high room
};
const SHOPS = ['ryaDepotPale', 'ryaDepotGrey', 'ryaDepotBlue', 'ryaDepotConcrete', 'ryaDepotPale', 'ryaDepotBrick'], SHEDS = ['ryaDepotShedPale', 'ryaDepotShedGrey', 'ryaDepotShedBlue', 'ryaDepotShedConcrete'], HALLS = ['ryaDepotHall', 'ryaDepotHallGrey'], HALL = 800; // m2 at least

/** x and z of the middle, the look. */
const { LOOKS: OWN, named } = nameLooks('ryaDepots', [
  [-5260.9, 1096.3, office(YELLOW, 1)], // the office by the crossing, under dark felt
  [-5597.9, 1240, office(PALE, 0)], [-5168, 1751, office(BRICK, 1)], // the offices of the depots
  ...[[-6169.3, 1426.9], [-6173.1, 1438.3, [0.3, 0.95]], [-6180.1, 1448.1]].map(([x, z, ridge]) => [x, z, { ...office(PALE, 0), roof: 'gabled', pitch: 0.3, sheet: '#8a817a', ...(ridge && { ridge }) }]), // the office of the car terminal: two wings and what joins them
  [-6232.1, 1428.6, sheet(WHITE, { cap: '#e4e8e8', hall: 1 })], // the white end of the long hall beside it
  [-5118.8, 1027, tower(PALE, [0.47, -0.88])], [-5157.7, 1271.8, tower(PALE, [-0.1, 1])], [-5157.3, 1275.7, tower(PALE, [1, 0.07], 1.5)], [-5518.7, 1644.2, tower(GREY, [0.85, -0.53])], [-5372, 1699.5, tower(CONCRETE, [0, -1])], [-6156.3, 1001.9, tower(GREY, [0.06, -1], 2)], // sheds as high as a house
  [-6204.2, 539.5, store([[-1, -0.09]], { solar: { at: [[-6235, 595.5, -6197, 592.5, 18], [-6194, 592, -6155, 589, 18]] } })], [-6492.55, 760.7, store([[0.96, 0.26]], {}, 60)], [-6436.8, 673, store([[-0.27, 0.96]])], [-6554.3, 563.3, store([[0.96, 0.28]])], // the halls for goods, where they are loaded
  [-6454.3, 508.4, office('#6d7678', 0)], [-6444.4, 526, office('#6d7678', 0)], [-6294.8, 700.8, office(PALE, 0)], [-6271.3, 730.1, sheet(PALE, { hall: 1 })], // the lorry drivers' house, and where lorries are weighed and looked through
  ...[[-4457, 700.3], [-4471, 731], [-4455.5, 731.3], [-4487.3, 699.6], [-4442.3, 667.4], [-4456.2, 660.4], [-4430.1, 648.9]].map(([x, z]) => [x, z, { style: PLAIN, plain: 1, walls: ['#e6e8e5'], brick: 0, roof: 'gabled', pitch: 0.3, sheet: '#eef0ee' }]), // tents of white cloth
  [-4248.2, 632.3, sheet(PALE, { hall: 1 })], [-4267.8, 560.1, shed(GREY)], // the sports hall by the pitch, and a store beside it
  ...[[-5853.95, 1405.15, '#7f9099'], [-5842.1, 1414.2, '#d3dad8'], [-5818.55, 1413.95, '#8c6050'], [-5811.75, 1424, '#9e6e5a'], [-5835.2, 1451.65, '#6d7c86'], [-5828.95, 1431.8, '#4d5a62']].map(([x, z, felt]) => [x, z, sheet(GREY, { hall: 1, felt })]), // one hall in the port under six kinds of roof
  ...[[-5184.65, 1304.7, '#5d676c', GREY], [-5184.5, 1285.6, '#5d6b75', GREY], [-5170.95, 1300.75, '#d2d1c6', PALE], [-5158, 1293.35, '#6a747a', GREY], [-5183.3, 1319.1, '#c98a78', PALE], [-5182.1, 1335.7, '#53616b', GREY], [-5161.95, 1321.25, '#64727c', PALE]].map(([x, z, felt, wall]) => [x, z, sheet(wall, { hall: 1, felt })]), // the factory by the railway, built bit by bit
  [-5117.75, 1637.5, sheet(WHITE, { hall: 1, felt: '#edf0ef', cap: '#edf0ef' })], [-5112.5, 1696.65, sheet(GREY, { hall: 1, felt: '#75838b' })], // a white tent and a long hall beside the rails
  [-4529.75, 681.5, sheet(WHITE, { hall: 1, felt: '#e4e6e3', cap: '#e4e6e3', noPlant: 1 })], // the long white shed at the northern edge of the works
  [-5134.5, 1374, sheet('#a5583f', { felt: '#b9684c' })], [-5131, 1410, sheet('#a5583f', { felt: '#b9684c' })], // the two sheds by the railway under red sheet
]);
export const LOOKS = { ...RULE, ...OWN };

/** Gives every house here its look. Returns how many of the named ones it found. */
export function settle(buildings, chance) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    const small = b.c === 'garage' || b.c === 'annexe';
    if (b.look || b.mh || !small && (b.c !== 'industrial' || b.words !== 'flat')) continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (!AREAS.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1)) continue;
    const draw = (list) => list[Math.floor(chance(b) * list.length)];
    b.look = small ? draw(SHEDS) : parseInt((b.k ?? '#808080').slice(1, 3), 16) > 200 ? 'ryaDepotWhite' : draw(Math.abs(signedArea(b.r[0])) / 100 > HALL ? HALLS : SHOPS);
    b.rs = 'flat';
  }
  return found;
}
