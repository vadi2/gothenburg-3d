# Mölndalsvägen, from Sankt Sigfridsgatan to the city's border, and the houses the map missed in Krokslätt (T53)

Looked at on 24 December. Walls: street photos on KartaView of 2022 to 2025 (CC BY-SA 4.0), seen only, none is in the repository. Roofs, outlines and colours:
the City of Gothenburg's aerial photo of 2025 and base map (CC0). x east, z south, in metres.

## Read off the photos
- (1984,2679) orange-red brick under red tiles, four floors, shops under arches. (2002,2730) works of red-brown brick with gridded dark windows, roof of green copper. (2012,2781) office in black-brown brick, sedum on the roof.
- (1995,2822), (2002,2853), (2018,2882): three offices like a comb, bands of grey sheet and glass; the ends to the street are black panels without windows. Between them and the street stand **two low floors of white sheet with shops, and cars park on their roof**: this building was missing on the map.
- (2079,2962) the long block at the crossing: pale beige brick, stretches of it laid as a lattice, the top two floors ochre, the ground floor dark.
- (2117,3071), (2066,3114), (2146,3120): red-brown brick, five and six floors, dormers. (2170,3181): white uprights and dark green panels, 17 m high (its shadow on the photo of 2025 is as wide as that of the house next door, 16 m) with a floor set back on top; behind it a low part of orange-brown brick (2162,3193). How high the top floor is: a guess.
- By the river: white slabs with balconies, a tower of blue glass with white bands (2156,2634), an office with an olive planted roof and a pale rim (2093,2638).
- (2308,3078) the works: orange-red brick in two floors with ribbons of windows, copper-green trim. On the aerial photo a front building round **four** light wells, seven long halls side by side, each under its own ridge, two long flat buildings south and east and two flat annexes north.
- World of Volvo (1830,1963): roof of red-brown sedum with a white rim 2.4 m wide; the upper floor has three lobes under dark grey sheet; pale paving reaches 4 m past the eaves, then beds. All traced from the aerial photo.
- The garden on its deck (1799 to 1901, 1995 to 2053): mown lawn, a terrace of concrete slabs with a white awning and two kiosks, four beds, a loop of pale path with five planted islands and a round blue-grey patch
  of rubber beside it, two narrow brown paths, wide steps, a stair house with rusty red plants on its roof whose end stands out of the deck. All traced from the aerial photo of 2025 (`src/features/landmarks/hall-garden.js`).
  Guesses: which plants stand in the beds, the walls and glass of the stair house, its height (4.6 m, from its shadow), what the round patch is made of.
- The court of three corners (1256,1385) by Eklandagatan is grass with paved paths; traced by T42.
- (1906,2498) the new block, built by hand (`src/features/landmarks/milpale-block.js`): pale beige brick, dark bays, a dark ground floor. The base map gives two houses with a gap of 5 m between them at both ends; roofs at 16.3, 19.3, 21.7 and 24.6 m above the sea: olive sedum in the north, east and south, rust-coloured sedum round a terrace with plant boxes in the west, dark sheet on the highest part. A paved court with round beds, a small lawn, a sandpit and a pyramid of glass.
- (1777,3057): bent row, white walls, orange tiles, dormers.
- The two old blocks on Eklandagatan nearest the city, (1181,1437) and (1303,1448): roofs change from house to house, 18 and 22 houses, orange, brown, pink; one long dark roof in the south, at (1188,1513). A lawn in the western court.
- The two blocks south of them, (1318,1830) and (1399,1813): 15 houses each, red, orange, brown and grey side by side, rows of dormers on thirteen of them. Lawn in the courts, paving only along the walls (`pipeline/krokslatt_courts.py`).

- (2146,3120): orange tiles, small dormers; on the yard side a stair part with a copper-green hipped roof, 25.1 m above the sea where the house stops at 19.6. (2066,3114): pale sand tiles, no dormers.
- (2093,2638): a grey terrace all round a raised strip under plants on its roof.
- (1452,2298) orange tiles. Behind it a small house under a pink-red roof (1435,2299) and a side building under a black one (1444,2311).

## The gearbox factory on Nellickevägen, (1698,1675) to (1787,1729)
The city's plan description "Lisebergs utbyggnad öster om Nellickevägen": the old factory for gearboxes, brick, is kept. Four parts, with the edge of the roof in the base map above the ground:
a corner house and a long house of four floors at 14.6 m under brown-orange tiles, a low strip along the river and a hall behind, both 8.7 m and flat. Floors and windows of the front follow the
picture of the hotel project, seen only. The shed that the map has at (1716,1739) is gone in the photo of 2025.

## The parking deck on Glasmästaregatan, (1509,2889)
An open concrete deck, 66 by 30 m, 57.1 m above the sea: level with the wood in the north-west, where the cars drive in, and three metres over the street in the south. East of it, 2.7 m lower and level with the
street, a car park of asphalt. Railings between the rows and round the edge, lamps, lanes and rows: off the aerial photo of 2025. The game's hill rises more in the north than the real one, so there the
deck lies about a metre higher against the ground and the way in is a ramp of 7 m. The deck is `src/features/landmarks/krokslatt-deck.js`; its cars come from `src/traffic/parked.js`, and one can ride up.

## Yards
18 yards in Krokslätt and 10 on Mölndal's side showed as lawn: 25 of asphalt and 3 of gravel, traced off the aerial photos of 2025 and (Mölndal) 2021, in `pipeline/asphalt_yards.py`.

## The two blocks round gardens, (1922,2683) and (1944,2764)
- Seen and measured: four wings under low ridges of grey sheet, 23, 23, 20 and 19 m at the eaves, round a garden with a flat house of 11.5 m under sedum. Panels in two rows on the long western and eastern wings, white vents over the stairs, a plant for cooling sunk into the eastern slope. The base map's lines of the roofs lie 1 to 3 m beside the outlines the game had: `pipeline/blocks/krokslatt_courts.py`. Balconies of pale wood towards the garden, on the southern wing towards the street south of it. The map draws a footpath through the shed at (1920,2660), so it stands open at both ends until that path goes 3 m further west.
- The southern block is flat; its eastern part stands 2.7 m higher, with a white edge between the two from corner to corner of the court, and a brown strip along the street in the east.
- The gardens lie in the shadow on the photo. Made brighter it shows round paved places, 2 to 9 m across, dark red shrubs, lanes along the walls, hedges, and four sheds under sedum: `src/yards/krokslatt-courts.js`.
- Guesses: the pitch of the ridges (0.2; the photo's light says they are low, not how low), what grows in the beds, how high the vents are.

## The houses that were missing
`pipeline/krokslatt-sheds.json` has 94 houses, set by `pipeline/krokslatt_sheds.py`: garages, sheds, a hall in the yard at (2116,3144), a house at (1452,2298). Outlines from the base map, checked one by one against the aerial photo.
Heights: the base map's roof lines above the city's height model. The white shop building is drawn by hand from the aerial photo; its 7 m are two floors, a guess.
The garages at (1736,3091) and the open roofs at (1839,2575) and (1865,2568) had a street mapped on top of them: `pipeline/around_houses.py` leads it past them. Left out: a shed on the tram line at (1372,1639); a petrol station that was being taken down at (2203,3015).

OpenStreetMap has a footpath through the northern annex of the long house, at 1821,2686, and the aerial photo shows a roof over it: in the game there is a passage under it, 2.4 m wide (a guess).
The hall at 2159,2580, between the road bridge and Almedalsvägen: outline and height (6.3 m) from the survey, a blue-grey sheet roof in the bridge's shade on the aerial photo. Its walls and gates are a guess. In the game its eastern 3 m are left out: the lane that runs there is drawn with a pavement, on the photo it is a yard.

## The printing works on Grafiska vägen, (2249,3080)
Two photos in the city museum's book *Moderna Göteborg*, part 4, pp. 86 and 88 (seen only), the base map's roof lines and the aerial photo of 2025.
- Dark red brick. Low upright windows close together between piers of brick, dark frames, bricks in relief round them. A third floor between the northern light wells and the river, 9.6 m high, set back. Copper gone green on every edge.
- The way in lies in a porch, 7 by 4 m, on one pillar of brick a metre wide: pale ceiling with round lamps, a floor of slabs, and a wall of stones with reliefs of printed sheets. South of it a strip of one floor, 3.3 m high, with a dark canopy over a shop. Red awnings north of it.
- In the game: `milePrinters` in `districts/molndalsvagen.js`, `pipeline/blocks/molndalsvagen_printers.py`, `features/landmarks/krokslatt-printers.js`.
- Guesses: how far the third floor stands back, where the lanterns on the roof and each awning are, the fourth light well (the map's; the base map has three). The strip is 4 m deep, not 5.4: the game's street runs too close. The shops the map lists inside have no windows of their own.

## Guesses
- The gearbox factory: its north and east walls and the windows of the hall. The parking deck: its wall to the street, a closed one with ribs; railings and lamps are simple ones.
- How high the planted strip on (2093,2638) stands above its roof: 1.2 m. Walls and height of the two small houses at (1435,2299) and (1444,2311): 3.4 and 3 m.
- The colours of the render in the block at (1303,1448). That it is render: pale edges of walls in the aerial photo.
- (1906,2498): which bays are dark, and the walls to the court; the balconies to the south and along the tracks. Those to the west (six stacks) and to the court in the east (two and three) hang where the base map has a small roof over them; the steps from the street up to the court, and that it lies on a garage.
- The walls at Eklandagatan (1181,1437) and (1303,1448): guessed when built; a photo of the street side is now described in [Korsvägen](korsvagen-liseberg-orgryte.md#korsvägen-in-2023-from-four-places). The look of the yards and the backs of the works.
- One colour for each roof; in truth the side to the street and the side to the yard often differ.
- The heights at Eklandagatan (1318,1830) and (1399,1813): all houses of a block have the one height of the old outline. North of them, at (1181,1437) and (1303,1448), each house has its own, 16.8 to 22.4 m: the edge of the roof in the base map above the ground round the house.

## Still wrong
- The roof of (2031,2843) is a car park in truth; eleven cars stand there now, off the photo of 2025.
- The gearbox factory's grey south gable has a spiral stair in truth.
- At (2050,2840) the ground in front of the shop building rises in a bank, where in truth there is a level pavement.
