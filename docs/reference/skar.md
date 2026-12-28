# Skår, the south of Bö and Jakobsdal (T42, T54)

Sources: the city museum's book "Kulturhistoriskt värdefull bebyggelse", part 2, pages 132 to 139 (photos of Skårsgatan, the church, the school and Skårs gård), "Moderna Göteborg", part 3, page 176, and the
City of Gothenburg's aerial photo of 2025 (CC0). On that photo houses lean by one to three metres, so a strip of the north or south wall shows beside most roofs.

- **Skårsgatan**, 1938 to 1945, most by B. Eliasson: about thirty villas on two floors, light smooth render, tent roofs that are almost flat, in grey sheet or felt. Large windows close to the face of the wall,
  glazed doors under a small roof, balconies with a rounded front round the corner, and terraces on garages; their fronts go on from the wall. Low walls and iron fences to the street.
- **The villas up to Förtroligheten and the woods**, 1930s to 1950s: every wall strip that can be made out is light, white in most cases; 7080, 7088, 7098, 7148, 7226 and 7231 are cream or yellow. Not one is red. Gabled roofs with a
  low pitch; tent roofs round the north of Skårsgatan's hill. The ones by the woods in the south are lower, some with flat roofs.
- **Terraces**: Sankt Sigfridsgatan and the streets south of the school, middle of the 1940s; Gulsparvsgatan 1944 to 1946 by Ingrid Wallberg and G. Hoving. Light render.
- **Skårsskolan**, 1950: two floors, red brick, tiled roof, an entrance framed in stone. Extended after 2000 and in 2015.
- **Skårs gård**, probably 18th century: wood, two floors, a steep tiled roof, corners covered with boards, a half-round window in the gable.
- **Skårs kyrka**, 1959, by Johan Tuvert (`src/features/landmarks/skars-kyrka.js`): a gable of brick under a steep slate roof that comes down almost to the ground, the ridge along the street, ten windows low in the street side,
  a copper cross with a figure on the gable, a small square choir under copper in the northeast; a low wing under a copper roof to the west; in front of it an open bell tower: a box of upright sheets on four white posts. Text: Bebyggelseregistret of
  Riksantikvarieämbetet (CC0) and the city museum's book. Plan and roofs measured on the aerial photo of 2025; heights read off a photo of the parish with that plan as the scale, good to about half a metre.
- **Sankt Sigfridsgatan 83**, 2007: three houses on the hill, flat dark sheet roofs, balconies the whole way along the side to the woods (aerial photo).
- **The terraces north of the church**: 27 homes, each with a gable of its own over the eaves to the east (aerial photo).
- **Sankt Sigfridsgatan by the roundabout** (2301, 1847): five gabled dormers in the middle of the front to the west (aerial photo).
- **The petrol station by Kallebäcksmotet** (`landmarks/skar-station.js`): a long canopy with twelve rows of solar cells over three islands, a shop under a hipped green copper roof with two gables and a small spire (aerial photos of 2021 and 2025). No brand.
- **Omvägen**: an office with a hipped roof and, east of it, a glazed pavilion with a curved front and a passage to the hall behind; two nurseries of one floor (aerial photo).
- **Jakobsdalsgatan**, 1928 to 1932, by N. Olsson, G. Ålander and others (`districts/jakobsdal.js`): four blocks round green courts, five to six floors, red or yellow brick, copper bays, iron balconies, portals of stone, hipped roofs
  of different materials (book, volume 2, part 1, page 131). Cut into 36 houses where the roof changes on the photo of 2025 (`pipeline/blocks/jakobsdalsgatan.py`); roof colours read off it. Whether a house is red or yellow is
  *seen* only where its wall leans into the photo, on the south and west sides; elsewhere it is a guess, as are the balconies. Eaves of every house from the city's survey, 13.7 to 19.4 m up.
- **Rangeltorpsgatan**, 1927 to 1930, by G. Ålander and R. Hall (`districts/rangeltorp.js`): wooden houses with standing boards and small panes (same book, page 132). West of the street rows of five to seven under one tiled roof with a dormer to
  each side of every home, two in the row at (2434, 1390); east of it pairs under one broken roof (broken: book; one ridge through both homes: photo), without dormers on the photo. Walls that show are white, pale grey and twice pale red; the others are given the same pale colours.
- **Double houses**, 57 in Skår and Bö (`districts/skar-pairs.js`): one roof over both homes, its ridge running through the wall between them, checked one by one on the photo of 2025. The six pairs in the garden of Stora Gårda
  do have two ridges. The ends of three slope as well, at (2112, 1214), (2124, 1240) and (2128, 1392); the last has four small dormers of rose sheet on each side (photo).
- **The stepped terrace** at (2127, 1313): flat roofs, all six nearly white (photo of 2025); walls guessed. **The brick house** at (1884, 1110): brick with an edge of brick round grey roofs (photo). A tower round a well of light with eaves 14 m up, a middle part of 7.5 m and a low one of 5.6 m (survey; `pipeline/blocks/skar_kalleback_levels.py`); a small court between them, its roof a guess.
- **Ridges, gables and dormers of the villas and rows**: `skar-roofs.md`, read house by house.
- **Skårsskolan's roofs**: orange tiles on two, solar panels on the west side of the long one, grey-brown on the northern one (photo; `districts/skar-north.js`).
- **Örgryte gamla kyrka** (1790, 964) (`landmarks/round-town.js`): whitewashed (book, page 123); red tiles, the arm to the north hipped and the one to the south gabled, a white tower under a square rounded hood of green copper that
  ends in a point. The eaves of the tower are at about 14.5 m if those of the nave are at 6.4 m: its roof is shifted that much further on the photo. Windows, clock and doors are guesses.
- **Yards of asphalt**: the station, the garages by Boråsleden, the offices, the school, the front of the church; outlined on the aerial photo in `pipeline/asphalt_yards.py`, which adds them to `public/data/car-parks.json`.

The colours of tiled roofs come from `public/data/roofs.json`; six that it misreads (7108, 7111, 7123, 7125, 7126, 7238) are set in `districts/skar.js`. The houses of the second round are in `districts/skar-south.js`.

- **The new gym** (2483, 1866): one white slope from 16.5 m above the sea in the west to 20.6 in the east (survey), panels on its lower half, a low porch (photo; its height is a guess).
- **Outbuildings:** 146 garages, sheds, huts and small houses the map lacks, in Skår, Bö's south and Kallebäck (`pipeline/skar-sheds.json`, put in by `krokslatt_sheds.py`). Outline and eaves: the city's survey; each one looked up on the
  photo of 2025, which also gives the colour of the roof. 18 outlines with nothing there now, or a hedge, a pool, a van, are taken away. **Guessed:** which is a garage and which a shed (size, and mostly a street within 14 m), the height of the one at (2240, 1299), the form of
  their roofs, walls and doors. **Not done:** about 200 roofs of the survey that are balconies, porches or bay windows on a house, or that trees hide on the photo.
- **29 more** (`pipeline/skar-sheds.json`, looks in `districts/skar-late.js`): ten garages built into the slopes of Skår, nine with a terrace on top; the shed in the middle of the yard at (1828, 1264); a greenhouse; and in the east of Kallebäck, some of it beyond
  the map's edge, two halls, a clubhouse with an open canopy, three cabins and sheds. *Measured*: outline, and the height above the sea of the roof (survey). *Seen* (photo of 2025): the roof's colour. *Guessed*: all walls and doors; east of x 3900 the height above
  the ground, which there is the game's own (about 0.9 m off at the houses that can be checked).
- **The courts between the terraces** at (2374, 1108), (2417, 1054) and (2427, 1094): 21 porches for two homes each under green copper (outline and eaves: survey; colour: photo), paving from door to door, and shrubs in the beds, 36 in all, whose
  stone edges the survey gives (`src/yards/skar-terraces.js`). The 31 homes in the rows have two small copper dormers on each slope (photo); their ridge is about 4 m above the eaves, read off how far it leans on the photo. **Guessed:** which way the porch roofs fall, their brick walls, what grows in the beds. **Not done:** the map's footways cross 14 of the beds and the shrubs of these narrow beds are small, stand in from the stone edges, and some fill only part of their bed; on the photo the path runs between the beds.
- **The house at (3679, 2328)** has the survey's outline, 16 by 14 m, but stands 1.4 m further south-west: the street beside it is drawn 6.5 m wide, on the photo it is about 3.5. The map had a house of 10 by 12 m.
- **Low wings:** 18 houses with a garage, a porch or a wing under the same outline (`pipeline/blocks/skar_extensions.py`), each part as high as the survey says. The material of the wings is a guess.

**Guessed:** the walls of houses whose strip lies in the shade of trees; the flat roofed ones in the south; the colour of Skårs gård (the photo is black and white) and of the new gym; every wall of the station, the offices, the nurseries and
the garages (only their roofs are seen from the air); all heights there are the map's.
**Not done:** the round corner of Jakobsdalsgatan and the carving on its portals, rounded balcony fronts, windows in the gables of the terraces and in the dormers, the dormers on the east side of (2301, 1847), the stone frame of the school's entrance.
**Left alone on purpose:** the two houses at (2173, 1941) and (2188, 1878), which the city blurs in its aerial photo.
- **Skårsskolan's long house** (2394, 1903; `pipeline/blocks/skar_school.py`): the western slope runs 3.3 m past the ridge and ends in a wall above the eastern one, except for 8 m at each end. *Measured*: outline and eaves (survey). *Seen* (photo of 2025): the line of the step,
  solar panels over most of the western slope, four grey vents. *Guess*: the slope (about 22 degrees, from the shadow of the step, some 2.6 m high) and that the wall above the step is brick without windows. The low house (2449, 1891) between the other two wings has two shallow slopes of blue-grey sheet, its ridge across; its walls are a guess.
- **The yard of Skårsskolan and the two nurseries beside it** (`src/yards/skar-play.js`): fields of green rubber and artificial grass, gravel, pits of sand, and what stands on them, each where the photo of 2025 shows it, to about
  half a metre. From above it is often a **guess** which sort a thing is. **Not done:** the low curved wall, the bike rack, a painted circle, the timber edges of the pits.
- **The villas with flat or nearly flat roofs in the south** (`src/buildings/districts/skar-shallow.js`, ten houses between z 1980 and 2330): the photo of 2025 shows dark, green-grey, blue-grey or white sheet and
  felt to a thin edge, no pale parapet. Two have a shallow ridge along the house, one three-part white one steps, two are hipped, one of them with a long glass roof across its top. Two are cut into a main part and lower ones
  (`pipeline/blocks/skar_shallow.py`); the low parts' heights (2.8 and 3 m), all pitches (0.15) and walls are guesses. The orange awnings at (2709, 2233) are left out.
- **The six homes behind Sankt Sigfridsgatan** (2126, 1313) (`pipeline/blocks/skar_steps.py`): one outline on the map, six flat roofs in steps and a garage in the north. Eaves of the homes measured; the garage's 2.4 m is a **guess**.

The playground between the houses at 2485, 2330, off the photo of 2025: asphalt with a tower over sand in the north, a corner for small children, a square for swings. Seen: where each surface and thing is; a guess: which sort of thing it is.
Behind the rows at 2360, 1970; 2545, 2180 and 2575, 2215 some homes have paved the ground by the garden door, pale slabs or concrete, 4 to 8 m long; twelve of them are in `src/yards/skar-terraces.js`. Whether one is stone or a wooden deck cannot be told from above.

The small house at 2701, 2083 is a garage: a drive ends at its south wall with a car in front (photo of 2025), under a hipped grey roof. Two gates are a guess.

**The works yard by the wood** (2170, 1800), T55. Three of its houses are in the city's survey: a white hall of 24 by 12 m, 3.8 m high, and two huts of 4.4 and 3.3 m. *Seen* (photo of 2025): a long ribbed grey row on the north side with
vans before it, seven containers, heaps, grey asphalt with a drive through it, and gravel north of the drive and round the heaps. *Guess*: the row's height (3.6 m), that it is garages, all walls, the heaps' heights. Seven vehicles stand before the row, all drawn as vans (`features/skar-yard-vans.js`). **Not done:** the machines, timber and canvas lying about, and the fence.
The long house at 2459, 2268 has six fields of red panels on its south slope (*seen*; that they are solar panels is a *guess*). The hall with offices at 2361, 2191 has two skylights in line and a smoke hatch; the gym at 2483, 1866 has its panels in eight single rows (both *seen*). The school's pitch beside it is green turf (*seen*), not asphalt.
**The seven terraced rows at Gulsparvsgatan** (`districts/skar-rows.js`), T55. *Seen* (photo of 2025): long parts of a row lie under one roof of one colour, and dormers have sheet of their own, white, pink, mauve, one red, one orange. The row at 2380, 1980 has three
low gables, 10 m wide, over its garden side, each in the plane of the wall and over two homes; an earlier note here took them for the lean of the photo. It has eleven homes: the addresses on the map count them, though chimneys and hedges look like nine. *Guess*: how steep the gables are (0.28), that they have no window.
**By the wood at 3660, 2470**: a pale barn of 10 by 8 m (*seen*; 3.5 m high and its walls are a *guess*), gravel round the houses, a second way to the east. The long house at 2459, 2268 has an asphalt court with a paved way on either side.
The big shop at 2185, 1870 and the hall south of it, 2173, 1941, are blurred in
the city's photo on purpose: they are left as they are, only the asphalt round them is new.
Goods (`GOODS` in `src/yards/kalleback-site.js`): *seen* a yellow stack and three boxes in green, orange and green along the drive, small things between the heaps and the southern containers; *guess* what they are: planks, skips, pallets, stones, pipes and cable drums.

**The gardens of the three rows at 2215, 1590** (`src/yards/row-gardens.js`), T54. *Seen* (photo of 2025): 27 homes with a plot each, 5.5 m wide and 15 to 17 m deep, between most of them a hedge or a fence, some shared by two; a hedge along the path in the west. The fence between
the paved places by the doors is a *guess* where the photo has only shade, and so is what the fences are made of. The hedge stands about a metre further east than in the survey: the game's path is wider than the real one and lay on it.
