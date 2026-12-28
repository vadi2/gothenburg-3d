# Two houses by the ponds, some roofs round Änggården, and where the doors are

Sources: the city's base map (Baskarta, CC0: outlines, eaves, roof edges, canopies, with their height above the sea), its ground model, its aerial photos of 2019, 2021, 2023 and 2025, and OpenStreetMap (ODbL) for the doors. Heights are roof less ground. Positions are x, z in the game.

## The bird house by the seal pond, -1808,2488

In the game: `src/features/landmarks/bird-house.js`.

- **Measured:** the outline, the eaves of the ring 2.4 m up, its roof up to 4 m on the wall of the hall.
- **Seen from above:** a six-sided hall under orange tiles that end in a small lantern with a green hood; round it five long glass roofs with pale bars, green sheet at the corners; a forecourt in the north.
- **Paved** (2025): west of it as far as the lane in the south, and between it and the ponds (`pipeline/asphalt_yards.py`).
- **Guessed:** every wall, the doors, the top of the tiles (7.4 m) and of the lantern.

## The restaurant by the big pond, -1178,2660

In the game: `src/features/landmarks/pond-restaurant.js`. Its north front, terrace and shore were already read off photos.

- **Measured:** the block in the north has its eaves 7.4 m above the terrace, the long part behind it 4.4 m, the rooms at the south end 3.1 m. So the round part is one high floor, not two. The canvas along its curve hangs from 3.1 m down to about 2.1 m and is 4 to 4.8 m deep; in the game it begins at 3.35 m, clear of the windows, whose height is a guess.
- **Seen from above:** a low hipped roof of mid grey on the block; on the round part a grey roof that rises from the curve to a flat top, with machines and three large boxes along the east side; the canvas is cream. Rows of small tables outside it, and about forty white ones on the lawn in the north (23 in the game, clear of the paths).
- **Guessed:** how steep the roofs are, the east side, the windows under the canvas.

## Its terraces

In the game: paving `pipeline/pond_terraces.py`, tables `src/yards/pond-terraces.js`, canopy `src/features/landmarks/pond-canopy.js`.

- **Seen from above, 2025:** reddish slabs round the house as far as the trees on the shore, and a second piece by the path in the north, 2300 m2 together. On the large terrace in the south rows of tables for four, white and wood with dark chairs, and long tables of wood by the canopy; white tables in the north. The grey hall of the map at (-1180,2697) is a pale roof with a strip of glass along its east side; a small round house of the map is gone.
- **Guessed:** that this roof stands on posts and has a bar under it, its height, the railing, how the chairs look, and the exact place of each table.

## The park's work yard by Vedbacken, -1915,2715

In the game: `src/features/landmarks/park-yard.js`, `src/features/park-yard-vans.js`; the asphalt in `pipeline/asphalt_yards.py`, one store cut in `pipeline/blocks/park_yard.py`.

- **Measured:** the outlines and heights of the houses.
- **Seen from above, 2025:** asphalt between all the houses and in the turning place before them; pale, grey and blue-grey roofs; five containers, one of them blue and one rust red; a skip, a row of red machines, about nine vans. Four sheds of the map are gone.
- **Guessed:** every wall, what the machines are, and what stands in the open store.

**The farm's yard north of it, -1862,2660** (also in `park-yard.js`): two rows of goods in the middle, orange and green skips, more goods along the wood where the map has a shed, trailers by the long blue shed, all from the photo of 2025. What the goods are is a guess. The trailers stand 2 m nearer the shed than in the photo, clear of the lane of the map.

## Three more roofs

T52 put the houses that the map did not have in place; these are closer to the photo of 2025. Looks in `src/buildings/districts/anggarden-new.js`.

| Place | Measured | Seen from above, 2025 |
|---|---|---|
| -441,2184 | two floors, 6.8 m, and one floor of 3.3 m in the west, cut in `pipeline/blocks/medicinaregatan_modules.py` | Twelve narrow roof strips with bright blue edges and blue stairs: put together from modules. Until 2023 a larger flat house stood here |
| -1909,2720 | 2.8 m | Black roof, in the park's work yard |
| -770,2435 | the map's height | A very low hipped roof of dark slate-grey sheet with four small vents along the ridge |

No photo shows their walls: the colours are guesses.

## The kiosk in Slottsskogen, -1453,2213

It was a shed without a door or window. **Measured:** the eaves are 2.8 m above the lowest ground, and there are doors in the north and west. In the game it is 3.9 m, because the ground falls more across the house there and doors need the room. **Seen from above:** a roof of faded red sheet that slopes to all sides, with a chimney. **From the map:** the grey-blue of the walls. **Guessed:** that they are boards, and the windows.

## The row at Änggårdsgatan's north end, -1091,2915 to -1062,2882

Five homes under one ridge. On all photos every home has **two dormers to the garden and one to the street**, under reddish sheet. The game had none on three homes, and one to each side on the two others.

## Doors

218 doors on 89 houses, from the nodes with `entrance` in OpenStreetMap, written by `pipeline/entrances.py`. The game uses most of them: `entrances.js` leaves out doors between two houses, those of sheds, and those in walls under 5 m. Emergency exits and doors for goods are left out. Houses there without a mapped door keep the ones the game makes up. Four more are set by hand in `src/buildings/districts/entrances.js` and are guesses.
