// The paved square inside the tram's loop at Wieselgrensplatsen (T46), read off the city's aerial photos of 2021 and 2025 (CC0) to about half a metre: one floor of reddish-grey paving from the lawn in the
// west to the platforms. The three bows of wall on it: yards/traced-fences.js. The loop's own bed: PAVED in features/track-beds.js.
const FLOOR = [[-1900.2, -1494.3], [-1898.2, -1502.5], [-1894.6, -1509], [-1888.4, -1513.9], [-1887.5, -1516], [-1880.5, -1519.3], [-1871.8, -1518.4], [-1851.8, -1513], [-1833, -1508.6], [-1828, -1507.4],
  [-1828, -1485.6], [-1851.8, -1479.2], [-1865.7, -1473.2], [-1872.7, -1469.6], [-1880.5, -1469.4], [-1886.4, -1471.6], [-1891.6, -1475.2], [-1896.6, -1481], [-1899.6, -1486.6]];
/** For BESIDE in features/pitches.js. */
export const WIESELGREN_GROUND = [['loopslab', FLOOR]];
/** Nothing is planted or set out there by chance. */
export const WIESELGREN_KEPT = [FLOOR];
