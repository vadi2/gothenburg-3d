// Liseberg's harbour: stone quays round a basin of Mölndalsån, whose banks are grass otherwise. x0, z0, x1, z1.
const BASIN = [1684, 1354, 1734, 1392];
export const inParkHarbour = (x, z) => x > BASIN[0] && z > BASIN[1] && x < BASIN[2] && z < BASIN[3];
