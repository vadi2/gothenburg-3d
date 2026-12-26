# Burås in Krokslätt

From Framnäsgatan south to Kullegatan (x 1060 to 1850, z 2400 to 3060). The looks are in `src/buildings/districts/buras.js`; the villas north of it are in
[krokslatt-slope.md](krokslatt-slope.md).

Sources: the city museum's book on Gothenburg's buildings worth keeping (vol. 1 part 1, pages 142 to 148, with maps and photos), an air photo of 27 October 2013
(Wikimedia Commons, "Aerial photo of Gothenburg 2013-10-27", no. 161) and the city's aerial photo of 2025 for roofs ([open-geodata.md](open-geodata.md)).

## Read off the sources
- **Buråsskolan** (1570,2567), A. Fuhre, 1925 to 1927: two wings on **four floors**, lower ones at both ends, **yellow handmade brick**, slate roof, chimneys clad in copper,
  plinth of dark gneiss. In the bend, facing east (1597,2563), an **entrance like a tower**, barely two metres above the eaves, under a flat gable: a horseman in stone in an arch,
  rusticated stone pilasters either side of a tall stair window.
- **Kvarteret Rusken** on Fredriksdalsgatan (1745 to 1850, 2790 to 2960), 1948: an angled row and five slabs, **three floors of yellow brick**, red tiles with slopes all round,
  yellow chimneys, balconies of corrugated sheet.
- **Örgryte's hospital for epidemics** (1674,2622), 1902: boards, two floors under a broken roof, a stair tower with a small dome at each end; red roof in 2025.
- **Terraces** (1538,2404), (1559,2437), (1590,2402): yellow-brown brick, black roofs, white balconies. The ground falls ten metres under the last one: three floors downhill.
- **Three stepped blocks** (1441,2474), (1469,2444), (1501,2461): **white walls** on all six aerial photos of 2015 to 2025 (red-brown brick, as this page said, was wrong), four floors, flat pale brown roofs with white rims. The base map gives the parts: 57.6 and 58.3 m above the sea in the middle, 55.1 on the wings. The second has the plan of the first, the third stands the other way round.
- **Lilla Glasmästaregatan** (1475,2627): pale yellow walls, as light as the yellow brick of Kvarteret Rusken on the aerial photos of 2017 and 2021, a comb of two wings at an angle. One slope rises from the outer eaves (55.8 m) to ridges of about 59.3; narrow slopes fall towards the court, with an upright strip between them (57.0 to 58.5). In front a car park on a deck, 2.5 m above the grass. (1440,2618): a tower of six floors (61.6), one lower on its sides (58.8), on a base of one floor.
- **The terrace** (1298,3005): four sections that step down the street, eaves 52.4, 51.5, 50.5 and 50.4 m above the sea, four homes in each. Dark red tiles towards the street (brown on the lowest section), orange ones towards the gardens, there a dormer five metres wide of green copper on every home.
  These three are built by hand: `src/features/landmarks/buras-steps.js` and `fridkulla-terrace.js`.
- **Glasmästareplatsen**: an angled block (1310,2659) and slabs (1281,2683), (1400,2668) with weathered tiles and slopes all round; south of the street orange
  tiles, with a dormer or a skylight at every bay.
- **Fridkullagatan** (1202 to 1237, 2660 to 2704): pale render, three floors, brown tiles. (1244,2647): red-brown brick, two floors.
- Round **Kullegatan** (x 1320 to 1670, z 2965 to 3050): pale render, orange and red tiles.
- New tiles since 2013: (1128,2609), (1148,2570) and (1622,2511) are orange or red now, (1624,2438) is black. The game follows 2025.

## Guessed
- The heights of the school's two outer wings (10.8 m in the north, 9 m in the south, where the ground is higher; three floors), of the link in front of the southern one and of the hospital's stair towers.
- Stepped blocks and terrace: the rows of windows, the doors and which walls have balconies (the base map shows where canopies are, the aerial photo some balconies); pale render on the terrace; the slope of the comb, worked out from the heights at its corners.
- **Light render on the slabs** round Glasmästareplatsen, Cosselsgatan and Stuxbergsgatan (looks `burasWeathered`, `burasDormers`, `burasSlab…`, `burasModern`): no photo at hand
  shows their walls. The book only says "stone houses on three floors, 1930 to 1950". Five of them stood in the game as houses of boards.
- The hospital's colour (the book's picture is black and white), and boards instead of render on the villas.

## Still wrong
- The stone round the school's entrance and the stair window are missing.
- The long blocks (1500,2860), (1607,2965) are not done.
