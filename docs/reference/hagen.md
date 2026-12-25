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
- **Not there yet:** the garden walls, fences, hedges and drives, and the rows of brown and orange tiles west of it, x -4900 to -4640, z 3620 to 3900.
