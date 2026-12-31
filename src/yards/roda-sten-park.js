// The open ground round Röda Sten's art hall (T46), off the city's aerial photos of 2021 and 2025 (CC0), to about half a metre: asphalt round the house, reddish gravel south and west of it, the row of painted
// boulders between the two, the long wooden wall for spray paint (made for painting by Per Agélii, some 41 m long), the painted workshop, and what stands on the round concrete place and by it.
// What the things look like follows the photos in Jonsson and Tibbling Lingwall's thesis (SLU 2023, looked at only). Guesses: how high they are, which panels of the wall have a tooth, and what is painted on them.

const OVER_PATHS = 1.6; // dm: over the lane that the map draws between the house and the boulders, which is part of the same asphalt

/** The asphalt's edge from the promenade round the house and along the lane, a metre north of the boulders. */
const EDGE = [[-3912.4, 1998.5], [-3909.5, 2006], [-3905.6, 2013.5], [-3902.4, 2020.5], [-3899.2, 2027.5], [-3896, 2032.6], [-3892.6, 2034], [-3888.4, 2032.2], [-3880, 2027.4], [-3870, 2022], [-3860, 2016.8], [-3850, 2011.6], [-3841, 2007.4], [-3834, 2005.4]];
const APRON = [...EDGE, [-3831.5, 2003.6], [-3838.5, 2000.6], [-3847, 1988], [-3856, 1974.4], [-3872, 1981.4], [-3892, 1989], [-3911.5, 1996.6]];
const GRAVEL = [...EDGE.slice(0, -2), [-3843.8, 2012], [-3842.4, 2021], [-3840.8, 2030], [-3841.2, 2041], [-3843.2, 2049.6], [-3850, 2052], [-3857, 2055.4], [-3861.6, 2054], [-3862.4, 2048], [-3868, 2042.8], [-3875, 2040.6], [-3882, 2044], [-3890, 2050], [-3902, 2054], [-3912, 2051],
  [-3922, 2053], [-3931, 2059], [-3941, 2063], [-3951, 2071], [-3962, 2072], [-3974, 2067], [-3982.6, 2058.6], [-3971.3, 2044], [-3962.9, 2032.8], [-3953.2, 2020.3], [-3948.9, 2017.2], [-3915.2, 1999.9]];

/** For BESIDE in features/pitches.js: the later lies on top. */
export const RODA_STEN_GROUND = [['johannebergSetts', GRAVEL], ['playstone', APRON, null, OVER_PATHS]];
/** Nothing is planted or set out there by chance. */
export const RODA_STEN_KEPT = [GRAVEL, APRON];

/** The boulders, x and z. */
export const BOULDERS = [[-3924.7, 2011.6], [-3923, 2010.8], [-3921.2, 2010.1], [-3919.2, 2009.8], [-3917.2, 2010.1], [-3915.3, 2010.9], [-3913.5, 2011.8], [-3911.9, 2013.1], [-3910.3, 2014.3], [-3909.2, 2016.2], [-3908.5, 2018.4], [-3907.3, 2020.5], [-3906.5, 2022.2], [-3905.8, 2023.7], [-3905.1, 2025.3], [-3904.1, 2027.1], [-3903.4, 2028.7], [-3902.5, 2030.3], [-3901.7, 2032.1], [-3900.6, 2034], [-3898.9, 2035.6], [-3896.9, 2036.2], [-3894.9, 2036.9], [-3893, 2035.7], [-3891.4, 2034.7], [-3889.5, 2033.9], [-3887.7, 2032.8], [-3885.7, 2032], [-3883.8, 2030.7], [-3881.7, 2030], [-3880, 2029], [-3878, 2027.9], [-3875.9, 2027], [-3873.7, 2025.6], [-3871.6, 2024.8], [-3869.6, 2023.8], [-3867.7, 2021.8], [-3865.2, 2020.7], [-3861.5, 2019.1], [-3859.4, 2018], [-3857.6, 2017], [-3855.4, 2016.2], [-3853.4, 2015.1], [-3851, 2013.8], [-3848.9, 2013], [-3846.7, 2012], [-3844.7, 2011], [-3842.8, 2010.3], [-3840.8, 2008.9], [-3838.8, 2008.1], [-3836.9, 2007.4], [-3835.1, 2006.7], [-3833.2, 2006.8]];

/** The feet of the wall from its northern end on, one panel from each corner to the next. */
export const WALL = [[-3848.7, 2026.4], [-3848.5, 2030.6], [-3851.5, 2032.3], [-3853, 2035.3], [-3851, 2038.9], [-3845.4, 2040.9], [-3845.1, 2045], [-3849.1, 2049], [-3855.2, 2049.4], [-3858.4, 2052.7]];
export const WALL_HIGH = 2.4;
/** Teeth on it: panel, from where (0 to 1 along it) and to where, and at which of these it is highest. */
export const TEETH = [[0, 0, 0.62, 0], [3, 0, 1, 1], [4, 0, 0.5, 0.5]];
export const TOOTH_HIGH = 1.1;

/** Boxes on the ground: x, z, turned by, how long (along own x), wide and high. */
export const CONTAINERS = [[-3866, 2029, -0.31, 6.1, 2.4, 2.6], [-3868.3, 2036, -0.31, 6.1, 2.4, 2.6]];
export const SLATS = [-3867.1, 2032.5, -0.31, 5.2, 5.4]; // the roof of slats between them
export const MAST = [-3841.7, 2031.5];
export const TABLES = [[-3857.5, 2045.7, 0.6], [-3840, 2045.6, -1.2]];

/** The round concrete place: a pink ring round a stone in its middle, two concrete seats on feet, a longer one, a low rail and a steep wedge. */
export const PUCK = { x: -3921, z: 2077.1, pink: 2 };
export const LEDGES = [[-3912, 2075, 1.45, 1.8, 0.42, 0.42], [-3930, 2078.7, 1.45, 1.8, 0.42, 0.42], [-3918.5, 2086, 0.15, 2.4, 0.42, 0.42]]; // x, z, turned by, long, wide, high
export const RAIL = [-3926.5, 2076.3, -0.1, 2];
export const WEDGE = [-3929, 2086.5, 1.6, 2, 1.2, 1.1];
/** Wooden ramps with a curve at both ends, on the gravel east of it: x, z, turned by, how long (the way one rides), wide and high, and how long the curves are. */
export const RAMPS = [[-3847.9, 2069, -0.75, 7.6, 9, 1.3, 1.8], [-3840.6, 2073, -1.3, 6.4, 4.8, 0.9, 1.5]];
