# The waste plant at Sävenäs, the works beside it, and Utby (T56)

x 4500 to 5800, z -2560 to -3330: north of the railway, up to where the hills of `outskirts.js` have houses. Until 25 December plain boxes stood here.
The houses are in `public/data/far-houses.json`, made by `python3 -I pipeline/far_houses.py data-raw public/data utby` (only the lines of this area change). Looks: `src/buildings/districts/utby.js`. Ground, bays, containers: `src/yards/utby-yards.js`. West of x 4500: `kviberg.md`.

## The plant
Sources: the city's papers for its new plan, a programme for its architecture of 6 May 2024 (https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/37807F101E24CCEFC1258CA7003CD4B5/$File/06.%20Gestaltningsprogram.pdf, photographs on pages 2, 6, 18, 19) and the plan's description in the same place; the base map; the aerial photo of 2025.
- **History**: opened in 1972 in the colours of fire, a large part towards the railway added in the middle of the 1980s in red, orange, yellow and green sheet, a fourth furnace and a new coat after 2000. Since then all of it is grey and white. The old pattern still shows in the long southern wall, as fields of paler and darker grey.
- **Heights** (base map): boiler house 44 m, furnaces 35 to 42 m, bunker 27 m, southern house 20 to 24 m, the hall where lorries tip 15 m.
- **The chimney** at (5131.7, -2732.6): the shaft is 118.6 m high and 6.6 m across (base map), and four flues rise out of it (aerial photo, photographs). Its shadow is 155 m long as far as the roof across the street; at 1.4 m of shadow for 1 m of height, as at the heating plant (`kviberg.md`), that gives 125 m to the top of the flues. The papers say that a second chimney may reach 160 m above the sea "as the one there is", which fits neither the shadow nor the base map: about 133 m above the sea.
- **Seen in the photographs**: a band of glass under the roof of the boiler house towards west and south, a round tower of glass with stairs beside it, a dark glazed corner and four bands of windows in the west of the southern wall, one band that runs on to the east, a diamond of glass near its eastern end, ducts on its roof, a conveyor over the street, white filters behind.
- **Guesses**: where exactly the fields of grey begin and end, all walls towards north and east, the gates in the west, height of the conveyor and the ducts (by eye). The plant's sign is left out: no brands.

## The works
Outlines, heights and roofs as measured; walls, windows and gates are a guess, seen only from above. Two houses of the base map are gone (`GONE`): (4562,-2641), a floor of concrete today, and (4534,-2743), a yard. Containers stand where they stood in the photo of 2025.

## The works in western Partille, x 5285 to 5800 (T56)
z -2990 to -2672: the works between the wood and the railway, and the inn south of the motorway. `pipeline/far/partille-works-houses.json`, `src/buildings/districts/partille-works.js`, `src/yards/far/partille-works.js`. No survey of the city reaches here.
- **Outlines**: OpenStreetMap's for 20 houses. Seven were missing and are traced on the photo of 2021: the grey hall (5609.4,-2849.6) and the low house beside it, and five links that join the offices in pairs.
- **Seen on the photo of 2021**: which roofs are flat and which have a ridge, their colours (the long hall round its court is brick-red), asphalt, the gravel where machines are kept, and which bays were taken.
- **Heights**: off the shadows, about 1 m of shadow to the north for 1 m of height: offices 9 to 10 m, the high hall 11.5, the long hall 7.5, the pale hall 7, the inn 6.
- **Guesses**: all walls and windows; that the offices have three floors follows from their height.
- **Left**: the glass roof between two offices at (5478,-2900).

## Utby
- 837 houses with garages, sheds and the works, 763 eaves measured, 747 roofs with their colour from the photo of 2025.
- **Walls**: a photograph over the plant (page 19 of the programme) shows about four villas in five in white or cream, one in eight in yellow, a few blue, grey or red. The game has about that (one in ten in yellow); which villa has which colour is a guess.
- **Eight rows and a pair in the east**, x 5205 to 5290, z -3200 to -3030, have the form of those of Fräntorp (`kalltorp.md`): the same width, a large chimney just east of the ridge for every home, doors in the east. The city museum's programme (part II, pages 151 and 152) says that the city built rows of one type in Utby and Fräntorp. 32 homes, counted by the chimneys (four on the rows of 25 m, three on those of 18.5 m).
- **Playing fields** north of the river: a pitch of artificial turf, one of grass, a court of gravel. South of them the club yard, two smaller pitches of gravel and, at (5010,-3030), a mini golf course of 18 lanes (not allotments), then a ploughed field with two rows of plots. All in `src/yards/far/utby-sports.js`, places by the photo of 2025; the heights of goals, fences and lamps and the shape of the obstacles are guesses.
- **Boats by the river**, `src/features/utby-boats.js`: 30 ashore on props and 9 at the jetties, each where one lies in the photo (five of those afloat up to 3 m farther out, clear of the game's bank), with its length and its cover's colour; hulls and props are guesses.
- **Gardens** south of the railway and by the river from x 5000 east (`pipeline/far/utby-gardens.json`, `utby-river-gardens.json`): hedges, fences and walls stand where the city measured them, height and kind are guesses where it says nothing; drives, patios and paths by the photo of 2025.
- **Partille**, south and east of the river from about x 5200: no base map, and the photo of 2025 stops at the border. The 7.5 m of the halls, their walls and roofs are a guess. The villas south of z -2672 are in `savedalen.md`.

## Utby east of x 6000, and the yards by the railway (T66)
x 6000 to 6362, z -4180 to -3080. `pipeline/far/utby-east.json` and `utby-yards-houses.json`, `src/buildings/districts/utby-east.js`, `src/yards/far/utby-east.js`. Plain boxes until 26 December.
- **Seen or measured**: outlines and eaves of the base map; roofs, dormers, car parks, containers, stacks and walls on the photo of 2025. Four sheds that the base map lacks were traced on the photo: (6227.5,-3574.5), (6312,-3565.8), (6262.8,-3532), (6144.5,-3315).
- **The rows** round the green have homes of 7.7 m in one and a half floors, steep tiled roofs and two dormers of sheet to a home, towards the garden.
- **Guesses**: all walls (pale and yellow plaster in turn), the heights of the four sheds and of the walls of the scrap yards, which container has which colour.
- **Streets, drives and patios** between the homes, z -4030 to -3640: `far_paving.py`, off five photos (`src/yards/far/utby-east-paving.js`, written by the script). Which is slabs and which asphalt is its guess, but for the places in `asphalt` in `pipeline/far/utby-east.json`, set by hand. Traced by hand (`utby-east.js`): the street north of the rows with its six drives, the avenue's two lanes and the street in the south.
- **The avenue** has a strip of lawn with trees between its lanes. The photo reader takes the worn ground there for asphalt: `unpaved` in `pipeline/far/utby-east.json`.
- **The nursery school** (6114,-3921) has three wings side by side, each with a ridge, in place of the one outline of the base map (`more`); two floors, seen on its lower side. The game's ground there is 8 to 16 m above the city's survey, and steeper, so its wings stand like steps. When the ground is right they will stand level by themselves.
- **Sleepers and scrap** (`src/yards/far/utby-scrap.js`): stacks of sleepers in rows on a paved place at (6139,-3478), dry grass on both sides, stones under the tracks; heaps of scrap in the recycling yard and its bays. Seen on the photo of 2025; the heaps' heights are guesses from their shadows, and what lies in them is made up.
- **Not there any more**: a school at (6106,-3541) and about 50 skips at (6161,-3390) are on the photo of 2021 only. In 2025 both are bare ground, as in the game.
- **Left**: the heap of wood, the wagons on the sidings.

## The solar park (T66)
x 5620 to 6135, z -3335 to -3180, west of the scrap yard: `src/features/solar-park.js`, the grass under it in `src/yards/far/solar-park.js`. 69 rows in three fields, a lane between the western two and a ditch between the eastern two.
- **Seen on the photo of 2025**: where each row begins and ends, 5.8 m from one row to the next, tables 4 m deep with two panels of about 1.05 m one above the other, their high edge in the north; the white cabin at (5899,-3339).
- **Guesses**: the slope (19 degrees) and the height (0.8 to 2.2 m), from the shadow of a row; the posts. The fence is missing.

## Partille east of x 6000 (T66)
x 6000 to 6362, z -3060 to -2538 (south of that they are of `savedalen-north`): works by the river, the motorway, and the west of Partille south of it. `pipeline/far/partille-west-houses.json`, a list by hand as `stensjon-far.json`; `src/buildings/districts/partille-west.js`, `src/yards/far/partille-west.js`. 116 plain boxes until 26 December. No survey of the city reaches here.
- **Outlines**: OpenStreetMap and Microsoft's, from Overture Maps. South of z -2735 those of OpenStreetMap lay 1 m east and 2.8 m north of the houses in the photo of 2021 (the median of 84 of them): moved. Large buildings are cut where their roofs change. 71 garages, annexes, sheds and small halls that the map lacks were traced on the photo.
- **Seen on the photo of 2021** (it covers more of Partille than the one of 2025): colours and shapes of the roofs, by eye for 50 villas; hedges, by hand in `pipeline/far/hedges/partille-west.json`, as there is no survey of them; car parks and which bays were taken; playgrounds; tent halls, tanks, containers.
- **Heights**: off the shadows for the large buildings, about 1 m of shadow to the north for 1 m of height; for the villas a guess by size and kind of roof.
- **The rows** x 6070 to 6124 have homes of 5.9 m, counted by their canopies; doors to the paths between them, gardens on the other side.
- **Guesses**: all walls, and the front doors of the three houses of flats. In the scrap yard (`partille-scrap.js`) the photo shows where vehicles and parts are packed, how they are turned and where rust prevails; which thing stands where is made up. The whole cars are the game's, too new for scrap.
- **Streets, drives and patios** (`src/yards/far/partille-west-ways.js`): the map beyond the edge has only the motorway and the main street here, so the four streets of the villas, the lanes and the paths between the rows were traced on the photo, with their width: 7.5 m for the street west of the villas, 5.2 m for the three across. So were the drives, which cars stood on them, the slabs and three dug beds.
- **By each door of the rows** stands a shed under a roof that reaches to the wall, 2.5 m wide and 3 m from it: seen. Its height, its boards, the fences between the gardens and how deep each patio is are guesses.
- **Left**: the hall across x 6000 at z -3005 (T56's ground), houses that reach over the end of the drawn ground at x 6368.
