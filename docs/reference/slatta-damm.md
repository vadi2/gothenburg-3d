# Slätta Damm on Hisingen (T73)

What the real houses look like, from x -2635 to -1070 and z -2545 to -2270. The outline is in `src/ui/map/districts.js`. All of Slätta Damm's houses are here; the row "In the game" says what is made.

**Sources.** City of Gothenburg, all CC0: the aerial photos of 2015 to 2025 (Ortofoto) and the building survey, which gives the drip edge of every roof with heights. Text only, no pictures taken: the city's programme for
the conservation of its cultural environment (Kulturhistoriskt värdefull bebyggelse, part 2, Tolered and Bjurslätt) for the years, architects and materials around Bjurslätts Torg.
The aerial photos lean: strips of the southern walls show in the one of 2021, of the northern walls in the one of 2025. No street-level photo was found for the bungalows or the row houses: windows, doors and gardens are assumed there.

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
| Additions | One at (-1824,-2365) and one at (-1809,-2364) in front of a link, on the drive; a room under its own ridge at (-1737,-2404); flat extensions at (-1764,-2377), (-1648,-2391), (-1682,-2422); a gabled one at (-1831,-2441); solar panels over the slope to the drive at (-1804,-2430); none at (-1707,-2427), as an earlier version of this list said: the photo of 2025 shows bare tiles there |

Assumed: windows, doors, which part of a link is garage and which entrance, the cream tone of a chain.

## Nansensgatan: row houses, valued as built in 1962

Eight outlines in two rows north of Björlandavägen (-1838 to -1626, about -2315). Two floors, homes about 7.3 m wide and 11.8 m deep, four to an outline. Brick and boarded panels, concrete tiles in a new colour
from home to home, a white chimney on every second party wall. Garage and drive to the north; to the south a balcony with a pale front, about half as wide as the home, over the patio, with hedges or walls between the gardens.
In the game each outline was one plain cream house until T73 cut it (`pipeline/blocks/nansensgatan.py`).

Assumed: that the brick is yellow, the brown of the panels, every window, and that neighbours mirror each other. Not made: white chimneys, patios under plastic roofs.

## Bjurslätts Torg and round it

The wooden houses of 1948 on Gamla Björlandavägen (-2474,-2322 to -2599,-2389) lie outside this outline. They have a row of red dormers along both slopes, which the game lacks.

| Place (x, z) | Really | In the game |
|---|---|---|
| **-2388,-2446**, -2342,-2462 | Round the square: arcades, ground floor of natural stone, yellow brick above, bay windows, cornices with a profile; brown roofs with orange edges, eight stacks along the southern house, a cap of sheet along the ridge of the eastern one | Made; without arcades, bay windows and cornices, and the edges are not orange |
| Tower on the square | Yellow brick, nine floors, hipped roof of sheet, a cornice of brick | |
| **-2278,-2454**, -2223,-2446, -2140,-2438, -2079,-2431 | Angled blocks of three floors, hipped roofs of tiles, stone round the doors; two rows of chimneys along each wing that runs north to south, one by the ridge, one to the side, and roof windows in pairs on both slopes; the wings from west to east have one wide pale chimney for each stairwell. Pale balconies in stacks on both sides of the stairwells: on the first three blocks to the west and on the southern walls, on the fourth only two at the south end of its street side, which has a small gable of pale sheet over each of its four entrances | Chimneys and roof windows made where the photo has them (`bjurslatt-tops.js`), and since then the balconies, the doors at the ends of the paths and the gables (`bjurslatt.js`); without the stone round the doors. A guess: the balconies on the first block's west side, which lies in shadow, the doors where no path shows, how high the gables are |
| -2289,-2415, -2206,-2407, -2126,-2399 | At the south gates of the first three angled blocks, on grey paving: nine columns over sunken waste containers at each, five narrow ones with a pale front and four wide blue-grey ones | Made (`src/yards/slatta-damm-waste.js`). Places, widths and paving off the photo; height, hatches and lids are a guess |
| **-2053,-2517** to -2165,-2538 | Four point houses on Scholandersgatan: plaster, hipped tiled roofs, two pale chimneys at the ridge; the third (-2128,-2531) with new orange tiles and red dormers, one 3.6 m wide to the south, one each to the east and west | Built: chimneys, dormers and roof windows where the photo has them (`bjurslatt-tops.js`) |
| **-2114,-2365** Malmöhuset, 1951 | One of three houses built to compare ways of building: two halves of 38 m, one set back 6 m, yellow brick, steep tiles; six balconies of bare concrete to the south on each, 1.5 m deep; red chimneys in pairs on the northern slope, two pale stairwell heads, two or three pale hatches low beside them | Made; the flat recesses in the roof behind the balconies are not |
| **-2199,-2373**, -2278,-2381 Stockholmshuset and Göteborgshuset, 1951 | Yellow roughcast, gabled roofs, eight small balconies to the south with railings of corrugated sheet; a row of chimneys on the northern slope, five red and one pale on the first, eight red on the second | Made |
| **-1915,-2350**, -1987,-2357 | Slabs with three stairwells and balconies to the south; at the first one they run on for 9 or 10 m by each stairwell, under glass, and three wide caps of sheet stand by the ridge; the second has new orange tiles | Made without the glass; the second gets six short balconies on each floor, a guess, for the photo shows none clearly |
| **-2044,-2365**, -2048,-2332 | A gabled roof with five pale dormers on each slope; six homes under pale sheet with four dark roof hatches | Made; the ends of the first are half hipped, here gabled |
| **-2354,-2388**, -2522,-2462 | A brown roof with two wide pale boxes to the north; a roof whose loft became flats, with six dormers under blue-grey sheet on each slope, 2 to 5 m wide: to the south in three pairs, to the north two pairs of wide ones and a narrow one at each end | Made |

Widths, places along the roof and colours in this table are read off the photo of 2025. Not known: how high the chimneys are, and every wall colour that the programme does not name.

## Low houses in the north and the villas

| Place (x, z) | Really | In the game |
|---|---|---|
| Solslättsvägen, **-1674,-2532** to -1583,-2513 | Seven houses under one slope of blue-grey sheet that rises from the street (3.2 m) to the garden (4.4 m), 10.3 m wide, a narrower part behind | Made |
| Gulmårevägen and Tomatvägen, **-1440,-2516** to -1505,-2537 | Ten houses of one floor, 11 by 12 m, brown tiles, the ridge along the street, white edges; a small white gable over a corner of the garden side; solar panels at (-1501,-2537) and (-1505,-2512) | Made; how steep the small gables are is estimated |
| Gulmårevägen's southern branch, **-1562,-2537** to -1536,-2497; (-1627,-2519) and (-1611,-2517) by Rödlöksvägen; (-1459,-2510) | Houses of two floors, eaves 5.8 m, a low ridge along the street: blue-grey sheet on the four west of the branch, grey or brown tiles on the others; the last one is two homes | Made |
| Between and behind them | Garages and sheds under flat grey roofs, eaves 2.5 to 3 m | Made |
| Ibsensgatan, Björnsonsgatan | Villas of the 1930s and 40s and later (no. 8 Björnsonsgatan 1939, no. 11 Ibsensgatan 1969); dark or orange tiles; mostly light walls | Roofs of 36, solar panels on 8, 22 light walls and 1 brown read off the photo of 2025; 42 annexes, garages and sheds added. See "The villas" |
| **-1987,-2487** kindergarten | Hipped red tiles, also on its outbuildings at (-1973,-2518) and (-2010,-2513) | Roofs made; walls and windows not seen |

Assumed on Gulmårevägen, Tomatvägen, Rödlöksvägen and Solslättsvägen: pale brick, brown panels, every window and door.

## North of Scholandersgatan, beyond the edge of the map

203 houses that were boxes until 25 December (208 since five slabs were cut in two), brought in by `pipeline/beyond_edge.py` (strips `slattadamm` and, for the two houses of T43, `scholandersgatan`), nearly all with measured eaves. Looks: `slatta-damm-north.js`; the first zigzag block and the point houses `bjurslatt.js`; west of x -2600 `biskopsgarden.js` (T48); terraced homes `gulmarevagen.js`.

| Place (x, z) | Really | In the game |
|---|---|---|
| **-2550,-2553**, -2611,-2595, -2669,-2645, -2705,-2698 | Zigzag blocks of three wings, orange-red tiles, a pink-red strip of wall under the eaves, like the one at -2480,-2516; balconies on the sides to the south-west and south-east only, and none on the south-east wall of the easternmost block, which has paved pads; one wide shaft on each wing, thin pipes along the northern eaves | Made in brick, by that strip. The pipes stand up to 3 m further in than on the photo, where the roof leans over its outline; where the doors are is a guess |
| **-2240,-2552**, -2201,-2545 | The two western ones of six plastered point houses (museum, page 352); the second has a roof terrace cut into its north slope | Made |
| **-2172,-2576**, -2239,-2588, -2724,-2598, -2682,-2561, -2187,-2625 | Slabs under a ridge, orange tiles, balconies on the long side, chimneys in a row north of the ridge; eight pale roof windows on the second. On -2724,-2598 three broad grey chimneys and two low strips of dormers by the ridge, on -2682,-2561 four chimneys and six small dormers near its northern eaves | Made; how many balconies is a guess |
| **-2091,-2560**, -1990,-2679, -2012,-2641, -2035,-2603, -2228,-2658 | Slabs of two parts, one stepped back about 3 m, each under a ridge of its own (`pipeline/blocks/slatta_damm_north.py`); solar panels along both parts of -2012,-2641 | Made |
| **-1943,-2765**, -1943,-2740; -1986,-2721, -1950,-2714 | Two long houses of two floors just outside the district, each in two parts with a step of about 3 m, brown-pink tiles, small brown vents on the slope away from the gardens; a shed beside each (aerial photo of 2025, eaves in the city's survey) | Made by T43 (strip `scholandersgatan`, `pipeline/blocks/scholandersgatan.py`); pale plaster, windows and doors are a guess |
| **-2275,-2675**, -2284,-2614 | Hipped, brown tiles | Made |
| **-1933,-2650**, -1955,-2611, -1977,-2573; -2489,-2706, -2453,-2698 | Square houses, hipped, two red chimneys on the first three, brown-pink tiles on the others | Made |
| **-1908,-2688** | Pensioners' home of the shipping line Transatlantic: red brick, hipped orange tiles, a glass lantern on top, chimneys clad in copper (museum, page 352) | Made; the lantern is a plain pale block |
| **-1810,-2620** | Estate of seven blocks, about 2000: dark blue-grey sheet, balconies; the longest is 78 m | Made; white walls are a guess |
| **-1692,-2607**, -1708,-2573 | School or preschool of one floor, white roofs | Made; walls a guess |
| **x -1660 to -1440, z -2705 to -2540** | 50 homes of two floors like those on Gulmårevägen, a garage between every two, a shed in every garden; solar panels on 12 of them; flat blue-grey rows round them, and one stepped block 100 m long at -1406,-2591 | Made; the walls of the flat-roofed ones are a guess |

Fronts, roofs, chimneys and panels are read off the photo of 2025. The villa at -1751,-2553 has a wing across the ridge and panels, as has its western garage; -1719,-2556 is a garage (class changed in `buildings.json`): eaves at 2.1 m, one plain ridge, a drive up to it; which side its doors are on is a guess. Not made: the glass roofs on the long block of the estate.

**The ground between them** (off the same photo, in `pipeline/asphalt_yards.py`, `pipeline/traced_bays.py` and `src/yards/slatta-damm-north-play.js`):
- Car parks: -2315,-2650 and south of it -2325,-2570 and -2294,-2558; on the estate -1804,-2672, -1760,-2680, -1718,-2700, -1838,-2605 and -1835,-2566, with single rows beside its street and cars end to end on the lane before the long block; the row of 90 m at -2740,-2580; bays and asphalt west of the school. 307 bays; the row in the shade at -1820,-2638 has none, only its asphalt. How many were taken in each row is counted on the photo, by `car_park_fill.py` but for two rows in deep shade (-1835,-2600; -1833,-2563), counted by eye. Rows of two bays are not in that list, so chance fills them.
- Play yards: slabs with pits of sand in the four bends of the zigzag, three yards between the long rows at -2000,-2645, one behind the bicycle store of the estate, two small ones at -2249,-2617, and at the school a paved court with a tower in the middle and four pits. Where a thing stands is seen; which sort it is, is often a guess.
- Not made: the low hedges round the pits at -1982,-2662 on the sides the survey lacks, the round bed in the slabs at -2572,-2588, the canopies for bicycles, the tables with benches.

## North of Gulmårevägen, beyond the old edge of the map
Outlines from Overture Maps, heights and slopes from the corners of the roofs in the city's survey, colours, porches and ground off the aerial photo of 2025; `pipeline/beyond_edge.py` (strip `gulmarevagen`), `src/buildings/districts/gulmarevagen-north.js`, `src/yards/slatta-damm-estate.js`. No photo from the street was found.

| Place (x, z) | Really | In the game |
|---|---|---|
| **-1558,-2852**, -1562,-2832, -1569,-2762, -1571,-2741; -1624,-2776, -1631,-2758; -1576,-2879, -1556,-2875; -1638,-2735, -1618,-2728, -1597,-2723 | Eleven homes under one slope of ribbed blue-grey sheet, 14 by 10 m: 2.7 m high at the street, 5.9 m at the garden (15 to 16 degrees). Before the low side a second, paler strip of roof about 2 m deep, as long as the house | Made. That the strip is an open porch on posts is a guess |
| **-1528,-2848** to -1540,-2754; -1521,-2869, -1506,-2712, -1518,-2733, -1539,-2732, -1576,-2720; -1589,-2861, -1598,-2842 | Houses of two floors, 16 by 10 m, roofs of 3 degrees; the last two 7 degrees, low towards the garden. Hedges divide the gardens behind the five in the middle in two, so two homes each | Made |
| **-1603,-2820**, -1566,-2810, -1613,-2794, -1571,-2784 | Four square houses round the crossing, two floors, 5 degrees, each pair falling away from the street between them | Made; that they hold flats, and their balconies, are a guess |
| **-1502,-2866** to -1479,-2724 | Row along the main road: eight houses of three floors, 10 degrees, low towards the road, with links of two floors; blue strips on the garden side | Made; the blue is drawn as the fronts of balconies |
| Between them | 26 garages, most joined to the house | Made; which way their gates face is seen by the drives and cars; how a gate looks is a guess |
| Three shared gardens | Gravel paths, growing beds, two pits of sand, a dry stream of gravel between lawns, cold frames, beds under dark nets; copper-brown (beech) hedges round nearly every garden | Made; hedges and walls from the survey. What grows is not known |
| **-1872,-2747** | House of 97 m in two parts along the wood, orange tiles, hipped at both ends, pale chimneys west of the ridge; two low stores north of it | Made; walls and balconies are a guess |
| **-1392,-2838** | Large flat-roofed workplace across the main road, dark felt, six fields of solar panels, car parks on two sides | Made, all as high as its middle; brick is a guess |
| x -1750 to -1525, z -2990 to -2740, and four houses at -1365,-2944 | Villas by the wood, and a yard with its house on the rock; -1651,-2921 and -1682,-2888 with orange tiles, solar panels on -1685,-2784 | Outlines, heights and colours; walls by the game's own rule |
| **-1704,-2730** | A meadow, though the map has a house | Taken away |

## The works by Tuvevägen, beyond the old edge of the map
x -1335 to -1000, z -3004 to -2642, behind the building market. Outlines from Overture Maps (seven of them cut into the parts the photo shows, `pipeline/blocks/tuve_works.py`), heights from the city's survey, roofs and yards off its aerial photo of 2025. `src/buildings/districts/tuve-works.js`, `src/yards/tuve-works-yard.js`, the asphalt in `pipeline/asphalt_yards.py`. No photo from the street was found, so walls, windows and gates are a guess except where a strip of the south wall shows.

| Place (x, z) | Really | In the game |
|---|---|---|
| **-1278,-2868** | Hall of 146 by 45 m, dark grey sheet, six rows of six roof lights across it, three groups of five vents along the west; three rows of parking west of it | Made |
| -1211,-2980 | Hall of 94 m, grey roof, pale red walls, eight roof lights and seven brown hoods in two rows, an orange tower on the south edge | Made |
| -1204,-2877 and -1182,-2925 | A haulier: pale turquoise roof with a white line along its ridge, and a grey one over cream walls; between them the largest yard, with lorries' boxes | Made; lorries are drawn as containers |
| -1088,-2897, -1061,-2889 | Dealer: pale green roof with a red and a white field; west of it two full rows of vans and cars. Two white halls | Made |
| **-1294,-2753** | Blue walls, solar panels in the south half, a dark wing in the south-east | Made |
| **-1076,-2721**, -1058,-2739 | An office of two square pavilions with a small one between: each roof folded along the diagonal from north-west to south-east, a thin pale wall across both high corners | Made; slopes from the survey, the height of the thin walls from their shadows |
| -1002,-2715 | Long hall, blue walls and roof edge, asphalt round it, stacks of timber in the south | Made |
| -1070,-2665 | Low ridges on three sides of a yard, dark, solar panels on their slopes | Made |
| The yards | Asphalt nearly everywhere, lawn only along the two streets and round the office; bare earth and heaps at -1120,-2753 | Made, with 284 cars where they stand on the photo. Eleven outlines of the map were containers, heaps and goods, not houses: left out |

**Places on the roofs:** the photo shows a roof up to 1.7 m north of its walls, more the higher it is; what stands on the roofs is set back by that. The hall at -997,-2908 lies across the border to T65's ground and is still two plain boxes.

**Colours:** a photo taken from the air under a blue sky makes grey sheet look bluish, and the game's own sky adds the same blue once more. The roofs are therefore greyer in the code than the pixels are.

## Both sides of Tuvevägen farther north
x -2000 to -1000, z -3450 to -3000: 165 houses in place of boxes (`pipeline/beyond_edge.py`, strip `tuvevagen`, and two at the north end of `gulmarevagen`). Outlines from Overture Maps, heights and lower parts from the city's survey, everything on the roofs and in the yards off the aerial photo of 2025.
- **Works:** 38 looks in `src/buildings/districts/tuvevagen-works.js`. West of the road a builders' yard, a workshop of two wings and a dealer in machines with a low office under a folded roof. East of it a shop with an annexe the map lacks, a hall 100 m long with a red north end, four low houses behind it. By the slanting street a brick goods station, a depot with containers up to three high, and seven long workshops.
- **A shell of bare concrete** at -1425,-3017: walls and a floor without a roof, one floor high, rubble round it. The survey has no roof there; the 3 m are a guess, and the game closes it with a flat roof.
- **Nineteen outlines left out** (`GONE`): containers, heaps, lorries and parked goods the map took for houses. **Ten houses added** (`pipeline/missing_houses.json`): the annexe, a villa at -1742,-3323, garages and sheds, all with a roof in the survey.
- **Yards:** `src/yards/tuvevagen-works-yard.js` (284 cars, 522 containers, skips, packs), asphalt in `pipeline/asphalt_yards.py`. No bays are painted there. Machines of the dealer are drawn as skips.
- **Villas** on the rock: walls by the game's own rule. For 18 houses the shape of the roof is read off the photo (`tuvevagen-villas.js`). The red villa on the wooded hill at -1275,-3086 has a turret, which is not built.
- **The photo leans both ways here:** up to z about -3280 roofs lie north of their walls (3 m at a height of 5 to 10 m), beyond that south of them (3 m at 10 m). The fourth value in `HALLS` puts that right.
- **Guessed:** walls other than the southern ones, doors, gates and windows.

## The villas on the hill in Tuve
x -3250 to -2000, z -3565 to -3200: 191 houses in place of boxes (`pipeline/beyond_edge.py`, strip `tuvevillas`): villas and their garages, sheds and porches. The height grid of the city ends at z -3568: a house beyond that stands on the wrong ground if it is in `buildings.json`, so what comes farther north belongs in `far-houses.json`.

- **Outlines:** Overture Maps has the villas as plain rectangles that lie 1 to 6 m beside the real ones. They stand on the roof edges of the city's survey now, bays and steps included; some 45 garages, sheds and lower parts that Overture lacks come from there too (`from_survey()`).
  Outlines of garages that fit stayed Overture's.
- **Heights:** measured for 180. Sheds and garages count from 1 m up (1.8 m in the rest of the city): many here are dug into the slope. The other 11 are lower still or have no survey: they get 2.5 m. The garage at -3000,-3268 was 7.5 m high in the map; it gets the 2.7 m of the game's other garages, which puts its edge some 3 to 4 m above the lowest corner of its ground, where the survey has 3.6 m.
- **Roofs:** shapes and colours off the aerial photo of 2025. Hip or gable is plain to see where one slope lies in the shade; for some 15 dark felt roofs it is a guess, and how steep they are is a guess for all.
- **Left out, though the maps have them:** a lawn on a high wall at -3207,-3429, terraces and glass over them at -3239,-3319, -3074,-3274, -2941,-3299 and -2976,-3348, a covered pool at -3030,-3530 and a stack of wood at -3192,-3202.
- **Guessed:** all walls, doors and windows.

## The slabs and square houses below the wood

x -2600 to -2230, z -2850 to -2712: 10 houses in place of boxes (`pipeline/beyond_edge.py`, strip `tuveslabs`; looks in `slatta-damm-north.js`). Five slabs with hipped ends, two of them in two steps, and two square houses; with two more of my square ones and T43's four
in the west they are one group, all under brown-pink tiles. East of them a slab under orange tiles, a long row of garages, and a wide low house under dark sheet against the wood.

- **Measured:** outlines and all heights. **Seen** (city's photo of 2025): roofs, and balconies on the south sides, on the orange slab on the west side. **Guessed:** all walls; brick, as T43 gave the western ones. No photo from the street was found.
- **Left out:** a box at -2307,-2814 on worn ground, which the map has.

## Low sheds in the slope

Eaves of sheds and annexes are measured above the middle of their ground, so on a steep slope a shed 1 to 2 m high lay in the lawn with only its roof showing. `pipeline/low_floors.mjs` lifts 18 of them, and the villas at -1535,-3281 and -1817,-3174, so that 1.1 m of wall shows at the highest corner (a choice, not measured).
The pale strip in the lawn at -3208,-3563 is no roof: between the ground of the city and that beyond it, along z -3565, is a gap through which one sees the sky. The ground is Team A's.

## The villas in Tuve north of the height grid
x -3250 to -2500, z -4004 to -3565: 356 houses in place of boxes, in `public/data/far-houses.json` (`python3 -I pipeline/far_houses.py data-raw public/data tuve`), looks in `src/buildings/districts/tuve-north.js`, and that no box stands there in `src/yards/far/tuve-north.js`.

- **Outlines** as for the villas south of there. **The low houses in the east** (x -2920 to -2640, z -4000 to -3880) are joined by garages, and the city's survey has one roof for two or three of them. There each house is the rectangle of
  Overture Maps, which has the true size, moved by up to 2.6 m to where it fits the survey (`chain()`), or the survey's own rectangle where it has one; what is left of the survey's roof is garages and covered places.
- **Heights:** 352 measured; a garage or shed on the slope that comes out lower than 1.8 m gets 1.8 m. Two garages (-2897,-3922 and -3155,-3902) and two sheds (-2818,-3855 and -2665,-3824) are in the photo and on the map, but the survey has no roof there or one under 1 m: the garages get 2.8 m, the sheds 2.6 m.
- **Roofs:** read one by one off the aerial photo of 2025. The nine low houses south of the street in the east have one slope, 0.9 m over 8 m in the survey, down to the garden. How steep the others are is a guess.
- **Left out:** a deck at -3187,-3915 and a patio at -2938,-3892, white roofs of patios against the houses, and what the map takes for small houses at -3043,-3956 (walls without a roof), -3073,-3849 (beds), -2976,-3893, -2981,-3827 and -2705,-3918 (nothing there).
- **Guessed:** all walls, doors and windows. A garage has its gate towards the nearest street.
- **Missing, Team A's:** the western half of the street between the low houses, x -2940 to -2795 at z -3985 to -3945, and the short streets north of it at x -2850, -2790 and -2745.

## The works in the east, two slabs, the pre-school and the filling station
Off the city's aerial photo of 2025, in `src/buildings/districts/slatta-damm-works.js` and `src/yards/slatta-damm-play.js`:

| Place (x, z) | Really | In the game |
|---|---|---|
| **-1250,-2449** | Brown sheet with a strip of glass in the west, dark roofs along the north, two pale ridges that meet at an angle in the rest | Made; how steep is a guess |
| **-1200,-2431**, -1174,-2426, -1172,-2455 | Mid grey, eight small roof lights on the first and four in a row on the third, a darker box a floor higher on the second | Made |
| **-1151,-2434**, -1134,-2429 | Mid grey, a short pale roof light on the first, one of glass 24 m long on the second. In front of the second a white roof whose shadow falls 6 m across the roof behind it, so it stands about 3 m higher | Made |
| **-1107,-2429** | Five parts: a dark strip and a row of five roof lights across the north, a brown ridge in the south-west, a hipped blue-grey one in the east with four roof lights along its foot, flat grey between | Made; how steep is a guess |
| **-1491,-2297** | Orange tiles, seven dormers to the north, eight roof windows to the south, six balconies with red hoods to the south | Made, without the hoods |
| **-1445,-2292** | Orange-red tiles, three dormers 10 to 12 m wide to the north, solar panels all along the south | Made |
| **-1986,-2487** | Pre-school: hipped orange-red roof; asphalt with cars in the north; in the west a fenced yard with green and blue rubber, two pits of sand and a path of asphalt | Made; which play things stand there is partly a guess |
| **-2446,-2418** | Filling station: flat white roofs, the north-eastern one higher, asphalt to the streets, grass in the east | Made; walls and glass are a guess. Pumps are missing |

**The yard west of -1250,-2449** (`src/yards/slatta-damm-works-yard.js`): 22 cars on bare ground along the fence, in a block in the middle and in the angle south of the hall, three containers and two skips stand where the photo shows them; those by the hall's south wall about 2 m further out, and a 23rd is left out, because the game has a door there. A photo is one day; what lies in the heaps by the fence is a guess. The game invents nothing more there.

**The yards between Tuvevägen and the works east of it**, x -1224 to -1088, z -2505 to -2455 (same file): 45 cars more than the two rows the map has, three boxes of lorries, timber at -1144,-2471 and pale stacks along the eastern hall. Left out: three red lifting machines at -1205,-2467.

**In the lawn at -2204,-2662:** a round paved place 7.6 m across, a planted ring in the south and west, a clipped hedge in the north-east, stepping stones to the house. Made. There is no house at -1706,-2731: the map's box is taken away.

The three houses at -1868,-2470, -1879,-2454 and -1861,-2486 look sunk into the slope. Their eaves are surveyed, above the sea; the photo shows level ground cut into the slope round them, which the ground of the game does not have.

## The villas (Ibsensgatan, Björnsonsgatan, Nansensgatan, Tuvevägen)
Read off the city's aerial photo of 2025 for each house in its own frame, in `src/buildings/districts/slatta-damm-villas.js` and `pipeline/slatta-damm-sheds.json`:
- **Seen:** which way the ridge runs, cross gables, dormers, solar panels; where an annexe, garage or shed stands and whether it is under tiles. The photo looks slightly from the north, so a strip of each north wall shows: 22 light, 1 brown.
- **Measured:** the outlines of what was added (survey of the city), and the heights in rows with `e`. Rows with `g` have a guessed height of 2.4 to 2.8 m: the survey had the edge of the house's roof there.
- **Assumed:** white walls for 16 villas with an annexe whose own walls the photo does not show; white boards on the four annexes under tiles; the pitch of all these roofs; which of four whites a house has.
- Five of the additions stand at chained bungalows on Rödklintsgatan. Four have the walls of the chain (`slatta-damm.js`); homes whose garden door was behind the addition lead into it instead.
- **Not added:** decks, tents and boats, which the survey also lists.

## Roofs on posts, and solar panels on the bungalows
- **89 roofs** over patios, passages and doors (`pipeline/slatta-damm-canopies.json`): the lines "Skärmtak" of the city's base map, outline and height measured. Each was compared with the photo of 2025. Left out: upper balconies, strips under
  eaves, bus shelters, two awnings and one that is too small to see. Among them: white sheets behind and between the bungalows on Rödklintsgatan, a sheet 26 m long along the garden side of the row at -1650,-2301, the long roofs over the doors on the north side of
  that row and its western neighbour, passages between the homes at -1660,-2526, the play area's awning at -1697,-2605, the supermarket's (-1228,-2372 and -1216,-2338) and four benches under a roof by the pitches at -2347,-2646 and -2392,-2545.
- **Moved with the house:** most outlines here lie 0.5 to 1.5 m beside the survey's, in every direction. A roof is moved as far as its house, or it would stand free of the wall.
- **Colours:** read off the photo from 15 m² up, and for smaller ones that are plainly white. Those in the shade of the rows get the grey of `src/features/canopies.js`. The awnings of the pre-school and one of the supermarket look like glass; they are sheet here.
- **Solar panels** on seven more pieces of the chains (`PANELS` in `slatta-damm.js`), place and size off the same photo, and there the chimneys too; how high these are is a guess.

## The rows at Håkansdal

x -2110 to -1890, z -4412 to -4070, beyond the height grid: 54 homes with steep gables in ten rows, each joined to the next by a flat garage (`pipeline/far_houses.py`, area `tuverows`; looks in `tuve-north.js`; drives by `pipeline/tuve_drives.py`).

- **Measured:** outlines (the map's lie on the roofs in the photo) and the heights of the homes and of 11 garages. The survey has no roof for the other 43 garages: they get 2.6 m, the middle height of those that both it and the map have.
- **Seen** (city's photo of 2025): colours of the roofs, one red, a few brown, the rest nearly black; rows of roof windows; a drive of asphalt from each garage to its lane. The shadows of the gables give a slope of about 45 degrees.
- **Guessed:** walls of pale boards, windows and doors. No photo from the street was found.
- **Missing:** the lanes (Team A's). Four garages at the ends of lanes have no drive, because the map's lane stops before them.

## Nansensgatan's south side and the two courtyards

- **Seen** (city's photo of 2025, its shadows brightened): the long terrace has a drive of asphalt before each home, with five beds and hedges between them, and 13 cars. What the map took for a small house at -1668,-2322 is one of them. Round the slabs at -1580,-2305, -1536,-2301 and -1491,-2297 the ground is asphalt, but for a strip of lawn along the south walls.
- The three rows of garages open on that asphalt, north of them: there is none on their south side. **Guessed:** their red and pale boards, and their gates.
- The courtyards at -2180,-2450 and -2105,-2440 each have a round of sand with swings, two more squares of sand and a paved place with seats. Which sort the small things in the sand are is a guess. So it is in the play yard at -1605,-2670.
- The villa at -1943,-2393 has a yard of gravel behind it, up to its two sheds: seen, but a third of it lies in the shadow of the house. Not made: its round bay on the south gable, and the boats and caravans west of it.
- **Left out:** the seats of the place in the west and in the east (the table south of the western swings is the game's own invention, on the spot where the photo has some); whether the ground north of the slab at -1491,-2297 is lawn or asphalt lies too deep in shadow.

## The workshop by the main road, and the yard behind the long house at -3839,-2593

- **Measured** (building survey): the outlines of the hipped house at -3815,-2586, of the pale roof that joins it to the long house and of the two grey ones north and south of it, and their eaves, 3.6 to 4.1 m above the ground.
  The survey calls the three small ones canopies; the game gives them walls.
- **Seen** (city's photo of 2025): both yards are asphalt from wall to wall. At the workshop, -1350,-2270, 20 white vans and 17 cars stand in rows. Its western roof is mid grey and hipped; the eastern one is brown to the north and orange-red to the south.
- **Guessed:** walls, windows and doors.
- **Left out:** two cars north of the workshop, for which the game's house and pavement leave no room, and the terrace and roof light at the hipped house.

## Car parks and the meadow, seen straight down

- **Read off the photo of 2025:** the asphalt, its edges and the cars of the lot at -2770,-2640, round the shops at -2825,-2565, of the two lots at -2875,-2740 and -2855,-2718, of the northern half of the car park at -2300,-2740, and the row of 88 bays north of the garages at -2220,-2343 with 37 cars. The meadow at -2530,-2650 has no pitches: an oval path was mown in it. In it, at -2592,-2690, lies asphalt with two goals and nets.
- **Guessed:** how high the nets are.
- **Left out:** wood, bins and trailers behind the shops; most bays along the eastern side of the car park at -2300,-2740.
