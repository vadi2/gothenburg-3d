// What stands on the flat roofs of Munkebäckstorget and of the shops by Munkebäcks allé, off the city's aerial photo of 2025; heights are judged by the shadows.
const light = (x, z) => ({ at: [x - 1.1, z - 0.1, x + 0.2, z + 1.5, x + 1.1, z + 0.1, x - 0.2, z - 1.5], skin: 'light', walls: 0.6 });

/** Two glass roofs over the shops, one like a tent, one low that stands out over the entrance from the square. */
export const CENTRE_ROOF = [
  { at: [3545.5, -1340.5, 3550, -1345.5, 3554.1, -1341.2, 3549.5, -1336.6], skin: 'glass', walls: 0.5, rise: 1.6 },
  { at: [3519.5, -1313.2, 3525.5, -1307.3, 3528, -1310, 3521.8, -1315.7], skin: 'glass', walls: 0.4, rise: 0.9 },
];
/** The plant room along the middle of the offices. */
export const OFFICE_ROOF = [{ at: [3371.9, -1810, 3376.4, -1804.8, 3361.7, -1792.5, 3357.5, -1797.7], skin: 'dark', walls: 3 }];
/** The store: a plant room with its fans, lights in pairs over the hall. */
export const STORE_ROOF = [
  { at: [3299, -1817, 3305.4, -1812.8, 3296.3, -1805.7, 3291, -1810.2], skin: 'dark', walls: 3 },
  { at: [3305.8, -1822.3, 3307.7, -1823.4, 3311.4, -1817, 3309.5, -1815.9], skin: 'pale', walls: 1.2 },
  ...[[3304.5, -1800.8], [3312.2, -1791.6], [3316.3, -1795.1], [3319.8, -1782.3], [3323.7, -1785.6], [3328.2, -1772.2], [3332.1, -1775.5]].map(([x, z]) => light(x, z)),
];
/** The garden on the roof of the shops at the south end of Nya Munkebäck: paved, with raised beds along its edges. */
export const DECK = [[3506.9, -1418.6, 3514.8, -1418.6, 3518, -1414.8, 3506.9, -1414.6], [3511.2, -1430.4, 3522.8, -1431.4, 3522.8, -1429, 3511.6, -1426.6], [3522.2, -1423.2, 3524.4, -1422.4, 3524.4, -1419, 3522.8, -1419.2]]
  .map((at) => ({ at, skin: 'moss', walls: 0.6 }));
