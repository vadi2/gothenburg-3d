# Hagen

West of Sandarna, north of the tram and the motorway, just beyond the old edge of the map (x -4180 to -3973, z 2785 to 3130). Read off the City of Gothenburg's
air photo of 2025 and base map (CC0) and OpenStreetMap on 25 December.

- **Långedragsvägen** has the shops and offices. 24: dark grey roof, only its south wing red. 22: a bakery, dark grey roof. 20: a low roof, pale grey. 18: a gambrel roof with orange
  tiles, one floor and two in the roof. 21 and 23: orange-brown tiles, a wide box dormer to the north. 31: grey. The house at (-4090,3085): orange tiles, two eight-sided turrets under
  ochre roofs on the street side and a round red dormer between them. Asphalt round all of them.
- On an air photo a steep slope to the north lies in its own shade and looks nearly black. The colour of a roof is that of its south slope.
- **The villas** stand on Platinagatan, Silvergatan, Bronsgatan and Malmgatan: orange, brown and grey roofs, most with gables across the ridge, read one by one (`src/buildings/districts/hagen.js`).
- **Heights** come from the city's survey (eaves). Two that the map only guessed, and got far too high, were judged by their shadows: (-4089,2916) and (-4158,3023).
- **The walls are a guess**, on the shops as well as the villas: no open photo of them was found.
- The allotments between Långedragsvägen and the tram, and the houses west of x -4180, are in `pipeline/grimmered_grounds.py` and `beyond_edge.py` (T70).

## West of x -4500 (T69)

The villas on both sides of the tram to Långedrag, x -4770 to -4500, z 3090 to 3685, and x -4640 to -4500 down to z 3830. 392 houses, garages and sheds stand there in place of the plain boxes of `outskirts.js`
(`pipeline/hagen-west.json`, `src/buildings/districts/hagen-west.js`).

- **Measured:** outlines and eaves, from the city's base map and height model. Eleven garages and annexes dug into the slope get less than 1.9 m from that: they are 2.3 m, a guess. Another 15 so low are terraces and frames
  and were left out. Where a gable has a survey outline of its own, level with its house, the two are one house here (eleven times).
- **Seen in the photo of 2025**, roof by roof: ridges, gables, dormers, tiles (`roofs.json`), solar panels on ten roofs, and the walls where a strip of them shows. The walls of the others are a guess: nine in ten white, as among those that show.
- **Moved:** the garage at -4679,3397 stands 1.8 m farther north than it is, because the game's street is wider there than the real one.
- **Not there yet:** the garden walls, fences, hedges and drives.

## Carnegie Äng (T69)

The rows of homes on Viggstigen and its neighbours, x -4990 to -4640, z 3560 to 3930, and the villas south-east of them down to z 4130, x -4830 to -4540
(`pipeline/carnegie-ang.json`, `src/buildings/districts/carnegie-ang.js`). 215 homes in 50 rows, 127 wings, 47 villas, and garages and sheds.

- **From brokers' notices** for Skrattmåsgången 18, 22, 24 and 57: built 1977 and 1979, two and a half floors, a balcony on the upper one towards the garden, roof tiles, walls of sand-lime brick and wood
  (one says sandstone and wood). None says which part is wood or what colour it has: the pale brick in the game is a guess, and there is no wood yet.
- **Measured in the city's base map:** two kinds of row. The tall one has eaves at 5.6 m and between its gardens wings whose roofs fall on from there to 3 m, 4.6 m further out: a slope of 0.58, which the main roof
  has too here. The low one has eaves at 3 m. Homes are 7.2 m wide, or 6.2 m in some low rows; the rows were cut in equal parts, and each part has a dormer of its own in the photo.
- **Seen in the photo of 2025:** the colour of each roof (many homes have new tiles beside old ones), a wide dormer to the north-west and a small one to the garden on every home of the low kind, solar panels on 27 homes
  and three villas. The panels are put on as one rectangle each, though several go round a dormer.
- **Two boxes of the outskirts had no house:** a gravel yard at -4965,3597 and a playground at -4921,3918.
- **Not there yet:** the school at -4950,3950, fences, hedges and the paving between the rows.
