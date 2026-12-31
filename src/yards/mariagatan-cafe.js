// The café's tables round Mariagatan's corner (T39), for features/shops/yard-cafes.js: long and blue on photo [mariagatan-corner] in docs/reference/photos.md. Where they stand is read off the city's
// aerial photo of 2025 (CC0), to about half a metre; which way each is turned is a guess: along the long wall. The tables along the front itself come with the shop: features/shops/catalog.js.
const AT = [-2977.9, 2514.8], ALONG = 0.848; // along the long wall; u from the crossing to the south-west, v from the wall towards the tram
const TABLES = [[-2980.7, 2516.2], [-2981.7, 2518.2], [-2978.5, 2517.3], [-2976.8, 2519], [-2975.8, 2521.2], [-2978.2, 2522.9], [-2979.8, 2520.4], [-2982.6, 2525.2], [-2981.4, 2527.3], [-2984.4, 2529.3], [-2979.3, 2530.7]];
const place = ([x, z]) => { const dx = x - AT[0], dz = z - AT[1], s = Math.sin(ALONG), c = Math.cos(ALONG); return [dz * s - dx * c, dx * s + dz * c]; };
export const MARIAGATAN_CAFE = { at: AT, along: ALONG, size: [18, 10], long: TABLES.map(place), small: [], planters: [], paint: '#2c5c8e' };
