// Solar panels on the roofs of Chalmers, and the rows of roof lights over the hall between the old wings of Vasa hospital, read off the city's aerial
// photo of 2025: [x, z, x, z, width], from the middle of one end of a field to the middle of the other, where they lie in the picture.
// `lean`: how far that house leans in the picture, metres east and south at its roof, read off its edge against the city's survey.
const FIELDS = {
  sheetLab: { lean: [0.3, 3.7], at: [
    // The part to the north is lower and leans 2.2 m less; that is added here.
    [435.2, 1767.6, 443.2, 1784.6, 6.4], [444, 1768.2, 447.5, 1779.2, 3.5], [450, 1767.7, 456.5, 1779.7, 4], [455, 1760.7, 461, 1775.2, 8], [443.4, 1760.6, 460.4, 1753.6, 4.5], [463, 1767.2, 472, 1763.7, 9], [476, 1769.7, 478.5, 1765.2, 3.5],
    [467, 1756.2, 481, 1750.7, 7], [483, 1764.2, 492, 1759.7, 9], [499, 1752.7, 511.5, 1747.7, 5], [514.5, 1748.2, 516, 1759.7, 3.5],
    [455, 1812, 461, 1809.5, 7], [462.5, 1805.5, 470.5, 1825, 9.5], [469.5, 1803, 478, 1821, 5.5], [484.5, 1787, 497.5, 1821.5, 6], [492, 1785.5, 495, 1792, 6], [495.5, 1801, 501, 1799, 4], [499, 1804, 505, 1818.5, 8],
    [500.5, 1779.5, 507, 1797, 8], [507.5, 1798.5, 513.5, 1814, 7],
  ] },
  campusWest: { lean: [2.5, 5.5], at: [[565.5, 1800, 578.5, 1829.5, 9], [581.5, 1831, 589, 1844.5, 8.5]] },
  campusEast: { lean: [1.5, 3.5], at: [[602.5, 1824, 655, 1801, 6]] },
  campusFront: { lean: [1, 2.5], at: [[607, 1841.5, 664, 1814.5, 2.6]] },
  schoolNorth: { lean: [-1.5, -3], at: [[631.5, 2263, 646.5, 2300, 10.5], [643, 2258, 657.5, 2293.5, 10.5]] },
  schoolSouth: { lean: [-1.5, -3.5], at: [[655.5, 2317, 670.5, 2350, 10.5], [668.5, 2313, 682, 2346, 13]] },
  schoolRow: { lean: [-1.5, -5], at: [[584, 2230, 629, 2211, 4.5], [599, 2214.5, 609, 2210.5, 5]] },
  schoolGlass: { lean: [-1, -4], at: [[549, 2148, 558, 2172, 3.4], [568.5, 2179, 573, 2177, 4], [575, 2170.5, 577.5, 2176.5, 3.5], [578.5, 2165, 583, 2174.5, 4], [584.5, 2166.5, 587.5, 2173, 4.5], [590, 2164, 593.5, 2171.5, 4.5], [593.5, 2158, 598, 2169, 4]] },
  courtSquare: { lean: [-1.5, -4.5], at: [[746.5, 2163.5, 772, 2152.5, 4.5], [706, 2183, 733.5, 2171, 4.5]] },
};
/** A look with its panels, moved back by the lean. */
export function withPanels(look, name) {
  const { lean: [dx, dz], at } = FIELDS[name];
  return { ...look, noPlant: 1, solar: { at: at.map(([x0, z0, x1, z1, wide]) => [x0 - dx, z0 - dz, x1 - dx, z1 - dz, wide]) } };
}

// Ten bands of glass between pale blinds, six metres apart, with a closed roof across the middle.
const band = (k, x, z) => [x + 2.68 * k, z + 6.12 * k, x + 17 + 2.68 * k, z - 7.2 + 6.12 * k, 2.3];
export const ROOF_LIGHTS = [...[-4, -3, -2, -1, 0].map((k) => band(k, 476, 1534.8)), ...[0, 1, 2, 3, 4].map((k) => band(k, 481.8, 1548.4))];
