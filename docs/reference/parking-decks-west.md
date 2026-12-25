# Parking decks on Hisingen, and two in Majorna

Read on 25 December 2026 off the city's aerial photo of 2025 (Ortofoto 2025, Göteborgs Stad, CC0). x is east, y is north, in metres. In the game: `src/buildings/districts/parking-west.js`
(the houses, and where the cars stand) and `src/features/roof-cars.js` (puts them there).

| Deck (x, y) | On the photo | In the game |
| --- | --- | --- |
| -2912, 790 | Pale deck, four columns of cars along the length and a row across the south end, 75 in all; a stair house at the south-west corner | Four levels in the height of the map (10.6 m), 71 cars |
| -3925, 2300 | Grey asphalt, two stair houses, few cars | Two levels, 10 cars |
| -3847, 2246 | Grey asphalt, one level, few cars | One level, 1.8 m as in the map, on the ground floor of the survey (it lay partly under the ground before), 5 cars |
| -2642, -400 (Eriksberg) | Long roof under moss against the rock, no cars | Closed garage with a planted roof |
| -2820, -1720 (Majorna) | Pinkish asphalt, 12 cars seen, some in shade; its long north side stands over the yard below | One level, 4 m: its top as high as the street south-east of it |
| -2755, -1222 (by Oscarsleden) | Grey asphalt, a ramp from the north, 4 cars | One level, 4.7 m, without the ramp |
| -2470, 651 (Lundby, under the rock) | Two decks: the northern one 28.8 to 29.9 m above the sea, the southern one 26.7 (survey); reddish asphalt, eight rows of cars, 142 in all, two of them beside the deck | Cut in two (`pipeline/blocks/lundby_levels.py`), level, 138 cars; the row against the wall between the decks moved out 1.4 m |
| -1743, 1568 (Wieselgrensplatsen) | One pale deck at 14.6 m above the sea (survey), level with the streets but for the north side; a stair house, a dark roof with three vents let into it, a ramp in the south-west corner, 20 cars | One level, a metre higher than surveyed, because the game's street west of it is; without the ramp |
| -1863, -15 (Lindholmen) | Pale deck round a slot, two white stair houses 5 m above it (survey), 16 cars | Three levels, flat, 15 cars, without the slot; the look is in `lindholmen.js` |

**Not seen, assumed:** how the sides look. Those of the first three and of the two at Lundby are drawn as dark openings between bands of concrete; the garage has closed walls; the number of levels comes from the height in the map. The photo shows the roof edge up to a metre beside the map's
outline: cars that would have stood in the parapet moved in, and five that then had no room are left out.

**Looked at and left:** `parking` at -2968, -464 lies under the blocks and is not seen. The deck in Högsbohöjd (-3314, -3866) is Team B's and is built as itself.
The heights of the two in Majorna are judged from the ground behind them and the shadows, not measured.
