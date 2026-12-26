# Landala Egnahem

About 130 villas of 1908 to 1922 on the hill south of Landala (x 201 to 570, z 2160 to 2480), with two long rows of 1921. From photos on Wikimedia Commons ("Landala
egnahem Gbg", "Landala Egnahem Syréng", "Landala-Egnahem hus med sadeltak"), the city museum's *Kulturhistoriskt värdefull bebyggelse*, part 1, the city's base map
(Baskarta, CC0) and its aerial picture of 2025. The photos and the book were used as reference only.

**Seen or written.** Houses of one and a half floor in dark brown stained boards. Steep roofs, some of them broken, of orange clay tiles with a brick chimney on
the ridge. White windows with small panes. A foot of natural stone. Round every plot a picket fence, a hedge or a dry wall of rough stone, or an iron fence between posts of granite.
The two rows have two floors, a hipped roof and red strips at the corners.

**Measured.** Every garden wall, fence and hedge stands where the city surveyed it (`pipeline/plot_edges.py`): in Landala, Landala Egnahem and Johanneberg together 18 km of
wall, 8 km of fence and 2 km of hedge. The base map says wall, fence or hedge, not what it is made of; how high each wall is comes from the laser-scanned ground on both
sides of it (Höjdmodell 2022).

**Measured too.** The colour of every roof, off the aerial photo: most are orange, some browner, the long row at 492,2333 green-brown with moss.

**Assumed.** How high each hedge is, and the colour of each fence. Walls are rough stones, but smooth blocks in Landala of the 1970s and on the campus (`SMOOTH` in
`pipeline/plot_edges.py`); fences among the villas are of wood, elsewhere of iron.

**Measured too.** How high the eaves of every house are, in the base map; until 24 December they were all 4.8 m, and 9 m at the two rows. The two halves of a double house get the same.
**The roofs, house by house** (`src/buildings/districts/landala-roofs.js`). Every roof was looked at by itself in the aerial photo of 2025 (25 cm to a pixel), turned so that its ridge lies level.
*Seen:* which side has dormers, how many and how wide; the chimneys on the ridge, one or two, three on the long rows; roof windows; the copper-green dormer at 416,2171 and those with moss at 338,2253, 481,2375 and 457,2392; the
gable to the south at 333,2197; the wing under red sheet at 443,2413; on the long rows the small round dormers, red on one and dark on the other, also over the hipped ends. A dormer here is low and wide, two windows
side by side under tiles that run up into the slope; many houses have them on one side only. *From the map:* which roofs are broken. *From photos in the heritage report of the city's south (WSP, for Kulturmiljöunderlag), used as reference only:* the
five houses of 1917 on Skjutbanegatan have a high foot of rough stone with cellar windows, and before one gable a timber porch with a little tiled gable, stairs down its side and a green door.
*Guessed:* the other porches look like those: the photo shows only their small tiled roofs. Dormers in deep shade or under a tree (371,2217 to 395,2219 and 450,2221 on one side, 418,2245, 461,2241, 434,2366, 513,2318) follow the other half of the house or its neighbours.
All roofs but those of the two long rows (0.8) rise 1.05 m for each metre from the eaves to the ridge, judged from the photos taken in the street; the lean of the aerial photo is too small here to measure it.
**Assumed.** The red of the strips at the corners of the long rows. **Still wrong in the game.** The row at 492,2333 has new orange tiles on its southern quarter, from z 2340.

**The gardens.** In all five aerial photos of 2017 to 2025 they are mostly grown over: about 11,700 of 27,000 m2 is dark or rough in nearly all of them, tall evergreens with bushes below; lawns are small.
`pipeline/garden_bushes.py` reads that off the photos and sets a bush every 3 to 4 m there. *Seen:* where it is overgrown. *Invented:* each bush, its width and its sort. **Still missing:** most of the evergreens (trees are not this list's).

# Guldhedskyrkan (371,2445)

1966, Helge Zimdal. From photos on Wikimedia Commons ("Guldhedskyrkan (2)", "Göteborg, Guldhedskyrkan RO-20260915-011") and the aerial photo. **Seen.** Plain walls of rough white render, copper
roofs that lean, a tall window near the choir and a small one near the tower, a choir of reddish granite with a strip of small panes. The bell tower stands free: four white piers, dark slats
round the top, open below. Parish hall in copper too, grey roofs on its west end and the shed. **Read off a photo:** eaves 7 m, tower 13.4 m. **Assumed.** How steep the roofs are, every window towards the yard.

# The care home's eastern wings (625,2555 and 640,2565) and its ball court (655,2578)

From the city's aerial photo of 2025. **Seen.** About 2 m of pale blue-grey sheet along the eaves: on the wing by the forecourt only on that side, on the eastern one on both; orange tiles between.
East of it a small court of dark green turf, about 24 m long, with a low wall behind the northern goal, a line across the middle and a box before each goal; at its northern end a floor of planks in sand.
**From the city's survey.** Fence and walls. **Assumed.** The size of the goals, and the circle and side lines, which come with every small field in the game and don't show in the photo.
