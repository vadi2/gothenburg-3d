# Krokslätt north of z 2300: the large buildings by the river

Sources: the city's aerial photo of 2025 and its base map (both open data, CC0, see [open-geodata.md](open-geodata.md)), read on 25 December 2026. The base map has the edge of
every roof with its height above the sea. In the photo tall houses lean: the office's roof lies about 1 m west and 6 m south of its walls, that of the works 2.5 m east and 4.5 m north.
Looks: `src/buildings/districts/krokslatt-north.js`. Cuts: `pipeline/blocks/krokslatt_works.py`.

| Place (x, z) | What the sources show |
|---|---|
| Office (1731, 2020) | eaves 24.8 m above the sea, grey roof; four white houses for ventilation across the wings; two courts under blue glass; a wooden terrace at 9.5 m between two wings, open to the street; the two parts by the round bays towards the river are one floor higher (27.6 m; the game has plain dark boxes there); solar panels |
| Old works (1803, 2158) | orange tiles, with sheds of green copper on the slope to the north; eaves 16.1 to 16.4 m |
| Hall between them (1810, 2168) | dark flat roof at 18.8 m, three rows of glazed north-lights along it |
| Southern works (1818, 2186) | pink-brown tiles, one slope to the south with a row of roof windows; eaves 15.8 m |
| Office at the crossing (1847, 2240) | blue-grey flat roof at 16.1 m with white pipes; behind it, by the river, a low part under a dark flat roof at 5.8 m, with a wooden terrace in its northern corner |
| By the brewery (1954, 2231), (1998, 2242) | two floors under pale grey sheet (11.2 m), and four or five floors across the end (19.3 m) with a low dark hipped roof |
| Small house beside them (1919, 2208) | pale brown brick with a window high in its south-east wall, one flat dark roof, 6.6 m |

**Guessed:** the walls (kept from [krokslatt.md](krokslatt.md); white for the four floors, whose long side is white in the photo), how high the glass and the boxes stand on the roofs, the height of the flat
part behind the old works, and how steep the roofs are. The works have blue and white awnings on their windows; the game has none.

## Flats and villas between Södra vägen, Eklandagatan and Mölndalsvägen

From the same two sources. Looks: `src/buildings/districts/krokslatt-north-homes.js`; colours, hips and dormers of 70 or so other roofs: `krokslatt-north-roofs.js`.

| Place (x, z) | What the sources show |
|---|---|
| Slabs (1515, 1809), (1481, 1805) | low red-brown roofs with hips, both slopes nearly all solar panels, a pale ridge (brown in the game); the western one is four lengths, each a step to the side; two white lift houses on the other |
| Villas (1384, 2071), (1360, 2232) | the ridge runs across the longer side; a pane of glass on the first, solar cells on the second, whose northern slope is blue-grey |
| Villas (1382, 2154), (1403, 2146), (1360, 2162) | hipped; the last has three wide dormers under red sheet |
| Double villa (1428, 2279), (1440, 2278) | two houses with a wall between them: pink tiles on the western one; orange tiles with grey sheet over the middle on the eastern one |
| Solar cells | also on (1441, 2060), (1331, 2091) and the preschool (1248, 2222) |
| Gambrel roofs | the map gives them to (1384, 2071) and (1441, 2060); the photo of 2025 shows plain gables |
| Patio (1487, 1763) | no roof but a paved deck at the end of the slab |
| Twins (1399, 1964), (1408, 1995) | a mid grey ridge roof along the street with five white dormers, a second one behind it with four (three in the game), a white terrace along its south side |
| Low house between the brick slabs (1468, 1904) | a low deck with a square court and a dark roof along its east side |
| Garden (1442, 1959) | a lawn with paths and shrubs, level with the ground above it. The base map has the roof of something under it, 5 m high towards the car park in the west; the game has the garden only |
| The row on Södra vägen (1322, 1467) to (1364, 1544) | tiles towards the street, red towards the garden (the game has one colour a house), every house its own dormers |

`pipeline/krokslatt-north-sheds.json` has 25 houses and sheds that the map lacks, all but the shed at (1391, 1468) with the roof edge from the base map less the ground of the city's height model: glass
porches along the western slab, garages, bicycle stores, a house with a green roof at (1661, 1751), an annexe at (1796, 1883).

**Guessed:** how steep these roofs are, how high dormers stand, and the roof colours of the sheds that lie in shadow in the photo.

## The long houses on Mölndalsvägen, Olofshöjd and southern Eklandagatan

The same two sources, and for Olofshöjd the text of the city's plan of 2016 (one slope of 14 degrees, red brick; read only, nothing copied). Looks: `krokslatt-north-homes.js`, `olofshojd.js`,
`krokslatt-north-roofs.js`.

| Place (x, z) | What the sources show |
|---|---|
| Long yellow houses (1597, 1978), (1635, 2044) | low roof of blue-grey sheet with hipped ends, sunk terraces in a row on the yard side, dark boxes for lifts and fans on the street side. Nothing stands in the gap between them, 1617,2022: the brown field there is the yellow end wall of the southern house, which leans into the picture; the base map has only the edge of the shops' roof, 12.5 m above the sea |
| The shops in front of them (1630, 2011) | one long flat roof, pale grey-green where the sun reaches it |
| Common house (1468, 2190) | brown-mauve sheet roof of three low pyramids with two strips of glass between them; an east wing in the same colour |
| Olofshöjd, some fifty houses | one slope each, 1.9 m from eaves to high edge; which side it falls to is read off the heights of both eaves, house by house, in `olofshojd.js`. At (1470, 2107) the map does not say: guessed. The game gives the two bent ones, (1536, 2078) and (1639, 2354), a hipped roof |
| The corner (1508, 2365) and the house beside it (1493, 2355) | photo in the city museum's book *Moderna Göteborg*, part 4, p. 60, seen only: orange-red brick, a sheet edge about a metre high in dark brown that leans out at its foot, below it a floor of pale concrete with a band of wide panes in dark frames. The bent one is cut in two on its diagonal (`pipeline/blocks/olofshojd_corner.py`), each half falling to the yard; its tiles are browner than the others (photo of 2025). All of Olofshöjd has got that edge |
| The two new ones (1544, 2213), (1546, 2258) | 14 to 15 m to the eaves in the east, 4.8 m more in the west, paler orange. In the photo the roof is two slopes with a step of a metre or so between them; the game has one |
| Lanes between the rows | paved, with bicycle roofs, beds and low sheds; the game had lawn. Paving read off the photo, `asphalt_yards.py` |
| Two low stores at (1609, 2228) and (1614, 2245) | flat dark roofs, a paved yard west of them; between them a green cloth over a frame (1605, 2240), in the game a small shed with a green roof. The walls and doors of all three are a guess |
| Slabs by Eklandagatan (1300, 1950) | dark sheet to the north and tiles to the south on three of them; heights of 19 houses from the base map |

`pipeline/krokslatt-north-canopies.json` has 62 open roofs from the base map (its type "Skärmtak"): over doors, bicycles and terraces. Those on Mölndalsvägen's shop fronts are not in it.

`pipeline/krokslatt-north-porch-roofs.json` has 50 roofs two floors up along the rows, about 2 x 4 m, from the base map (its type "Skärmtak", a roof without walls), 5.1 to 6.1 m high (two higher ones, 6.7 and 7.4 m in the map, are held to 6.1).
Their lean in the photo agrees with that height; their shadows look shorter because the next one cuts them off. OpenStreetMap has the front doors on the wall right under 26 of them. Blue-grey sheet on top; the posts are a guess. Each was moved
up to 1.5 m, to stand against the wall the game has.

## North of Lyckholms, Vörtgatan and the car park

Read on 25 December: outlines and roof heights off the city's base map, roofs and cars off its aerial photo of 2025, walls off photos in the city's study of the brewery ([Lyckholms](lyckholms.md) says which).

| Place (x, z) | What the sources show |
|---|---|
| Offices by the river (1828, 2084), (1845, 2118) | dark brown brick with square windows; flat roofs under brown-green moss, 22.5 and 14.9 m above the ground, a pale plant house on each |
| Northern office (1860, 2065) | the same brick, 18.5 m; moss, and two long strips of glass along the north edge |
| Tower (1917, 2056), (1898, 2052) | two houses against each other: a white one of 51.6 m and a darker one of 43.9 m on its western side |
| Footbridge over Vörtgatan (1823, 1895) | from the stair tower (1822, 1883) to the terrace of the round hall, 6 m wide, 16 m long, its roof 13.3 m above the sea. The game had a white house with a gateway across the street |
| Car park (1478, 1617) | an open deck that climbs: its edge is 17.6 to 20.4 m above the sea on the base map. The game's is level, at about 18.3 m. Two stair heads, a wall along the middle, rows of bays, 23 cars. The game has 22: the last stood too tight in its corner |

**Guessed:** the bridge's walls of glass and how thick its floor is; the stair tower's walls; the car park's walls; the rows of windows on the tower and how many storeys the offices have.

**Not yet:** the white terrace along the northern office's top floor towards the yard, and the trellis on the tower's eastern side.

## Södra vägen and the old works

Read off the aerial photo of 2025 on 25 December, brought back by 1 to 4.5 m, which is how far roofs lean in it.

| Place (x, z) | What the photo shows |
|---|---|
| Long row (1463, 1707) | brown tiles to the street and at the northern end, orange towards the hill and at the southern end. Three gabled dormers to the street and two to the hill, under pink sheet; a dormer in copper at the northern end. Towards the hill boxes in red, pink and grey on fields of copper and red sheet; chimneys along the ridge |
| Old works (1803, 2158) | tiles on both slopes; on the northern one long sheds in copper with white plant between them. The game had the whole slope in copper |
| South of the works' hall (1818, 2186) | a grey deck, about 14 by 6 m, where the game had tiles |
| Sheds (1384, 1500), (1394, 1520) | two: one 14.2 m above the sea in the base map, under grey sheet, and a low one with pale strips, which only the photo has. The game had one house of 47 m |
| Behind the flats (1452, 1573) | a flat grey shed, 12.5 to 12.8 m above the sea |
| Four yards | asphalt: round the sheds, across the street (1372, 1573), north of Carlanderska (1308, 1567) and before its park (1257, 1556) |

**Guessed:** the sheds' walls and doors, the height of the low one, how high the works' sheds stand, and the ground under the sheds, 9.2 m above the sea.

Added after it, off the same photo:

| Place (x, z) | What the photo shows |
|---|---|
| Shed and open store (1391, 1468), (1395, 1478) | an angled shed under grey sheet, and behind it a store without a roof inside a wall. Neither is in the base map |
| House beside the long row (1427, 1726) | orange to the street, dark brown to the north, with a grey deck and a white box on that slope |
| Olofshöjd's southern court (1526, 2155) | a paved corner, sand beside it with three small things on it, a hedge to the north |

**Guessed:** the height of that shed and of the wall round the store (1.8 m, by the width of its shadow), and that the things on the sand are for playing.

The ball court (1262, 2178) is pinkish, without lines and with high bars at both ends; it is drawn as gravel, and its two goals are a guess. And there is asphalt with parked cars round the small house below the southern end of Eklandagatan (1258, 1525).

The northern slope on the western half of (1818, 2186) looks brown in the photo because it lies in shade: the tiles are the same.

## Around Eklandagatan's blocks

| Place (x, z) | What the sources show |
|---|---|
| Point of the block (1243, 1349) | tiles rise about 6 m inwards from the three streets, with dormers in rows, to a flat top of mauve felt that goes on to the court; eaves 30.8 m above the sea, 21.5 m above the ground |
| East side of the same block (1262, 1358) | orange to the street, mauve to the court |
| Eastern row (1422, 1781), (1431, 1800), (1438, 1817) | on the court side a flat-topped attic of 5 m and one of 2.4 m a house, 11 m on the last, which has four dormers to the street |
| Southern row (1406, 1857), (1424, 1848) | on the court side two and three flat-topped attics, 3.6 to 9 m wide; four narrow dormers a house to the street |
| Northern row and the bend (1375, 1757), (1405, 1760) | dark to the street, pink to the court; two wide dormers on the first, seven to the street on the second, as in the game, which has four more to the court |
| Western row (1200, 1440), (1201, 1460), (1202, 1481) | orange and brown to the street with three to five narrow dormers a house; red, blue-grey and red sheet to the yards |
| Curved rows (1274, 1383), (1263, 1456), (1287, 1453) | brown, brown and near-black on the north or street side; pink, peach and grey on the other. The yard between them is asphalt for cars, wall to wall |
| South end (1247, 1514), (1268, 1511), (1287, 1503), (1188, 1513) | a steep edge of grey sheet or slate about 2.4 m wide along the street, brown, red and slate-grey behind it. The wing (1243, 1498) has an ordinary ridge roof, brown |
| Clinic (1261, 1728) | a low pyramid of grey sheet, eaves 35.6 m above the sea, 5 m above the ground uphill and 6 m downhill; OpenStreetMap: once a chapel, brown brick |
| House (1318, 2262) | eaves 49.8 m above the sea, 5.7 m above the ground downhill and 1 m uphill |
| The two blocks south of the street, x 1270 to 1450, z 1750 to 1900 | the ridge runs round every corner. Eaves above the sea: 47.0 m all round the eastern block; the western one climbs from 47.5 m in the north-east to 52.4 m in the south-west. Most houses have tiles to the street and sheet of another colour to the court |
| South of the court (1261, 1418) | orange to the street, dark to the court with two wide attics under flat sheet: one of 9 m in copper green, one of 4 m in mauve |
| Open roofs in two courts (1254, 1401), (1526, 2161) | both are in the base map. The first lies in deep shadow, a long dark grey roof when the photo is brightened. Of the second the photo shows a row of white rafters at z 2158 to 2160, so perhaps a pergola; north of it a paved terrace with a sand pit |
| Canopy (1485, 1896) | open pale roof along the brick slab, 3.5 m high; the game had a closed box of 9 m |

**Heights.** The city's map gives eaves above the sea; y = 0 in the game is 2 m above it (`QUAY` in `pipeline/build_terrain.py`), and a house on a slope starts above its lowest corner (`up` in `extrude.js`). Some of
our heights forgot one of the two. On 28 December all houses here were compared with the map: 45 outside these two blocks were wrong by 1 to 5 m; those are within half a metre now, and a few others we left are 1 m too high.

**Guessed** at the corners of the two blocks: the colours, by eye, and the exact places of dormers, chimneys and panes, read off a photo that leans.

**Not yet:** the felt of the point falls to the court in the same slope as the tiles, and has a dormer there.

**Guessed:** the sheet edge at the south end runs along the courts too in the game, and rises 2.8 m; the walls of (1268, 1511) and (1287, 1503). Those of the two corner houses are from a street photo, [Korsvägen](korsvagen-liseberg-orgryte.md). How steep the tiles are and the number of their dormers, the clinic's windows.

**Doors.** 74 on 34 houses are mapped in OpenStreetMap (`pipeline/entrances.py`, read on 25 December). On the five slabs by Eklandagatan, in ten houses of its rows and at (1474, 1927) they are guessed, in
`entrances.js`: on the long wall that has a path along it, or towards street and yard.

**The yard across the street from the hotel (1373, 1573)** is a contractor's, cut into the rock: a white cabin and a green skip in the northern corner, two pale containers, a grey store of two units, a blue container and two dark ones. `src/yards/far/sodra-vagen-yard.js`. The real floor is an even ramp, 2.5 m down to the west over 33 m, and ends at an upright rock face (the city's ground heights); the game's ground rounds that off and falls 2 m in the twelve metres in the middle, so the containers stand where it is nearly level, not where the photo has them, and the asphalt stops at the foot of the bank.

## Low houses without a use on the map
The game made white and yellow cottages with windows and chimneys of them. Aerial photo of 2025; heights and outlines of the city's survey; `krokslatt-north-homes.js`. **Guesses:** all walls, and that those by a drive are garages.
- **By the river (1829.5, 2162.8):** a flat annexe 2.4 m high between the two ends of the old works, dark in their shade.
- **By Rusthållarebacken (1520, 1855):** a house of six walls with two cut corners, 16 by 10 m, under one roof of pale grey sheet that falls 0.8 m to the north (flat in the game), behind a white wall. Taken to be a plant house.
- **On Norra Krokslättsgatan (1600, 2020):** a pavilion 19 by 6 m under a low hipped roof of blue-grey sheet, eaves about 2.5 m up, a paved step on the side of the street.
- **Flat garages:** grey (1212, 2176) on Eklandagatan, dark (1267, 2271), red (1382, 2116), brown along the side of its house (1348, 2238). One with tiles and a ridge (1357, 2176). The first has asphalt from its two gates across the cycle path to the kerb.
- **White flat shed** (1174, 2282): no garage, for the survey has a fence across its northern end, by the path, and in the south lies the garden. That its door is there is a guess.

## Fences
Round the offices, the brewery and the blocks of flats the fences are thin and dark in the photo, along the river too; none is a garden's of white pickets. `NO_PICKETS` in `pipeline/plot_edges.py`
makes them railings of iron. That they are of iron, and how high, is a guess.

## Forecourts and yards between the villas
Aerial photo of 2025. The game had lawn there, or a drive as narrow as a car. Outlines: `pipeline/asphalt_yards.py`, sixteen entries under "northern Krokslätt"; gates: `GATES` in `krokslatt-north-homes.js`.
- **Round Gyllenkrooksgatan:** the red house (1356, 1967) has its yard in the south-west, entered from that street; the house (1358, 2050) has asphalt on all four sides, only a strip in the east;
  between the white houses (1370, 2004) and (1380, 2036) lies a yard open to Utlandagatan; the house (1403, 2145) has one behind its white wall, open to the north; two bays for a car each at (1436, 2145) and (1437, 2157).
- **Round Ljusstöparegatan:** a turning place south-east of the nursery (1272, 2240), pale and worn, half gravel perhaps; asphalt along the gable of (1254, 2260) up to the dark garage; a bay before (1268, 2286); one before the garage (1291, 2273),
  whose gates therefore face north, not to the street; a yard with a row of cars north of the villa (1212, 2305), and one behind (1236, 2302), with a garage each. The gate of the second faces south: its outline is only 3.3 m deep the other way.
- **Care home and student houses:** a forecourt where the drive of the care home (1450, 1950) ends; the court of the student houses (1530, 2083) round its sheds; a paved strip along the student house (1545, 2258), pale in the photo, and a bay at its corner.
- Not in the city's survey, so not in the game: the long grey hut among the cars by the nursery (1270, 2228).
- **Guesses:** that the ground is asphalt throughout, how it goes on in the shade of the houses, and that the three garages open to these yards.

## Car parks and the depot
Aerial photo of 2025. The game had bare ground there.
- **Between the offices and the railway (2024, 2275):** worn, partly reddish asphalt. Two rows either side of a low fence, one either side of the hedge along the street, one along the railway, one behind the office: 94 bays, 50 cars. `pipeline/krokslatt_bays.py`.
- **At the corner of Framnäsgatan (1750, 2215):** asphalt without lines, twelve cars along the edges, the way in from the west. `src/yards/krokslatt-yards.js`, as the depot.
- **The depot beside the long hall (1792, 1660):** along the hall white crates in rows, pallets, sheet metal, two containers, white lorries (vans in the game); along the road white bales, logs, heaps, a blue box. Between them painted slanting bays, without a car, on the photo half empty and half under goods; one drives in east of them.
- Beyond the edge of the map, in `src/yards/far/works-and-car-dealer.js`: the works at (920, -2575) with asphalt all round but for the lawn in the south, and the car dealer's hall at (-1360, -2710) with about 113 cars, three deep along the street.
- **Not in the game:** the walkway between the noses of the depot's bays, the machines, the reddish colour, the low fence between the rows and the dealer's dark fence. **Guesses:** what the crates and heaps are.

## Round Eklandagatan, on 2 January
Aerial photo of 2025 and the base map. Yards: `src/yards/far/eklandagatan-yards.js`; asphalt: `pipeline/asphalt_yards.py`.
- **The three white point houses (1172, 2155), (1146, 2183), (1148, 2219):** balconies from end to end on both long sides, ends without windows, dark felt, a low raised part, a row of fans and small white boxes; the highest has a top floor set back.
  Between them and before the eastern one lie pale slabs, along the street warmer ones. They lean in the photo, so their roofs were brought back by 8 to 13 m. `johanneberg.js`.
- **Car park west of the slab (1150, 1965):** a row of five places along the street, cars on both sides of a small triangle, more loosely along the edges. No strip of grass between it and the street.
- **Service yard behind the tall office (1222, 1955):** asphalt between the house and a low bank; containers and a skip. Most of it lies in deep shade.
- **Behind the flats (1241, 1870):** a path along the house and five patios; behind those at (1241, 1807) a level place and two beds.
- **Olofshöjd:** roof windows in a row on (1624, 2202) and (1635, 2229); two small paved places at (1535, 2250); a glass house of about 5.4 by 5.2 m (1685, 2210) with a paved place before it.
- **Villas:** (1447, 2165) has hips at both ends; (1331, 2091) a terrace in its roof.
- The gold-brown field at (1620, 2012) is no roof but the end wall of a tall house that leans in the photo; the map has only the low shops there.
- **Guesses:** how high things stand on the roofs, how high the glass house is, what lies in the shade of the office and which goods stand there, and the cars that hide others.
