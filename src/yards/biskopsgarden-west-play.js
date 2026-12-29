// The activity court beside the football pitch at the western end of Biskopsgården (T66), after the city's aerial photo of 2025, to about half a metre: a running track in red and pink round
// a blue field with bars, a grey one and a green strip of obstacles; north of it a round plate in artificial grass. Which sort each thing on it is, is a guess. See docs/reference/biskopsgarden.md.
const round = (x, z, r) => Array.from({ length: 20 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 10), z + r * Math.sin((k * Math.PI) / 10)]);

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. They lie on one another, and the later is seen. */
export const COURT_GROUND = [
  ['turf', [[-4747.4, -110.8], [-4737, -111], [-4736.6, -103.2], [-4747.3, -103.2]]], ['palestone', round(-4742.6, -106.6, 2.5)],
  ['asphalt', [[-4759.5, -102.4], [-4736.6, -103.2], [-4735, -57], [-4757.4, -56.4]]],
  ['tartan', [[-4759.3, -100.8], [-4758.5, -101.6], [-4738.4, -102.5], [-4737.6, -101.7], [-4736.2, -59.2], [-4737, -58.4], [-4756.6, -57.7], [-4757.4, -58.5]]],
  ['pink', [[-4757.7, -100.9], [-4739, -101.4], [-4737.1, -59.1], [-4756.3, -58.6]]],
  ['sea', [[-4746, -100.2], [-4739.3, -100.5], [-4738.3, -60], [-4744, -59.8], [-4744.5, -84], [-4747, -84.6]]],
  ['asphalt', [[-4756, -79.6], [-4752, -79.6], [-4746.6, -84.4], [-4744.5, -84.1], [-4744, -59.8], [-4755.3, -59.5]]],
  ['ballcourt', [[-4756.7, -99.9], [-4745.9, -100.2], [-4745.4, -90.6], [-4746.8, -89], [-4746.6, -84.5], [-4749.9, -82.7], [-4752, -79.4], [-4756, -79.2]]],
];

/** What stands on it, for karralund-play.js. */
export const COURT_PLACES = [{
  things: [['bar', -4752.3, -96.7, 0, 0.4, 3], ['bar', -4748.3, -95.6, 1.5, 0.6, 3], ['bar', -4752.3, -91.2, 0, 0.5, 3], ['bar', -4748.4, -91.6, 0.8, 0.3, 3],
    ['logs', -4742, -96, 1.5, 0.5, 3], ['bar', -4742, -91.6, 0, 0.5, 3], ['logs', -4741.8, -87, 1.5, 0.4, 3], ['logs', -4741.8, -79, 1.5, 0.7, 3], ['logs', -4741.8, -73, 1.5, 0.3, 3]],
  edge: [],
}];
