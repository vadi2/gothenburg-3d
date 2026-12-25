# Skår north of z 1700 (T64)

What was read off open sources for x 1790 to 3720, z 840 to 1700, and what is a guess. Older notes on the same ground: `skar.md`.

- **Drives, forecourts and patios**, about 720 (`pipeline/garden_paving.py`, data in `public/data/garden-paving.json`): read off the city's aerial photos of 2017 to 2025, as in Grimmered and Högsbo. A place is paved if it is neither green nor brown over
  the years; rectangles square to the house are fitted to it. Compared with the photo of 2025 at (1900, 1200) and (2100, 1000): most lie where the paving is. Small slivers beside houses are sometimes only shade or gravel. **Guessed:** asphalt where it is dark,
  not brown and touches a street, slabs everywhere else. **Not found:** paving under trees and hedges, and gravel, which looks like worn grass.
- **Roofs of Jakobsdalsgatan's blocks** (`src/buildings/districts/jakobsdal.js`): the houses round the courts have one covering towards the street and another towards the court. Each colour read off the photo of 2025 from above; `sheetBy` in the table gives the inner one.
- **Single houses** (`src/buildings/districts/skar-villas.js`): 22 roofs that the older tables had wrong, read off the same photo. **Guessed:** walls, where the south side does not show on it, and the storeys behind the gables.
- **The villa at (2033, 1154)** (`pipeline/blocks/skar_villas.py`) is newer than the survey: black hipped roof set back behind a broad pale terrace on all four sides. **Guessed:** its heights (eaves 6.4 m, terrace 6 m: the photo shows a row of windows below the terrace and walls higher than one floor). **Not done:** the pale square in the south-west corner.
- **Not done:** the step between the two halves of the brick house at (1902, 1164); the villa at (2143, 1001) is larger than its outline here.
- **85 canopies and roofed porches** (`pipeline/skar-north-canopies.json`, added by `python3 -I pipeline/krokslatt_sheds.py public/data skar-north-canopies.json`): the lines "Skärmtak" of the city's base map (`byggnad_l`), measured outline and height above the ground of the city's height model. Left out: outlines that are open, smaller than 2.2 m², lower than 2 or higher than 4.6 m, or inside a house of the game, and twelve that the photo of 2025 does not show or whose shape is a sliver.
  Colours read off the photo for the nine of 15 m² and more; the smaller ones get the grey of `src/features/canopies.js`. After running the script take `public/data/roofs.json` from git again and add only the new lines: the script sorts the whole file anew.
