# Klippan: the old manor house, the empty yard and the newest houses

For T23 (the manor), T42 (the yard's ground, a) and T39 (what is left of the newest houses). Sources in [photos.md](photos.md): [klippan-report], a heritage report of November 2022 with photos in late summer and one in winter, and [klippan-plan].
Compared at 13:00 in Standard on 2b625d4b3; not in Cinematic. The brewery, the sugar works and Sjömagasinet are in [klippan.md](klippan.md). (a) = assumed, (w) = written. Colours are read off small pictures.

| Place x,z | Real | In the game |
|---|---|---|
| **Kungsladugården's manor house**, -3353,1900 | Long low house of one floor in **cream-yellow upright boards** (`#a6a28b` with the gaps between the boards counted in, single boards about `#d9d0b0`, a). Front to the garden: **seven bays**, three windows, a green door under a small black hood with stairs and a rail on both sides, three windows; white frames, each window in small panes. **A tiled roof** `#af9089`, orange-red from the south, dark with moss from the garden, **plain gables with wide white bargeboards** (the hips this file first named are the photo's perspective; aerial photo of 2025); two broad black chimneys just on the yard side of the ridge. South-east gable: two attic windows between two **six-sided** ones, a pair of windows off the middle on the ground floor. At the north-west end a low porch and a wooden deck (base map), dark rails. **The side towards the empty yard** has the same six windows, in the middle a green door under a small saddle roof on white brackets, three low stone steps. Low grey stone foot `#454745` | Built since in `src/features/landmarks/klippan-manor-house.js` (T23, 25 December). Guesses: the windows of the north-west gable, how porch, deck and stair look |
| **Its garden**, north and east of it | Lawn, a wide asphalt path `#7e787f` close by the front, benches, two large old trees and a line of dense ones behind; a dark picket fence at the south-east end, towards Oscarsleden | Path, hedges and lawn are there; single small trees |
| **The yard to the south-west**, about -3400,1930 | Empty since the last buildings went in 2020 (w). **Gravel and worn asphalt in two colours**, grey `#8f8e8e` and pink-brown `#ab9991`, weeds in every joint, low concrete kerbs across it, tall yellow grass `#6e6241` and bushes at the edges; along the lane a **galvanised tube railing** | *Since built*: pink-brown gravel with weeds and kerbs, bushes and tall grass (seen on 1aadece8e); no tube railing yet |
| The brick tower, -3460,1880 (a) | On the long side two deep columns of glazed balconies, on the gable open dark balconies and one deep glazed column; roof windows and a glass box on top | Shape and brick right, fewer balconies |

The low brick house with an orange roof between the office and the lawn flats is right.

**Order by effect:** the manor and the yard's ground (both built since); the railing along the lane.

## Built from this page and the plan's photos (T39, 25 December)

In `src/buildings/districts/klippan-new.js`: the office (-3440,1922), the lawn flats (-3415,1885), the big block (-3482,1939) in its two heights, and the quarter by Oscarsleden: four brown brick rows, three white cubes,
the black terrace (-3450,2004) and the black shed (-3424,1962).

Read off slanting aerial photos, so assumed: the sides nobody photographed from the ground (the office's south-west side, the flats' side to the lane and their door there), where the higher part of the big block begins
and that it is about 31.7 m high, the height of the terrace (6.2 m over its foot; the survey says 4.7, too low for its two floors), the sizes and the places of single windows.

**What still differs:** the big block's windows are small, dark and upright, not white-framed, and two stacks of white balconies hang on its south side; the terrace is black down to the ground, with a lopsided roof that ends in gables and reddish porches in the yard, in the game it stands on stone under a hipped one; the galleries of the lawn flats
have rails of tubes, in the game they look closed from afar.
