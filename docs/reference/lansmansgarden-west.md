# Länsmansgården, its western half, its northern end and the hill behind

x -5000 to -4500, z -3200 to -2538; x -5000 to -4000, z -3440 to -3200; and x -4500 to -4000, z -3750 to -3440: beyond the old edge of the map. Until 26 December the game drew plain boxes there. Now it has the 155 outlines of Overture Maps
(`pipeline/beyond_edge.py`, strips `lansmansgarden`, `lansmansgardennorth` and `lansmansgardenhill`): 143 with the eaves measured in the city's base map, the roofs in the colour of the aerial photo of 2025, and a look for each house
of any size in `src/buildings/districts/lansmansgarden-west.js`. The city's height grid ends at z -3568: the nine houses that reach beyond it (four villas, three sheds, the long bent slab, the hall for cars) are in `far-houses.json`, by way of `pipeline/lansmansgarden-far.json`, as houses of `buildings.json` would sink into the hill there. East of it: [biskopsgarden.md](biskopsgarden.md).

## Seen in the aerial photos of 2019 to 2025

| Where (x, z) | What |
| --- | --- |
| Fifteen long and bent houses, -4623,-3081 to -4598,-2926 and -4507,-3352 to -4511,-2994 | three floors, 11 m; yellow walls with white balconies to the south; low hipped roofs, brown-grey, dark on -4598,-2926 and -4511,-2994, grey-green on -4623,-3081, blue-grey on -4530,-3305; single small chimneys |
| Ten in the south, -4657,-2807 to -4719,-2571 | three floors, 11 m; red-brown ends, white balconies on both long sides; low hipped roofs of green-grey sheet with chimneys in pairs |
| Seven in the north, -4368,-3456 to -4244,-3208 | three floors, 11 m; dark grey sheet, solar panels on the west side; the ends orange (-4353,-3385, -4374,-3309, -4320,-3494) or peach |
| The white quarter, 45 houses, -4722,-3162 to -4788,-2933 | villas of about 90 m2 with the ridge along the longer side, and rows of three to five homes; two floors; brown-grey sheet north of z -3040, pale green-grey south of it; white edges |
| Three bent houses of six floors on the hill, -4116,-3653 · -4115,-3495 · -4172,-3398 | 21 to 22 m, up to 175 m long; peach walls, balconies on both sides, a flat dark roof with a row of lift houses and a wide edge of sheet: turquoise on the northern one, red on the others. The red ones come down in steps at their ends (-4115,-3495 at both, -4172,-3398 in the north): three below the top one, four in the south of -4115,-3495, 2.6 to 2.8 m each, but the first under the top one 5.4 m in the north and 2.1 m in the south; on each a sunken terrace between slopes of brown tiles (`src/buildings/districts/lansmansgarden-steps.js`) |
| Beside them | a hall for cars under orange sheet, -4034,-3557; three rows of garages under brown tiles, -4100,-3460 to -4076,-3451 |
| Two towers in steps, -4120,-3354 and -4106,-3308 | eight floors, white, dark flat roof |
| A tower by the main road, -4000,-3396 | lower at two corners, pale grey roof, dark ones on the corners; its height, 16 m, from the shadow |
| -4031,-3332 · -4057,-3273 · -4034,-3249 · -4039,-3212 | new in 2021; cream and white, dark roofs in steps: on the two long ones a strip of grey sheet along the wood, and slopes of dark and lighter sheet in turn that rise to the west (`src/buildings/districts/lansmansgarden-roofs.js`; how steep is a guess) |
| The bent house, -4089,-3182, and the shops, -4377,-2920 | dark ridges that meet at the bend, hipped gables and panels towards the paved yard; the shops' western part under dark felt, a joint of green glass, eight rows of panels on the white hall |
| The school at -4294,-3300 | in the shape of an S, sedum on the roof |
| The nursery at -4542,-2874 | in the shape of a cross, sedum, a white lantern 11 by 30 m over the middle |
| The house round a yard at -4723,-2863 | one floor, brown-red tiles |
| Four parking decks, -4686,-3143 · -4699,-2994 · -4418,-3340 · -4545,-2807 | one level above the ground, cars on top |

## Between the houses, in the photo of 2025

- **Car parks:** ten with bays, 386 bays in all, and the garages' yard; the cars were counted row by row (`pipeline/lansmansgarden_bays.py`, `asphalt_yards.py`). The four decks have cars on top, counted as well.
- **The sports ground:** a green pitch of 105 by 65 m, a basketball court beside it, four red tennis courts north of the school, and a training ground of 90 by 17 m with a red lane round blue and green rubber, -4809,-2540. South of the pitch a plain lawn.
- **The preschool at -4600,-3190:** an apron of asphalt before its gate, a pitch of gravel, a round of sand (`src/yards/far/seen-from-above-west.js`). No house stands there.
- **In the woods:** a pitch of grey gravel in two parts by the club house, -4930,-2985, and a court of dark asphalt, -4460,-2584.
- **Others:** the round school's green pitch, a pitch of pinkish gravel at -4567,-3233, a worn tennis court by the towers, -4062,-3396.
- **Playgrounds:** pits of sand among the yellow and red-brown houses, the nursery's winding path with three pits, four rounds in the school's yard (`src/yards/far/lansmansgarden-west.js`).

## Guesses

- That the yellow and the red-brown walls are brick, by the colour. No photo from the street was at hand.
- Colours of walls that face north, the place of each balcony, doors.
- Of the red houses' steps: the edges of the roofs are in the base map as single points, so where one step ends is right to about 2 m, and the western side of each end, up to 3 m lower than the eastern in the map, is drawn as high as the eastern. The slopes rise 1.8 m, a guess from their shadows; the small gables across them are left out. That the hall at -4034,-3557 is for cars is the map's word; its walls show in no photo.
- Which sort each thing on the playgrounds is: read off its shadow.
- The height of the garages (2.4 m) and of two decks that the base map has no eaves for (3 m).

## Left

Hedges and beds round the yards, the tram's loop at -4212,-3325; the round roofs' single dormers; the big house across the border at -4519,-2343.
