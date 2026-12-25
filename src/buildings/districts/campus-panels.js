// Solar panels on the roofs of Chalmers, and the rows of roof lights over the hall between the old wings of Vasa hospital, read off the city's aerial
// photo of 2025: [x, z, x, z, width], from the middle of one end of a field to the middle of the other, where they lie in the picture.
// `lean`: how far that house leans in the picture, metres east and south at its roof, read off its edge against the city's survey. `up`: how high they lie over the roof.
const FIELDS = {
  campusWest: { lean: [2.5, 5.5], up: 3.1, at: [[553.7, 1774.4, 557.6, 1782.2, 8], [560.5, 1788.5, 578.5, 1829.5, 9], [581.5, 1831, 589, 1844.5, 8.5]] },
  campusEast: { lean: [1.5, 3.5], at: [[602.5, 1824, 655, 1801, 6]] },
  schoolNorth: { lean: [-1.5, -3], at: [[631.5, 2263, 646.5, 2300, 10.5], [643, 2258, 657.5, 2293.5, 10.5]] },
  schoolSouth: { lean: [-1.5, -3.5], at: [[655.5, 2317, 670.5, 2350, 10.5], [668.5, 2313, 682, 2346, 13]] },
  schoolRow: { lean: [-1.5, -5], at: [[584, 2230, 629, 2211, 4.5], [599, 2214.5, 609, 2210.5, 5]] },
  schoolGlass: { lean: [-1, -4], at: [[549, 2148, 558, 2172, 3.4], [568.5, 2179, 573, 2177, 4], [575, 2170.5, 577.5, 2176.5, 3.5], [578.5, 2165, 583, 2174.5, 4], [584.5, 2166.5, 587.5, 2173, 4.5], [590, 2164, 593.5, 2171.5, 4.5], [593.5, 2158, 598, 2169, 4]] },
  courtSquare: { lean: [-1.5, -4.5], at: [[746.5, 2163.5, 772, 2152.5, 4.5], [706, 2183, 733.5, 2171, 4.5], [744.4, 2107.2, 747.8, 2114.4, 5], [750, 2118.9, 755.6, 2129.4, 5.5], [747.1, 2099.2, 759.9, 2126.4, 2.6]] },
};
/** A look with its panels, moved back by the lean. */
export function withPanels(look, name) {
  const { lean: [dx, dz], up = 0, at } = FIELDS[name];
  return { ...look, noPlant: 1, solar: { at: at.map(([x0, z0, x1, z1, wide]) => [x0 - dx, z0 - dz, x1 - dx, z1 - dz, wide, up]) } };
}

// Ten bands of glass between pale blinds, six metres apart, with a closed roof across the middle.
const band = (k, x, z) => [x + 2.68 * k, z + 6.12 * k, x + 17 + 2.68 * k, z - 7.2 + 6.12 * k, 2.3];
export const ROOF_LIGHTS = [...[-4, -3, -2, -1, 0].map((k) => band(k, 476, 1534.8)), ...[0, 1, 2, 3, 4].map((k) => band(k, 481.8, 1548.4))];
