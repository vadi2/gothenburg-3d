// Café Slätta Damm in Hisingsparken: its terrace, for features/shops/yard-cafes.js, read off the city's aerial photo of 2025 (CC0), x east and z south. The photo has white tables behind a railing and a red parasol.
// That it is a deck of wood is a guess: the ground falls 2 m across it. Three more tables stand outside the railing there, on asphalt; those are left out.
const AT = [-2238.5, -2926], ALONG = Math.PI + 0.143, TABLES = [[-2237.6, -2934.2], [-2235.2, -2934.3], [-2234.6, -2931.2], [-2235.2, -2928.4]], PARASOL = [-2237.2, -2931.6];
const uv = ([x, z]) => { const dx = x - AT[0], dz = z - AT[1]; return [dz * Math.sin(ALONG) - dx * Math.cos(ALONG), dx * Math.sin(ALONG) + dz * Math.cos(ALONG)]; }; // along the hut's northern wall, and away from it
export const SLATTA_DAMM_CAFE = { at: AT, along: ALONG, size: [7.2, 12], deck: [7.2, 9.6], gate: [0.3, 1.9], long: [[...uv(PARASOL), 1]], small: [], planters: [], four: TABLES.map(uv), tones: ['allWhite'] };
