# The police headquarters on Skånegatan and its square, Ernst Fontells plats

Read off one photo of the square (Anna Reuter Metelius, ©, in [centrum], PDF page 32; spring, sun on the north wing) and the city's aerial photos of April 2025 and of 2021 (Ortofoto, CC0).
The 2025 one shows this house only in coarse squares, so shapes come from 2021. Compared in Standard on 99aea72a0, 14:00.
**Seen** unless marked (a) = assumed, (w) = written in the book, (d) = in the map data. Places in metres, x east, z south; the house is at 922,142.

Built in 1967 by Backström & Reinius, nine floors, Helsingborg brick; one more floor in 2006 (w). The main building has a U-shaped office house on either side (w): in the table each brick bar with its two wings is one U, and the spine between them the main building (a).
For the drive with its two rows of young trees and the lawns beside it see also [smalandsgatan.md](smalandsgatan.md). Right in the game: the outline, dark red-brown brick, white window frames, the green copper edge.

## From above: slim bars round courts, not one block (row 205)
*Game*: the whole outline, 93 x 228 m, stands at one height, in the same brick and under one pale grey lid, with three small shafts in it. The map has the police and what is joined to them as a single outline. Real, from north to south
(outer edges from the map, the rest from the 2021 photo, where tall roofs seem to lie up to 3 m too far south):

| Part | x | z | Roof |
|---|---|---|---|
| **Long glazed house** in the north-west, a building of its own, not brick; a link at z 131 to 140 joins it to the next | 875 to 894 | 28 to 144 | Rows of blue-grey glass panes along both sides, a long pale raised strip down the middle |
| Bar across the north end, not brick, by its look younger than the rest (a): glassy, pale green-grey front to the south | 908 to 968 | 126 to 144 | Pale grey `#b4babd`, a long low box on the western two thirds |
| **Yard** between it and the brick house | 920 to 957 | 145 to 180 | In the middle a **low roof with brown sedum** (a), on both sides the ground; a low flat link along x 909 to 919 |
| Two short wings, west and east of the yard | 909 to 920; 957 to 969 | 160 to 180 | Framed glass or netting, perhaps over the exercise yards of the cells (a; that such yards are on the roof: w), one small green-edged hut on each |
| Brick bar | 909 to 969 | 179 to 189 | Grey felt `#707979`, brown-red lines (rails or pipes) all along it |
| **Spine** | 931 to 950 | 189 to 226 | The same grey, three raised boxes one behind the other |
| **Court under a glass roof**, west of the spine | 916 to 931 | 192 to 227 | Pale glass in squares `#b2bdbd`, falling both ways; clearly lower than the bars, about 15 m up (a) |
| **Hall** beside it | 900 to 916 | 194 to 224 | Plain and nearly white in the sun `#d6d9d3`; as low as the glass (a) |
| West part | 878 to 909, middle only to 898 | 180 to 238 | White `#ced2d5` with pale green fields and a brown square; a lattice mast; about as high as the brick (a) |
| Low roof with a **garden**, lawn and curved paths | 878 to 898 | 157 to 180 | Lawn `#908869` in spring; low (a) |
| Brick bar, south | 909 to 968 | 226 to 237 | Grey, and round the end of the spine a large raised part all in **green copper** `#92a299`, which runs on along the bar to its east end |
| Two wings to the south, a lawn with trees between them | 909 to 920; 958 to 968 | 237 to 256 | West: panes, blue-grey `#9da9ad`. East: green copper sheet `#7a8a87` with three hatches |

How low the lower parts are is taken from how far their edges move between the two photos: the brick bars' by 7 to 8 m, the hall's and the porch's by 3 to 5 m.

**Height: 26 m, not 33.** `buildings.json` has the measured 26.0 (d), but the list in `src/buildings/postwar.js` lifts the house to 33 m. That number is from this folder (nine floors of 3.6 m, assumed) and was too high.
In the photo the front has seven rows of windows, about 3 m from one to the next, up to a copper edge some 23 m above the square (a); the dark set-back gallery makes the rest (a).

**Built on 30 December** as a model on the one outline: `src/features/landmarks/police-headquarters.js`. Its edges and heights are the city's base map's, above the sea: brick bars and spine 31.55 m (24.85 over the square), the white west part 31.7, the glassy bar 31.5, the long glazed house 32.35, the links 25.4, hall and glass court 16.8, the porch 19.45, the yard's roof 10.6 and the garden 7.8. *Game* on this page is the house before that.

## The front to the square (row 206)
The square lies between the two brick bars; its back wall is the spine's east side, 37 m wide (d). Photo from about 975,208 facing west (a).

- **Seven rows of windows**, then a brick band laid with upright ribs, a **thin copper edge**, a **dark open gallery** set back behind it, and a second copper edge above on wide dark eaves. *Game*: ten rows straight up to the roof.
- **Wide and narrow windows mixed**: 22 in the top row, 14 wide ones of two panes (about 1.6 x 1.65 m) and 8 narrow ones of one pane (0.6 m), in no strict order and not the same in every row; slim brick piers between them. *Game*: one size, evenly spaced.
- The **top row is taller**: under each window a panel of ribbed green copper, `#3c4d50` to `#47585c` in shade.
- Ground floor: larger windows, nearly as wide as high; at the north end a glazed door.
- **North wing**: only narrow single windows, close together in the lower rows, far apart in the top ones. The south wing mixes wide and narrow like the middle.
- Brick `#50413d` in shade under cloud, pinkish `#a89382` in sun, with darker and lighter bricks. *Game*: `#221612` in the shade, nearly black.
- **The porch**, 9.5 m wide and 3.3 m deep (d: 949 to 952.4, z 203 to 212.6), about **11.5 m high** (a), so up to the middle of the fourth row. Smooth **pinkish stone** `#7a6f69` in upright slabs with pale joints; **eleven upright slots of dark glass in two tiers**,
  each 0.6 m wide and 3.2 to 3.4 m high with one bar across the middle and a black frame; below, glazed doors between stone piers; a flat roof with a green copper edge (roof pale green from above). Two painted emblems stand on it: leave them out.
  *Game*: the porch's outline is there, but as part of the house: a tower of windows that rises to the roof and a little above it.

## The square (row 207)
- **Paved from wall to wall in pale slabs**, `#a6a5a3` in the sun in 2025, with **paler stripes** `#b0b0ab` running north to south about 0.7 m apart, from the porch across the street to x 980, between z 201 and 221. *Game*: dark asphalt, with a wedge of slabs in the north-east corner.
- Long **sitting walls of rough grey granite**, about 0.5 m high (a), in front of the house on both sides of the porch, with a gap towards the doors.
- Four or more young trees in black iron supports, two on each side; at least five grey lamp posts with flat round tops, two of them close together on each side of the porch. *Game*: two round trees in the north corner.
- Cars park in two short rows, x 964 to 969 and 975 to 980, z 191 to 203.
- **North of the square there is no street**, only a footpath of pale slabs about 3 m wide at x 969 to 972 between the house and the lawn. *Game*: a carriageway with kerbs from 971,132 to 971,196 (`unclassified` in `roads.json`), which ends in a round tip on the square, with a car on it.
- East of the street by the car park: three **bicycle shelters** with pale ribbed roofs, two from x 984 (11 m long at z 220, 7 m at z 227) and one along x 999, z 215 to 226. *Game*: bare slabs and asphalt.

## Checked at the same time, from where the book's photos stand
Right: the pale stone house on Kungsgatan by Ekelundsgatan (set-back top floors, rows of windows, canopy); NK's closed dark wall (its material: [kvarteret-varnamo.md](kvarteret-varnamo.md)); the two banks on Östra Hamngatan, one in white marble, one in dark cast aluminium;
Opalen's hotel and the slab beside it. Opalen's front slab (1093,766) has been raised since the photo, so it cannot be compared with it.

**The violet office house at Södra Vägen and Storgatan (451,592; row 208)** has its sheet, its bands of windows and its eight floors. Its foot is missing. Photo (Sanja Peter, ©, [centrum] PDF page 72, from Parkgatan):
- a **shop floor** of large panes between slim posts, pale signs over them, about 4 m high (a);
- over it a **thin canopy with a green copper edge** running round the corner along both streets, and right above it one low band of large panes before the violet sheet begins (names on the house: leave them out).
- Built so on 30 December (`src/buildings/districts/violet-office.js`); 23.5 m high, the city's base map's, not 29. *Game* before: bands of violet sheet and office windows down to the pavement, seen from 462,552 facing yaw 196.
**Norges Hus** (1150,480) is still a red-brick box; T40 has it in hand (`norges-hus.md` comes with it).
