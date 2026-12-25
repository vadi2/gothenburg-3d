// Ground beyond the map without a tree or a hedge, on the city's aerial photos of 2021 and 2025, where src/features/outskirts.js would make some up (T54).
// The outlines are those of pipeline/asphalt_yards.py, pipeline/lackareback_yards.py and delsjon-ground.js. x east, z south, in metres.
import { pointInRing, ringBounds } from '../core/geo.js';
import { DELSJON_GROUND } from './delsjon-ground.js';

const YARDS = [
  [[3289.8, 4413.3], [3301.5, 4406.3], [3326.0, 4416.8], [3338.9, 4436.7], [3350.5, 4439.0], [3358.7, 4442.5], [3364.5, 4451.9], [3376.8, 4460.0], [3355.8, 4461.8], [3353.4, 4455.9], [3356.4, 4448.4], [3351.7, 4444.6], [3347.6, 4449.8], [3320.8, 4462.1], [3312.0, 4460.0], [3308.5, 4450.7], [3289.3, 4416.8]], // the gravel car park, north
  [[3327.2, 4477.5], [3343.5, 4465.9], [3355.8, 4461.8], [3376.8, 4460.0], [3387.9, 4465.9], [3410.0, 4482.2], [3410.0, 4498.5], [3398.4, 4506.7], [3378.5, 4505.5], [3359.9, 4506.7], [3340.0, 4506.7]], // and south
  [[3912.8, 4370], [3919.6, 4366.5], [3926.8, 4382], [3918.7, 4386]], // the car park by the northern terrace
  [[3900.0, 4411.5], [3905.7, 4417.2], [3907.6, 4427.8], [3895.2, 4429.3], [3891.7, 4422.0], [3895.2, 4414.3]], // the playground
  [[4058, 464], [4067, 454], [4077, 456], [4083, 469], [4095.4, 470], [4095.4, 490], [4063, 490]], // Skatås, the depot in the wood
  [[4510, 969.5], [4512.6, 991.1], [4521.7, 991.1], [4531.8, 1010.1], [4545.7, 1024], [4555.9, 1038], [4571.1, 1060.8], [4561, 1079.8], [4552.1, 1079.8], [4543.2, 1067.1], [4534.3, 1048.1], [4533.1, 1038], [4539.4, 1035.4], [4522.9, 1007.6], [4510.3, 1007.6]], // the stores in the wood
  [[4153.5, 1718.7], [4165.8, 1713.3], [4182.6, 1708.7], [4187.2, 1712.6], [4192.1, 1736.3], [4178, 1714.9], [4170.7, 1720.5], [4175.3, 1727.9], [4165.5, 1734.8]], // the boat house, north
  [[4171.9, 1748.6], [4183.4, 1740.9], [4192.1, 1736.8], [4193.7, 1750.9], [4188, 1763.2], [4182.6, 1765]], // the boat house, south
  ...DELSJON_GROUND.map(([, ring]) => ring),
].map((ring) => { const xz = ring.flat(); return { xz, ...ringBounds(xz) }; });

/** Is x,z on one of them? */
export const isClear = (x, z) => YARDS.some((y) => x >= y.minx && x <= y.maxx && z >= y.minz && z <= y.maxz && pointInRing(x, z, y.xz));
