# Grimmered: villas in light colours, a school of the 1920s, and the mosque

The district in the southwest corner, x -3971 to -3098, z 3034 to 4140: 1,158 outlines, 614 of them homes; the rest are garages, sheds, a school,
preschools, a few rows and groups, and the mosque.
**Sources.** *Air*: the city's aerial photos of 2017, 2019, 2021, 2023 and 2025 (CC0). They lean a little, each in its own way, so a strip of most walls can be
seen from above. *Book*: the city museum's conservation programme, volume 2 part 1, p. 199 (Dalaskolan). *Photo*: one photo of the mosque from the south, 2010.
Book and photo are copyright: for reading only.

## The villas
| Wall | Homes seen | |
|---|---|---|
| White or nearly white | 361 | |
| Cream | 50 | |
| Red | 29 | dark Falu red mostly; far fewer than the game had |
| Yellow | 26 | |
| Red brick | 12 | seven of them in a group of the 1960s, x -3850 to -3770, z 3745 to 3812 |
| Yellow-brown brick | 11 | |
| Grey | 11 | |
| Apricot | 7 | |
| Brown | 1 | |
| Not seen | 93 | the wall is hidden in all five photos; drawn by chance, roughly in the shares above, but no brick |
| Not looked at | 13 | outlines the map does not call villas; white |

- **Read by eye** from strips of the photos, so good for the colour's name, not for its exact tone. **Not known:** whether a pale wall is boards or render.
- Garages take the colour of the nearest home: a guess.
- **Ridges, gables and dormers:** read by eye, house by house, off the city's aerial photo of 2025, for every home without a flat roof: 285 have more than one ridge, a ridge
  across the house, dormers, or are hipped or a pyramid (`src/buildings/districts/grimmered-roofs.js`). Places and widths are good to about half a metre. **Guesses:** how steep they are, how high a dormer stands, and its colour.
- **Chimneys and roof windows:** read by eye, house by house, off the city's aerial photo of 2025 for 471 homes north of z 3650 (`src/buildings/districts/grimmered-tops.js`): 457 chimneys,
  146 roof windows, 39 larger windows, sheets and roof terraces. On the photo the roofs lean about a metre away from their outlines; that was measured for each house and taken off, and places are good to about
  half a metre. 53 roofs have nothing on them. A little over half of the chimneys are white or pale, a quarter is brick, the rest grey. **Guesses:** how high they stand, and small dark marks that could be a vent
  or a narrow chimney. **Left out:** the rows, which have lists of their own; one home under scaffolding
  (-3496,3155), some under trees; and fourteen windows that lie on a raised gable or dormer, which the game draws after them, or in a gap between solar panels.
- **Windows up in the gables:** a guess for every house, one or two as they fit. From above the gables are not seen, but nearly all of these roofs have an attic with rooms.

## Rows and groups
| Place | What it is | How we know |
|---|---|---|
| x -3400 to -3369, z 3185 to 3262 | White rows with four red or green sheet dormers on each slope | Air |
| about -3465,3600 | Rows in brick, with wide sheet dormers on the west slope only | Air; only the end walls are seen, the long fronts are a guess |
| about -3730,3760 | Chain houses: the western ones red, the eastern ones white | Air; the fronts to the street are a guess |
| x -3845 to -3776, z 3857 | Three groups of low houses round yards | Roofs from the air; walls are a guess |
| x -3580 to -3470, z 3960 to 4065 | Built after 2021: red walls under orange roofs, and grey under grey | Air |

## Built on since: porches, garages, verandas, sheds (north of z 3650)
Overture's map has the villas but few of the parts built onto them. The city's base map (Baskarta, buildings) and its height model have more. Of 394 outlines that the game lacked, 245 were looked at in the
aerial photo of 2025, and what shows a roof there came in: 106 parts of houses, 4 glazed ones, 18 sheds and 2 garages (`pipeline/grimmered-sheds.json`, `src/buildings/districts/grimmered-annexes.js`).
- **Measured:** outline and height. 19 measured lower than 2.1 m and stand at 2.2 m, **a guess**; so are the heights of the two with a roof of their own below. Colour of the roof: the middle value of its brighter half in the photo of 2025.
- **Read by eye:** which 15 have tiles on one slope and which way it falls; a turret at -3632,3381, whose eaves the survey has 4.6 m above those of the house (its shadow in the photo is 12.3 m long, that of the ridge 9.5 m: the same answer; that the wider sides have a window on every floor is a guess); a second turret on the northeast corner of the villa at -3578,3076, which the survey does not have: its place and width come from the photo, how high it is from its shadow, about as long as that of the gable, and that it has six sides is a guess (from above it looks round), and a wing of two floors under a ridge at -3872,3588. The other parts are flat. Which 4 are of glass.
- **A guess:** the walls, painted or bricked like the house they stand against; where doors and windows are.
- **Taken away:** 10 outlines where the photo of 2025 shows no house.
- **Left out:** 119 of the 245 outlines: balconies, decks, or hidden by a tree or shade in the photo. The numbers do not add up to 245 because a few outlines came in as two pieces. Not looked at: 149 smaller than 6 m², or smaller than 10 m² and lower than 1.8 m. One red shed, -3253,3323, is real too, but the game's street is wider there and would run through it.

## Solar panels and misread roofs (north of z 3650)
Every home of 45 m² or more, 549 of them, was compared with the aerial photo of 2025 (`src/buildings/districts/grimmered-solar.js`).
- **Read by eye:** solar panels on 43 roofs. Tall houses lean over in the photo, by up to 2 m; each field is moved back by what its own roof has slid from the outline of the house. After that a field is good to about half a metre. How many panels a field has **was not counted**. Not drawn, because the shared tool has none for flat roofs: the garage at -3905,3452 and the house at -3766,3649.
- **Colours put right:** 18 roofs that `roof_colours.py` had as grey, blue or cream because the cells, a white gable or a terrace were read with the tiles. The colour now is that of the tiles in the sun.
- **One roof made flat:** the garage at -3757,3389, level sheet in the photo.
- **Left out:** dark roofs where the photo does not tell felt from cells, at -3559,3384, -3610,3248, -3692,3638, -3517,3623, -3977,3639, -3949,3650, -3693,3608 and -3934,3568.

## Houses on the slopes (north of z 3650)
The game's ground has one height every 16 m, and beside a steep drop it lies up to 5 m lower than the city's laser scan, so houses sank to their eaves.
- **Measured:** 89 houses that stood 0.5 to 3 m too low, and 18 parts built onto houses, now begin where the survey has them: the eaves above the sea (Baskarta) less the height of the walls (`pipeline/house_floors.py`, `floors-grimmered.js`), but no
  higher than the game's ground on their high side. About 20 of them stay 0.3 to 2 m low for that reason. Where the game's ground is too high, a house stays on that ground.
- Half of them stood too low for another reason: `measure_heights.py` counts from the high corner when a house is under 3 m, `extrude.js` did not.
- **Seen in the photo of 2025:** the house at -3639,3363 has been lengthened to the north-east since the survey, and the one at -3676,3356 has a low dark wing on its west side (its height of 2.8 m is a guess).
- **Two terraces of brick**, -3433,3567 and -3453,3596: the flat porch of each home stood under the main roof, as part of the map's one outline. It is now a part of its own, its height of 2.6 m a guess. These two and
  -3468,3637 have one dormer about 3 m wide for each home, 4 or 5 a row, as in the photo of 2025. In front of each lies a balcony about 1.5 by 3 m, cut into the slope behind a low white wall (`grimmered-brick-rows.js`). How high that wall and the dormers stand is a guess.
- **Building site:** the house at -3496,3155 was under tarpaulins in 2025. It stays as the survey has it.

### The same south of z 3650 and west of the outline (T70, 25 December)

- **Measured:** 115 houses and parts of houses begin where the survey has them (`floors-grimmered-south.js`, `floors-grimmered-west.js`, read by `grimmered-floors.js`). -3788,3980, -3762,3955 and -3572,4205 are not among them:
  they stand at the right height, and the game's ground uphill is too high.
- **Doors:** 78 doors stood 0.35 m or more under the lawn in front of them. 90 houses have doors of their own now (`doors-grimmered.js`): 29 keep those that were free; ten, nine of them homes in the terraces round -4060,3710, have
  walls high enough to keep their door in its place, on the ground; for 51 a script chose the wall where the ground lies up to 1 m below the floor, with 2.5 m free in front, best towards a drive or the street. All of that is a **guess**:
  nobody has mapped the doors, and no photo from above shows them. 15 doors stay 0.35 to 0.7 m low, those of the two preschools among them: no wall of the house is better, or the look sets them.

## Gables that go up past the eaves, north of z 3650 (T69, 25 December)

- **Measured:** 48 gables on 44 villas (`pipeline/cross_gables.py`): where, how wide and how far their eaves stand above those of the house, 0.8 to 3.1 m, from the heights of the roof's corners in the city's survey
  (Baskarta). They stand on the wall of the game's own plan, up to 3 m from the survey's. Where that plan has no such part of the house, 14 gables, they rise straight from the long wall; in truth that part stands 1 to 3 m out.
- **Seen** in the aerial photo of 2025: the ridges of such gables run into the main ridge. So the main roof is as steep as it takes to reach them, at most 50 degrees; the survey has no ridges. The windows in them are a guess.
- **Left out**, as the photo shows something else: a glazed veranda, a porch of eight sides, a flat extension, Dalaskolan, a bay below a tree, three crosses of two equal roofs, and roofs in steps.
- **Two rows of brick**, -3453,3596 and -3468,3637: the survey has their eaves rise 2.4 m from north to south, the photo shows five homes with a step at each. Half a metre a step is the 2.4 m shared out evenly.
- **Lower wings**, eaves from the survey: the villa at -3873,3607 has a wing to the east 2.9 m lower than the house, the one at -3959,3291 has two to the south, 1.3 and 1.6 m lower than the house. Their grey roofs are seen, which way the ridges run in the parts is read by eye.
- **One wrong height:** the villa at -3854,3474 stood 10.3 m to the eaves; the survey has 4.1 m.

## Workshops by the motorway, and Dalaskolan's sports hall
- **Workshops round -4059,3190:** two units end to end, each under a low roof of grey sheet with its ridge along the house. The eaves of the south-western one lie 1.5 m higher (**measured**, Baskarta), and a flat store
  stands at the north end (its height a guess). The long house at -4099,3240 has a low purple-brown roof. The one at -4016,3159 is as before, but its walls were an office's glass. The slopes and the colours of all walls are **guesses**.
- **Asphalt** from house to house, traced off the photo of 2025. West of x -4100 it is a guess: no picture was fetched there. The vans on gravel south of the long workshop at -4020,3155 are not there yet.
- **Sports hall, -3851,3265:** a wide low roof planted with moss or stonecrop, the ridge north to south, and flat rooms on its west side whose eaves lie about 3 m lower (**measured**, Baskarta).
- **Dark roofs:** 172 roofs of dark grey tiles, slate or felt, 62 of them on villas, were nearly black in the game, because `extrude.js` takes a quarter off every grey. They get a paler grey here (`paler` in `grimmered-solar.js`). The one at -3849,3406 has its colour from the photo of 2025.
  South of z 3650 and west of the outline 44 more were left black, because the photo shows them bluish (`BLUE` in `grimmered-floors.js`). **Measured** on 23 dark roofs round -4205, 4625 and -3937, 4240, the median of the sunnier half:
  85, 92, 95 in the game (Standard, 14:00), before 72, 77, 77; the photo of 2025 has 75, 92, 104.

## Between the houses
Also in Högsbohöjd and Högsbotorp. The city surveyed what stands round the plots, and the lines lie on the aerial photo to within a few decimetres: 39 km of fences,
32 km of walls and 15 km of hedges in the three districts (`pipeline/plot_edges.py`). The game shows 36, 26 and 14 km of them (`src/yards/surveyed-edges.js`).
- **Walls:** every plot on a slope has them, many with a fence on top. Half stand less than 0.35 m over the mean of the ground on both sides, one in twenty over 1.2 m (measured
  with the laser-scanned ground). Low ones are drawn in split granite and those over 0.7 m in render or concrete: **a guess**.
- **Fences and hedges:** what kind, how high and what colour the survey does not say: a guess, one for each line.
- Where a line would stand on the game's pavement, or up to 2 m inside a street it runs along, it is moved behind the pavement. There is a gap where a street, a path, a track,
  a house, a door, a trunk or a lamp of the game is in the way, and the gap at a door reaches 2.4 m out, past the foot of its steps.
- **Drives, forecourts and patios:** read by a program off the aerial photos of 2017, 2019, 2021, 2023 and 2025 (`pipeline/garden_paving.py`): none inside the mapped woods, also at the villas beyond the edge of the map, as far as x -4340 and z 4710. Paved is what is neither
  green nor brown over the years; rectangles square to the house are fitted to that. Of 48 picked at random (from a first list of 971, before the villas beyond the edge), 5 are clearly wrong (bare rock, the edge of a wood, a kitchen garden). It misses patios that
  lie free in a garden, what is always in the shade, and gravel, which looks like dry leaves from the air. **A guess:** what is asphalt (beside a street, and neither very pale nor brownish) and what is slabs, and the colours.
- **Beds, shrubs, tables, trampolines:** as in the city's other villa gardens (`src/yards/gardens.js`), at random, but not on that paving. The photos show such things in most gardens; which garden has what is not read off.
- **Solar panels** south of z 3650, and beyond the edge: on 56 villas, in fields read by eye off the aerial photo of 2025 (`src/buildings/districts/grimmered-panels.js`). The size of a single panel is that of `src/buildings/panels.js`, the usual one: a guess.
  Slopes that are dark but may only lie in the shade have none, so there may be a few more. North of z 3650 they have not been looked for.

## Beyond the edge of the map
The game's map ends at x -3970 and z 4140, the district does not. As far as x -4180 and z 4480 the houses are real since December 2026 (`pipeline/beyond_edge.py ... southwest`, 646 houses
with those south of Högsbohöjd and Högsbotorp, see `suburbs.md`): outlines from Overture Maps, eaves measured on the city's base map for 552, colours of the roofs from the aerial photo of 2025.
- **Villas:** ridges, gables, dormers and the colour of the walls of 201 houses and parts of houses, with x below -3971 or z above 4140, are read by eye off the city's aerial photos of 2017 to 2025, as in the rest of the district
  (`src/buildings/districts/grimmered-edge.js`). The photos do not show the walls of about one in four: those are drawn by chance in the shares of the table above. Pitches of 0.4 are for roofs that look low in the photo: a guess.
  The others beyond the edge have wings by their outline and walls by chance.
- **West of x -4180 and south of z 4480** (to x -4340 and z 4710, since 25 December): 317 houses and parts of houses more, the same way (`src/buildings/districts/grimmered-west.js`), eaves measured for 281. The ridges, dormers and wings of those that are
  no garages or sheds are read off the photo of 2025, one by one. It shows too little of their walls: the colours are by chance, in the shares of the table above. Seven rows are cut where their outline steps (`pipeline/blocks/grimmered_west.py`),
  each piece with eaves of its own; how many homes a piece has, and with that its dormers, is a guess by its length.
- **Terraces**, x -4119 to -3999, z 3640 to 3780: 48 homes, each a rectangle of its own a step from the next (`pipeline/blocks/grimmered_terraces.py`), after the party walls in the photo of 2025, with eaves measured for 26; the survey lacks the three rows from -4117,3733, -4052,3694 and -3983,3755, whose 22 homes have the height of the others, 3.9 to 4.1 m: a guess. Each has a flue and a
  roof light, two have panels (`grimmered-terraces.js`). The low buildings before the south-eastern row are garages with a terrace on the roof, behind a parapet with a dark rim that throws its shadow on the floor: cars stand before them (`grimmered-gates.js`; the parapet's height of 1 m, brick walls and the gates are a guess). Between the two long garages it is asphalt, and in the court north of them lies a playground on sand
  (`pipeline/asphalt_yards.py`, `grimmered_grounds.py`). The walls are a guess.
  Behind the homes lie patios inside the city's surveyed walls and screens (`TERRACES` in `grimmered_grounds.py`), traced off the photo of 2025; what they are made of is a guess. Two sheds of the map, at -4018,3669 and -4029,3728,
  are not in the photo and are gone. **Left:** some 15 parked cars, where the game has three.
  In the western, eastern and northern row the front door of each of the 26 homes stands towards the lane, where in the photo of 2025 one path of asphalt for each leads to the wall (`FRONTS` in `grimmered_grounds.py`, `doors-grimmered.js`): 1.5 m wide. The end at the lane is good to about half a metre; the game puts a door in the middle of a bay, 0.3 to 1.2 m beside the place in the photo, and the path goes there.
  In the two southern rows a passage beside each garage leads to the front wall, as in the photo; that the door is there, and that the passage is asphalt, is a guess. In the middle row small porch roofs stick out in the north, but the ground there lies in deep shade: doors and paths there are a guess. The home at -4120,3781 has no garage and keeps the door the game gives it. What the doors look like is a guess. In front lie small gardens, not walled terraces; those are the roofs of the garages in the south-east.
- **Atrium houses**, x -3860 to -3764, z 3826 to 3885: three groups, each of two garages by the street and three homes in the shape of a T behind each other (`pipeline/blocks/grimmered_yards.py`), eaves measured. In each yard a terrace, traced off the photo; what it is made of is a guess. The gates of the garages face the paved yard between the two, for nothing else is paved beside them; that they are of brick is a guess (`grimmered-gates.js`).
- **Fourth brick row**, -3493,3677: on the west slope a wide dormer for each of its seven homes and a white balcony before it, as on the three rows by the wood, and one field of solar panels on the east slope, all placed after the photo of 2025; eight low stores along its east side; their height, 2.4 m, is a guess.
- **Villas made of parts** (`pipeline/blocks/grimmered_parts.py`): -4080,4432 with tiles over the middle only; -4074,4137, -3596,4202 and -4020,3813 with low flat parts that the map lacks. How high the low parts are is a guess.
- **Outlines that were wrong** (`pipeline/blocks/grimmered_edge.py`), now from the city's survey: two villas in one at -4049,3922; a flat part at -3709,4305 and -3898,4169; a west wing that was missing at -4157,3569 and
  -4154,4337. The villa at -4153,4254 was extended after 2023, so its new eastern part was not surveyed; its eaves are taken to be level with the old ones.
- **Flats round a court**, -4002,4149, and the hall beside it, -3996,4170: flat roof with three plant rooms, panels on the hall (Air). The court is paved, with a bed in the shape of a bow. The north wall has three rows of windows; the colour, off-white, is read off strips of the walls. **Guesses:** how high the plant rooms are, and the windows on the other sides.
- **Shop**, -4159,4150: one floor under a low roof of felt (Air). Its height, 3.2 m, is judged by its shadow, as the survey gives 2.1 m. Walls and front are a guess.
- **Seen in the aerial photo of 2025:** a villa with solar panels on its south slope (-3988,3453) and one under a curved roof (-3985,3204), both in `districts/grimmered.js`; three houses in steps, each with a ridge of its own (-3982,3394; `pipeline/blocks/grimmered.py`, `grimmered-roofs.js`; eaves measured); the asphalt between the garages of the terraces.
- **Left out**, because the photo of 2025 shows no house there: lorries on the motorway, a row of motorhomes, a yard, a plot, a sandpit.
- **Gardens** as far as x -4340 and z 4710 (`West of Grimmered` in `pipeline/outlines.py`): the surveyed walls, fences and hedges, and drives and patios off the photos, as in the district. There and in the district `outskirts.js` leaves out the hedges it makes up.
  Six places where the photo shows rock or undergrowth are not paved (`BARE` in `pipeline/garden_paving.py`). There are no single trees and no streets with pavement, only the woods and plain streets of `outskirts.js`.
- **Walls, fences and hedges** west of there to x -4500, from z 2500 to 5168, and north of z 3030: the city's survey too (`Nya Varvet, eastern part` and `Påvelund, eastern part`). North of z 4350 the streets the game draws there lie up to 1.6 m beside the real ones,
  so the game moves what would stand in them to their edge (`src/yards/surveyed-edges.js`). Which fences are of pickets, and all colours, are a guess.
- **The estate round -4215, 4620** (between Grimmeredsvägen and the wood, down to the edge at z 4710): neither map has its inner lanes. `LANES`, `CAR_PARKS`, `SQUARES` and `GROUNDS` in `pipeline/grimmered_grounds.py`
  are traced from the photo of 2025: asphalt lanes 2 to 3.2 m wide, car parks between the garages, four squares and a playground. Slabs on the squares are a guess: the photo shows pale, pinkish ground. The lanes run between
  the surveyed hedges and are cut there.
- **The two estates beyond the old edge** (row 70-11 of [worst-first-team-b.md](worst-first-team-b.md); `pipeline/grimmered-estates.json`, `districts/grimmered-estates.js`): the northern one, x -4535 to -4325, z 3890 to 4200, and the one
  south of it, x -4495 to -4315, z 4650 to 4835. 219 houses, sheds and garages with the outlines and eaves of the city's survey; ridges, wings, dormers, tiles and 25 roofs with solar panels by eye off the photo of 2025.
  The northern estate's pitch, 22 degrees, is from how far the ridges lean in the photo, and its white walls from the strips of gable one sees there. The walls of the southern one are a guess. Some of its homes have a long
  southern slope and a short northern one; the game gives both the same length. Doors and windows are a guess in both. Lanes, garage yards, squares and playgrounds are traced as in the estate above; no hedges, and
  the patios behind the homes are lawn.
- **The north-west corner** (row 70-9; `pipeline/grimmered-north-west.json`, `districts/grimmered-north-west.js`): the school, the flats beside it and the villas up the hill, x -4530 to -4176, z 2850 to 3130. 71 houses, wings and
  sheds, made in the same way: outlines measured, and the eaves of all but a dozen, roofs by eye. That the walls are white, cream or red, and the doors and windows, is mostly a guess. The school's yard, sand, ball court and car park, the turning place and the
  forecourt of the house at -4465, 2860 are traced off the photo.
- **The works and the homes beside them** (row 70-12; `pipeline/grimmered-works.json`, `districts/grimmered-works.js` and `districts/grimmered-corner.js`), x -4480 to -4000, z 4690 to 5080: 100 roofs, made in the same way. Two of the
  works are cut into their wings along the seams in the photo. How steep the low roofs of the halls are, their walls, windows and gates are a guess. The yards, the lanes between the homes and the preschool's yard are traced off the photo.
  The game's sun brightens a roof: a sheet given the photo's own grey comes out far paler than in the photo. So the looks have about three quarters of it (measured from above at 14:00, 27 December).
- **Their fronts** (`districts/grimmered-works-art.js`, T70, 26 December): the photo shows cars, porches and lorries along the long halls (not north of the first and south of the last), and on one side of eight others. There each firm, every 12.5 m, has a folding gate or two, a door and a low
  window. No picture shows the walls: how many, their size and their colours are a guess. **Cars** stand along the long halls in the rows and as full as in the photo, 3 to 12 m from the wall.
- **Their cars, and those between the garages at x -4370 to -4330, z 3995 to 4050** (`src/features/grimmered-yard-cars.js`, T70, 26 December): rows, places and how full they are off the photo of 2025. The bays have no lines. In the inner yard of the grey works they stand in rows of about the right angle, in the photo a little less tidily.
- **The works south of those, to the roundabout** (T70, 25 December; `pipeline/grimmered-south-works.json` and `grimmered-far-south.json`, `districts/grimmered-south-works.js`), x -4330 to -4000, z 5030 to 5480: 56 roofs. Outlines are the
  survey's, and eaves too but for three sheds; four more roofs are traced off the photo of 2025. The heights of those seven are a guess. The photo leans to the north, so it shows the northern walls: dark red, pale blue, white with bands of windows, dark grey. The other walls and all gates are a guess.
  **The height grid of the city ends at z 5168.** South of it a house goes into `far-houses.json` (`python3 -I pipeline/far_houses.py data-raw public/data lists`) and asphalt into `far-yards-grimmered.js`, which `grimmered_grounds.py` writes; bays,
  containers and the blue lifts of the hire firm, all traced off the photo, are in `src/yards/far-yards-south.js`. In `buildings.json` or `garden-paving.json` they would stand on the height of the grid's last row, not on the ground that one sees.
- **The villas along the tram** (`pipeline/grimmered-villas.json`, `districts/grimmered-villas.js`), x -4700 to -4345, z 3140 to 3888: 233 villas, 5 rows of terraced houses with 19 low rooms on their garden side, a school, and their garages and sheds, 518 in all. The five rows are cut into homes in `hagen-west.json` (docs/reference/hagen.md).
  Outlines are the city's survey, and so are the eaves of all but 39, mostly sheds and garages for which it gives under 2.1 m. Ridges, hips, wings, dormers, tiles and 13 roofs with solar panels by eye off the photo of 2025. The garage at -4406, 3587 is not in the survey: traced off
  that photo. Walls, doors and the colours of both are a guess. West of x -4700 the plain boxes of `outskirts.js` begin.
- **The black terraced rows** (`pipeline/grimmered-black-rows.json`, `districts/grimmered-black-rows.js`), x -4425 to -4333, z 4250 to 4605: five rows of one floor and an attic with 31 homes, two of the rows cut into three parts that step up the slope, along
  the seams in the photo; the long garage, and the villas and sheds north of them, 32 in all. Outlines are the city's survey, but for three sheds traced off the photo; so are the eaves of all but 8, mostly sheds. Roofs, and where each dormer stands and how wide it is, by eye off the photo of 2025.
  That a row's ridge is about 7.5 m up follows from its shadow there, to about a metre. The number of homes follows from the pairs of dormers. The white ends of the rows are seen; their doors, windows and long sides are a guess, and that the
  doors look onto the lanes, as the awnings are on the other side. Lanes, car park, the sand of the playground and which gardens are paved (`src/yards/black-rows.js`) are traced off the photo; the boards between the gardens show there by their shadows only.
- **Terraces by eye** (`TERRACES` there): -3605, 4205; -3943, 4122; and the concrete yard with its shed at -3478, 3903.
- **Also by eye, 26 December** (photo of 2025): the pale terrace at -4213, 4568 (its small round tub left out: such things come and go); the slabs and the round pool of about 4.4 m at -4474, 2794, whose southern half lies in the shade, so its slabs are drawn on past what is seen; that the pool stands on the lawn and is of steel is a guess.
- **The drive at -3903, 3722** ends at a slanting edge above the bank: what the program had read beyond it is undergrowth. The garage there (-3908, 3717) stands where the photo has it, at the top of the bank. In the game the rock falls away a metre sooner than in the photo, so the drive ends sooner too, and the garage has some 5 m of concrete under its eastern corner: that waits for the shape of the ground.
- **The preschool at -4602, 5516** has its solar cells in five fields on the slopes towards its yard (`PRESCHOOL` in `districts/guldringen-west.js`), corners read to about 0.3 m, the number of panels by eye.

## Compared with the city's survey, south of z 3650 and west of x -4180
Every roof of the city's base map that the game lacked was looked at in the aerial photo of 2025, 319 in all (25 December, `pipeline/grimmered-west-sheds.json`).
- **Moved:** 451 houses and garages lay 0.6 to 2.5 m beside their place, most of them under 1.8 m, mostly to the south and, beyond the old edge, all the same way. They stand where the survey has them, which is also where the photo shows them. Those cut by hand (`pipeline/blocks/grimmered*.py`) were right.
- **Added:** 263. Of these 25 are homes, nearly all along the western and southern edge, where the horizon had plain boxes; 148 wings, porches and glazed rooms; 90 garages, halls and sheds.
  The outlines are measured, but for 15 that the survey closes across a corner: those are made rectangles. The heights of 61 are a guess: the survey gives under 2.1 m, or more than such a shed has.
- **A second look** (27 December, `pipeline/grimmered-on-the-survey.json`), now in all of southern Grimmered and out to x -4500: 82 more houses, sheds and garages stood 0.7 to 1.7 m beside the survey's roof of the same
  shape, and moved onto it. 26 sheds of the old map, all with a guessed height, have no roof in the survey, and the photos of 2021 to 2025 show grass, a terrace or a pool there: they are gone. Five annexes that
  both the survey and the photo have are new, with the survey's outlines; their eaves are the survey's too, 2.0 to 2.7 m above the ground beside them. The hut in the wood at (-4867, 2513) is a shed, no row of garages. It has no door in the game: its floor lies 4 m over the road there, and no picture shows one.
- **Roofs of the wings:** 21 fall away from the house, 18 of them as the survey measured their edges (`src/buildings/districts/grimmered-wings.js`). 27 have a ridge, seen in the photos of 2021 and 2025; how steep it is is a guess. The others are flat, with no raised edge.
  That their walls are like those of the house is a guess.
- **Left out:** 58, where the photo shows a terrace, a balcony, a pergola, the edge of a roof the game already has, or trees over it.
- The house at -4322,3741 has a new outline: a third of it was missing.

## The flats south of the works, x -4520 to -4160, z 5300 to 5780 (T70, 25 December)
29 houses: the eastern half of Guldringen, the long house that winds round its yards south-east of it with another round a yard of its own, three parking decks, a preschool and sheds.
List `pipeline/grimmered-flats.json`, looks `src/buildings/districts/grimmered-flats.js`, ground `pipeline/grimmered_flats_ground.py` and `src/yards/far-yards-flats.js`.

- **Measured:** outlines and eaves of the seven blocks and the heights of the decks (the city's height data); the ridges run where the photo of 2025 shows them. The outline of the winding house was in five pieces in the survey: they are put together, everywhere 12.9 m deep.
- **Guldringen, known** (city museum, Moderna Göteborg, page 368): three storeys, open galleries towards the yards with winding stairs outside, a balcony along the whole other side, felt on the roofs, walls of aluminium and wooden panel. The stairs stand where the photo shows them.
  Yellow panels, white fronts and mauve screens at the ground floor are read off the museum's two photos; that every house has the same colours is a guess.
- **The winding house and its neighbour, seen** in a photo of the Freja school from the air: three storeys of yellow brick on a pale foot, hipped roofs, balconies with red fronts in pairs, stairs with a dark strip of glass over the door. Their roofs are of dark grey felt in the photo of 2025, not of brown tiles as first built here. **A guess:** where each balcony and door is. No text about them was found.
- **The ground of the game** is 2 to 4 m too high under the southern ends of these two and of the eastern deck (-4277,5692: 25 m; -4381,5777: 25 m; -4192,5665: 24 m), where the height data has 21 to 22 m. So their floors are set by hand in the list: the two houses' on the level part, the deck's so high that its cars clear the hill. Once the ground is right, take `floor` and `exact` out, and `floor` in `far-yards-flats.js`.
- **Yards:** asphalt, sand, the ball court, the bays and the motorhomes are traced. How many bays had a car is counted, which ones is a guess, and so are most of the play things. Missing: about 40 trees on the square north of the ball court, its fence, and the hedges.

## The nine blocks on the hill, x -4310 to -4000, z 5690 to 5990 (T70, 25 December)
List `pipeline/grimmered-hill.json`, looks `src/buildings/districts/grimmered-hill.js`, ground `pipeline/grimmered_flats_ground.py` and `src/yards/far-yards-hill.js`.

- **Measured:** outlines and eaves, 8.7 to 14.4 m above the ground: three to five storeys. The longest block bends twice and its roof steps where it is cut in two here.
- **Seen in the aerial photo of 2025:** hipped roofs of orange-red tiles, pointed cross gables on five blocks, round hoods on the eaves of three others (red on the bent one), chimneys, solar panels, balconies, paths, bays and the parking deck.
  The tiles are lighter in the photo, which is taken in full sun.
- **Stair doors:** 28, where that photo shows a path between the terraces or a cross gable; those under trees and in the shade are guesses, as far apart as the others (`src/buildings/districts/grimmered-hill-doors.js`), with a walk to each that does not open onto paved ground already (`src/yards/far/tynnered-walks.js`). The two bent blocks, which lie in shade, and the one at -4218,5797 keep the doors the game gives them.
- **A guess:** cream plaster (the photo shows only the edge of the walls), what the doors look like, plinths, heights of sheds, which play things stand where. When they were built and by whom was not found.
- **Simpler than it is:** the north-western end of the block at -4130,5790 is a gable; here it is a hip.
- **The ground of the game** is 2 to 6 m lower than the survey's in the yards (-4180,5761: 30 for 36 m; -4286,5837: 31 for 36) and 2 to 5 m higher at -4117,5879 (38 for 34) and -4096,5918 (37 for 32). So the floors are set by hand (`floor`, `exact`). The street over the hill, -4138,5690 to -4003,5825, is only a strip of asphalt here: it is missing among the streets.

## Guldringen's western half and Beryllgatan, x -4960 to -4490, z 5168 to 5725 (T69, 26 December)
List `pipeline/guldringen-west.json`, looks `src/buildings/districts/guldringen-west.js`: 140 houses, garages and sheds.

- **Measured:** outlines and eaves. The raised corners of Beryllgatan are 1.7 m higher than the wings, which are 12.9 m wide. The house at -4871,5350 is still in the survey, but in the photo of 2025 there is gravel: left out.
- **Beryllgatan, known** (city museum, Moderna Göteborg, page 362, with a photo): HSB, 1969, three storeys round open yards, walls of concrete with red and grey stone in level bands, ridged roofs of felt, corner houses that are higher and stand on pillars. The colours are those of the photo.
- **Guldringen, known:** as its eastern half, above. Where each winding stair stands is seen in the photo of 2025.
- **Seen in the aerial photo of 2025:** all roofs and their colours, solar cells on the inner slopes of Beryllgatan and on three villas, the pale roofs, cream southern walls and balconies of the four slabs at -4920,5520, the orange roof of the school. The six low links between the garages and the terraces in the south-east are drawn off it.
- **A guess:** the walls of the school, the food hall, the shops and nearly all villas; that the raised corners have three storeys over an open ground floor, how many pillars carry them, and the doors under them; the other doors, but for Beryllgatan's.
- **Left out:** the way through from under the raised corners into the yards of Beryllgatan, the school's white canopies.
- **The six yards of Beryllgatan** (`src/yards/far/beryllgatan.js`, `src/yards/beryllgatan-blocks.js`, T70, 27 December): drawn once and set down six times, since the photo of 2025 shows the same paths, beds and ways to the doors in each to within half a metre; the path that winds from the south to the garden house, the sand, the places between hedges and where a tower and swings stand are read for each yard (in the first, -4660,5480, trees hide that path: as in the second). **Doors** (`src/buildings/districts/beryllgatan-doors.js`): where a path runs up to the wall. **A guess:** the paths and doors in the shade of the south-western wing and behind the houses, as in the lit wing; which shrubs and how high; that the dark things at both ends of the sand are tables with benches; what the play things look like.

## The car dealer and the halls by the motorway, x -4160 to -3955, z 5465 to 5720 (T70, 25 December)
List `pipeline/grimmered-dealer.json`, looks `src/buildings/districts/grimmered-dealer.js`, ground `pipeline/grimmered_flats_ground.py` and `src/yards/far-yards-dealer.js`.

- **Measured:** outlines and eaves (5.4 m the dealer, 8.8 m the black hall, 9.4 to 9.6 m the two with glass roofs, 7.1 m the southern hall). Two outlines are cut where the photo shows another roof: one covers the black hall, the low part north of it and both halls with glass roofs; the southern hall has a sunk strip before its last part, whose 4 m are a guess.
- **Seen in the aerial photo of 2025:** colours of the roofs, the two pyramids of glass, asphalt, bays, how full each row is, skips, containers and the hedge between the car parks.
- **A guess:** all walls, windows and gates, how steep the roofs are, that the dealer has no large panes. No name of a firm is used.
- **Left out:** the skylights across the ridge of the black hall, the ramp in the south-east, flagpoles, fences.

## The Freja school, S:t Gabriel's church and the houses round them, x -4522 to -4300, z 5700 to 6115 (T70, 25 December)
26 houses. List `pipeline/grimmered-school.json`, looks `src/buildings/districts/grimmered-school.js`, ground `src/yards/far-yards-school.js`.

- **Measured:** outlines and eaves (the city's height data).
- **The school, known** ([Tengbom](https://en.tengbom.se/?p=33078)): a competition the city held in 2014; three hexagons round a glazed entrance. **Seen** in photos from the air: the largest has a foot of brick, boards in orange and a top floor of yellow boards set back behind a strip of sedum;
  the two others are of brown brick under sedum, one with the sports hall's white box, one with a box for the plant; solar panels as on the aerial photo of 2025. The roofs of the two boxes are flat here, though that of the sports hall falls 3 m to one side.
- **The church, seen** in the same photos and the aerial photo: white, stepped gables at both ends, in the western one an orange-brown door, an arched window, two round ones (square here) and a small one, blank sides with three tall panes each, a square tower with a lantern and a dome, a second dome over the altar, a round end, a grey sheet roof with three boxes a side. The door is one floor up, at the top of a stair: the ground falls there. The heights of tower and domes are a guess, and so are the walls of its hall.
- **Seen in the aerial photo of 2025:** asphalt, slabs, pitches, ball court, bays and how full they are.
- **A guess:** the walls of the long house (-4474,5898), of Johannesgården (-4396,6081) and its neighbour, of the villas and sheds; the height of the fence.
- **Not there yet:** the street past the school and the church, which is missing among the streets.
- **The school's southern yard and the round playground at (-4030, 6115)**, off the aerial photo of 2025 (28 December): the beds, the painted court with its rays, the steps, the sand of the long jump, the goals and seats, and the playground's rings and surfaces are where the photo has them. Heights, what grows in the beds and the sorts of play things are a guess; the gravel pitch was far too white and has the photo's grey now.

## Three villas that were wrong
-3797,3318: a green curved roof with a flat wing on either side and a garage of its own; -3934,3564: a dark roof with a lower, flat part at the back; -3633,3209: orange and pink-red slopes in stepped parts.
The first two are cut at the seams the aerial photos show (`pipeline/blocks/grimmered.py`), their heights guessed from the shadows; the third got its roof in `grimmered-roofs.js`. The walls are a guess. The preschool's court on Järnbrottsgatan is paved as in the photo (`pipeline/asphalt_yards.py`). On it lie reddish gravel between
the three houses, a round plot (the tree in its middle is not in the game yet), a square one, and south of them a lawn inside a ring of asphalt (`src/yards/grimmered-grounds.js`, air 2021). That something to play on stands in each plot can be seen, which things they are is a guess.

## Dalaskolan, -3890,3185
Limewashed brick of 1923 and 1924 under a broken roof of slate, drawn by Ernst Bernhard; annexe of 1930 (Book). From the air: a hall with a red sheet roof between the two,
a gym under a green planted roof, and an older small house with orange tiles on Grimmeredsvägen (its cream wall is a guess).

## Nasirmoskén, Tolvskillingsgatan 1, -3130,3412
Sweden's first purpose-built mosque, 1976, enlarged to its present size in 2001 ([Wikipedia](https://sv.wikipedia.org/wiki/Nasirmosk%C3%A9n),
[the congregation](https://www.ahmadiyya.se/nyheter/sveriges-forsta-moske-fyller-50-ar/)). Built in the game since T57's first round.

| Part | | How we know |
|---|---|---|
| Walls | Yellow brick, two floors; white bays with a window on each floor | South side: Photo. The other sides are a guess |
| Roof | Dark red-brown tiles; the bays end in folded points of sheet metal, four and four on the west wing, three on the west front | Air 2021 and 2025 |
| North front | Three wider gables under tiles, the middle one largest | Air; brick and windows are a guess |
| Yard | One floor of reddish gravel from the house to the street, no lawn and no drive round it; two beds by the south front, bare earth in the game so far; cars in a row along the street, a few in the west; asphalt behind the low wing (`src/yards/grimmered-grounds.js`) | Air 2021 and 2025. |
| Porch | -3126.6,3419: brick piers, white front, round-headed window over the doors, small metal dome | Photo |
| Large dome | About 6 m across on a square base, on the ridge of the slanting east wing, -3110,3420 | Size from Air, height from Photo |
| Minaret | Eight sides, white, two galleries, metal dome, -3098,3415; about 11 m, a metre or two either way | Photo and the lean in Air |

## Grimmereds by, x -4500 to -4312, z 4650 to 4840 (T70, 26 December)

- **Seen in five photos, 2017 to 2025,** which lean different ways: the gables and the walls between the homes of the tiled rows are white, and so is the villa at (-4379, 4692). The villas and the long house otherwise show no wall.
- The lanes round both greens are reddish brown, the drives to the garages grey. Between the sheds and the homes south of the western green the ground is paved, and so is their sunny side.
- Each terraced home has a shed of about 20 m² between itself and the lane, two under one roof where the homes stand back. White garden walls run from the sheds to the homes; the city's survey calls most of them fences.
- **A guess:** what the walls are made of, and the colours of the sheds. No written source was found for who built it and when; the city museum's volume on the modern city was not read for it.
- **The streets** (27 December; T49's strips, `grimmeredsby` and `kavas` in `beyond_edge_streets.py`): the map's, which lie on those of the photo of 2025 to about a metre. The reddish lanes are paths with `"s": 7` (`REDDISH` in `seen_streets.py`).
  The one south of the eastern green is reddish as far as the way down to the cycle path at (-4370, 4788); the walk on past the preschool is grey (red by blue in the photo: 1.12 to 1.25 against 0.92 to 1.03). In the same file: the few streets that ran through a wall.

## The allotments in the wood, x -4320 to -4000, z 2540 to 2770 (T70, 26 December)

- About a hundred cottages and sheds, most under flat or nearly flat roofs of felt and sheet (photo of 2025). They stand under tall trees; the cars stand at the end of the lane, at (-4060, 2590).
- **A guess:** boards for the walls, and their colours. A hut of 16 m² or more is taken for a cottage, a smaller one for a shed.

## Schools, preschools and allotments west of x -4300 (T70, off the aerial photo of 2025)
Five of them have green ground and sand to play on, most of it on the side away from the street: (-4594, 6342), (-4601, 5514), (-4986, 3506), (-4960, 3938), (-4303, 4768). South of the office at (-4324, 3213)
lie some twenty allotments between it and the tramway, about 10 by 8 m each, in rows that rise to the east; `src/yards/far/southwest-schools.js`.

## The ground round Tynnered's flats and villas and in eastern Hagen (T70, 26 December)

- **Streets, drives, paths and patios** (`src/yards/far/tynnered-homes-paving.js`, `hagen-east-paving.js`): what is grey and smooth in the photo of 2025 between the kerbs of the city's survey, read by the program of T69's branch `t69-far-paving`, then made simpler to 0.35 m and cut free of all that is drawn elsewhere. The program is not on `main`: correct these files by hand. It cannot see under trees, and takes leafless woods, worn lawns and a building site for asphalt: those were left out by hand, and what is greener or browner than asphalt over more than 4 m of width by a program. What is left of that is a few metres wide at most. `PATHLESS` keeps the gravel paths of `outskirts.js` off this asphalt. The grey of the slabs is a guess; how much lighter, darker or redder than it a patio is comes from the photo (`pipeline/slab_tones.py`).
- **The two decks of cars** at (-4786, 5459) and (-4704, 5405) lie 2.6 m high (survey), with four rows of bays each; the photo shows about a quarter of them taken. The bays and cars of the four car parks beside them: `grimmereds-south.js`.
- **Two yards close up** (`src/yards/far/hagen-guldringen-yards.js`): the school's in Hagen (-4986, 3490) is paved nearly all over, from the street with the fence to the old houses: two pens of green rubber with a fence round, a round of sand with a shed at its edge, a ring of benches round a tree and a low one of timber, tables, and a car park at its southern end. The preschool's in Guldringen (-4601, 5535) has two places of sand, a green one, and grey ways round them. **A guess:** all heights, and which play thing is which.
- **Three yards to play on in eastern Hagen**, which the photo's grey had made asphalt: the school's at (-4481, 3107) is pale grit, the preschool's at (-4410, 3000) and the one between the rows at (-4500, 3910) have sand (`grimmereds-south.js`).

## Front doors and the paths to them, west of Grimmered and in its south (T70, 27 December)
`pipeline/garden_paths.py` gives 968 villas a front door and leads a path to 539 of these and of the doors known before, laid as kind 4 of `garden-paving.json`; 295 stand within 1 m of paved ground already.
- **A guess:** all of it but where the paving, the streets, the walls and the hedges are. No open source tells where a front door is, and the photo from above shows such narrow paths only here and there.
- **The door in the middle of a bay:** the game draws a wooden house's door there, wherever the list has it, so the script puts it there too.
- **Without a path:** 182 doors. A hedge, fence or wall of the survey, a tree or another house closes every straight way, or there is no paved ground within 22 m.
