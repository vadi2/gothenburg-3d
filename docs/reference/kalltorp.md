# Kålltorp: white villas, landshövdingehus round yards, and two rings of flats

Looks and colours: `src/buildings/districts/kalltorp.js`. How the blocks are cut: `pipeline/blocks/bjorcksgatan.py`. Grass instead of paving: `pipeline/garden_ground.py`.

| Source | What it gives |
|---|---|
| Ortofoto 2025, 2021 and 2017, Göteborgs Stad (CC0) | Colour of roofs, and of the walls that lean into view: to the south in 2021 for z above -600, in 2017 for z below -1450, in 2025 for z -1000 to -650 and above -100. The blocks at Björcksgatan: both 2017 and 2025 |
| Base map, Göteborgs Stad (CC0) | Outlines of the roofs |
| Conservation programme of the city museum, Moderna Göteborg, areas 46 and 47 | What was built when, floors, materials |
| Panoramax, street photos of 3 July 2026 (CC BY-SA), looked at only | Björcksgatan, Munkebäcksgatan, Nya Munkebäck |

## Björcksgatan, 1929 to 1936 (area 46:A)
Eight blocks round a yard, restrained classicism under red tiles. Each block is **five or six houses**: four corners, and a house between them on the south side; six of the blocks have one on the north side too. The game drew each block as one house in one colour.
**Measured:** where one house ends and the next begins, from the change of wall colour and roof line in the photos of 2017 and 2025; about a metre either way. **Read by eye:** the colours.

| Block, x,z | Colours, from the north-west clockwise |
|---|---|
| 3680,-1148 | yellow; white; white over red-brown brick; grey-green over pale render; yellow over red brick |
| 3607,-1151 | white; white; grey-blue over brick; orange-pink; white (a guess) |
| 3536,-1152 | white all round, the southern middle house cream |
| 3534,-1085 | strong yellow; ochre yellow; white; cream; cream; cream |
| 3529,-1017 | white; white; white; pale lemon along the south |
| 3605,-1015 | cream; cream; yellow; cream; white; yellow |
| 3606,-1084 | white; white; pale lilac over red brick; the same; cream; cream |
| 3677,-1013 | apricot (drawn yellow); grey-beige with a gateway; cream; white; yellow; white |

Three more blocks stand on the edge of the map: 3740,-1146 cream and ochre over yellow-brown brick, 3741,-1080 grey-green and grey-beige over red-brown brick, 3740,-1011 cream-yellow. They have one colour each until they are whole on the map.

## Villas and flats east of Munkebäcksgatan, z -960 to -440
Gables under low tiled roofs in small gardens. **Nearly every wall is white**, about one in seven cream or pale yellow, five beige. Six houses stand out: dark green 3679,-815; blue 3530,-894; brown 3594,-747; red 3501,-479; grey 3698,-922; peach 3601,-502.
Fences, hedges and garden walls stand where the city's survey has them (`pipeline/plot_edges.py`); how high the walls stand is measured on the laser-scanned ground, how tall the fences and hedges are and what they are made of is a guess.
Flats of two floors stand round the square at Lagmansgatan and along Sanatoriegatan: white render under tiles, balconies to the south on those along z -450 and -543.
**A guess:** which villas are boarded and which rendered (half and half); nothing shows it from above.

## Slabs in the south, z -410 to 90
Three floors. White or pale render, five of yellow brick (3494,-197; 3502,-240; 3512,-289; 3463,-337; 3430,-224), a low shop of yellow brick at 3428,-409.

## Västra Torpa, 1946 to 1948 (area 47:A, Eriksson and Ragndal)
Three floors under hipped tiled roofs round a green: **yellow brick in the west, pale roughcast in the east**, says the museum; the photo of 2017 shows both mixed, and the game follows the photo. Balconies of corrugated sheet, chimneys of yellow brick. The three houses west of it (3390,-1543; 3415,-1584; 3431,-1530) have two floors.

## Named buildings
| Place | What it is |
|---|---|
| 3383,-1350 | Härlanda kyrka, 1956 to 1958, Peter Celsing: red-brown brick. Modelled by hand from the published plan (`landmarks/harlanda-terminal.js`). Roofs in the photos of 2017 and 2025: grey-brown on the nave and the parish hall (3342,-1304), redder on the aisle and the sacristy, all edged in green copper; a low copper pyramid on the bell tower (3307,-1308) |
| 3425,-1407 | Kålltorpshemmet, 1954, Ralph Erskine: two floors, red brick to the street, roughcast to the yard, orange tiles |
| 3530,-1500 | Nya Munkebäck, about 2020: pale sand-coloured brick, dark windows, balconies of frosted glass. Roofs by the photo of 2025 (`districts/kalltorp-roofs.js`): dark blue-grey sheet with beds of red-brown or green sedum, a row of low stair heads, two cross houses in the north half dark sheet and half planted, a strip of blue solar panels on three of the others; how high these stand is a guess. A pale brown gravel walk behind the three long houses by the road, planted courts and narrow paths between the others (`pipeline/munkeback_courts.py`); the northern courts lie in shadow in the photo, so what grows there is a guess |
| 3544,-1308 | Munkebäckstorget, five parts of different height (city survey, metres to the eaves): the slab (3550,-1321) 11.9 with three floors, a cross wing (3527,-1284) 12.5 and a south end (3526,-1278) 10.4, all under orange tiles; the shops in front of them (3536,-1311) 4.9, flat and dark brown with two glass roofs; a small house (3515,-1262) 3.2 under pinkish hipped tiles. No photo of its walls was found: their colour is a guess |
| 3305,-1798 | Supermarket: flat grey roof with white edges, seven lights in the south half, plant in the north; red front to the car park with a white band (photo of 2017), other walls grey. The city's plan says "sheets in white, grey, yellow and red" |
| 3367,-1800 | Offices, four floors, 11.7 m (survey): white walls, dark flat roof with a long plant room; a low wing behind, 3.3 m. Only the south-east wall is seen in the photos |
| 3516,-1424 | Shops under a garden, 9 m up: grey paving, planted beds along the edges |
| 3711,-1220 | Terraces, pale, flat roofs; west of them (3635,-1225) a long house of flats, white edges and balconies, dark flat roof |

## Beyond the edge of the map, x 3760 to 4060
The map ends in the middle of Björcksgatan's streets, but one can ride on for a kilometre. The first 300 m have real houses now, 206 on the map and about 260 once rows and blocks are cut (`pipeline/beyond_edge.py`): outlines from Overture Maps, eaves measured on the city's base map for 200, roofs by the photo of 2025. Houses across the line stand whole: those with more than a quarter inside belong to the city, five others (3770,-1831; 3775,-1587; 3769,-1468; 3762,-772; 3777,-458) to the strip. Only the shopping hall at 3789,-1915 is still a plain box.
Three blocks round a yard stand there as well (3750,-1146; 3751,-1080; 3749,-1010), now cut into 5, 6 and 6 houses where the roof changes colour in 2017. The walls to the south and to the yard are white in 2021 and 2025, a little warmer in the southernmost block; the walls to the streets cannot be seen and got the same. **The two new wings of flats at 3777,-458** were built after the photo of 2017: grey sheet on two gabled roofs (drawn with the pattern of tiles, like the four new houses beside them); the pale walls and the low part between them (3763,-458) are a guess. So is the height of the shed in the southernmost yard (3747,-1003).
- **Rows of 1936 to 1938** (3800 to 4060, -1160 to -970): a rendered ground floor, two floors of boards, tiled roofs that end in gables. Cut where the roof changes colour (`pipeline/blocks/bjorcksgatan_east.py`): 3 houses in the first, 6 and 6 in the next two, 4 and 4; the others have one roof from end to end. Measured: the eaves of a row are level while the ground falls about a metre to the south, so the southern houses are up to 0.9 m taller. White, cream or, once, pale lemon by the narrow strip of wall the photo of 2025 shows on the east side; which house is cream is a guess where that strip is in shadow.
- **The school** (3871 to 3968, -991 to -882): two long wings under tiles, a gym and a tall square block with dark flat roofs, an asphalt yard between them. Heights measured, the pale walls seen, their exact tone a guess.
- **More of Västra Torpa** (3790 to 3910, -1870 to -1610): yellow or white walls, balconies brown-red or white, each house as the photo of 2017 shows it.
- **South of the tram line** (3790 to 3950, -1540 to -1300): two blocks under copper, a pair in peach. The brick under the copper is a guess from its edges. The eastern one (3843,-1536) is two houses, 36 to 39 and 32 m long, in `pipeline/blocks/kalltorp_green_roofs.py`: outline and eaves from the city's base map. To the west, where the bays are, the eaves are 2.8 m higher than on the other sides, so the roof runs down to the east and at both ends. The ridge, 0.6 of the way from the west side, is read off the photo of 2025; its height, 0.5 m over the western eaves, is a guess, and so is that of the low ridges (1.6 m) on the two houses west of it (`kalltorp-green-roofs.js`). A door in each east wall, where a path ends at it in the photo (3857,-1540; 3842,-1514).
- **Not known**: the walls of the villas and terraces, white like most of those inside the map; of the shops and offices in the north; of the hospital (4025,-715), which got pale plaster. The heights of 6 sheds. Five outlines of the map are left out, because the photo of 2025 shows no house there: a square (4059,-1739), a field (4020,-1238), a school's football pitch (3884,-848), a lane (3789,-494), a gravel court (3868,-487).

## Farther east, x 4060 to 4640
Real houses since December 2026 up to just west of Stabbegatan: 570, about 610 since the blocks below are cut, nearly all with measured eaves. Looks: `src/buildings/districts/rosendal.js` and `eastern-edge.js`. The ground of the game ends at x 4784. What the houses are comes from the city museum's programmes for modern Gothenburg (areas 47 and 50), where they stand and their roofs from the city's map and aerial photos of 2021 and 2025.
- **Rosendal, Studiegången, 1968 to 1970** (4180 to 4330, -800 to -460; Lars Ågren and Henrik Falkenberg): homes for students round courts. Fire-yellow enamelled panels, renewed alike about 2000, flat dark roofs with pale edges, grey balconies. Six are double, a narrow row and a wide one with an indoor street between them. The survey of the roofs gives each half its own eaves: in four of the six the narrow row is a storey lower (2.7 m); in the other two both are level. (The heights in `buildings.json` do not show it: they count from the foot of the wall, which is higher where the ground slopes.) The roof of the street rises 3.3 m from the narrow row to the wide one (`pipeline/blocks/rosendal.py`). **A guess:** the four tones of yellow, how wide the street is to half a metre. **Missing:** the bridges between the houses.
  On the photo of 2025: grey galleries along the outside of the wings and the eastern side of the single houses, balconies two and two on the others; red air ducts, 0.6 m wide, on three roofs; asphalt paths, a square and two playgrounds in the courts. Free posts before the galleries and glazed ends of the indoor street come from the museum's programme; how far apart the posts stand and how the glass is divided is a guess.
- **Östra Torpa, 1958 to 1960** (4330 to 4530, -1860 to -1550): long rows of red brick under tiles, three or four floors, balconies with pale concrete fronts. Measured in the photo of 2025: small white dormers every 3.3 m on one slope, balconies under glass every 11 m on the other; the long bent house is cut into three where its roof turns, eaves 11.4 to 11.9 m (survey). Between the houses a green ball court, four playgrounds, asphalt paths and a car park with 19 rows of bays, as full as in the photo, lane by lane where the map has lanes, else row by row. What stands on the playgrounds is a guess. **Workshop** (4290,-1655): four parts, 10.4, 4.8, 3.4 and 2.7 m (survey), flat roofs in their real colours; its brick walls are a guess.
- **Shopping hall** (3789,-1922): grey felt with a white edge, plant and lights as in the photo, a canopy and shop front to the south with parking before it; that the walls are white is a guess.
- **Västra Torpa runs on** (4080 to 4440, -1910 to -1620): yellow brick in the west, render in the east, as the museum has it. The tones of the render are a guess.
- **Terraces at Sågmästaregatan, 1954** (4368,-642 to 4453,-584): two floors, tiled gables. **Small houses round Rosendalsgatan, 1952 to 1957** (4340 to 4640, -1000 to -660): upright boards under tiles. Which house has which colour is a guess; the homes of a row share one.
- **The slope west of the students** (4060 to 4190, -1055 to -780): built from 2021 on, except the rendered house at (4142,-784) and the bent one at (4183,-893). The two houses at (4100,-1012) and (4081,-964) were not finished in April 2025: their height of 14 m, flat roof and brick are guesses.
- **Not known:** walls of the villas north of that slope, white here, and of the shops.

**Cut into their parts in December 2026** (`pipeline/blocks/eastern_edge.py`, looks in `src/buildings/districts/eastern-edge.js`, x 3740 to 4670). Outlines and eaves come from the roof outlines on the city's base map. Roofs, their colours, solar panels, plant and planted strips were read off the photo of 2025, some seams too, to about a metre.
- **Fire station on Torpagatan** (3764,-1243): two wings under orange tiles, eaves near 7.8 m, a low hall with nine red skylights in a row, white roofs on the low parts at both sides. The yellow brick is a guess.
- **Works by the tram depot** (3905,-1628): sheds of red sheet at several heights, dark roofs with coolers in the east.
- **Branching building** (4045,-1614): the southern end two floors lower, six fields of solar panels.
- **Curved school** (4170,-1038, see vastra-torpa.md): five parts, each under a gable of its own, eaves level. **Row with brick at its southern end** (4111,-956): three houses, each with two gables across, the southern one about 2.5 m higher.
- **Houses under pale sheet** (4097,-850): two of two halves, eaves 1 to 2.5 m apart, with box dormers, and a narrow one across the street; **three slope houses** (3975,-835) with solar panels and striped fronts. The terrace between two of them is no house.
- **School** (3867,-431), the **long house behind it** with solar panels and a planted strip, **two halls** (4256,-878).
- **Linked villas** (4430,-773; 4449,-782): 11 gabled houses with low links and garages between them, eaves 3 to 5.4 m. **Home for the old** (4622,-798): three wings with hipped roofs, two bridges.
- **Villas on the loop farther south-east**, 11 (4501,-951 to 4562,-834; the six west of them are T67's): each a house of 8.6 by 12.9 m under a gabled roof, with a low, dark garage and passage beside it. Every corner is the base map's; the eaves are the base map's less the ground of the game, which lies 2.4 m lower there, 2.5 to 3 m. Roof colours and the solar cells on three of them by the photo of 2025. The walls are a guess.
- **Parking deck in Torpa** (4575,-1855): two levels a metre or so apart, each entered from the street; eleven cars where the photo has them. The heights of its walls are a guess.
- **Car parks and yards**: 18 more in `pipeline/asphalt_yards.py`, traced on the photo.
- **Guesses in all of these**: walls, which are seen only from above, number and place of windows and balconies, the height of what stands on the roofs.

## Stabbegatan, Robertshöjd, Spåntorget and the hospital, x 4640 to 5800
Mostly beyond the ground of the game, which ends at x 4784, so these 519 houses are not in `buildings.json` but in `public/data/far-houses.json` (`pipeline/far_houses.py`), and `src/features/eastern-estates.js` builds them once the hills of `outskirts.js` are there. A second area is north of Björkekärr (3760 to 4640, -2360 to -1910). 403 eaves are measured (base map of the city), 432 roofs have their colour from the photo of 2025. Looks: `src/buildings/districts/eastern-estates.js`.
- **Stabbegatan**: long houses, straight or bent round the wood, three to four floors under tiles, balconies on the side the photo shows them on. Yellow brick where a wall shows, red at (4831,-1175) and (4894,-1031). At the square a slab of 22.6 m under pale green sheet with yellow and brown balconies, shops with a dark roof at its foot. The new houses at (4700,-1220) stand partly on a deck with a garden.
- **South of it, round (5100,-850)**: yellow brick too, orange tiles that are new on most, brown on the others, white balconies.
- **White houses on the hill** between Spåntorget and Robertshöjd (5475 to 5552, -1082 to -957), 17: flat dark roofs, eaves 3.7 to 4.4 m, white walls where they show in the photo. One end of the small ones is round in the photo, straight in the game.
- **Robertshöjd**: two half rings of red brick under low dark sheet, eaves 10.9 and 12.2 m, pale balconies towards the yard, rough render below; point houses with a white box on the roof; five slabs under hipped sheet farther north.
- **Roofs that slope, x 4500 to 4645**: 39 houses that were marked flat have a ridge in the photo, light on one side and dark on the other: 18 cottages of the allotments (4558 to 4640, -1758 to -1552), 16 houses and three outbuildings, and two more under dark sheet. Their first reading knew only red tiles as a slope. Read by eye, in `pipeline/roofs-by-eye.json`; how steep they are is a guess.
- **Spåntorget**: one block round its yard, 11.1 m, black sheet, pale balconies in the yard. Two more long houses of the same kind south-east of it. **Ground** (photo of 2025): car parks west and north of it and along the long house in the south, 60 bays, about half of them full (the northern one lies in deep shadow: its yard and bays are partly a guess); two lawns with a way between them in the yard; between the low shops a square of pale slabs with a dark band every 2 m and a round bed 4.6 m across, whose height is a guess; south-east of it a green ball court in a ring of rubber, and sand. The point house in the park (5379,-942) has a dark roof with terraces.
- **Östra sjukhuset**: cut along the roof outlines of the base map into parts with eaves of their own. The high house is 38 m to its eaves. An old wing at (4945,-1502) was gone in 2025 and is left out, and so are five sheds of the map: (4949,-1373), (5090,-1743), (4860,-1519), (5538,-1454), (5351,-876). **The children's hospital** (5011,-1393): a glazed court in the roof, two plant rooms 5 m high by their shadow, a timber terrace, eight fields of solar panels and a round helipad at (4985,-1374), all placed by the photo. **The parking deck** (5189,-1399): dark walls and a pale edge, two stair houses 3.6 m high, 7 rows with 122 bays on the roof, as full as in the photo. The base map has its western half at 52.7 m, the eastern one at 54.0 and the ground west of it at 47.4; the hills of the game are 2 to 4 m higher there, so the deck stands 7 m above its lowest corner, level.
- **Björkekärr's water tower** (5066,-545; `src/features/bjorkekarr-tower.js`): grey concrete, a mushroom by Jan Wallinder, finished 1969 (the city's page on its thirteen water towers, whose photo gives the shape). Measured: the roof is 26 m wide and lies at 114.2 m above the sea, the ground at 81.7. Off the photo, in proportion to these: a stem 6.9 m thick up to 17.7 m, the tank widest, 27.2 m, at 27 m, its upright rim from 29.4 m; 14 raised plates run from the ground to the edge, grooves of 1.6 m between them on the tank. The roof has eight fields of blue-grey sheet round a slab with a hatch (photo of 2025). Good to about half a metre. **A guess:** which masts stand where. Round it two garages of red-brown boards; their doors, on the inside, are missing.
- **Car parks and yards** (`src/yards/far-yards-plan.js`, built by `src/features/far-yards.js`): the asphalt of 32 yards, two ball courts, a square, the ground of three playgrounds and 63 rows with 779 bays, traced by hand on the photo of 2025: Robertshöjd, Stabbegatan's ring, the hospital, Spåntorget, Härlanda tjärn. Angles and lengths of the rows are the photo's, good to about a metre; the bays in a row were counted where their lines show and else divided evenly. How full each row is was read off the photo by eye, which cars stand there is chance. Not there yet: kerbs, lamps, signs, the ramp of the hospital's deck and the step between its halves.
- **North of Björkekärr**: a school with a curved nursery under tiles, a hotel round a yard, four more render rows.
- **Guesses**: walls where the photo shows none, among them those of the hospital's low parts, of the children's hospital, of its deck and of the school with solar panels at (4847,-787); the heights of 116 houses: 78 east of the line below, where the base map has no roofs either, the others sheds or newer than it, as at (5080,-1572), one floor high in the photo and 20 m here; the curve of the shops' roof is left out. East of a line from (5460,-1910) to (5800,-1105) the photo ends: roofs there have made-up colours.

**Roofs read off their shaded side.** Fourteen houses here lay on the other side of a seam in the photo than their neighbours, so tiled roofs came out dark grey: now in `OTHER_STRIP` of `pipeline/roof_colours.py`.


## Courtyards of the square blocks, x 3500 to 3770, z -1170 to -1000
Eleven yards have lawns with bushes and paved places with a table where the photo of 2025 shows them (`pipeline/kalltorp_courts.py`), and three the asphalt way along the walls that the map lacks. The southern third of every yard lies in shade: what is there follows the lit part, a guess. Trees, furniture and planting are invented.

## The ground
61% of the ground is green in the photo of 2025. The game had paved most of it round the blocks and much of it between the villas, 10 ha in all, because `build_terrain.py` paves wherever houses stand close. With grass there, the game's own hedges, fences and beds came as well: they are only set where the ground is not paved. Which plot has a hedge and which a fence is a guess; OpenStreetMap knows 101 hedges and 18 fences here that are not used yet.

**Yards of asphalt** (`pipeline/asphalt_yards.py`, "Kålltorp (T68)"): 34 yards, car parks and drives, traced by eye on the photo of 2025, to about a metre. Those too small for the grid of the ground, three garage drives, are left out.

**Roof windows** (`PANES` in `districts/kalltorp.js`): which slopes of the courtyard blocks and of Munkebäckstorget have a row of them was read off the photo of 2025; how many there are and
where in the row is a guess. North slopes lie in shadow, so some may be missed.

## Sheds, garages and annexes
147 small roofs of the city's base map stood in no house of the game: 33 garages and rows of them, 66 sheds, shelters and a carport, 48 rooms and verandas built on to a house. They are in `pipeline/kalltorp-sheds.json`; `python3 -I pipeline/krokslatt_sheds.py public/data kalltorp-sheds.json` puts them into the city.
- **Measured**: outlines and heights (base map), the colours of 123 roofs (photo of 2025; the other 24 lie in shadow). What is garage, outbuilding or part of the house is the base map's own code. Each was looked at in the photo.
- **Guesses**: walls, doors and windows, white on every annexe; glass verandas are drawn as walls with windows.
- **Changed**: 20 annexes stood up to 2.2 m from a wall that is not quite where the map has it, and now reach it; five garages begin where their driveway ends.
- **Left out**: six that would stand in a street, a footway or a driveway of the game: (3493,-1656), (3605,-630), (3166,-1788), (3634,-1236), (3709,-573), (3537,-571). Also terraces and landings under 1.7 m, dormers and stairwells that the map draws as roofs, pergolas. **Taken away**, no house in the photo: a pergola in Nya Munkebäck (3512,-1542), one by the slabs (3652,-391), the steps at (3600,-867).

## What stands on the roofs
Dormers, terraces cut into the slope, chimneys, roof windows and solar panels of 465 houses, flats and villas, are in `src/buildings/districts/kalltorp-tops.js`; `src/buildings/slope-works.js` draws them. A house in that list gets no chimneys and no roof windows by chance any more. The flat roofs of the shops, the filling station, the school in the south (three heights) and the house on the rock beside it are in `kalltorp-centre.js`. Rows of roof windows on the courtyard blocks still come from `PANES`, see above. On 28 nearly square villas the ridge runs across the longer side (`TURNED` in `kalltorp.js`), and six L-shaped blocks have a ridge along each wing (`CORNERS`): both measured by which slope is in the light in the photo.
- **Read by eye** from the photo of 2025: which there are, where (to about half a metre, after taking off how far each roof leans in the photo), how wide and long, and their colour. What would have reached past the eaves, 12 terraces and a few dormers, moved up the slope by 1.2 m at most.
- **Roof work in the photo**: the south slope of (3513,-1658) lay under pale sheeting; it has orange tiles here, as in 2021.
- **Guesses**: how high they stand, how many windows a dormer has (one for each 1.45 m), the glass wall at the back of a terrace. North slopes lie in shadow, so some may be missed.

## Houses cut into their parts
`pipeline/blocks/kalltorp_levels.py`: 14 houses that the map draws as one block of one height, and one villa (3727,-639) drawn again where the survey has it.
- **Up the slope in steps**: four homes at (3813,-1445), three at (3790,-1366), two at (3161,-1835) and (3761,-1484). Where one ends and the next begins is where the eaves jump on the city's base map. Each now has a floor of its own above its own ground.
- **A villa of flat boxes** (3527,-876), gabled in the game before: the base map has one roof of 11.6 by 10.3 m, 7.3 m up. The photo of 2025 shows three boxes of that height (also in `kalltorp_green_roofs.py`), two pale and one grey, and a dark one about 2 m lower in the north-west (off its shadow, so roughly); behind them the low part, 2 m further north than on the map. White walls as seen at the south and east edges; windows and doors are a guess. Left out: the terrace with a pergola to the west.
- **Two houses under copper** (3800,-1534), with the low part that joins them; **the fire station** (3817,-1230): two halls under dark felt and a low wing under tiles. Its yellow brick is the guess made for the part west of the yard.
- **Villas with low annexes** (seven, x 3532 to 3886) and a garage with a room above its end (3508,-660): each part at its measured height.
- **Measured**: outlines and eaves (base map); colours of the roofs of the annexes and of the station (photo of 2025). **Guesses**: walls, doors and windows of the annexes.

`pipeline/blocks/kalltorp_wings.py`: what has two roofs in the photo of 2025 and one outline on the map.
- **Four blocks by the tram line** (3769,-1585 to 3867,-1674): each with a wing across its end under tiles of its own, orange on three, grey-brown on (3867,-1674). Eaves are level on the base map. The wing at (3841,-1645) was being rebuilt in the photo: its tiles are a guess after the others.
- **The corner house (3449,-669)** has a roof that turns the corner with a hip, as in the photo; its two ends are hipped too, where the photo has gables.
- **The shopping hall**: the northern hall is 9.4 m high, the southern 6.6 m (base map); the line between them follows the pale edge in the photo.

## Doors
777 doors at house numbers and 7 more entrances, both from OpenStreetMap (`pipeline/entrances.py`). In Kålltorp a number at a wall is a door: of 118 entrances on the map 84 carry the number themselves, and where the photo of 2025 shows footpaths they lead there.
- **By hand** (`BY_HAND` in `districts/entrances.js`): five villas whose door opened onto a shed, one at its steps and the gap in its fence (3463,-473), the long flats behind the school (3873,-534), where the paving meets the wall. Number 14B of Munkebäcksgatan is moved to the side of its bay, because a shed stands in front. At (3636,-804) only 1.5 m lie between door and garage: so it is on the map, and the photo shows the canopy there.
- **Under canopies**: 90 doors on 53 houses, 27 of which had none from the map, where the base map has a small roof at the wall (`pipeline/canopy_doors.py`). East of about x 3870 the city's ground heights end, and 28 canopies there were left out. Which canopies have a door under them is a guess by size, height and side; those at (3529,-448), (3489,-450) and (3647,-540) hang 3.7 to 4.2 m up and were taken for balconies.
- **32 roofs on posts** (`pipeline/kalltorp-canopies.json`, added by `python3 -I pipeline/krokslatt_sheds.py public/data kalltorp-canopies.json`): roofs over patios and villas' doors, the shelters by the shopping hall, the fire station's red roof, with the outline and height of the base map. The game draws none lower than 2.6 m; 13 are 2.1 to 2.5 m in the base map. Each was looked at on the photo of 2025; a few lie in shade there. **Guess:** the posts. Left out: balconies, everything under 2.2 m2, and four slatted pergolas in Nya Munkebäck (3503,-1599; 3518,-1493; 3548,-1551; 3558,-1490), because the game would give them a closed roof. **Not done:** the small canopies over the doors of flats. The game sets such a door under the window of its stairwell, 1 to 2 m from where it is, and the canopy then hangs beside it.
- **Guesses**: the look of every door. Rendered villas without a number at the wall get a front door and one to the garden, on their longest walls.

## Play yards and courts
`src/yards/kalltorp-play.js`: the school yard (3860,-430), the playground (3805,-1100), the yard of the nursery (3572,-1412) and the ground behind the northern school (3890,-855); two courts of artificial grass (3890,-855; 3884,-487) in `pipeline/pitches.py`.
- **Read by eye** from the photo of 2025, to about half a metre: where sand, pale ground, rubber and grass lie, and where play things stand. **Guesses**: which thing it is, its colour and height, and the size of the goals.

- **Nya Munkebäck**: 22 planted beds among the city's surveyed walls (`pipeline/munkeback_beds.py`), squares of pale stone where the lanes cross the sandy path, seven play places on bark and three patches of boulders (`KALLTORP_GROUND`), all traced on the photo. What lies in the deep shade of the houses, about half of each yard, is left as lawn. Flowers and play things are invented. The roofs are drawn as mats of sedum, not as felt with joints; the ground under them was measured on the photo: brown on the slabs by the road, rust on the two rows across, olive in the gardens. The photo is from early spring; which patches are red and which green is a guess.
- **Patios behind the five long slabs on Björcksgatan** (`src/yards/kalltorp-patios.js`): paving 3 to 4.7 m deep and a timber screen between every two homes. Depth and gaps are from the photo; behind (3330,-1680) the shadows show screens with a round top. Their height, colour and even spacing are guesses.
- **Care home** (3411,-1410): the middle house and its two covered walkways with red roofs are three roofs in the survey and so three pieces here (`pipeline/blocks/kalltorp_care_home.py`). What the walls of the walkways look like is a guess.
- **The nursery's yard** has three sheds and an eight-sided pavilion (3583,-1418) from the photo; their heights are guesses.

## Still missing
- What stands on the roofs of the new estate's neighbours by the tram line and of about 20 other houses.
- Floors: they wait for the count of floors of the whole city. The eaves of 35 houses were measured again on the base map on 25 December (`pipeline/heights.json`).
- The front gardens with low walls along Björcksgatan.
- The glass on the balconies of Nya Munkebäck, the two paintings (T09).
