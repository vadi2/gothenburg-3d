/** For yards of features/shops/yard-cafes.js: turns a place on the map, [x, z, ...], into how far it lies along the yard's wall and away from it, for a yard that begins `at` and is turned `along`. */
export const yardSpots = ([x0, z0], along) => ([x, z, ...rest]) => { const dx = x - x0, dz = z - z0, s = Math.sin(along), c = Math.cos(along); return [dz * s - dx * c, dx * s + dz * c, ...rest]; };
