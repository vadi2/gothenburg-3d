# Mölndalsvägen, from Sankt Sigfridsgatan to the city's border, and the houses the map missed in Krokslätt (T53)

Looked at on 24 December. Walls: street photos on KartaView of 2022 to 2025 (CC BY-SA 4.0), seen only, none is in the repository. Roofs, outlines and colours:
the City of Gothenburg's aerial photo of 2025 and base map (CC0). x east, z south, in metres.

## Read off the photos
- (1984,2679) orange-red brick under red tiles, four floors, shops under arches. (2002,2730) works of red-brown brick with gridded dark windows, roof of green copper. (2012,2781) office in black-brown brick, sedum on the roof.
- (1995,2822), (2002,2853), (2018,2882): three offices like a comb, bands of grey sheet and glass; the ends to the street are black panels without windows. Between them and the street stand **two low floors of white sheet with shops, and cars park on their roof**: this building was missing on the map.
- (2079,2962) the long block at the crossing: pale beige brick, stretches of it laid as a lattice, the top two floors ochre, the ground floor dark.
- (2117,3071), (2066,3114), (2146,3120): red-brown brick, five and six floors, dormers. (2164,3190): white uprights and dark green panels.
- By the river: white slabs with balconies, a tower of blue glass with white bands (2156,2634), an office with an olive planted roof and a pale rim (2093,2638).
- (2308,3078) the works: orange-red brick in two floors with ribbons of windows, copper-green trim. On the aerial photo a front building round **four** light wells, seven long halls side by side, each under its own ridge, two long flat buildings south and east and two flat annexes north.
- World of Volvo (1830,1963): roof of red-brown sedum with a white rim 2.4 m wide; the upper floor has three lobes under dark grey sheet; pale paving reaches 4 m past the eaves, then beds, then sedum again; a winding pale path south-east of it. All traced from the aerial photo.
- (1906,2498) the new block, built by hand (`src/features/landmarks/milpale-block.js`): pale beige brick, dark bays, a dark ground floor. The base map gives two houses with a gap of 5 m between them at both ends; roofs at 16.3, 19.3, 21.7 and 24.6 m above the sea: olive sedum in the north, east and south, rust-coloured sedum round a terrace with plant boxes in the west, dark sheet on the highest part. A paved court with round beds, a small lawn, a sandpit and a pyramid of glass.
- (1777,3057): bent row, white walls, orange tiles, dormers.
- The two old blocks on Eklandagatan nearest the city, (1181,1437) and (1303,1448): roofs change from house to house, 18 and 22 houses, orange, brown, pink; one long dark roof in the south, at (1188,1513). A lawn in the western court.
- The two blocks south of them, (1318,1830) and (1399,1813): 15 houses each, red, orange, brown and grey side by side, rows of dormers on ten of them. Lawn in the courts, paving only along the walls (`pipeline/krokslatt_courts.py`).

## The houses that were missing
`pipeline/krokslatt-sheds.json` has 76, set by `pipeline/krokslatt_sheds.py`: garages, sheds, a hall in the yard at (2116,3144), a house at (1452,2298), the upper car park at (1509,2889). Outlines from the base map, checked one by one against the aerial photo.
Heights: the base map's roof lines above the city's height model. The white shop building is drawn by hand from the aerial photo; its 7 m are two floors, a guess.
Left out: rows of garages at (1736,3091), (1839,2575) and (1865,2568), where the street is mapped on top of them; a shed on the tram line at (1372,1639); a petrol station that was being taken down at (2203,3015).

## Guesses
- (1906,2498): which bays are dark, the balconies and all of the walls to the court; the steps from the street up to the court, and that it lies on a garage.
- The walls at Eklandagatan (1181,1437) and (1303,1448): guessed when built; a photo of the street side is now described in [Korsvägen](korsvagen-liseberg-orgryte.md#korsvägen-in-2023-from-four-places). The look of the yards and the backs of the works.
- One colour for each roof; in truth the side to the street and the side to the yard often differ.
- The heights at Eklandagatan (1318,1830) and (1399,1813): all houses of a block have the one height of the old outline. North of them, at (1181,1437) and (1303,1448), each house has its own, 16.8 to 22.4 m: the edge of the roof in the base map above the ground round the house.

## Still wrong
- (1357,1890), the south corner of a block, has a flat roof; the real one turns the corner under tiles.
- The aisles of the car parks on the roofs of (2031,2843) and (1509,2889) are mapped on the ground: the game takes them for a way through the building.
- No cars on the roofs of the white shop building and the upper car park.
- (2164,3190) has five to six floors in front and a low back; the map has one low outline. Heights wait for the city-wide work on them.
- At (2050,2840) the ground in front of the shop building rises in a bank, where in truth there is a level pavement.
