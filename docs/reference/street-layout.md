# Street layout: what the data says and what the game draws

Survey of 24 December 2026: OpenStreetMap's tags, the kerb lines in the city's open base map and its aerial photo of 2025, against `roads.json`.
Lengths are for the whole city.

| Difference | How much | State |
|---|---|---|
| Signed foot and cycle paths were drawn as footpaths of 1.8 m | about 230 km: 113 km divided, 116 km shared | Done: `pipeline/cycle_paths.py` |
| Streets have one width per class, whatever was built | every street without `w` | Open |
| One-way carriageways with a single lane are as wide as two-way streets and have a centre line: Linnégatan 8 m each way, Avenyn 6.5 m where about 5 m lies between the kerbs | most divided streets | Open |

How complete OpenStreetMap is here, by length: `lanes` on 82% of secondary, 67% of tertiary, 28% of unclassified and 7% of residential
streets. Parking is tagged on both sides of 54% of the secondary streets. So lanes can be read from the tags on the main streets only;
the kerb lines have to give the width elsewhere.

## Sources

`python -I pipeline/extract_layout.py data-raw` writes two files (needs `osmium`, `pyshp` and `numpy`):

- `osm_ways.json`: ways with all their tags, which Overture leaves out.
- `kerbs.json`: the lines of `kommunikation.shp` in the base map (CC0). They agree with the aerial photo to about 0.3 m. By the first four
  digits of `obkod`: 3066 edge of a carriageway, 3071 of a footpath, 3072 of a cycle path. Probably 3067 is a traffic island and 3068 a car
  park or yard: guessed from the map, not documented.

## Cycle paths in `roads.json`

`c: "cycleway"`, `w` in decimetres and `f`: 1 shared with walkers, 2 walkers on the left of the drawn direction, 3 on the right; without `f`
it is for bikes alone. `ow: 1` is one-way. The width is measured between the edge lines where both exist (177 km), otherwise the tag,
otherwise the city's handbook. The walkers' side is **not** in any source: it is taken to be the one away from the nearest street, so
correct single paths by hand where a photo shows the opposite. `dividedPath(s)` and `cycleLines(s)` in `src/core/road-width.js` give the
two halves and the lines.

Handbook widths: shared 3.0 m, at least 4 m where many go; divided 2.0 m for walking and 2.4 to 3.0 m for riding; one-way 1.6 to 3.0 m;
a painted lane 1.75 m. Centre line: dashes of 1 m with gaps of 3 m.
