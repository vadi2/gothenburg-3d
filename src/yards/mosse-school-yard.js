// The yards round the school by Svarte mosse in Norra Biskopsgården (T59), after the city's aerial photo of 2025 (CC0), to about half a metre: a small ball court, earth and gravel to climb on,
// a terrace of planks, rubber and gravel to play on. The asphalt under and between them: pipeline/asphalt_yards.py. Which sort each thing is was guessed from its shadow. See docs/reference/svarte-mosse.md.
import { onGround } from './skar-play.js';

const TURF = 0.9, HIGH = 1, HIGHER = 1.1, OVER_PATH = 1.6, PAINT = 0.12; // dm above the ground: just under the ball court, on the asphalt (which comes through what lies lower), what lies on that, and over the map's footways; m, a painted line

/** A painted line from a to b as an outline. */
function line([x0, z0], [x1, z1]) {
  const l = Math.hypot(x1 - x0, z1 - z0), u = ((x1 - x0) / l) * (PAINT / 2), v = ((z1 - z0) / l) * (PAINT / 2);
  return [[x0 - u + v, z0 - v - u], [x1 + u + v, z1 + v - u], [x1 + u - v, z1 + v + u], [x0 - u - v, z0 - v + u]];
}
/** A square of four fields for king: its middle and half a side, m, at the angle of the school's walls. */
function king(x, z, half) {
  const at = (i, j) => [x + (i * 0.988 - j * 0.154) * half, z + (i * 0.154 + j * 0.988) * half], line_ = (a, b, c, d) => line(at(a, b), at(c, d));
  return [line_(-1, -1, 1, -1), line_(1, -1, 1, 1), line_(1, 1, -1, 1), line_(-1, 1, -1, -1), line_(-1, 0, 1, 0), line_(0, -1, 0, 1)];
}

/** For BESIDE in features/pitches.js: surface, outline in metres, east and south, and dm above the ground. They lie on one another, and the later is seen. */
export const MOSSE_SCHOOL_GROUND = [
  // the small ball court: turf round it to the edge, in two pieces; the court itself with its lines is one of pipeline/far_pitches.py
  ['turf', [[-4491.6, -2156.8], [-4484.5, -2159], [-4482.95, -2153.85], [-4489.98, -2154.83], [-4491.65, -2142.95], [-4495.3, -2140.2], [-4492.4, -2149.3]], null, TURF],
  ['turf', [[-4484.5, -2159], [-4480.8, -2157.3], [-4482.4, -2142.7], [-4483.3, -2138.5], [-4495.3, -2140.2], [-4491.65, -2142.95], [-4484.62, -2141.97], [-4482.95, -2153.85]], null, TURF],
  // south of it bare earth between rocks, down to gravel by the wall
  ['mud', [[-4496.2, -2138.2], [-4468.9, -2136.4], [-4468.9, -2129.3], [-4475, -2126], [-4474.6, -2104.5], [-4475.6, -2096.8], [-4498, -2100.2], [-4499.9, -2103.5], [-4496.6, -2107.7], [-4494, -2111], [-4498.3, -2121], [-4496.2, -2126.8]]],
  ['greygravel', [[-4494, -2111], [-4484.5, -2114], [-4477, -2111.8], [-4476.2, -2107.7], [-4476, -2097], [-4496.9, -2100.2]], null, HIGH],
  ['straw', [[-4491, -2116.2], [-4487.5, -2118.6], [-4482.4, -2117.2], [-4483, -2114.6], [-4490, -2112.8]], null, HIGH],
  // the terrace before the low part of the school
  ['dust', [[-4474, -2123.5], [-4467.8, -2126.4], [-4462, -2124.3], [-4458.7, -2119.3], [-4460.3, -2112.7], [-4460.7, -2106], [-4465, -2104], [-4473.6, -2105.2]], null, HIGH],
  ['johannebergPlanks', [[-4473.6, -2122.8], [-4467.8, -2125.4], [-4466, -2110.6], [-4473.4, -2110.6]], null, HIGHER],
  // along the eastern side of the long house, by the wood
  ['dust', [[-4423.7, -2184.8], [-4416.2, -2183.5], [-4420, -2150.6], [-4425, -2150.6]], null, HIGH],
  ['bark', [[-4425.8, -2069.3], [-4418.7, -2067.3], [-4419.5, -2056], [-4431.4, -2054.8], [-4430, -2059]], null, HIGH],
  ['bark', [[-4430.7, -2088], [-4428.8, -2088], [-4430, -2070], [-4434.3, -2065], [-4435.6, -2069]], null, HIGH],
  ['concrete', [[-4434, -2025.5], [-4428.5, -2025], [-4431, -2007.5], [-4436, -2008]], null, HIGH], // broad steps down to the large ball court
  // the map's footway between the houses is no path of its own, all of it is one floor of asphalt
  ...[[[-4447.2, -2196], [-4449.7, -2162.5], [-4456.5, -2118.7], [-4459.4, -2100]], [[-4462.3, -2084], [-4467.5, -2054]]].map((way) => ['asphalt', [...way.map(([x, z]) => [x - 1.5, z]), ...way.map(([x, z]) => [x + 1.5, z]).reverse()], null, OVER_PATH]),
  // the school street under the bridge and on to the wall behind the arcade
  ['asphalt', [[-4473, -2069], [-4470, -2089], [-4466.5, -2099], [-4454.5, -2099], [-4457, -2086], [-4465.5, -2086], [-4468.5, -2069]], null, HIGH],
  ['asphalt', [[-4467.5, -2104.5], [-4463.8, -2104.5], [-4465, -2097], [-4467.5, -2097]], null, HIGH],
  // rubber: blue in the west, two shades of orange by the large ball court
  ['blue', [[-4503.4, -2057.7], [-4499.3, -2057.7], [-4498.3, -2050.2], [-4500.8, -2048.5]], null, HIGH],
  ['orange', [[-4422.8, -2048], [-4412, -2046.8], [-4412.4, -2041.8], [-4423.7, -2043.1]], null, HIGH],
  ['mustard', [[-4423.7, -2043.1], [-4407.8, -2041], [-4408.2, -2038], [-4424, -2040.6]], null, HIGH],
  ['dust', [[-4407.8, -2046], [-4396.2, -2043.5], [-4396.8, -2035.6], [-4408.2, -2038]], null, HIGH],
  ...[king(-4499.7, -2062.3, 2.2), king(-4412.4, -2064, 2), king(-4400, -2062.4, 2)].flat().map((ring) => ['painted', ring, null, HIGH]),
];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const PLACES = [
  [['nest', -4488.3, -2115.6, 0.3, 0.5, 3], ['tower', -4487.8, -2106.4, 0.2, 0.4, 0]], // the rings and boxes beside them are in the city's survey (plot-edges.json)
  [['bar', -4501, -2053.6, 1.4, 0.5, 1]],
  [['rocker', -4420, -2045.5, 0.4, 0.5, 2], ['rocker', -4416, -2044.9, 0.8, 0.4, 2], ['greenTable', -4404, -2044, 0.1, 0.5, 0], ['greenTable', -4399.4, -2042.6, 0.1, 0.6, 0]],
];
/** The same as places for placePlay(). */
export const mosseSchoolPlay = (ctx) => PLACES.map((things) => {
  const at = onGround(ctx, things), x = at.reduce((s, t) => s + t.x, 0) / at.length, z = at.reduce((s, t) => s + t.z, 0) / at.length;
  return { x, z, r: Math.max(...at.map((t) => Math.hypot(t.x - x, t.z - z))) + 4, edge: [], things: at };
});
