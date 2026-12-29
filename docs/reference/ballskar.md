# Bällskär: Legendgatan, Sonettgatan, Poetgatan

x 1000 to 1262, z -4440 to -3530, between the quarters on Litteraturgatan and the motorway. Built by T74 in place of the plain boxes of the horizon.

## Measured
- Outlines and eaves of 419 houses and sheds: the city's base map and height model, by `pipeline/western_villas.py`. The south wing (1156, -4391) of the western works on Rimmaregatan is missing there: its outline was read off the photo, its 3.5 m are those of the rest of that building. The house at (1113, -3546) has been pulled down.
- Roofs, their colours, hedges, kerbs, lanes and car parks: the city's aerial photo of 2025 and the base map. The asphalt is traced by `pipeline/far_ground.py`, the rows of cars were counted on the photo.

## What the photos show
- **Legendgatan, south of the middle of Sonettgatan's garages (z above -3911), 1973.** Pairs of houses under flat roofs, two homes to a house, in short rows round small gardens: upright boards, light red, end walls of grey sand-lime brick, a wooden balcony over the garden, stores and fences in red. South of them 14 low houses with flat roofs, each round a garden of its own, and by the car park one long row (1145, -3826), 4.6 m high. The facts are those of the older part in `src/buildings/districts/backa.js`.
- **Sonettgatan and Poetgatan, about 1980.** Rows of one and a half storeys, tiles in orange, red or dark grey, one roof window or small dormer to a home, a store of its own in each garden. Villas with a garage at the side. Garages stand in three to five rows by the street, the wide ones back to back.
- **The flats by the motorway, 1980.** Two storeys under low roofs of dark sheet, in lengths that step sideways. The stairs are on the lane between the two rows, the balconies on the outer sides; the house at (1180, -4080) has its glazed balconies towards the lane. End walls of cream plaster can be seen on the photo.
- **The nursery school** (1010, -4345): three wings under brown roofs round a glazed middle.
- **Rimmaregatan:** three low works with flat grey roofs, the western one L-shaped.
- **Between the houses on Legendgatan.** Narrow lanes, 3 to 5 m wide, run between the blocks. A pair of houses and the sheds across its garden close round two small gardens with a fence between them; a low house and its shed close round one. Before every home lies a terrace, of boards or slabs, then a little lawn. The common lawns have small sandpits.

## Lanes, gardens and fences on Legendgatan
East of x 1000. `closed` in `pipeline/far_ground/ballskar.json` outlines both quarters, and `far_ground.py` makes the lanes out of the gaps between the blocks: they lie in shadow on the photo, so its colours don't tell. The paths round the lawns and the curved one in the south are traced by hand. Fences stand where the city's base map has them.

West of x 1000 the same quarter goes on to the wood, with houses of Backa's (`pipeline/backa_far.py`, T72). Its lanes, terraces, fences and the path along the wood are in `ballskar-west-ground.js`, from `pipeline/far_ground/ballskar-west.json` (T65); the path along the wood, those round the lawns and those between the garages are traced by hand.

## Three rows in two halves
The rows at (1042, -4031), (1038, -4006) and (1072, -4188) stand on a level shelf in the hillside. The game's ground slopes 3 to 3.5 m under them, so `cut` in `pipeline/far/ballskar.json` halves them: each half stands on its own ground, a step of about 1.5 m between them that the real ones don't have.

## Guesses
How wide, how deep and of what each terrace is, and that the fences are 1.6 m of red boards. The colours of the walls, but for the end walls of the flats. How many balconies the flats have. The walls of the 14 low houses and of the long row. What stands on the playgrounds: from shadows. Which way 13 of the 29 garages open: the photo did not settle it. The seven of them that are 11 m wide have gates on both sides.
