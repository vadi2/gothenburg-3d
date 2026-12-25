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

## West of the villas along the tram: Carnegie Äng and round it (T69)

671 houses, garages and sheds stand here in place of the plain boxes of `outskirts.js` (`pipeline/hagen-west.json`, `src/buildings/districts/hagen-west.js`): 215 homes in 50 rows on Viggstigen and its neighbours,
x -4990 to -4640, z 3560 to 3930, 127 wings of theirs, and 90 villas: x -4775 to -4700 north of them, z 3090 to 3130 as far east as x -4590, and x -4830 to -4540 south-east of them, down to z 4130. The villas between are in
`grimmered-villas.json` (T70); the five rows of terraces that were single houses there are cut into homes here, and 24 small annexes, garages and sheds beside its villas are added.

- **From brokers' notices** for Skrattmåsgången 18, 22, 24 and 57: built 1977 and 1979, two and a half floors, a balcony on the upper one towards the garden, roof tiles, walls of sand-lime brick and wood
  (one says sandstone and wood). None says which part is wood or what colour it has: the pale brick in the game is a guess, and there is no wood yet but on the balconies.
- **Measured in the city's base map and height model:** outlines and eaves. Two kinds of row. The tall one has eaves at 5.6 m, and between its gardens wings whose roofs fall on from there to 3 m, 4.6 m further out: a slope of 0.58,
  which the main roof has too here. The low one has eaves at 3 m. Homes are 7.2 m wide, or 6.2 m in some low rows; the rows were cut in equal parts, and each part has a dormer of its own in the photo.
  Garages and annexes dug into the slope that get less than 1.9 m from the height model are 2.3 m, a guess.
- **Seen in the photo of 2025,** roof by roof: ridges, gables, dormers, the colour of each roof (many homes have new tiles beside old ones), solar panels on 27 homes and six villas, and the walls of villas where a strip of them
  shows. The walls of the others are a guess: eight in ten white and the rest cream, as among the 36 that show (28 white, 6 cream, 2 yellow). The panels on the homes are one rectangle each, though several go round a dormer.
- **A guess:** where doors and windows are. The way into a home in a row is on its north-west side.
- **Two boxes of the outskirts had no house:** a gravel yard at -4965,3597 and a playground at -4921,3918.
- **Not there yet:** the school at -4950,3950, fences, hedges, drives and the paving between the rows.
