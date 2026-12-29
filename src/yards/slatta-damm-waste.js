// Where the residents of three yard blocks of Bjurslätt leave their waste (T73): containers in the ground at the south gates, of which only the columns to throw it in show.
// After the city's aerial photo of 2025, to about 0.3 m. Seen: their places, which are narrow and which wide, the pale fronts, the paving. Their height is a guess from the shadows.

/** For BESIDE in features/pitches.js: the paving under them, up to the path along the street. */
export const WASTE_GROUND = [
  [[-2294, -2418.6], [-2284.6, -2418.6], [-2284.6, -2410.7], [-2294, -2411.6]],
  [[-2211.4, -2411], [-2202, -2411], [-2202, -2402.4], [-2211.4, -2403.3]],
  [[-2130.5, -2402.8], [-2121.2, -2402.8], [-2121.2, -2394.4], [-2130.5, -2395.3]],
].map((ring) => ['stone', ring]);

/** The columns, [x, z] on their middle in metres; their hatches face the street, south. */
export const NARROW = [
  [-2292.6, -2416.1], [-2290.7, -2416.1], [-2289, -2416.1], [-2287.3, -2416.1], [-2292.7, -2413.4],
  [-2209.5, -2408.5], [-2207.9, -2408.5], [-2206.2, -2408.5], [-2204.7, -2408.5], [-2210, -2405.3],
  [-2128.5, -2400.3], [-2126.9, -2400.3], [-2125.3, -2400.3], [-2123.8, -2400.3], [-2129.2, -2397.6],
];
export const WIDE = [
  [-2285.9, -2416.1], [-2290.7, -2413.2], [-2288.4, -2413.2], [-2286, -2413.2],
  [-2203.1, -2408.1], [-2208.2, -2405.2], [-2205.8, -2405.2], [-2203.5, -2405.2],
  [-2122.1, -2400.3], [-2127.3, -2397.4], [-2124.9, -2397.4], [-2122.6, -2397.4],
];
