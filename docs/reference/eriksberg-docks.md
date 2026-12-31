# Eriksberg west of the halls: the dock, the plateau, the towers, the quay

118 houses, built by session T48 in `src/buildings/districts/eriksberg-docks.js`. Before: the same white and cream blocks everywhere, handed out by chance, and red wooden cottages in the yards.
**(p)** = written in the zoning plan, **seen** = in a photo, **(a)** = assumed.

## Sources
- The city's zoning plan 1480K-II-4841 of 2006, its description (text only): how each part was meant to look.
- [S3] Flickr 25046114034 and its neighbours 25754340505 and 25453732880 (black and white), Blondinrikard Fröberg, CC BY 2.0, 10 March 2016: from the hill down on the dock, and between the towers.
- Three Flickr pictures from the river (3466796750 or its neighbour at dusk with ice, 43725192701 and 28987482117), for which side is dark and which light. Small: colours are a direction.
- The city's air photo of 2023 (open data). High houses lean to the south in it, so their **north walls can be seen**, house by house, and higher parts of a house are shifted further than the rest.

## What is there
| Part | Real | Built |
|---|---|---|
| The dock, eight pairs of slabs | "A clear outside in brick towards the streets", lighter towards the yard, light towards the dock (p). Seen: thin brown clay panels `#604f49` (overcast), round the corner for some 11 m, cream panels beyond (13785), a set-back pale top floor, steel balconies in stacks | The same: the slab north in its pair is brown to the north and to the street, the other one to the street and round the corner. The north walls in the air photo, one by one: **brown** (looked at closer, six of these are red and grey, see the next two rows) 13695, 13692, 13688 (with two white bays and a pale green end at the dock), 13685 (with a white stripe before the tower), 13748, 13752 (partly), 13753, 13766; **white with a brown street end** 13693, 13690, 13765; white 13686 (given a brown street end like those (a)); **cream with a brown street end** 13785; **dark slate all over** 13768, 13770; **ochre with dark balcony bays** 13778. Built so, without the odd bays and stripes |
| The slab and the tower at the head of the dock (-3520,797 and -3497,791) | Seen on a photo in the city's report of 2023 ([eriksberg-report], see [Krokängsparken](krokangsparken-varvindsgatan.md)), page 9, from the north: panels a floor high in dull brick-red and grey round white windows, over a pale grey ground floor. The windows step sideways from floor to floor. The tower: eleven such floors, the slab six. By the edges of their roofs in the city's base map 37.3 and 22.7 m high, the tower 15 m wide, both flush to the top on the north. From the air (2025) the tower's other walls are white with grey fields | Panel by panel and window by window from the photo (`eriksberg-chequer.js`); two houses instead of one with a tower on it. (a): the slab's last 7 m, hidden by a tree; doors and windows of the ground floor; where the windows, fields and balconies sit on the tower's other walls |
| Five more slabs with a north wall in red and grey: (-3505,858), (-3391,779), (-3391,814), (-3385,845), (-3378,910) | Red and grey fields on the air photo of 2023, which shows the north walls. They reach up to the edge of the roof there; only small terraces towards the yard and the dock are set back | The slab's pattern on each (a), without the terraces; their higher ends: see the last chapter |
| Two towers on the slabs | (p); seen from the river. The air photo puts them at the dock end of 13768 and 13685 | 40 and 30.5 m, from how far the roofs are shifted and the river views: 2 m either way |
| 13784, 13780 | 13784 seen: rust-red brick, small dark balconies. 13780 (a): the same | So |
| The house at -3221,860 | White roof with two fields of panels and two grey hatches beside them (2025). The base map has its roof falling east, 16.4 to 15 m over the sea | Flat, 12.8 m, in the middle between them; five floors, as counted on the map. It had four until 31 December |
| The last house on the west side, by the crane (-3478,1059) | Rust-brown north wall with upright rows of windows (air photos of 2023 and 2025). A level roof of grey sheet at 22.5 m over the sea (base map), some 18.6 m over the ground floor, with a white box on it, and a white frame of balconies across the south end | So, six floors; it was 14.7 m until 31 December. The other walls in the same brown, the balconies to the east and the height of the box (2 m, from its shadow) are assumed |
| Backen, three towers | Pale concrete panels with visible joints, a dark line of windows up the stair, glazed balconies at the corners, set-back top floor, dark on one and pale on another | All three with a dark top floor (a); no joints |
| Kajen, ten houses in pairs, falling from ten floors to six | Seen: red-brown brick on a white ground floor; one side light with glazed balconies | So, bays on the light side only; which side is light is read from one evening picture (a) |
| Platån, courtyard blocks | Dark north walls, dark roofs, white with solar panels on 13680 (seen); three floors and a set-back fourth (p) | Brick for three floors and a pale fourth (13644, a floor lower: two and a pale third), pale round the yard; the top floor does not stand back. 13676, 13681 and 13683 are brick up to the roof towards the streets |
| Platån, town houses | See below | Home by home, `src/buildings/districts/eriksberg-rows.js` |
| White-roofed slabs east of the dock | North ends in ochre (13750, 13763), rust (13747, 13751) and red (13756), all seen | So, and the south ends alike (a). Six floors, the main roof 22 to 23 m over the sea in the base map. Six of them were a floor too low until 30 December, as lower parts of the roof, about 3 m down there, had been taken for the eaves: along the west side at -3356,732 · -3350,788 · -3346,825, at the ends and the east side at -3299,787, at both ends at -3295,822, at the north-west and the south end at -3292,860. They are terraces: strips 2 to 3 m deep between the stair heads on the west side, or corners cut out, and a strip along the south end at -3292,860 and -3288,896. Ten are made (`pipeline/blocks/eriksberg_terraces.py`), 3 to 3.5 m under the roof. Left out as too narrow for their height by `tests/heights.mjs` are those under 16.5 m²: the southern one at -3356,732 and at -3350,788, the first and last at -3346,825, all three at -3341,867, the corners at -3299,787 and -3295,821, the north-west corner at -3288,896. -3337,904 and -3284,931 have theirs outside the outline of the map. Their floor and that the coloured cladding ends at the end walls are assumed |
| Solar panels on 16 roofs east of the dock | Dark strips about 2.2 m wide, on two houses fields of 7 m (air photo of 2025) | Strip by strip in `eriksberg-panels.js`, moved from the lean of the photo onto the outline, at most 2.6 m. Missing: the two on the lower edge of the tower at (-3263,749), and the hoods and lift shafts between the strips |
| 13760, 13761, 13762 | Pale panels with a grid of windows (seen) | Pale |
| 13776 and the two beside it, at the river | Dark with white balconies (seen from the river) | So |
| 13743, (-3301,662) and (-3308,667) | White tower with a dark top. The red field on its south-western wall is two stacks of balconies with red fronts on the right half; the two on the left are grey (air photo of 2017) | So |
| The long slab along the railway (-3343,686) | Light yellow, balconies in stacks towards the yard (air photo of 2017) | So; its north wall is not known (a) |
| Five point houses in the yards, (-3329,748) to (-3313,904) | Brown walls under red-brown sedum (air photo in [eriksberg-report], page 1) | Brown brick (a: whether it is brick or panels) |
| Houses under red roofs | Red sheet, white walls (seen from far). Low roofs, 7 to 20 degrees, with one ridge that mostly runs across the bend of the house, and dark oval heads over the stairs (photos of 2021 and 2025). The southernmost, three outlines on the map, is one house under one roof, its eaves 18.9 m over the sea by the base map | So; the heads are half a metre high (a). The links between them are lower: 3.7, 6.3 and 7.1 m by the city's roof edges, their roofs grey sheet (in deep shade on the photo); the northern one is 11.8 m |
| -3170,789 | A low bent roof in blue-grey sheet, its ridge along the house, two heads and a pipe | So |
| -3267,800 and -3236,795, the long slabs behind them | 15.6 and 13.6 m by the edges of their roofs in the base map; rooms over the stairs, three and two; the eastern one is a floor higher over 10 m near its south end, with planks south of that, and its north-western wing is a floor lower under a pale terrace | So; the height of the rooms, 2.4 m, and the floors of the wing (three) are guesses from the shadows and the height (a) |
| Dark-roofed slabs 13720, 13729, 13739, 13741 and 13702; point houses in the yards | Only their roofs are known: dark sheet; brown sedum | Pale plaster (a) |
| Sheds in the yards | Seen: brown, one floor, sedum roof | So, but as high as the map has them: six are 5.2 to 6.7 m and get two rows of windows |

Missing: joints between the panels, shops in the ends towards the dock (p).

## The town houses on the plateau

Sixteen rows (x -3826 to -3620, z 901 to 1006), in pairs with a garden lane between them. Read off the city's aerial photos of 2021, 2023 and 2025, which each lean another way:

- A home is about 7.6 m wide; the one at the end of a row, under a flat dark grey roof with a white edge, about 9 m. The other roofs are pale sheet. The walls that show are white.
- Every home has a terrace at the western edge of its top floor, about 2 by 6 m. In the western row of a pair that is the street side, and the wall stands full height before it.
  In the eastern row it is the garden side, behind a low parapet, with a white box beside it. That agrees with the plan: three floors to the street, two to the garden (p).
- Each home has a low part under a white lid on both sides (about 1.5 by 4 m to the street, 2 by 4 m to the garden) and a shed of about 2 by 3 m by the lane. Brown fences stand between the gardens.
- The northern rows have a low wing with a roof terrace along the street to the north.
- The five small "houses" the map had in the gardens are pairs of these sheds, read as one house by a machine. They are taken away (`GONE` in `pipeline/ghosts.py`).

- Solar panels lie on the thirteenth, fourteenth and sixteenth row (photo of 2025). Not made: a dark field on the eighth row (-3734,964) that may be a deck, and the glass over five of the pits.

Assumed: every window and door, what the low parts are (drawn as a glazed room to the garden, a store with a window to the street), 8.8 m to the top edge for all rows (three rows have 8.5 to 8.8 m in the
map's data; the others less, some measured on the terraces). The eastern third of the roofs in the western rows seems to slope a little; it is flat in the game. The gardens' ground is still partly paved.

## The terrace by the dock's mouth (-3355,1052)

Photo of 2025: no house but a raised garden. Pale paving, a lawn of about 10 by 10 m in a pale rim with a dark bed along its north side, bushes in the west, a dark hedge in the south, a reddish-brown strip along the east side.
The city's survey has no roof edge here. Assumed: the height (3.4 m), that the walls are closed, and their brick. Not made: the stairs and the small roofs along the east side.

## The slabs along the dock are higher at the water

By the edges of their roofs in the city's survey ten slabs have an end towards the dock, some 22 to 25 m long and 7 to 9.5 m deep, that stands one or two floors above the rest. On the photo of 2025 the same parts lean further south than the roofs beside them.
Heights above the sea, the end by the dock and the rest: (-3391,779) 32.0 and 28.3; (-3391,814) 31.9 and 28.2; (-3385,845) 31.9 and 25.5; (-3381,879) 32.3 and 25.9; (-3378,910) 33.1 and 28.8; (-3508,828) 31.8 and 28.5; (-3505,858) 32.6 and 28.9; (-3501,893) 33.1 and 28.8; (-3497,923) 31.7 and 28.1; (-3494,956) 31.7 and 27.9.
The steps are built so (the ground by the eastern row lies 2 m lower in the game than in the city's elevation data, 2.0 for 4.0 m, and the five houses there with it), in place of one level roof on the red ones and a set-back floor all round on the white ones. The north walls of the red ones carry their panels up to the top on the photo, but for (-3505,858), whose higher end stands 2.3 m back.
Read off the photo: the length and the depth of the ends, 1 m either way. Assumed: their windows and white walls. Not made: the terraces with their decks beside the higher ends, the 5 to 9 m by the street that are a floor lower (22 to 26 m), and the slabs further south.
