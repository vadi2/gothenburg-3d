// The terrace of the café by the animals in Slottsskogen (T60), read off the city's aerial photo of 2025 (CC0), x east and z south: reddish slabs south of the house and along its eastern wall, eleven tables for
// features/shops/yard-cafes.js. Their places are right to about a metre, how they look is a guess. Drawn by features/pitches.js.
export const ZOO_CAFE_GROUND = [['johannebergRed', [[-1851.2, 2561.1], [-1851.5, 2563.5], [-1847.5, 2564.5], [-1845.8, 2566.5], [-1845.4, 2568.3], [-1843.5, 2569.2], [-1840.5, 2570.5], [-1837, 2572], [-1834.8, 2574],
  [-1834.2, 2572], [-1834.7, 2568], [-1835.4, 2563], [-1836.4, 2560], [-1837.6, 2553], [-1839.8, 2548.5], [-1840.7, 2548.5], [-1838.9, 2558.4]]]];
const AT = [-1834.5, 2559], TABLES = [[-1849.7, 2563.2], [-1846.3, 2563.3], [-1843.5, 2562.5], [-1840.7, 2562], [-1838.3, 2561.5], [-1845, 2566], [-1842, 2563.9], [-1840, 2565.2], [-1842.2, 2568], [-1838.9, 2569], [-1837, 2565.3]];
export const ZOO_CAFE = { at: AT, along: 0, size: [17, 15], long: [], small: [], planters: [], four: TABLES.map(([x, z]) => [AT[0] - x, z - AT[1]]), tones: ['teak', 'white'] };
