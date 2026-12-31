# Houses of several heights west of x -2600 (T48)

Twenty-one blocks that the map has as one outline with one height, though their parts differ by a floor or more, or step down a slope: a low hall beside a high one was drawn as high as
half the tower. Cut by `pipeline/blocks/uneven_west.py`; the looks are in the file of each place, those of the works in `src/buildings/districts/gropegardsgatan.js`.

Sources, all from the City of Gothenburg's open data (CC0): the edges of roofs in the base map (`byggnad_l`), in metres above the sea, less the terrain model beside each
part; the aerial photos of 2017 to 2025. The photos lean a little, each year to another side, so they show strips of the walls, and shadows confirm the high parts.

| Place (x, z) | Parts, metres high | Seen | Assumed |
|---|---|---|---|
| **-3088,443** Eriksberg, behind the shipyard's halls | bar 37, house 14.2, terrace 2.5 | Pale sheet on the bar, its top floor set back on the long sides (in the game on all four), one pale beige end wall; the house half white, half dark roof (white in the game); planting beds on the terrace; an open yard between them, where the map had house | Balconies of the bar, walls of the house |
| **-3046,469**, **-3011,461** the houses east of it | 26 and 24.4, terrace between them 7.1 | | |
| **-3301,662** east of the dock | tower 36.8 and 31, long house 17.7, link 17.1 | White tower; red fronts on the balconies in the south-west, grey-brown ones in the east; a terrace on the lower part | |
| **-3359,978** by the dock | tower 40.1, slab 27.3 | Dark slate, pale roof, pale window bands (not made) | |
| **-3391,815**, **-3375,1049** by the dock | 24.2 and 21.5; 18.5 and 12.4 | | |
| **-2615,538** by the rock at Sannegården | house 21, stair 20.8, base 3.4 | Red brown brick (2019, 2021), blue-grey roofs, a paved terrace on the base. A footbridge leads from the stair to a round lookout on the rock: not made | |
| **-2931,442** the shipyard's head office | west 9.1, east 16.1 | | |
| **-3526,-553** Kyrkbyn's library | 7.8, 5.1, link 2.9 | Dark grey roofs | |
| **-3859,-1839**, **-3871,-2126** Långströmsgatan | 15.6 with a north end of 23.8; 17.9 with one of 22 | | |
| **-2941,-36** Övre Eriksberg | four of about 11.5 that step up the slope, the roofs at 19 to 25 m | | |
| **-3839,-2593** Länsmansgården | slab 15.6, hall 4.6 | White hipped roof on the hall | |
| **-2731,-2738** school | 11.8, hall 7.6 | Pale roofs. The terrain model has the old house in it here: counted from the ground around | |
| **-2829,-2572** two halls | 3.4 and 7.1 | Green-grey roof on the higher | |
| **-3042,-2450** school | 6.3 beside 2.6 | Red walls, blue-grey sheet, both ridged | |
| **-2896,-893** offices at Gropegårdsgatan | 25.9, 21.3, 18.5 round a deep yard | Pale fronts with rows of windows in the south, red-brown rim and two rows of solar panels on the highest, coolers on the lowest (drawn as ordinary plant) | Walls of the other sides |
| **-2713,-807**, **-2713,-856** works | 7.7; 16.2 | Low storey under brown stonecrop with a dark storey set back on it (made: `SEDUM_ROOF`; its heights are guesses); the higher was being built in 2025, brown roof | All walls |
| **-2714,-882** works | 12.6, strip 5.8 | White roof. The map had it up to 5 m too far south | All walls |
| **-2662,-484** works east of Säterigatan | 14.6 in the east, 12.7 in the west (31.2 and 29.3 m over the sea in the base map), hall 4.8 | Dark roof in two levels, on the lower one a box of grey sheet and round white hoods (photo of 2025); blue-grey roof on the hall | All walls |
| **-2646,-340** small house south of the works | North part 3.8, south part 2.8 to the low edge of the roof | Two slopes of dark sheet, one behind the other, that both fall south: 14.6 m over the sea at the north edge, 11.7 m at the south edge | White walls, what it is used for, the height of the step between the slopes (half a metre, from its shadow) |

Gone since, by the photo of 2025: three small houses inside or between the works at Gropegårdsgatan, and a box where a bridge crosses the street (`GONE` in `pipeline/ghosts.py`).

Left as they were: the block at -3702,829 on the plateau, whose north half is 3 m higher (cut in two, its pale yard would turn to brick), a few blocks where photo and roof edges did not agree or the step is small, and villas with a lower part.

## Ten more, 25 December

Cut by `pipeline/blocks/wings_west.py`, from the same sources. Heights here are over the ground of the game, which is where the walls stand, so the roof edges come out where the city has them.

| Place (x, z) | Parts, metres high | Seen | Assumed |
|---|---|---|---|
| **-4482,-1645**, **-4458,-1750** Biskopsgården | two long houses round a yard each, 12.4 and 10.5; the game had one of 10 | Green-grey sheet, a step where they meet | |
| **-4078,-3149** Länsmansgården | 15.5, 13.5 and 12.4, a shop of 3.2 round the southern end; it was 6.1 all over | Orange tiles, hipped on the highest; cream walls (2017); red sheet on the shop | |
| **-4312,-707** Biskopsgården | 12.2 round two light wells, on a wider ground floor of 3.1; it was 3.6 all over | White roofs | Walls |
| **-2800,-2770** school | five wings: 10.6, 9.9, 7.5, 7.4, 4.7 | Tiles in five shades, mossy in the north-west | Walls |
| **-4304,-2916** by Länsmansgården | strips under one slope each: 8 in the east, 5.9, 3.1 in the west | The slopes, from the roof edges on both sides | The height of the middle strip, read from its shadow |
| **-2892,-1073** two halls | 3.8 and 3.4, moved about 3 m to the south; it was one | Green-grey sheet, low ridges lengthwise | Walls |
| **-2905,-1260** | house 6.5, shop 3.4 in front | Dark sheet; a white wall in the west; a terrace with a white edge on the shop. Two small additions on the roofs are not made | |
| **-2972,-1250** | house 6.2, shop round it and a store behind, 3.1 | Dark roof with a low ridge, white edge along the terrace towards the street | Walls |
| **-4147,51** | two halves, 3 and 2.9, that fall away from each other | Blue-grey and green-grey roof | |
| **-3916,-1409** Jättestensskolan | round hall 6.4, long wing 4.5 | | |

The slab at **-4274,-1660** on Långströmsgatan is 22.7 m to the roof edge, measured now; it had the height of its twin (20.9).
