# Änggården and Medicinareberget, and a check of every roof in three districts

Änggården is x -2056 to 64, z 1523 to 4007; the roofs and the school yards at the end reach to x 991. **Written** = the city museum's *Kulturhistoriskt värdefull bebyggelse i Göteborg*, volume 1 part 2; **photo** = the city's aerial photo of
2025, others where named (Ortofoto, CC0); **map** = the city's base map of December 2026 (Baskarta, CC0); a **guess** is marked.
Looks: `src/buildings/districts/anggarden.js`.

## The garden suburb
- **North part, 1915 to 1922** (written). Änggårdsplatsen, -809,2494: eleven homes of 1915 in one rendered row under a very steep tiled roof, white windows with small panes. Two rows in
  wood on Carl Skottsbergs gata, 1921. Villas of 1915 to 1920; those along Apotekaregatan are tarred, no. 6 is grey-blue.
- **South part** (written). 1920s: rows and pairs of two floors in painted upright boards, hipped tiles, single small dormers in red sheet. 1930s: boards with battens, ridged tiles, sparse
  decoration. The two houses of 1939 by the main road have wooden fronts of 1989. Three white villas of 1938. Eight rendered slabs of 1944 to 1945.
- **Photo:** the walls that show are white or pale, none is barn red. New orange tiles on most of the slabs.
- **The rows and pairs home by home** are in `anggarden-rows.md`. **Guess:** the colours of the few rows further north and east that it leaves out, and of garages.
- **Änggårdsplatsen** was one low block. Now three houses (`pipeline/blocks/anggarden.py`): the end houses under hips that stand across the row, and nine homes of 8.75 m under one ridge with a chimney on
  each wall between two and two red dormers a home towards the gardens (photo). Eaves 6.2 m (map). **Guess:** which windows and doors a home has, the pale yellow of the walls, the slope of the roof ("very steep").
- **Missing:** the gabled door surrounds, the porches and verandas of Änggårdsplatsen, front gardens.

## The south-western edge and the hospital's yards
- **The long house of 1939 by the main road**, -1156,2917, `src/features/landmarks/motorway-flats.js`; the map draws it as twenty narrow houses. **Map:** one outline of 85 x 11.7 m, eaves 24.9 m above the sea, twenty stairs on
  the garden side, four canopies towards the road. **Photo:** one low roof of dark grey sheet, its ridge nearer to the garden, with a pale strip, vents, balconies and board fences between terraces. **Guess:** pale boards, windows and
  doors, what is below the canopies, how steep the roof is, so also that each floor has its own flats.
- **The small gardens before it**, `src/yards/motorway-flats-gardens.js`: one for each home, about 3 m deep, between the terraces and the path. **Photo (2021, 2025):** their depth, that most are full of shrubs, one paved
  in the middle, a round of sand in the lawn. **Guess:** what grows in each, the hedges, the slabs before the stairs.
- **The garden on the hospital's roof**, -189,2973, and **the coolers**, -80,3029: `goods-yard.js` in the same folder. **Map:** the outline of the garden and that its edge lies 46.3 m above the sea; the coolers' outlines and height. **Photo:** the bare
  strip in the north, paving, three round beds, a white tent, a pergola, two roof lights; ten pairs of fans in each of two rows, a blue cover. **Guess:** plants, rail, the walls and windows below, all heights of tent and pergola.
- **The low wing by the goods yard**, -123,3010 (`shGoods` in `sahlgrenska.js`). **Photo:** three felted roofs with pale rims, the middle one higher, plant at the eastern end. **Guess:** how much higher (1.4 m), the walls.
- **The old range**, -1403,3966, `shooting-range.js`. **Map:** where the beams and two walls stand, the beams 2.2 m above the ground. **Photo:** gravel west of the long house and north of its wing, grass between the walls. **Guess:** that it was a
  shooting range, the walls of boards and their height.
- **The works yard behind the sports halls**, -1725,3460, `works-yard.js`. **Photo:** grey crushed stone, containers, skips, stacks of steel. The game shows the stone as asphalt, which is nearer to it in colour than its beige gravel.

## The Botanical Garden
Office of 1925 and 1935, -968,2659 (written: brick; photo: tiles on the eastern part, green copper round the corner, grey sheet at the south-west end). Gatehouses of 1928 and marine botany of
1954, red brick (written); marine botany has copper dormers on its tiles (photo). The flat brick house at -990,2725 has a grey roof (photo), its walls are a guess.

**The new glasshouses**, -830,2700, `src/features/landmarks/botanical-glasshouses.js`. Architects Cobe. Six ships side by side were finished in spring 2026; three more and an entrance follow until 2028, when the last of the old houses
go. The game shows December 2026: the six new ones, and the five old ones that the base map still has.
- **Written** (the garden's press releases, May and August 2026): each ship is 8 m wide and 6 to 18 m high from floor to ridge; the brick is reused from Sahlgrenska. **Map:** the outline, and the foot at 24.1 m above the sea.
  **Photo** of 2025, when half the glass was on: ridges, the grid of the frame, and that the height changes along each ship.
- **Guess:** which part has which height, the brick wall 1.2 m high at the foot (the brick is written, its place is not), the colour of the frame, the door.

**Botanhuset**, -976,2828, was one block of 6.4 m. Now nine pieces of 2.1 to 10.8 m (`pipeline/blocks/anggarden.py`): the long house climbs the hill in three steps. The heights are the map's; where the steps
lie is read from the corners of its roof edge and from the photo. Slottsskogsvallen is built by hand, see below.

## Naturhistoriska museet

Built by T23: `linneplatsen-and-slottsskogen.md`. The old entrance towards the road (-1002, 1891) is shut today, so the footpath ends at its door.

## Medicinareberget
- **Hälsovetarbacken**, the children's hospital of 1907 to 1909 (written: brownish yellow brick, hipped tiles). One outline on our map; photo and base map show three old houses, a white flat-roofed
  slab, a hall of glass, a flat grey part, a passage under red sheet and a lift tower. Cut so in `pipeline/blocks/anggarden.py`. **Guess:** the walls of the newer parts.
- **Zoologen**, -460,2097: a tall house, eaves 16 m (map). East of it, -442,2087, a **low hall** up to its wall, its roof 64.2 m above the sea and 5 to 8 m above the ground (map), with three rows of
  eleven skylights and two white rooms for machines (photos of 2021, 2023 and 2025; `pipeline/blocks/zoologen.py`). It was drawn 19 m high, with a gap between the two. **Guess:** its walls.
- **Annedalskyrkan**, -758,2231: the roof is slate grey, not tiles (photo).

## Every roof compared with the base map
Method: `pipeline/guldheden_houses.py` tells it. In Guldheden, Norra Guldheden and Änggården the base map has 1,462 roofs. **187 were missing** from ours and are added: the new hall of
Guldhedsskolan with its link (-1,2206), two school pavilions (131,2175 and 153,2190), a parking deck (551,3097), another by Doktor Forselius backe (988,3202; floor 72.7 m above the sea, level with the street, 3.1 m over the wood in the east; rust-red railing in the north, bays along both long sides), larger garages, a terrace on Syster Estrids gata, some yard buildings, and 168 sheds and small garages.
**Eight of ours are not there** and are gone: parked cars, a café's tables, two huts that stand about 5 m further on, and one where Guldhedsskolan's new hall stands.
Our outlines lie within 1 to 2 m of the base map's. Left out: roofs under 6 m² or lower than 1.5 m; by eye on the photo, parts of roofs that we have in another shape, balconies, terraces and
outlines of nothing (small ones over 4.5 m); and one shed that our street runs through, -1351,2994.
- **Syster Estrids gata, west side**, 169,2888 · 190,2915 · 211,2941: three alike, being built in the photo of 2019. White walls, low roofs of pale sheet, long balconies to the south (photo of 2023).
  The grey and blue strips in the photo of 2025 are the north front and the shaded slope of the roof, not steps in it.
- **Guess:** the walls of the pavilions and what the new school hall holds. Its walls are red-brown brick (photo of 2025, see chalmers-and-guldheden.md).

## Houses that stand by themselves
69 houses had a look of the game's own: villas by Slottsskogsvallen, club houses, garages, kiosks, Mossebergsskolan, sports halls. Each now has the shape and colour of roof of the photo of 2025,
listed in `src/buildings/districts/guldheden-singles.js`. **The round tower** at -19,2312 (roof edge 116.3 m above the sea): white, with rows of small windows, and round its western half a lower
shell of pale blue-grey sheet and glass at -26,2312 (110.3 m) (photos of 2021, 2025). **Guess:** nearly all walls; they hardly show from above. **Not seen:** -1342,3762 · -936,2886 · 358,2960, under trees.
**Guldheden's water tower**, 187,2998: edge of the roof 117.9 m, room on top 122.6 m, ground 100.6 m on the city's base map; it stood 3.5 m too high. The arches are scaled with it.

## Chimneys and the colours of roofs
Seen from straight above beside the photo of 2025, the game's slabs had two or three small chimneys by lot; the real ones carry them in rows, one or two to a stairwell. `src/buildings/districts/stacks.js` sets them from
what was measured on the photo: how far apart, how far from the ridge and on which side. **Measured:** Doktor Westrings gata, pairs across the ridge every 14 m · Doktor Bex gata, two staggered rows about 12 m apart · Doktor
Liborius gata and the long slab at 420,2652, one broad stack every 14 m · Doktor Weltzins gata, every 8.5 m on the northern slope · Borgen and the rows round it, 11 to 14 m · Doktor Saléns gata, 8 to 9 m · Dalheimers gata, two rows
3 m from the ridge, every 10 m, under pale caps · the slabs round Ängemarken, 7.6 to 9 m · Guldhedstorget, 10 m · the slabs of 1945 in Änggården, 11 m. **Guess:** their height, 1.7 m, and how broad each is, within some decimetres.
These roofs have no windows in the photo and lost the ones the game made up. The tiles were too dark and too red against the photo and are lighter now. Doktor Linds gata's four slabs have grey felt with solar panels, not black;
the two westernmost slabs by Ängemarken and the third have had new orange tiles.

## The school yards
Traced on the photo of 2025, laid by `pipeline/guldheden_yards.py`; the map has lawn there. **Guldhedsskolan**: asphalt from the pavilions to the long house, a basketball court of 18 × 13.7 m, a play
yard on sand, a round one on gravel, two beds, a green mat; west of the pitch asphalt and sand under the swings. The painted squares and the climbing frames are missing. **Mossebergsskolan**,
325,2809: a paved court in the colour of sand, gravel under the climbing frame. **Guess:** which of the pale grounds are sand and which are gravel.

## The gardens
In the photo of 2025 the ground behind every row and villa is lawn, beds and fruit trees; the game's coarse map of paved ground made it a yard of stone. `pipeline/anggarden_gardens.py` clears it.
The hedges, fences and walls between the gardens are the surveyed ones (`pipeline/plot_edges.py`, walls as high as the city's ground model of 2022 has them, since this round also for Norra Guldheden, Guldheden and Änggården). `src/yards/anggarden.js` sets sheds and greenhouses at the ends of some strips. **Guess:** which strip has one, and the paint and height of the edges.

## Roofs of Änggården beside the photo of 2025

Compared from straight above, eight views of 200 x 112 m. Every house in the quarter has the colour of its roof from `roofs.json`, read off that photo; the looks below had one colour of their own on top of it, and lost it: the slabs
of 1945, the tarred villas, the teachers' house, the garages and Stora Änggården's store.
- **Photo.** The slab at -1324,3234 has dark felt, the one at -1334,3308 stands in scaffolding with bare battens (grey here too). The teachers' small house to the east has red sheet. The pair at -1073,3250 has brown tiles, not the dark hips of its neighbour.
  The three villas of 1938 step up to a small white top floor, each under roofs of its own: tiles and slabs, green copper, pale blue sheet (`stepped-villas.js`). Where each part lies is read off the photo, how high they are is a guess.
- **The tram hall at Slottsskogsvallen** has two roofs, dark felt on the northern third, pale sheet on the rest: cut in `pipeline/blocks/anggarden.py`. Its yard with the tracks is paved (`pipeline/asphalt_yards.py`); it was lawn. The orange walls are
  OpenStreetMap's; windows, gates and that they are brick are guesses.

**Kitchen garden by the pitch south of Doktor Fries Torg** (x 270 to 311, z 2848 to 2885): the photo of 2025 shows about thirty small beds on grass, a fence round them. The map calls it a garden, so it
was bare lawn; it is now an allotment area like the others. Which bed has which crop is invented.
Three games of four squares are painted on Guldhedsskolan's east yard (photo; 3.6, 3.5 and 2.6 m wide, lines of 10 cm a guess).

## Slottsskogsvallen
Built by hand in `src/features/landmarks/slottsskogsvallen.js`: the wooden stand on the western side (-1690,3278), the timekeepers' tower (-1678,3328), the pavilions in three corners (-1678,3230; -1567,3229; -1565,3321)
and the main building at the southern end (-1623,3379) with the hall behind it (-1633,3405).
- **Measured** (the city's base map and laser scan): every outline, the edges of the roofs, the ground, how far the rows of benches reach.
- **Read off photos** (the city's study of the area from 2013, its photo from the air of 2025): cream boards, slanting white posts with flat arches between them, the way in under the middle of the stand with a flat roof before it,
  the tower's lattice windows and balcony, the colonnade on each pavilion's roof, black iron railings along the track, the paved walk before the terraces.
- **Guess:** the backs of all of them, the height of the stand's ridge, the number of rows, the steps between them.

The railings are in `pipeline/plot_edges.py` (the box `IRON`), the walks in `pipeline/guldheden_yards.py`.

The low terraces round the track are in `slottsskogsvallen-terraces.js`, modelled with the pavilions and the main building.
- **Measured** (base map and laser scan, m above the sea; the track lies at 18.6): round the northern bend steps from 19.0 to a walk at 20.3 in the west and 20.4 in the east, its wall, whose top is at 20.6 in the west and 20.9 in the east, over ground at 19; two pairs of gate houses (21.4 and 21.75)
  with a stair between each; on the eastern side steps up to 20, at both ends of the main building up to 20.45.
- **Read off the photo from the air** (2025): pale steps, a pinkish walk, grey tops of the walls, eight white flagpoles before them, 11 m high by their shadows; the main building's roof with its white rims, higher parts at both ends and chimneys; dark steps, grey benches and pale stairs before the wooden stand.
- **Guess:** how many steps, how high the railing on the wall is, the walls of the gate houses, the posts of the roof over the loading platform.
- **Different on purpose:** the game's ground lies up to 1.4 m higher than the real one in the south and 0.5 m in the west. The lowest rows would lie under the lawn, so they rise less there, and the south-western corner stands 0.6 m higher.

## Villas west and south of the rows
Fourteen houses that stand by themselves (x -1577 to -1401, z 3489 to 3682, and -743,3172; -1203,3279), in `src/buildings/districts/anggarden-west.js`. The map's outlines say nothing of their roofs.
- **Read off the city's photos of 2021 and 2025**, with the survey's lines over them: which way each ridge runs, where the gables and dormers are and how wide. The pale parts in the south-east of -1569,3555 are sunlit slopes and a dormer.
- **Survey:** -1203,3279 has one slope, 4.8 m lower in the west than in the east. The storey under its high side is a guess (windows a bay apart), but the wall is 9 m high there.
- **Guess:** pitch, the colour of the walls, and the attic windows in the gables, one or two where there is room (here and on the white villas among the rows). The door of -920,2999 is on its eastern side because a shed stands in front of the northern part of its yard; where the real one is does not show from above.
- **On the hill west of Lilla Änggården** (-1183,3414), survey and photo: one roof, 2.4 m lower in the north, a white flat room before the eastern half of its southern side, a small one under a rust-brown roof to the east. Red walls: a guess.

## Lilla Änggården
Built by hand in `src/features/landmarks/lilla-anggarden.js` (-1172,3345): the white farmhouse round its yard, begun in the 1780s, a museum since 1963.
- **Survey:** the edges of all roofs, turned by 1.75 degrees. Their heights there (36.5 to 39 m) contradict each other and were not used.
- **Read off photos** (the museum's own page, one on Wikimedia Commons, looked at only): white boards and battens, two floors, tall windows below and lower ones above, grey-green doors of boards in chevrons, the porch under red sheet, the bell under
  its small roof, the bench. A person beside the porch gives the scale: door 2.1 m, eaves 5.7 m. From the air, 2021 to 2025: the ridges, white boards on the gables, the gable to the north, red sheet below it, two dormers in the west, the mossy eastern roof.
- **Guess:** all windows away from the yard front, the pitch of the roofs, the stone foot where the ground falls to the west, the rooms under the red sheet, which chimney is how large.

The grey at the northern ends of the slabs of 1945 in the photo of 2025 is their gable wall, which it shows a little from the side: the roofs reach over the whole outline, as the photos of 2015 to 2023 and the survey say.

## Glazed porches and open roofs
The city's survey draws 134 open roofs ("Skärmtak") between z 2900 and 4010 west of x 65; the map had none of these. Those of 2.2 m² or more, 2 to 4.6 m high and not inside a house were looked up in the photo of 2025.
- **Glazed porches** behind four rows of homes (x -1100 to -990, z 3050 to 3180), twelve of them, in `src/features/anggarden-porches.js`. Measured: outline, height and slope of the roof. Seen from above: glass with white bars, one under a
  white sheet. Guess: the white boards below the panes, the floor 0.4 m over the garden, which bay is the door, its steps.
- **Open roofs on posts**, nineteen, in `pipeline/anggarden-canopies.json`: verandas of villas, a carport, one in the Slottsskogen park, one in the play park. The game draws those under 15 m² with dark felt, also six that are white in the photo.
- **Left out:** what the photo hides or no longer shows, slivers along eaves, the roofs of tram stops, and what a landmark has already.
## Botaniska Paviljongen
The café in the middle of the Botanical Garden (-659,2928), `src/features/landmarks/botanical-pavilion.js`; the map has one outline and one height for it.
Its yard is one open place of gravel with a green island, planted round the southern rim, and the formal garden west of it has beds of perennials in every quarter with planted rockeries on both sides (`BOTANISKA` in `pipeline/small_parks.py`, off the photo of 2021; the bed in the south-west lies in shade there and is drawn as the mirror of its neighbour).
- **Measured** (Baskarta): a hall bent round its yard under one roof that falls from 6.2 m in the north to 3.7 m over the garden; a wing behind it, 4.6 to 3.9 m; an open roof at the western end, 2.6 m over the ground.
- **Seen** in the aerial photos of 2015 to 2025 and one photo of the yard (2017): pale grey-green sheet, the white awning, red gravel round a small lawn (dark slabs along the front in 2015, gone in 2025), green folding tables and chairs, beds with shrubs.
- **Guess:** every wall. No photo of them was found: the glass front, the windows under the high edge, boards, doors and all colours of walls. Tables stand about where the photos have them, moved off the paths of the map.

## Yards and panels, the photo of 2025
- **Lawn between two slabs by Lillängsgatan** (-1369,3268): a mat of green turf in a frame of pale slabs, 6.5 by 8.8 m, timber furniture on it, two tables on the grass south of it. What kind of tables is a guess. `src/yards/anggarden-yards.js`
- **Courts of the old shooting range and the Botanical Garden's working yard:** gravel, an even grey, not the sand colour that the class `gravel` of the map gives.
- **Solar panels:** -1401,3493 (the south-eastern slope, with a gap at two roof windows; more on a slope to the south-west that the roof in the game does not have) and four on the southern side of the western gable of -1572,3580. That gable is about 9 m wide and stands out 2 m further than the map's outline, so the panels are smaller here.

## Round the sports halls, and more yards (photo of 2025, T61)

- Between Frölundaborg, Friidrottens hus and the ice hall the ground is one yard of asphalt, with bays along its edges. The three woods beside it (-1900,3335; -1725,3335; -1760,3240) have a floor of leaves right up to the kerb: `pipeline/anggarden_gardens.py` takes the paving away there, `asphalt_yards.py` lays the yard, `anggarden_bays.py` adds two rows of bays (and one at each of the slabs below).
- Eight bays with seven cars stand along the northern edge of the eastern wood, ten along its western edge, where three cars were parked.
- The two long slabs by the main road each have a yard of asphalt at one end: -1180,2958 with four cars, and the triangle behind the garages at -1287,3148.
- The house at -1183,3260 has orange tiles; from the air its solar cells, over most of the slope to the garden, make it look blue-grey. It and the two houses east of it have a paved terrace along the garden side.

## Garages (photo of 2025, T61)

- `src/buildings/districts/anggarden-garages.js`: nineteen low buildings. Thirteen garages have their doors towards the drive or yard that the photo shows. By lot, all thirteen had a blank wall there. The map calls eight of them garages; the other five (-1199,3182; -1168,3056; -1131,3111; -1100,3229; -970,3154) stand just like them at a drive.
- The two at -1113,3159 and -1089,3149 are pale (their southern gables shine in the photo), under orange tiles whose ridge runs north-northwest, along the yard. At -1284,3208, red tiles, and -1199,3182 the gable faces the yard.
- Flat, with an edge round the roof: -1219,3278 and -965,2948 dark, -1168,3056 grey, -1005,3028 pale blue-grey. How the walls look from the ground, and how many doors there are, is a guess, and at -1168,3056 also that they face the street and not the drive beside it.
- Asphalt before three of them (`asphalt_yards.py`): -1284,3208, -1219,3278 and -965,2948. At -1005,3028 it is in `src/yards/anggarden-yards.js`: it reaches the street, which has no pavement on that side, and the script would stop 3 m short.
- Six that the map does not have stand in the city's survey (`pipeline/missing_houses.json`): garages at -1282,3225, -1261,3218, -1020,3145, -953,2977 and -1556,3563, and a white hall, 5 by 10 m, in the yard of the tram depot (-1351,2994). Outline, height and roof are measured. That the hall has a gate, how the walls look and which side opens at -1020,3145 are guesses; at the first two and at -953,2977 the drive ends at the door, and the one at -1556,3563 opens to the street. The siding that ran on into the hall ends before it. The one at -1556,3563 stands 2.4 m further north than in the survey, at the kerb: the street of the game is wider than the real one. The path there now goes round it.
- The one at -1079,3209 is left as it was: the photo doesn't show which side opens.

## Seen from straight above (photo of 2025, T61)

- **Roofs:** nine flat houses round -985,3225 have felt, nearly black, the long house of the old range and its wing slate blue-grey, the two small ones north of it grey sheet (`anggarden-felt.js`); the slab at -1300,3090 dark grey felt with pipes in groups every 24 m, a few smaller ones between them. Walls of the range's houses are a guess.
- **The hospital's car park by the wood,** -330,2928: four rows, asphalt up to the trees (`asphalt_yards.py`, `anggarden_bays.py`); nearly every place was taken.
- **The old range:** a second field of trodden, bare ground, a bank of earth, and at the eastern end two dark slopes, 5 by 33 m and 6 by 26 m. That they rise to the east, to about 3 m, is a guess.
- **Playground,** -1051,2908: trodden earth, a tower with a slide to the south-west, a frame to climb, swings (`anggarden-play.js`). Which sort the last ones are is a guess.
- **Kitchen garden,** -1190,3385: beds in rows, blue frames under glass, a fence, a store (`far/anggarden-things.js`, `anggarden.js`). What grows there is invented.
