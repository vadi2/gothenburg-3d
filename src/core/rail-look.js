// A railway rail as seen from above, the same wherever it is drawn (roads.js, bridges.js, tunnel-mouths.js): foot and web brown with
// rust, and on top the narrow strip that the wheels keep bright (docs/reference/browser-finds.md). Tram rails lie flush in the street.
export const RAIL_COLOURS = { rust: '#4f4138', rail: '#aeaca8', siding: '#7d7067' }; // siding: seldom used, so its top is dull

/** Calls strip(m from the middle of the track, m half as wide, m above where a tram rail would lie, colour) for all there is to draw. */
export function railStrips(strip, siding = false) {
  for (const off of [-0.72, 0.72]) {
    strip(off, 0.075, 0, 'rust');
    strip(off, 0.034, 0.03, siding ? 'siding' : 'rail');
  }
}
