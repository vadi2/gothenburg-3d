# Houses of several heights west of x -2600 (T48)

Twenty-two blocks that the map has as one outline with one height, though their parts differ by a floor or more: a low hall beside a high one was drawn as high as
half the tower. Cut by `pipeline/blocks/uneven_west.py`; the looks are in the file of each place, those of the works in `src/buildings/districts/gropegardsgatan.js`.

Sources, all from the City of Gothenburg's open data (CC0): the edges of roofs in the base map (`byggnad_l`), in metres above the sea, less the terrain model beside each
part; the aerial photos of 2017 to 2025. The photos lean a little, each year to another side, so they show strips of the walls, and shadows confirm the high parts.

| Place (x, z) | Parts, metres high | Seen | Assumed |
|---|---|---|---|
| **-3088,443** Eriksberg, behind the shipyard's halls | bar 37, house 14.2, terrace 2.5 | Pale sheet on the bar, its top floor set back on the long sides, one pale beige end wall; the house half white, half dark roof; planting beds on the terrace; an open yard between them, where the map had house | Balconies of the bar, walls of the house |
| **-3046,469**, **-3011,461** the houses east of it | 26 and 24.4, terrace between them 7.1 | | |
| **-3301,662** east of the dock | tower 36.8 and 31, long house 17.7, link 17.1 | White tower; red fronts on the balconies in the south-west, grey-brown ones in the east; a terrace on the lower part | |
| **-3359,978** by the dock | tower 40.1, slab 27.3 | Dark slate, pale window bands, pale roof | |
| **-3391,815**, **-3375,1049** by the dock | 24.2 and 21.5; 18.5 and 12.4 | | |
| **-3702,829** the plateau | north 11.6, south 8.6 | | |
| **-2615,538** by the rock at Sannegården | house 21, stair 20.8, base 3.4 | Red brown brick (2019, 2021), blue-grey roofs, a paved terrace on the base. A footbridge leads from the stair to a round lookout on the rock: not made | |
| **-2931,442** the shipyard's head office | west 9.1, east 16.1 | | |
| **-3221,-640** Kyrkbyn | tower 31, wing 3.4 | Red walls, low grey roof with a flat middle, balconies in the south; red sheet on the wing | That the red is brick |
| **-3526,-553** Kyrkbyn's library | 7.8, 5.1, link 2.9 | Dark grey roofs | |
| **-3859,-1839**, **-3871,-2126** Långströmsgatan | 15.6 with a north end of 23.8; 17.9 with one of 22 | | |
| **-2941,-36** Övre Eriksberg | four of about 11.5 that step up the slope, the roofs at 19 to 25 m | | |
| **-3839,-2593** Länsmansgården | slab 15.6, hall 4.6 | White hipped roof on the hall | |
| **-2731,-2738** school | 11.8, hall 7.6 | Pale roofs. The terrain model has the old house in it here: counted from the ground around | |
| **-2829,-2572** two halls | 3.4 and 7.1 | Green-grey roof on the higher | |
| **-3042,-2450** school | 6.3 beside 2.6 | Red walls, blue-grey sheet, both ridged | |
| **-2896,-893** offices at Gropegårdsgatan | 25.9, 21.3, 18.5 round a deep yard | Pale fronts with rows of windows in the south, red-brown rim and two rows of solar panels on the highest, coolers on the lowest (drawn as ordinary plant) | Walls of the other sides |
| **-2713,-807**, **-2713,-856** works | 7.7; 16.2 | Dark roof with stonecrop along both sides (not made); the higher was being built in 2025, brown roof | All walls |
| **-2714,-882** works | 12.6, strip 5.8 | White roof. The map had it up to 5 m too far south | All walls |
| **-2662,-484** works east of Säterigatan | 13.3, hall 4.8 | Dark roof, blue-grey roof | All walls |

Gone since, by the photo of 2025: three small houses inside or between the works at Gropegårdsgatan, and a box where a bridge crosses the street (`GONE` in `pipeline/ghosts.py`).

Left as they were: a few blocks where photo and roof edges did not agree or the step is small, and villas with a lower part.
