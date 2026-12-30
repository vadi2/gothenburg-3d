# Parking decks on Hisingen, and six in Majorna

Read on 25 December 2026 off the city's aerial photo of 2025 (Ortofoto 2025, Göteborgs Stad, CC0). x is east, y is north, in metres. In the game: `src/buildings/districts/parking-west.js`, and `biskopsgarden-decks.js` for Biskopsgården
(the houses, and where the cars stand) and `src/features/roof-cars.js` (puts them there).

| Deck (x, y) | On the photo | In the game |
| --- | --- | --- |
| -2912, 790 | Pale deck, four columns of cars along the length and a row across the south end, 75 in all; a stair house at the south-west corner | Four levels, 13.4 m: the top at the height over the sea it has in the city's base map; 71 cars |
| -3925, 2300 | Grey asphalt, two stair houses, few cars | Two levels, 10 cars |
| -3847, 2246 | Grey asphalt, one level, few cars | One level, 4.0 m, on the ground floor of the survey: the top at its height over the sea in the city's base map; 5 cars |
| -2642, -400 (Eriksberg) | Long roof under moss against the rock, no cars | Closed garage with a planted roof |
| -2820, -1720 (Majorna) | Pinkish asphalt, 12 cars seen, some in shade; its long north side stands over the yard below | One level, 4 m: its top as high as the street south-east of it |
| -2755, -1222 (by Oscarsleden) | Grey asphalt, a ramp from the north, 4 cars | One level, 4.7 m, without the ramp |
| -2543, -1102 (by Oscarsleden) | Grey asphalt 8.5 m above the sea (survey), 3 cars, a ramp between its south edge and a curved wall | One level, 5.4 m, without the ramp; 3 cars |
| -2325, -1077 (by Oscarsleden) | Reddish asphalt 13.6 m above the sea, two green stair houses up to 17.1 (survey), 36 cars | Three levels in the height of the map (8.6 m), 29 cars; those half under the next house left out |
| -3219, -1875 (Kungssten) | Pale deck on shops, 8.4 m above the sea (survey), a steep tiled roof along two sides, a flat red house on the corner, some 40 cars | One level, 2.9 m, 25 cars; walls a guess |
| -1927, -1150 (behind the furniture shop, Bangatan 19) | Pale deck with a light edge, painted bays, 6 cars; the way in at its south end (aerial photo of 2025) | One level, 3.2 m, 6 cars; walls a guess |
| -2470, 651 (Lundby, under the rock) | Two decks: the northern one 28.8 to 29.9 m above the sea, the southern one 26.7 (survey); reddish asphalt, eight rows of cars, 142 in all, two of them beside the deck | Cut in two (`pipeline/blocks/lundby_levels.py`), level, 138 cars; the row against the wall between the decks moved out 1.4 m |
| -1743, 1568 (Wieselgrensplatsen) | One pale deck at 14.6 m above the sea (survey), level with the streets but for the north side; a stair house, a dark roof with three vents let into it, a ramp in the south-west corner, 20 cars | One level, a metre higher than surveyed, because the game's street west of it is; without the ramp |
| -1863, -15 (Lindholmen) | Pale deck round a slot, two white stair houses 5 m above it (survey), 16 cars | Three levels, flat, 15 cars, without the slot; the look is in `lindholmen.js` |
| -4356, 2614 (Biskopsgården) | Grey asphalt, full of cars; its edge 71.8 to 72.7 m by the survey, less 2 m | Level at 72.2 m, 32 cars; seven places in the north-western corner, where the game's hill comes up through it, are left out |
| -4263, 3087 | Grey asphalt, a row along each side; not in the survey | Level with the drive west of it, a guess; 29 cars |
| -4447, 2880 and -4438, 2934 | Grey asphalt, a few cars; edges 79.1 and 79.2 m by the survey, less 2 m | Level at those heights, 6 cars each |

**Not seen, assumed:** how the sides look. Those of the first three and of the two at Lundby are drawn as dark openings between bands of concrete; the garage has closed walls; the number of levels comes from the height in the map. The photo shows the roof edge up to a metre beside the map's
outline: cars that would have stood in the parapet moved in, and five that then had no room are left out.

**Looked at and left:** `parking` at -2968, -464 lies under the blocks and is not seen. The deck in Högsbohöjd (-3314, -3866) is Team B's and is built as itself.
The heights of the first two in Majorna (-2820, -1720 and -2755, -1222) are judged from the ground behind them and the shadows, not measured.
