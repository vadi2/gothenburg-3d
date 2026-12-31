# Street layout: what the data says and what the game draws

Survey of 24 December 2026: OpenStreetMap's tags, the kerb lines in the city's open base map and its aerial photo of 2025, against `roads.json`.
Lengths are for the whole city.

| Difference | How much | State |
|---|---|---|
| Signed foot and cycle paths were drawn as footpaths of 1.8 m | about 230 km: 113 km divided, 116 km shared | Done: `pipeline/cycle_paths.py` |
| Streets had one width per class, whatever was built | about 430 km now as wide as between their kerbs, 15 km one-way by their lanes | Done: `pipeline/street_widths.py`; the rest, about 100 km, has kerb lines on one side only, none, or an unlikely width |
| One-way carriageways with a single lane were as wide as two-way streets and had a line down the middle: Linnégatan 8 m each way for about 5.5 | many divided streets | Done: lanes from OpenStreetMap (`ln`), else from the width |
| The middle of a street lies off the middle between its kerbs | half of the streets by 0.2 to 0.6 m, a tenth of the one-way ones by 2 m and more | Done from 0.7 m up: `pipeline/street_middles.py` moves 59 km of streets by up to 4 m, with their corners, crossings and signals. Less than that stays: moving it bends a straight street more than anybody would see |
| Roundabouts and short links were two-way | 360 pieces | Done: `street_access.from_osm()`, but for one piece of the ring at Gropegårdsgatan (-2363,773), which lies too far from the map's; it also closes Bergslagsgatan to all but buses |
| Aisles of car parks in cellars, in houses and on roofs lay on the ground, through walls and over lawns | 33 aisles, 2 km | Done: `pipeline/around_houses.py` |
| Motorways and trunk roads had two lanes each way, three on parts of the E6 | 24 km have three to five | Done, 31 December: `pipeline/highway_lanes.py` takes the lanes from OpenStreetMap, `road_widths.py` the width (12, 16 and 18.5 m, measured on the photo at Gårda and below Strömmensberg). Open: long bridges and tunnels keep two; 5 km that have a single lane have two |
| Where a street goes on more than 2 m wider or narrower, a lane less for instance, its kerb makes a square step | 15 places (`tests/street-widths.mjs`) | Open: highways have slopes there (`road-taper.js`) |
| A street gets one width from junction to junction: bus bays and lay-bys were missing | 282 places, 9.5 km | Done: `pipeline/lay_bys.py` finds where the kerb steps back by 1.6 to 4.2 m over at least 14 m, and adds a piece of class `layby`, which overlaps its street. A few of them are the wide mouth of a car park |
| Single streets and paths that lie elsewhere on the aerial photo of 2025, or are not there | 26 places so far | `pipeline/seen_streets.py`, a list to add to |
| Meeting places of the on-demand minibus were drawn as bus stops with a shelter | 27 | Done: `pipeline/flex_stops.py` |
| Every street that OpenStreetMap says nothing about had pavements, also where garden walls and hedges stand at the kerb | 52 km of street side on 269 streets | Done: `pipeline/no_pavements.py` asks the survey. Where it finds no pavement and the map says yes or no, the map agrees over 93% of the length |
| The strip between the two directions of a street had pavements on both edges where the map says nothing, slabs over grass and barriers | 12 km of street side | Done: `between()` in `pipeline/no_pavements.py`, the same street within 25 m on the left. At about 165 places the strip is paved on the aerial photo of 2025, mostly by junctions, or has no photo (Mölndal): they are listed there (`PAVED_BETWEEN`) and stay as they were |
| South of z 4141 in Mölndal (x 500 to 3380) and by Gruvgatan (x -1480 to -950) streets were ribbons of one colour without pavements, and the bridges over the E6 and Mölndalsån were missing | 73 km of streets and paths | Done, 26 December: `pipeline/beyond_edge_streets.py molndal gruvgatan`, with the E6 as a real street. A guess: Gunnebogatan is 7.8 to 8 m wide on its bridge, for the city's photo ends before it |
| Pavements were 2.1 m wide everywhere outside the inner city, whatever was built | 277 km of street side measured, most of it about 1.5 m | Done: `pipeline/pavement_widths.py`, one width for each side from junction to junction. The pavement ends where a cycle path is drawn along a good part of it. The rest has no far edge in the survey, or one that jumps about, and keeps the 2.1 m |
| Busways and bus lanes with asphalt of their own were driveways, 4 m wide, for anybody | 40 km, 23 of them on tram tracks | Done: `pipeline/busways.py` marks them, and gives the 6 km that lie between kerbs their width, or less where the drawn line runs nearer to one of them. No buses drive there yet: `traffic.js` leaves out the class `service` |
| Lanes for both directions of about 3 m, between gardens and in the woods, were 6.5 m wide and had pavements | 22 pieces, 2 km; 7 km of pavement beside 55 pieces of up to 4 m | Done: `street_widths.py` took so little for a wrong measurement, and `no_pavements.py` needed a garden wall at the kerb. Where the map says anything about a side of such a lane, it has no pavement there for more than 90% of the length |
| Some edges of carriageways have no code in the survey (46 km), and were skipped: Linnégatan's eastern carriageway was 11 m wide for 5.5, for the tram's bed counted too | 109 pieces, 12 km; by 1 m and more on 63, 6.3 km. 17 pieces, 1.2 km, lay 0.8 to 1.5 m off the middle | Done: `Edges` in `street_widths.py` counts them, unless another line lies before them |
| Streets that have the right width but still lie 0.7 m and more off the middle: they kept their place because their width came from the walls, because the offset changes along the way, or because one wall stood in the way at one place | 252 pieces, 23 km | Done for 81 pieces, 10 km: `street_middles.py` measures the offset place by place, and only where the street is as wide as it usually is. 43 lay-bys went, which were only the strip between such a street and its kerb. The rest are mostly parking bays, tram beds and streets with kerbs at a few places only |
| Extra lanes before junctions and signals are missing | not measured | Open |
| Beyond the old edge, on the Brunnsbo hills and in Tuve, streets were bare ribbons without kerbs, pavements or drives | 1,030 streets and paths, 15.4 km of them small streets | Done: six more strips in `pipeline/beyond_edge_streets.py`. It reads the survey's own hedges, walls and fences there, which `plot-edges.json` mostly lacks: 5.4 km of those small streets have no pavement, for 3.1 km without them (four streets checked on the aerial photo). The two streets by Scholandersgatan (-1965,-2740) are still ribbons. A kerb without a measured back edge of a pavement proves nothing: of the street sides where that is so and the map says yes or no, it says no on about a third |
| Farther out, beyond the height grid, real houses stood on open lawn: only the larger streets were drawn | 284 km of small streets and drives, 482 km of paths and walks | Done in the whole north, from Helgered over Tuve, Hökälla, Hisingsbacka and Backa to Kortedala, Bergsjön and Utby; at Mistralen; and in the south from Hagen over Tynnered, Järnbrott and Eklanda to Mölndal, with the woods of Änggårdsbergen: `LIVED` in `pipeline/build_outskirts.py`, lines added by `far_streets.py`. They have no pavements. The map's aisles and walks are left out where someone traced the bays or the walks off the photo |

How complete OpenStreetMap is here, by length: `lanes` on 82% of secondary, 67% of tertiary, 28% of unclassified and 7% of residential
streets. Parking is tagged on both sides of 54% of the secondary streets. So lanes can be read from the tags on the main streets only;
the kerb lines have to give the width elsewhere.

## Sources

`python -I pipeline/extract_layout.py data-raw` writes two files (needs `osmium`, `pyshp` and `numpy`):

- `osm_ways.json`: ways with all their tags, which Overture leaves out.
- `kerbs.json`: the lines of `kommunikation.shp` in the base map (CC0). They agree with the aerial photo to about 0.3 m. By the first four
  digits of `obkod`: 3066 edge of a carriageway, 3071 of a footpath, 3072 of a cycle path. Probably 3067 is a traffic island and 3068 a car
  park or yard: guessed from the map, not documented. 1611 lines have none (`0`): edges of carriageways, by the aerial photo
  of 2025, but not where a bay or a path lies before them.

## Streets in `roads.json`

`w` is the width between the kerbs in decimetres, with kerbside parking in it but not the bays that the game paves itself. Without kerbs it comes
from the lanes, or from the piece before; a bridge has that of the street that it carries on. No `w`: unknown, or within 0.4 m of the usual width. `ln` is the number of lanes of both directions together,
missing in a two-way street with two, and wherever OpenStreetMap does not say. `laneCount(s)` in `src/core/road-width.js` gives it, or a guess from the width, to lines and traffic.

`np` says where a side has no pavement, `pv` how wide the pavements are: [left, right] in decimetres from the asphalt to the back, kerb included, 0 if not measured.

A `service` with `no: 2` is for buses only, `ow` as for streets. With a `w` its kerbs are known; between it and a street right beside it is no pavement.

## Cycle paths in `roads.json`

`c: "cycleway"`, `w` in decimetres and `f`: 1 shared with walkers, 2 walkers on the left of the drawn direction, 3 on the right; without `f`
it is for bikes alone. `ow: 1` is one-way. The width is measured between the edge lines where both exist (177 km), otherwise the tag,
otherwise the city's handbook. The walkers' side is **not** in any source: it is taken to be the one away from the nearest street, so
correct single paths by hand where a photo shows the opposite. `dividedPath(s)` and `cycleLines(s)` in `src/core/road-width.js` give the
two halves and the lines.

Handbook widths: shared 3.0 m, at least 4 m where many go; divided 2.0 m for walking and 2.4 to 3.0 m for riding; one-way 1.6 to 3.0 m;
a painted lane 1.75 m. Centre line: dashes of 1 m with gaps of 3 m.
