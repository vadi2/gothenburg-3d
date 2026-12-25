# Skår north of z 1700 (T64)

What was read off open sources for x 1790 to 3720, z 840 to 1700, and what is a guess. Older notes on the same ground: `skar.md`.

- **Drives, forecourts and patios**, about 720 (`pipeline/garden_paving.py`, data in `public/data/garden-paving.json`): read off the city's aerial photos of 2017 to 2025, as in Grimmered and Högsbo. A place is paved if it is neither green nor brown over
  the years; rectangles square to the house are fitted to it. Compared with the photo of 2025 at (1900, 1200) and (2100, 1000): most lie where the paving is. Small slivers beside houses are sometimes only shade or gravel. **Guessed:** asphalt where it is dark,
  not brown and touches a street, slabs everywhere else. **Not found:** paving under trees and hedges, and gravel, which looks like worn grass.
- **Roofs of Jakobsdalsgatan's blocks** (`src/buildings/districts/jakobsdal.js`): 19 of the 36 houses have one covering towards the street and another towards the court. Each colour read off the photo of 2025 from above; the table gives the inner one after the wall towards the court, and `sheetBy` in the look paints it.
- **Single houses** (`src/buildings/districts/skar-villas.js`): 22 roofs and two yellow walls, at (2285, 1035) and (2131, 1094), that the older tables had wrong, read off the same photo and those of 2017 and 2023. The walls of the other villas were compared in the same way: nearly all are white, and the yellow ones were right. **Guessed:** walls, where the south side does not show on it, and the storeys behind the gables.
- **The villa at (2033, 1154)** (`pipeline/blocks/skar_villas.py`) is newer than the survey: black hipped roof set back behind a broad pale terrace on all four sides. **Guessed:** its heights (eaves 6.4 m, terrace 6 m: the photo shows a row of windows below the terrace and walls higher than one floor). **Not done:** the pale square in the south-west corner.
- **Not done:** the step between the two halves of the brick house at (1902, 1164); the villa at (2143, 1001) is larger than its outline here.
- **83 canopies and roofed porches** (`pipeline/skar-north-canopies.json`, added by `python3 -I pipeline/krokslatt_sheds.py public/data skar-north-canopies.json`): the lines "Skärmtak" of the city's base map (`byggnad_l`), measured outline and height above the ground of the city's height model. Left out: outlines that are open, smaller than 2.2 m², lower than 2 or higher than 4.6 m, or inside a house of the game, twelve that the photo of 2025 does not show or whose shape is a sliver, and two over a street or a drive.
  Colours read off the photo for the nine of 15 m² and more; the smaller ones get the grey of `src/features/canopies.js`.
- **Orange tiles** (`src/buildings/districts/skar-clay.js`): 104 roofs that are plainly orange on the photo of 2025 keep more of their measured colour. Before, seen from straight above with the sun of 14:00, they were darker and duller than the photo
  (lightness 55 against 66, colour 22 against 32); at 25 of them it is now 64 against 67 and 28 against 32. A house is in the list if its colour on the photo is stronger than 30 (all in CIELAB).
<<<<<<< HEAD
- **Doors at the street** (`src/buildings/districts/skar-doors.js`, `under` in `src/buildings/extrude.js`): 120 villas whose ground falls by 2.2 m or more from corner to corner and whose nearest street lies in the lower 45% of that. They stood on a foot
  of stone 2 to 5 m high, with the front door at the side or in the air. Now the lowest floor is a real one, with a door at the street. The measured eaves stay where they are, so on the garden side some are still low: at 2340,1352 0.8 m above the lawn.
  Not read off a photo: that these cellars have windows of full size. Six more doors that opened onto a neighbour, a garage, a garden wall, a bed or a fence are now in another place, by guess.
- **Plain garden walls** (`plainWall` in `src/yards/plot-models.js`, in the whole city) show photographed concrete instead of one flat grey. That they are concrete and not render is a guess; the survey gives only place and height.
=======
>>>>>>> origin/main
