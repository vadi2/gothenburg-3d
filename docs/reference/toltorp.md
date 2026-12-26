# Häradsgatan, Toltorp and the villas south of the city's border

The Mölndal side of Krokslätt: x -16 to 2000, z 3228 to 4140. The looks are in `src/buildings/districts/toltorp.js`, the roofs in `pipeline/toltorp-roofs.json`
(applied by `pipeline/toltorp_roofs.py`), the fences in `src/features/toltorp-fences.js`.

Sources: the city's aerial photos (Ortofoto, CC0) of 2015 to 2021, and street photos of 2023 to 2025 on KartaView (CC BY-SA 4.0), looked at only, not in the game.

**The aerial photo of 2025 is blank white south of the border.** Whatever reads colours there reads "white": all 1,458 houses of this part had white roofs for that reason, and so
have 312 east of x 2000 still.
Use 2017 and 2021. The base map ends at the border too, so nothing here is surveyed.

## Measured
- **Roof colours** of 1,252 houses, from the photos of 2017 and 2021, brought to the light of 2025 with 483 houses that all three photos show. The middle error there
  is 19 of 255 in the worst channel. Where the two years differ by more than 45 the roof is new, and 2021 counts. 206 roofs are too small to read. The chapel's slate shines in the photo of 2021; its colour is that of 2017.
- **Roof shapes** of 755 houses, read by eye off the same photos: 607 gabled (112 with the ridge across), 53 hipped, 81 flat, 14 like a tent.
- **The lines of the fences**, off the photos, to about half a metre. The southern one is then moved, see the end.
- **Wall colours** of 204 houses in the western half (17 of them garages and sheds), read by eye off the walls that lean into view in the photos of 2015 and 2017 (`pipeline/wall_colours.json`): 150 white, 25 cream,
  17 yellow, 9 brown, 3 red. A dark wall is harder to see from the air than a white one, so the others are not in the list and keep the game's own choice: more of those may be dark.
- **Toltorpsskolan (971,4096)** is three old houses and a link, not one of brick: the brick one is "nya huset" of the seventies at (1035,4143). The long white house of 1931 has two storeys over a
  cellar that shows towards the yard, a hipped roof with a row of windows in it and a gable over the entrance; a low gym stands against it. The wooden house of 1918 is dark red with white corners, on a stone
  foot, with the year and a clock on its blank wall to the yard and a porch with a white double door ([photo](https://commons.wikimedia.org/wiki/File:Gamla_Toltorpsskolan_(1918),_S4024535.jpg), CC BY-SA, not in the game).
  Heights at the eaves (10, 10, 4.7 m) off the drawings of 1931 and 1978 in [a students' project](https://larmiljo.weebly.com/uploads/1/0/3/3/10334801/presentation_4.pdf), p. 5, scaled by the width of the houses.
- **284 garages, sheds, conservatories and covered terraces** in the western half (x 0 to 1000) that the map lacks, traced by eye off the photo of 2021
  (`pipeline/toltorp-west.json`, added by `pipeline/krokslatt_sheds.py`). Their places are good to about a metre, their roof colours are the photo's. Vehicles, tents, dormers, open patios and beds were
  left out. Three outlines of the map had no house (a pool, a car park, a lawn), six lay 3 to 10 m beside theirs.
- **101 more in the eastern half** (x 1000 to 2000), traced and added in the same way (`pipeline/toltorp-east.json`): mostly 2 to 5 m wide, 2.2 to 3.5 m high (a guess, from
  their use). Where one stands against its house, only the part beside the outline of the map is built. One house, (1770,3758), lay 4.5 m west of its roof. Four roofs had a wrong colour in the
  data: (1935,3631) is white, (1178,3252) beige, (1001,3487) and (1921,3646) dark grey.
  Four that would have stood in a street of the map lie 1 to 2 m further from it, or are cut there. Left out: the covered ramp to the garage under the slab at (1563,3621), which lies in the street of the map, and two sheds on footpaths, (1539,3529) and (1596,3552).
- **The parking deck on Fredrikskulle** (1584,3266), off the photo of 2021 (`src/features/landmarks/fredrikskulle-deck.js`): one open floor with 31 bays in four rows, level with the street in the west, walls and
  railings about 1 m high (their shadows), a lower way in and a low flat roof in the notch to the north. The game's ground lies only 1.8 m under the deck there, so its door is lower than a real one.
- **The playground on Fredrikskulle** (1440,3317) ends at x 1451: its outline on the map also covered the fenced court of asphalt beside it, and was cut by hand in `landuse.json`.
- **The school's yard** (1660 to 1775, 3485 to 3545), off the photos of 2015, 2017, 2019 and 2021 (`src/yards/toltorp-school-yard.js`). Two houses of the map, (1688,3500) and (1707,3510), were
  the huts of a building site: gravel in 2015 and 2017, huts in 2019, and since 2021 a ball court of pale asphalt without lines, 38 x 20 m. High fences stand behind its short sides, low ones along the
  long ones; 3.5 and 1.1 m are guesses from their shadows. South-east of it, before the long house, a play yard: gravel, two lawns of soft green, round them a path; swings and more play things
  beyond it under the trees, and a paved garden with tables south of the court. Solar panels lie on 37 m of the long house's southern
  slope. Not built: the shrubs between path and play yard, the tables, the plant at the ridge.
- **Toltorpskyrkan (790,3797)**, 1933, is built by hand in `src/features/landmarks/toltorp-church.js`: the side to the car park, the copper lantern and the bell tower off a photo on the
  parish's own page (looked at only), the outline off the map, the ridge and the places of tower and flagpole off the photos of 2017 and 2021. Its heights are scaled from its doors.
- **Roofs that are more than a plain ridge**: 147 villas in the western half have a gable across, dormers, a wing with a roof of its own or a hipped or turned ridge (`src/buildings/districts/toltorp-west-roofs.js`, five of them in `toltorp-west.js`), read by eye off
  the photos of 2017 and 2021, all 462 houses one by one. Their places are good to about a metre, whether a small one is a gable or a dormer is not always clear. The other 315 keep the shape in the data.
- **The same in the eastern half** (x 1000 to 2000): 159 villas (`src/buildings/districts/toltorp-east-roofs.js`), of some 380 houses looked at one by one in the same two photos. As good, and as unclear in small things,
  as in the west. The data had some of them flat, hipped or like a tent where the photos show gables. Two outlines were too short and are drawn anew: (1103,3624) goes on 4 m to the east, (1557,3728) 4 m to the north,
  with a low annexe that is new since 2017. (1785,3782) has had a wing to the north-east since then, about 7 by 7 m, as high as the house (a guess). The garage at (1794,3770) stood 2.4 m too far west. The walls of these three houses are white in the photos (`pipeline/wall_colours.json`).
- **The villas (385,3805), (565,3973), (820,3613) and (926,3320)** are cut along the edges of their roofs (`pipeline/blocks/toltorp_villas.py`). (565,3973) has four flat roofs in steps, with four rows of solar panels on the highest, dark blue in 2017 and shining in 2021.
- **Beyond the southern edge** (x 690 to 1010, z 4140 to 4600): 100 houses in place of the plain boxes of `outskirts.js`, outlines off the map and the photo of 2021, south of z 4315 off the photo alone (`pipeline/toltorp-edge.json`, looks in
  `src/buildings/districts/toltorp-edge.js`): nine rows of terraces with flat grey roofs and white edges, their stores between the front yards, twelve brick houses with a wing round a garden, their roof
  edges and canopies green as copper, and 25 villas with ten sheds and garages, one of each alone in the wood at (691,4592). The roof at (978,4424) was being relaid in 2021: the dark rows on it are battens, not solar panels. Between and beside
  the stores stand 17 small roofs on posts, and seven more sheds there and by the villas, a guess in their height; the game gives roofs under 15 m² the colour of felt (`canopies.js`), in the photo most are white. T63 has what lies east of x 1000.
  On the rows' roofs stand 33 low pale chimneys with as many small vents (the six northern rows, one of each to a home), and on the three deeper rows three broad ones, three thin pipes and one more at each end: places off the photo
  of 2021, heights off their shadows. Round the rows, off the same photo: 11 hedges, the lanes paved from store to store, 13 small terraces, and the car park in two parts along the wood west of the street.
- **The same east of x 1000** (x 1000 to 1400, z 4140 to 4405): 35 houses (`pipeline/toltorp-south-edge.json`, looks in `src/buildings/districts/toltorp-south-edge.js`), outlines, wings and roof colours off the photos of
  2017 and 2021: the preschool south-east of the brick school, three wings side by side under hipped roofs of orange tiles, with its three stores; eight more of the brick houses round a garden, with three sheds; and 16 villas
  along the road under the rock and south of it, with their garages and sheds.
- **The villas under the rock** (1249,4255 to 1350,4337): drives and a path off the photo of 2021 (`pipeline/toltorp-rock-yards.json`), the first five roofs in its greys. Their front gardens are lawn there; the game shows bare rock, because the ground is steep.
- **The villas beyond them** (x 1000 to 1760, z 4316 to 4700, on both sides of the road to the roundabout at 1465,4600): 220 houses, garages and sheds (`pipeline/toltorp-far-villas.json`, looks in
  `src/buildings/districts/toltorp-far-villas.js`). Outlines from Overture Maps, held against the city's photo of 2021: two outlines there are no houses (a paved drive at 1040,4467 and a hedge at 1710,4551) and are left out, and
  the garage at 1551,4410 is moved to where the photo has it. The outlines at 1439,4405, 1548,4517 and 1716,4604 are straightened to the wings the photo shows, without their porches. Roof colours, hips, wings and ridges across the house are off the same photo. **Guessed:** every height (long houses 3.8 m to the eaves, other houses 4.8 to 5, garages 2.7,
  sheds 2.4), the pitch, the material and colour of the walls, and where doors and windows are. South of z 4700 the houses are T62's.
  Thirteen on the steepest ground are higher than that guess (`HIGHER` there), so that 2.5 m of wall stays above the lawn at the highest corner; that too is a guess. The house at 1567,4462 has one ridge over the whole, not wings.
- **The gardens of those villas** (x 1000 to 1710, z 4316 to 4700), traced by eye off the photo of 2021, to about half a metre (`pipeline/toltorp-far-yards.json`): 117 drives and forecourts, 72 patios
  and garden paths, 5 pools, 51 hedges, 35 walls and 10 fences. Only what is plain to see: under trees and in the houses' shadows more is missing. All walls are 0.8 m high, a guess, and so are the hedges'
  heights. The game makes up no hedges of its own there any more. The streets there
  are drawn up to 3 m from where the photo has them, so 27 of the lines are moved off them, by 0.2 to 3.6 m. South of z 4700 is T62's.
- **The yard of that preschool, and the car park of the brick school** (x 1018 to 1143, z 4072 to 4213), off the same photos: the drive past its northern side, the court on its southern side, two rows of bays, 19 in all,
  before the school (`pipeline/asphalt_yards.py`, `pipeline/toltorp_bays.py`), and a paved court round a lawn between the northern wings with four pits of sand (`src/yards/toltorp-school-yard.js`).
  The football pitch beside it (1176,4251) is of gravel, not grass (`pipeline/pitches.py`).
- **The ground by the football pitch, Toltorpsvallen** (1840,4040), off the photos of 2017 and 2021: the gravel between the car park and the pitch and the court of sand, which came between the
  two photos (`src/yards/toltorp-school-yard.js`); the row of eight bays on the car park's north-eastern edge and six of the seven bays in the eastern half of the double row in its middle (`pipeline/toltorp_bays.py`). The other rows
  painted there lie about where the game puts its own along the map's aisles. A shed of the map at (1844,4037) stands in neither photo, and is gone. What the court is for is not known: no net or goal is seen.
- **The water reservoir** (1093,3676), off the photos of 2017 and 2021: round, 24 m across, a low cone of grey sheet, no windows. The colour of its wall is a guess: from above
  only a strip of it shows. Its height (5.6 m) is one too. Look: `src/buildings/districts/toltorp-reservoir.js`.
- **The gardens in the north of the eastern half** (x 1000 to 1420, z 3256 to 3700, less the slabs), traced by eye off the photo of 2021 (`pipeline/toltorp-east-yards.json`): 45 drives and forecourts, 52 patios,
  terraces and garden paths, 4 pools, 43 hedges, 32 walls and 4 fences, among them the long wall and the terraces of the houses round the pool towards the road, and the white walls of three houses in a row at
  (1300,3510) to (1375,3525). Under trees and in the houses' shadows more is missing. All walls are 0.8 m high, a guess.
  Where the game's streets lie beside the real ones, hedges and walls stand up to 4 m off their place.
- **The gardens in the south of the eastern half** (x 1200 to 1420, z 3700 to 3850; x 1420 to 1700, z 3600 to 3936; x 1700 to 2000, z 3572 to 3936), traced by eye off the photo of 2021 (`pipeline/toltorp-south-east-yards.json`):
  102 drives and forecourts, 68 patios and garden paths, 68 hedges, 54 walls and 13 fences, among them the car park at (1710,3662), of gravel but laid as asphalt because the layer has no gravel, and the forecourts along the main road at (1895,3590). The same limits as above.
- **The gardens in the north-east** (x 1692 to 2000, z 3306 to 3572, less the grounds of the school and the preschool), traced by eye off the photo of 2021 (`pipeline/toltorp-north-east-yards.json`):
  33 drives and forecourts, 28 patios and garden paths, 30 hedges, 23 walls and 3 fences, among them the car park at (1947,3312) and the walls round the villa at (1965,3490). The same limits as above.
- **The gardens of the western half** (x 0 to 1000, less Guldheden and Änggården), and those beyond the southern edge down to z 4570, traced by eye off the photo of 2021 (`pipeline/toltorp-yards.json`, laid by `pipeline/toltorp_yards.py`): 160 walls, 269 fences,
  255 hedges, 356 pieces of asphalt (drives and yards), 355 of slabs, 15 pools. Between the stores of the southern rows ten yards are slabs all over in the photo; in the other bays the path along the store is a guess, they lie in the shade. Good to about a metre. Under trees and in the shade of houses there may be more. Toltorpsskolan's
  schoolyard and the sand of its playground are in `pipeline/asphalt_yards.py`, its caged ball court of green turf (912,4131) in `pipeline/pitches.py`.
- **What is painted on that yard and stands on the sand** (`src/yards/toltorp-west-play.js`), off the photo of 2021: three games of king, two courts, hopscotch along the white house; swings and a nest, known by
  their shadows; three bars between posts, two picnic tables; timbers that hold the sand in steps.
- **Doors by hand** (`src/buildings/districts/toltorp-west-doors.js`): the yellow terraces (865,3950 to 943,4024) have theirs to the lane north-west of each, where the forecourts and cars are, the L-shaped houses to their forecourts.

## Seen in street photos
- **Häradsgatan** (x 1330 to 1660, z 3350 to 3510): its slabs are house by house in [hokegardsgatan.md](hokegardsgatan.md), which calls the street Krokslätts Parkgata.
- **The crossing at Toltorp**: high slabs of yellow brick (765,3724), (706,3789), ochre ones (667,3825), (709,3859), and a block of about 2020 (747,3842) in grey brick with black
  balconies and one end in upright brown boards. A blue wooden villa (963,3961) and a white one (944,3945). South of the crossing four rows of low houses in yellow brick (865,3950 to 943,4024).
- **Toltorpsgatan** has over a kilometre of fence, for about 550 m on both sides. North side: 2 to 2.4 m of dark red upright boards with a black lath on top, between posts of rough concrete,
  on a foot of concrete. South side the same, but only 1.5 m. From z 3840 weathered grey boards, then a pale green fence and a white picket fence at the villas.

## The brick school, "nya huset" (1035,4143)
Seen on the city's aerial photo of 2021 (CC0): four wings round a small court, 28.9 by 40.5 m outside, all under one hipped roof of orange tiles whose slopes also fall inwards to the court; in the
court a long pale roof of glass. The eaves are about 7 m up by their shadow, so two floors. The dark red-brown brick is what is written about it, no photo of its walls was found. Guessed: the glass (8.3 m), the windows.

## The chain by Krokslättsgatan (1282,3657), and three doors
The map has a house, a garage and one block here, with gaps. On the photos of 2017 and 2021 it is one closed chain: a house with orange tiles, a garage under a pale roof, a second house, a low joint and
a low corner with red roofs, and a wing. In front of it a yard of asphalt. White boards on all of them. Guessed: the heights (eaves 3.6 m, garage 2.6 m, wing 2.8 m) and the windows.
The houses at (1278,3732), (1796,3759) and the school at (1606,3400) had doors before a garage or a shed, or in the air. They are on the side of the drive, the paved yard and the street now, as the photo of 2021
shows those; where on the wall is a guess.

## Guessed
- The heights of the fences (by eye, beside cars and people), the distance between their posts, and the balconies' places on the slabs.
- The red-brown brick of the school (1661,3366) is seen, how it is spread over its walls is not.
- Toltorpsskolan: the colour of the gym and the link (white like the long house), the link's height, the colour of the white house's door and window frames, and how high the ground stands against the walls.
- The heights of those garages and covered terraces (2.6 m), sheds (2.3 m) and conservatories (2.8 m). A pale roof on a house's wall is taken for an open one on posts, a dark one for a closed room.
- Walls of every house neither named here nor in `wall_colours.json`: the game's own choice.
- Toltorpskyrkan: the windows of the three sides that the photo does not show, and the height of the flagpole.
- The heights of 47 villas on slopes (`src/buildings/districts/toltorp-west-slopes.js`): the map's one floor, or little more, left them less than 2.2 m of wall on the upper side; they have about 2.5 m there now.
  From the air each shows a full floor on that side, how high it is does not show.
- The villa (565,3973): the heights of its parts, its white walls and its door. The schoolyard: the tower and the rocker on the sand. The doors by hand: where on the wall each is, and that the terraces have six homes each.
- Beyond the edge: every height, the roof colours south of z 4300 (by eye), the walls of the terraces (pale render) and of the villas (white), and where the brick houses have their doors. The red-brown brick shows on their ends in the photo.
- East of x 1000 beyond the edge: every height (the preschool 3.2 m to the eaves, villas 4.2 to 5.4 m), and every wall: the preschool's pale beige, the villas' white wood, the brick of the eight houses as on their neighbours to the west.
- The preschool's yard: which things stand in the pits of sand (something is seen in each), and how many bays the car park has (its lines are too faint to count).
- Toltorp's gardens: the walls' height (0.6 m), the look of every fence (the game's own choice), and which pale paving is of slabs and which of asphalt.

## Heights
The city's base map ends at the border, so no house here has a surveyed height. 54 houses and 13 parts of houses now have one from the length of their shadow on the
city's photo of 2021 (CC0), read by eye against lines drawn for 3, 6, 9 m and so on: all blocks, row houses, the school, the care home and the chapel. A metre of wall
throws 1.68 m of shadow towards 51 degrees east of north, fitted to 215 measured houses just inside the city. Read that way, (1667,3048) comes to about 11 m,
surveyed 10.7; on slopes the reading can be 2 m off. The slabs on Häradsgatan came out at 9 to 11.8 m, where four counted floors had given 13.4.
The villas keep their guess: twelve picked at random were within about 2 m of their shadow, all but one, now set. A program that read the shadows by itself was 2.4 m off and is not used.
The school, the care home and the new block at the crossing are cut into their parts (`pipeline/blocks/toltorp.py`). The floors of the school's corner block (three) are what its north wall looks like in that photo;
the walls of the care home are a guess, seen from above only. Its gabled bays (nine to one side, and two pairs across the ridge) and
its roofs of clay tiles, paler on the south-eastern wing, are off the photos of 2017 and 2021 (`BAYS` in `src/buildings/districts/toltorp.js`); how high the bays reach is a guess.

## Still wrong
- The block (747,3842) has boards on both ends, not only at the crossing.
- Nine roofs at the map's south edge are still white.
- The wooded hill at Toltorp (x 900 to 1300, z 3650 to 4100) is bare grass: hardly any tree is mapped south of the border.
- Toltorpsgatan's cycle path lies on the line of the southern fence, which therefore stands 1.4 to 2.5 m further out than in the photos.
- Three street lamps stood in the northern fences, which stand 0.4 to 0.5 m further from the street there.
- Ivy on the red fence at (690,3722), and the hedge in front of the grey one.

## Garages west of x 1000 (T62)

175 garages stood here in no outline of `districts.js`. 48 of them, traced off the photo (`pipeline/toltorp-west.json`), had no gate at all: their guessed height of 2.6 to 2.9 m does not say that it is a guess, and the game takes no house of
known height for a garage. `src/buildings/districts/garage-floors.js` marks those as guesses; 13 of them are shorter than 4.4 m or narrower than 2.4 m, too small for a car, and are sheds now. On a slope the game puts a garage's floor between its lowest and its highest corner, so gates lay up to 1.3 m in the
bank, and where they look downhill the garage stood up to 1.8 m above its drive, with gates stretched down to it.
`pipeline/garage_floors.mjs` puts the floor level with the ground before the gates, for the 66 that were more than 25 cm off; where the gates look downhill, 46 % of the wall stays free uphill (a little less than 40 % at two traced garages with a steep roof), and the gates of five garages reach 1.3 to 1.8 m down to the drive. Which wall has the gates is the
game's own rule (`garage-lanes.js`, `shedDoors()`): a guess by the nearest street, not read off a photo. Another part of the map: add it to `AREAS`.

## Garages and sheds east of x 1000 (T63)

The traced garages and sheds have the roofs they were traced with, most of them flat (`toltorp-garages.js`). I compared 60 garages with the aerial photo of 2021: those without a gate, those too far from any street the game
knows, and those whose gate looked away from a traced drive. For 32 I read the gate off the photo: `GATES` in `toltorp-garages.js`. In 16 the game's own rule has it at another wall, and for 15 in the south it agrees, since it knows the lanes there (#1920). About ten of those lie in deep shadow or have no
clear drive, and there it is a guess. The one at (1204,3291), traced as a shed, is a garage dug into the bank beside the street. 18 are sheds now: they stand in a lawn or a wood, against a house or on a car park, and nothing leads up to them that a car could use. The doors of the sheds, and which long side has them, are the game's own choice.
`garage_floors.mjs` puts the floor of 64 garages here level with the ground before their gates, or as near to it as the slope behind allows.
