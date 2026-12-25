# Slätta Damm on Hisingen (T73)

What the real houses look like, from x -2635 to -1070 and z -2545 to -2270. The outline is in `src/ui/map/districts.js`. All of Slätta Damm's houses are here; the row "In the game" says what is made.

**Sources.** City of Gothenburg, all CC0: the aerial photos of 2015 to 2025 (Ortofoto) and the building survey, which gives the drip edge of every roof with heights. Text only, no pictures taken: the city's programme for
the conservation of its cultural environment (Kulturhistoriskt värdefull bebyggelse, part 2, Tolered and Bjurslätt) for the years, architects and materials around Bjurslätts Torg.
The aerial photos lean, so strips of the southern walls show. No street-level photo was found for the bungalows or the row houses: windows, doors and gardens are assumed there.

## Rödklintsgatan: chained bungalows of 1956 to 1959

Twenty chains with 57 homes. One floor, no cellar, about 97 m² a home. In the game each chain was one crinkled house with one roof until T73 cut it (`pipeline/blocks/slatta_damm.py`).

| | Measured |
|---|---|
| Main house | 10 to 10.5 m along the chain, 11 m deep, eaves 2.8 to 2.9 m above the ground |
| Link | 5 to 6 m along the chain for one home (10.4 m at the eastern end of the row at (-1778,-2454)), 8.4 m deep, eaves 2.3 to 2.5 m; 4 m behind the main house on the side of the drive, 1.3 m further out on the garden side |
| Roof | Every part has its own ridge along the chain, slope about 0.33; concrete tiles, one chimney on each home, white verges |
| Colours | Each home has its own: dark grey, blue-grey, grey-brown, orange. The colour changes in the middle of a double link |
| Kinds | Thirteen pairs run north to south: main house, two links, main house. Seven rows run east to west: main house, link, main house, link. The longest (-1652,-2442) has two main houses back to back |
| Walls | The southern gables of 2021: nearly all white, some cream; the northern home at (-1750,-2374) red brick below a white gable |
| Additions | One at (-1824,-2365) and one at (-1809,-2364) in front of a link, on the drive; a room under its own ridge at (-1737,-2404); flat extensions at (-1764,-2377), (-1648,-2391), (-1682,-2422); a gabled one at (-1834,-2442) and solar panels at (-1804,-2427) and (-1707,-2427) (not made) |

Assumed: windows, doors, which part of a link is garage and which entrance, the cream tone of a chain.

## Nansensgatan: row houses, valued as built in 1962

Eight outlines in two rows north of Björlandavägen (-1838 to -1626, about -2315). Two floors, homes about 7.3 m wide and 11.8 m deep, four to an outline. Brick and boarded panels, concrete tiles in a new colour
from home to home, a white chimney on every second party wall. Garage and drive to the north; to the south a balcony with a pale front, about half as wide as the home, over the patio, with hedges or walls between the gardens.
In the game each outline was one plain cream house until T73 cut it (`pipeline/blocks/nansensgatan.py`).

Assumed: that the brick is yellow, the brown of the panels, every window, and that neighbours mirror each other. Not made: white chimneys, patios under plastic roofs.

## Bjurslätts Torg and round it

| Place (x, z) | Really | In the game |
|---|---|---|
| **-2388,-2446**, -2342,-2462 | Round the square: arcades, ground floor of natural stone, yellow brick above, bay windows, cornices with a profile; roof orange to the south, red-brown edges | Roofs nearly black: **to do** |
| Tower on the square | Yellow brick, nine floors, hipped roof of sheet, a cornice of brick | |
| **-2278,-2454**, -2223,-2446, -2140,-2438, -2079,-2431 | Angled blocks of three floors, hipped roofs of tiles, stone round the doors | |
| **-2053,-2517** to -2165,-2538 | Four point houses on Scholandersgatan: plaster, hipped tiled roofs, two pale chimneys at the ridge; the third (-2128,-2531) with new orange tiles and red dormers, one 3.6 m wide to the south, one each to the east and west | Dormers missing: **to do** |
| **-2114,-2365** Malmöhuset, 1951 | One of three houses built to compare ways of building: two halves of 38 m, one set back 6 m, yellow brick, steep tiles; six balconies of bare concrete to the south on each, 1.5 m deep; red chimneys in pairs on the northern slope, two pale stairwell heads | Made; the flat recesses in the roof behind the balconies are not |
| **-2199,-2373**, -2278,-2381 Stockholmshuset and Göteborgshuset, 1951 | Yellow roughcast, gabled roofs, eight small balconies to the south with railings of corrugated sheet; red chimneys in a row on the northern slope, six and eight of them | Made |
| **-1915,-2350**, -1987,-2357 | Slabs with three stairwells and long balconies to the south, at the first one in pairs under glass, with three wide caps of sheet by the ridge; the second has new orange tiles | Made without the glass; that the balconies of the second are as long is a guess, the photo shows none clearly |
| **-2044,-2365**, -2048,-2332 | A gabled roof with five pale dormers on each slope; six homes under pale sheet with four dark roof hatches | Made; the ends of the first are half hipped, here gabled |
| **-2354,-2388**, -2522,-2462 | A brown roof with two wide pale boxes to the north; a roof whose loft became flats, with six pale dormers on each slope, 2 to 5 m wide | Made |

Widths, places along the roof and colours in this table are read off the photo of 2025. Not known: how high the chimneys are, and every wall colour that the programme does not name.

## Low houses in the north and the villas

| Place (x, z) | Really | In the game |
|---|---|---|
| **-1674,-2532** to -1583,-2513 | Double houses under nearly flat pale grey roofs, about 3.5 m high, with a lower wing behind | |
| **-1440,-2516** to -1516,-2534 | One floor, brown roofs, white three-cornered roofs over the doors | |
| Ibsensgatan, Björnsonsgatan | Villas of the 1930s and 40s and later (no. 8 Björnsonsgatan 1939, no. 11 Ibsensgatan 1969); dark or orange tiles | Some red walls look wrong |
| **-1987,-2487** kindergarten | Hipped red tiles | |
